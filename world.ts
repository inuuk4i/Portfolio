import * as THREE from "three";

type Point = { x: number; y: number };
const scale = 0.22;
const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

function position(point: Point) {
  return new THREE.Vector3((point.x - 50) * scale, 0, (point.y - 61) * scale);
}

function mesh(geometry: THREE.BufferGeometry, color: number, parent: THREE.Object3D,
  x: number, y: number, z: number) {
  const object = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, flatShading: true }));
  object.position.set(x, y, z);
  object.castShadow = true;
  object.receiveShadow = true;
  parent.add(object);
  return object;
}

function box(parent: THREE.Object3D, color: number, size: [number, number, number],
  x: number, y: number, z: number) {
  return mesh(new THREE.BoxGeometry(...size), color, parent, x, y, z);
}

function character(scene: THREE.Scene, color: number) {
  const model = new THREE.Group();
  scene.add(model);
  box(model, 0x303344, [0.25, 0.54, 0.29], -0.19, 0.27, 0);
  box(model, 0x303344, [0.25, 0.54, 0.29], 0.19, 0.27, 0);
  mesh(new THREE.CylinderGeometry(0.36, 0.31, 0.62, 6), color, model, 0, 0.83, 0);
  mesh(new THREE.IcosahedronGeometry(0.38, 1), 0xeac096, model, 0, 1.48, 0);
  mesh(new THREE.SphereGeometry(0.383, 8, 4, 0, Math.PI * 2, 0, 1.42),
    0x352936, model, 0, 1.55, 0);
  for (const x of [-0.115, 0.115]) {
    box(model, 0x302833, [0.045, 0.06, 0.03], x, 1.48, 0.355);
  }
  const arm = new THREE.Group();
  arm.position.set(-0.38, 1.06, 0);
  model.add(arm);
  box(arm, color, [0.19, 0.36, 0.2], 0, -0.17, 0);
  box(arm, 0xeac096, [0.15, 0.18, 0.17], 0, -0.39, 0);
  box(model, color, [0.19, 0.42, 0.2], 0.38, 0.85, 0);
  return { model, arm };
}

function tree(scene: THREE.Scene, x: number, z: number, size: number) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.scale.setScalar(size);
  scene.add(group);
  mesh(new THREE.CylinderGeometry(0.12, 0.19, 1.3, 5), 0x684735, group, 0, 0.65, 0);
  mesh(new THREE.ConeGeometry(0.92, 1.52, 6), 0x275e59, group, 0, 1.48, 0);
  mesh(new THREE.ConeGeometry(0.69, 1.32, 6), 0x36786a, group, 0, 2.17, 0);
}

function lantern(scene: THREE.Scene, x: number, z: number) {
  box(scene, 0x463932, [0.13, 1.55, 0.13], x, 0.77, z);
  const light = box(scene, 0xffdd95, [0.32, 0.39, 0.32], x, 1.63, z);
  light.material.emissive.setHex(0xe59039);
  light.material.emissiveIntensity = 0.8;
  box(scene, 0x463932, [0.44, 0.09, 0.44], x, 1.88, z);
}

