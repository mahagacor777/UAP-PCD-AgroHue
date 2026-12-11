# 🎬 Script Video Presentasi & Demo UAP PCD 2026
**Judul Proyek:** AgroHue — Detektor Kematangan Buah & Kualitas Permukaan Berbasis HSV dan Morfologi  
**Target Durasi Total:** ± 12–14 Menit *(sesuai rentang wajib 10–15 menit dengan webcam + suara seluruh anggota)*  
**Platform Perekaman:** OBS Studio / Zoom / Discord (Screen Share + Webcam seluruh 5 anggota)

---

## 👥 Pembagian Peran Tim
- **Anggota 1 (UI/UX & Core Pipeline):** `index.html`, `css/style.css`, `js/core/imageBuffer.js`, `js/core/pipeline.js`, fitur Upload & Reset.
- **Anggota 2 (Modul Segmentasi HSV & Pra-pemrosesan):** `js/modules/hsvSegmentation.js` & `js/modules/preprocessing.js`.
- **Anggota 3 (Modul Morfologi Citra):** `js/modules/morphology.js` (*Erosion, Dilation, Opening, Closing, Structuring Element*).
- **Anggota 4 (Modul Deteksi Tepi Sobel & Histogram):** `js/modules/edgeSobel.js` & `js/modules/histogram.js`.
- **Anggota 5 (QA Testing, Dokumentasi PDF & Koordinasi Video Demo):** Pengujian sampel citra buah, dokumen ringkasan PDF, dan pengeditan/pengunggahan video demo YouTube.

---

## BAGIAN 1: Pembukaan & Perkenalan (1–2 Menit)

### 1.1. Pembukaan & Perkenalan Tim *(Durasi: ± 1 Menit 30 Detik — Anggota 5, diikuti perkenalan singkat Anggota 1–4)*

**Narasi:**
> **Anggota 5:** "Assalamu'alaikum warahmatullahi wabarakatuh, salam sejahtera untuk kita semua. Selamat pagi/siang/sore Bapak/Ibu dosen dan rekan-rekan asisten praktikum. Pada kesempatan kali ini, kelompok kami akan mempresentasikan proyek Ujian Akhir Praktikum Pengolahan Citra Digital 2026 yang berjudul **AgroHue — Detektor Kematangan Buah dan Kualitas Permukaan Berbasis Segmentasi HSV, Morfologi Citra, dan Pelacakan Tepi Sobel**."
>
> "Sebelum masuk ke demonstrasi, izinkan kami memperkenalkan anggota tim beserta pembagian tugasnya:"
> - **Anggota 1:** "Saya [Nama Anggota 1], NPM [NPM], bertanggung jawab pada UI/UX (`index.html`, `style.css`), fitur Upload dan Reset, serta Core Pipeline pada `imageBuffer.js` dan `pipeline.js`."
> - **Anggota 2:** "Saya [Nama Anggota 2], NPM [NPM], bertanggung jawab pada modul Pra-pemrosesan (`preprocessing.js`) dan Segmentasi Warna HSV (`hsvSegmentation.js`)."
> - **Anggota 3:** "Saya [Nama Anggota 3], NPM [NPM], bertanggung jawab pada modul Morfologi Citra (`morphology.js`), meliputi Erosi, Dilasi, Opening, Closing, dan Structuring Element."
> - **Anggota 4:** "Saya [Nama Anggota 4], NPM [NPM], bertanggung jawab pada modul Pelacakan Tepi Sobel (`edgeSobel.js`) dan visualisasi Histogram (`histogram.js`)."
> - **Anggota 5:** "Dan saya [Nama Anggota 5], NPM [NPM], bertanggung jawab pada QA Testing sampel citra buah, penyusunan laporan PDF, serta koordinasi video demo ini."
>
> **Anggota 5:** "Singkatnya, **AgroHue** dirancang sebagai alat bantu analisis area kematangan buah sekaligus pendeteksi cacat atau tekstur permukaan seperti bercak dan memar. Aplikasi ini dibangun 100% menggunakan **HTML5, CSS3, dan Vanilla JavaScript** dengan **HTML5 Canvas API** (`getImageData` dan `putImageData`), memanipulasi array piksel `Uint8ClampedArray` RGBA secara manual, tanpa *library* eksternal seperti OpenCV.js maupun filter CSS *native*."

