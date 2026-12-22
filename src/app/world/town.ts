/**
 * The rules of the toy town, with no rendering in them.
 *
 * Visitors wander on the pavement (z > 0), go through a shop door, slide down a tube behind the
 * wall and ride one of two engines. If an engine is off, its riders hop to the other one. If both
 * are off, they wait at the jar, which is where every visitor's place is kept.
 *
 * During a shift the engines heat up with the number of riders. One that overheats stops until it
 * has cooled down, so the player rests each engine in turn.
 */
export type Phase = 'pavement' | 'door' | 'tube' | 'hop' | 'ride' | 'wait' | 'leave';
export type EngineId = 0 | 1;

export interface Visitor {
  id: number;
  phase: Phase;
  /** Progress through the current phase: 0..1 for door, tube, hop and leave. */
  t: number;
  /** Seconds of the ride still to go. It survives a hop, so moving engines costs nobody their place. */
  ride: number;
  shop: number;
  engine: EngineId;
  slot: number;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  fromX: number; fromY: number; fromZ: number;
  patience: number;
  targetX: number; targetZ: number;
}

export const SHOP_X = [-2.94, -0.98, 0.98, 2.94];
export const ENGINES = [{ x: -2.05, z: -2.6 }, { x: 2.05, z: -2.6 }];
export const JAR = { x: 0, z: -2.75 };
export const ENGINE_TOP = 0.5;
export const RADIUS = 4.75;
const WALL_Z = 0.92;
const SLOTS = 18;
const MAX_INSIDE = 15;
const REACH = 0.62;
export const SHIFT = 45;
/** Heat per rider per second at the start of a shift, and heat lost per second while off. 1 is overheated. */
const HEATING = 0.013;
const COOLING = 0.42;
/** An engine that overheated cools far slower than one rested in time. That is what makes resting pay. */
const REPAIR = 0.09;
const PACE = 1.7;

const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** A point along the glass tube behind a shop. The renderer draws the tube from the same curve. */
export function tubePoint(shop: number, t: number): [number, number, number] {
  const x = SHOP_X[shop], end = ENGINES[shop < 2 ? 0 : 1], u = 1 - t;
  const bend = (a: number, b: number, c: number, d: number) =>
    u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  const endX = end.x + (x - end.x) * 0.55;
  return [bend(x, x, endX, endX), bend(0.5, 0.72, 1.12, 0.66), bend(-0.7, -1.35, -1.75, -1.98)];
}

export class Town {
  readonly visitors: Visitor[] = [];
  readonly on: [boolean, boolean] = [true, true];
  readonly spin: [number, number] = [0, 0];
  readonly speed: [number, number] = [1, 1];
  /** Riders moved off an engine by the latest switch-off. */
  moved = 0;
  readonly heat: [number, number] = [0, 0];
  readonly broken: [boolean, boolean] = [false, false];
  playing = false;
  /** Seconds left in the shift. */
  left = 0;
  /** Visitors who finished their ride during the shift. */
  served = 0;

  constructor(count = 40, private readonly random: () => number = Math.random) {
    for (let id = 0; id < count; id++) {
      const v: Visitor = {
        id, phase: 'pavement', t: 0, ride: 0, shop: id % 4, engine: 0, slot: 0,
        x: 0, y: 0, z: 2,
        vx: 0, vy: 0, vz: 0, fromX: 0, fromY: 0, fromZ: 0,
        patience: random() * 14, targetX: 0, targetZ: 2,
      };
      this.wander(v);
      v.x = v.targetX;
      v.z = v.targetZ;
      this.visitors.push(v);
      if (id < 12) this.board(v, (id % 2) as EngineId);
    }
  }

  riders(engine: EngineId): number {
    return this.visitors.filter((v) => v.engine === engine && (v.phase === 'ride' || v.phase === 'hop')).length;
  }

  waiting(): number {
    return this.visitors.filter((v) => v.phase === 'wait').length;
  }

  setEngine(engine: EngineId, on: boolean): void {
    if (this.on[engine] === on || on && this.broken[engine]) return;
    this.on[engine] = on;
    if (on) {
      for (const v of this.visitors) if (v.phase === 'wait') this.hop(v);
      return;
    }
    this.moved = 0;
    for (const v of this.visitors) {
      if (v.engine === engine && (v.phase === 'ride' || v.phase === 'hop')) {
        this.moved++;
        this.hop(v);
      }
    }
  }

  startShift(): void {
    this.cool();
    this.playing = true;
    this.left = SHIFT;
    this.served = 0;
    for (const v of this.visitors) {
      v.patience = Math.min(v.patience, this.random() * 4);
      v.ride = Math.min(v.ride, 2 + this.random() * 6);
    }
  }

  private cool(): void {
    this.heat.fill(0);
    this.broken.fill(false);
    this.setEngine(0, true);
    this.setEngine(1, true);
  }

