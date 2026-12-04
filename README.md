# 🍎 AgroHue — Detektor Kematangan Buah & Kualitas Permukaan Berbasis Segmentasi HSV, Morfologi Citra, dan Pelacakan Tepi Sobel

Aplikasi web interaktif untuk analisis tingkat kematangan dan kualitas permukaan buah menggunakan pengolahan citra digital murni berbasis piksel. Proyek ini dikembangkan sebagai pemenuhan **Ujian Akhir Praktikum (UAP) Pengolahan Citra Digital (PCD) 2026**.

---

## 1. Gambaran Umum Proyek & Konteks UAP

**AgroHue** adalah aplikasi web yang membantu menganalisis area kematangan buah serta mendeteksi tekstur maupun anomali permukaan (seperti memar, goresan, atau bercak) berdasarkan karakteristik warna dan bentuk kontur.

### Batasan Teknis Utama (Strict Constraints)
Sesuai ketentuan UAP PCD 2026, seluruh pemrosesan citra dibangun dari nol dengan aturan ketat:
- **Teknologi Inti:** Menggunakan **HTML5**, **CSS3**, dan **Vanilla JavaScript (ES6+)** murni dengan **HTML5 Canvas API** (`getImageData`, `createImageData`, `putImageData`).
- **Manipulasi Piksel Manual:** Seluruh algoritma beroperasi langsung pada tingkat piksel melalui array 1D **`Uint8ClampedArray`** berformat RGBA (`[R, G, B, A, ...]`).
- **Tanpa Pustaka Eksternal:** Tidak menggunakan *library* pemrosesan citra instan maupun utilitas grafik pihak ketiga (`OpenCV.js`, `Jimp`, `CamanJS`, `MarvinJ`, `tracking.js`, `Chart.js`, `D3.js`, dll.). Grafik histogram pun digambar manual menggunakan primitif Canvas 2D (`fillRect`, `moveTo`, `lineTo`, `stroke`).
- **Tanpa Filter CSS Native:** Tidak menggunakan properti CSS `filter:` (`blur()`, `grayscale()`, `contrast()`, `brightness()`) maupun `ctx.filter` pada elemen `<canvas>` atau `<img>`.
- **Clamping Ketat `[0, 255]`:** Setiap operasi aritmetika intensitas piksel dibatasi pada rentang bilangan bulat `0–255`.

---

## 2. Integrasi Modul Praktikum PCD

Ketentuan UAP mensyaratkan minimal **3 dari 8 modul praktikum**. **AgroHue** mengintegrasikan **4 modul utama** yang saling terhubung dalam satu *pipeline*:

| No | Modul Praktikum | Implementasi pada AgroHue | Detail Matematis & Pemrosesan Piksel |
| :--- | :--- | :--- | :--- |
| **1** | **Segmentasi Citra** *(Pertemuan 12)* | **Segmentasi Warna Ruang Warna HSV** | Konversi manual RGB `(0–255)` ke HSV (`H: 0–360°`, `S: 0–100%`, `V: 0–100%`). Melakukan *thresholding* rentang `(H_min..H_max, S_min..S_max, V_min..V_max)` dengan dukungan **wrap-around Hue** (misal `345°–25°` untuk spektrum merah) guna menghasilkan *binary mask* (`0` atau `1` / visual `0` atau `255`). |
| **2** | **Morfologi Citra** *(Pertemuan 11)* | **Erosion, Dilation, Opening, dan Closing** | Operasi morfologi biner menggunakan **Structuring Element (SE)** pilihan (`3x3 Square`, `3x3 Cross`, `5x5 Square`). **Opening** (`Erosi → Dilasi`) membersihkan *noise* bintik kecil di latar belakang, sedangkan **Closing** (`Dilasi → Erosi`) menutup lubang kecil pada interior objek buah. |
| **3** | **Pelacakan Tepi / Edge Detection** *(Pertemuan 10)* | **Operator Sobel (`Gx` dan `Gy`)** | Konvolusi manual kernel Sobel `3x3` horizontal (`Gx`) dan vertikal (`Gy`) pada citra grayscale untuk menghitung magnitudo gradien `G = clamp(sqrt(Gx² + Gy²))`. Memisahkan tepi batas kontur luar objek dan anomali/cacat permukaan di dalam interior `binaryMask`. |
| **4** | **Perbaikan Citra & Analisis Histogram** *(Pertemuan 9 UTS & Pertemuan 13)* | **Contrast Stretching, Gamma Correction, & Histogram** | Pra-pemrosesan opsional (*Contrast Stretching* min-max atau *Gamma Correction* `γ = 0.8` / `γ = 1.4` dengan *clamping* `0–255`), konversi grayscale Luminance (`Y = 0.299R + 0.587G + 0.114B`), serta kalkulasi frekuensi intensitas `0–255` untuk **Histogram Input & Output** secara *real-time*. |