**Yang Dilakukan Saat Membaca:**
- Tampilkan seluruh webcam anggota kelompok di layar (grid atau *overlay* sudut).
- Buka halaman utama aplikasi **AgroHue** (`index.html` melalui `http://localhost:8080`) dalam kondisi awal sebelum citra diunggah.
- Saat **Anggota 5** menyebut teknologi inti, arahkan kursor ke *badge* header bertuliskan `UAP Pengolahan Citra Digital 2026 · 100% Vanilla JS (Tanpa Library Eksternal)` dan tunjuk sekilas area dua *canvas* kosong (`Canvas 1 — Citra Asli` dan `Canvas 2 — Citra Hasil`).

---

## BAGIAN 2: Demo Fungsionalitas & Tampilan Aplikasi (4–5 Menit)

> **Catatan Alur:** Bagian ini dipandu oleh **Anggota 1** (mengoperasikan UI) bersama **Anggota 5** (menjelaskan skenario uji QA pada 3 jenis buah berbeda).

### 2.1. Pengenalan Antarmuka & Uji 1 — Buah Mentah Berwarna Hijau *(Durasi: ± 1 Menit 30 Detik)*

**Narasi:**
> **Anggota 1:** "Baik, mari kita lihat tampilan antarmuka AgroHue. Di bagian atas terdapat toolbar berisi tombol **Unggah Citra**, tombol **Reset**, dan dropdown **Mode Tampilan Output**. Di tengah ada perbandingan dua *canvas* secara *side-by-side*, dan di bawahnya terdapat panel kontrol untuk empat modul PCD serta panel informasi teknis berisi histogram, matriks kernel, dan kartu hasil analisis."
>
> **Anggota 5:** "Untuk pengujian pertama, kita akan menguji **buah mentah berwarna hijau** menggunakan sampel `mangga_mentah.png`."
>
> **Anggota 1:** "Kita klik tombol **Unggah Citra**, lalu pilih `mangga_mentah.png` dari folder `assets/samples/`. Terlihat pada **Canvas 1 (Citra Asli)** muncul gambar mangga hijau berukuran `320 × 240 px`, dan seluruh kontrol parameter langsung aktif. Karena preset bawaan masih di *Matang (Merah)*, pada **Canvas 2 (Citra Hasil)** area buah belum terdeteksi—persentase area masih `0.00%`."
>
> **Anggota 1:** "Sekarang kita ubah dropdown **Preset Kematangan** menjadi **Mentah (Hijau)**. Seketika slider HSV menyesuaikan ke `H: 45°–150°`, `S: 25–100%`, `V: 20–100%`, dan pada **Canvas 2** objek mangga langsung tersegmentasi dengan garis kontur hijau neon di tepinya. Di **Kartu Hasil Analisis**, estimasi kematangan terbaca **Mentah (Dominan Hijau)** dengan luas area sekitar `19.55%` dan status **Permukaan Mulus / Baik**."

**Yang Dilakukan Saat Membaca:**
- Gerakkan kursor menunjuk toolbar (`Unggah Citra`, `Reset`, `Mode Tampilan Output`), area `Canvas 1` & `Canvas 2`, lalu scroll sedikit ke panel kontrol & panel info teknis.
- Klik tombol **📁 Unggah Citra**, pilih file `assets/samples/mangga_mentah.png`.
- Tunjuk label resolusi di bawah `Canvas 1` (`320 × 240 px`) dan angka `0.00%` pada `Kartu Hasil Analisis`.
- Klik dropdown **Preset Kematangan** → pilih **Mentah (Hijau)**.
- Arahkan kursor ke slider `H Min (45)`, `H Max (150)`, lalu ke `Canvas 2` untuk memperlihatkan buah mangga tersegmentasi, dan terakhir tunjuk baris `Estimasi Kematangan Dominan` serta `Status Kualitas Permukaan` di `Kartu Hasil Analisis`.

