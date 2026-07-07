// ============================================================
// Project Anti-Gravity — app.js
// Main integration: UI controls, Canvas distortion grids,
// real-time telemetry, and mathematical plotting
// Compliant with DoS / ISRO / DRDO simulation specifications
// ============================================================

import {
  solveSchwarzschildGeodesic,
  solveAlcubierreMetric,
  solveRepulsivePotential,
  CONSTANTS,
  getFEMAIcon // not imported, custom helper instead
} from "./physics.js";

// ─── STATE MANAGEMENT ────────────────────────────────────────
const AppState = {
  mode: "schwar", // "schwar" | "alcub" | "repul"
  simulating: false,
  animationFrameId: null,

  // Schwarzschild Parameters
  schwar: {
    M: 3.0 * 1.989e30, // 3 Solar Masses (kg)
    r0: 20000,         // Initial orbital radius (m)
    vphi: 0.04 * 299792458, // Initial transverse velocity (m/s)
  },

  // Alcubierre Parameters
  alcub: {
    vs: 1.5,     // Warp velocity (multiples of c)
    R: 20,       // Bubble radius (meters)
    sigma: 4.0,  // Wall thickness (meters^-1)
  },

  // Repulsive Parameters
  repul: {
    M_eff: -1.0 * 1.989e30, // Negative effective mass (kg)
    r_max: 100,             // Evaluation limit (meters)
  },

  // Canvas Viewport Parameters
  canvas: null,
  ctx: null,
  graphCanvas: null,
  graphCtx: null,

  // Animation Step
  timeStep: 0,
};

// ─── INIT ────────────────────────────────────────────────────
function boot() {
  AppState.canvas = document.getElementById("simulation-canvas");
  AppState.ctx = AppState.canvas.getContext("2d");

  AppState.graphCanvas = document.getElementById("metric-graph-canvas");
  AppState.graphCtx = AppState.graphCanvas.getContext("2d");

  // Resize canvases
  resizeCanvases();
  window.addEventListener("resize", () => {
    resizeCanvases();
    render();
  });

  // Bind UI elements
  bindEvents();

  // Run initial solve & render
  runSimulationSolver();
}

function resizeCanvases() {
  const wrapper = AppState.canvas.parentElement;
  AppState.canvas.width = wrapper.clientWidth;
  AppState.canvas.height = wrapper.clientHeight;

  const graphWrapper = AppState.graphCanvas.parentElement;
  AppState.graphCanvas.width = graphWrapper.clientWidth;
  AppState.graphCanvas.height = graphWrapper.clientHeight;
}

