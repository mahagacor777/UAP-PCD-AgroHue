/**
 * ============================================================
 * AgroHue — js/modules/edgeSobel.js
 * Modul 3: Deteksi Tepi & Analisis Kualitas Permukaan (Pertemuan 10)
 * ============================================================
 * Melakukan konvolusi manual kernel Sobel 3x3 (Gx dan Gy) pada citra
 * grayscale, menghitung magnitudo gradien G = clamp(sqrt(Gx^2 + Gy^2)),
 * memisahkan kontur batas buah dan anomali/cacat interior permukaan,
 * serta menghitung statistik luas area dan indeks ketidakrataan permukaan.
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  const SOBEL_GX = [
    [-1, 0, 1],
    [-2, 0, 2],
    [-1, 0, 1],
  ];

  const SOBEL_GY = [
    [-1, -2, -1],
    [0, 0, 0],
    [1, 2, 1],
  ];

  function clampVal(v) {
    return Math.max(0, Math.min(255, Math.round(v)));
  }

  /**
   * Mendeteksi tepi dengan Operator Sobel 3x3 dan menganalisis kualitas permukaan di dalam binaryMask.
   * @param {ImageData} grayImageData - Citra grayscale (kanal R=G=B=Y)
   * @param {Uint8Array} binaryMask - Mask biner buah (0 atau 1) hasil segmentasi/morfologi
   * @param {number} edgeThreshold - Ambang batas magnitudo gradien (20-200)
   * @returns {{
   *   edgeImageData: ImageData,
   *   magnitudes: Uint8ClampedArray,
   *   boundaryMask: Uint8Array,
   *   interiorDefectMask: Uint8Array,
   *   maskPixelCount: number,
   *   areaPercent: number,
   *   defectPixelCount: number,
   *   defectIndexPercent: number
   * }}
   */
  function detectEdgesSobel(grayImageData, binaryMask, edgeThreshold) {
    const width = grayImageData.width;
    const height = grayImageData.height;
    const totalPixels = width * height;
    const src = grayImageData.data;

    const magnitudes = new Uint8ClampedArray(totalPixels);
    const boundaryMask = new Uint8Array(totalPixels);
    const interiorDefectMask = new Uint8Array(totalPixels);

    const edgeImageData = AgroHue.imageBuffer.createBlankImageData(width, height);
    const edgeDst = edgeImageData.data;

    // Inisialisasi alpha pada edgeImageData
    for (let i = 3; i < edgeDst.length; i += 4) {
      edgeDst[i] = 255;
    }

    let maskPixelCount = 0;
    let defectPixelCount = 0;

    // Hitung total piksel objek pada mask
    for (let p = 0; p < totalPixels; p++) {
      if (binaryMask[p] === 1) {
        maskPixelCount++;
      }
    }

    // Konvolusi manual kernel Sobel 3x3 untuk x = 1..width-2, y = 1..height-2
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        let gx = 0;
        let gy = 0;

        for (let ky = -1; ky <= 1; ky++) {
          const rowOffset = (y + ky) * width;
          const kRow = ky + 1;
          for (let kx = -1; kx <= 1; kx++) {
            const intensity = src[(rowOffset + (x + kx)) * 4];
            const kCol = kx + 1;
            gx += intensity * SOBEL_GX[kRow][kCol];
            gy += intensity * SOBEL_GY[kRow][kCol];
          }
        }

        const mag = clampVal(Math.sqrt(gx * gx + gy * gy));
        const p = y * width + x;
        magnitudes[p] = mag;

        const isEdge = mag >= edgeThreshold;
        const edgeIdx = p * 4;

        // Visualisasi peta tepi: piksel >= threshold ditampilkan terang, di bawahnya gelap
        if (isEdge) {
          edgeDst[edgeIdx] = mag;
          edgeDst[edgeIdx + 1] = mag;
          edgeDst[edgeIdx + 2] = mag;
        }

        // Klasifikasi tepi di dalam objek tersegmentasi: batas luar vs cacat/tekstur interior
        if (binaryMask[p] === 1) {
          // Cek apakah piksel berada di batas luar (memiliki minimal satu tetangga 8-arah bernilai 0)
          let isBoundary = false;
          for (let ny = -1; ny <= 1 && !isBoundary; ny++) {
            const nRow = (y + ny) * width;
            for (let nx = -1; nx <= 1; nx++) {
              if (binaryMask[nRow + (x + nx)] === 0) {
                isBoundary = true;
                break;
              }
            }
          }

          if (isBoundary) {
            boundaryMask[p] = 1;
          } else if (isEdge) {
            interiorDefectMask[p] = 1;
            defectPixelCount++;
          }
        }
      }
    }

    const areaPercent = totalPixels > 0 ? (maskPixelCount / totalPixels) * 100 : 0;
    const defectIndexPercent = maskPixelCount > 0 ? (defectPixelCount / maskPixelCount) * 100 : 0;

    return {
      edgeImageData: edgeImageData,
      magnitudes: magnitudes,
      boundaryMask: boundaryMask,
      interiorDefectMask: interiorDefectMask,
      maskPixelCount: maskPixelCount,
      areaPercent: areaPercent,
      defectPixelCount: defectPixelCount,
      defectIndexPercent: defectIndexPercent,
    };
  }

  AgroHue.edgeSobel = {
    SOBEL_GX: SOBEL_GX,
    SOBEL_GY: SOBEL_GY,
    detectEdgesSobel: detectEdgesSobel,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = AgroHue.edgeSobel;
  }
})(typeof window !== "undefined" ? window : globalThis);
