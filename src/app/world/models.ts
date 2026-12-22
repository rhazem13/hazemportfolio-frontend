/** Everything in the toy town, modelled in code. Units are roughly metres on a 9.5 m turntable. */
import {
  BoxGeometry, BufferGeometry, CanvasTexture, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide,
  ExtrudeGeometry, Group, InstancedMesh, LatheGeometry, Material, Matrix4, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, Object3D, Path, PlaneGeometry, Shape, SphereGeometry,
  SRGBColorSpace, TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector2, Vector3,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ENGINES, ENGINE_TOP, JAR, RADIUS, SHOP_X, tubePoint } from './town';

export const lacquer = (color: string, roughness = 0.32) =>
  new MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.06 });
const satin = (color: string) => new MeshStandardMaterial({ color, roughness: 0.62 });
const brass = new MeshStandardMaterial({ color: '#ffd07a', metalness: 1, roughness: 0.27 });
const darkBrass = new MeshStandardMaterial({ color: '#d99a4e', metalness: 1, roughness: 0.34 });
const chrome = new MeshStandardMaterial({ color: '#f4f6fa', metalness: 1, roughness: 0.09 });
const ink = satin('#22101b');
const white = lacquer('#fff6ee');
const glow = new MeshBasicMaterial({ color: '#ffdc96' });

function part(geometry: BufferGeometry, material: Material, x = 0, y = 0, z = 0, shadow = true): Mesh {
  const mesh = new Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadow;
  mesh.receiveShadow = true;
  return mesh;
}
const box = (w: number, h: number, d: number, r: number, m: Material, x = 0, y = 0, z = 0) =>
  part(new RoundedBoxGeometry(w, h, d, 4, r), m, x, y, z);

function archShape(w: number, h: number): Shape {
  const s = new Shape(), r = w / 2;
  s.moveTo(-r, 0); s.lineTo(-r, h - r); s.absarc(0, h - r, r, Math.PI, 0, true); s.lineTo(r, 0); s.closePath();
  return s;
}

/** An arched opening: a frame standing proud of the wall with something behind it. */
function arch(w: number, h: number, frame: Material, fill: Material, x: number, y: number, z: number): Group {
  const g = new Group(), f = 0.055, outer = archShape(w + f * 2, h + f);
  outer.holes.push(new Path(archShape(w, h).getPoints(16)));
  const trim = part(new ExtrudeGeometry(outer, { depth: 0.05, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2, curveSegments: 20 }), frame);
  const pane = part(new ExtrudeGeometry(archShape(w, h), { depth: 0.012, bevelEnabled: false, curveSegments: 20 }), fill, 0, 0, 0, false);
  g.add(trim, pane);
  g.position.set(x, y, z);
  return g;
}

type Draw = (c: CanvasRenderingContext2D, w: number, h: number) => void;
export function painted(w: number, h: number, draw: Draw): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = w; canvas.height = h;
  draw(canvas.getContext('2d')!, w, h);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Lettering squeezed or stretched to fill the board, like the page's own headline. */
function lettering(text: string, back: string, front: string): Draw {
  return (c, w, h) => {
    c.fillStyle = back;
    c.fillRect(0, 0, w, h);
    c.fillStyle = front;
    c.textAlign = 'center';
    c.textBaseline = 'alphabetic';
    let size = h * 0.86;
    c.font = `900 ${size}px Anybody, sans-serif`;
    const wide = c.measureText(text).width, room = w * 0.88;
    if (wide > room) { size *= Math.max(0.42, room / wide); c.font = `900 ${size}px Anybody, sans-serif`; }
    const drawn = c.measureText(text).width;
    c.translate(w / 2, h / 2 + size * 0.35);
    c.scale(Math.min(1.25, room / drawn), 1);
    c.fillText(text, 0, 0);
    c.setTransform(1, 0, 0, 1, 0, 0);
  };
}
const flat = (map: CanvasTexture, roughness = 0.45) => new MeshStandardMaterial({ map, roughness });