---

### 2.2. Uji 2 — Buah Matang Berwarna Merah & Perbandingan Permukaan Cacat + Morfologi *(Durasi: ± 1 Menit 45 Detik)*

**Narasi:**
> **Anggota 5:** "Pengujian kedua adalah **buah matang berwarna merah**, sekaligus kita bandingkan efek **Morfologi Citra**, **Pra-pemrosesan**, dan **Deteksi Tepi Sobel** pada buah mulus versus buah bercacat."
>
> **Anggota 1:** "Kita unggah file `apel_cacat_bercak.png`, lalu ubah **Preset Kematangan** ke **Matang (Merah/Oranye Tua)** dengan rentang Hue *wrap-around* `345°–25°`. Pertama, mari kita ubah **Mode Tampilan Output** ke **Hanya Mask Biner HSV**."
>
> **Anggota 1:** "Perhatikan pada **Canvas 2**, selain siluet apel putih, terdapat beberapa bintik *noise* putih kecil di latar belakang dan lubang kecil di dalam objek. Sekarang kita pindah ke mode **Mask Setelah Morfologi (Opening/Closing)**. Karena *checkbox* **Opening** dan **Closing** aktif dengan Structuring Element **3x3 Square**, bintik *noise* di luar hilang oleh Opening dan lubang di dalam tertutup oleh Closing. Coba kita ubah dropdown **Structuring Element** ke **3x3 Cross** dan **5x5 Square**—perhatikan tabel **Matriks Structuring Element Aktif** di bawah ikut berubah secara *real-time*, dan tepi mask menjadi lebih halus dengan `5x5 Square`."
>
> **Anggota 1:** "Kita kembalikan **Mode Tampilan Output** ke **Hasil Lengkap**. Sekarang coba kita geser slider **Ambang Tepi Sobel** dari `80` turun ke `55`. Terlihat pada **Canvas 2**, bercak memar di permukaan apel langsung ditandai warna merah terang, dan di **Kartu Hasil Analisis** nilai **Indeks Cacat Permukaan** meningkat. Kita juga bisa lihat perubahan distribusi warna pada **Histogram Citra Input vs Output** saat mengubah dropdown **Pra-pemrosesan** dari *Normal* ke *Contrast Stretching* atau *Gamma Correction (γ = 0.8)*."

**Yang Dilakukan Saat Membaca:**
- Klik **📁 Unggah Citra**, pilih `assets/samples/apel_cacat_bercak.png`.
- Ubah **Preset Kematangan** → **Matang (Merah/Oranye Tua)**.
- Ubah **Mode Tampilan Output** → **Hanya Mask Biner HSV**, tunjuk bintik *noise* di latar belakang `Canvas 2`.
- Ubah **Mode Tampilan Output** → **Mask Setelah Morfologi (Opening/Closing)**, tunjuk `Canvas 2` yang sudah bersih.
- Klik *checkbox* **Opening** (matikan sebentar lalu nyalakan lagi) dan ubah dropdown **Structuring Element** ke `3x3 Cross`, lalu `5x5 Square`, sambil menunjuk tabel **Matriks Structuring Element Aktif** di panel info teknis.
- Kembalikan **Mode Tampilan Output** → **Hasil Lengkap**.
- Geser slider **Ambang Tepi Sobel** dari `80` ke `55`, tunjuk piksel merah (cacat) di dalam apel pada `Canvas 2` dan angka **Indeks Cacat** pada `Kartu Hasil Analisis`.
- Ubah dropdown **Pra-pemrosesan** ke **Contrast Stretching**, lalu **Gamma Correction (γ = 0.8)**, dan tunjuk perubahan kurva pada **Histogram Citra Output**.

