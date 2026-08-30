import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const transitionStyles = document.createElement('style');
transitionStyles.textContent = '.chapter .copy{will-change:transform;transition:transform 620ms cubic-bezier(.2,.72,.28,1)!important}.chapter.active.leaving-up .copy{opacity:1!important;transform:translateY(calc(-50% - 105vh))!important}.chapter.active.leaving-down .copy{opacity:1!important;transform:translateY(calc(-50% + 105vh))!important}.chapter.active.entering-from-bottom .copy{opacity:1!important;transform:translateY(calc(-50% + 105vh))!important}.chapter.active.entering-from-top .copy{opacity:1!important;transform:translateY(calc(-50% - 105vh))!important}@media(max-width:700px){.chapter.active.leaving-up .copy{transform:translateY(-105vh)!important}.chapter.active.leaving-down .copy{transform:translateY(105vh)!important}.chapter.active.entering-from-bottom .copy{transform:translateY(105vh)!important}.chapter.active.entering-from-top .copy{transform:translateY(-105vh)!important}}';
document.head.append(transitionStyles);

const projects = {
  mydebit: { label: '01 / MyDebit', title: 'Domestic payments, built for trust.', copy: "Contributed to dependable payment experiences in Malaysia's domestic debit ecosystem. The work centres on resilient integrations, predictable processing, and production-ready quality.", tags: ['Java', 'Integration', 'Reliability'] },
  san: { label: '02 / SAN ATM Network', title: 'Keeping the cash network in motion.', copy: 'Built software for an interconnected ATM network, supporting secure, available, and observable financial journeys across participating institutions.', tags: ['Java', 'Network Systems', 'Observability'] },
  engine: { label: '03 / Engineering', title: 'Designed for the hard parts.', copy: 'A Java-focused engineer who turns complex payment workflows into maintainable services through thoughtful APIs, robust tests, clear telemetry, and operational design.', tags: ['Java', 'APIs', 'Distributed Systems'] },
};

const canvas = document.querySelector('#world');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#f5ead6');
scene.fog = new THREE.Fog('#f5ead6', 15, 44);
const camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
const clock = new THREE.Clock();
const loader = new GLTFLoader();

const colors = { cream: 0xffead5, green: 0x315d3a, mint: 0xa9c6a2, dark: 0x173b2b, coral: 0xef735d, yellow: 0xffc84f, tile: 0xfff6e7, tomato: 0xe65343, berry: 0x8b4e88, blue: 0x538db6, peach: 0xffab78 };
const material = (color, roughness = 0.58, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const glossy = color => material(color, 0.28, 0.03);

function addBox(width, height, depth, color, x, y, z, rounded = false) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth, rounded ? 4 : 1, rounded ? 2 : 1, rounded ? 2 : 1), material(color));
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
function addCylinder(radius, height, color, x, y, z) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 32), material(color));
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
function addSphere(radius, color, x, y, z, scale = [1, 1, 1]) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(radius, 24, 18), glossy(color));
  mesh.position.set(x, y, z); mesh.scale.set(...scale); mesh.castShadow = true; mesh.receiveShadow = true; scene.add(mesh); return mesh;
}
function addGlow(color, x, y, z, intensity = 1.8, distance = 4) {
  const light = new THREE.PointLight(color, intensity, distance, 2); light.position.set(x, y, z); scene.add(light); return light;
}
function addSign(text, x, y, z, width) {
  const signCanvas = document.createElement('canvas'); signCanvas.width = 512; signCanvas.height = 128;
  const ctx = signCanvas.getContext('2d'); ctx.fillStyle = '#1b4a35'; ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#fff8e7'; ctx.font = '700 54px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 256, 64);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * 0.25), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(signCanvas), transparent: true }));
  mesh.position.set(x, y, z); scene.add(mesh);
}
function addShelfLabel(text, x, y, z, width = .72) {
  const label = document.createElement('canvas'); label.width = 256; label.height = 72;
  const ctx = label.getContext('2d'); ctx.fillStyle = '#fff6df'; ctx.fillRect(0, 0, 256, 72);
  ctx.fillStyle = '#315d3a'; ctx.font = '700 25px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 128, 36);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, width * .28), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(label) }));
  mesh.position.set(x, y, z); scene.add(mesh); return mesh;
}
function addModel(url, group, desiredHeight, rotationY) {
  loader.load(url, ({ scene: model }) => {
    group.clear();
    const initial = new THREE.Box3().setFromObject(model); const size = initial.getSize(new THREE.Vector3());
    model.scale.setScalar(desiredHeight / Math.max(size.y, 0.01));
    const fitted = new THREE.Box3().setFromObject(model); model.position.y = -fitted.min.y; model.rotation.y = rotationY;
    model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    group.add(model);
  }, undefined, error => console.warn(`Could not load ${url}; keeping fallback.`, error));
}

