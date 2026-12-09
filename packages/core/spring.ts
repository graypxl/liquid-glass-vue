/** State consumed by the platform-independent damped spring solver. */
interface SpringState {
  value: number;
  target: number;
  velocity: number;
  k: number;
  c: number;
}

export function stepSpring(s: SpringState, dt: number) {
  const x = s.value - s.target;
  const v = s.velocity;
  const half = s.c / 2;
  const disc = half * half - s.k;

  if (Math.abs(disc) < 1e-6) {
    // Critically damped
    const decay = Math.exp(-half * dt);
    const b = v + half * x;
    s.value = s.target + decay * (x + b * dt);
    s.velocity = decay * (v - half * b * dt);
  } else if (disc > 0) {
    // Overdamped
    const root = Math.sqrt(disc);
    const r1 = -half + root;
    const r2 = -half - root;
    const a = (v - r2 * x) / (r1 - r2);
    const b = x - a;
    const e1 = Math.exp(r1 * dt);
    const e2 = Math.exp(r2 * dt);
    s.value = s.target + a * e1 + b * e2;
    s.velocity = a * r1 * e1 + b * r2 * e2;
  } else {
    // Underdamped: the jiggle
    const w = Math.sqrt(-disc);
    const decay = Math.exp(-half * dt);
    const cos = Math.cos(w * dt);
    const sin = Math.sin(w * dt);
    s.value = s.target + decay * (x * cos + ((v + half * x) / w) * sin);
    s.velocity = decay * (v * cos - ((half * v + s.k * x) / w) * sin);
  }
}