---

### 2.3. Uji 3 — Buah Matang Berwarna Kuning, Mode Edge Map, & Tombol Reset *(Durasi: ± 1 Menit 15 Detik)*

**Narasi:**
> **Anggota 5:** "Pengujian ketiga adalah **buah berwarna kuning**, menggunakan sampel `jeruk_setengah_matang.png` yang merepresentasikan spektrum kuning-jingga."
>
> **Anggota 1:** "Kita unggah `jeruk_setengah_matang.png`, lalu pilih preset **Setengah Matang (Kuning/Jingga)** (`H: 20°–50°`). Untuk buah matang berwarna kuning pekat seperti pisang atau lemon matang yang rentang Hue-nya sedikit lebih lebar ke arah `55°–60°`, pengguna cukup menggeser slider **H Max** ke `58`—otomatis preset berubah menjadi **Custom (Manual)** dan seluruh piksel kuning tersegmentasi sempurna."
>
> **Anggota 1:** "Jika kita ubah **Mode Tampilan Output** ke **Peta Tepi Sobel (Edge Map)**, **Canvas 2** hanya menampilkan garis gradien Sobel di sekitar kontur buah dan tangkainya. Terakhir, mari kita uji tombol **Reset**. Saat tombol **Reset** diklik, **Canvas 2** langsung kembali ke citra asli yang diunggah, seluruh slider dan dropdown kembali ke nilai awal, dan kartu analisis dikosongkan tanpa perlu mengunggah ulang gambar."

**Yang Dilakukan Saat Membaca:**
- Klik **📁 Unggah Citra**, pilih `assets/samples/jeruk_setengah_matang.png`.
- Ubah **Preset Kematangan** → **Setengah Matang (Kuning/Jingga)**.
- Geser slider **H Max** dari `50` ke `58`, tunjuk dropdown preset yang otomatis berubah ke **Custom (Manual)** dan `Canvas 2` yang ter-update *real-time*.
- Ubah **Mode Tampilan Output** → **Peta Tepi Sobel (Edge Map)**, tunjuk garis kontur putih di `Canvas 2`.
- Klik tombol **↺ Reset**, tunjuk `Canvas 2` yang kembali sama persis dengan `Canvas 1`, serta slider dan kartu analisis yang kembali ke kondisi awal.

---

## BAGIAN 3: Penjelasan Kode & Algoritma PCD (4–6 Menit — Bagian Paling Rinci)

> **Total Durasi Bagian 3:** ± 5 Menit 30 Detik (terbagi ke Anggota 1, 2, 3, dan 4).

### 3.1. ImageBuffer & Core Pipeline *(Durasi: ± 1 Menit 15 Detik — Anggota 1)*

**Narasi:**
> **Anggota 1:** "Sekarang kita masuk ke penjelasan kode dan algoritma di balik layar. Fondasi manipulasi piksel berada pada `js/core/imageBuffer.js`. Ketika citra diunggah, fungsi `drawImageToCanvas` menyesuaikan ukuran maksimal `600px` secara proporsional agar loop piksel JavaScript tetap cepat, menggambar ke `inputCanvas`, lalu mengekstrak buffer piksel menggunakan `inputCtx.getImageData(0, 0, targetW, targetH)`."
>
> "Seluruh algoritma bekerja pada array 1D `Uint8ClampedArray` berformat RGBA, di mana setiap piksel memakan 4 indeks berurutan: Red, Green, Blue, dan Alpha. Untuk mengakses koordinat `(x, y)` secara manual, kita gunakan fungsi `getPixelIndex(x, y, width)` dengan rumus `(y * width + x) * 4`. Selain itu, terdapat `cloneImageData` yang membuat `new Uint8ClampedArray(imageData.data)` agar buffer asli tidak pernah termutasi sehingga tombol Reset selalu aman, serta fungsi `clamp(value)` yaitu `Math.max(0, Math.min(255, Math.round(value)))`."
>
> "Kemudian pada `js/core/pipeline.js`, fungsi `runPipeline(originalImageData, params)` mengorkestrasi lima tahap berurutan: Pra-pemrosesan opsional → Segmentasi HSV → Morfologi Opening/Closing → Deteksi Tepi Sobel pada citra grayscale → hingga komposisi `outputImageData` di fungsi `composeFullOutput` dan perhitungan histogram Input maupun Output."