function sign(text: string, back: string, front: string, w: number, h: number, y: number, z: number): Group {
  const g = new Group();
  g.add(box(w + 0.07, h + 0.07, 0.07, 0.03, brass, 0, y, z));
  g.add(part(new PlaneGeometry(w, h), flat(painted(1024, Math.round((1024 * h) / w), lettering(text, back, front))), 0, y, z + 0.037, false));
  return g;
}

function marsa(): Group {
  const g = new Group(), wall = lacquer('#1f7fc4', 0.42), ochre = lacquer('#f4ad2f');
  g.add(box(1.8, 2.12, 1.5, 0.09, wall, 0, 1.06, 0));
  g.add(box(1.88, 0.13, 1.58, 0.05, white, 0, 2.12, 0));
  const dome = part(new SphereGeometry(0.68, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), white, 0, 2.17, 0);
  g.add(dome, part(new CylinderGeometry(0.71, 0.71, 0.1, 48), ochre, 0, 2.2, 0));
  const tooth = new ConeGeometry(0.1, 0.17, 3);
  for (let i = 0; i < 8; i++) {
    const m = part(tooth, i % 2 ? ochre : white, -0.735 + i * 0.21, 1.93, 0.75, false);
    m.scale.z = 0.3;
    g.add(m);
  }
  g.add(arch(0.62, 0.95, white, ink, 0, 0, 0.75));
  g.add(arch(0.24, 0.4, white, glow, -0.6, 0.42, 0.75), arch(0.24, 0.4, white, glow, 0.6, 0.42, 0.75));
  g.add(sign('MARSA SHAMS', '#fff6ee', '#0b3a6b', 1.44, 0.3, 1.47, 0.79));
  const arc = part(new TorusGeometry(1.02, 0.018, 10, 60, Math.PI), brass, 0, 2.2, 0.1);
  const sun = new Group();
  sun.name = 'sun';
  sun.add(part(new SphereGeometry(0.2, 32, 24), new MeshPhysicalMaterial({ color: '#ffb21e', emissive: '#ff8a00', emissiveIntensity: 0.55, clearcoat: 1 })));
  const ray = new ConeGeometry(0.045, 0.13, 8);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, m = part(ray, ochre, Math.cos(a) * 0.29, Math.sin(a) * 0.29, 0);
    m.rotation.z = a - Math.PI / 2;
    sun.add(m);
  }
  g.add(arc, sun);
  return g;
}

