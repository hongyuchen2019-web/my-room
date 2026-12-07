/* My Room. Units are arbitrary. x is right, y is down, +z faces the viewer.
   Room coordinates have y=0 at the tile surface. */

const stage = document.querySelector('#stage');
const statusLine = document.querySelector('#status');
const lampButton = document.querySelector('#lamp');

const palette = {
  wall: '#a5746c', cut: '#80584f', grout: '#dedbca',
  tiles: ['#849077', '#89947d', '#808c74', '#87927a', '#8c967e'],
  cream: '#eee5d2', paper: '#f8efdd', wood: '#815945',
  red: '#a9655e', rose: '#d5a69f', blush: '#e2b6af', seam: '#9d625d',
  khaki: '#ad9978', sage: '#778466', leaf: '#849171',
  gold: '#e8cc81', pane: '#e7eddf', sky: '#dfebe6'
};

const layout = {
  rack: [-435, 0, -107], coat: [-282, 0, -108],
  lamp: [-139, 0, -109], sofa: [50, 0, -99],
  coffee: [56, 0, 51], floorPlant: [200, 0, 102],
  sideTable: [247, 0, -108], chair: [369, 0, -92],
  character: [-199, 0, 120]
};

// Furniture footprints are measured from each object's position in layout.
const furnitureFootprints = {
  rack: [70, 28], coat: [31, 33], lamp: [28, 28], sofa: [120, 45],
  coffee: [64, 64], floorPlant: [21, 21], sideTable: [46, 46], chair: [40, 37]
};
const walkDirections = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
const walkKeys = new Set();
const player = { x: layout.character[0], z: layout.character[2], yaw: .16, cycle: 0, moving: false };
let walkFrame = 0;
let lastWalkAt = 0;

const home = { yaw: .34, pitch: .40, zoom: 1 };
const view = { ...home };
const pointers = new Map();
let lampOn = false;
let inspectingCharacter = false;
const characterButton = document.querySelector('#character-view');
let portrait;
let drawing;

function preload() {
  portrait = loadImage('data:image/png;base64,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');
}

function setup() {
  pixelDensity(Math.min(window.devicePixelRatio || 1, 1.5));
  drawing = createCanvas(stage.clientWidth, stage.clientHeight, WEBGL);
  drawing.parent(stage);
  const surface = drawing.elt;
  surface.tabIndex = 0;
  surface.setAttribute('aria-label', 'Editable 3D dollhouse living room');
  surface.setAttribute('aria-describedby', 'controls');
  surface.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    surface.setPointerCapture(event.pointerId);
    surface.focus({ preventScroll: true });
  });
  surface.addEventListener('pointermove', movePointer);
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    surface.addEventListener(event, ({ pointerId }) => pointers.delete(pointerId));
  }
  surface.addEventListener('wheel', event => {
    event.preventDefault();
    zoomBy(Math.exp(-event.deltaY * (event.deltaMode === 1 ? .025 : .001)));
  }, { passive: false });
  window.addEventListener('keydown', event => {
    if (!inspectingCharacter && !event.shiftKey && walkDirections.has(event.key)) {
      event.preventDefault();
      if (event.repeat) return;
      walkKeys.add(event.key);
      if (!walkFrame) {
        lastWalkAt = performance.now();
        walkPlayer(lastWalkAt);
      }
    } else if (event.target === surface) {
      handleViewKey(event);
    }
  });
  window.addEventListener('keyup', event => {
    if (walkKeys.delete(event.key) && !walkKeys.size) stopWalking();
  });
  window.addEventListener('blur', stopWalking);
  document.querySelector('#front').onclick = () => setView({ yaw: 0, pitch: .07, zoom: 1 });
  document.querySelector('#reset').onclick = resetRoom;
  characterButton.onclick = () => {
    if (inspectingCharacter) {
      resetRoom();
    } else {
      stopWalking();
      inspectingCharacter = true;
      characterButton.setAttribute('aria-pressed', 'true');
      setView({ yaw: .22, pitch: .04, zoom: 1 });
    }
  };
  lampButton.onclick = () => {
    lampOn = !lampOn;
    lampButton.setAttribute('aria-pressed', String(lampOn));
    redraw();
  };
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = stage;
    if (w && h && (w !== width || h !== height)) resizeCanvas(w, h);
  }).observe(stage);
  noLoop();
  statusLine.remove();
}

