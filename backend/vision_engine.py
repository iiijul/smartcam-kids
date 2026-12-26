"""Computer Vision Engine combining MediaPipe HandLandmarker and YOLOv8n."""

from __future__ import annotations

import math
import time
from pathlib import Path
from typing import Any, Dict, List, Tuple

import cv2
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision
from ultralytics import YOLO

from backend.objects_id import IGNORED_CLASSES, translate_object

ROOT_DIR = Path(__file__).resolve().parent.parent
HAND_MODEL_PATH = ROOT_DIR / "models" / "hand_landmarker.task"
POSE_MODEL_PATH = ROOT_DIR / "models" / "pose_landmarker_lite.task"
YOLO_MODEL_PATH = ROOT_DIR / "models" / "yolov8n.pt"


def _dist(a: Tuple[float, float], b: Tuple[float, float]) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def _angle_deg(a: Tuple[float, float], b: Tuple[float, float], c: Tuple[float, float]) -> float:
    """Return angle ABC in degrees."""
    ba = (a[0] - b[0], a[1] - b[1])
    bc = (c[0] - b[0], c[1] - b[1])
    norm_ba = math.hypot(ba[0], ba[1])
    norm_bc = math.hypot(bc[0], bc[1])
    if norm_ba < 1e-6 or norm_bc < 1e-6:
        return 0.0
    cos_val = max(-1.0, min(1.0, (ba[0] * bc[0] + ba[1] * bc[1]) / (norm_ba * norm_bc)))
    return math.degrees(math.acos(cos_val))


def _analyze_hand(landmarks: List[Any], label: str) -> Dict[str, Any]:
    """Count raised fingers (0-5), extract index tip, and detect pinch gesture."""
    pts = [(lm.x, lm.y) for lm in landmarks]
    wrist = pts[0]
    hand_size = max(_dist(wrist, pts[9]), 1e-4)

    # Thumb: extended if tip (4) is farther from pinky MCP (17) than IP (3)
    # and the thumb joints are relatively open.
    thumb_tip_to_pinky = _dist(pts[4], pts[17])
    thumb_ip_to_pinky = _dist(pts[3], pts[17])
    thumb_tip_to_index_mcp = _dist(pts[4], pts[5])
    thumb_angle = _angle_deg(pts[2], pts[3], pts[4])
    thumb_up = (
        thumb_tip_to_pinky > thumb_ip_to_pinky * 1.07
        and thumb_tip_to_index_mcp > hand_size * 0.36
        and thumb_angle > 135.0
    )

    # Other 4 fingers: (tip, pip, mcp)
    finger_triples = [
        (8, 6, 5),    # Index
        (12, 10, 9),  # Middle
        (16, 14, 13), # Ring
        (20, 18, 17), # Pinky
    ]

    finger_states = [bool(thumb_up)]
    for tip_i, pip_i, mcp_i in finger_triples:
        tip_dist = _dist(pts[tip_i], wrist)
        pip_dist = _dist(pts[pip_i], wrist)
        mcp_dist = _dist(pts[mcp_i], wrist)
        straight_angle = _angle_deg(pts[mcp_i], pts[pip_i], pts[tip_i])
        is_up = (
            tip_dist > pip_dist * 1.09
            and tip_dist > mcp_dist * 1.18
            and straight_angle > 130.0
        )
        finger_states.append(bool(is_up))

    # Pinch gesture (thumb tip close to index tip)
    pinch_ratio = _dist(pts[4], pts[8]) / hand_size
    pinching = pinch_ratio < 0.30

    return {
        "label": label,
        "fingers": sum(1 for f in finger_states if f),
        "finger_states": finger_states,
        "index_tip": [round(pts[8][0], 4), round(pts[8][1], 4)],
        "thumb_tip": [round(pts[4][0], 4), round(pts[4][1], 4)],
        "pinching": pinching,
        "landmarks": [[round(p[0], 4), round(p[1], 4)] for p in pts],
    }