function sukkarova(): Group {
  const g = new Group(), pink = lacquer('#ff9fba'), cherry = lacquer('#c1103f');
  g.add(box(1.8, 2.2, 1.5, 0.12, pink, 0, 1.1, 0));
  g.add(box(1.9, 0.12, 1.6, 0.06, cherry, 0, 2.2, 0));
  // Striped awning, one quarter-round strip at a time.
  const strips = 8, w = 1.84 / strips;
  const roll = new CylinderGeometry(0.42, 0.42, w * 0.985, 20, 1, true, 0, Math.PI / 2);
  const tongue = new CylinderGeometry(w / 2, w / 2, 0.03, 20);
  const m1 = cherry.clone(), m2 = white.clone();
  m1.side = m2.side = DoubleSide;
  for (let i = 0; i < strips; i++) {
    const x = -0.92 + w * (i + 0.5), m = i % 2 ? m2 : m1;
    const s = part(roll, m, x, 0.98, 0.75);
    s.rotation.z = Math.PI / 2;
    const t = part(tongue, m, x, 0.98, 1.155);
    t.rotation.x = Math.PI / 2;
    g.add(s, t);
  }
  g.add(arch(0.62, 0.86, white, ink, 0, 0, 0.75));
  g.add(sign('SUKKAROVA', '#c1103f', '#fff6ee', 1.5, 0.34, 1.72, 0.79));
  const macaron = (x: number, c: string) => {
    const shell = lacquer(c, 0.5), cap = new SphereGeometry(0.15, 24, 16);
    for (const [dy, s] of [[0.045, 0.42], [-0.045, 0.42]]) {
      const m = part(cap, shell, x, 0.22 + dy, 0.92);
      m.scale.y = s;
      g.add(m);
    }
    g.add(part(new CylinderGeometry(0.13, 0.13, 0.05, 24), white, x, 0.22, 0.92));
    g.add(part(new CylinderGeometry(0.17, 0.12, 0.13, 24), brass, x, 0.065, 0.92));
  };
  macaron(-0.64, '#8fc24a'); macaron(0.64, '#ffc93d');
  const ring = new Group();
  ring.add(part(new TorusGeometry(0.5, 0.235, 28, 64), lacquer('#e39a4b', 0.5)));
  const icing = part(new TorusGeometry(0.5, 0.25, 28, 64), lacquer('#e0225c', 0.18), 0, 0, 0.055);
  icing.scale.z = 0.86;
  ring.add(icing);
  const bits = ['#fff6ee', '#ffc93d', '#2f9be0', '#8fc24a'];
  const colours = bits.map(satin);
  const crumb = new CapsuleGeometry(0.014, 0.06, 3, 6);
  for (let i = 0; i < 52; i++) {
    const a = i * 2.39996, b = Math.sin(i * 7.13) * 0.95, r = 0.5 + Math.sin(b) * 0.25;
    const m = part(crumb, colours[i % 4], Math.cos(a) * r, Math.sin(a) * r, 0.055 + Math.cos(b) * 0.222, false);
    m.rotation.set(0, 0, i * 1.7);
    ring.add(m);
  }
  ring.position.set(0, 2.96, 0);
  ring.rotation.set(-0.12, 0.12, 0);
  ring.name = 'doughnut';
  g.add(ring);
  return g;
}

function sadafa(): Group {
  const g = new Group(), teal = lacquer('#0b9aa3'), deep = lacquer('#04525f'), red = lacquer('#ec4326');
  g.add(box(1.8, 2.45, 1.5, 0.1, teal, 0, 1.225, 0));
  g.add(box(1.88, 0.12, 1.58, 0.05, white, 0, 2.45, 0));
  g.add(box(1.84, 0.2, 1.54, 0.05, deep, 0, 0.1, 0));
  g.add(arch(0.62, 0.95, brass, ink, 0, 0, 0.75));
  g.add(sign('SADAFA', '#ffc93d', '#053740', 1.4, 0.34, 1.27, 0.79));
  const port = part(new TorusGeometry(0.33, 0.065, 20, 48), brass, 0, 1.92, 0.77);
  const water = part(new CylinderGeometry(0.33, 0.33, 0.03, 48), new MeshPhysicalMaterial({ map: painted(256, 256, (c, w, h) => {
    const s = c.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, '#c9f6f2'); s.addColorStop(0.36, '#8be9e4'); s.addColorStop(0.38, '#11b6c4'); s.addColorStop(1, '#045a86');
    c.fillStyle = s; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ff9a3d';
    for (const [x, y, k] of [[90, 150, 1], [150, 175, 0.8], [130, 125, 0.7]]) {
      c.beginPath(); c.ellipse(x, y, 20 * k, 11 * k, 0, 0, 7); c.fill();
      c.beginPath(); c.moveTo(x - 16 * k, y); c.lineTo(x - 32 * k, y - 11 * k); c.lineTo(x - 32 * k, y + 11 * k); c.fill();
    }
  }), roughness: 0.1, clearcoat: 1 }), 0, 1.92, 0.76, false);
  water.rotation.set(Math.PI / 2, Math.PI / 2, 0);
  g.add(port, water);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    g.add(part(new SphereGeometry(0.022, 10, 8), chrome, Math.cos(a) * 0.33, 1.92 + Math.sin(a) * 0.33, 0.835, false));
  }
  const tank = new Group(), yellow = lacquer('#ffbe0b');
  tank.add(part(new CapsuleGeometry(0.23, 0.62, 12, 32), yellow, 0, 0.52, 0));
  tank.add(part(new CylinderGeometry(0.236, 0.236, 0.07, 32), ink, 0, 0.62, 0), part(new CylinderGeometry(0.236, 0.236, 0.07, 32), ink, 0, 0.3, 0));
  tank.add(part(new CylinderGeometry(0.06, 0.09, 0.16, 20), chrome, 0, 1.12, 0));
  const tap = part(new CylinderGeometry(0.05, 0.05, 0.3, 16), chrome, 0, 1.18, 0);
  tap.rotation.z = Math.PI / 2;
  tank.add(tap);
  tank.position.set(-0.42, 2.48, 0);
  tank.rotation.z = 0.1;
  const buoy = new Group();
  buoy.add(part(new SphereGeometry(0.32, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2), red), part(new SphereGeometry(0.32, 40, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), white));
  buoy.add(part(new CylinderGeometry(0.332, 0.332, 0.07, 40), deep), part(new CylinderGeometry(0.018, 0.018, 1.1, 10), chrome, 0, 0.75, 0));
  const cloth = part(new PlaneGeometry(0.52, 0.36, 16, 1), new MeshStandardMaterial({ side: DoubleSide, roughness: 0.6, map: painted(256, 176, (c, w, h) => {
    c.fillStyle = '#e8321f'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#fff'; c.lineWidth = 44; c.beginPath(); c.moveTo(-10, -10); c.lineTo(w + 10, h + 10); c.stroke();
  }) }), 0.28, 1.1, 0);
  cloth.name = 'flag';
  buoy.add(cloth);
  buoy.position.set(0.42, 2.81, 0);
  buoy.rotation.z = -0.07;
  buoy.name = 'buoy';
  g.add(tank, buoy);
  return g;
}