// ─── EVENT BINDING ───────────────────────────────────────────
function bindEvents() {
  // Mode Select
  const modeSelect = document.getElementById("simulation-mode");
  modeSelect.addEventListener("change", (e) => {
    AppState.mode = e.target.value;
    
    // Toggle slider container displays
    document.getElementById("schwar-controls").style.display = AppState.mode === "schwar" ? "block" : "none";
    document.getElementById("alcub-controls").style.display = AppState.mode === "alcub" ? "block" : "none";
    document.getElementById("repul-controls").style.display = AppState.mode === "repul" ? "block" : "none";

    // Toggle governing formula
    updateFormulaBox();

    // Reset simulating state
    stopSimulationLoop();

    runSimulationSolver();
  });

  // Schwarzschild Sliders
  document.getElementById("mass-slider").addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    AppState.schwar.M = val * 1.989e30;
    document.getElementById("mass-val").textContent = `${val.toFixed(1)} × 10^30 kg`;
    runSimulationSolver();
  });

  document.getElementById("radius-slider").addEventListener("input", (e) => {
    const val = parseInt(e.target.value);
    AppState.schwar.r0 = val;
    document.getElementById("radius-val").textContent = `${val.toLocaleString()} m`;
    runSimulationSolver();
  });

  document.getElementById("vel-slider").addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    AppState.schwar.vphi = val * CONSTANTS.c;
    document.getElementById("vel-val").textContent = `${val.toFixed(3)} c`;
    runSimulationSolver();
  });

  // Alcubierre Sliders
  document.getElementById("warp-vel-slider").addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    AppState.alcub.vs = val;
    document.getElementById("warp-vel-val").textContent = `${val.toFixed(1)} c`;
    runSimulationSolver();
  });

  document.getElementById("bubble-radius-slider").addEventListener("input", (e) => {
    const val = parseInt(e.target.value);
    AppState.alcub.R = val;
    document.getElementById("bubble-radius-val").textContent = `${val} m`;
    runSimulationSolver();
  });

  document.getElementById("sigma-slider").addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    AppState.alcub.sigma = val;
    document.getElementById("sigma-val").textContent = `${val.toFixed(1)} m^-1`;
    runSimulationSolver();
  });

  // Repulsive Sliders
  document.getElementById("neg-mass-slider").addEventListener("input", (e) => {
    const val = parseFloat(e.target.value);
    AppState.repul.M_eff = val * 1.989e30;
    document.getElementById("neg-mass-val").textContent = `${val.toFixed(1)} × 10^30 kg`;
    runSimulationSolver();
  });

  document.getElementById("limit-slider").addEventListener("input", (e) => {
    const val = parseInt(e.target.value);
    AppState.repul.r_max = val;
    document.getElementById("limit-val").textContent = `${val} m`;
    runSimulationSolver();
  });

  // Run / Stop buttons
  const playBtn = document.getElementById("btn-play");
  playBtn.addEventListener("click", () => {
    if (AppState.simulating) {
      stopSimulationLoop();
    } else {
      startSimulationLoop();
    }
  });

  document.getElementById("btn-reset").addEventListener("click", () => {
    stopSimulationLoop();
    // Reset values to defaults
    document.getElementById("mass-slider").value = "3.0";
    document.getElementById("mass-slider").dispatchEvent(new Event("input"));
    document.getElementById("radius-slider").value = "20000";
    document.getElementById("radius-slider").dispatchEvent(new Event("input"));
    document.getElementById("vel-slider").value = "0.04";
    document.getElementById("vel-slider").dispatchEvent(new Event("input"));

    document.getElementById("warp-vel-slider").value = "1.5";
    document.getElementById("warp-vel-slider").dispatchEvent(new Event("input"));
    document.getElementById("bubble-radius-slider").value = "20";
    document.getElementById("bubble-radius-slider").dispatchEvent(new Event("input"));
    document.getElementById("sigma-slider").value = "4.0";
    document.getElementById("sigma-slider").dispatchEvent(new Event("input"));

    document.getElementById("neg-mass-slider").value = "-1.0";
    document.getElementById("neg-mass-slider").dispatchEvent(new Event("input"));
    document.getElementById("limit-slider").value = "100";
    document.getElementById("limit-slider").dispatchEvent(new Event("input"));

    runSimulationSolver();
  });
}

function updateFormulaBox() {
  const el = document.getElementById("formula-content");
  if (AppState.mode === "schwar") {
    el.textContent = "ds^2 = -(1 - Rs/r)c^2 dt^2 + (1 - Rs/r)^-1 dr^2 + r^2 dΩ^2";
  } else if (AppState.mode === "alcub") {
    el.textContent = "ds^2 = -c^2 dt^2 + (dx - vs f(rs) dt)^2 + dy^2 + dz^2";
  } else if (AppState.mode === "repul") {
    el.textContent = "∇^2 Φ = 4πGρ  ⇒  Φ(r) = -G M_eff / r  (M_eff < 0)";
  }
}

// ─── SIMULATION LOOP ──────────────────────────────────────────
function startSimulationLoop() {
  AppState.simulating = true;
  const playBtn = document.getElementById("btn-play");
  playBtn.textContent = "⏸ Stop Simulation";
  playBtn.classList.add("simulating");
  
  AppState.timeStep = 0;
  animationTick();
}

function stopSimulationLoop() {
  AppState.simulating = false;
  const playBtn = document.getElementById("btn-play");
  playBtn.textContent = "▶ Run Simulation";
  playBtn.classList.remove("simulating");

  if (AppState.animationFrameId) {
    cancelAnimationFrame(AppState.animationFrameId);
    AppState.animationFrameId = null;
  }
}

function animationTick() {
  AppState.timeStep += 1;
  render();
  if (AppState.simulating) {
    AppState.animationFrameId = requestAnimationFrame(animationTick);
  }
}

// ─── SOLVER RUNNER ───────────────────────────────────────────
let currentResults = null;

