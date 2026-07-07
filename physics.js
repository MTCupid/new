// ============================================================
// Project Anti-Gravity — physics.js
// High-fidelity relativistic physics & space-time geometry solvers
// Compliant with DoS / ISRO / DRDO simulation specifications
// ============================================================

// ─── SCIENTIFIC CONSTANTS (SI UNITS) ──────────────────────────
export const CONSTANTS = {
  G: 6.67430e-11,    // Gravitational Constant (m^3 kg^-1 s^-2)
  c: 299792458,      // Speed of light in vacuum (m/s)
  hbar: 1.0545718e-34 // Reduced Planck constant (J s)
};

// ─── SCHWARZSCHILD METRIC GEODESIC SOLVER (RK4) ───────────────
/**
 * Integrates the geodesic equations for a particle around a spherically symmetric mass M.
 * Uses equatorial plane simplification (\theta = \pi/2, d\theta = 0).
 * State vector: [t, r, phi, dt_dtau, dr_dtau, dphi_dtau] (using proper time \tau as parameter)
 * Geodesic equations derived from Christoffel symbols of Schwarzschild metric:
 * d^2t/dtau^2 = - (2GM / (c^2 r^2 (1 - 2GM/(c^2 r)))) * (dr/dtau) * (dt/dtau)
 * d^2r/dtau^2 = - (GM / r^2) * (1 - 2GM/(c^2 r)) * (dt/dtau)^2 + (GM / (r^2 (1 - 2GM/(c^2 r)))) * (dr/dtau)^2 + r * (1 - 2GM/(c^2 r)) * (dphi/dtau)^2
 * d^2phi/dtau^2 = - (2 / r) * (dr/dtau) * (dphi/dtau)
 */
export function solveSchwarzschildGeodesic(M, initialPosition, initialVelocity, stepSize = 0.05, numSteps = 500) {
  const G = CONSTANTS.G;
  const c = CONSTANTS.c;
  const Rs = (2 * G * M) / (c * c); // Schwarzschild radius (Event Horizon)

  // Initial state vector: [t, r, phi, dt, dr, dphi]
  // We specify initial coordinates and their derivatives with respect to proper time \tau
  // Pos: [r_0, phi_0] (with \theta = \pi/2)
  // Vel: [dr/dtau, dphi/dtau]
  let r = initialPosition.r;
  let phi = initialPosition.phi;
  let dr = initialVelocity.dr;
  let dphi = initialVelocity.dphi;

  // Enforce conservation of energy/momentum or normalize four-velocity for massive/massless particles
  // u^\mu u_\mu = -c^2 (for massive particles)
  // -(1 - Rs/r)*c^2*(dt/dtau)^2 + (1/(1 - Rs/r))*(dr/dtau)^2 + r^2*(dphi/dtau)^2 = -c^2
  // Solve for initial dt/dtau:
  const g00 = -(1 - Rs / r);
  const grr = 1 / (1 - Rs / r);
  const gphiphi = r * r;

  const innerVal = (- (c * c) - grr * dr * dr - gphiphi * dphi * dphi) / (g00 * c * c);
  let dt = innerVal > 0 ? Math.sqrt(innerVal) : 1.0; // avoid complex numbers at singularity

  let state = [0.0, r, phi, dt, dr, dphi]; // [t, r, phi, dt_dtau, dr_dtau, dphi_dtau]
  const trajectory = [];

  for (let step = 0; step < numSteps; step++) {
    // Record current state
    const currentR = state[1];
    const currentPhi = state[2];
    const x = currentR * Math.cos(currentPhi);
    const y = currentR * Math.sin(currentPhi);

    trajectory.push({
      t: state[0],
      r: currentR,
      phi: currentPhi,
      x: x,
      y: y,
      stable: currentR > Rs
    });

    // Terminate if inside or extremely close to event horizon (singularity safeguard)
    if (currentR <= Rs * 1.001) {
      break;
    }

    // Runge-Kutta 4th Order Integration step
    state = rk4IntegrateGeodesic(state, stepSize, M, Rs);
  }

  return { Rs, trajectory };
}

function geodesicDerivatives(state, M, Rs) {
  const G = CONSTANTS.G;
  const c = CONSTANTS.c;

  const r = state[1];
  const dt = state[3];
  const dr = state[4];
  const dphi = state[5];

  // Safeguard division by zero at singularity or event horizon
  if (r <= Rs) {
    return [0, 0, 0, 0, 0, 0];
  }

  const factor = 1 - Rs / r;

  // Accelerations (second derivatives)
  const d2t = - (Rs / (r * r * factor)) * dr * dt;
  const d2r = - (Rs * c * c * factor / (2 * r * r)) * dt * dt + (Rs / (2 * r * r * factor)) * dr * dr + r * factor * dphi * dphi;
  const d2phi = - (2 / r) * dr * dphi;

  return [
    dt,    // dt/dtau
    dr,    // dr/dtau
    dphi,  // dphi/dtau
    d2t,   // d2t/dtau2
    d2r,   // d2r/dtau2
    d2phi  // d2phi/dtau2
  ];
}