  private work(dt: number): void {
    this.left -= dt;
    if (this.left <= 0) {
      this.playing = false;
      this.left = 0;
      this.cool();
      return;
    }
    const harder = 1 + 0.6 * (1 - this.left / SHIFT);
    for (const e of [0, 1] as EngineId[]) {
      this.heat[e] = Math.max(0, this.heat[e] + dt * (this.on[e] ? this.riders(e) * HEATING * harder : this.broken[e] ? -REPAIR : -COOLING));
      if (this.heat[e] >= 1) {
        this.heat[e] = 1;
        this.broken[e] = true;
        this.setEngine(e, false);
      } else if (this.broken[e] && this.heat[e] < 0.15) {
        this.broken[e] = false;
        this.setEngine(e, true);
      }
    }
  }

  /** Shove everyone on the pavement near a point. */
  push(x: number, z: number, dx: number, dz: number, lift = 0): void {
    for (const v of this.visitors) {
      if (v.phase !== 'pavement') continue;
      const ox = v.x - x, oz = v.z - z, d = Math.hypot(ox, oz);
      if (d > REACH) continue;
      const f = 1 - d / REACH;
      v.vx += (dx + (ox / (d + 0.05)) * (1.2 + lift)) * f;
      v.vz += (dz + (oz / (d + 0.05)) * (1.2 + lift)) * f;
      if (v.y < 0.02) v.vy = Math.max(v.vy, (Math.hypot(dx, dz) * 0.35 + lift) * f);
    }
  }

  /** Send the pavement crowd towards one shop. */
  invite(shop: number): void {
    for (const v of this.visitors) {
      if (v.phase === 'pavement') {
        v.shop = shop;
        v.targetX = SHOP_X[shop] + (this.random() - 0.5) * 1.5;
        v.targetZ = WALL_Z + 0.35 + this.random() * 0.8;
        v.patience = 2 + this.random() * 5;
      }
    }
  }

  step(dt: number): void {
    for (const e of [0, 1] as EngineId[]) {
      this.speed[e] += ((this.on[e] ? 1 : 0) - this.speed[e]) * Math.min(1, dt * 2.6);
      this.spin[e] += this.speed[e] * dt * (e ? -0.5 : 0.5);
    }
    if (this.playing) this.work(dt);
    if (this.playing) dt *= PACE;
    let inside = 0;
    for (const v of this.visitors) if (v.phase !== 'pavement' && v.phase !== 'leave') inside++;
    for (const v of this.visitors) {
      if (v.phase === 'pavement') {
        if (this.walk(v, dt, inside < MAX_INSIDE)) inside++;
      } else this.travel(v, dt);
    }
    this.separate();
  }

  private wander(v: Visitor): void {
    v.targetX = (this.random() - 0.5) * 7.6;
    v.targetZ = WALL_Z + 0.3 + this.random() * (Math.sqrt(RADIUS ** 2 - v.targetX ** 2) - WALL_Z - 0.6) * 0.72;
  }

  /** Returns true when the visitor goes through a door. */
  private walk(v: Visitor, dt: number, room: boolean): boolean {
    v.patience -= dt;
    const shopping = v.patience < 0 && room;
    if (shopping) {
      v.targetX = SHOP_X[v.shop];
      v.targetZ = WALL_Z;
    }
    const dx = v.targetX - v.x, dz = v.targetZ - v.z, d = Math.hypot(dx, dz);
    const grounded = v.y <= 0;
    if (grounded && d > 0.05) {
      v.vx += (dx / d) * dt * 2.4;
      v.vz += (dz / d) * dt * 2.4;
    }
    const drag = Math.exp(-dt * (grounded ? 3.4 : 0.4));
    v.vx *= drag; v.vz *= drag;
    v.vy -= 9 * dt;
    v.x += v.vx * dt; v.z += v.vz * dt; v.y += v.vy * dt;
    if (v.y < 0) { v.y = 0; v.vy = v.vy < -1.2 ? -v.vy * 0.4 : 0; }
    if (d < 0.22 && grounded) {
      if (shopping) { this.leg(v, 'door'); return true; }
      this.wander(v);
    }
    const r = Math.hypot(v.x, v.z);
    if (r > RADIUS - 0.22) {
      const nx = v.x / r, nz = v.z / r, out = v.vx * nx + v.vz * nz;
      v.x = nx * (RADIUS - 0.22); v.z = nz * (RADIUS - 0.22);
      if (out > 0) { v.vx -= 1.5 * out * nx; v.vz -= 1.5 * out * nz; }
    }
    if (v.z < WALL_Z) { v.z = WALL_Z; v.vz = Math.abs(v.vz) * 0.5; }
    return false;
  }

  private leg(v: Visitor, phase: Phase): void {
    v.phase = phase; v.t = 0;
    v.fromX = v.x; v.fromY = v.y; v.fromZ = v.z;
  }