function runSimulationSolver() {
  const loader = document.getElementById("canvas-loader");
  if (loader) loader.style.display = "flex";

  // Simulate non-blocking execution
  setTimeout(() => {
    const startTime = performance.now();

    if (AppState.mode === "schwar") {
      // Setup initial coordinate values
      const initialPos = { r: AppState.schwar.r0, phi: 0.0 };
      // dr/dtau = 0 (radial start static), dphi/dtau is the transverse velocity divided by initial radius
      const initialVel = { dr: 0.0, dphi: AppState.schwar.vphi / AppState.schwar.r0 };
      
      currentResults = solveSchwarzschildGeodesic(AppState.schwar.M, initialPos, initialVel);
    } else if (AppState.mode === "alcub") {
      currentResults = solveAlcubierreMetric(AppState.alcub.vs, AppState.alcub.R, AppState.alcub.sigma);
    } else if (AppState.mode === "repul") {
      currentResults = solveRepulsivePotential(AppState.repul.M_eff, AppState.repul.r_max);
    }

    const elapsed = performance.now() - startTime;

    // Populate metadata & diagnostics
    renderTelemetry(elapsed);

    if (loader) loader.style.display = "none";

    render();
  }, 30);
}

// ─── RENDER CONTROLLER ───────────────────────────────────────
function render() {
  drawMainViewport();
  drawPlots();
}

// ─── DRAW MAIN CANVAS VIEWPORT ────────────────────────────────
function drawMainViewport() {
  const ctx = AppState.ctx;
  const width = AppState.canvas.width;
  const height = AppState.canvas.height;

  // Clear Canvas
  ctx.fillStyle = "#060814";
  ctx.fillRect(0, 0, width, height);

  // Set Coordinate Origin (center of the canvas)
  const cx = width / 2;
  const cy = height / 2;

  // Draw background grid lines (space grid representation)
  drawSpaceGrid(ctx, width, height, cx, cy);

  if (AppState.mode === "schwar") {
    drawSchwarzschildViewport(ctx, cx, cy);
  } else if (AppState.mode === "alcub") {
    drawAlcubierreViewport(ctx, cx, cy);
  } else if (AppState.mode === "repul") {
    drawRepulsiveViewport(ctx, cx, cy);
  }
}

function drawSpaceGrid(ctx, w, h, cx, cy) {
  ctx.strokeStyle = "rgba(0, 242, 254, 0.03)";
  ctx.lineWidth = 1;

  const gridSize = 40;
  for (let x = 0; x < w; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Draw central axis indicators
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.beginPath();
  ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
  ctx.moveTo(0, cy); ctx.lineTo(w, cy);
  ctx.stroke();
}

function drawSchwarzschildViewport(ctx, cx, cy) {
  if (!currentResults || AppState.mode !== "schwar") return;

  const { Rs, trajectory } = currentResults;

  // Determine scaling factor to map physics coordinates to screen pixels
  // We want r0 (e.g. 20,000m) to map to roughly 180 pixels
  const maxPhysicsRadius = AppState.schwar.r0 * 1.5;
  const scale = 180 / AppState.schwar.r0;

  // Draw Event Horizon (Schwarzschild Radius)
  const horizonPixels = Rs * scale;

  // Saffron/White glow outline
  ctx.fillStyle = "rgba(0, 0, 0, 0.95)";
  ctx.beginPath();
  ctx.arc(cx, cy, horizonPixels, 0, 2 * Math.PI);
  ctx.fill();

  ctx.strokeStyle = "var(--accent-saffron)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, horizonPixels, 0, 2 * Math.PI);
  ctx.stroke();

  // Draw Event Horizon radial warning indicators
  ctx.strokeStyle = "rgba(255, 153, 51, 0.1)";
  ctx.lineWidth = 1;
  for (let rFactor = 1.2; rFactor < 3.0; rFactor += 0.4) {
    ctx.beginPath();
    ctx.arc(cx, cy, horizonPixels * rFactor, 0, 2 * Math.PI);
    ctx.stroke();
  }

  // Geodesic Trajectory
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "var(--accent-cyan)";
  ctx.beginPath();

  // Find max length of trajectory we render based on simulation step
  let renderLimit = trajectory.length;
  if (AppState.simulating) {
    renderLimit = Math.min(AppState.timeStep * 3, trajectory.length);
  }

  for (let idx = 0; idx < renderLimit; idx++) {
    const pt = trajectory[idx];
    const sx = cx + pt.x * scale;
    const sy = cy + pt.y * scale;

    if (idx === 0) ctx.moveTo(sx, sy);
    else           ctx.lineTo(sx, sy);
  }
  ctx.stroke();

  // Draw particle payload symbol
  if (renderLimit > 0 && renderLimit < trajectory.length) {
    const activePt = trajectory[renderLimit - 1];
    const px = cx + activePt.x * scale;
    const py = cy + activePt.y * scale;

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, 2 * Math.PI);
    ctx.fill();

    // Pulse ring
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, 5 + 4 * Math.sin(AppState.timeStep * 0.15), 0, 2 * Math.PI);
    ctx.stroke();
  }

  // Singularity Point Origin
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, 2 * Math.PI);
  ctx.fill();
}

