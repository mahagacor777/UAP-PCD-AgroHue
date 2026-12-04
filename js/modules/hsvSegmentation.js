/**
 * ============================================================
 * AgroHue — js/modules/hsvSegmentation.js
 * Modul 1: Segmentasi Warna Ruang Warna HSV (Pertemuan 12)
 * ============================================================
 * Mengonversi setiap piksel RGB (0-255) ke ruang warna HSV
 * (H: 0-360°, S: 0-100%, V: 0-100%) dan melakukan thresholding
 * untuk menghasilkan binary mask area buah sesuai tingkat kematangan.
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  /**
   * Preset rentang HSV bawaan untuk 3 tingkat kematangan buah.
   * Preset "matang" menggunakan wrap-around Hue (345° -> 25°) untuk warna merah.
   */
  const PRESETS = {
    mentah: {
      label: "Mentah (Hijau)",
      hMin: 45,
      hMax: 150,
      sMin: 25,
      sMax: 100,
      vMin: 20,
      vMax: 100,
    },
    setengah: {
      label: "Setengah Matang (Kuning / Jingga)",
      hMin: 20,
      hMax: 50,
      sMin: 35,
      sMax: 100,
      vMin: 30,
      vMax: 100,
    },
    matang: {
      label: "Matang (Merah / Oranye Tua)",
      hMin: 345,
      hMax: 25,
      sMin: 40,
      sMax: 100,
      vMin: 25,
      vMax: 100,
    },
  };

  /**
   * Konversi manual satu piksel RGB (0-255) ke HSV (H: 0-360, S: 0-100, V: 0-100).
   * Rumus:
   *   r' = r / 255, g' = g / 255, b' = b / 255
   *   cMax = max(r', g', b'), cMin = min(r', g', b'), delta = cMax - cMin
   *   H = 0 jika delta == 0
   *       60 * (((g' - b') / delta) % 6) jika cMax == r'
   *       60 * (((b' - r') / delta) + 2) jika cMax == g'
   *       60 * (((r' - g') / delta) + 4) jika cMax == b'
   *   (jika H < 0, H += 360)
   *   S = cMax == 0 ? 0 : (delta / cMax) * 100
   *   V = cMax * 100
   * @param {number} r - Komponen Red (0-255)
   * @param {number} g - Komponen Green (0-255)
   * @param {number} b - Komponen Blue (0-255)
   * @returns {{h: number, s: number, v: number}}
   */
  function rgbToHsv(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;

    const cMax = Math.max(rn, gn, bn);
    const cMin = Math.min(rn, gn, bn);
    const delta = cMax - cMin;

    let h = 0;
    if (delta !== 0) {
      if (cMax === rn) {
        h = 60 * (((gn - bn) / delta) % 6);
      } else if (cMax === gn) {
        h = 60 * ((bn - rn) / delta + 2);
      } else {
        h = 60 * ((rn - gn) / delta + 4);
      }
      if (h < 0) {
        h += 360;
      }
    }

    const s = cMax === 0 ? 0 : (delta / cMax) * 100;
    const v = cMax * 100;

    return { h: h, s: s, v: v };
  }

  /**
   * Melakukan segmentasi piksel berdasarkan rentang HSV dengan dukungan wrap-around Hue.
   * Jika hMin > hMax (misal 345° sampai 25°), maka kondisi Hue adalah (h >= hMin || h <= hMax).
   * @param {ImageData} imageData - Citra sumber
   * @param {{hMin: number, hMax: number, sMin: number, sMax: number, vMin: number, vMax: number}} hsvRange
   * @returns {{mask: Uint8Array, maskImageData: ImageData, matchCount: number}}
   */
  function segmentByHsv(imageData, hsvRange) {
    const width = imageData.width;
    const height = imageData.height;
    const totalPixels = width * height;
    const src = imageData.data;

    const mask = new Uint8Array(totalPixels);
    const maskImageData = AgroHue.imageBuffer.createBlankImageData(width, height);
    const dst = maskImageData.data;

    const { hMin, hMax, sMin, sMax, vMin, vMax } = hsvRange;
    const isWrapAround = hMin > hMax;

    let matchCount = 0;

    for (let p = 0; p < totalPixels; p++) {
      const idx = p * 4;
      const { h, s, v } = rgbToHsv(src[idx], src[idx + 1], src[idx + 2]);

      const hMatch = isWrapAround ? h >= hMin || h <= hMax : h >= hMin && h <= hMax;
      const sMatch = s >= sMin && s <= sMax;
      const vMatch = v >= vMin && v <= vMax;

      if (hMatch && sMatch && vMatch) {
        mask[p] = 1;
        matchCount++;
        dst[idx] = 255;
        dst[idx + 1] = 255;
        dst[idx + 2] = 255;
        dst[idx + 3] = 255;
      } else {
        mask[p] = 0;
        dst[idx] = 0;
        dst[idx + 1] = 0;
        dst[idx + 2] = 0;
        dst[idx + 3] = 255;
      }
    }

    return {
      mask: mask,
      maskImageData: maskImageData,
      matchCount: matchCount,
    };
  }

  AgroHue.hsvSegmentation = {
    PRESETS: PRESETS,
    rgbToHsv: rgbToHsv,
    segmentByHsv: segmentByHsv,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = AgroHue.hsvSegmentation;
  }
})(typeof window !== "undefined" ? window : globalThis);
