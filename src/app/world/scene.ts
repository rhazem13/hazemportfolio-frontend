import {
  AdditiveBlending, BackSide, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, HemisphereLight, InstancedMesh,
  Mesh, MeshBasicMaterial, NeutralToneMapping, Object3D, PCFSoftShadowMap, PerspectiveCamera, Plane, PlaneGeometry,
  PMREMGenerator, PointLight, Raycaster, Scene, SphereGeometry, Sprite, SpriteMaterial, Vector2, Vector3, WebGLRenderer,
} from 'three';
import { buildTown, CROWD, hitBox, lacquer, painted, peg, setInstance } from './models';
import { ENGINES, EngineId, SHOP_X, Town } from './town';

export type StageName = 'front' | 'back' | 'yours';

interface View { target: [number, number, number]; tilt: number; width: number; height: number; shiftX: number; shift: number; }

/** How each stage on the page frames the town. The shifts move the picture right and down, as a share of the stage. */
function viewFor(stage: StageName, aspect: number, turned: boolean): View {
  const tall = aspect < 1.1, stacked = innerWidth <= 1100; // same width as the stylesheet
  if (stage === 'yours') return { target: [2.62, 1.75, 0.5], tilt: 0.12, width: tall ? 4.3 : 4.6, height: 6, shiftX: 0, shift: 0 };
  if (stage === 'back') return { target: [0, 1.0, -2.1], tilt: 0.46, width: tall ? 6.9 : 8.3, height: 4.5, shiftX: 0, shift: 0 };
  const place = stacked ? { width: 8.9, height: 5.6, shiftX: 0, shift: 0 } : { width: 12.6, height: 9.2, shiftX: 0.075, shift: 0.165 };
  return turned ? { target: [0, 1.5, -0.8], tilt: 0.34, ...place } : { target: [0, 1.5, 0.4], tilt: 0.2, ...place };
}
const YOURS_YAW = -0.34;
const CALM = new Color('#4dff98'), AMBER = new Color('#ffb020'), RED = new Color('#ff2a1a'), GLOW = new Color();

export interface SceneEvents {
  /** 0 when the shopfronts face the visitor, 1 when the engine room does. */
  turn(amount: number): void;
  side(back: boolean): void;
  shop(index: number): void;
  engine(id: EngineId): void;
}

export class TownScene {
  readonly canvas: HTMLCanvasElement;
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new PerspectiveCamera(24, 1, 1, 120);
  private readonly world = new Group();
  private readonly model;
  private readonly crowd: InstancedMesh;
  private readonly key = new DirectionalLight('#fff4e8', 3);
  private readonly sky = new HemisphereLight('#ffffff', '#ff9a6a', 0.55);
  private readonly lamps: PointLight[] = [];
  private readonly halos: Sprite[] = [];
  private readonly puffs: { mesh: Mesh; v: Vector3; life: number }[] = [];
  private readonly hits: Mesh[] = [];
  private readonly ray = new Raycaster();
  private readonly dummy = new Object3D();
  private readonly hop = [0, 0, 0, 0];
  private readonly sink = [0, 0];
  private readonly wasOn = [true, true];
  private stage: StageName = 'front';
  private turned = false;
  private yaw = 0;
  private yawSpeed = 0;
  /** The angle the town settles at, before the idle sway. */
  private home = 0;
  private pose?: Omit<View, 'target'> & { target: Vector3 };
  private drag?: { id: number; x: number; y: number; moved: number; time: number; touch: boolean };
  private last = 0;
  private clock = 0;
  private frame = 0;
  private slow = 0;
  private ratio = Math.min(devicePixelRatio, 1.75);
  private readonly resizer = new ResizeObserver(() => this.resize());

  constructor(private readonly town: Town, private readonly events: SceneEvents, private readonly still: boolean) {
    this.renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.canvas = this.renderer.domElement;
    this.canvas.setAttribute('aria-hidden', 'true');
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFSoftShadowMap;
    this.scene.environment = this.studio();
    this.scene.environmentIntensity = 0.72;

    this.model = buildTown(town.visitors.length);
    this.world.add(this.model.root);
    this.scene.add(this.world, this.sky, this.key, this.key.target);
    this.key.position.set(-6, 11, 9);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(2048, 2048);
    Object.assign(this.key.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 1, far: 30 });
    this.key.shadow.bias = -0.0004;
    this.key.shadow.normalBias = 0.02;
    this.key.shadow.radius = 5;