function drawAlcubierreViewport(ctx, cx, cy) {
  if (!currentResults || AppState.mode !== "alcub") return;

  const R = AppState.alcub.R;
  const scale = 5.0; // scale meters to pixels

  // Grid distortion rendering: we draw horizontal/vertical lines warped by f(r_s)
  // v_s affects grid shift. Grid moves across time.
  const timeOffset = AppState.simulating ? AppState.timeStep * AppState.alcub.vs * 0.4 : 0;
  
  ctx.strokeStyle = "rgba(0, 242, 254, 0.15)";
  ctx.lineWidth = 1.2;

  const spacing = 18;
  const bubbleR = R * scale;

  // Warp field lines distortion rendering
  for (let gridX = -180; gridX <= 180; gridX += spacing) {
    ctx.beginPath();
    for (let gridY = -150; gridY <= 150; gridY += 6) {
      // Coordinate shift due to warp metrics
      const xPhysics = (gridX) / scale;
      const yPhysics = (gridY) / scale;
      
      const rs = Math.sqrt(xPhysics * xPhysics + yPhysics * yPhysics);
      // Shape function profile
      const f = (Math.tanh(AppState.alcub.sigma * (rs + R)) - Math.tanh(AppState.alcub.sigma * (rs - R))) / 
                (2 * Math.tanh(AppState.alcub.sigma * R));

      // Warp coordinate translation: contract in front (positive x), expand in back (negative x)
      // v_s factor drives amplitude of coordinate shift
      const shiftX = AppState.alcub.vs * f * 20;

      const sx = cx + gridX + shiftX - (timeOffset % spacing);
      const sy = cy + gridY;

      if (gridY === -150) ctx.moveTo(sx, sy);
      else                ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Draw Warp Bubble Boundaries
  ctx.fillStyle = "rgba(0, 242, 254, 0.03)";
  ctx.beginPath();
  ctx.arc(cx, cy, bubbleR, 0, 2 * Math.PI);
  ctx.fill();

  // Glow ring
  ctx.strokeStyle = "var(--accent-cyan)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, bubbleR, 0, 2 * Math.PI);
  ctx.stroke();

  // Transition region (wall thickness)
  ctx.strokeStyle = "rgba(255, 153, 51, 0.4)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, bubbleR + (5 / AppState.alcub.sigma) * scale, 0, 2 * Math.PI);
  ctx.stroke();

  ctx.strokeStyle = "rgba(19, 136, 8, 0.4)";
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(2, bubbleR - (5 / AppState.alcub.sigma) * scale), 0, 2 * Math.PI);
  ctx.stroke();

  // Centered theoretical payload ship
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy - 6);
  ctx.lineTo(cx + 12, cy);
  ctx.lineTo(cx - 10, cy + 6);
  ctx.closePath();
  ctx.fill();
}