function buildArchitecture() {
  addBox(38, 0.2, 60, colors.tile, 0, -0.1, -14); addBox(38, 10, 0.4, colors.cream, 0, 5, -38); addBox(38, 0.25, 60, 0xfffcf4, 0, 9, -14);
  for (let z = 12; z > -38; z -= 3) addBox(22, 0.015, 0.045, 0xe6c9b3, 0, 0.02, z);
  for (let x = -11; x <= 11; x += 3) addBox(0.045, 0.015, 50, 0xe6c9b3, x, 0.02, -13);
  for (let z = 8; z > -34; z -= 8) for (let x = -9; x <= 9; x += 6) { addBox(3.9, 0.08, 1.2, 0xfffdf5, x, 8.75, z, true); addGlow(0xffe9c0, x, 8.1, z, 2.2, 10); }
  addSign('MARKET / PAYMENT JOURNEY', 0, 7.2, -37, 9); addSign('CHECKOUT', -5.5, 6.2, 3.6, 4.3);
  // No abstract decorative pillars: every visible fixture in the aisle should
  // read as a real supermarket object.
  for (let x = -14; x <= -6; x += 4) { const window = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 6), new THREE.MeshBasicMaterial({ color: 0xc4e4dd, transparent: true, opacity: 0.45 })); window.position.set(x, 4, -1.2); window.rotation.y = Math.PI; scene.add(window); }
}
function buildLighting() {
  const sun = new THREE.DirectionalLight(0xffdbb1, 3.1); sun.position.set(-7, 12, 7); sun.castShadow = true; sun.shadow.mapSize.set(512, 512); sun.shadow.bias = -0.0003; scene.add(sun);
  scene.add(new THREE.HemisphereLight(0xffd2c0, 0x527449, 2.4));
  addGlow(0xff8d70, -7, 5, 5, 1.5, 12); addGlow(0xffcf66, 6, 5, -18, 1.3, 10);
}
function buildShelves() {
  // The generic procedural shelving has been replaced with supplied GLB
  // gondolas below. Keeping this function empty prevents duplicate, blocky
  // shelves from appearing between the camera and the subject.
  return;
  for (const side of [-1, 1]) for (let z = -8; z > -31; z -= 8) {
    // Keep the ATM sightline clear: this is the right-hand shelf that was
    // sitting directly between the ATM camera and the machine.
    if (side === 1 && z === -16) continue;
    // Replaced by the supplied detailed Stylized Grocery Gondola model.
    if (side === -1 && z === -8) continue;
    // An open grocery gondola: individual uprights and shelves read as a real
    // fixture from every angle, instead of a solid green placeholder block.
    const shelfColor = side < 0 ? colors.green : 0x71966d;
    const shelfX = side * 8;
    for (const dx of [-1.5, 1.5]) for (const dz of [-1.62, 1.62]) addBox(.16, 4.9, .16, shelfColor, shelfX + dx, 2.45, z + dz, true);
    addBox(3.35, .23, colors.yellow, shelfX, 4.78, z, true);
    addBox(3.35, .18, shelfColor, shelfX, .22, z, true);
    for (let level = 0; level < 3; level++) {
      const shelfY = 1.28 + level * 1.27;
      addBox(3.08, 0.13, 3.38, 0xfffbef, shelfX, shelfY, z);
      addBox(3.12, .18, shelfColor, shelfX, shelfY - .17, z + 1.55, true);
      for (let item = 0; item < 5; item++) {
        const itemColor = [colors.tomato, colors.yellow, colors.blue, colors.peach, colors.berry][(item + level) % 5];
        const product = addBox(0.38, 0.52 + (item % 2) * 0.12, 0.48, itemColor, shelfX - 1.1 + item * 0.55, shelfY + .35, z - 1.08, true);
        product.rotation.y = (item - 2) * 0.08;
        addCylinder(.1, .05, 0xfff6df, shelfX - 1.1 + item * .55, shelfY + .67 + (item % 2) * .06, z - 1.08);
      }
    }
    if (z === -8) {
      addBox(3.05, .65, 1.15, 0xc58b58, shelfX, .53, z - 1.08, true);
      for (let i = 0; i < 6; i++) addSphere(.34, [colors.tomato, colors.yellow, colors.green][i % 3], shelfX - 1.1 + i * .45, .95, z - 1.2, [1, .8, 1]);
    }
  }
}
function buildHeroGondola() {
  // Supplied, fully-modelled grocery gondola. It replaces a primitive shelf at
  // the aisle entrance, where it is immediately readable without blocking ATM.
  const gondola = new THREE.Group(); gondola.position.set(-7.9, 0, -8); gondola.rotation.y = .16; scene.add(gondola);
  const fallback = addBox(3.1, 4.5, 1.8, colors.green, -7.9, 2.25, -8, true);
  fallback.visible = true;
  loader.load('./assets/models/stylized-grocery-gondola.glb', ({ scene: model }) => {
    scene.remove(fallback);
    const initial = new THREE.Box3().setFromObject(model); const size = initial.getSize(new THREE.Vector3());
    model.scale.setScalar(4.9 / Math.max(size.y, .01));
    const fitted = new THREE.Box3().setFromObject(model); model.position.y = -fitted.min.y;
    model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    gondola.add(model);
  }, undefined, error => console.warn('Grocery gondola model could not load; keeping fallback.', error));
}
function addGondola(x, z, rotation = 0, height = 4.9) {
  const gondola = new THREE.Group(); gondola.position.set(x, 0, z); gondola.rotation.y = rotation; scene.add(gondola);
  loader.load('./assets/models/stylized-grocery-gondola.glb', ({ scene: model }) => {
    const initial = new THREE.Box3().setFromObject(model); const size = initial.getSize(new THREE.Vector3());
    model.scale.setScalar(height / Math.max(size.y, .01));
    const fitted = new THREE.Box3().setFromObject(model); model.position.y = -fitted.min.y;
    model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    gondola.add(model);
  }, undefined, error => console.warn('Grocery gondola model could not load.', error));
}
function buildGondolaAisles() {
  // Keep gondolas in the shopping journey only. The rear is intentionally open
  // so the final desk scene reads as an uncluttered back-office destination.
  addGondola(-7.9, -17.5, .12, 4.65);
  addGondola(-7.9, -23, -.12, 4.65);
}
function buildCheckout() {
  // Supplied checkout counter replaces all handmade cashier-counter blocks.
  const counter = new THREE.Group(); counter.position.set(-5.5, 0, 2); counter.rotation.y = .08; scene.add(counter);
  loader.load('./assets/models/stylized-retail-checkout-counter.glb', ({ scene: model }) => {
    const initial = new THREE.Box3().setFromObject(model); const size = initial.getSize(new THREE.Vector3());
    model.scale.setScalar(2.7 / Math.max(size.y, .01));
    const fitted = new THREE.Box3().setFromObject(model); model.position.y = -fitted.min.y;
    model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    counter.add(model);
  }, undefined, error => console.warn('Checkout counter model could not load.', error));

  // The counter model has its own payment area. No separate terminal is added,
  // avoiding a floating or oversized duplicate device.
  return null;
}
function buildATM() {
  const atm = new THREE.Group(); atm.position.set(7.2, 0, -20); scene.add(atm);
  const fallback = new THREE.Mesh(new THREE.BoxGeometry(3.1, 6.5, 1.7), material(colors.mint)); fallback.position.y = 3.25; atm.add(fallback);
  // The supplied model replaces the temporary block after loading.
  loader.load('./assets/models/sage-atm-machine.glb', ({ scene: model }) => {
    atm.remove(fallback);
    const initial = new THREE.Box3().setFromObject(model); const size = initial.getSize(new THREE.Vector3());
    model.scale.setScalar(6 / Math.max(size.y, 0.01));
    const fitted = new THREE.Box3().setFromObject(model); model.position.y = -fitted.min.y; model.rotation.y = Math.PI / 2;
    model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    atm.add(model);
  }, undefined, error => console.warn('ATM model could not load; keeping fallback.', error));
  // Recognisable ATM corner details: wall alcove, queue markers and a plant.
  addBox(4.8, 7.8, .35, 0xffe9d4, 8.8, 3.9, -22.15, true); addBox(4.25, .26, colors.green, 8.8, .35, -21.93, true);
  addCylinder(.45, .18, colors.coral, 9.4, .5, -18.8); addCylinder(.45, .18, colors.yellow, 9.4, .5, -20.1);
  addCylinder(.5, .55, 0xd9c4a6, 10.6, .28, -22.4); addSphere(.42, colors.green, 10.6, .9, -22.4, [.7, 1.55, .7]); addSphere(.33, colors.mint, 10.3, 1.08, -22.4, [.8, 1.5, .8]);
}
function buildSupermarketDetails() {
  // A familiar basket rack at the entrance: nested baskets, handles and a price board.
  for (let i = 0; i < 4; i++) {
    const basket = addBox(1.05, .42, .68, colors.tomato, 10.8, .42 + i * .19, 7.4, true);
    addBox(.72, .06, .06, 0xfff0dc, 10.8, .74 + i * .19, 7.4, true); basket.rotation.y = -.06;
  }
  addBox(.18, 1.65, .18, 0x6b7d69, 9.85, .83, 7.4, true); addShelfLabel('BASKETS', 9.85, 1.75, 7.15, 1.15);

  // Supplied refrigerator model replaces the hand-built cold-drinks block.
  // Cold-drinks fixture sits beside the ATM and faces the same way, so this
  // corner reads as one deliberate self-service zone from the ATM camera.
  // Put the fridge beside—not behind—the ATM. The shared x coordinate keeps
  // both fronts facing the browser, while the z offset creates a clear aisle gap.
  const fridge = new THREE.Group(); fridge.position.set(7.2, 0, -14.2); fridge.rotation.y = Math.PI / 2; scene.add(fridge);
  loader.load('./assets/models/stylized-three-door-refrigerator.glb', ({ scene: model }) => {
    const initial = new THREE.Box3().setFromObject(model); const size = initial.getSize(new THREE.Vector3());
    model.scale.setScalar(5.7 / Math.max(size.y, .01));
    const fitted = new THREE.Box3().setFromObject(model); model.position.y = -fitted.min.y;
    model.traverse(node => { if (node.isMesh) { node.castShadow = true; node.receiveShadow = true; } });
    fridge.add(model);
  }, undefined, error => console.warn('Refrigerator model could not load.', error));
  addShelfLabel('COLD DRINKS', 7.2, 6.05, -13.75, 1.85);

  // Grocery queue: posts, rope, lane sign and impulse-purchase rack.
  for (const [x, z] of [[-1.9, 3.4], [-1.9, .1], [1.3, .1]]) { addCylinder(.11, 1.15, 0xb89a65, x, .57, z); addSphere(.16, 0xffd889, x, 1.17, z); }
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(.035, .035, 3.25, 10), material(colors.coral)); rope.position.set(-.3, .95, .1); rope.rotation.z = Math.PI / 2; scene.add(rope);
  addBox(1.5, .72, .13, colors.tomato, -1.9, 2.05, 3.4, true); addShelfLabel('LANE 01', -1.9, 2.05, 3.32, 1.16);
  addBox(.8, 1.7, .48, colors.yellow, -2.1, .85, 1.65, true);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 3; x++) addBox(.16, .22, .12, [colors.berry, colors.blue, colors.tomato][x], -2.37 + x * .25, .35 + y * .34, 1.37, true);

  // Produce end cap with tilted wooden crates—recognisable as fruit, not a block.
  const produceX = -8.1; const produceZ = -3.3;
  for (let tier = 0; tier < 3; tier++) {
    const crate = addBox(3.0 - tier * .22, .68, 1.2, 0xc98c51, produceX, .45 + tier * .68, produceZ - tier * .18, true); crate.rotation.x = -.11;
    for (let fruit = 0; fruit < 7 - tier; fruit++) addSphere(.22, [colors.tomato, colors.yellow, 0x79a14c][(fruit + tier) % 3], produceX - 1.03 + fruit * .34, .82 + tier * .68, produceZ - .56 - tier * .18, [1, .86, 1]);
  }
  addShelfLabel('FRESH TODAY', produceX, 3.05, produceZ - .72, 1.6);
}
function buildDesk() {
  addBox(6, 2.3, 3.2, 0xfff6e7, 5.5, 1.15, -31, true); addBox(1.4, 0.75, 1.15, 0xe9dfc9, 5.8, 2.7, -31); const receipt = addBox(0.75, 1.75, 0.05, 0xfffdfa, 5.8, 3.6, -31.3); receipt.rotation.x = -0.38; addBox(2.1, 1.3, 0.17, colors.dark, 3.9, 3.5, -30.8); addCylinder(0.55, 0.16, 0xa4c49d, 7.6, 2.55, -31);
  addSphere(.36, colors.green, 7.6, 3.2, -31, [1, 1.45, 1]); addSphere(.28, colors.mint, 7.25, 3.06, -31, [1, 1.6, 1]);
}

