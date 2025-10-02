// Knit Visualiser: minimal working prototype
// - Canvas preview of stitches x rows
// - Add colour bands by rows
// - Basic gauge and zoom handling

(function () {
  // DOM lookups
  const canvas = document.getElementById('kvCanvas');
  const ctx = canvas.getContext('2d');

  const stitchesInput = document.getElementById('stitchesInput');
  const rowsInput = document.getElementById('rowsInput');
  const gaugeStitchesInput = document.getElementById('gaugeStitchesInput');
  const gaugeRowsInput = document.getElementById('gaugeRowsInput');
  const zoomInput = document.getElementById('zoomInput');
  const fitBtn = document.getElementById('fitBtn');
  const approxSize = document.getElementById('approxSize');

  const bandColorInput = document.getElementById('bandColorInput');
  const bandRowsInput = document.getElementById('bandRowsInput');
  const addBandBtn = document.getElementById('addBandBtn');
  const bandsList = document.getElementById('bandsList');

  const newDesignBtn = document.getElementById('newDesignBtn');
  const saveJsonBtn = document.getElementById('saveJsonBtn');
  const loadJsonBtn = document.getElementById('loadJsonBtn');
  const hiddenFile = document.getElementById('hiddenFile');
  const exportPngBtn = document.getElementById('exportPngBtn');

  // State
  const state = {
    totalStitches: 68,
    totalRows: 84,
    gauge: { stitchesPer10cm: 17, rowsPer10cm: 21 },
    zoomPercent: 60,
    bands: [
      { color: '#b56576', rows: 6 },
      { color: '#d6a2ad', rows: 8 },
    ],
  };

  // Utility: rebuild UI from state
  function syncInputsFromState() {
    stitchesInput.value = String(state.totalStitches);
    rowsInput.value = String(state.totalRows);
    gaugeStitchesInput.value = String(state.gauge.stitchesPer10cm);
    gaugeRowsInput.value = String(state.gauge.rowsPer10cm);
    zoomInput.value = String(state.zoomPercent);
    renderBandsList();
    updateApproxSize();
  }

  // Approximate physical size in cm based on gauge
  function updateApproxSize() {
    const widthCm = (state.totalStitches / state.gauge.stitchesPer10cm) * 10;
    const heightCm = (state.totalRows / state.gauge.rowsPer10cm) * 10;
    approxSize.textContent = `Approx size: ${widthCm.toFixed(1)} × ${heightCm.toFixed(1)} cm`;
  }

  // Compute per-row color from bands
  function computeRowColors() {
    const colors = [];
    for (const band of state.bands) {
      for (let i = 0; i < band.rows; i += 1) {
        colors.push(band.color);
      }
    }
    // If bands shorter than total rows, fill remaining with transparent white
    while (colors.length < state.totalRows) {
      colors.push('#ffffff');
    }
    return colors.slice(0, state.totalRows);
  }

  // Canvas size and render
  function resizeCanvasToContainer() {
    const wrap = canvas.parentElement;
    const rect = wrap.getBoundingClientRect();
    // Scale by zoom percent (controls cell size indirectly)
    const scale = Number(state.zoomPercent) / 60; // base scale 1 at 60
    const width = Math.max(200, rect.width * scale);
    const height = Math.max(200, (rect.height - 40) * scale);
    canvas.width = Math.floor(width);
    canvas.height = Math.floor(height);
  }

  function render() {
    resizeCanvasToContainer();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const cols = Math.max(1, state.totalStitches);
    const rows = Math.max(1, state.totalRows);

    // Calculate cell size to fit canvas
    const cellWidth = canvas.width / cols;
    const cellHeight = canvas.height / rows;

    const rowColors = computeRowColors();

    // Draw by rows; each row a series of cells in same color
    for (let r = 0; r < rows; r += 1) {
      const color = rowColors[r] || '#ffffff';
      ctx.fillStyle = color;
      const y = r * cellHeight;
      ctx.fillRect(0, y, canvas.width, cellHeight);
    }

    // Optional subtle grid lines for clarity
    ctx.strokeStyle = 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1;
    for (let c = 1; c < cols; c += 1) {
      const x = c * cellWidth + 0.5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let r = 1; r < rows; r += 1) {
      const y = r * cellHeight + 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  // Bands UI
  function renderBandsList() {
    bandsList.innerHTML = '';
    state.bands.forEach((band, idx) => {
      const li = document.createElement('li');
      li.className = 'kv-band';
      const sw = document.createElement('div');
      sw.className = 'kv-swatch';
      sw.style.background = band.color;

      const meta = document.createElement('div');
      meta.className = 'kv-band-meta';
      meta.textContent = `${band.rows} rows`;

      const del = document.createElement('button');
      del.className = 'kv-btn';
      del.textContent = 'Delete';
      del.addEventListener('click', () => {
        state.bands.splice(idx, 1);
        renderBandsList();
        render();
      });

      li.appendChild(sw);
      li.appendChild(meta);
      li.appendChild(del);
      bandsList.appendChild(li);
    });
  }

  // Event wiring
  function wireEvents() {
    stitchesInput.addEventListener('input', () => {
      state.totalStitches = Math.max(1, Number(stitchesInput.value || 1));
      render();
      updateApproxSize();
    });
    rowsInput.addEventListener('input', () => {
      state.totalRows = Math.max(1, Number(rowsInput.value || 1));
      render();
      updateApproxSize();
    });
    gaugeStitchesInput.addEventListener('input', () => {
      state.gauge.stitchesPer10cm = Math.max(1, Number(gaugeStitchesInput.value || 1));
      updateApproxSize();
    });
    gaugeRowsInput.addEventListener('input', () => {
      state.gauge.rowsPer10cm = Math.max(1, Number(gaugeRowsInput.value || 1));
      updateApproxSize();
    });
    zoomInput.addEventListener('input', () => {
      state.zoomPercent = Number(zoomInput.value);
      render();
    });
    fitBtn.addEventListener('click', () => {
      state.zoomPercent = 60;
      zoomInput.value = '60';
      render();
    });

    addBandBtn.addEventListener('click', () => {
      const color = String(bandColorInput.value || '#888888');
      const rows = Math.max(1, Number(bandRowsInput.value || 1));
      state.bands.push({ color, rows });
      renderBandsList();
      render();
    });

    newDesignBtn.addEventListener('click', () => {
      state.totalStitches = 68;
      state.totalRows = 84;
      state.gauge = { stitchesPer10cm: 17, rowsPer10cm: 21 };
      state.zoomPercent = 60;
      state.bands = [];
      syncInputsFromState();
      render();
    });

    saveJsonBtn.addEventListener('click', () => {
      const data = JSON.stringify(state, null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'knit-visualiser.json';
      a.click();
      URL.revokeObjectURL(url);
    });

    loadJsonBtn.addEventListener('click', () => {
      hiddenFile.value = '';
      hiddenFile.click();
    });
    hiddenFile.addEventListener('change', () => {
      const file = hiddenFile.files && hiddenFile.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const loaded = JSON.parse(String(reader.result));
          // Basic shape checks
          state.totalStitches = Math.max(1, Number(loaded.totalStitches || 1));
          state.totalRows = Math.max(1, Number(loaded.totalRows || 1));
          const gs = loaded.gauge || {}; 
          state.gauge = {
            stitchesPer10cm: Math.max(1, Number(gs.stitchesPer10cm || 17)),
            rowsPer10cm: Math.max(1, Number(gs.rowsPer10cm || 21)),
          };
          state.zoomPercent = Number(loaded.zoomPercent || 60);
          state.bands = Array.isArray(loaded.bands) ? loaded.bands.filter(b => b && typeof b.color === 'string' && b.rows > 0) : [];
          syncInputsFromState();
          render();
        } catch (e) {
          alert('Could not load design file.');
        }
      };
      reader.readAsText(file);
    });

    exportPngBtn.addEventListener('click', () => {
      // Render at 2x for crisp export
      const backupW = canvas.width;
      const backupH = canvas.height;
      canvas.width = backupW * 2;
      canvas.height = backupH * 2;
      ctx.scale(2, 2);
      render();
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = 'knit-visualiser.png';
      a.click();
      // restore
      ctx.setTransform(1,0,0,1,0,0);
      canvas.width = backupW;
      canvas.height = backupH;
      render();
    });

    window.addEventListener('resize', render);
  }

  // Init
  syncInputsFromState();
  wireEvents();
  render();
})();


