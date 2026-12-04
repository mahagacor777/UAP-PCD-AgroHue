/**
 * ============================================================
 * AgroHue — js/modules/morphology.js
 * Modul 2: Morfologi Citra Biner (Pertemuan 11)
 * ============================================================
 * Mengimplementasikan Erosion, Dilation, Opening (Erosi -> Dilasi),
 * dan Closing (Dilasi -> Erosi) dengan Structuring Element (SE)
 * yang dapat dipilih: 3x3 Square, 3x3 Cross, dan 5x5 Square.
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  /**
   * Menghasilkan matriks Structuring Element (SE) biner berdasarkan tipe yang dipilih.
   * @param {"3x3-square"|"3x3-cross"|"5x5-square"} type - Tipe SE
   * @returns {number[][]} Matriks 2D berisi 0 dan 1
   */
  function getStructuringElement(type) {
    if (type === "3x3-cross") {
      return [
        [0, 1, 0],
        [1, 1, 1],
        [0, 1, 0],
      ];
    }
    if (type === "5x5-square") {
      return [
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1],
      ];
    }
    // Default: 3x3-square
    return [
      [1, 1, 1],
      [1, 1, 1],
      [1, 1, 1],
    ];
  }

  /**
   * Operasi Erosi Biner:
   * Piksel pusat (x, y) bernilai 1 HANYA JIKA seluruh piksel tetangga yang
   * bersesuaian dengan elemen 1 pada kernel bernilai 1.
   * Piksel di luar batas citra dianggap bernilai 0.
   * @param {Uint8Array} mask - Mask biner (0 atau 1) berukuran width * height
   * @param {number} width - Lebar citra
   * @param {number} height - Tinggi citra
   * @param {number[][]} kernel - Matriks Structuring Element
   * @returns {Uint8Array} Mask biner hasil erosi
   */
  function erodeMask(mask, width, height, kernel) {
    const out = new Uint8Array(width * height);
    const kRows = kernel.length;
    const kCols = kernel[0].length;
    const halfY = Math.floor(kRows / 2);
    const halfX = Math.floor(kCols / 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let allMatch = true;

        for (let ky = 0; ky < kRows && allMatch; ky++) {
          const ny = y + (ky - halfY);
          if (ny < 0 || ny >= height) {
            // Cek apakah ada elemen kernel === 1 di baris ini
            for (let kx = 0; kx < kCols; kx++) {
              if (kernel[ky][kx] === 1) {
                allMatch = false;
                break;
              }
            }
            continue;
          }

          for (let kx = 0; kx < kCols; kx++) {
            if (kernel[ky][kx] !== 1) continue;
            const nx = x + (kx - halfX);
            if (nx < 0 || nx >= width || mask[ny * width + nx] === 0) {
              allMatch = false;
              break;
            }
          }
        }

        out[y * width + x] = allMatch ? 1 : 0;
      }
    }

    return out;
  }

  /**
   * Operasi Dilasi Biner:
   * Piksel pusat (x, y) bernilai 1 JIKA MINIMAL SATU piksel tetangga yang
   * bersesuaian dengan elemen 1 pada kernel bernilai 1.
   * @param {Uint8Array} mask - Mask biner (0 atau 1) berukuran width * height
   * @param {number} width - Lebar citra
   * @param {number} height - Tinggi citra
   * @param {number[][]} kernel - Matriks Structuring Element
   * @returns {Uint8Array} Mask biner hasil dilasi
   */
  function dilateMask(mask, width, height, kernel) {
    const out = new Uint8Array(width * height);
    const kRows = kernel.length;
    const kCols = kernel[0].length;
    const halfY = Math.floor(kRows / 2);
    const halfX = Math.floor(kCols / 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let anyHit = false;

        for (let ky = 0; ky < kRows && !anyHit; ky++) {
          const ny = y + (ky - halfY);
          if (ny < 0 || ny >= height) continue;

          for (let kx = 0; kx < kCols; kx++) {
            if (kernel[ky][kx] !== 1) continue;
            const nx = x + (kx - halfX);
            if (nx >= 0 && nx < width && mask[ny * width + nx] === 1) {
              anyHit = true;
              break;
            }
          }
        }

        out[y * width + x] = anyHit ? 1 : 0;
      }
    }

    return out;
  }

  /**
   * Operasi Opening (Erosi -> Dilasi):
   * Menghilangkan noise bintik-bintik putih kecil di luar objek utama.
   */
  function openingMask(mask, width, height, kernel) {
    return dilateMask(erodeMask(mask, width, height, kernel), width, height, kernel);
  }

  /**
   * Operasi Closing (Dilasi -> Erosi):
   * Menutup lubang-lubang hitam kecil di dalam interior objek buah.
   */
  function closingMask(mask, width, height, kernel) {
    return erodeMask(dilateMask(mask, width, height, kernel), width, height, kernel);
  }

  /**
   * Mengonversi array mask biner (0/1) menjadi ImageData hitam-putih (0/255) untuk ditampilkan di Canvas.
   * @param {Uint8Array} mask
   * @param {number} width
   * @param {number} height
   * @returns {ImageData}
   */
  function maskToImageData(mask, width, height) {
    const imgData = AgroHue.imageBuffer.createBlankImageData(width, height);
    const dst = imgData.data;
    const total = width * height;

    for (let p = 0; p < total; p++) {
      const val = mask[p] === 1 ? 255 : 0;
      const idx = p * 4;
      dst[idx] = val;
      dst[idx + 1] = val;
      dst[idx + 2] = val;
      dst[idx + 3] = 255;
    }

    return imgData;
  }

  AgroHue.morphology = {
    getStructuringElement: getStructuringElement,
    erodeMask: erodeMask,
    dilateMask: dilateMask,
    openingMask: openingMask,
    closingMask: closingMask,
    maskToImageData: maskToImageData,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = AgroHue.morphology;
  }
})(typeof window !== "undefined" ? window : globalThis);
