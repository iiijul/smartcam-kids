"""Indonesian translations and kid-friendly emojis for common COCO object classes."""

from typing import Dict, Tuple

# Map YOLO COCO class names (English) -> (Indonesian Label, Emoji)
# Excludes 'person' so the child is not counted as a math object.
COCO_ID_MAP: Dict[str, Tuple[str, str]] = {
    "bottle": ("Botol", "🍼"),
    "cup": ("Gelas", "☕"),
    "wine glass": ("Gelas", "🥛"),
    "book": ("Buku", "📘"),
    "apple": ("Apel", "🍎"),
    "banana": ("Pisang", "🍌"),
    "orange": ("Jeruk", "🍊"),
    "cell phone": ("HP", "📱"),
    "scissors": ("Gunting", "✂️"),
    "spoon": ("Sendok", "🥄"),
    "fork": ("Garpu", "🍴"),
    "knife": ("Pisau", "🔪"),
    "bowl": ("Mangkuk", "🥣"),
    "teddy bear": ("Boneka", "🧸"),
    "sports ball": ("Bola", "⚽"),
    "backpack": ("Tas", "🎒"),
    "handbag": ("Tas", "👜"),
    "remote": ("Remot", "📺"),
    "mouse": ("Mouse", "🖱️"),
    "keyboard": ("Keyboard", "⌨️"),
    "laptop": ("Laptop", "💻"),
    "clock": ("Jam", "⏰"),
    "toothbrush": ("Sikat Gigi", "🪥"),
    "potted plant": ("Tanaman", "🪴"),
    "vase": ("Vas", "🏺"),
    "umbrella": ("Payung", "☂️"),
    "chair": ("Kursi", "🪑"),
    "donut": ("Donat", "🍩"),
    "cake": ("Kue", "🍰"),
    "carrot": ("Wortel", "🥕"),
    "broccoli": ("Brokoli", "🥦"),
    "pizza": ("Pizza", "🍕"),
    "sandwich": ("Roti", "🥪"),
    "hot dog": ("Hot Dog", "🌭"),
    "cat": ("Kucing", "🐱"),
    "dog": ("Anjing", "🐶"),
    "bird": ("Burung", "🐦"),
    "bicycle": ("Sepeda", "🚲"),
    "car": ("Mobil", "🚗"),
    "airplane": ("Pesawat", "✈️"),
    "train": ("Kereta", "🚂"),
    "truck": ("Truk", "🚚"),
    "boat": ("Perahu", "⛵"),
    "kite": ("Layangan", "🪁"),
    "frisbee": ("Frisbee", "🥏"),
    "baseball bat": ("Pemukul", "⚾"),
    "tennis racket": ("Raket", "🎾"),
    "suitcase": ("Koper", "🧳"),
    "tie": ("Dasi", "👔"),
    "hair drier": ("Pengering", "💨"),
}

IGNORED_CLASSES = {
    "person",
    "bed",
    "dining table",
    "couch",
    "tv",
    "toilet",
    "sink",
    "refrigerator",
    "oven",
    "microwave",
}


def translate_object(class_en: str) -> Tuple[str, str]:
    """Return (Indonesian name, emoji) for a COCO class name."""
    key = class_en.lower().strip()
    if key in COCO_ID_MAP:
        return COCO_ID_MAP[key]
    return (class_en.title(), "📦")