/** The plain white shop, with a small crane lowering a sign that carries the visitor's name. */
function yours(): { group: Group; setName(name: string): void } {
  const g = new Group(), plaster = lacquer('#fffdf8', 0.55), crane = lacquer('#ffbe0b');
  g.add(box(1.8, 2.05, 1.5, 0.1, plaster, 0, 1.025, 0));
  g.add(box(1.88, 0.12, 1.58, 0.05, plaster, 0, 2.05, 0));
  g.add(arch(0.62, 0.95, plaster, ink, 0, 0, 0.75));
  g.add(arch(0.26, 0.42, plaster, glow, -0.6, 0.42, 0.75), arch(0.26, 0.42, plaster, glow, 0.6, 0.42, 0.75));
  for (const x of [-1, 1]) for (const z of [0.98]) g.add(part(new CylinderGeometry(0.022, 0.022, 2.5, 10), brass, x * 0.86, 1.25, z));
  g.add(box(1.86, 0.045, 0.24, 0.015, satin('#c98a4a'), 0, 1.16, 0.9));
  // Crane
  const mast = new Group(), rod = (w: number, h: number, x: number, y: number, turn = 0) => {
    const m = part(new BoxGeometry(w, h, 0.05), crane, x, y, 0);
    m.rotation.z = turn;
    return m;
  };
  for (const x of [-0.09, 0.09]) mast.add(rod(0.045, 1.5, x, 0.75));
  for (let i = 0; i < 6; i++) mast.add(rod(0.035, 0.3, 0, 0.14 + i * 0.235, i % 2 ? 0.75 : -0.75));
  mast.add(box(0.3, 0.26, 0.26, 0.05, crane, 0, 1.6, 0), box(0.12, 0.14, 0.27, 0.02, chrome, -0.1, 1.62, 0.01));
  for (const y of [1.76, 1.94]) mast.add(rod(1.75, 0.045, -0.5, y));
  for (let i = 0; i < 9; i++) mast.add(rod(0.03, 0.24, -1.25 + i * 0.185, 1.85, i % 2 ? 0.78 : -0.78));
  mast.add(box(0.28, 0.24, 0.24, 0.03, ink, 0.4, 1.82, 0));
  mast.position.set(0.68, 2.1, -0.05);
  g.add(mast);
  const hung = new Group();
  hung.name = 'hung';
  const cable = new CylinderGeometry(0.01, 0.01, 0.52, 6);
  for (const s of [-1, 1]) {
    const c = part(cable, ink, s * 0.33, -0.24, 0, false);
    c.rotation.z = s * 0.92;
    hung.add(c);
  }
  hung.add(part(new CylinderGeometry(0.012, 0.012, 0.3, 6), ink, 0, 0.1, 0, false));
  hung.add(box(1.62, 0.62, 0.1, 0.04, brass, 0, -0.7, 0));
  const face = part(new PlaneGeometry(1.52, 0.52), flat(painted(1024, 350, () => {})), 0, -0.7, 0.053, false);
  const rear = face.clone();
  rear.rotation.y = Math.PI; rear.position.z = -0.053;
  hung.add(face, rear);
  hung.position.set(-0.06, 3.6, 0.13);
  g.add(hung);
  const texture = (face.material as MeshStandardMaterial).map as CanvasTexture;
  const setName = (name: string) => {
    const canvas = texture.image as HTMLCanvasElement;
    lettering((name || 'YOUR NAME').toUpperCase(), name ? '#ffbe0b' : '#22101b', name ? '#22101b' : '#ffbe0b')(canvas.getContext('2d')!, canvas.width, canvas.height);
    texture.needsUpdate = true;
  };
  setName('');
  return { group: g, setName };
}