function canWalkTo(x, z) {
  const radius = 23;
  if (x < -510 + radius || x > 510 - radius || z < -208 + radius || z > 220 - radius) {
    return false;
  }
  return Object.entries(furnitureFootprints).every(([name, [halfWidth, halfDepth]]) => {
    const [centerX, , centerZ] = layout[name];
    const gapX = Math.max(0, Math.abs(x - centerX) - halfWidth);
    const gapZ = Math.max(0, Math.abs(z - centerZ) - halfDepth);
    return gapX * gapX + gapZ * gapZ >= radius * radius;
  });
}

function walkPlayer(now) {
  const seconds = Math.min(.05, Math.max(.012, (now - lastWalkAt) / 1000));
  lastWalkAt = now;
  const sideways = Number(walkKeys.has('ArrowRight')) - Number(walkKeys.has('ArrowLeft'));
  const forward = Number(walkKeys.has('ArrowDown')) - Number(walkKeys.has('ArrowUp'));
  const length = Math.hypot(sideways, forward);
  const oldX = player.x;
  const oldZ = player.z;

  if (length) {
    // Reproject input along screen right and toward the camera on the floor.
    const dx = (sideways * Math.cos(view.yaw) + forward * Math.sin(view.yaw)) / length;
    const dz = (forward * Math.cos(view.yaw) - sideways * Math.sin(view.yaw)) / length;
    const step = 145 * seconds;
    if (canWalkTo(player.x + dx * step, player.z)) player.x += dx * step;
    if (canWalkTo(player.x, player.z + dz * step)) player.z += dz * step;
    player.yaw = Math.atan2(dx, dz);
  }

  const distance = Math.hypot(player.x - oldX, player.z - oldZ);
  player.moving = distance > .001;
  player.cycle += distance * .105;
  redraw();
  walkFrame = requestAnimationFrame(walkPlayer);
}

function stopWalking() {
  walkKeys.clear();
  if (walkFrame) cancelAnimationFrame(walkFrame);
  walkFrame = 0;
  player.moving = false;
  redraw();
}

function resetRoom() {
  inspectingCharacter = false;
  characterButton.setAttribute('aria-pressed', 'false');
  setView(home);
}

function setView(pose) {
  Object.assign(view, pose);
  redraw();
}

function zoomBy(factor) {
  view.zoom = constrain(view.zoom * factor, .65, 3.5);
  redraw();
}

function rotateView(dx, dy) {
  view.yaw -= dx;
  view.pitch = constrain(view.pitch + dy, -.08, 1.46);
  redraw();
}

function movePointer(event) {
  const old = pointers.get(event.pointerId);
  if (!old) return;
  const next = [event.clientX, event.clientY];
  const other = [...pointers.entries()].find(([id]) => id !== event.pointerId)?.[1];
  pointers.set(event.pointerId, next);
  if (other) {
    const distance = ([x, y]) => Math.hypot(x - other[0], y - other[1]);
    zoomBy(Math.max(8, distance(next)) / Math.max(8, distance(old)));
  } else {
    rotateView((next[0] - old[0]) * .007, (next[1] - old[1]) * .007);
  }
}

function handleViewKey(event) {
  const actions = {
    ArrowLeft: () => rotateView(-.13, 0), ArrowRight: () => rotateView(.13, 0),
    ArrowUp: () => rotateView(0, .10), ArrowDown: () => rotateView(0, -.10),
    '+': () => zoomBy(1.12), '=': () => zoomBy(1.12), '-': () => zoomBy(1 / 1.12),
    Home: resetRoom
  };
  const action = actions[event.key];
  if (action) {
    event.preventDefault();
    action();
  }
}