**Yang Dilakukan Saat Membaca:**
- Buka editor kode (VS Code) pada file `js/core/imageBuffer.js`.
- Sorot fungsi `clamp` (baris 20–22), `cloneImageData` (baris 43–53), `getPixelIndex` (baris 65–67), dan `drawImageToCanvas` (baris 78–107).
- Pindah ke tab `js/core/pipeline.js`, sorot `runPipeline` (baris 101–171) sambil mengarahkan kursor dari tahap 1 sampai tahap 7.
- Pindah sekilas ke `composeFullOutput` (baris 20–56) untuk menunjuk pewarnaan piksel cacat (`255, 52, 72`), kontur luar (`60, 255, 140`), dan peredupan latar belakang (`* 0.22`).

---

### 3.2. Pra-pemrosesan & Segmentasi Warna HSV *(Durasi: ± 1 Menit 30 Detik — Anggota 2)*

**Narasi:**
> **Anggota 2:** "Selanjutnya pada `js/modules/preprocessing.js`, kami mengimplementasikan tiga fungsi perbaikan citra manual. Pertama, `toGrayscaleLuminance` menggunakan rumus Luminance standar ITU-R BT.601: `Y = clamp(0.299 * R + 0.587 * G + 0.114 * B)` untuk kebutuhan Sobel. Kedua, `applyGammaCorrection` menggunakan rumus `out = clamp(255 * Math.pow(val / 255, gamma))` yang kami optimasi dengan Look-Up Table 256 entri. Ketiga, `applyContrastStretching` mencari nilai `minVal` dan `maxVal` intensitas RGB seluruh citra, lalu memetakan ulang dengan `out = clamp(((val - minVal) / (maxVal - minVal || 1)) * 255)`."
>
> "Masuk ke Modul 1 pada `js/modules/hsvSegmentation.js`. Mengapa HSV? Karena ruang warna RGB sensitif terhadap perubahan terang-gelap, sedangkan HSV memisahkan warna murni (*Hue*) dari kepekatan (*Saturation*) dan kecerahan (*Value*). Pada fungsi `rgbToHsv(r, g, b)`, komponen RGB dinormalisasi ke `0..1` (`rn, gn, bn`), lalu dicari `cMax`, `cMin`, dan `delta = cMax - cMin`. Nilai *Hue* (`0°–360°`) dihitung berdasarkan kanal dominannya—misalnya jika `cMax === rn`, maka `H = 60 * (((gn - bn) / delta) % 6)`, dan jika `H < 0` ditambah `360`. Sementara `S = cMax === 0 ? 0 : (delta / cMax) * 100` dan `V = cMax * 100`."
>
> "Pada fungsi `segmentByHsv`, kami menangani kasus khusus **wrap-around Hue** untuk warna merah yang melintasi `360°` dan `0°` (seperti preset *Matang* `345°–25°`). Jika `hMin > hMax`, kondisi pengecekan menjadi `h >= hMin || h <= hMax`. Piksel yang memenuhi rentang H, S, dan V diberi nilai `1` pada `Uint8Array` `mask` dan `255` pada `maskImageData`."