function gearShape(teeth: number, r: number, depth: number): Shape {
  const s = new Shape(), step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const at = (f: number, rr: number) => [Math.cos(a + step * f) * rr, Math.sin(a + step * f) * rr] as const;
    if (i === 0) s.moveTo(...at(0, r)); else s.lineTo(...at(0, r));
    s.lineTo(...at(0.28, r)); s.lineTo(...at(0.4, r + depth)); s.lineTo(...at(0.68, r + depth)); s.lineTo(...at(0.8, r));
  }
  s.closePath();
  return s;
}
function gear(teeth: number, r: number, depth: number, thick: number, m: Material): Mesh {
  const geo = new ExtrudeGeometry(gearShape(teeth, r, depth), { depth: thick, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 1 });
  geo.rotateX(-Math.PI / 2);
  return part(geo, m);
}

export interface EngineModel { root: Group; wheel: Group; lamp: MeshStandardMaterial; }

function engine(letter: string): EngineModel {
  const root = new Group(), wheel = new Group();
  root.name = 'engine';
  wheel.name = 'wheel';
  const shell = lacquer('#0f5b49');
  root.add(part(new CylinderGeometry(0.78, 0.92, 0.26, 56), shell, 0, 0.13, 0), part(new TorusGeometry(0.8, 0.03, 12, 64), brass, 0, 0.24, 0));
  (root.children[1] as Mesh).rotation.x = Math.PI / 2;
  const plate = gear(26, 1.06, 0.1, 0.13, brass);
  plate.position.y = 0.32;
  wheel.add(plate);
  const deck = part(new CylinderGeometry(0.98, 0.98, 0.03, 64), lacquer('#fff0dc'), 0, 0.482, 0);
  wheel.add(deck, part(new CylinderGeometry(0.68, 0.68, 0.034, 64), lacquer('#ffbe0b'), 0, 0.484, 0), part(new CylinderGeometry(0.3, 0.3, 0.06, 40), brass, 0, 0.49, 0));
  const lamp = new MeshStandardMaterial({ color: '#7dffb0', emissive: '#2bff8a', emissiveIntensity: 1.4, roughness: 0.2 });
  root.add(part(new CylinderGeometry(0.13, 0.17, 0.42, 32), brass, 0, 0.7, 0), part(new SphereGeometry(0.2, 32, 24), lamp, 0, 1.03, 0));
  const flagBoard = part(new CylinderGeometry(0.2, 0.2, 0.05, 40), [brass, brass, brass] as unknown as Material, 0, 1.4, 0);
  const face = flat(painted(256, 256, (c, w, h) => { c.translate(w / 2, h / 2); c.rotate(-Math.PI / 2); c.translate(-w / 2, -h / 2); lettering(letter, '#ffbe0b', '#22101b')(c, w, h); }));
  flagBoard.material = [brass, face, face];
  flagBoard.rotation.set(Math.PI / 2, 0, 0);
  root.add(flagBoard);
  root.add(wheel);
  return { root, wheel, lamp };
}