function draw() {
  background('#e7d8c8');
  const aspect = width / height;
  const frame = (inspectingCharacter ? Math.max(136, 53 / aspect) : Math.max(410, 590 / aspect)) / view.zoom;
  ortho(-frame * aspect, frame * aspect, -frame, frame, 1, 7000);
  const distance = 2400;
  const targetY = inspectingCharacter ? -114 : -163;
  const targetZ = inspectingCharacter ? 0 : -27;
  const radius = distance * cos(view.pitch);
  camera(radius * sin(view.yaw), targetY - distance * sin(view.pitch),
    targetZ + radius * cos(view.yaw), 0, targetY, targetZ, 0, 1, 0);

  noStroke();
  ambientLight(153, 142, 135);
  directionalLight(150, 141, 131, -.43, .79, -.54);
  directionalLight(42, 47, 43, .65, -.12, .62);
  if (inspectingCharacter) {
    disk(0, 1.5, 0, 48, 3, '#b7a18e', 48);
    character();
    return;
  }

  if (lampOn) pointLight(255, 169, 85, layout.lamp[0], -226, layout.lamp[2] + 8);

  room();
  wallDetails();
  place(layout.rack, standingRack);
  place(layout.coat, coatRack);
  place(layout.lamp, floorLamp);
  place(layout.sofa, sofa);
  place(layout.coffee, coffeeTable);
  place(layout.floorPlant, floorPlant);
  place(layout.sideTable, sideTable);
  place(layout.chair, chair);
  const stride = player.moving ? .19 * sin(player.cycle) : 0;
  place([player.x, 0, player.z], () => character(stride), player.yaw);
}

function place([x, y, z], part, rotation = 0) {
  push();
  translate(x, y, z);
  rotateY(rotation);
  part();
  pop();
}

function solid(color) {
  fill(color);
  ambientMaterial(color);
}

function block(x, y, z, w, h, d, color) {
  place([x, y, z], () => { solid(color); box(w, h, d); });
}

function ball(x, y, z, w, h, d, color) {
  place([x, y, z], () => { solid(color); ellipsoid(w, h, d, 14, 9); });
}

function disk(x, y, z, radius, depth, color, detail = 32) {
  place([x, y, z], () => { solid(color); cylinder(radius, depth, detail, 1); });
}

function rod(a, b, radius, color) {
  const direction = createVector(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  const length = direction.mag();
  const axis = createVector(direction.z, 0, -direction.x);
  place(a.map((value, index) => (value + b[index]) / 2), () => {
    if (axis.magSq() > .00001) rotate(acos(constrain(direction.y / length, -1, 1)), axis.normalize());
    solid(color);
    cylinder(radius, length, 8, 1);
  });
}

// Revolve a list of [height, radius] points around a vertical axis.
function turned(profile, color, segments = 24) {
  solid(color);
  for (let ring = 1; ring < profile.length; ring++) {
    const [y0, r0] = profile[ring - 1];
    const [y1, r1] = profile[ring];
    const slope = (r0 - r1) / (y1 - y0);
    beginShape(TRIANGLE_STRIP);
    for (let i = 0; i <= segments; i++) {
      const a = TWO_PI * i / segments;
      const nx = cos(a);
      const nz = sin(a);
      normal(nx, slope, nz);
      vertex(nx * r0, y0, nz * r0);
      vertex(nx * r1, y1, nz * r1);
    }
    endShape();
  }
}

function room() {
  block(0, 13, 0, 1032, 22, 455, palette.cut);
  block(0, 2.5, 0, 1020, 4, 442, palette.grout);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 12; col++) {
      const tint = palette.tiles[(3 * col + row * 7 + col * row) % palette.tiles.length];
      block(-467.5 + col * 85, -.5, -176 + row * 88, 83.3, 1, 86.3, tint);
    }
  }
  // Four wall pieces leave a real opening behind the window frame.
  block(-156, -214, -215, 708, 428, 13, palette.wall);
  block(463, -214, -215, 94, 428, 13, palette.wall);
  block(307, -63, -215, 218, 126, 13, palette.wall);
  block(307, -383, -215, 218, 90, 13, palette.wall);
  block(0, -9, -202, 1020, 18, 11, palette.cream);
  block(-503, -214, -162, 14, 428, 100, palette.wall);
  block(-494, -9, -158, 8, 18, 91, palette.cream);

  place([307, -232, -224], () => {
    emissiveMaterial(palette.sky);
    box(220, 213, 1);
  });
  for (const x of [198, 307, 416]) block(x, -232, -200, 11, 215, 17, palette.khaki);
  for (const y of [-339, -232, -125]) block(307, y, -200, 230, 11, 17, palette.khaki);
  block(310, -114, -180, 253, 12, 60, palette.cream);
  ball(56, -2, 53, 176, 2.8, 102, palette.seam);
  ball(56, -3, 53, 173, 2.4, 99, palette.rose);
}