---

## 3. Alur Pipeline & Workflow Pemrosesan Citra

Setiap perubahan parameter atau unggahan citra baru mengeksekusi alur *pipeline* berikut secara berurutan:

```text
[1. Unggah Citra (PNG / JPG / JPEG)]
        │
        ▼
[2. Canvas 1 — Citra Asli (Input)]
    • Resizing proporsional (maks. 600px) agar loop piksel responsif
    • Ekstraksi & penyimpanan deep copy Uint8ClampedArray asli (untuk tombol Reset)
        │
        ▼
[3. Opsional: Pra-pemrosesan Perbaikan Citra (preprocessing.js)]
    • Normal / Contrast Stretching / Gamma Correction (γ = 0.8 atau γ = 1.4)
        │
        ▼
[4. Modul 1: Segmentasi Warna HSV (hsvSegmentation.js)]
    • Konversi RGB -> HSV per piksel
    • Thresholding rentang H, S, V (termasuk wrap-around Hue merah) -> Binary Mask
        │
        ▼
[5. Modul 2: Operasi Morfologi Citra (morphology.js)]
    • Pilih Structuring Element (3x3 Square / 3x3 Cross / 5x5 Square)
    • Opening (Erosi -> Dilasi) & Closing (Dilasi -> Erosi) pada Binary Mask
        │
        ▼
[6. Modul 3: Deteksi Tepi & Analisis Permukaan Sobel (edgeSobel.js)]
    • Konversi citra pra-pemrosesan ke Grayscale Luminance
    • Konvolusi kernel Sobel Gx & Gy -> magnitudo gradien G
    • Pisahkan kontur batas luar buah (hijau neon) & cacat/tekstur interior (merah)
        │
        ▼
[7. Canvas 2 (Output) + Pembaruan Panel Informasi Teknis]
    • Render hasil sesuai Mode Tampilan Output (Full / Mask HSV / Morfologi / Edge Map)
    • Render Grafik Histogram Input & Output secara manual ke Canvas
    • Perbarui Matriks SE & Kernel Sobel aktif serta Kartu Hasil Analisis AgroHue
```

---

## 4. Mapping Antarmuka (UI), Fitur, & Struktur Direktori

### Pemetaan Komponen Antarmuka (`index.html`)
1. **Toolbar Utama:**
   - **Unggah Citra (`#fileInput`):** Menerima format `PNG`, `JPG`, `JPEG`.
   - **Tombol Reset (`#btnReset`):** Mengembalikan `Canvas Output`, seluruh slider, dan parameter kontrol ke kondisi awal gambar yang diunggah.
   - **Mode Tampilan Output (`#displayMode`):**
     - `Hasil Lengkap (Segmentasi + Morfologi + Overlay Tepi Sobel)`
     - `Hanya Mask Biner HSV`
     - `Mask Setelah Morfologi (Opening/Closing)`
     - `Peta Tepi Sobel (Edge Map)`
2. **Area Perbandingan 2 Canvas (Side-by-Side):**
   - **Canvas 1 (`#inputCanvas`):** Menampilkan citra asli beserta resolusi piksel (`#inputRes`).
   - **Canvas 2 (`#outputCanvas`):** Menampilkan hasil pemrosesan piksel *real-time* beserta waktu proses (`#outputStatus`).
3. **Panel Kontrol Parameter Interaktif:**
   - **Modul 1 (Segmentasi HSV):** Dropdown Preset Kematangan (`Mentah`, `Setengah Matang`, `Matang`, `Custom`) + 6 slider (`H Min`, `H Max`, `S Min`, `S Max`, `V Min`, `V Max`) dengan tampilan nilai terkini.
   - **Modul 2 (Morfologi Citra):** Dropdown Structuring Element (`3x3 Square`, `3x3 Cross`, `5x5 Square`) + checkbox toggle `Opening` dan `Closing`.
   - **Modul 3 & 4 (Sobel & Perbaikan Citra):** Slider `Ambang Tepi Sobel` (`20–200`) + dropdown `Pra-pemrosesan` (`Normal`, `Contrast Stretching`, `Gamma 0.8`, `Gamma 1.4`).