export interface Machine {
  group: Group;
  engines: EngineModel[];
  idler: Mesh;
  tokens: InstancedMesh;
  coin: Group;
  bell: Group;
  bars: Mesh[];
  pages: Mesh;
}

function machine(people: number): Machine {
  const group = new Group(), green = lacquer('#0b4a3c'), leaf = lacquer('#0f6b55');
  group.add(box(7.92, 2.1, 0.12, 0.04, green, 0, 1.05, -0.8));
  group.add(box(8, 0.09, 0.2, 0.03, brass, 0, 2.12, -0.8), box(8, 0.08, 0.18, 0.03, brass, 0, 0.05, -0.8));
  for (const x of [-3.96, -1.96, 0, 1.96, 3.96]) group.add(box(0.08, 2.1, 0.17, 0.025, brass, x, 1.06, -0.8));

  const labels = ['BOOKINGS', 'PAYMENTS', 'LIVE CHAT', 'REPORTS'];
  const glass = new MeshPhysicalMaterial({ color: '#c9fff0', transparent: true, opacity: 0.32, roughness: 0.04, metalness: 0.1, clearcoat: 1, side: DoubleSide, depthWrite: false });
  SHOP_X.forEach((x, i) => {
    const plate = part(new PlaneGeometry(1.36, 0.22), new MeshStandardMaterial({ map: painted(1024, 166, lettering(labels[i], '#ffc861', '#22101b')), roughness: 0.35, metalness: 0.35 }), x, 1.27, -0.875, false);
    plate.rotation.y = Math.PI;
    group.add(plate);
    const points = Array.from({ length: 24 }, (_, k) => new Vector3(...tubePoint(i, k / 23)).add(new Vector3(0, 0.17, 0)));
    const curve = new CatmullRomCurve3(points), pipe = part(new TubeGeometry(curve, 48, 0.27, 24), glass, 0, 0, 0, false);
    pipe.renderOrder = 3;
    group.add(pipe);
    for (const t of [0.03, 0.34, 0.66, 0.99]) {
      const ring = part(new TorusGeometry(0.275, 0.03, 12, 40), brass);
      ring.position.copy(curve.getPoint(t));
      ring.lookAt(ring.position.clone().add(curve.getTangent(t)));
      group.add(ring);
    }
  });

  // One small working object above each tube.
  const station = (i: number) => {
    const s = new Group();
    s.position.set(SHOP_X[i], 1.74, -0.98);
    s.rotation.y = Math.PI;
    group.add(s);
    return s;
  };
  const bookings = station(0);
  bookings.add(box(0.66, 0.6, 0.12, 0.05, lacquer('#fffdf8')), box(0.66, 0.17, 0.13, 0.04, lacquer('#ff5a2a'), 0, 0.22, 0.005));
  for (const x of [-0.2, 0, 0.2]) bookings.add(part(new CylinderGeometry(0.025, 0.025, 0.14, 12), brass, x, 0.33, 0.02));
  const pages = part(new PlaneGeometry(0.44, 0.34), flat(painted(256, 198, (c, w, h) => {
    c.fillStyle = '#fffdf8'; c.fillRect(0, 0, w, h);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) {
      c.fillStyle = [3, 7, 8, 12].includes(y * 5 + x) ? '#0f6b55' : '#e6ded6';
      c.beginPath(); c.roundRect(8 + x * 50, 10 + y * 64, 38, 48, 8); c.fill();
    }
  })), 0, -0.07, 0.064, false);
  bookings.add(pages);

  const payments = station(1), coin = new Group();
  for (let i = 0; i < 4; i++) payments.add(part(new CylinderGeometry(0.19, 0.19, 0.06, 36), i % 2 ? darkBrass : brass, -0.27, -0.24 + i * 0.066, 0.02));
  const disc = part(new CylinderGeometry(0.27, 0.27, 0.06, 48), brass), rim = part(new TorusGeometry(0.22, 0.018, 10, 48), darkBrass, 0, 0, 0.032);
  disc.rotation.x = Math.PI / 2;
  const rim2 = rim.clone();
  rim2.position.z = -0.032;
  coin.add(disc, rim, rim2, box(0.05, 0.22, 0.09, 0.02, darkBrass), box(0.17, 0.05, 0.09, 0.02, darkBrass));
  coin.name = 'coin';
  coin.position.set(0.16, 0.05, 0.05);
  payments.add(coin);

  const chat = station(2), bell = new Group();
  const bubble = (m: Material, x: number, y: number, flip: number, z: number) => {
    const b = new Group();
    b.add(box(0.5, 0.32, 0.12, 0.06, m));
    const tail = part(new ConeGeometry(0.07, 0.14, 4), m, flip * -0.14, -0.2, 0);
    tail.rotation.z = Math.PI + flip * 0.3;
    b.add(tail);
    for (const d of [-0.12, 0, 0.12]) b.add(part(new SphereGeometry(0.032, 14, 10), ink, d, 0, 0.065, false));
    b.position.set(x, y, z);
    b.name = 'bubble';
    return b;
  };
  bell.add(bubble(lacquer('#fffdf8'), -0.16, 0.17, 1, 0), bubble(lacquer('#ff7fa3'), 0.18, -0.03, -1, 0.1));
  chat.add(bell);

  const reports = station(3), bars: Mesh[] = [];
  reports.add(box(0.8, 0.62, 0.08, 0.05, leaf, 0, 0, -0.02));
  ['#ff5a2a', '#ffbe0b', '#ff7fa3', '#7ad7ff'].forEach((c, i) => {
    const geo = new RoundedBoxGeometry(0.12, 1, 0.1, 3, 0.02);
    geo.translate(0, 0.5, 0);
    const b = part(geo, lacquer(c), -0.255 + i * 0.17, -0.24, 0.06);
    b.name = 'bar';
    bars.push(b);
    reports.add(b);
  });

  const engines = ENGINES.map((e, i) => {
    const m = engine('AB'[i]);
    m.root.position.set(e.x, 0, e.z);
    m.root.scale.setScalar(ENGINE_TOP / 0.5);
    group.add(m.root);
    return m;
  });
  const idler = gear(11, 0.36, 0.09, 0.12, darkBrass);
  idler.name = 'idler';
  idler.position.set(0, 0.06, -1.5);
  group.add(idler, part(new CylinderGeometry(0.12, 0.12, 0.3, 24), brass, 0, 0.15, -1.5));

  // The jar: one token per visitor being looked after.
  const jar = new Group();
  jar.position.set(JAR.x, 0, JAR.z);
  jar.add(part(new CylinderGeometry(0.5, 0.56, 0.16, 48), brass, 0, 0.08, 0));
  const wall = part(new LatheGeometry([[0.44, 0.16], [0.45, 0.9], [0.4, 1.06], [0.3, 1.14]].map(([x, y]) => new Vector2(x, y)), 48), glass, 0, 0, 0, false);
  wall.renderOrder = 4;
  jar.add(wall, part(new CylinderGeometry(0.33, 0.33, 0.14, 48), brass, 0, 1.2, 0), part(new SphereGeometry(0.09, 24, 16), brass, 0, 1.32, 0));
  const tokens = new InstancedMesh(new SphereGeometry(0.095, 20, 14), lacquer('#ffffff'), people);
  tokens.frustumCulled = false;
  jar.add(tokens);
  group.add(jar);
  return { group, engines, idler, tokens, coin, bell, bars, pages };
}