function wallDetails() {
  for (const [x, y, w, color] of [
    [-397, -198, 153, palette.red], [-248, -275, 155, palette.wood],
    [-86, -229, 153, palette.red]
  ]) block(x, y, -187, w, 8, 44, color);

  place([-437, -202, -180], () => vase(.72, palette.cream));
  place([-407, -202, -183], () => vase(.56, palette.khaki));
  place([-281, -279, -172], () => trailingPlant(.66, palette.leaf, palette.cream, 0));
  place([-205, -279, -172], () => trailingPlant(.94, palette.sage, palette.paper, 73));
  place([395, -120, -162], () => trailingPlant(.84, palette.rose, palette.gold, 70));

  place([20, -317, -199], wallClock);
  place([119, -222, -198], portraitFrame);
}

function wallClock() {
  place([0, 0, 0], () => {
    rotateX(HALF_PI);
    disk(0, 0, 0, 41, 9, palette.wood);
    disk(0, 5, 0, 37, 2, palette.cream);
  });
  for (let i = 0; i < 12; i++) {
    const a = i * TWO_PI / 12;
    rod([sin(a) * 31, cos(a) * 31, 7], [sin(a) * 34, cos(a) * 34, 7], .85, palette.wood);
  }
  rod([0, 0, 7], [-19, -13, 7], 1.15, palette.wood);
  rod([0, 0, 7], [25, -15, 7], .85, palette.wood);
  ball(0, 0, 8, 2.3, 2.3, 1.1, palette.wood);
}

function portraitFrame() {
  block(0, 0, 0, 91, 110, 9, palette.sage);
  place([0, 0, 5], () => {
    texture(portrait);
    plane(79, 96);
  });
}

function standingRack() {
  for (const x of [-67, 67]) {
    for (const z of [-23, 23]) block(x, -70, z, 6, 140, 6, palette.wood);
  }
  for (const y of [-18, -52, -87, -122]) {
    block(0, y, 0, 135, 5, 50, palette.red);
    block(0, y + 2, 25, 139, 4, 4, palette.khaki);
  }
}

function coatRack() {
  disk(0, -99, 0, 3.7, 183, palette.cream, 12);
  for (const angle of [0, TWO_PI / 3, TWO_PI * 2 / 3]) {
    rod([0, -26, 0], [sin(angle) * 32, -3, cos(angle) * 32], 2.8, palette.cream);
  }
  for (const [x, y, z] of [[18,-151,4], [-16,-172,4], [16,-94,7], [-16,-114,5]]) {
    rod([0,y,0], [x,y-15,z], 2.2, palette.cream);
  }
  place([-13, -121, 7], () => {
    rotateZ(.10);
    block(0, 13, 0, 21, 110, 13, palette.gold);
    rod([-8, -36, 1], [-17, 9, 4], 5, palette.gold);
    rod([8, -34, 1], [14, 7, 5], 4.5, palette.gold);
    block(-3, 25, 7, 2, 78, 1, palette.khaki);
  });
  place([15, -163, 9], () => {
    rotateZ(-.36);
    rotateX(1.08);
    disk(0, 0, 0, 17, 2, palette.sage);
    ball(0, -6, 0, 11, 10, 11, palette.leaf);
  });
}