function drawRepulsiveViewport(ctx, cx, cy) {
  if (!currentResults || AppState.mode !== "repul") return;

  // Render expanding coordinate grid (represents negative pressure spacetime metric expansion)
  const scale = 2.5;
  const time = AppState.simulating ? AppState.timeStep * 0.05 : 0;

  ctx.strokeStyle = "rgba(19, 136, 8, 0.22)";
  ctx.lineWidth = 1.2;

  // Draw expanding potential rings
  for (let rIdx = 1; rIdx <= 8; rIdx++) {
    const baseR = rIdx * 25;
    const dynamicR = baseR + (time * 12) % 25;

    ctx.beginPath();
    ctx.arc(cx, cy, dynamicR, 0, 2 * Math.PI);
    ctx.stroke();
  }

  // Draw repulsion radial force vectors
  ctx.strokeStyle = "var(--accent-saffron)";
  ctx.lineWidth = 1.5;
  const numVectors = 12;
  for (let i = 0; i < numVectors; i++) {
    const angle = (i * 2 * Math.PI) / numVectors;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    const startDist = 30 + ((time * 25) % 80);
    const endDist = startDist + 15;

    ctx.beginPath();
    ctx.moveTo(cx + dx * startDist, cy + dy * startDist);
    ctx.lineTo(cx + dx * endDist, cy + dy * endDist);
    ctx.stroke();

    // Arrowhead tip
    ctx.fillStyle = "var(--accent-saffron)";
    ctx.beginPath();
    ctx.arc(cx + dx * endDist, cy + dy * endDist, 2.5, 0, 2 * Math.PI);
    ctx.fill();
  }

  // Central Negative Mass core
  const coreRadius = 14 + 2 * Math.sin(AppState.timeStep * 0.1);
  ctx.fillStyle = "rgba(19, 136, 8, 0.12)";
  ctx.beginPath();
  ctx.arc(cx, cy, coreRadius + 6, 0, 2 * Math.PI);
  ctx.fill();

  ctx.strokeStyle = "var(--accent-green)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, coreRadius, 0, 2 * Math.PI);
  ctx.stroke();

  // White center point core
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx, cy, 4, 0, 2 * Math.PI);
  ctx.fill();
}

// ─── DRAW REAL-TIME TENSOR GRAPH ──────────────────────────────
function drawPlots() {
  const canvas = AppState.graphCanvas;
  const ctx = AppState.graphCtx;
  const w = canvas.width;
  const h = canvas.height;

  // Clear Canvas
  ctx.fillStyle = "#0b0e22";
  ctx.fillRect(0, 0, w, h);

  // Draw axis boundaries
  ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(35, 10); ctx.lineTo(35, h - 20); // y-axis
  ctx.moveTo(35, h - 20); ctx.lineTo(w - 15, h - 20); // x-axis
  ctx.stroke();

  // Labels
  ctx.fillStyle = "var(--text-muted)";
  ctx.font = "9px JetBrains Mono";
  ctx.fillText("Radius (r)", w - 65, h - 8);

  if (AppState.mode === "schwar") {
    // Draw Schwarzschild Metric components g_00 and g_rr
    ctx.fillText("g_00, g_rr", 5, 12);
    drawSchwarzschildPlot(ctx, w, h);
  } else if (AppState.mode === "alcub") {
    // Draw Alcubierre Warp Field T_00 energy density distribution
    ctx.fillText("T_00 (J/m3)", 2, 12);
    drawAlcubierrePlot(ctx, w, h);
  } else if (AppState.mode === "repul") {
    // Draw potential potential curve
    ctx.fillText("Potential Φ", 2, 12);
    drawRepulsivePlot(ctx, w, h);
  }
}

