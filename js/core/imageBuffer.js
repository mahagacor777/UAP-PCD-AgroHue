/**
 * ============================================================
 * AgroHue — js/core/imageBuffer.js
 * Fondasi manipulasi buffer piksel ImageData (Uint8ClampedArray RGBA)
 * ============================================================
 * Seluruh operasi citra bekerja pada array 1D Uint8ClampedArray
 * dengan format [R0, G0, B0, A0, R1, G1, B1, A1, ...].
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  /**
   * Membatasi nilai intensitas piksel ke rentang bulat [0, 255].
   * Rumus: clamp(v) = max(0, min(255, round(v)))
   * @param {number} value - Nilai numerik hasil perhitungan kanal warna
   * @returns {number} Bilangan bulat dalam rentang 0–255
   */
  function clamp(value) {
    return Math.max(0, Math.min(255, Math.round(value)));
  }

  /**
   * Membuat objek ImageData kosong berukuran width * height * 4 byte (RGBA).
   * Menggunakan konstruktor standar HTML5 ImageData (dengan fallback untuk lingkungan non-DOM).
   * @param {number} width - Lebar citra (piksel)
   * @param {number} height - Tinggi citra (piksel)
   * @returns {ImageData|{width: number, height: number, data: Uint8ClampedArray}}
   */
  function createBlankImageData(width, height) {
    if (typeof ImageData !== "undefined") {
      return new ImageData(width, height);
    }
    return {
      width: width,
      height: height,
      data: new Uint8ClampedArray(width * height * 4),
    };
  }

  /**
   * Menyalin seluruh buffer Uint8ClampedArray dari objek ImageData (deep copy)
   * agar citra asli pada Canvas Input tidak pernah termutasi selama pemrosesan.
   * @param {ImageData} imageData - Objek ImageData sumber
   * @returns {ImageData} Salinan independen ImageData
   */
  function cloneImageData(imageData) {
    const clonedData = new Uint8ClampedArray(imageData.data);
    if (typeof ImageData !== "undefined") {
      return new ImageData(clonedData, imageData.width, imageData.height);
    }
    return {
      width: imageData.width,
      height: imageData.height,
      data: clonedData,
    };
  }

  /**
   * Menghitung indeks awal (kanal Red) pada array 1D RGBA untuk koordinat (x, y).
   * Rumus: index = (y * width + x) * 4
   *   - data[index]     = R
   *   - data[index + 1] = G
   *   - data[index + 2] = B
   *   - data[index + 3] = A
   * @param {number} x - Koordinat kolom (0 .. width - 1)
   * @param {number} y - Koordinat baris (0 .. height - 1)
   * @param {number} width - Lebar citra dalam piksel
   * @returns {number} Indeks awal piksel pada Uint8ClampedArray
   */
  function getPixelIndex(x, y, width) {
    return (y * width + x) * 4;
  }

  /**
   * Menggambar elemen gambar ke inputCanvas dengan batas dimensi maksimal (default 600px)
   * sambil mempertahankan rasio aspek asli, mengekstrak ImageData asli,
   * serta menyalinnya ke outputCanvas sebagai kondisi awal.
   * @param {HTMLImageElement} imageElement - Elemen gambar yang telah dimuat
   * @param {HTMLCanvasElement} inputCanvas - Canvas 1 (Citra Asli)
   * @param {HTMLCanvasElement} outputCanvas - Canvas 2 (Citra Hasil)
   * @param {number} [maxDimension=600] - Batas maksimal lebar/tinggi canvas
   * @returns {ImageData} Salinan ImageData asli dari inputCanvas
   */
  function drawImageToCanvas(imageElement, inputCanvas, outputCanvas, maxDimension) {
    const limit = maxDimension || 600;
    const natW = imageElement.naturalWidth || imageElement.width;
    const natH = imageElement.naturalHeight || imageElement.height;

    let targetW = natW;
    let targetH = natH;

    // Pertahankan rasio aspek jika melebihi batas dimensi maksimal
    if (targetW > limit || targetH > limit) {
      const scale = Math.min(limit / targetW, limit / targetH);
      targetW = Math.max(1, Math.round(targetW * scale));
      targetH = Math.max(1, Math.round(targetH * scale));
    }

    inputCanvas.width = targetW;
    inputCanvas.height = targetH;
    outputCanvas.width = targetW;
    outputCanvas.height = targetH;

    const inputCtx = inputCanvas.getContext("2d", { willReadFrequently: true });
    const outputCtx = outputCanvas.getContext("2d", { willReadFrequently: true });

    inputCtx.clearRect(0, 0, targetW, targetH);
    inputCtx.drawImage(imageElement, 0, 0, targetW, targetH);

    const originalImageData = inputCtx.getImageData(0, 0, targetW, targetH);
    outputCtx.putImageData(cloneImageData(originalImageData), 0, 0);

    return originalImageData;
  }

  AgroHue.imageBuffer = {
    clamp: clamp,
    createBlankImageData: createBlankImageData,
    cloneImageData: cloneImageData,
    getPixelIndex: getPixelIndex,
    drawImageToCanvas: drawImageToCanvas,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = AgroHue.imageBuffer;
  }
})(typeof window !== "undefined" ? window : globalThis);