4. **Panel Informasi Teknis:**
   - **Histogram Input & Output (`#histInputCanvas`, `#histOutputCanvas`):** Grafik distribusi intensitas R, G, B, dan Luminance (`0–255`).
   - **Visualisasi Matriks Kernel & SE:** Tabel HTML dinamis untuk Structuring Element aktif (`#seMatrix`) dan Kernel Sobel (`#sobelGx`, `#sobelGy`).
   - **Kartu Hasil Analisis AgroHue:** Menampilkan Estimasi Kematangan Dominan, Persentase Area Buah Terdeteksi, Indeks Cacat/Ketidakrataan Permukaan, Status Kualitas Permukaan, serta ringkasan rentang HSV dan ambang Sobel aktif.

### Struktur Direktori Proyek
```text
agrohue-uap/
├── index.html                      # Struktur antarmuka utama (UI)
├── README.md                       # Dokumentasi teknis & panduan proyek UAP
├── css/
│   └── style.css                   # Styling responsif, tata letak 2 canvas, kontrol, & panel teknis
├── js/
│   ├── app.js                      # Entry point inisialisasi, upload gambar, & orkestrasi event
│   ├── core/
│   │   ├── imageBuffer.js          # Utilitas ImageData, deep copy buffer, indeks piksel, clamping 0-255
│   │   └── pipeline.js             # Orkestrasi urutan algoritma end-to-end & fungsi Reset
│   ├── modules/
│   │   ├── preprocessing.js        # Grayscale Luminance, Contrast Stretching, & Gamma Correction
│   │   ├── hsvSegmentation.js      # Konversi manual RGB -> HSV, preset kematangan, & thresholding
│   │   ├── morphology.js           # Generator SE, Erosion, Dilation, Opening, & Closing
│   │   ├── edgeSobel.js            # Konvolusi manual Sobel Gx/Gy, magnitudo, & metrik cacat permukaan
│   │   └── histogram.js            # Kalkulasi distribusi piksel 0-255 & rendering grafik ke Canvas
│   └── ui/
│       └── controls.js             # Binding slider, dropdown preset/SE, & pembaruan panel info teknis
└── assets/
    └── samples/                    # Sampel citra buah untuk pengujian (PNG/JPG/JPEG)
```

---

## 5. Kamus Terminologi & Catatan Kalibrasi/Tuning