buildArchitecture(); buildLighting(); buildShelves(); buildHeroGondola(); buildGondolaAisles(); buildCheckout(); buildATM(); buildSupermarketDetails(); buildDesk();

const stops = [
  { position: new THREE.Vector3(0, 4.6, 13), lookAt: new THREE.Vector3(-2, 3, 0) },
  { position: new THREE.Vector3(-7.4, 3.8, 7.1), lookAt: new THREE.Vector3(-5.5, 2.05, 2) },
  // Come from the browser's left side and look directly into the ATM front.
  { position: new THREE.Vector3(0.8, 4.2, -20), lookAt: new THREE.Vector3(7.2, 3.45, -20) },
  { position: new THREE.Vector3(5.3, 3.9, -26), lookAt: new THREE.Vector3(5.4, 3, -31) },
];
const chapters = [...document.querySelectorAll('.chapter')]; const dots = [...document.querySelectorAll('.progress i')];
let activeStop = 0; let visibleStop = 0; let travelDirection = 1; let travelling = false; let travelDistance = 1; const travelStart = new THREE.Vector3(); const cameraPosition = stops[0].position.clone(); const cameraTarget = stops[0].lookAt.clone(); const desiredTarget = stops[0].lookAt.clone();
function showDescription(index, direction = 1) {
  const outgoing = chapters[visibleStop];
  chapters.forEach((chapter, chapterIndex) => {
    if (chapterIndex !== index && chapter !== outgoing) chapter.classList.remove('active', 'leaving-up', 'leaving-down', 'entering-from-bottom', 'entering-from-top');
  });
  const incoming = chapters[index];
  if (outgoing && outgoing !== incoming) outgoing.classList.add(direction > 0 ? 'leaving-up' : 'leaving-down');
  incoming.classList.add('active', direction > 0 ? 'entering-from-bottom' : 'entering-from-top');
  // Commit the off-screen start position before removing it, so the browser
  // always animates the description upward instead of painting it in place.
  void incoming.querySelector('.copy')?.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => incoming.classList.remove('entering-from-bottom', 'entering-from-top')));
  if (outgoing && outgoing !== incoming) setTimeout(() => outgoing.classList.remove('active', 'leaving-up', 'leaving-down'), 640);
  visibleStop = index;
}
function goToStop(index) { const nextStop = (index + stops.length) % stops.length; if (nextStop === activeStop || travelling) return; travelDirection = index > activeStop || (activeStop === stops.length - 1 && nextStop === 0) ? 1 : -1; activeStop = nextStop; travelling = true; travelStart.copy(cameraPosition); travelDistance = Math.max(0.01, travelStart.distanceTo(stops[activeStop].position)); desiredTarget.copy(stops[activeStop].lookAt); dots.forEach((dot, dotIndex) => dot.classList.toggle('active', dotIndex === activeStop)); document.querySelector('.scroll-note').style.opacity = activeStop ? 0 : 1; showDescription(activeStop, travelDirection); }
let scrollLocked = false;
addEventListener('wheel', event => { if (scrollLocked || Math.abs(event.deltaY) < 8) return; event.preventDefault(); goToStop(activeStop + (event.deltaY > 0 ? 1 : -1)); scrollLocked = true; setTimeout(() => { scrollLocked = false; }, 560); }, { passive: false });
let touchStartY = 0; addEventListener('touchstart', event => { touchStartY = event.touches[0].clientY; }, { passive: true }); addEventListener('touchend', event => { const delta = touchStartY - event.changedTouches[0].clientY; if (Math.abs(delta) > 40) goToStop(activeStop + (delta > 0 ? 1 : -1)); }, { passive: true });
function resize() { renderer.setSize(innerWidth, innerHeight, false); camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize(); showDescription(0);
function render() { requestAnimationFrame(render); cameraPosition.lerp(stops[activeStop].position, 0.12); cameraTarget.lerp(desiredTarget, 0.12); const remaining = cameraPosition.distanceTo(stops[activeStop].position); if (remaining < 0.08 && cameraTarget.distanceTo(desiredTarget) < 0.08) travelling = false; camera.position.copy(cameraPosition); camera.lookAt(cameraTarget); renderer.render(scene, camera); }
render();

const modal = document.querySelector('#modal');
function closeModal() { modal.hidden = true; document.body.style.overflow = ''; }
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => { const project = projects[button.dataset.project]; document.querySelector('#project-label').textContent = project.label; document.querySelector('#project-title').textContent = project.title; document.querySelector('#project-copy').textContent = project.copy; document.querySelector('#tags').replaceChildren(...project.tags.map(tag => { const element = document.createElement('span'); element.textContent = tag; return element; })); modal.hidden = false; document.body.style.overflow = 'hidden'; document.querySelector('.close').focus(); }));
document.querySelector('.close').onclick = closeModal; document.querySelector('.backdrop').onclick = closeModal; document.addEventListener('keydown', event => { if (event.key === 'Escape') closeModal(); });
