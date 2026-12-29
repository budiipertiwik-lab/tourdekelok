const $ = id => document.getElementById(id);
const LEN = 2400, W = 6;
const cx = d => Math.sin(d / 70) * 22 + Math.sin(d / 31) * 7;
const cy = d => Math.sin(d / 190) * 14;
const V = THREE.Vector3;

const renderer = new THREE.WebGLRenderer({ antialias: true });
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd8f5);
scene.fog = new THREE.Fog(0x9fd8f5, 80, 260);
const cam = new THREE.PerspectiveCamera(65, 1, 0.1, 600);
const sun = new THREE.DirectionalLight(0xffffff, 0.8);
sun.position.set(30, 60, 20);
scene.add(sun, new THREE.AmbientLight(0xffffff, 0.55));
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const mat = c => new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide });
function ribbon(half, lift, color) {
  const p = [], idx = [];
  for (let i = 0, d = -40; d <= LEN + 300; d += 3, i += 2) {
    p.push(cx(d) - half, cy(d) + lift, -d, cx(d) + half, cy(d) + lift, -d);
    if (d > -40) idx.push(i - 2, i - 1, i, i - 1, i + 1, i);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx); g.computeVertexNormals();
  scene.add(new THREE.Mesh(g, mat(color)));
}
ribbon(90, -0.3, 0x3a9a63);
ribbon(W + 0.6, -0.05, 0xf4e6c1);
ribbon(W, 0, 0x44495a);
ribbon(0.12, 0.03, 0xffd23f);

function mesh(geo, color, x, y, z, parent = scene) {
  const m = new THREE.Mesh(geo, mat(color));
  m.position.set(x, y, z); parent.add(m); return m;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
for (let d = 0; d < LEN + 200; d += 9) {
  const x = cx(d) + (d % 2 ? 1 : -1) * (10 + (d * 7) % 25);
  mesh(box(0.5, 2, 0.5), 0x5a3b2a, x, cy(d) + 1, -d);
  mesh(new THREE.ConeGeometry(2, 5, 7), 0x1f6b4a, x, cy(d) + 4, -d);
}
for (let d = 150; d < LEN; d += 320) {
  const x = cx(d) - 15, y = cy(d);
  mesh(box(8, 4, 5), 0xa8432f, x, y + 2, -d);
  mesh(box(10, 0.8, 6), 0x2b1d24, x, y + 4.4, -d);
  for (const s of [-1, 1]) mesh(new THREE.ConeGeometry(1.2, 4, 4), 0x2b1d24, x + s * 4.5, y + 6, -d).rotation.z = -s * 0.6;
}
for (const d of [6, LEN]) {
  for (const s of [-1, 1]) mesh(box(0.5, 7, 0.5), 0x2b1d24, cx(d) + s * W, cy(d) + 3.5, -d);
  mesh(box(W * 2, 1.4, 0.4), 0xe63946, cx(d), cy(d) + 7, -d);
}

function rider(color) {
  const g = new THREE.Group();
  for (const z of [-0.8, 0.8]) mesh(new THREE.TorusGeometry(0.55, 0.09, 8, 20), 0x171923, 0, 0.6, z, g).rotation.y = Math.PI / 2;
  mesh(box(0.12, 0.12, 1.6), 0xffffff, 0, 0.9, 0, g);
  mesh(box(0.6, 1, 0.45), color, 0, 1.75, 0, g).rotation.x = -0.6;
  mesh(new THREE.SphereGeometry(0.3, 12, 10), 0xc98a5e, 0, 2.45, -0.4, g);
  mesh(new THREE.SphereGeometry(0.33, 12, 8, 0, 7, 0, 1.4), color, 0, 2.52, -0.4, g);
  for (const s of [-0.22, 0.22]) mesh(box(0.16, 0.9, 0.16), 0x2b2f42, s, 1.05, 0.25, g);
  scene.add(g); return g;
}

const me = { m: rider(0xe63946) };
const bots = [[0x2f7fe0, -3.5, 14.2], [0xffd23f, 3.5, 13.4], [0x8e5bd9, 0, 12.6]]
  .map(([c, x, v]) => ({ m: rider(c), x, v }));
let playing = false, time = 0, last = 0;
function reset() {
  Object.assign(me, { d: 0, x: 0, v: 0, stam: 100 });
  bots.forEach(b => b.d = 2);
  time = 0;
}
reset();

const key = {};
const map = { ArrowUp: 'up', KeyW: 'up', ArrowDown: 'brake', KeyS: 'brake', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
for (const [type, on] of [['keydown', true], ['keyup', false]])
  addEventListener(type, e => { if (map[e.code]) { key[map[e.code]] = on; e.preventDefault(); } });
document.querySelectorAll('[data-k]').forEach(b => {
  b.onpointerdown = () => key[b.dataset.k] = true;
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => key[b.dataset.k] = false;
});
$('go').onclick = () => { reset(); playing = true; $('menu').style.display = 'none'; $('go').blur(); };

function update(dt) {
  time += dt;
  const slope = (cy(me.d + 1) - cy(me.d));
  const push = key.up ? (me.stam > 1 ? 9 : 3) : 0;
  me.stam = Math.max(0, Math.min(100, me.stam + (key.up ? -4 : 12) * dt));
  me.v += (push - slope * 12 - me.v * 0.4 - (key.brake ? 14 : 0)) * dt;
  if (Math.abs(me.x) > W && me.v > 6) me.v -= 12 * dt;
  me.v = Math.max(0, me.v);
  const bend = cx(me.d + 2) - cx(me.d);
  me.x += ((!!key.right - !!key.left) * 9 - bend * me.v * 0.25) * dt * Math.min(1, me.v / 4);
  me.x = Math.max(-W - 3, Math.min(W + 3, me.x));
  me.d += me.v * dt;
  for (const b of bots) {
    b.d += b.v * Math.min(1, time / 4) * (1 - (cy(b.d + 1) - cy(b.d)) * 1.5) * dt;
    if (Math.abs(b.d - me.d) < 1.5 && Math.abs(b.x - me.x) < 1.1) me.v *= 0.95;
  }
  if (me.d >= LEN) {
    playing = false;
    const rank = 1 + bots.filter(b => b.d >= LEN).length;
    $('msg').textContent = `Finis! Posisi ${rank} dari 4, waktu ${time.toFixed(1)} detik`;
    $('go').textContent = 'MAIN LAGI';
    $('menu').style.display = 'flex';
  }
}
function place(o) {
  o.m.position.set(cx(o.d) + o.x, cy(o.d), -o.d);
  o.m.rotation.y = -Math.atan(cx(o.d + 1) - cx(o.d));
}
function loop(t) {
  const dt = Math.min(0.05, (t - last) / 1000 || 0);
  last = t;
  if (playing) update(dt);
  place(me); bots.forEach(place);
  cam.position.set(cx(me.d - 9) + me.x * 0.7, cy(me.d) + 5.5, -(me.d - 9));
  cam.lookAt(new V(cx(me.d + 10) + me.x * 0.4, cy(me.d + 10) + 1.5, -(me.d + 10)));
  $('pos').textContent = `POSISI ${1 + bots.filter(b => b.d > me.d).length}/4`;
  $('spd').textContent = `${Math.round(me.v * 2.6)} km/jam`;
  $('prog').style.width = Math.min(100, me.d / LEN * 100) + '%';
  $('st').style.width = me.stam + '%';
  renderer.render(scene, cam);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