function turntable(): Group {
  const g = new Group(), front = satin('#ffdcc6'), back = satin('#0f5344');
  // CylinderGeometry starts at +z and runs towards +x, so half turns split front from back.
  g.add(part(new CylinderGeometry(RADIUS, RADIUS, 0.1, 96, 1, false, -Math.PI / 2, Math.PI), front, 0, -0.05, 0, false));
  g.add(part(new CylinderGeometry(RADIUS, RADIUS, 0.1, 96, 1, false, Math.PI / 2, Math.PI), back, 0, -0.05, 0, false));
  const rim = part(new TorusGeometry(RADIUS + 0.01, 0.085, 20, 160), brass, 0, -0.07, 0);
  rim.rotation.x = Math.PI / 2;
  g.add(rim, part(new CylinderGeometry(RADIUS - 0.08, RADIUS - 0.5, 0.36, 96), lacquer('#22101b', 0.25), 0, -0.29, 0));
  const kerb = box(7.9, 0.05, 0.26, 0.02, lacquer('#ffbe0b'), 0, 0.02, 0.86);
  g.add(kerb);
  return g;
}

/** A peg person: turned wood shape with a round head, one mesh so the whole crowd is one draw call. */
export function peg(): BufferGeometry {
  const pts: [number, number][] = [[0, 0], [0.105, 0], [0.122, 0.02], [0.118, 0.07], [0.082, 0.2], [0.052, 0.245], [0.05, 0.255]];
  for (let i = 1; i <= 12; i++) {
    const a = -Math.PI * 0.36 + (i / 12) * Math.PI * 0.86;
    pts.push([Math.max(0, Math.cos(a) * 0.098), 0.335 + Math.sin(a) * 0.098]);
  }
  return new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 28);
}