**Yang Dilakukan Saat Membaca:**
- Buka `js/modules/preprocessing.js`, sorot rumus di `toGrayscaleLuminance` (baris 25), `applyGammaCorrection` (baris 49–51), dan `applyContrastStretching` (baris 88–90).
- Pindah ke `js/modules/hsvSegmentation.js`, sorot objek `PRESETS` (baris 17–41) khususnya preset `matang` (`hMin: 345, hMax: 25`).
- Scroll ke fungsi `rgbToHsv` (baris 61–87) dan sorot blok percabangan `delta !== 0` serta perhitungan `s` dan `v`.
- Scroll ke `segmentByHsv` (baris 97–138), sorot baris `const isWrapAround = hMin > hMax;` dan `const hMatch = isWrapAround ? h >= hMin || h <= hMax : h >= hMin && h <= hMax;`.

---

### 3.3. Morfologi Citra Biner *(Durasi: ± 1 Menit 15 Detik — Anggota 3)*

**Narasi:**
> **Anggota 3:** "Mask biner hasil segmentasi HSV biasanya masih memiliki *noise* bintik di luar objek atau lubang kecil di dalam buah akibat pantulan cahaya. Untuk mengatasinya, pada `js/modules/morphology.js` kami mengimplementasikan operasi morfologi berbasis **Structuring Element (SE)**."
>
> "Fungsi `getStructuringElement(type)` menyediakan tiga kernel biner: `3x3-square`, `3x3-cross`, dan `5x5-square`. Pada fungsi `erodeMask(mask, width, height, kernel)`, sebuah piksel pusat `(x, y)` bernilai `1` **hanya jika seluruh** piksel tetangga yang bersesuaian dengan elemen `1` pada kernel juga bernilai `1`; piksel di luar batas tepi gambar dianggap `0`. Sebaliknya, pada `dilateMask`, piksel pusat bernilai `1` **jika minimal satu** tetangga yang bersesuaian dengan elemen `1` pada kernel bernilai `1`."
>
> "Dari dua operasi dasar tersebut, kami membangun `openingMask` yang menjalankan `dilateMask(erodeMask(mask))` untuk mengikis *noise* bintik kecil di latar belakang lalu mengembalikan ukuran objek utama, serta `closingMask` yang menjalankan `erodeMask(dilateMask(mask))` untuk melebarkan objek guna menutup lubang interior lalu mengembalikan bentuk semula."

**Yang Dilakukan Saat Membaca:**
- Buka `js/modules/morphology.js`, sorot `getStructuringElement` (baris 20–43).
- Scroll ke `erodeMask` (baris 55–91) dan sorot variabel `allMatch` serta pengecekan batas `nx < 0 || nx >= width || mask[ny * width + nx] === 0`.
- Scroll ke `dilateMask` (baris 103–131) dan sorot variabel `anyHit`.
- Sorot `openingMask` dan `closingMask` (baris 137–147).
- Pindah sebentar ke browser, tunjuk tabel **Matriks Structuring Element Aktif** dan hasil `Canvas 2` dalam mode `Mask Setelah Morfologi`.

---

### 3.4. Deteksi Tepi Sobel & Histogram *(Durasi: ± 1 Menit 30 Detik — Anggota 4)*