function floorLamp() {
  disk(0, -3, 0, 28, 6, palette.red);
  disk(0, -112, 0, 2.3, 217, palette.wood, 12);
  place([0, -223, 0], () => {
    turned([[-53, 15], [0, 33]], lampOn ? '#f3c78d' : palette.blush);
    disk(0, -52, 0, 15, 2, palette.seam);
    disk(0, 0, 0, 33, 2.4, palette.seam);
    place([0, 1.4, 0], () => {
      if (lampOn) emissiveMaterial('#ffe3a1');
      else solid(palette.cream);
      cylinder(30, 1, 32, 1);
    });
  });
  rod([18, -223, 3], [18, -194, 3], 1, palette.wood);
  block(18, -193, 3, 4.5, 7, 4, palette.seam);
}

function sofa() {
  for (const x of [-109, 109]) {
    for (const z of [-31, 34]) disk(x, -10, z, 5, 20, palette.wood, 10);
  }
  block(0, -29, 0, 236, 30, 86, palette.rose);
  block(0, -75, -37, 234, 86, 17, palette.seam);
  for (const x of [-114, 114]) {
    block(x, -53, 0, 12, 57, 86, palette.rose);
    ball(x, -79, 0, 6.6, 7, 43, palette.blush);
  }
  for (const x of [-54, 54]) {
    place([x, -50, 6], () => upholsteredCushion(53, 10, 36));
    place([x, -88, -26], () => {
      rotateX(-.15);
      upholsteredCushion(53, 27, 13);
    });
  }
}

// A superellipsoid gives each cushion broad faces with rounded corners.
function upholsteredCushion(rx, ry, rz) {
  solid(palette.blush);
  const signedPower = (value, exponent) => Math.sign(value) * Math.abs(value) ** exponent;
  const latitudeSteps = 16;
  const longitudeSteps = 28;
  const exponent = .38;
  for (let ring = 0; ring < latitudeSteps; ring++) {
    beginShape(TRIANGLE_STRIP);
    for (let i = 0; i <= longitudeSteps; i++) {
      const longitude = TWO_PI * i / longitudeSteps;
      for (const row of [ring, ring + 1]) {
        const latitude = PI * row / latitudeSteps - HALF_PI;
        const vertical = sin(latitude);
        const radial = cos(latitude);
        const x = radial * cos(longitude);
        const z = radial * sin(longitude);
        const normalVector = createVector(
          signedPower(x, 2 - exponent) / rx,
          signedPower(vertical, 2 - exponent) / ry,
          signedPower(z, 2 - exponent) / rz
        ).normalize();
        normal(normalVector);
        vertex(rx * signedPower(x, exponent), ry * signedPower(vertical, exponent),
          rz * signedPower(z, exponent));
      }
    }
    endShape();
  }
}

function coffeeTable() {
  disk(0, -65, 0, 64, 7, palette.seam);
  disk(0, -69, 0, 63, 3, palette.rose);
  for (const angle of [0, TWO_PI / 3, TWO_PI * 2 / 3]) {
    const tip = [sin(angle) * 47, -7, cos(angle) * 47];
    rod([sin(angle) * 29, -63, cos(angle) * 29], tip, 3.7, palette.wood);
    rod(tip, [0, -7, 0], 2.6, palette.red);
  }
  for (const [x, z, h, r] of [[-10, -6, 19, 10], [12, 5, 14, 8]]) {
    disk(x, -71 - h / 2, z, r, h, palette.cream);
    disk(x, -72 - h, z, r - 1, 1, palette.paper);
    rod([x, -72 - h, z], [x, -76 - h, z], .75, palette.wood);
  }
}

function sideTable() {
  disk(0, -4, 0, 33, 8, palette.red);
  place([0, 0, 0], () => turned([[-122, 9], [-92, 8], [-63, 5], [-49, 7], [-10, 9], [-5, 10]], palette.red));
  ball(0, -66, 0, 10, 11, 10, palette.rose);
  disk(0, -123, 0, 46, 6, palette.seam);
  disk(0, -127, 0, 45, 3, palette.red);
  place([0, -129, 0], () => {
    vase(.82, palette.cream);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const x = cos(a) * (9 + i * 1.55);
      const z = sin(a) * (8 + i * .88);
      const y = -63 - (i % 5) * 7;
      rod([0, -39, 0], [x, y, z], .95, palette.sage);
      for (let j = 0; j < 5; j++) {
        const angle = j * TWO_PI / 5;
        ball(x + 4 * cos(angle), y + 4 * sin(angle), z, 4, 3, 2.4, palette.blush);
      }
      ball(x, y, z + 2, 2.5, 2.5, 1.5, palette.red);
    }
  });
}

