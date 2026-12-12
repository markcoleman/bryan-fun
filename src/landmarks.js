import * as T from "three";
import { fountain } from "./ship-light.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const { PI, sin, cos } = Math;
const library = new Map();
let loading;
export function loadLandmarks() {
  loading ??= new GLTFLoader()
    .setMeshoptDecoder(MeshoptDecoder)
    .loadAsync(new URL("../assets/ship/wonder.glb", import.meta.url).href)
    .then(({ scene }) => {
      const paint = new T.MeshPhongMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        specular: 0x292e32,
        shininess: 22,
      });
      const originals = new Set();
      scene.traverse((part) => {
        if (!part.isMesh) return;
        part.geometry.userData.landmark = true;
        part.geometry.name = part.name;
        originals.add(part.material);
        library.set(part.name, new T.Mesh(part.geometry, paint));
      });
      originals.forEach((material) => material.dispose());
    })
    .catch((error) => {
      loading = undefined;
      throw error;
    });
  return loading;
}

export function landmark(parent, name, x, y, z, angle = 0, scale = 1) {
  const part = library.get(name).clone();
  part.position.set(x, y, z);
  part.rotation.y = angle;
  part.scale.setScalar(scale);
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}

// The rounded blue apron, coping and water all follow the same outline.
export function poolOutline(width, depth, radius) {
  const x = width / 2,
    z = depth / 2;
  const path = new T.Shape();
  path.moveTo(-x + radius, -z);
  path.lineTo(x - radius, -z);
  path.quadraticCurveTo(x, -z, x, -z + radius);
  path.lineTo(x, z - radius);
  path.quadraticCurveTo(x, z, x - radius, z);
  path.lineTo(-x + radius, z);
  path.quadraticCurveTo(-x, z, -x, z - radius);
  path.lineTo(-x, -z + radius);
  path.quadraticCurveTo(-x, -z, -x + radius, -z);
  return path;
}

function apron(g, w, d, r, h, color, z) {
  const floor = new T.Mesh(
    new T.ShapeGeometry(poolOutline(w, d, r), 10),
    new T.MeshLambertMaterial({ color }),
  );
  floor.position.set(0, h, z);
  floor.rotation.x = -PI / 2;
  floor.receiveShadow = true;
  floor.userData.ownMaterial = true;
  g.add(floor);
}

export function poolResort(g, stop, { box, pole, water }) {
  const solarium = stop.name === "Solarium",
    splash = stop.name === "Splashaway Bay";
  const center = -3.7;
  apron(g, 17.8, 9.45, 2.6, 0.035, solarium ? 0xe2d6b8 : 0x60c7de, center);
  apron(g, 12.0, 7.92, 1.5, 0.08, 0xffffe8, center);
  water(g, false, poolOutline(11.55, 7.42, 1.35));
  if (solarium) {
    const vault = landmark(g, "SolariumLattice", 0, 0, 1.55);
    vault.scale.z = 1.36;
    for (const side of [-1, 1])
      landmark(g, "ResortPalm", side * 8.86, 0, -6.91, side, 1.02);
  } else {
    landmark(g, "PoolGallery", 0, 0, -7.3);
    for (let k = -7; k <= 7; k++) {
      if (Math.abs(k) < 3 && stop.name === "Beach Pool") continue;
      const upperZ = -9.14 - 0.014 * (k * 1.24) ** 2;
      landmark(g, "SunSling", k * 1.24, 3.2, upperZ, 0, 0.85);
      if (k === -5 || k === 3)
        landmark(g, "DeckGuest", k * 1.24, 3.2, upperZ, 0, 0.85);
    }
  }
  if (splash) {
    landmark(g, "SplashTower", 1.57, 0.13, -5.4, PI * 0.3);
    fountain(
      g,
      [
        [-3.8, 0.16, -5.3, 0.12],
        [-3.9, 0.16, -4, 0.14],
        [-4.0, 0.16, -2.7, 0.16],
      ],
      1.26,
      1.66,
    );
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const z = -0.55 - i * 1.37;
      const yaw = side * PI * 0.47;
      landmark(g, "SlingChair", side * 7.7, 0.048, z, yaw);
      if (i === 1 && (side > 0 || !splash))
        landmark(g, "DeckGuest", side * 7.7, 0.048, z, yaw);
    }
    if (!splash && !solarium)
      landmark(g, "PoolPetals", side * 4.92, 0.09, -5.6, side * 1.7);
    if (!solarium && !splash)
      landmark(g, "Casita", side * 6.2, 0.04, -8.16, side * 0.15, 0.76);
    if (solarium) {
      for (let j = 0; j < 2; j++)
        landmark(
          g,
          "SlingChair",
          side * (3.7 + j * 0.99),
          0.09,
          -5.7,
          side * 0.14,
        );
    }
    // Stainless ladder loops and submerged rungs at the swim entry.
    for (const dx of [-0.29, 0.29]) {
      const x = side * 3.34 + dx;
      const arc = new T.CatmullRomCurve3([
        new T.Vector3(x, 0.1, 0.37),
        new T.Vector3(x, 0.75, 0.28),
        new T.Vector3(x, 0.77, -0.18),
        new T.Vector3(x, 0.12, -0.48),
      ]);
      const rail = new T.Mesh(
        new T.TubeGeometry(arc, 14, 0.038, 7, false),
        railFinish,
      );
      rail.castShadow = true;
      g.add(rail);
    }
    box(0xd7e3df, side * 3.34, 0.27, -0.42, 0.64, 0.045, 0.055);
    if (!solarium && !splash) {
      pole(0xe9e7ce, side * 5.35, 0.23, -7.31, 0.37, 0.42, 0.37);
      landmark(g, "ParkTree", side * 5.35, 0.23, -7.31, side, 0.56);
    }
  }
}