    const blob = new Mesh(new PlaneGeometry(13.5, 13.5), new MeshBasicMaterial({ map: this.softDisc('60,0,10', 0.62), transparent: true, depthWrite: false }));
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = -0.465;
    this.scene.add(blob);

    this.crowd = new InstancedMesh(peg(), lacquer('#ffffff', 0.28), town.visitors.length);
    this.crowd.castShadow = this.crowd.receiveShadow = true;
    this.crowd.frustumCulled = false;
    town.visitors.forEach((v) => {
      this.crowd.setColorAt(v.id, CROWD[v.id % CROWD.length]);
      this.model.machine.tokens.setColorAt(v.id, CROWD[v.id % CROWD.length]);
    });
    this.world.add(this.crowd);

    ENGINES.forEach((e, i) => {
      const lamp = new PointLight('#7dffb0', 0, 5, 1.6);
      lamp.position.set(e.x, 1.25, e.z);
      const halo = new Sprite(new SpriteMaterial({ map: this.softDisc('255,255,255', 0.9), blending: AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }));
      halo.position.set(e.x, 1.03, e.z);
      halo.scale.setScalar(1.7);
      this.world.add(lamp, halo);
      this.lamps.push(lamp);
      this.halos.push(halo);
      const hit = hitBox(2.3, 1.5, 2.3, e.x, 0.75, e.z);
      hit.userData['engine'] = i;
      this.hits.push(hit);
    });
    SHOP_X.forEach((x, i) => {
      const hit = hitBox(1.86, i === 3 ? 4 : 3.4, 1.7, x, i === 3 ? 2 : 1.7, 0.1);
      hit.userData['shop'] = i;
      this.hits.push(hit);
    });
    this.world.add(...this.hits);

