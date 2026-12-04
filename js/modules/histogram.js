/**
 * ============================================================
 * AgroHue — js/modules/histogram.js
 * Modul 4: Kalkulasi & Visualisasi Histogram Citra (Pertemuan 13)
 * ============================================================
 * Menghitung distribusi frekuensi intensitas 0-255 untuk kanal
 * Red, Green, Blue, dan Luminance, serta menggambarnya secara
 * manual menggunakan primitif HTML5 Canvas 2D tanpa library eksternal.
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  /**
   * Menghitung array frekuensi 256 elemen untuk kanal R, G, B, dan Luminance.
   * @param {ImageData} imageData
   * @returns {{r: Uint32Array, g: Uint32Array, b: Uint32Array, luma: Uint32Array, maxFreq: number}}
   */
  function calculateHistogram(imageData) {
    const r = new Uint32Array(256);
    const g = new Uint32Array(256);
    const b = new Uint32Array(256);
    const luma = new Uint32Array(256);

    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const rv = data[i];
      const gv = data[i + 1];
      const bv = data[i + 2];
      const yv = Math.max(0, Math.min(255, Math.round(0.299 * rv + 0.587 * gv + 0.114 * bv)));

      r[rv]++;
      g[gv]++;
      b[bv]++;
      luma[yv]++;
    }

    let maxFreq = 1;
    for (let v = 0; v < 256; v++) {
      if (r[v] > maxFreq) maxFreq = r[v];
      if (g[v] > maxFreq) maxFreq = g[v];
      if (b[v] > maxFreq) maxFreq = b[v];
      if (luma[v] > maxFreq) maxFreq = luma[v];
    }

    return {
      r: r,
      g: g,
      b: b,
      luma: luma,
      maxFreq: maxFreq,
    };
  }

  /**
   * Menggambar grafik histogram RGB + Luminance secara manual ke Canvas 2D.
   * @param {{r: Uint32Array, g: Uint32Array, b: Uint32Array, luma: Uint32Array, maxFreq: number}} histData
   * @param {HTMLCanvasElement} canvasElement
   */
  function renderHistogramToCanvas(histData, canvasElement) {
    if (!canvasElement) return;
    const ctx = canvasElement.getContext("2d");
    const w = canvasElement.width;
    const h = canvasElement.height;

    const padLeft = 10;
    const padRight = 10;
    const padTop = 12;
    const padBottom = 18;
    const plotW = w - padLeft - padRight;
    const plotH = h - padTop - padBottom;

    // Latar belakang
    ctx.fillStyle = "#0a120c";
    ctx.fillRect(0, 0, w, h);

    // Garis kisi horizontal tipis
    ctx.strokeStyle = "#1f3524";
    ctx.lineWidth = 1;
    for (let g = 1; g <= 3; g++) {
      const gy = padTop + (plotH * g) / 4;
      ctx.beginPath();
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(w - padRight, gy);
      ctx.stroke();
    }

    // Sumbu X dan Y
    ctx.strokeStyle = "#486b4e";
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop);
    ctx.lineTo(padLeft, h - padBottom);
    ctx.lineTo(w - padRight, h - padBottom);
    ctx.stroke();

    const maxFreq = histData.maxFreq || 1;
    const stepX = plotW / 255;

    // Gambar batang Luminance (semi-transparan)
    ctx.fillStyle = "rgba(232, 240, 232, 0.22)";
    const barW = Math.max(1, Math.ceil(stepX));
    for (let i = 0; i < 256; i++) {
      const barH = (histData.luma[i] / maxFreq) * plotH;
      const x = padLeft + i * stepX;
      ctx.fillRect(x, h - padBottom - barH, barW, barH);
    }

    // Fungsi pembantu menggambar kurva poligon kanal warna
    function drawChannelCurve(arr, strokeColor) {
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i < 256; i++) {
        const x = padLeft + i * stepX;
        const y = h - padBottom - (arr[i] / maxFreq) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    drawChannelCurve(histData.r, "rgba(255, 95, 95, 0.85)");
    drawChannelCurve(histData.g, "rgba(95, 220, 110, 0.85)");
    drawChannelCurve(histData.b, "rgba(95, 165, 255, 0.85)");

    // Label sumbu X (0, 128, 255)
    ctx.fillStyle = "#9db89d";
    ctx.font = "10px Consolas, monospace";
    ctx.textAlign = "left";
    ctx.fillText("0", padLeft, h - 4);
    ctx.textAlign = "center";
    ctx.fillText("128", padLeft + plotW / 2, h - 4);
    ctx.textAlign = "right";
    ctx.fillText("255", w - padRight, h - 4);
  }

  AgroHue.histogram = {
    calculateHistogram: calculateHistogram,
    renderHistogramToCanvas: renderHistogramToCanvas,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = AgroHue.histogram;
  }
})(typeof window !== "undefined" ? window : globalThis);
