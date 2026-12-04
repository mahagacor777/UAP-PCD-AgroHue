/**
 * ============================================================
 * AgroHue — js/modules/preprocessing.js
 * Modul 4: Perbaikan Citra & Konversi Grayscale (Pertemuan 9)
 * ============================================================
 * Seluruh operasi dilakukan manual per piksel pada Uint8ClampedArray
 * dengan clamping ketat [0, 255].
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  function clampVal(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
  }

  /**
   * Mengonversi citra RGB menjadi citra Grayscale menggunakan rumus Luminance standar ITU-R BT.601:
   *   Y = clamp(0.299 * R + 0.587 * G + 0.114 * B)
   * @param {ImageData} imageData - ImageData sumber (tidak dimutasi)
   * @returns {ImageData} ImageData baru dalam skala keabuan
   */
  function toGrayscaleLuminance(imageData) {
    const buf = AgroHue.imageBuffer;
    const out = buf.createBlankImageData(imageData.width, imageData.height);
    const src = imageData.data;
    const dst = out.data;

    for (let i = 0; i < src.length; i += 4) {
      const y = clampVal(0.299 * src[i] + 0.587 * src[i + 1] + 0.114 * src[i + 2]);
      dst[i] = y;
      dst[i + 1] = y;
      dst[i + 2] = y;
      dst[i + 3] = src[i + 3];
    }

    return out;
  }

  /**
   * Menerapkan Gamma Correction pada setiap kanal R, G, B untuk menormalkan pencahayaan:
   *   out = clamp(255 * (val / 255) ^ gamma)
   * - gamma < 1.0 mencerahkan area gelap (shadow lifting)
   * - gamma > 1.0 menggelapkan midtones & meningkatkan kontras area terang
   * @param {ImageData} imageData - ImageData sumber (tidak dimutasi)
   * @param {number} gamma - Nilai eksponen gamma (> 0)
   * @returns {ImageData} ImageData baru hasil koreksi gamma
   */
  function applyGammaCorrection(imageData, gamma) {
    const buf = AgroHue.imageBuffer;
    const out = buf.createBlankImageData(imageData.width, imageData.height);
    const src = imageData.data;
    const dst = out.data;

    // Precompute Look-Up Table (LUT) 0..255 untuk efisiensi loop piksel
    const lut = new Uint8ClampedArray(256);
    for (let v = 0; v < 256; v++) {
      lut[v] = clampVal(255 * Math.pow(v / 255, gamma));
    }

    for (let i = 0; i < src.length; i += 4) {
      dst[i] = lut[src[i]];
      dst[i + 1] = lut[src[i + 1]];
      dst[i + 2] = lut[src[i + 2]];
      dst[i + 3] = src[i + 3];
    }

    return out;
  }

  /**
   * Menerapkan Contrast Stretching (Normalisasi Min-Max) pada kanal RGB:
   *   out = clamp(((val - minVal) / (maxVal - minVal || 1)) * 255)
   * Memperlebar rentang dinamis intensitas citra agar detail warna lebih tegas.
   * @param {ImageData} imageData - ImageData sumber (tidak dimutasi)
   * @returns {ImageData} ImageData baru hasil contrast stretching
   */
  function applyContrastStretching(imageData) {
    const buf = AgroHue.imageBuffer;
    const out = buf.createBlankImageData(imageData.width, imageData.height);
    const src = imageData.data;
    const dst = out.data;

    let minVal = 255;
    let maxVal = 0;

    for (let i = 0; i < src.length; i += 4) {
      const r = src[i];
      const g = src[i + 1];
      const b = src[i + 2];
      if (r < minVal) minVal = r;
      if (g < minVal) minVal = g;
      if (b < minVal) minVal = b;
      if (r > maxVal) maxVal = r;
      if (g > maxVal) maxVal = g;
      if (b > maxVal) maxVal = b;
    }

    const range = maxVal - minVal || 1;

    for (let i = 0; i < src.length; i += 4) {
      dst[i] = clampVal(((src[i] - minVal) / range) * 255);
      dst[i + 1] = clampVal(((src[i + 1] - minVal) / range) * 255);
      dst[i + 2] = clampVal(((src[i + 2] - minVal) / range) * 255);
      dst[i + 3] = src[i + 3];
    }

    return out;
  }

  AgroHue.preprocessing = {
    toGrayscaleLuminance: toGrayscaleLuminance,
    applyGammaCorrection: applyGammaCorrection,
    applyContrastStretching: applyContrastStretching,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = AgroHue.preprocessing;
  }
})(typeof window !== "undefined" ? window : globalThis);