    this.listen();
    this.resizer.observe(this.canvas);
  }

  setStage(stage: StageName, host: HTMLElement): void {
    if (this.canvas.parentElement !== host) host.append(this.canvas);
    this.stage = stage;
    this.pose = undefined;
    const back = stage === 'back' || (stage === 'front' && this.turned);
    this.yaw = this.home = stage === 'yours' ? YOURS_YAW : back ? Math.PI : 0;
    this.yawSpeed = 0;
    this.resize();
  }

  setName(name: string): void {
    this.model.setName(name);
    this.hop[3] = 1;
    this.redraw();
  }

  turnTo(back: boolean): void {
    if (back !== this.turned && this.stage === 'front') this.home += Math.PI;
    this.turned = back;
    if (this.still) this.yaw = this.home;
    this.redraw();
  }

  engineChanged(): void { this.redraw(); }

  celebrate(shop: number): void { this.hop[shop] = 1; this.redraw(); }

  start(): void {
    if (this.frame) return;
    if (this.still) return this.redraw();
    this.last = performance.now();
    const loop = (now: number) => {
      this.frame = requestAnimationFrame(loop);
      const ms = now - this.last;
      this.last = now;
      this.adapt(ms);
      this.advance(Math.min(0.05, ms / 1000));
      this.renderer.render(this.scene, this.camera);
    };
    this.frame = requestAnimationFrame(loop);
  }

  stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  /** With reduced motion there is no loop: each change jumps to its result and draws once. */
  redraw(): void {
    if (!this.still) return;
    this.hop.fill(0);
    this.sink[0] = this.town.on[0] ? 0 : 1;
    this.sink[1] = this.town.on[1] ? 0 : 1;
    this.advance(0);
    this.renderer.render(this.scene, this.camera);
  }

  private adapt(ms: number): void {
    this.slow = ms > 24 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow < 45) return;
    this.slow = 0;
    if (this.ratio > 1) this.ratio = Math.max(1, this.ratio - 0.35);
    else if (this.key.shadow.mapSize.x > 1024) {
      this.key.shadow.mapSize.set(1024, 1024);
      this.key.shadow.map?.dispose();
      this.key.shadow.map = null;
    } else if (this.ratio > 0.7) this.ratio -= 0.15;
    else return;
    this.resize();
  }

  private resize(): void {
    const host = this.canvas.parentElement;
    if (!host?.clientWidth) return;
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(host.clientWidth, host.clientHeight, false);
    this.camera.aspect = host.clientWidth / host.clientHeight;
    this.redraw();
  }

  private advance(dt: number): void {
    this.clock += dt;
    if (dt) this.town.step(dt);
    this.steer(dt);
    this.animate(dt);
    this.people();
  }

  private steer(dt: number): void {
    const view = viewFor(this.stage, this.camera.aspect, this.turned);
    if (!this.drag || this.drag.touch && this.drag.moved < 8) {
      const sway = this.still ? 0 : Math.sin(this.clock * 0.42) * (this.stage === 'yours' ? 0.09 : 0.13);
      this.yawSpeed += ((this.home + sway - this.yaw) * 11 - this.yawSpeed * 5.2) * dt;
      this.yaw += this.yawSpeed * dt;
    }
    const target = new Vector3(...view.target);
    if (!this.pose || !dt) this.pose = { ...view, target };
    const k = 1 - Math.exp(-dt * 3), p = this.pose;
    p.target.lerp(target, k);
    for (const n of ['tilt', 'width', 'height', 'shiftX', 'shift'] as const) p[n] += (view[n] - p[n]) * k;

    this.world.rotation.y = this.yaw;
    const at = p.target.clone().applyAxisAngle(new Vector3(0, 1, 0), this.yaw);
    const half = Math.tan((this.camera.fov * Math.PI) / 360);
    const far = Math.max(p.width / (2 * half * this.camera.aspect), p.height / (2 * half));
    this.camera.position.set(at.x, at.y + Math.sin(p.tilt) * far, at.z + Math.cos(p.tilt) * far);
    this.camera.lookAt(at);
    const w = this.camera.aspect * 100;
    this.camera.setViewOffset(w, 100, -p.shiftX * w, -p.shift * 100, w, 100);

    const turn = (1 - Math.cos(this.yaw)) / 2, night = this.stage === 'yours' ? 0 : turn;
    this.events.turn(turn);
    this.scene.environmentIntensity = 0.72 - night * 0.2;
    this.key.intensity = 3 - night * 1.3;
    this.sky.intensity = 0.55 - night * 0.3;
    this.night = night;
  }
  private night = 0;

  private animate(dt: number): void {
    const { shops, machine } = this.model, t = this.clock;
    shops.forEach((s, i) => {
      this.hop[i] = Math.max(0, this.hop[i] - dt * 1.3);
      const h = this.hop[i], b = Math.sin((1 - h) * 14) * h * h * 0.14;
      s.scale.set(1 - b * 0.5, 1 + b, 1 - b * 0.5);
    });
    const sun = shops[0].getObjectByName('sun')!, a = Math.PI * (0.5 + 0.36 * Math.sin(t * 0.35 + 0.9));
    sun.position.set(Math.cos(a) * 1.02, 2.2 + Math.sin(a) * 1.02, 0.1);
    sun.rotation.z = t * 0.3;
    shops[1].getObjectByName('doughnut')!.rotation.y = 0.12 + Math.sin(t * 0.6) * 0.3;
    const buoy = shops[2].getObjectByName('buoy')!;
    buoy.rotation.z = -0.07 + Math.sin(t * 1.3) * 0.06;
    const flag = (buoy.getObjectByName('flag') as Mesh).geometry.attributes['position'];
    for (let i = 0; i < flag.count; i++) {
      const x = flag.getX(i) + 0.26;
      flag.setZ(i, Math.sin(x * 9 - t * 5) * 0.09 * x);
    }
    flag.needsUpdate = true;
    const hung = shops[3].getObjectByName('hung')!;
    hung.rotation.z = Math.sin(t * 1.1) * 0.03 + this.hop[3] * Math.sin(this.hop[3] * 18) * 0.12;
    hung.rotation.y = Math.sin(t * 0.7) * 0.1;

    machine.engines.forEach((e, i) => {
      const on = this.town.on[i as EngineId];
      if (this.wasOn[i] && !on && !this.still) this.smoke(ENGINES[i].x, ENGINES[i].z);
      this.wasOn[i] = on;
      this.sink[i] += ((on ? 0 : 1) - this.sink[i]) * Math.min(1, dt * 7);
      const heat = this.town.heat[i as EngineId], hot = Math.max(0, heat - 0.5) * 2;
      const s = this.sink[i], shake = Math.sin(t * 46) * 0.02 * (on ? hot * hot : Math.max(0, this.town.speed[i as EngineId]));
      e.wheel.rotation.y = -this.town.spin[i as EngineId];
      e.root.rotation.set(s * -0.2 + shake, 0, s * (i ? -0.2 : 0.2));
      e.root.position.y = -s * 0.12;
      e.lamp.emissiveIntensity = on ? 1.1 + Math.sin(t * 3 + i) * 0.15 : 0.05;
      if (heat < 0.5) GLOW.copy(CALM).lerp(AMBER, heat * 2);
      else GLOW.copy(AMBER).lerp(RED, hot);
      e.lamp.emissive.copy(on ? GLOW : RED);
      e.lamp.color.set(on ? GLOW : '#5c1a16');
      this.lamps[i].color.copy(GLOW);
      (this.halos[i].material as SpriteMaterial).color.copy(GLOW);
      this.lamps[i].intensity = (1 - s) * this.night * 1.5;
      (this.halos[i].material as SpriteMaterial).opacity = (1 - s) * this.night * 0.75;
    });
    machine.idler.rotation.y = this.town.spin[0] * 2.9;
    const load = (this.town.speed[0] + this.town.speed[1]) / 2;
    machine.coin.rotation.y = t * 1.6;
    machine.bell.children.forEach((b, i) => { b.scale.setScalar(1 + Math.max(0, Math.sin(t * 2.2 + i * Math.PI)) ** 6 * 0.16 * load); });
    machine.bars.forEach((b, i) => { b.scale.y = 0.16 + (0.17 + 0.15 * Math.sin(t * (0.9 + i * 0.23) + i * 1.9)) * (0.4 + 0.6 * load); });

    for (const p of this.puffs) {
      p.life -= dt;
      p.mesh.visible = p.life > 0;
      p.mesh.position.addScaledVector(p.v, dt);
      p.v.multiplyScalar(1 - dt * 1.4);
      const k = Math.max(0, p.life / 1.5);
      p.mesh.scale.setScalar(Math.sin(Math.PI * Math.sqrt(k)) * 1.3 + 0.01);
    }
  }

  private people(): void {
    const o = this.dummy, tokens = this.model.machine.tokens;
    let n = 0;
    for (const v of this.town.visitors) {
      const speed = Math.hypot(v.vx, v.vz), out = v.phase === 'pavement';
      const bob = this.still || !out && v.phase !== 'leave' ? 0 : Math.abs(Math.sin(this.clock * 9 + v.id)) * Math.min(0.045, out ? speed * 0.07 : 0.04);
      const lean = out ? Math.min(1.15, speed * 0.13) : 0;
      o.position.set(v.x, v.y + bob, v.z);
      o.rotation.set(out ? (v.vz / (speed + 0.01)) * lean : 0, 0, out ? (-v.vx / (speed + 0.01)) * lean : 0);
      const hidden = v.phase === 'door' && v.t > 0.75 || v.phase === 'tube' && v.t < 0.03;
      o.scale.setScalar(hidden ? 0.0001 : v.phase === 'tube' ? 0.95 : 1);
      setInstance(this.crowd, v.id, o);

      const kept = v.phase === 'ride' || v.phase === 'hop' || v.phase === 'wait';
      if (kept) {
        const layer = Math.floor(n / 7), a = (n % 7) * 0.898 + layer * 0.45, r = n % 7 === 6 ? 0 : 0.265;
        o.position.set(Math.cos((n % 7) * 1.047 + layer * 0.5) * r, 0.27 + layer * 0.19 + a * 0, Math.sin((n % 7) * 1.047 + layer * 0.5) * r);
        n++;
      }
      o.rotation.set(0, 0, 0);
      // A token swells while its visitor is between engines: the jar is what remembers them.
      o.scale.setScalar(!kept ? 0.0001 : v.phase === 'hop' ? 1 + Math.sin(Math.PI * Math.min(1, v.t)) * 0.45 : 1);
      setInstance(tokens, v.id, o);
    }
    this.crowd.instanceMatrix.needsUpdate = tokens.instanceMatrix.needsUpdate = true;
  }

  private smoke(x: number, z: number): void {
    if (!this.puffs.length) {
      const geo = new SphereGeometry(0.12, 18, 12), mat = lacquer('#fff0dc', 0.8);
      for (let i = 0; i < 16; i++) {
        const mesh = new Mesh(geo, mat);
        this.world.add(mesh);
        this.puffs.push({ mesh, v: new Vector3(), life: 0 });
      }
    }
    this.puffs.forEach((p, i) => {
      const a = (i / 16) * Math.PI * 2;
      p.mesh.position.set(x + Math.cos(a) * 0.5, 0.35, z + Math.sin(a) * 0.5);
      p.v.set(Math.cos(a) * 1.5, 1 + (i % 3) * 0.6, Math.sin(a) * 1.5);
      p.life = 1.1 + (i % 4) * 0.13;
    });
  }

  private aim(e: PointerEvent): void {
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2), this.camera);
  }

  private ground(e: PointerEvent): Vector3 | null {
    this.aim(e);
    const p = this.ray.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), -0.15), new Vector3());
    return p && this.world.worldToLocal(p);
  }

  private listen(): void {
    const c = this.canvas;
    let before: Vector3 | null = null;
    c.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0, time: e.timeStamp, touch: e.pointerType === 'touch' };
      if (e.pointerType !== 'touch') c.setPointerCapture(e.pointerId);
      this.yawSpeed = 0;
    });
    c.addEventListener('pointermove', (e) => {
      if (this.drag?.id === e.pointerId) {
        const dx = e.clientX - this.drag.x, dt = Math.max(8, e.timeStamp - this.drag.time) / 1000;
        this.drag.moved += Math.abs(dx) + Math.abs(e.clientY - this.drag.y);
        if (this.drag.moved > 6 && this.stage !== 'yours') {
          const step = (dx / c.clientWidth) * 5;
          this.yaw += step;
          this.yawSpeed = this.yawSpeed * 0.6 + (step / dt) * 0.4;
          if (this.still) this.redraw();
        }
        Object.assign(this.drag, { x: e.clientX, y: e.clientY, time: e.timeStamp });
        return;
      }
      const p = this.ground(e);
      if (p && before) this.town.push(p.x, p.z, (p.x - before.x) * 9, (p.z - before.z) * 9);
      before = p;
      c.style.cursor = this.ray.intersectObjects(this.hits)[0] ? 'pointer' : 'grab';
    });
    const release = (e: PointerEvent) => {
      const d = this.drag;
      if (d?.id !== e.pointerId) return;
      this.drag = undefined;
      if (this.stage === 'front') {
        this.yawSpeed = Math.max(-7, Math.min(7, this.yawSpeed));
        // A flick carries on a little, but never past the next side.
        const halves = Math.round((this.yaw + this.yawSpeed * 0.12) / Math.PI), back = halves % 2 !== 0;
        this.home = halves * Math.PI;
        if (back !== this.turned) { this.turned = back; this.events.side(back); }
        if (this.still) { this.yaw = this.home; this.redraw(); }
      }
      if (d.moved <= 8 && e.type === 'pointerup') this.tap(e);
    };
    c.addEventListener('pointerup', release);
    c.addEventListener('pointercancel', release);
    c.addEventListener('pointerleave', () => { before = null; });
  }

  private tap(e: PointerEvent): void {
    const p = this.ground(e), hit = this.ray.intersectObjects(this.hits)[0]?.object.userData;
    if (hit?.['engine'] !== undefined) this.events.engine(hit['engine'] as EngineId);
    else if (hit?.['shop'] !== undefined && Math.cos(this.yaw) > 0) this.events.shop(hit['shop'] as number);
    else if (p) this.town.push(p.x, p.z, 0, 0, 3.4);
  }

  private softDisc(rgb: string, strength: number): CanvasTexture {
    return painted(256, 256, (c, w) => {
      const g = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      g.addColorStop(0, `rgba(${rgb},${strength})`);
      g.addColorStop(0.45, `rgba(${rgb},${strength * 0.45})`);
      g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g;
      c.fillRect(0, 0, w, w);
    });
  }

  /** A photo studio made of soft boxes, baked once into the reflections. */
  private studio() {
    const room = new Scene();
    room.add(new Mesh(new SphereGeometry(20, 32, 16), new MeshBasicMaterial({ color: '#8f7f86', side: BackSide })));
    const lightBox = (w: number, h: number, d: number, x: number, y: number, z: number, power: number, tint = '#ffffff') => {
      const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power) }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    lightBox(10, 7, 0.2, 0, 14, 3, 7);
    lightBox(3, 12, 0.2, -13, 5, 5, 8, '#fff2e0');
    lightBox(2, 12, 0.2, 13, 4, 4, 6, '#e6f0ff');
    lightBox(12, 1.2, 0.2, 0, 4, 15, 4);
    lightBox(10, 3, 0.2, 0, 6, -14, 4, '#ffe0c8');
    const pmrem = new PMREMGenerator(this.renderer), map = pmrem.fromScene(room, 0.03).texture;
    pmrem.dispose();
    return map;
  }
}
