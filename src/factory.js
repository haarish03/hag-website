// The factory that the 500 items go through. Bundled with three.js into ../factory.js; the README says how.
import {
  AmbientLight, BoxGeometry, CanvasTexture, CapsuleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, HemisphereLight,
  InstancedMesh, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, OrthographicCamera, PCFShadowMap, PlaneGeometry, Scene, ShadowMaterial, Shape, SphereGeometry, Sprite,
  SpriteMaterial, SRGBColorSpace, TorusGeometry, Vector3, WebGLRenderer,
} from "three";

const C = { orange: "#ff7a18", pink: "#ff2e93", violet: "#7b3dff", blue: "#2f7bff", cyan: "#00b8d9", green: "#12c98a", amber: "#ffb31a", ink: "#17213a", steel: "#8fa0bd", white: "#ffffff", pale: "#e9eef8", red: "#f0384a" };
// Where the camera stops for each step, and the colour around it.
const STOPS = [
  { x: 0, sky: "#ffc9ad" }, { x: 17, sky: "#ffdf8f" }, { x: 38.5, sky: "#ffb5d3" }, { x: 57, sky: "#cdbbff" }, { x: 75, sky: "#a9cdff" }, { x: 96, sky: "#9fecd0" },
];
const BELT = { from: 24, to: 69 }, ASSEMBLE = 34, TEST = 44, GATE = 57, PACK = 64;

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