export function createWorld(container: HTMLElement, host: Point, maker: Point,
  hostButton: HTMLElement, makerButton: HTMLElement) {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return;
  }

  const scene = new THREE.Scene();
  const overview = new THREE.OrthographicCamera();
  const eye = new THREE.PerspectiveCamera(58, 1, 0.08, 75);
  let camera: typeof overview | typeof eye = overview;
  const ray = new THREE.Raycaster();
  const projected = new THREE.Vector3();
  let yaw = 0.38;
  let pitch = -0.11;
  const eyeDirection = new THREE.Vector3();
  const eyeTarget = new THREE.Vector3();
  let waveStart = -Infinity;
  let waving = false;
  let poseFrame = 0;
  let previousPoseTime = 0;
  let reducedMotion = false;
  let greeterFacing = 0;
  let builderFacing = 0.4;

  scene.fog = new THREE.FogExp2(0x827681, 0.029);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.shadowMap.enabled = true;
  renderer.domElement.className = "world-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  container.prepend(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffe7ce, 0x8097bb, 2.2));
  const sun = new THREE.DirectionalLight(0xffc28b, 2.5);
  sun.position.set(-6, 13, -5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 0.1, far: 35 });
  sun.shadow.normalBias = 0.035;
  scene.add(sun);

  const island = mesh(new THREE.CylinderGeometry(12.3, 10.7, 1.7, 12), 0x365953, scene, 0, -0.86, 0);
  island.rotation.y = Math.PI / 12;
  const court = mesh(new THREE.CylinderGeometry(9.8, 9.8, 0.12, 12), 0xa38970, scene, 0, -0.06, 0);
  court.scale.z = 0.77;
  const courtyard = mesh(new THREE.RingGeometry(5.75, 5.84, 48), 0xd2b191, scene, 0, 0.012, 0);
  courtyard.rotation.x = -Math.PI / 2;
  courtyard.scale.y = 0.78;

  for (const [x, z, size] of [[-8, -4, 1.2], [-6, -7, 0.92], [5, -7.7, 1.3],
    [8, -5, 1], [9, 2, 0.78], [-9, 3, 0.85], [4, 8, 0.72]]) {
    tree(scene, x, z, size);
  }
  for (const [x, z] of [[-7, -5], [5, -5], [-6, 4], [6, 3]]) lantern(scene, x, z);
  for (let index = 0; index < 16; index++) {
    const theta = index * Math.PI / 8;
    mesh(new THREE.DodecahedronGeometry(0.25 + (index % 3) * 0.1),
      0x60716c, scene, Math.cos(theta) * 10.7, 0.1, Math.sin(theta) * 9.9);
  }

  for (let index = 0; index < 12; index++) {
    const x = -3.35 + Math.sin(index * 0.45) * 0.65;
    const z = 5.4 - index * 0.58;
    const tile = box(scene, index % 3 === 0 ? 0xc2a68b : 0xb29a83,
      [0.8, 0.06, 0.31], x, 0.025, z);
    tile.rotation.y = Math.sin(index) * 0.14;
  }

  const greeter = character(scene, 0xde8656);
  const builder = character(scene, 0xa899d7);
  const player = character(scene, 0x76cbbb);
  greeter.model.position.copy(position(host));
  builder.model.position.copy(position(maker));
  const desk = new THREE.Group();
  desk.position.copy(position(maker)).add(new THREE.Vector3(-1.45, 0, -0.52));
  scene.add(desk);
  box(desk, 0x785449, [2.2, 0.16, 1.25], 0, 0.93, 0);
  for (const x of [-0.87, 0.87]) box(desk, 0x4e4146, [0.13, 0.9, 1], x, 0.45, 0);
  box(desk, 0x303743, [0.39, 0.06, 0.28], 0, 1.05, 0);
  box(desk, 0x303743, [0.09, 0.25, 0.08], 0, 1.16, 0);
  box(desk, 0x303743, [0.78, 0.5, 0.1], 0, 1.46, 0);
  box(desk, 0x8ccab1, [0.64, 0.37, 0.025], 0, 1.46, 0.057);
  box(desk, 0xd9c6ab, [0.55, 0.045, 0.29], 0.45, 1.04, 0.34);

  for (let index = 0; index < 3; index++) {
    box(desk, [0xe9c987, 0xb79edb, 0x8ccab1][index],
      [0.34, 0.055, 0.24], -0.68, 1.05 + index * 0.055, 0.23);
  }
  box(desk, 0xf2e1b8, [0.25, 0.03, 0.29], 0.74, 1.03, -0.33);
  mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.18, 10),
    0xca7961, desk, 0.74, 1.13, -0.33);

  const welcomeTile = mesh(new THREE.RingGeometry(0.85, 0.94, 32),
    0xffc488, scene, greeter.model.position.x, 0.028, greeter.model.position.z);
  welcomeTile.rotation.x = -Math.PI / 2;

  const marker = mesh(new THREE.RingGeometry(0.5, 0.58, 24), 0xbdf9d7, scene, 0, 0.03, 0);
  marker.rotation.x = -Math.PI / 2;

  function placeButton(button: HTMLElement, model: THREE.Group) {
    projected.copy(model.position).y += camera === eye ? 0.83 : 0;
    projected.project(camera);
    const visible = projected.z >= -1 && projected.z <= 1
      && Math.abs(projected.x) < 0.98 && Math.abs(projected.y) < 0.98;
    button.style.visibility = visible ? "" : "hidden";
    button.style.left = (projected.x + 1) * 50 + "%";
    button.style.top = (1 - projected.y) * 50 + "%";
  }

  function viewDirection() {
    return eyeDirection.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch),
      -Math.cos(yaw) * Math.cos(pitch));
  }

  function draw() {
    if (camera === eye) {
      eye.position.copy(player.model.position);
      eye.position.y = 1.53;
      eye.lookAt(eyeTarget.copy(eye.position).add(viewDirection()));
      eye.updateMatrixWorld();
    }
    placeButton(hostButton, greeter.model);
    placeButton(makerButton, builder.model);
    renderer.render(scene, camera);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    const halfHeight = Math.max(9.4, 11.8 / aspect);
    Object.assign(overview, { left: -halfHeight * aspect, right: halfHeight * aspect,
      top: halfHeight, bottom: -halfHeight, near: 0.1, far: 100 });
    overview.position.set(0, 16, 17);
    overview.lookAt(0, 0, 0);
    overview.updateProjectionMatrix();
    overview.updateMatrixWorld();
    eye.aspect = aspect;
    eye.updateProjectionMatrix();
    draw();
  }

  function facing(from: THREE.Vector3, to: THREE.Vector3) {
    return Math.atan2(to.x - from.x, to.z - from.z);
  }

  function easeFacing(current: number, target: number, seconds: number) {
    const difference = Math.atan2(Math.sin(target - current), Math.cos(target - current));
    return Math.abs(difference) < 0.008
      ? target : current + difference * (1 - Math.exp(-12 * seconds));
  }

  function pose(time: number) {
    poseFrame = 0;
    const seconds = Math.min(0.05, (time - previousPoseTime) / 1000);
    previousPoseTime = time;
    const elapsed = Math.max(0, time - waveStart);
    const wave = waving && elapsed < 860;
    const armTarget = waving ? 2.38 + (wave ? Math.sin(elapsed / 90) * 0.26 : 0) : 0;
    const turnHost = greeter.model.rotation.y;
    const turnMaker = builder.model.rotation.y;
    const arm = greeter.arm.rotation.z;
    greeter.model.rotation.y = reducedMotion ? greeterFacing : easeFacing(turnHost, greeterFacing, seconds);
    builder.model.rotation.y = reducedMotion ? builderFacing : easeFacing(turnMaker, builderFacing, seconds);
    greeter.arm.rotation.z = reducedMotion || Math.abs(arm - armTarget) < 0.008
      ? armTarget : THREE.MathUtils.damp(arm, armTarget, 14, seconds);
    draw();
    if (!reducedMotion && (wave || greeter.model.rotation.y !== greeterFacing
      || builder.model.rotation.y !== builderFacing || greeter.arm.rotation.z !== armTarget)) {
      poseFrame = requestAnimationFrame(pose);
    }
  }

  container.classList.add("has-3d");
  new ResizeObserver(resize).observe(container);
  resize();

  return {
    setFirstPerson(firstPerson: boolean) {
      camera = firstPerson ? eye : overview;
      player.model.visible = !firstPerson;
      marker.visible = !firstPerson;
      container.classList.toggle("first-person", firstPerson);
      if (firstPerson) this.lookAt(greeter.model.position.x / scale + 50, greeter.model.position.z / scale + 61);
      else draw();
    },
    look(dx: number, dy: number) {
      yaw -= dx * 0.005;
      pitch = THREE.MathUtils.clamp(pitch + dy * 0.005, -1.18, 0.65);
      draw();
    },
    lookAt(x: number, y: number) {
      yaw = Math.atan2((x - 50) * scale - player.model.position.x,
        player.model.position.z - (y - 61) * scale);
      pitch = -0.11;
      draw();
    },
    movement(x: number, y: number) {
      return { x: x * Math.cos(yaw) - y * Math.sin(yaw), y: x * Math.sin(yaw) + y * Math.cos(yaw) };
    },
    pointAt(x: number, y: number): Point | undefined {
      ray.setFromCamera(new THREE.Vector2(x * 2 - 1, 1 - y * 2), camera);
      if (!ray.ray.intersectPlane(ground, projected)) return;
      const point = { x: projected.x / scale + 50, y: projected.z / scale + 61 };
      if (point.x >= 4 && point.x <= 96 && point.y >= 29 && point.y <= 97) return point;
    },
    update(visitor: Point, greeting: boolean, atWorkbench: boolean, reduced: boolean) {
      const next = position(visitor);
      const dx = next.x - player.model.position.x;
      const dz = next.z - player.model.position.z;
      if (Math.abs(dx) + Math.abs(dz) > 0.0001) player.model.rotation.y = Math.atan2(dx, dz);
      player.model.position.copy(next);
      marker.position.set(next.x, 0.035, next.z);
      greeterFacing = greeting ? facing(greeter.model.position, next) : 0;
      builderFacing = atWorkbench ? facing(builder.model.position, next) : 0.4;
      reducedMotion = reduced;
      if (greeting !== waving) {
        waving = greeting;
        waveStart = performance.now();
      }
      if (!poseFrame) previousPoseTime = performance.now() - 16;
      else cancelAnimationFrame(poseFrame);
      pose(performance.now());
    },
  };
}