**Narasi:**
> **Anggota 4:** "Terakhir, pada `js/modules/edgeSobel.js`, kami menerapkan deteksi tepi **Operator Sobel** menggunakan dua kernel konvolusi 3×3: `SOBEL_GX` (`[[-1,0,1],[-2,0,2],[-1,0,1]]`) untuk gradien horizontal dan `SOBEL_GY` (`[[-1,-2,-1],[0,0,0],[1,2,1]]`) untuk gradien vertikal. Fungsi `detectEdgesSobel` melakukan konvolusi manual pada citra grayscale untuk setiap piksel interior `(x, y)` dari `1` hingga `width - 2` dan `1` hingga `height - 2`, lalu menghitung magnitudo gradien `mag = clamp(Math.sqrt(gx * gx + gy * gy))`."
>
> "Keunggulan di AgroHue adalah pemisahan tepi pada `binaryMask`: jika piksel mask memiliki tetangga `0` di sekelilingnya, ia ditandai sebagai `boundaryMask` (kontur luar buah). Sedangkan jika ia berada di dalam interior buah dan `mag >= edgeThreshold`, ia ditandai sebagai `interiorDefectMask` (anomali atau bercak permukaan). Dari sini kita hitung `areaPercent` dan `defectIndexPercent = (defectPixelCount / maskPixelCount) * 100`."
>
> "Sementara itu, pada `js/modules/histogram.js`, fungsi `calculateHistogram` membuat empat `Uint32Array(256)` untuk menghitung frekuensi intensitas `0–255` kanal R, G, B, dan Luminance. Lalu `renderHistogramToCanvas` menggambar sumbu, kisi, batang Luminance, dan kurva R/G/B secara manual memakai primitif Canvas 2D `fillRect`, `moveTo`, `lineTo`, dan `stroke` tanpa *library chart*."

**Yang Dilakukan Saat Membaca:**
- Buka `js/modules/edgeSobel.js`, sorot konstanta `SOBEL_GX` & `SOBEL_GY` (baris 17–27).
- Scroll ke `detectEdgesSobel` (baris 48–137), sorot loop konvolusi `gx` & `gy`, baris `mag = clampVal(Math.sqrt(gx * gx + gy * gy))`, serta blok pemisahan `isBoundary` vs `interiorDefectMask` dan perhitungan `areaPercent` / `defectIndexPercent`.
- Pindah ke `js/modules/histogram.js`, sorot `calculateHistogram` (baris 18–47) dan `renderHistogramToCanvas` (baris 54–120), khususnya pemanggilan `ctx.fillRect`, `ctx.moveTo`, `ctx.lineTo`, dan `ctx.stroke`.
- Pindah ke browser, arahkan kursor ke **Histogram Input & Output**, **Kernel Sobel Gx & Gy**, dan **Kartu Hasil Analisis AgroHue**.

---

## BAGIAN 4: Analisis Hasil & Penutup (1–2 Menit)

### 4.1. Kesimpulan Pengujian & Penutup *(Durasi: ± 1 Menit 30 Detik — Anggota 5)*

**Narasi:**
> **Anggota 5:** "Dari seluruh pengujian yang telah kami lakukan pada sampel buah mentah hijau, buah matang merah (baik mulus maupun bercacat), serta buah kuning-jingga, dapat disimpulkan bahwa integrasi empat modul praktikum PCD—yaitu Pra-pemrosesan & Histogram, Segmentasi HSV dengan *wrap-around* Hue, Morfologi Opening/Closing, serta Pelacakan Tepi Sobel—mampu memisahkan objek buah dari latar belakang, membersihkan *noise*, dan mengkuantifikasi tingkat cacat permukaan secara *real-time*."
>
> "Kami juga mencatat bahwa akurasi segmentasi sangat bergantung pada kalibrasi rentang HSV terhadap kondisi pencahayaan. Fitur *Contrast Stretching* dan *Gamma Correction* sangat membantu menstabilkan warna sebelum segmentasi dilakukan."
>
> "Seluruh kode sumber AgroHue mematuhi ketentuan UAP: 100% *pixel-level manipulation* pada `Uint8ClampedArray` tanpa *library* eksternal dan tanpa filter CSS *native*. Demikian presentasi dan demo dari kelompok kami. Terima kasih atas perhatian Bapak/Ibu dosen dan rekan-rekan asisten. Wassalamu'alaikum warahmatullahi wabarakatuh."

**Yang Dilakukan Saat Membaca:**
- Tampilkan kembali seluruh webcam anggota kelompok bersama tampilan akhir aplikasi **AgroHue** di layar.
- Saat menyebut kalibrasi dan empat modul, tunjuk sekilas panel kontrol dan **Kartu Hasil Analisis AgroHue**.
- Akhiri dengan salam bersama dan hentikan rekaman.
