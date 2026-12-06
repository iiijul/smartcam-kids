# 🧮🔤 SmartCam Kids — Belajar Matematika & Bahasa Indonesia dengan Kamera AI

Aplikasi pembelajaran interaktif multi-level (**TK**, **SD 1**, **SD 2–3**) berbasis **Hand Tracking (MediaPipe)** dan **Object Detection (YOLOv8n)** dengan backend **Python FastAPI** dan frontend web ramah anak.

## ✨ Mata Pelajaran & Mode Interaktif

### 🧮 Matematika
1. **🖐️ Jawab Jari (0–10 jari):** Berhitung, penjumlahan, pengurangan, dan perkalian dengan 1–2 tangan.
2. **📦 Hitung Benda + Jari (YOLOv8 + MediaPipe):** Menghitung benda nyata di depan kamera & tantangan gabungan `Benda + Jari = Target`.
3. **🎈 Balon Air-Touch:** Sentuh/cubit balon angka jawaban di udara dengan jari telunjuk.
4. **🔍 Eksplorasi AI:** Mode bebas deteksi tangan + benda secara real-time.

### 🔤 Bahasa Indonesia & Pengenalan Huruf
1. **🎈 Balon Huruf & Kata (Air-Touch):**
   - **TK:** Kenali huruf & huruf awal kata bergambar (`🍎 APEL`, `⚽ BOLA`, dll.).
   - **SD 1:** Lengkapi huruf hilang (`B O _ A`) & tebak suku kata.
   - **SD 2–3:** Sinonim, antonim, dan ejaan baku Bahasa Indonesia.
2. **🖐️ Hitung Suku Kata & Huruf (Hand Tracking):**
   - **TK:** Hitung jumlah huruf & suku kata pendek dengan jari.
   - **SD 1:** Hitung suku kata (`SE-PA-TU`, `MA-TA-HA-RI`, dll.).
   - **SD 2–3:** Hitung huruf vokal, suku kata panjang, dan jumlah kata dalam kalimat.
3. **📦 Benda & Huruf (YOLOv8 + Hand Tracking):**
   - Cari benda nyata sesuai huruf awal (mis. huruf `B` → Botol/Buku/Bola/Boneka).
   - **Eja Benda Nyata:** Tunjukkan benda apa saja ke kamera, layar mengejanya (`B - O - T - O - L`), lalu anak menjawab jumlah hurufnya dengan jari!
4. **✍️ Tulis Huruf di Udara (Air-Tracing):**
   - Jiplak huruf besar (`A, B, C, E, H, I, L, M, O, S, T, U, Z`) di udara menggunakan ujung jari telunjuk dengan jejak tinta pelangi & titik panduan interaktif.

## 🚀 Cara Menjalankan
```bash
source .venv/bin/activate
uvicorn backend.main:app --host 127.0.0.1 --port 8000
```
Lalu buka di browser: **http://127.0.0.1:8000** dan klik **🎥 Nyalakan Kamera**.
