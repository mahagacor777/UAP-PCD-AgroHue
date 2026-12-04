/**
 * ============================================================
 * AgroHue — js/ui/controls.js
 * Binding Kontrol Antarmuka, Preset HSV, & Panel Info Teknis
 * ============================================================
 */

(function (global) {
  "use strict";

  const AgroHue = (global.AgroHue = global.AgroHue || {});

  function $(id) {
    return document.getElementById(id);
  }

  /**
   * Mengambil seluruh parameter aktif dari elemen kontrol UI.
   */
  function getParams() {
    return {
      displayMode: $("displayMode").value,
      preset: $("ripenessPreset").value,
      hsvRange: {
        hMin: Number($("hMin").value),
        hMax: Number($("hMax").value),
        sMin: Number($("sMin").value),
        sMax: Number($("sMax").value),
        vMin: Number($("vMin").value),
        vMax: Number($("vMax").value),
      },
      seType: $("seType").value,
      useOpening: $("chkOpening").checked,
      useClosing: $("chkClosing").checked,
      edgeThreshold: Number($("edgeThreshold").value),
      preprocessMode: $("preprocessMode").value,
    };
  }

  /**
   * Mengaktifkan atau menonaktifkan seluruh kontrol parameter.
   * @param {boolean} enabled
   */
  function setControlsEnabled(enabled) {
    const ids = [
      "btnReset",
      "displayMode",
      "ripenessPreset",
      "hMin",
      "hMax",
      "sMin",
      "sMax",
      "vMin",
      "vMax",
      "seType",
      "chkOpening",
      "chkClosing",
      "edgeThreshold",
      "preprocessMode",
    ];
    ids.forEach(function (id) {
      const el = $(id);
      if (el) el.disabled = !enabled;
    });
  }

  /**
   * Memperbarui teks nilai angka di samping setiap slider.
   */
  function updateSliderLabels() {
    $("valHMin").textContent = $("hMin").value;
    $("valHMax").textContent = $("hMax").value;
    $("valSMin").textContent = $("sMin").value;
    $("valSMax").textContent = $("sMax").value;
    $("valVMin").textContent = $("vMin").value;
    $("valVMax").textContent = $("vMax").value;
    $("valEdgeThreshold").textContent = $("edgeThreshold").value;
  }

  /**
   * Menerapkan preset rentang HSV (mentah / setengah / matang) ke slider.
   * @param {string} presetKey
   */
  function applyPreset(presetKey) {
    const preset = AgroHue.hsvSegmentation.PRESETS[presetKey];
    if (!preset) return;

    $("hMin").value = preset.hMin;
    $("hMax").value = preset.hMax;
    $("sMin").value = preset.sMin;
    $("sMax").value = preset.sMax;
    $("vMin").value = preset.vMin;
    $("vMax").value = preset.vMax;
    updateSliderLabels();
  }

  /**
   * Mengembalikan seluruh kontrol UI ke nilai default awal.
   */
  function resetControlsToDefaults() {
    $("displayMode").value = "full";
    $("ripenessPreset").value = "matang";
    applyPreset("matang");
    $("seType").value = "3x3-square";
    $("chkOpening").checked = true;
    $("chkClosing").checked = true;
    $("edgeThreshold").value = 80;
    $("preprocessMode").value = "none";
    updateSliderLabels();
  }

  /**
   * Merender matriks 2D sebagai tabel HTML dinamis di dalam container.
   * @param {HTMLElement} container
   * @param {number[][]} matrix
   * @param {boolean} highlightOnes - Sorot sel bernilai 1 (untuk Structuring Element)
   */
  function renderMatrixTable(container, matrix, highlightOnes) {
    if (!container || !matrix) return;
    let html = "<table>";
    for (let r = 0; r < matrix.length; r++) {
      html += "<tr>";
      for (let c = 0; c < matrix[r].length; c++) {
        const val = matrix[r][c];
        let cls = "";
        if (highlightOnes && val === 1) {
          cls = ' class="on"';
        } else if (!highlightOnes && val < 0) {
          cls = ' class="neg"';
        }
        html += "<td" + cls + ">" + val + "</td>";
      }
      html += "</tr>";
    }
    html += "</table>";
    container.innerHTML = html;
  }

  /**
   * Menampilkan matriks SE & Kernel Sobel awal sebelum citra diunggah.
   */
  function renderInitialMatrices() {
    const se = AgroHue.morphology.getStructuringElement($("seType").value);
    renderMatrixTable($("seMatrix"), se, true);
    renderMatrixTable($("sobelGx"), AgroHue.edgeSobel.SOBEL_GX, false);
    renderMatrixTable($("sobelGy"), AgroHue.edgeSobel.SOBEL_GY, false);
  }

  /**
   * Memperbarui seluruh panel informasi teknis (histogram, matriks, statistik).
   * @param {Object} result - Hasil kembalian AgroHue.pipeline.runPipeline
   * @param {Object} params - Parameter aktif
   */
  function renderTechnicalPanels(result, params) {
    const hist = AgroHue.histogram;
    hist.renderHistogramToCanvas(result.inputHistogram, $("histInputCanvas"));
    hist.renderHistogramToCanvas(result.outputHistogram, $("histOutputCanvas"));

    renderMatrixTable($("seMatrix"), result.kernel, true);
    renderMatrixTable($("sobelGx"), result.sobelGx, false);
    renderMatrixTable($("sobelGy"), result.sobelGy, false);

    const m = result.metrics;
    $("statRipeness").textContent = m.ripenessText;
    $("statArea").textContent =
      m.areaPercent.toFixed(2) + "% (" + m.maskPixelCount.toLocaleString("id-ID") + " px)";
    $("statDefect").textContent =
      m.defectIndexPercent.toFixed(2) + "% (" + m.defectPixelCount.toLocaleString("id-ID") + " px)";

    const qualityEl = $("statQuality");
    qualityEl.textContent = m.qualityText;
    qualityEl.classList.remove("quality-good", "quality-bad");
    if (m.qualityState === "good") {
      qualityEl.classList.add("quality-good");
    } else if (m.qualityState === "bad") {
      qualityEl.classList.add("quality-bad");
    }

    const hsv = params.hsvRange;
    $("statHsv").textContent =
      "H: " + hsv.hMin + "°–" + hsv.hMax + "° | S: " + hsv.sMin + "–" + hsv.sMax + "% | V: " + hsv.vMin + "–" + hsv.vMax + "%";
    $("statSobel").textContent = "Threshold ≥ " + params.edgeThreshold;
  }

  /**
   * Menghapus ringkasan analisis saat Reset ke citra asli.
   * @param {ImageData} originalImageData
   */
  function renderResetState(originalImageData) {
    const histData = AgroHue.histogram.calculateHistogram(originalImageData);
    AgroHue.histogram.renderHistogramToCanvas(histData, $("histInputCanvas"));
    AgroHue.histogram.renderHistogramToCanvas(histData, $("histOutputCanvas"));
    renderInitialMatrices();

    $("statRipeness").textContent = "–";
    $("statArea").textContent = "–";
    $("statDefect").textContent = "–";
    const qualityEl = $("statQuality");
    qualityEl.textContent = "–";
    qualityEl.classList.remove("quality-good", "quality-bad");
    $("statHsv").textContent = "–";
    $("statSobel").textContent = "–";
  }

  /**
   * Mengikat seluruh event listener kontrol UI.
   * @param {Function} onParamChange - Callback saat parameter berubah
   * @param {Function} onReset - Callback saat tombol Reset diklik
   */
  function bindEvents(onParamChange, onReset) {
    // Preset kematangan
    $("ripenessPreset").addEventListener("change", function () {
      const val = this.value;
      if (val !== "custom") {
        applyPreset(val);
      }
      onParamChange();
    });

    // Slider HSV: ubah preset ke "custom" saat digeser manual
    const hsvSliders = ["hMin", "hMax", "sMin", "sMax", "vMin", "vMax"];
    hsvSliders.forEach(function (id) {
      $(id).addEventListener("input", function () {
        $("ripenessPreset").value = "custom";
        updateSliderLabels();
        onParamChange();
      });
    });

    // Slider Ambang Sobel
    $("edgeThreshold").addEventListener("input", function () {
      updateSliderLabels();
      onParamChange();
    });

    // Dropdown & Checkbox lainnya
    ["displayMode", "seType", "chkOpening", "chkClosing", "preprocessMode"].forEach(function (id) {
      $(id).addEventListener("change", function () {
        onParamChange();
      });
    });

    // Tombol Reset
    $("btnReset").addEventListener("click", function () {
      onReset();
    });
  }

  AgroHue.controls = {
    getParams: getParams,
    setControlsEnabled: setControlsEnabled,
    updateSliderLabels: updateSliderLabels,
    applyPreset: applyPreset,
    resetControlsToDefaults: resetControlsToDefaults,
    renderInitialMatrices: renderInitialMatrices,
    renderTechnicalPanels: renderTechnicalPanels,
    renderResetState: renderResetState,
    bindEvents: bindEvents,
  };
})(typeof window !== "undefined" ? window : globalThis);