function chair() {
  for (const x of [-32, 32]) {
    rod([x * 1.10, -1, 26], [x, -67, 23], 2.6, palette.wood);
    rod([x * 1.10, -1, -33], [x, -144, -29], 3, palette.wood);
  }
  block(0, -67, -2, 76, 7, 63, palette.red);
  block(0, -72, -1, 74, 8, 60, palette.cream);
  block(0, -107, -28, 59, 37, 5, palette.cream);
  rod([-32, -145, -29], [0, -140, -29], 3.4, palette.red);
  rod([0, -140, -29], [32, -145, -29], 3.4, palette.red);
  rod([-32, -89, -29], [32, -89, -29], 2.4, palette.wood);
}

function vase(size, color) {
  push();
  scale(size);
  turned([[-50, 10], [-45, 9], [-38, 10], [-32, 16], [-20, 20], [-8, 16], [0, 11]], color);
  disk(0, -49, 0, 11, 2, color);
  disk(0, -50.1, 0, 7, .8, palette.wood);
  pop();
}

function leafAt(x, y, z, angle, size, color) {
  place([x, y, z], () => {
    rotateZ(angle);
    rotateY(angle * .53);
    ball(0, 0, 0, size * .48, size, size * .16, color);
  });
}

function trailingPlant(size, foliage, planter, trailLength) {
  push();
  scale(size);
  turned([[-32, 22], [-23, 21], [-8, 16], [0, 8]], planter);
  disk(0, -32, 0, 21, 2, palette.wood);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4;
    const r = 14 + (i % 4) * 6;
    const x = cos(a) * r;
    const z = sin(a) * r;
    const y = -47 - (i % 3) * 9;
    rod([0, -32, 0], [x, y, z], 1.15, foliage);
    leafAt(x, y, z, a, 10 + i % 4, foliage);
  }
  if (trailLength > 0) {
    for (let vine = 0; vine < 3; vine++) {
      let previous = [(vine - 1) * 12, -48, 10];
      for (let i = 1; i < 9; i++) {
        const x = (vine - 1) * 12 + sin(i * .85 + vine) * 8;
        const y = -40 + i * trailLength / 8;
        const z = 16 + i * 2 + vine * 3;
        rod(previous, [x, y, z], 1, foliage);
        const side = i % 2 ? -1 : 1;
        leafAt(x + 5 * side, y, z, .7 * side, 8, foliage);
        previous = [x, y, z];
      }
    }
  }
  pop();
}

function floorPlant() {
  turned([[-32, 18], [-22, 20], [-10, 21], [-3, 17], [0, 13]], palette.cream);
  disk(0, -32, 0, 17, 1.5, palette.wood);
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    const end = [cos(a) * (18 + i * 2), -143 - (i % 3) * 13, sin(a) * (14 + i)];
    const base = [0, -31, 0];
    rod(base, end, 1.65, palette.wood);
    for (let j = 0; j < 5; j++) {
      const root = base.map((n, k) => lerp(n, end[k], .44 + j * .115));
      const side = j % 2 ? 1 : -1;
      const twig = [root[0] + side * (14 - j), root[1] - 16, root[2] + 3];
      rod(root, twig, .85, palette.rose);
      leafAt(...twig, .76 * side, 6, palette.blush);
      leafAt(...root, -.64 * side, 4.8, palette.rose);
    }
    leafAt(...end, a, 6.5, palette.blush);
  }
}

window.addEventListener('load', () => {
  if (!window.p5) statusLine.textContent = 'The p5.js library could not load. Reconnect and refresh.';
});