function rk4IntegrateGeodesic(state, h, M, Rs) {
  const k1 = geodesicDerivatives(state, M, Rs);
  
  const stateK2 = state.map((val, idx) => val + 0.5 * h * k1[idx]);
  const k2 = geodesicDerivatives(stateK2, M, Rs);

  const stateK3 = state.map((val, idx) => val + 0.5 * h * k2[idx]);
  const k3 = geodesicDerivatives(stateK3, M, Rs);

  const stateK4 = state.map((val, idx) => val + h * k3[idx]);
  const k4 = geodesicDerivatives(stateK4, M, Rs);

  return state.map((val, idx) => val + (h / 6) * (k1[idx] + 2 * k2[idx] + 2 * k3[idx] + k4[idx]));
}

// ─── ALCUBIERRE WARP METRIC FIELD SOLVER ──────────────────────
/**
 * Solves energy density requirements and spacetime distortion for a warp bubble moving at velocity v_s.
 * Metric: ds^2 = -c^2 dt^2 + (dx - v_s f(r_s) dt)^2 + dy^2 + dz^2
 * f(r_s) is the shape function: f(r_s) = (tanh(sigma * (r_s + R)) - tanh(sigma * (r_s - R))) / (2 * tanh(sigma * R))
 * Energy density T_00 = - (c^4 / (8 * pi * G)) * (v_s^2 * (y^2 + z^2) / (4 * r_s^2)) * (df/dr_s)^2
 */
export function solveAlcubierreMetric(v_s, R, sigma, resolution = 50) {
  const G = CONSTANTS.G;
  const c = CONSTANTS.c;

  // Normalize velocity relative to lightspeed (v_s can exceed c theoretically)
  const velocityMPS = v_s * c;

  const data = [];
  const size = 3 * R;
  const step = (2 * size) / resolution;

  let peakEnergyDensity = 0;
  let totalNegativeEnergyEstimate = 0;

  // Shape function derivative df/drs
  const df_drs = (rs) => {
    // f(r_s) derivative analytical solution
    const sech2_plus = 1 / Math.pow(Math.cosh(sigma * (rs + R)), 2);
    const sech2_minus = 1 / Math.pow(Math.cosh(sigma * (rs - R)), 2);
    const denominator = 2 * Math.tanh(sigma * R);
    return (sigma * (sech2_plus - sech2_minus)) / denominator;
  };

  const f_shape = (rs) => {
    const denominator = 2 * Math.tanh(sigma * R);
    return (Math.tanh(sigma * (rs + R)) - Math.tanh(sigma * (rs - R))) / denominator;
  };

  // Evaluate grid across x (propulsion direction) and y (transverse axis)
  for (let i = 0; i <= resolution; i++) {
    const x = -size + i * step;
    for (let j = 0; j <= resolution; j++) {
      const y = -size + j * step;
      const z = 0; // slice at z = 0

      // Distance from center of the warp bubble
      const rs = Math.sqrt(x * x + y * y + z * z);
      const f = f_shape(rs);
      const df = df_drs(rs);

      // Energy Density T_00 computation (exotic matter required)
      // We safeguard rs near 0 to prevent division by zero
      const rsSafeguard = Math.max(rs, 1e-5);
      const T00 = - ((c * c * c * c) / (8 * Math.PI * G)) * 
                  ((velocityMPS * velocityMPS * (y * y + z * z)) / (4 * rsSafeguard * rsSafeguard)) * 
                  (df * df);

      if (Math.abs(T00) > Math.abs(peakEnergyDensity)) {
        peakEnergyDensity = T00;
      }

      // Numerical integration estimation of total negative mass energy
      totalNegativeEnergyEstimate += T00 * (step * step * 1e-3); // volume slice approximation

      data.push({ x, y, rs, f, T00 });
    }
  }

  return {
    peakEnergyDensity,
    totalNegativeEnergyEstimate,
    grid: data
  };
}

// ─── MODIFIED REPULSIVE GRAVITATIONAL POTENTIAL SOLVER ────────
/**
 * Solves the potential field for negative mass or repulsive dark energy cores.
 * Poisson Equation: \nabla^2 \Phi = 4 \pi G \rho
 * For repulsive core, \rho is negative.
 * Potential: \Phi(r) = - G * M_eff / r (if M_eff is negative, potential is positive, causing repulsion)
 */
export function solveRepulsivePotential(M_negative, maxRadius = 100, steps = 100) {
  const G = CONSTANTS.G;
  const c = CONSTANTS.c;
  const points = [];

  const step = maxRadius / steps;

  for (let i = 1; i <= steps; i++) {
    const r = i * step;
    // Calculate potential
    const phi = - (G * M_negative) / r; // positive potential for negative mass
    // Calculate acceleration: a = - \nabla \Phi = - d\Phi/dr = - G * M_negative / r^2 (positive, repelling outwards)
    const acceleration = - (G * M_negative) / (r * r);

    points.push({ r, phi, acceleration });
  }

  return points;
}