class VisionEngine:
    """Thread-safe wrapper around MediaPipe HandLandmarker and YOLOv8n."""

    def __init__(self) -> None:
        if not HAND_MODEL_PATH.exists():
            raise FileNotFoundError(f"Hand model not found at {HAND_MODEL_PATH}")

        hand_opts = vision.HandLandmarkerOptions(
            base_options=mp_python.BaseOptions(model_asset_path=str(HAND_MODEL_PATH)),
            num_hands=2,
            min_hand_detection_confidence=0.5,
            min_hand_presence_confidence=0.5,
            min_tracking_confidence=0.5,
        )
        self.hand_detector = vision.HandLandmarker.create_from_options(hand_opts)
        self.pose_detector = None
        if POSE_MODEL_PATH.exists():
            pose_opts = vision.PoseLandmarkerOptions(
                base_options=mp_python.BaseOptions(model_asset_path=str(POSE_MODEL_PATH)),
                num_poses=2,
                min_pose_detection_confidence=0.45,
                min_pose_presence_confidence=0.45,
                min_tracking_confidence=0.45,
            )
            self.pose_detector = vision.PoseLandmarker.create_from_options(pose_opts)
        self.yolo = YOLO(str(YOLO_MODEL_PATH))

    def process_frame(
        self,
        jpeg_bytes: bytes,
        run_hands: bool = True,
        run_objects: bool = True,
        run_pose: bool = False,
    ) -> Dict[str, Any]:
        t0 = time.perf_counter()

        np_arr = np.frombuffer(jpeg_bytes, dtype=np.uint8)
        frame_bgr = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
        if frame_bgr is None:
            return {
                "hands": [],
                "total_fingers": 0,
                "objects": [],
                "object_counts": {},
                "total_objects": 0,
                "pose": None,
                "latency_ms": 0.0,
            }

        h, w = frame_bgr.shape[:2]
        frame_rgb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=frame_rgb) if (run_hands or run_pose) else None

        hands_out: List[Dict[str, Any]] = []
        total_fingers = 0

        if run_hands and mp_image is not None:
            hand_result = self.hand_detector.detect(mp_image)
            if hand_result.hand_landmarks:
                for idx, lm_list in enumerate(hand_result.hand_landmarks):
                    label = "Hand"
                    if hand_result.handedness and idx < len(hand_result.handedness):
                        if hand_result.handedness[idx]:
                            label = hand_result.handedness[idx][0].category_name
                    analyzed = _analyze_hand(lm_list, label)
                    hands_out.append(analyzed)
                    total_fingers += analyzed["fingers"]

        poses_out: List[Dict[str, Any]] = []
        if run_pose and self.pose_detector is not None and mp_image is not None:
            pose_result = self.pose_detector.detect(mp_image)
            if pose_result.pose_landmarks:
                for lm_list in pose_result.pose_landmarks:
                    lms = [
                        [round(lm.x, 4), round(lm.y, 4), round(getattr(lm, "visibility", 1.0), 2)]
                        for lm in lm_list
                    ]
                    center_x = (lms[11][0] + lms[12][0]) / 2.0 if len(lms) > 12 else 0.5
                    poses_out.append({"landmarks": lms, "center_x": center_x})
                poses_out.sort(key=lambda p: p["center_x"])
        pose_out = poses_out[0] if poses_out else None

        objects_out: List[Dict[str, Any]] = []
        object_counts: Dict[str, int] = {}

        if run_objects:
            results = self.yolo.predict(
                frame_bgr,
                imgsz=416,
                conf=0.38,
                iou=0.45,
                verbose=False,
            )
            if results:
                res = results[0]
                names = res.names
                for box in res.boxes:
                    cls_idx = int(box.cls[0].item())
                    class_en = str(names.get(cls_idx, "object")).lower()
                    if class_en in IGNORED_CLASSES:
                        continue
                    conf = float(box.conf[0].item())
                    x1, y1, x2, y2 = box.xyxy[0].tolist()
                    label_id, emoji = translate_object(class_en)
                    objects_out.append(
                        {
                            "class_en": class_en,
                            "class_id": label_id,
                            "emoji": emoji,
                            "conf": round(conf, 2),
                            "bbox": [
                                round(max(0.0, x1 / w), 4),
                                round(max(0.0, y1 / h), 4),
                                round(min(1.0, x2 / w), 4),
                                round(min(1.0, y2 / h), 4),
                            ],
                        }
                    )
                    object_counts[label_id] = object_counts.get(label_id, 0) + 1

        latency_ms = round((time.perf_counter() - t0) * 1000.0, 1)
        return {
            "hands": hands_out,
            "total_fingers": total_fingers,
            "objects": objects_out,
            "object_counts": object_counts,
            "total_objects": len(objects_out),
            "pose": pose_out,
            "poses": poses_out,
            "latency_ms": latency_ms,
        }