function drawSchwarzschildPlot(ctx, w, h) {
  const G = CONSTANTS.G;
  const M = AppState.schwar.M;
  const c = CONSTANTS.c;
  const Rs = (2 * G * M) / (c * c);

  const graphWidth = w - 50;
  const graphHeight = h - 30;

  // Plot g00 = -(1 - Rs/r) (ranges from 0 up to -1)
  // Plot grr = 1/(1 - Rs/r) (ranges from infinity near Rs down to 1)
  ctx.strokeStyle = "var(--accent-saffron)"; // g00
  ctx.lineWidth = 1.8;
  ctx.beginPath();

  const minPlotR = Rs * 1.05;
  const maxPlotR = AppState.schwar.r0 * 2.0;

  for (let sx = 0; sx < graphWidth; sx++) {
    const frac = sx / graphWidth;
    const r = minPlotR + frac * (maxPlotR - minPlotR);

    const g00 = -(1 - Rs / r);
    // scale g00 (-1.0 to 0) to pixels (h-20 to 15)
    const px = 35 + sx;
    const py = (h - 20) - (-g00 * graphHeight);

    if (sx === 0) ctx.moveTo(px, py);
    else          ctx.lineTo(px, py);
  }
  ctx.stroke();

  // grr curve
  ctx.strokeStyle = "var(--accent-cyan)"; // grr
  ctx.beginPath();
  for (let sx = 0; sx < graphWidth; sx++) {
    const frac = sx / graphWidth;
    const r = minPlotR + frac * (maxPlotR - minPlotR);

    let grr = 1 / (1 - Rs / r);
    grr = Math.min(grr, 12); // clamp infinity for rendering

    // scale grr (1.0 to 12.0) to pixels (h-20 to 15)
    const px = 35 + sx;
    const py = (h - 20) - ((grr - 1) / 11) * graphHeight;

    if (sx === 0) ctx.moveTo(px, py);
    else          ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Grid legend indicators
  ctx.fillStyle = "var(--accent-saffron)";
  ctx.fillText("g_00 (Saffron)", 50, 15);
  ctx.fillStyle = "var(--accent-cyan)";
  ctx.fillText("g_rr (Cyan)", 130, 15);
}

function drawAlcubierrePlot(ctx, w, h) {
  if (!currentResults || AppState.mode !== "alcub") return;

  const R = AppState.alcub.R;
  const graphWidth = w - 50;
  const graphHeight = h - 30;

  // Plot negative energy density distribution curve T_00
  // Peak negative is at boundary r = R
  ctx.strokeStyle = "#f87171"; // Red for negative energy density
  ctx.lineWidth = 1.8;
  ctx.beginPath();

  const grid = currentResults.grid;
  // Slice where y = 0
  const ySlice = grid.filter((pt) => Math.abs(pt.y) < 1.0e-3);
  ySlice.sort((a, b) => a.x - b.x);

  if (ySlice.length === 0) return;

  const peak = Math.abs(currentResults.peakEnergyDensity) || 1e-15;

  for (let i = 0; i < ySlice.length; i++) {
    const pt = ySlice[i];
    const sx = ((i) / (ySlice.length - 1)) * graphWidth;

    // Normalise energy density relative to peak negative
    const normalVal = pt.T00 / peak; // negative fractional value

    const px = 35 + sx;
    const py = (h - 20) - Math.abs(normalVal) * graphHeight;

    if (i === 0) ctx.moveTo(px, py);
    else         ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = "#f87171";
  ctx.fillText("Energy Density T_00 (negative distribution)", 50, 15);
}

function drawRepulsivePlot(ctx, w, h) {
  if (!currentResults || AppState.mode !== "repul") return;

  const graphWidth = w - 50;
  const graphHeight = h - 30;

  // Plot positive potential metric Φ(r) = -G * M_eff / r (since M_eff is negative, Φ is positive)
  ctx.strokeStyle = "var(--accent-green)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();

  const maxPhi = Math.abs(currentResults[0]?.phi) || 1e-15;

  for (let i = 0; i < currentResults.length; i++) {
    const pt = currentResults[i];
    const sx = (i / (currentResults.length - 1)) * graphWidth;

    // scale potential (0 to maxPhi) to pixels
    const px = 35 + sx;
    const py = (h - 20) - (pt.phi / maxPhi) * graphHeight;

    if (i === 0) ctx.moveTo(px, py);
    else         ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.fillStyle = "var(--accent-green)";
  ctx.fillText("Gravitational Potential Φ(r) > 0", 50, 15);
}

// ─── TELEMETRY & DIAGNOSTICS GENERATOR ────────────────────────
function renderTelemetry(elapsedMS) {
  const tableBody = document.querySelector("#telemetry-table tbody");
  const diagGrid  = document.getElementById("diagnostic-grid");
  if (!tableBody || !diagGrid) return;

  if (AppState.mode === "schwar") {
    const Rs = (2 * CONSTANTS.G * AppState.schwar.M) / (CONSTANTS.c * CONSTANTS.c);
    const r0 = AppState.schwar.r0;
    const factor = 1 - Rs / r0;

    // Table Data
    tableBody.innerHTML = `
      <tr>
        <td>g_00</td>
        <td>-(1 - Rs/r)</td>
        <td class="diagonal-val">${(-factor).toFixed(6)}</td>
      </tr>
      <tr>
        <td>g_rr</td>
        <td>(1 - Rs/r)^-1</td>
        <td class="diagonal-val">${(1 / factor).toFixed(6)}</td>
      </tr>
      <tr>
        <td>g_θθ</td>
        <td>r^2</td>
        <td class="diagonal-val">${(r0 * r0).toExponential(3)}</td>
      </tr>
      <tr>
        <td>g_фф</td>
        <td>r^2 sin^2(θ)</td>
        <td class="diagonal-val">${(r0 * r0).toExponential(3)}</td>
      </tr>
    `;

    // Diagnostic readouts
    diagGrid.innerHTML = `
      <div class="diag-item">
        <span class="diag-label">Horizon Radius (Rs)</span>
        <span class="diag-value">${Rs.toFixed(1)} m</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Solver Computation Time</span>
        <span class="diag-value">${elapsedMS.toFixed(1)} ms</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Integrator Steps</span>
        <span class="diag-value">${currentResults?.trajectory?.length || 0}</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Coordinate Frame</span>
        <span class="diag-value">Schwarzschild</span>
      </div>
    `;
  } else if (AppState.mode === "alcub") {
    // Alcubierre values
    tableBody.innerHTML = `
      <tr>
        <td>g_00</td>
        <td>-(c^2 - vs^2 f^2)</td>
        <td class="diagonal-val">-1.000</td>
      </tr>
      <tr>
        <td>g_xx</td>
        <td>1</td>
        <td class="diagonal-val">1.000000</td>
      </tr>
      <tr>
        <td>g_0x</td>
        <td>-vs f(rs)</td>
        <td class="diagonal-val">${(-AppState.alcub.vs).toFixed(4)}</td>
      </tr>
      <tr>
        <td>g_yy, g_zz</td>
        <td>1</td>
        <td class="diagonal-val">1.000000</td>
      </tr>
    `;

    diagGrid.innerHTML = `
      <div class="diag-item">
        <span class="diag-label">Peak Energy Density</span>
        <span class="diag-value">${currentResults?.peakEnergyDensity?.toExponential(2)} J/m³</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Solver Computation Time</span>
        <span class="diag-value">${elapsedMS.toFixed(1)} ms</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Warp Bubble Radius</span>
        <span class="diag-value">${AppState.alcub.R} m</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Negative Mass Req.</span>
        <span class="diag-value">${Math.abs(currentResults?.totalNegativeEnergyEstimate || 0).toExponential(2)} kg</span>
      </div>
    `;
  } else if (AppState.mode === "repul") {
    // Repulsive gravity
    const r_limit = AppState.repul.r_max;
    tableBody.innerHTML = `
      <tr>
        <td>g_00</td>
        <td>-(1 + 2Φ/c^2)</td>
        <td class="diagonal-val">-0.999999</td>
      </tr>
      <tr>
        <td>g_rr</td>
        <td>(1 + 2Φ/c^2)^-1</td>
        <td class="diagonal-val">1.000001</td>
      </tr>
      <tr>
        <td>Φ(r_limit)</td>
        <td>-G M_eff / r</td>
        <td class="diagonal-val">${currentResults?.[currentResults.length - 1]?.phi?.toExponential(3)} m²/s²</td>
      </tr>
      <tr>
        <td>Acc.(r_limit)</td>
        <td>-G M_eff / r^2</td>
        <td class="diagonal-val">${currentResults?.[currentResults.length - 1]?.acceleration?.toExponential(3)} m/s²</td>
      </tr>
    `;

    diagGrid.innerHTML = `
      <div class="diag-item">
        <span class="diag-label">Repulsion Force Max</span>
        <span class="diag-value">${Math.abs(currentResults?.[0]?.acceleration || 0).toExponential(3)} m/s²</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Solver Computation Time</span>
        <span class="diag-value">${elapsedMS.toFixed(1)} ms</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Effective Mass</span>
        <span class="diag-value">${(AppState.repul.M_eff / 1.989e30).toFixed(1)} M_sol</span>
      </div>
      <div class="diag-item">
        <span class="diag-label">Boundary Limit</span>
        <span class="diag-value">${AppState.repul.r_max} m</span>
      </div>
    `;
  }
}

// ─── BOOTSTRAP ────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", boot);