  private travel(v: Visitor, dt: number): void {
    if (v.phase === 'door') {
      v.t += dt / 0.9;
      v.x = mix(v.fromX, SHOP_X[v.shop], v.t); v.z = mix(v.fromZ, 0.2, v.t); v.y = 0;
      if (v.t >= 1) this.leg(v, 'tube');
    } else if (v.phase === 'tube') {
      v.t += dt / 2.1;
      [v.x, v.y, v.z] = tubePoint(v.shop, Math.min(1, v.t));
      if (v.t >= 1) this.hop(v, v.shop < 2 ? 0 : 1);
    } else if (v.phase === 'hop') {
      v.t += dt / 1.05;
      const t = smooth(Math.min(1, v.t)), [x, y, z] = this.seat(v);
      const far = Math.hypot(x - v.fromX, z - v.fromZ);
      v.x = mix(v.fromX, x, t); v.z = mix(v.fromZ, z, t);
      v.y = mix(v.fromY, y, t) + Math.sin(Math.PI * t) * (0.25 + far * 0.32);
      if (v.t >= 1) this.board(v, v.engine);
    } else if (v.phase === 'ride') {
      v.ride -= dt;
      [v.x, v.y, v.z] = this.seat(v);
      if (v.ride <= 0) {
        this.leg(v, 'leave');
        if (this.playing) this.served++;
      }
    } else if (v.phase === 'wait') {
      const a = v.id * 2.4 + v.t, tx = JAR.x + Math.cos(a) * 0.8, tz = JAR.z + Math.sin(a) * 0.8;
      v.t += dt * 0.4;
      const k = Math.min(1, dt * 5);
      v.x += (tx - v.x) * k; v.z += (tz - v.z) * k; v.y += (0 - v.y) * k;
    } else {
      // Off the engine, then round the edge of the turntable and back to the pavement.
      v.t += dt / 6.5;
      const side = v.engine ? 1 : -1, t = Math.min(1, v.t);
      const a = mix(-0.98, 0.42, smooth(t)), r = RADIUS - 0.3;
      const x = side * Math.cos(a) * r, z = Math.sin(a) * r, k = smooth(Math.min(1, t * 5));
      v.x = mix(v.fromX, x, k); v.z = mix(v.fromZ, z, k);
      v.y = mix(v.fromY, 0, k) + Math.sin(Math.PI * k) * 0.35;
      if (t >= 1) {
        v.phase = 'pavement'; v.vx = v.vy = v.vz = 0; v.y = 0;
        v.patience = this.playing ? this.random() * 2 : 8 + this.random() * 16;
        v.shop = Math.floor(this.random() * 4);
        this.wander(v);
      }
    }
  }

  private seat(v: Visitor): [number, number, number] {
    const e = ENGINES[v.engine], inner = v.slot >= 11;
    const a = (inner ? (v.slot - 11) / 7 : v.slot / 11) * Math.PI * 2 + this.spin[v.engine];
    const r = inner ? 0.5 : 0.86;
    return [e.x + Math.cos(a) * r, ENGINE_TOP, e.z + Math.sin(a) * r];
  }

  /** Hop to the preferred engine if it is on, else the other, else wait at the jar. */
  private hop(v: Visitor, prefer: EngineId = v.engine): void {
    const engine = this.on[prefer] ? prefer : ((1 - prefer) as EngineId);
    this.leg(v, this.on[engine] ? 'hop' : 'wait');
    if (v.phase === 'hop') this.assign(v, engine);
  }

  private board(v: Visitor, engine: EngineId): void {
    if (v.phase !== 'hop') this.assign(v, engine);
    v.phase = 'ride';
    if (v.ride <= 0) v.ride = this.playing ? 5 + this.random() * 4 : 9 + this.random() * 9;
    [v.x, v.y, v.z] = this.seat(v);
  }

  private assign(v: Visitor, engine: EngineId): void {
    const taken = new Set(this.visitors
      .filter((o) => o !== v && o.engine === engine && (o.phase === 'ride' || o.phase === 'hop'))
      .map((o) => o.slot));
    v.engine = engine;
    v.slot = Array.from({ length: SLOTS }, (_, s) => s).find((s) => !taken.has(s)) ?? 0;
  }

  // ponytail: every pair, every step. Fine for 40 visitors; use a grid if the crowd grows past a few hundred.
  private separate(): void {
    const all = this.visitors;
    for (let i = 0; i < all.length; i++) {
      const a = all[i];
      if (a.phase !== 'pavement') continue;
      for (let j = i + 1; j < all.length; j++) {
        const b = all[j];
        if (b.phase !== 'pavement') continue;
        const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
        if (d >= 0.32 || d < 1e-4) continue;
        const p = ((0.32 - d) * 0.35) / d;
        a.x -= dx * p; a.z -= dz * p; b.x += dx * p; b.z += dz * p;
      }
    }
  }
}
