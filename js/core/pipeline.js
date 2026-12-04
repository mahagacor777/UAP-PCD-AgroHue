/**
 * ============================================================
 * AgroHue — js/core/pipeline.js
 * Orkestrasi Pipeline Pemrosesan Citra End-to-End & Fungsi Reset
 * ============================================================
 * Alur:
 *   Citra Asli -> [Pra-pemrosesan] -> [Segmentasi HSV]
 *   -> [Morfologi Opening/Closing] -> [Deteksi Tepi Sobel]
 *   -> [Komposisi Output & Histogram]
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  /**
   * Menyusun citra hasil akhir (full overlay) dari citra pra-pemrosesan,
   * mask morfologi, batas kontur luar, dan piksel cacat interior Sobel.
   * @param {ImageData} baseData
   * @param {Uint8Array} morphMask
   * @param {Uint8Array} boundaryMask
   * @param {Uint8Array} interiorDefectMask
   * @returns {ImageData}
   */
  function composeFullOutput(baseData, morphMask, boundaryMask, interiorDefectMask) {
    const buf = AgroHue.imageBuffer;
    const out = buf.createBlankImageData(baseData.width, baseData.height);
    const src = baseData.data;
    const dst = out.data;
    const total = baseData.width * baseData.height;

    for (let p = 0; p < total; p++) {
      const idx = p * 4;
      if (interiorDefectMask[p] === 1) {
        // Anomali/cacat permukaan ditandai merah terang
        dst[idx] = 255;
        dst[idx + 1] = 52;
        dst[idx + 2] = 72;
        dst[idx + 3] = 255;
      } else if (boundaryMask[p] === 1) {
        // Kontur batas luar buah ditandai hijau neon
        dst[idx] = 60;
        dst[idx + 1] = 255;
        dst[idx + 2] = 140;
        dst[idx + 3] = 255;
      } else if (morphMask[p] === 1) {
        // Piksel objek buah dipertahankan warna aslinya
        dst[idx] = src[idx];
        dst[idx + 1] = src[idx + 1];
        dst[idx + 2] = src[idx + 2];
        dst[idx + 3] = 255;
      } else {
        // Latar belakang diredupkan agar objek buah menonjol
        dst[idx] = Math.round(src[idx] * 0.22);
        dst[idx + 1] = Math.round(src[idx + 1] * 0.22);
        dst[idx + 2] = Math.round(src[idx + 2] * 0.22);
        dst[idx + 3] = 255;
      }
    }

    return out;
  }

  /**
   * Menentukan estimasi status kematangan dan kualitas permukaan berdasarkan hasil analisis.
   */
  function evaluateAnalysis(params, sobelResult) {
    const areaPct = sobelResult.areaPercent;
    const defectPct = sobelResult.defectIndexPercent;

    let ripenessText = "Tidak Terdeteksi";
    if (areaPct >= 0.5) {
      if (params.preset === "mentah") {
        ripenessText = "Mentah (Dominan Hijau)";
      } else if (params.preset === "setengah") {
        ripenessText = "Setengah Matang (Kuning / Jingga)";
      } else if (params.preset === "matang") {
        ripenessText = "Matang (Merah / Oranye Tua)";
      } else {
        ripenessText = "Rentang Kustom Terdeteksi";
      }
    } else {
      ripenessText = "Area Terlalu Kecil (< 0.5%)";
    }

    let qualityText = "–";
    let qualityState = "neutral";
    if (sobelResult.maskPixelCount > 0) {
      if (defectPct <= 3.5) {
        qualityText = "Permukaan Mulus / Baik";
        qualityState = "good";
      } else if (defectPct <= 10.0) {
        qualityText = "Tekstur Sedang / Bercak Ringan";
        qualityState = "bad";
      } else {
        qualityText = "Terdeteksi Tekstur / Cacat Permukaan";
        qualityState = "bad";
      }
    }

    return {
      ripenessText: ripenessText,
      qualityText: qualityText,
      qualityState: qualityState,
    };
  }

  /**
   * Menjalankan seluruh pipeline AgroHue secara berurutan pada citra input.
   * @param {ImageData} originalImageData - Buffer citra asli (tidak dimutasi)
   * @param {Object} params - Parameter kontrol UI
   * @returns {Object} Hasil lengkap pipeline (outputImageData, histogram, metrik, matriks SE)
   */
  function runPipeline(originalImageData, params) {
    const buf = AgroHue.imageBuffer;
    const pre = AgroHue.preprocessing;
    const hsv = AgroHue.hsvSegmentation;
    const morph = AgroHue.morphology;
    const sobel = AgroHue.edgeSobel;
    const hist = AgroHue.histogram;

    const width = originalImageData.width;
    const height = originalImageData.height;

    // 1. Pra-pemrosesan (opsional)
    let preprocessedData;
    if (params.preprocessMode === "stretch") {
      preprocessedData = pre.applyContrastStretching(originalImageData);
    } else if (params.preprocessMode === "gamma08") {
      preprocessedData = pre.applyGammaCorrection(originalImageData, 0.8);
    } else if (params.preprocessMode === "gamma14") {
      preprocessedData = pre.applyGammaCorrection(originalImageData, 1.4);
    } else {
      preprocessedData = buf.cloneImageData(originalImageData);
    }

    // 2. Segmentasi Warna HSV
    const hsvResult = hsv.segmentByHsv(preprocessedData, params.hsvRange);

    // 3. Morfologi Citra (Opening & Closing)
    const kernel = morph.getStructuringElement(params.seType);
    let morphMask = new Uint8Array(hsvResult.mask);

    if (params.useOpening) {
      morphMask = morph.openingMask(morphMask, width, height, kernel);
    }
    if (params.useClosing) {
      morphMask = morph.closingMask(morphMask, width, height, kernel);
    }
    const morphMaskImageData = morph.maskToImageData(morphMask, width, height);

    // 4. Deteksi Tepi Sobel pada citra grayscale
    const grayData = pre.toGrayscaleLuminance(preprocessedData);
    const sobelResult = sobel.detectEdgesSobel(grayData, morphMask, params.edgeThreshold);

    // 5. Pilih citra output sesuai Display Mode
    let outputImageData;
    if (params.displayMode === "mask") {
      outputImageData = hsvResult.maskImageData;
    } else if (params.displayMode === "morph") {
      outputImageData = morphMaskImageData;
    } else if (params.displayMode === "edges") {
      outputImageData = sobelResult.edgeImageData;
    } else {
      outputImageData = composeFullOutput(
        preprocessedData,
        morphMask,
        sobelResult.boundaryMask,
        sobelResult.interiorDefectMask
      );
    }

    // 6. Kalkulasi Histogram Input & Output
    const inputHistogram = hist.calculateHistogram(originalImageData);
    const outputHistogram = hist.calculateHistogram(outputImageData);

    // 7. Evaluasi Analisis Kematangan & Kualitas Permukaan
    const evaluation = evaluateAnalysis(params, sobelResult);

    return {
      outputImageData: outputImageData,
      inputHistogram: inputHistogram,
      outputHistogram: outputHistogram,
      kernel: kernel,
      sobelGx: sobel.SOBEL_GX,
      sobelGy: sobel.SOBEL_GY,
      metrics: {
        rawMatchCount: hsvResult.matchCount,
        maskPixelCount: sobelResult.maskPixelCount,
        areaPercent: sobelResult.areaPercent,
        defectPixelCount: sobelResult.defectPixelCount,
        defectIndexPercent: sobelResult.defectIndexPercent,
        ripenessText: evaluation.ripenessText,
        qualityText: evaluation.qualityText,
        qualityState: evaluation.qualityState,
      },
    };
  }

  /**
   * Mengembalikan citra asli ke outputCanvas saat tombol Reset ditekan.
   * @param {ImageData} originalImageData
   * @param {HTMLCanvasElement} outputCanvas
   */
  function resetToOriginal(originalImageData, outputCanvas) {
    if (!originalImageData || !outputCanvas) return;
    const ctx = outputCanvas.getContext("2d", { willReadFrequently: true });
    ctx.putImageData(AgroHue.imageBuffer.cloneImageData(originalImageData), 0, 0);
  }

  AgroHue.pipeline = {
    runPipeline: runPipeline,
    resetToOriginal: resetToOriginal,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = AgroHue.pipeline;
  }
})(typeof window !== "undefined" ? window : globalThis);
