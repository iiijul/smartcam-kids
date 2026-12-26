"""FastAPI backend server for MathCam Kids."""

from __future__ import annotations

import asyncio
import base64
import json
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.vision_engine import VisionEngine

ROOT_DIR = Path(__file__).resolve().parent.parent
FRONTEND_DIR = ROOT_DIR / "frontend"

app = FastAPI(title="MathCam Kids — Computer Vision Math Learning")

engine: Optional[VisionEngine] = None
_inference_lock = asyncio.Lock()


@app.on_event("startup")
def startup_event() -> None:
    global engine
    engine = VisionEngine()


@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok" if engine is not None else "loading",
        "models": ["MediaPipe HandLandmarker", "YOLOv8n"],
    }


@app.websocket("/ws/vision")
async def vision_websocket(websocket: WebSocket) -> None:
    await websocket.accept()
    try:
        while True:
            raw_msg = await websocket.receive_text()
            payload = json.loads(raw_msg)
            image_data = payload.get("image", "")
            mode = payload.get("mode", "fingers")

            if not image_data or engine is None:
                await websocket.send_json({"error": "Engine not ready"})
                continue

            if "," in image_data:
                image_data = image_data.split(",", 1)[1]

            jpeg_bytes = base64.b64decode(image_data)

            run_pose = mode == "move_runner"
            run_hands = not run_pose
            run_objects = mode in ("objects", "explore", "id_objects")

            async with _inference_lock:
                result = await asyncio.to_thread(
                    engine.process_frame,
                    jpeg_bytes,
                    run_hands,
                    run_objects,
                    run_pose,
                )

            await websocket.send_json(result)
    except WebSocketDisconnect:
        pass
    except Exception as exc:
        try:
            await websocket.send_json({"error": str(exc)})
        except Exception:
            pass


# Mount frontend static assets
FRONTEND_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/static", StaticFiles(directory=str(FRONTEND_DIR)), name="static")


@app.get("/")
def serve_index() -> FileResponse:
    return FileResponse(str(FRONTEND_DIR / "index.html"))
