/**
 * ============================================================
 * AgroHue — js/app.js
 * Entry Point Inisialisasi Aplikasi & Event Listener Utama
 * ============================================================
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  let originalImageData = null;

  /**
   * Menjalankan pipeline pemrosesan citra dan merender hasilnya ke Canvas Output
   * beserta panel histogram, matriks, dan metrik analisis.
   */
  function processAndRender() {
    if (!originalImageData) return;

    const outputCanvas = document.getElementById("outputCanvas");
    const outputCtx = outputCanvas.getContext("2d", { willReadFrequently: true });
    const params = AgroHue.controls.getParams();

    const t0 = performance.now();
    const result = AgroHue.pipeline.runPipeline(originalImageData, params);
    const elapsed = (performance.now() - t0).toFixed(1);

    outputCtx.putImageData(result.outputImageData, 0, 0);
    document.getElementById("outputStatus").textContent =
      "Selesai dalam " + elapsed + " ms · Mode: " + params.displayMode;

    AgroHue.controls.renderTechnicalPanels(result, params);
  }

  /**
   * Mengembalikan Canvas Output dan seluruh parameter kontrol ke kondisi awal unggahan.
   */
  function handleReset() {
    if (!originalImageData) return;
    const outputCanvas = document.getElementById("outputCanvas");
    AgroHue.controls.resetControlsToDefaults();
    AgroHue.pipeline.resetToOriginal(originalImageData, outputCanvas);
    AgroHue.controls.renderResetState(originalImageData);
    document.getElementById("outputStatus").textContent =
      "Direset ke citra asli (ubah parameter untuk memproses ulang)";
  }

  /**
   * Memuat file gambar yang diunggah pengguna (PNG/JPG/JPEG) ke Canvas Input & Output.
   * @param {File} file
   */
  function handleFileUpload(file) {
    if (!file) return;

    const validTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (validTypes.indexOf(file.type) === -1) {
      document.getElementById("outputStatus").textContent =
        "Format file tidak didukung. Gunakan PNG, JPG, atau JPEG.";
      return;
    }

    const reader = new FileReader();
    reader.onload = function (ev) {
      const img = new Image();
      img.onload = function () {
        const inputCanvas = document.getElementById("inputCanvas");
        const outputCanvas = document.getElementById("outputCanvas");

        originalImageData = AgroHue.imageBuffer.drawImageToCanvas(
          img,
          inputCanvas,
          outputCanvas,
          600
        );

        document.getElementById("inputRes").textContent =
          originalImageData.width +
          " × " +
          originalImageData.height +
          " px (asli: " +
          img.naturalWidth +
          " × " +
          img.naturalHeight +
          " px)";

        AgroHue.controls.setControlsEnabled(true);
        AgroHue.controls.resetControlsToDefaults();
        processAndRender();
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  document.addEventListener("DOMContentLoaded", function () {
    AgroHue.controls.updateSliderLabels();
    AgroHue.controls.renderInitialMatrices();
    AgroHue.controls.setControlsEnabled(false);

    AgroHue.controls.bindEvents(processAndRender, handleReset);

    document.getElementById("fileInput").addEventListener("change", function (ev) {
      const file = ev.target.files && ev.target.files[0];
      handleFileUpload(file);
    });
  });
})(typeof window !== "undefined" ? window : globalThis);