const railFinish = new T.MeshPhongMaterial({ color: 0xc4d7dc, shininess: 69 });
export function boardwalkRide(g, { pole, ball }) {
  const ride = new T.Group();
  ride.position.z = -5;
  g.add(ride);
  landmark(ride, "CarouselPavilion", 0, 0, 0);
  const horses = [];
  for (let i = 0; i < 9; i++) {
    const angle = (i * 2 * PI) / 9,
      x = 2.85 * cos(angle),
      z = 2.85 * sin(angle);
    const horse = landmark(ride, "CarvedHorse", x, 0.61, z, PI / 2 - angle);
    horses.push(horse);
    const post = new T.Mesh(
      new T.CylinderGeometry(0.046, 0.046, 3.1, 9),
      railFinish,
    );
    post.position.set(x, 1.83, z);
    ride.add(post);
  }
  // Leave a gate on the aisle side, maintaining the existing walk-up interaction.
  for (let i = 0; i < 38; i++) {
    const a = 0.25 * PI + (i * 1.5 * PI) / 37;
    const x = 4.04 * sin(a),
      z = -5 + 4.04 * cos(a);
    pole(0xa4aeb1, x, 0.49, z, 0.025, 0.96, 0.025);
    if (i % 4 === 0) ball(0xf8cc7a, x, 1.03, z, 0.063, 0.077, 0.063);
    if (i === 37) break;
    const b = a + (1.5 * PI) / 37;
    const rail = new T.Mesh(
      new T.CylinderGeometry(0.051, 0.051, 4.04 * (b - a) + 0.016, 8),
      railFinish,
    );
    const start = new T.Vector3(x, 1, z),
      end = new T.Vector3(4.04 * sin(b), 1, -5 + 4.04 * cos(b));
    rail.position.copy(start).lerp(end, 0.5);
    rail.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      end.sub(start).normalize(),
    );
    g.add(rail);
  }
  return { ride, horses };
}

export function animateRide({ ride, horses }, time) {
  ride.rotation.y = time * 0.78;
  horses.forEach((horse, i) => {
    horse.position.y = 0.61 + 0.095 * sin(time * 1.8 + (i * 2 * PI) / 9);
  });
}

export function rideSeat(time) {
  const angle = (2 * PI * 2) / 9 - time * 0.78;
  return {
    x: 2.85 * cos(angle),
    z: 2.85 * sin(angle),
    y: 1.61 + 0.095 * sin(time * 1.8 + (2 * PI * 2) / 9),
    heading: PI - angle,
  };
}

export function whirlpool(g, { pole, water, box }) {
  const z = -4.5;
  for (const [radius, h, color] of [
    [4.01, 0.22, 0xd9a96d],
    [3.77, 0.41, 0xc39365],
    [3.49, 0.61, 0xf7f1d9],
  ]) {
    pole(color, 0, h / 2, z, radius, h, radius * 0.82);
  }
  const pool = new T.Shape();
  pool.absellipse(0, 0, 3.2, 2.58, 0, 2 * PI, false, 0);
  const surface = water(g, false, pool);
  surface.position.set(0, 0.621, z);
  fountain(
    g,
    [
      [-1.91, 0.63, z, 0.2],
      [1.91, 0.63, z, PI + 0.2],
    ],
    0.25,
    0.94,
  );
  landmark(g, "ResortPalm", -6.7, 0, -6.2, 1.5);
  landmark(g, "ResortPalm", 6.7, 0, -6.2, -1.1);
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++)
      landmark(
        g,
        "SlingChair",
        side * 6.96,
        0,
        -1.2 - j * 1.33,
        side * PI * 0.39,
      );
    const post = new T.Mesh(
      new T.TorusGeometry(0.44, 0.036, 7, 18, PI),
      railFinish,
    );
    post.position.set(side * 0.38, 0.63, z + 2.64);
    post.rotation.y = PI / 2;
    g.add(post);
  }
  box(0xe8d3aa, 0, 0.075, z + 3.55, 1.95, 0.15, 0.66);
}

// The loops are confined to the promenade edges, clear of doors and the player's arrival point.
const promenades = new Map([
  ["Beach Pool", [-1.0, 0.84, 3.9]],
  ["Carousel", [0.3, 1.45, 4.25]],
  ["Central Park", [-0.6, -1.22, 5.7]],
  ["Café Promenade", [-1.4, -1.7, 3.75]],
  ["Windjammer", [0, 0.72, 4.5]],
]);
export function passingGuest(section, stop) {
  const path = promenades.get(stop.name);
  if (!path || (!stop.primary && stop.name !== "Beach Pool")) return;
  const body = new T.Group();
  section.add(body);
  landmark(body, "VisitorTorso", 0, 0, 0);
  const limbs = [-1, 1].map((side) => ({
    side,
    leg: landmark(body, "VisitorLeg", side * 0.094, 0.74, 0),
    arm: landmark(body, "VisitorArm", side * 0.225, 1.25, 0),
  }));
  return (time) => {
    const t = time * 0.19 + stop.x * 0.007 + 0.8;
    const moving = cos(t);
    body.position.set(
      path[0] + path[2] * sin(t),
      0.018 + 0.013 * Math.abs(moving * sin(time * 5.7)),
      path[1] + 0.28 * cos(t),
    );
    body.rotation.y = Math.atan2(path[2] * moving, -0.28 * sin(t));
    for (const { leg, arm, side } of limbs) {
      const swing = side * sin(time * 5.7) * Math.abs(moving);
      leg.rotation.x = -swing * 0.39;
      arm.rotation.x = swing * 0.32;
    }
  };
}
