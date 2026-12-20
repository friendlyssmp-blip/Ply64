/** Minimal spring integrator used for piece movement. No allocations per step. */
export interface Spring {
  x: number;
  v: number;
}

export function createSpring(x = 0, v = 0): Spring {
  return { x, v };
}

/**
 * Advances a damped spring toward a target.
 * omega is the natural frequency in rad/s; zeta is the damping ratio.
 * 1 = critically damped, below 1 = slightly under-damped (small bounce).
 */
export function stepSpring(
  spring: Spring,
  target: number,
  omega: number,
  zeta: number,
  dt: number,
): void {
  const steps = dt > 0.02 ? Math.ceil(dt / 0.016) : 1;
  const h = dt / steps;
  const k = omega * omega;
  const c = 2 * zeta * omega;
  for (let i = 0; i < steps; i++) {
    const acceleration = -k * (spring.x - target) - c * spring.v;
    spring.v += acceleration * h;
    spring.x += spring.v * h;
  }
}

export function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}