export function build({ canvas, stage, still, onStep, logo }) {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene(), camera = new OrthographicCamera(-10, 10, 10, -10, 0.1, 200);
  const VIEW = new Vector3(-0.52, 0.72, 1).normalize().multiplyScalar(70);
  scene.add(new AmbientLight("#ffffff", 0.75), new HemisphereLight("#ffffff", "#ffd9e8", 1.15));
  const sun = new DirectionalLight("#fff4e2", 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 22, bottom: -22, near: 1, far: 90 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.04;
  scene.add(sun, sun.target);

  // Small tools for building
  const paints = new Map();
  const paint = (color, extra = {}) => {
    const key = color + JSON.stringify(extra);
    if (!paints.has(key)) paints.set(key, new MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...extra }));
    return paints.get(key);
  };
  const add = (geometry, color, [x, y, z], parent = scene, extra) => {
    const mesh = new Mesh(geometry, paint(color, extra));
    mesh.position.set(x, y, z); mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w, h, d, color, at, parent, extra) => add(new BoxGeometry(w, h, d), color, at, parent, extra);
  const tube = (r, h, color, at, parent, extra, top = r) => add(new CylinderGeometry(top, r, h, 28), color, at, parent, extra);
  const group = (x, y, z, parent = scene) => { const g = new Group(); g.position.set(x, y, z); parent.add(g); return g; };
  const slab = (w, d, color, x, z, h = 0.5) => {
    const r = 1.6, s = new Shape(), a = w / 2, b = d / 2;
    s.moveTo(-a + r, -b).lineTo(a - r, -b).quadraticCurveTo(a, -b, a, -b + r).lineTo(a, b - r).quadraticCurveTo(a, b, a - r, b).lineTo(-a + r, b).quadraticCurveTo(-a, b, -a, b - r).lineTo(-a, -b + r).quadraticCurveTo(-a, -b, -a + r, -b);
    const m = add(new ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 8 }), color, [x, 0, z]);
    m.rotation.x = -Math.PI / 2; m.castShadow = false;
    return m;
  };
  const picture = (w, h, draw) => {
    const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  const round = (g, x, y, w, h, r, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const label = (text, color, x, y, z, size = 1.25) => {
    const font = "600 60px Archivo, 'Hanken Grotesk', sans-serif", probe = document.createElement("canvas").getContext("2d");
    probe.font = font;
    const w = Math.ceil(probe.measureText(text).width) + 74, h = 108;
    const s = new Sprite(new SpriteMaterial({ map: picture(w, h, (g) => { round(g, 0, 0, w, h, 54, color); g.font = font; g.fillStyle = [C.green, C.orange, C.amber, C.white].includes(color) ? C.ink : "#fff"; g.textBaseline = "middle"; g.fillText(text, 37, h / 2 + 4); }), depthTest: false, transparent: true }));
    s.scale.set(size * w / h, size, 1); s.position.set(x, y, z); s.renderOrder = 5;
    scene.add(s);
    return s;
  };
  const people = [];
  const person = (x, z, coat, turn = 0, y = 0.5) => {
    const g = group(x, y, z);
    add(new CapsuleGeometry(0.36, 0.75, 4, 14), coat, [0, 1.15, 0], g);
    box(0.24, 0.7, 0.28, C.ink, [-0.17, 0.35, 0], g); box(0.24, 0.7, 0.28, C.ink, [0.17, 0.35, 0], g);
    add(new SphereGeometry(0.3, 20, 16), "#e8ad84", [0, 2.12, 0], g);
    add(new SphereGeometry(0.35, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), C.amber, [0, 2.18, 0], g);
    const arm = group(0.42, 1.55, 0, g); box(0.16, 0.75, 0.18, coat, [0, -0.32, 0.12], arm); arm.rotation.x = -1;
    g.rotation.y = turn; people.push({ g, arm, y, k: people.length * 1.7 });
    return g;
  };

  // Ground: only shadows fall on the colour of the page behind
  const ground = new Mesh(new PlaneGeometry(400, 200), new ShadowMaterial({ opacity: 0.16, color: "#2a1450" }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(45, 0, 0); ground.receiveShadow = true; scene.add(ground);

  // The line that carries the order's information from the desk to every station
  box(97, 0.08, 0.34, C.white, [46, 0.05, 7.4]).castShadow = false;
  const pulses = Array.from({ length: 9 }, (_, i) => add(new SphereGeometry(0.3, 16, 12), [C.orange, C.pink, C.violet, C.blue, C.green][i % 5], [0, 0.3, 7.4]));

  // 1 Order desk
  slab(14, 12, C.white, 0, 0);
  box(9.4, 6.4, 0.4, C.ink, [0, 4.6, -3.4]);
  box(0.5, 1.4, 0.5, C.steel, [-3, 0.9, -3.4]); box(0.5, 1.4, 0.5, C.steel, [3, 0.9, -3.4]);
  const screen = new Mesh(new PlaneGeometry(8.9, 5.9), new MeshBasicMaterial({ map: picture(1068, 708, (g, w, h) => {
    round(g, 0, 0, w, h, 0, "#fff"); g.drawImage(logo, 48, 36, 324, 324 * logo.height / logo.width);
    round(g, 560, 58, 460, 104, 52, C.orange); g.fillStyle = C.ink; g.font = "600 46px Archivo, sans-serif"; g.textBaseline = "middle"; g.textAlign = "center"; g.fillText("New sales order", 790, 112); g.textAlign = "left";
    g.font = "600 112px Archivo, sans-serif"; g.fillText("500 items", 44, 290);
    g.font = "500 46px 'Hanken Grotesk', sans-serif"; g.fillStyle = "#4a586e"; g.fillText("Due on 1 February", 48, 386);
    round(g, 48, 446, 972, 6, 3, "#e3e9f3"); g.fillStyle = "#4a586e"; g.fillText("Order value", 48, 540); g.fillStyle = C.ink; g.font = "600 74px Archivo, sans-serif"; g.textAlign = "right"; g.fillText("₹15,75,000", 1020, 540);
    ["#ff7a18", "#ff2e93", "#7b3dff", "#2f7bff", "#12c98a"].forEach((c, i) => round(g, 48 + i * 196, 630, 188, 18, 9, c));
  }) }));
  screen.position.set(0, 4.6, -3.18); scene.add(screen);
  box(6, 0.25, 2, C.orange, [0.4, 1.9, 1.6]); box(0.3, 1.4, 1.8, C.ink, [-2.3, 1.2, 1.6]); box(0.3, 1.4, 1.8, C.ink, [3.1, 1.2, 1.6]);
  const laptop = box(1.5, 0.08, 1, C.steel, [0.3, 2.07, 1.5]); const lid = box(1.5, 0.95, 0.07, C.ink, [0, 0.46, -0.52], laptop); lid.rotation.x = -0.25;
  person(0.4, 3.4, C.pink, Math.PI); person(-4.4, 1.2, C.violet, 0.9);
  tube(0.55, 0.8, C.pink, [5.2, 0.9, -1.4]); add(new ConeGeometry(0.9, 2.2, 7), C.green, [5.2, 2.3, -1.4]); add(new ConeGeometry(0.65, 1.7, 7), "#2fdba3", [5.2, 3.3, -1.4]);

  // 2 Store: exactly 120 finished items in crates
  slab(17, 13, C.white, 17, -0.4);
  const crate = new BoxGeometry(0.92, 0.82, 0.92);
  const stock = new InstancedMesh(crate, paint(C.white), 120); stock.castShadow = stock.receiveShadow = true; scene.add(stock);
  const greens = [C.green, "#2fdba3", "#0fb67c"].map((c) => new Color(c));
  for (let i = 0; i < 120; i++) stock.setColorAt(i, greens[(i * 7) % 3]);
  for (let level = 0; level < 4; level++) box(11.6, 0.14, 3.5, C.blue, [15.6, 0.95 + level * 1.5, -4.2]);
  for (const x of [9.9, 15.6, 21.3]) for (const z of [-5.85, -2.55]) box(0.22, 6.6, 0.22, C.ink, [x, 3.8, z]);
  label("120 in stock", C.green, 15.6, 8.4, -4.2);
  for (let i = 0; i < 6; i++) { const b = group(10.6 + (i % 3) * 2, 0.5, 2.2 + Math.floor(i / 3) * 2); box(1.5, 0.9, 1.5, [C.orange, C.amber, C.pink][i % 3], [0, 0.45, 0], b); for (let n = 0; n < 4; n++) add(new SphereGeometry(0.33, 12, 10), C.steel, [(n % 2) * 0.6 - 0.3, 0.98, Math.floor(n / 2) * 0.6 - 0.3], b); }
  const lift = group(18, 0.5, 2.6);
  box(2.1, 1, 1.5, C.amber, [0, 0.85, 0], lift); box(0.9, 0.5, 1.4, C.ink, [-0.7, 1.55, 0], lift);
  for (const x of [-0.55, 0.65]) for (const z of [-0.65, 0.65]) box(0.09, 1.7, 0.09, C.ink, [x, 2.1, z], lift); box(1.5, 0.12, 1.5, C.ink, [0.05, 2.98, 0], lift);
  for (const x of [-0.7, 0.75]) for (const z of [-0.78, 0.78]) { const w = tube(0.36, 0.26, C.ink, [x, 0.36, z], lift); w.rotation.x = Math.PI / 2; }
  box(0.16, 3, 1.1, C.steel, [1.18, 1.6, 0], lift);
  const fork = group(1.3, 0.3, 0, lift); box(1.5, 0.1, 0.2, C.ink, [0.7, 0, -0.35], fork); box(1.5, 0.1, 0.2, C.ink, [0.7, 0, 0.35], fork); box(1.25, 0.9, 1.25, C.orange, [0.8, 0.5, 0], fork);
  const driver = group(0, 0.9, 0, lift); add(new CapsuleGeometry(0.28, 0.4, 4, 12), C.blue, [0, 0.85, 0], driver); add(new SphereGeometry(0.24, 16, 12), "#e8ad84", [0, 1.5, 0], driver);

  // Conveyor
  const length = BELT.to - BELT.from, middle = (BELT.from + BELT.to) / 2;
  box(length, 0.35, 2.3, C.ink, [middle, 1.55, 0]); box(length, 0.42, 0.22, C.violet, [middle, 1.62, 1.22]); box(length, 0.42, 0.22, C.violet, [middle, 1.62, -1.22]);
  for (let x = BELT.from + 1.5; x < BELT.to; x += 5) for (const z of [-0.95, 0.95]) box(0.3, 1.4, 0.3, C.steel, [x, 0.7, z]);
  const slats = new InstancedMesh(new BoxGeometry(0.1, 0.04, 2.1), paint("#33415f"), 50); slats.receiveShadow = true; scene.add(slats);

  // Items on the belt: casting, then motor and cap, then a crate
  const COUNT = 15, GAP = length / COUNT;
  const parts = [
    [new BoxGeometry(1.5, 0.22, 1.1), [0, 0.11, 0]], [new CylinderGeometry(0.56, 0.56, 0.62, 24).rotateX(Math.PI / 2), [-0.32, 0.72, 0]], [new CylinderGeometry(0.2, 0.2, 0.62, 16), [-0.32, 1.38, 0]],
    [new CylinderGeometry(0.4, 0.4, 1.02, 20).rotateZ(Math.PI / 2), [0.42, 0.72, 0]], [new CylinderGeometry(0.44, 0.44, 0.16, 20).rotateZ(Math.PI / 2), [0.98, 0.72, 0]], [new BoxGeometry(1.7, 1.5, 1.5), [0, 0.75, 0]],
  ].map(([geometry, at]) => { const m = new InstancedMesh(geometry.translate(...at), paint(C.white, { roughness: 0.4 }), COUNT); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; for (let i = 0; i < COUNT; i++) m.setColorAt(i, new Color(C.orange)); scene.add(m); return m; });

  // 3 Assembly and test
  slab(25, 13, C.white, 39, 0);
  const robots = [[ASSEMBLE - 2.6, -3.4, C.orange, 0], [ASSEMBLE + 2.4, -3.4, C.pink, 1.9], [ASSEMBLE, 3.6, C.violet, 3.4]].map(([x, z, color, k]) => {
    const g = group(x, 0.5, z); tube(1.05, 0.5, C.ink, [0, 0.25, 0], g); const turn = group(0, 0.5, 0, g); tube(0.72, 1, color, [0, 0.5, 0], turn, {}, 0.6);
    const lower = group(0, 1, 0, turn); add(new SphereGeometry(0.55, 20, 16), C.ink, [0, 0, 0], lower); box(0.55, 2.9, 0.6, color, [0, 1.45, 0], lower);
    const upper = group(0, 2.9, 0, lower); add(new SphereGeometry(0.45, 20, 16), C.ink, [0, 0, 0], upper); box(0.42, 2.5, 0.46, color, [0, 1.25, 0], upper);
    const hand = group(0, 2.5, 0, upper); tube(0.26, 0.4, C.steel, [0, 0.1, 0], hand); box(0.12, 0.5, 0.2, C.ink, [-0.22, 0.5, 0], hand); box(0.12, 0.5, 0.2, C.ink, [0.22, 0.5, 0], hand);
    g.rotation.y = z > 0 ? Math.PI : 0;
    return { turn, lower, upper, k };
  });
  const sparks = Array.from({ length: 22 }, () => { const s = new Mesh(new SphereGeometry(0.09, 6, 5), new MeshBasicMaterial({ color: Math.random() > 0.4 ? C.amber : C.white })); scene.add(s); return { s, a: Math.random() * 6.28, v: 1.5 + Math.random() * 2.5, t: Math.random() }; });
  label("Assemble", C.pink, ASSEMBLE, 7.6, -3.4);
  for (const z of [-2.1, 2.1]) box(0.6, 5.4, 0.6, C.blue, [TEST, 3.2, z]);
  box(1.3, 0.9, 5, C.blue, [TEST, 6.1, 0]);
  const press = group(TEST, 4.6, 0); tube(0.3, 2.4, C.steel, [0, 1, 0], press); tube(0.95, 0.4, C.cyan, [0, -0.2, 0], press);
  const tank = tube(1.25, 3.6, "#7fd4ff", [TEST + 0.2, 2.3, -4.6], scene, { transparent: true, opacity: 0.55, roughness: 0.1 }); tank.castShadow = false;
  tube(1.4, 0.3, C.ink, [TEST + 0.2, 0.65, -4.6]); tube(1.4, 0.3, C.ink, [TEST + 0.2, 4.2, -4.6]);
  const bubbles = Array.from({ length: 9 }, (_, i) => add(new SphereGeometry(0.1 + (i % 3) * 0.05, 10, 8), C.white, [0, 0, 0]));
  const dial = group(TEST + 3.4, 3.9, -2.6); const face = tube(1.15, 0.3, C.white, [0, 0, 0], dial); face.rotation.x = Math.PI / 2; const rim = add(new TorusGeometry(1.15, 0.16, 12, 36), C.ink, [0, 0, 0.12], dial); rim.castShadow = false;
  const needle = group(0, 0, 0.24, dial); box(0.12, 0.85, 0.06, C.red, [0, 0.36, 0], needle); box(0.25, 3.1, 0.25, C.steel, [TEST + 3.4, 1.7, -2.7]);
  label("Test", C.blue, TEST, 7.9, 0); person(TEST - 1.6, 4, C.cyan, Math.PI);

  // 4 Inspection
  slab(13, 13, C.white, 57.5, 0);
  for (const z of [-2.4, 2.4]) box(1.4, 5.2, 0.7, C.violet, [GATE, 3.1, z]);
  box(1.4, 0.9, 5.5, C.violet, [GATE, 6.1, 0]);
  const beam = new Mesh(new PlaneGeometry(4.1, 3.4), new MeshBasicMaterial({ color: "#39ffb6", transparent: true, opacity: 0.35, side: DoubleSide, depthWrite: false })); beam.rotation.y = Math.PI / 2; beam.position.set(GATE, 3.5, 0); scene.add(beam);
  const lamps = [C.red, C.green].map((c, i) => add(new SphereGeometry(0.36, 18, 14), c, [GATE - 0.76, 6.1, i ? 0.7 : -0.7], scene, { emissive: c, emissiveIntensity: 0.1 }));
  label("Passed", C.green, GATE + 4.6, 4.9, -1); person(GATE - 2.4, 4, C.pink, Math.PI - 0.3);
  // A failed lot stays behind its fence
  for (let i = 0; i < 4; i++) box(0.95, 0.85, 0.95, C.red, [GATE + 2.6 + (i % 2) * 1.05, 0.95 + Math.floor(i / 2) * 0.88, 3.7]);
  for (let i = 0; i < 6; i++) box(0.14, 1.7, 0.14, C.ink, [GATE + 1.3 + i * 0.8, 1.35, 4.9]); box(4.3, 0.16, 0.14, C.amber, [GATE + 3.3, 2, 4.9]); box(4.3, 0.16, 0.14, C.amber, [GATE + 3.3, 1.25, 4.9]);
  label("Failed: blocked", C.red, GATE + 3.3, 3.7, 4.2, 1.05);

  // 5 Dispatch
  slab(15, 13, C.white, 75, -0.4);
  box(200, 0.06, 5, "#46557a", [150, 0.04, -10.2]).castShadow = false; for (let i = 0; i < 26; i++) box(1.8, 0.03, 0.2, C.white, [54 + i * 4, 0.09, -10.2]).castShadow = false;
  const truck = group(74.5, 0, -10.2);
  box(11, 0.5, 3.1, C.ink, [0, 1.15, 0], truck); box(10.6, 3.6, 0.16, C.blue, [-0.1, 3.2, -1.5], truck); box(0.16, 3.6, 3, C.blue, [5.1, 3.2, 0], truck); box(10.6, 0.16, 3.1, C.cyan, [-0.1, 5.05, 0], truck); box(0.16, 3.6, 3, C.blue, [-5.4, 3.2, 0], truck);
  box(2.6, 3, 3, C.pink, [7.2, 2.6, 0], truck); box(0.1, 1.2, 2.5, "#bfe4ff", [8.53, 3.2, 0], truck); box(1.5, 1.1, 0.1, "#bfe4ff", [7.5, 3.2, 1.53], truck); box(0.12, 0.4, 0.6, C.amber, [8.54, 1.7, 1], truck);
  const wheels = [-4, -2.7, 3, 7].flatMap((x) => [-1.35, 1.35].map((z) => { const w = tube(0.72, 0.5, C.ink, [x, 0.75, z], truck); w.rotation.x = Math.PI / 2; const hub = tube(0.3, 0.54, C.white, [0, 0, 0], w); hub.castShadow = false; return w; }));
  const LOAD = 30, load = new InstancedMesh(new BoxGeometry(1.5, 1.05, 1.25), paint(C.white), LOAD); load.castShadow = load.receiveShadow = true; load.frustumCulled = false; scene.add(load);
  for (let i = 0; i < LOAD; i++) load.setColorAt(i, greens[(i * 5) % 3]);
  label("500 dispatched", C.blue, 75, 7.4, -10.2); person(80.4, 1, C.orange, -2.2); person(69.6, 0.2, C.green, 2.6);

  // 6 What it earned. Heights are true to the figures.
  slab(16, 12, C.white, 96, 0);
  const TALL = 9.6, share = (rupees) => TALL * rupees / 1575000;
  const column = (x, y, amount, color) => { const g = group(x, 0.5 + share(y), 0); const h = share(amount); box(3.3, h, 3.3, color, [0, h / 2, 0], g); return g; };
  const sold = column(92.6, 0, 1575000, C.blue), cost = [column(98.6, 0, 934000, C.orange), column(98.6, 934000, 42600, C.amber)], margin = column(98.6, 976600, 598400, C.green);
  const earned = [label("Sold ₹15,75,000", C.blue, 92.2, 11.6, 0, 1.15), label("Cost ₹9,76,600", C.orange, 100.4, 3.8, 1.9, 1.15), label("Margin ₹5,98,400", "#0a8f63", 99.8, 11.6, 0, 1.15)];
  const coins = Array.from({ length: 12 }, (_, i) => { const g = group(98.6, 0, 0); const c = tube(0.52, 0.16, C.amber, [0, 0, 0], g, { metalness: 0.35, roughness: 0.3 }); c.rotation.x = Math.PI / 2; return { g, k: i / 12 }; });

  // The company name on the floor of the dispatch yard and of the order desk
  for (const [x, z, w] of [[75, 3.7, 8], [-2.6, 4.7, 4.4]]) {
    const sign = new Mesh(new PlaneGeometry(w, w * logo.height / logo.width), new MeshBasicMaterial({ map: picture(964, Math.round(964 * logo.height / logo.width), (g, a, b) => g.drawImage(logo, 0, 0, a, b)), transparent: true }));
    sign.rotation.x = -Math.PI / 2; sign.position.set(x, 0.53, z); scene.add(sign);
  }

  // Movement
  const at = new Object3D(), shade = new Color(), skies = STOPS.map((s) => new Color(s.sky)), sky = new Color();
  const raw = new Color(C.orange), metal = new Color("#ff5a7a"), done = new Color(C.green), motor = new Color(C.blue), packed = new Color(C.green);
  let wide = true, target = 0, now = 0, shown = -1, time = 0, last = 0, frame = 0, seen = false;

  const put = (mesh, i, x, y, z, s = 1, turn = 0) => { at.position.set(x, y, z); at.scale.setScalar(Math.max(s, 0.0001)); at.rotation.set(0, turn, 0); at.updateMatrix(); mesh.setMatrixAt(i, at.matrix); };
  const animate = (p) => {
    const t = time;
    pulses.forEach((s, i) => { s.position.x = -2 + ((i / pulses.length + t * 0.028) % 1) * 96; });
    people.forEach(({ g, arm, y, k }) => { g.position.y = y + Math.abs(Math.sin(t * 2 + k)) * 0.06; arm.rotation.x = -1 + Math.sin(t * 2.6 + k) * 0.35; });

    const wave = smooth(0.4, 1, p);
    for (let i = 0; i < 120; i++) { const c = i % 10, l = Math.floor(i / 10) % 4, d = Math.floor(i / 40); put(stock, i, 10.55 + c * 1.12, 1.43 + l * 1.5, -5.25 + d * 1.05, clamp(wave * 16 - c - l * 1.4), 0); }
    stock.instanceMatrix.needsUpdate = true;
    const trip = (t * 0.11) % 1, way = trip < 0.5 ? smooth(0.06, 0.44, trip) : 1 - smooth(0.56, 0.94, trip);
    lift.position.x = 16.4 + way * 4.4; fork.position.y = 0.3 + smooth(0.75, 1, way) * 1.35; fork.children[2].visible = trip < 0.5;

    for (let i = 0; i < 50; i++) put(slats, i, BELT.from + ((i / 50 * length + t * 1.5) % length), 1.75, 0);
    slats.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < COUNT; i++) {
      const x = BELT.from + ((i * GAP + t * 1.5) % length), grow = smooth(BELT.from, BELT.from + 1.2, x) * (1 - smooth(BELT.to - 1.2, BELT.to, x)), box = smooth(PACK - 0.7, PACK + 0.7, x), pump = grow * (1 - box);
      const body = x < ASSEMBLE ? raw : x < GATE ? metal : done;
      parts.forEach((m, n) => {
        const late = n === 3 || n === 4, s = n === 5 ? grow * box : late ? pump * smooth(ASSEMBLE - 0.6, ASSEMBLE + 0.6, x) : pump;
        put(m, i, x, 1.76 + (late ? (1 - smooth(ASSEMBLE - 0.6, ASSEMBLE + 0.6, x)) * 1.5 : 0), 0, s);
        m.setColorAt(i, n === 5 ? packed : late ? (x < GATE ? motor : done) : n === 0 ? shade.set(C.steel) : body);
      });
    }
    parts.forEach((m) => { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; });

    robots.forEach(({ turn, lower, upper, k }) => { const s = Math.sin(t * 1.7 + k), c = Math.cos(t * 1.7 + k); turn.rotation.y = s * 0.45; lower.rotation.x = 0.34 + c * 0.2; upper.rotation.x = 1.5 + s * 0.28; });
    sparks.forEach((q) => { const l = (t * 1.5 + q.t) % 1; q.s.position.set(ASSEMBLE + Math.cos(q.a) * q.v * l, 3 + Math.sin(l * Math.PI) * 1.4 - l * 1.2, Math.sin(q.a) * q.v * l); q.s.scale.setScalar(1 - l); });
    const push = Math.pow(Math.abs(Math.sin(t * 1.55)), 3); press.position.y = 5.1 - push * 1.15; needle.rotation.z = 1.9 - push * 3.4;
    bubbles.forEach((b, i) => { const l = (t * 0.45 + i / 9) % 1; b.position.set(TEST + 0.2 + Math.sin(i * 2.4) * 0.6, 0.9 + l * 3, -4.6 + Math.cos(i * 1.9) * 0.6); });

    beam.position.x = GATE + Math.sin(t * 2.2) * 0.6; beam.material.opacity = 0.28 + Math.sin(t * 6) * 0.08;
    const pass = ((t * 1.5 - (GATE - BELT.from)) % GAP + GAP) % GAP < GAP * 0.55; lamps[1].material.emissiveIntensity = pass ? 1.5 : 0.1; lamps[0].material.emissiveIntensity = pass ? 0.1 : 0.9;

    // Crates jump from the end of the belt into the truck, and the truck leaves
    const full = smooth(3.3, 4, p) * (LOAD + 3), leave = smooth(4.2, 5, p) * 46; truck.position.x = 74.5 + leave; wheels.forEach((w) => { w.rotation.y = -leave / 0.72; });
    for (let i = 0; i < LOAD; i++) {
      const f = clamp((full - i) / 2.4), c = i % 6, l = Math.floor(i / 6) % 3, d = Math.floor(i / 18), tx = truck.position.x - 4.3 + c * 1.62, ty = 1.95 + l * 1.08, tz = -10.9 + d * 1.35;
      put(load, i, BELT.to + 0.4 + (tx - BELT.to - 0.4) * f, 2.4 + (ty - 2.4) * f + Math.sin(f * Math.PI) * 5, tz * f, f > 0 ? 1 : 0, f * Math.PI);
    }
    load.instanceMatrix.needsUpdate = true;

    const up = (a, b) => Math.max(smooth(a, b, p), 0.001);
    sold.scale.y = up(4.35, 4.7); cost[0].scale.y = up(4.55, 4.85); cost[1].scale.y = up(4.8, 4.88); margin.scale.y = up(4.85, 5);
    earned[0].visible = p > 4.62; earned[1].visible = p > 4.8; earned[2].visible = p > 4.93;
    coins.forEach(({ g, k }) => { const l = (t * 0.3 + k) % 1; g.visible = p > 4.9; g.position.set(98.6 + Math.sin(k * 40) * 3, 9.5 + l * 5, Math.cos(k * 40) * 2.4); g.rotation.y = t * 3 + k * 9; g.scale.setScalar(Math.sin(l * Math.PI) * p > 4.9 ? Math.sin(l * Math.PI) : 0.001); });
  };

  const view = (p) => {
    const i = Math.min(Math.floor(p), 4), f = smooth(0.2, 0.8, p - i), x = STOPS[i].x + (STOPS[i + 1].x - STOPS[i].x) * f;
    sky.copy(skies[i]).lerp(skies[i + 1], f); stage.style.backgroundColor = `#${sky.getHexString()}`;
    const y = 3.4, z = -1.4; camera.position.set(x + VIEW.x, y + VIEW.y, z + VIEW.z); camera.lookAt(x, y, z);
    // A little closer while standing, a little wider while walking
    const zoom = 1 - Math.sin(f * Math.PI) * 0.1; if (Math.abs(camera.zoom - zoom) > 0.0005) { camera.zoom = zoom; camera.updateProjectionMatrix(); }
    sun.position.set(x - 14, 30, 20); sun.target.position.set(x + 2, 0, -2);
  };

  // Slow computers get fewer pixels first, and then no shadows
  let detail = 2, slow = 0;
  const relieve = (ms) => {
    slow = ms > 45 ? slow + 1 : Math.max(0, slow - 2);
    if (slow < 24 || !detail) return;
    slow = 0; detail--;
    if (detail) size(); else { sun.castShadow = false; ground.visible = false; }
  };

  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    wide = w >= 960;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, detail < 2 ? 0.8 : wide ? 1.75 : 1.5)); renderer.setSize(w, h, false);
    // The station has to fit beside the text on a wide screen, and above it on a narrow one
    const tall = Math.max(wide ? 21 : 25, (wide ? 31 : 17.5) * h / w), across = tall * w / h;
    Object.assign(camera, { left: -across / 2, right: across / 2, top: tall / 2, bottom: -tall / 2 });
    camera.setViewOffset(w, h, wide ? -w * 0.17 : 0, wide ? 0 : h * 0.175, w, h); camera.updateProjectionMatrix();
  };

  const tick = (ms) => {
    frame = 0;
    const gap = ms - last, d = Math.min(gap / 1000, 0.05); last = ms;
    if (gap < 400 && !still.matches) relieve(gap);
    if (still.matches) { now = Math.round(target); time = 7; } else { now += (target - now) * (1 - Math.exp(-d * 7)); time += d; }
    if (Math.abs(target - now) < 0.0005) now = target;
    animate(now); view(now); renderer.render(scene, camera);
    if (Math.abs(shown - now) > 0.002) { shown = now; onStep(now); }
    if (seen && !still.matches && !document.hidden) wake();
  };
  const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };
  const sizes = new ResizeObserver(() => { size(); wake(); }); sizes.observe(stage);
  const sight = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); sight.observe(stage);
  document.addEventListener("visibilitychange", wake); still.addEventListener("change", wake);
  size();
  return { go(p) { target = clamp(p, 0, 5); wake(); } };
}