| Istilah | Penjelasan Singkat |
| :--- | :--- |
| **Hue (`H`, 0–360°)** | Atribut warna dasar pada roda warna (Merah sekitar `0°/360°`, Kuning `60°`, Hijau `120°`, Biru `240°`). |
| **Saturation (`S`, 0–100%)** | Tingkat kemurnian/kepekatan warna. Nilai rendah mendekati abu-abu/putih; nilai tinggi berarti warna pekat. |
| **Value (`V`, 0–100%)** | Tingkat kecerahan warna dari gelap (`0%`) hingga terang (`100%`). |
| **Wrap-around Hue** | Kondisi ketika `H_min > H_max` (contoh: `345°` sampai `25°` untuk buah matang merah). Rentang diuji menggunakan logika `H >= H_min \|\| H <= H_max` karena warna merah melintasi batas `360°/0°`. |
| **Binary Mask** | Peta biner berukuran `width × height` bernilai `1` (putih `255`) untuk piksel objek buah dan `0` (hitam `0`) untuk latar belakang. |
| **Structuring Element (SE)** | Matriks kernel biner kecil (`3x3 Square`, `3x3 Cross`, `5x5 Square`) yang menentukan bentuk ketetanggaan saat operasi morfologi. |
| **Opening (`Erosi → Dilasi`)** | Mengikis lalu melebarkan mask untuk menghapus *noise* bintik-bintik kecil di latar belakang tanpa mengubah ukuran objek utama secara drastis. |
| **Closing (`Dilasi → Erosi`)** | Melebarkan lalu mengikis mask untuk menutup lubang-lubang kecil di dalam area buah (misalnya akibat pantulan cahaya/*specular highlight*). |
| **Gradien Sobel (`Gx`, `Gy`)** | Turunan spasial diskret arah horizontal dan vertikal untuk mendeteksi perubahan intensitas tajam (tepi kontur maupun bercak/goresan permukaan). |
| **Clamping `0–255`** | Pembatasan hasil perhitungan numerik agar tetap berada di rentang valid 8-bit per kanal `[0, 255]`. |

### Mengapa Kalibrasi / Tuning Parameter Diperlukan?
- **Variasi Pencahayaan & Bayangan:** Foto buah di bawah cahaya redup atau terlalu terang menggeser nilai `V` dan `S`. Gunakan **Gamma Correction (`γ = 0.8` untuk mencerahkan, `γ = 1.4` untuk menggelapkan)** atau **Contrast Stretching** sebelum mengatur slider HSV.
- **Pantulan Cahaya (Specular Highlight):** Kilap pada kulit buah memiliki saturasi `S` sangat rendah sehingga bisa bolong pada *mask* HSV; aktifkan **Closing** untuk menutup lubang tersebut.
- **Kemiripan Warna Latar Belakang:** Jika latar belakang memiliki bintik warna mirip buah, aktifkan **Opening** atau naikkan `S Min`.
- **Sensitivitas Tekstur Permukaan:** Atur **Ambang Tepi Sobel** (`20–200`): nilai kecil lebih sensitif mendeteksi bercak halus, sedangkan nilai besar hanya menangkap tepi tajam/cacat mencolok.

---

## 6. Panduan Penggunaan, Pengujian, & Pengemasan UAP

### Cara Menjalankan Aplikasi Secara Lokal
1. Pastikan seluruh file berada dalam struktur folder `agrohue-uap/`.
2. Buka `agrohue-uap/index.html` langsung di browser modern (Chrome, Edge, Firefox), **atau** jalankan *local static server* agar lebih optimal:
   ```bash
   # Menggunakan Python 3 dari dalam folder agrohue-uap/
   python -m http.server 8080
   ```
   Lalu buka `http://localhost:8080` di browser.

### Langkah Pengujian & Tuning pada Sampel Buah
1. Klik **📁 Unggah Citra** dan pilih salah satu gambar uji dari `assets/samples/` (misalnya `apel_matang.png`, `apel_cacat_bercak.png`, `mangga_mentah.png`, `jeruk_setengah_matang.png`) atau foto buah Anda sendiri.
2. Pilih **Preset Kematangan** yang sesuai (`Mentah`, `Setengah Matang`, atau `Matang`), lalu haluskan slider `H/S/V` jika diperlukan.
3. Ganti **Mode Tampilan Output** ke *Hanya Mask Biner HSV* dan *Mask Setelah Morfologi* untuk memverifikasi efek **Opening** dan **Closing** terhadap *noise* maupun lubang objek.
4. Kembalikan ke **Hasil Lengkap**, lalu geser **Ambang Tepi Sobel** untuk mengamati pemisahan kontur luar (hijau) dan anomali permukaan (merah) serta perubahan **Indeks Cacat Permukaan** pada Kartu Hasil Analisis.
5. Tekan **↺ Reset** untuk memastikan citra output dan seluruh parameter kembali ke kondisi awal unggahan.

### Ketentuan Tim & Format Pengumpulan UAP PCD 2026
- **Pembagian Tim (4–5 Mahasiswa):**
  - *UI/UX & Core Pipeline:* `index.html`, `css/style.css`, `imageBuffer.js`, `pipeline.js`, fitur Upload & Reset.
  - *Segmentasi HSV & Pra-pemrosesan:* `hsvSegmentation.js`, `preprocessing.js`.
  - *Morfologi Citra:* `morphology.js` (Erosion, Dilation, Opening, Closing, SE).
  - *Deteksi Tepi Sobel & Histogram:* `edgeSobel.js`, `histogram.js`.
  - *QA Testing, Dokumentasi PDF & Video Demo:* Uji sampel citra, penyusunan laporan PDF, dan koordinasi video demo YouTube (**10–15 menit**, menampilkan *webcam* dan suara seluruh anggota).
- **Format Arsip Pengumpulan:**
  - Nama file ZIP: `UAP_PCD2026_[Kelas]_[NamaKelompok].zip` *(Contoh: `UAP_PCD2026_KelasA_Kelompok03.zip`)*.
  - Isi arsip: Seluruh *source code* (`index.html`, `README.md`, `css/`, `js/`, `assets/samples/`) beserta **1 dokumen PDF** (Judul Proyek & Studi Kasus, Daftar Nama & NPM beserta rincian tugas, Link Video Demo YouTube, dan *Screenshot* aplikasi saat dijalankan).