export const CROWD = ['#fff6ee', '#ff5a2a', '#ffbe0b', '#ff7fa3', '#2f9be0', '#c1103f', '#34c78f'].map((c) => new Color(c));

/**
 * Merge the parts that never move against each other, one mesh per material, to keep draw calls low.
 * Anything named is moved by the scene, so it is kept apart and merged within itself.
 */
function fuse(top: Object3D): void {
  top.updateMatrixWorld(true);
  const toTop = top.matrixWorld.clone().invert(), kinds = new Map<string, Mesh[]>(), moving: Object3D[] = [];
  const visit = (o: Object3D) => {
    for (const child of [...o.children]) {
      if (child.name) { moving.push(child); continue; }
      visit(child);
      if (!(child instanceof Mesh) || child instanceof InstancedMesh || Array.isArray(child.material) || child.material.transparent) continue;
      const key = `${child.material.uuid}${child.castShadow}`;
      kinds.set(key, [...(kinds.get(key) ?? []), child]);
    }
  };
  visit(top);
  for (const meshes of kinds.values()) {
    if (meshes.length < 2) continue;
    const merged = mergeGeometries(meshes.map((m) => {
      const flatGeometry = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      return flatGeometry.applyMatrix4(toTop.clone().multiply(m.matrixWorld));
    }));
    top.add(part(merged, meshes[0].material as Material, 0, 0, 0, meshes[0].castShadow));
    meshes.forEach((m) => m.removeFromParent());
  }
  moving.forEach(fuse);
}

export interface TownModel {
  root: Group;
  shops: Group[];
  machine: Machine;
  setName(name: string): void;
}

export function buildTown(people: number): TownModel {
  const root = new Group(), mine = yours(), works = machine(people);
  const shops = [marsa(), sukkarova(), sadafa(), mine.group];
  shops.forEach((s, i) => { s.position.x = SHOP_X[i]; s.name = 'shop'; });
  root.add(turntable(), ...shops, works.group);
  fuse(root);
  return { root, shops, machine: works, setName: mine.setName };
}

export function hitBox(w: number, h: number, d: number, x: number, y: number, z: number): Mesh {
  const m = new Mesh(new BoxGeometry(w, h, d), new MeshBasicMaterial({ visible: false }));
  m.position.set(x, y, z);
  return m;
}

export function setInstance(mesh: InstancedMesh, i: number, o: Object3D, m = new Matrix4()): void {
  o.updateMatrix();
  mesh.setMatrixAt(i, m.copy(o.matrix));
}
