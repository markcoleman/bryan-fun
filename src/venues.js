import { facade, promenadeFinishes } from "./promenade-materials.js";
import * as T from "three";
import { fountain } from "./ship-light.js";
import { landmark } from "./landmarks.js";

const { PI, sin, cos } = Math;
const cream = 0xfff0d3,
  teak = 0xbd835b,
  gold = 0xe5b16a,
  navy = 0x244154;
const paints = new Map();

function panel(
  parent,
  key,
  paint,
  x,
  y,
  z,
  w,
  h,
  rotation = 0,
  cutout = false,
) {
  if (!paints.has(key)) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 384;
    paint(canvas.getContext("2d"));
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.anisotropy = 4;
    paints.set(
      key,
      new T.MeshLambertMaterial({
        map,
        side: T.DoubleSide,
        alphaTest: cutout ? 0.32 : 0,
      }),
    );
  }
  const screen = new T.Mesh(new T.PlaneGeometry(w, h), paints.get(key));
  screen.position.set(x, y, z);
  screen.rotation.y = rotation;
  parent.add(screen);
  return screen;
}

export const galleryVenues = new Map([
  ["Johnny Rockets", ["RocketsDiner", 0]],
  ["Boardwalk Dog House", ["BoardwalkDogHouse", 0]],
  ["Sugar Beach", ["SugarBeach", 0]],
  ["Ultimate Abyss", ["AbyssAngler", -2.1]],
  ["Wonder Dunes", ["WonderDunes", -4.35]],
]);

// The signs sit on the modeled fascia. Only the ink needs a texture.
function lettering(g, key, x, y, z, width, height, paint) {
  panel(
    g,
    key,
    (c) => {
      c.textAlign = "center";
      c.textBaseline = "middle";
      paint(c);
    },
    x,
    y,
    z,
    width,
    height,
    0,
    true,
  );
}

export function furnishGalleryVenue(g, name, person) {
  const [model, z] = galleryVenues.get(name);
  landmark(g, model, 0, 0, z);
  if (name === "Johnny Rockets") {
    const cook = person(g, "crew").g;
    cook.position.set(3.69, 0.1, -7.47);
    cook.rotation.y = -0.21;
    lettering(g, "rockets marquee", 0, 4.77, -4.26, 2.43, 1.33, (c) => {
      c.fillStyle = "#efba48";
      c.beginPath();
      c.ellipse(384, 194, 297, 159, -0.09, 0, 2 * PI);
      c.fill();
      c.fillStyle = "#a42232";
      c.font = "bold italic 120px Georgia";
      c.fillText("Johnny", 371, 135, 490);
      c.fillText("Rockets", 400, 236, 542);
    });
  } else if (name === "Sugar Beach") {
    person(g, "crew").g.position.set(0.88, 0.1, -6.81);
    lettering(g, "sugar lettering", 0, 4.02, -3.45, 3.56, 1.34, (c) => {
      c.fillStyle = "#2c4a65";
      c.font = "bold 169px Arial";
      c.fillText("SUGAR", 384, 162, 686);
      c.font = "bold 68px Arial";
      c.fillText("B E A C H", 384, 277, 400);
    });
  } else if (name === "Boardwalk Dog House") {
    person(g, "crew").g.position.set(-1.92, 0.11, -5.39);
    lettering(g, "dog house marquee", 0, 4.26, -3.01, 4.87, 0.87, (c) => {
      c.fillStyle = "#ffc066";
      c.font = "bold 135px Georgia";
      c.fillText("DOG HOUSE", 384, 218, 721);
    });
  }
}

function sealife(c) {
  const grad = c.createLinearGradient(0, 0, 0, 384);
  grad.addColorStop(0, "#5edacc");
  grad.addColorStop(0.45, "#197b9a");
  grad.addColorStop(1, "#13476d");
  c.fillStyle = grad;
  c.fillRect(0, 0, 768, 384);
  for (let i = 0; i < 8; i++) {
    c.fillStyle = "#cefff419";
    c.beginPath();
    c.moveTo(i * 121, 0);
    c.lineTo(i * 121 + 37, 0);
    c.lineTo(i * 121 - 116, 360);
    c.fill();
  }
  for (let i = 0; i < 80; i++) {
    const x = 356 + i * 4.8 + 57 * sin(i * 2),
      y = 100 + 35 * sin(i * 1.4) + 31 * sin(i * 0.14);
    c.fillStyle = i % 4 ? "#e2f3bf" : "#ffc567";
    c.beginPath();
    c.ellipse(x, y, 6.2, 2.3, -0.15, 0, PI * 2);
    c.fill();
    c.beginPath();
    c.moveTo(x + 4, y);
    c.lineTo(x + 9, y - 3.5);
    c.lineTo(x + 9, y + 2);
    c.fill();
  }
  // A spotted ray passing under the school, foreshortened wing tips.
  c.save();
  c.translate(255, 221);
  c.rotate(-0.19);
  c.fillStyle = "#104762";
  c.beginPath();
  c.moveTo(-113, -78);
  c.bezierCurveTo(-48, -63, -17, -23, 16, -20);
  c.bezierCurveTo(73, -28, 103, -64, 151, -54);
  c.bezierCurveTo(103, -14, 75, 21, 15, 18);
  c.bezierCurveTo(-21, 27, -62, -21, -113, -78);
  c.fill();
  c.strokeStyle = "#123f5a";
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(4, 11);
  c.quadraticCurveTo(-11, 58, -64, 101);
  c.stroke();
  c.fillStyle = "#6ba8aa";
  for (let i = 0; i < 22; i++) {
    const x = -70 + i * 8;
    c.beginPath();
    c.arc(x, -0.0026 * x * x + 4 * sin(i * 3) - 6, 2.4, 0, PI * 2);
    c.fill();
  }
  c.restore();
  for (let x = 0; x < 768; x += 4) {
    c.fillStyle = "#103b4b11";
    c.fillRect(x, 0, 1, 384);
  }
}

export function poolScreen(g, { box, pole }) {
  box(0xebebdf, 0, 1.56, -8.92, 13.5, 3.06, 1.53);
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.13;
    box(0x456879, x, 1.48, -8.13, 1.06, 2.58, 0.07);
    box(0x82a7ae, x, 1.65, -8.083, 1.01, 0.085, 0.03);
    box(cream, x, 1.5, -8.05, 0.045, 2.62, 0.08);
  }
  for (const x of [-3.65, 3.65]) {
    pole(0xf0eade, x, 4.13, -8.91, 0.18, 2.04, 0.18);
  }
  box(0xe8e9dd, 0, 5.37, -8.96, 9.55, 3.18, 0.69);
  box(0x1f333e, 0, 5.37, -8.58, 5.66, 2.77, 0.09);
  panel(g, "reef", sealife, 0, 5.37, -8.519, 5.49, 2.59);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 20; i++) {
      const x = side * (3.12 + (i % 5) * 0.306);
      const y = 4.76 + Math.floor(i / 5) * 0.43 + 0.1 * sin(i * 3);
      const tile = box(
        [0x3189a4, 0x5aa4ba, 0x92c4c8][i % 3],
        x,
        y,
        -8.59,
        0.19,
        0.19,
        0.025,
      );
      tile.rotation.z = PI * 0.25;
    }
  }
}

export function limeBar(g, { box, pole, ball, sign }) {
  pole(0x43a7ae, 0, 1.03, -5.01, 4.9, 1.82, 2.18);
  pole(teak, 0, 1.98, -5.01, 5.04, 0.17, 2.33);
  for (let i = 0; i < 13; i++) {
    const a = (PI * i) / 12;
    const x = 4.69 * cos(a),
      z = -5.01 + 2.11 * sin(a);
    pole(0x247782, x, 1.03, z, 0.04, 1.55, 0.04);
    const sx = 5.33 * cos(a),
      sz = -5.01 + 2.69 * sin(a);
    pole(navy, sx, 0.49, sz, 0.045, 0.93, 0.045);
    pole(0xf4bb54, sx, 0.94, sz, 0.25, 0.12, 0.25);
  }
  for (const x of [-4.1, 4.1])
    pole(0xf5bc37, x, 2.37, -4.82, 0.145, 4.71, 0.145);
  pole(0xe7aa48, 0, 4.68, -4.88, 5.63, 0.25, 2.99);
  pole(0xe5e6d5, 0, 4.87, -4.88, 5.6, 0.14, 2.97);
  for (let i = -8; i <= 8; i++) {
    const x = i * 0.43;
    pole(
      [0x45a28e, 0xdb724a, 0xefc767, 0x46a6b2][(i + 8) % 4],
      x,
      2.29,
      -5.66,
      0.106,
      0.51,
      0.106,
    );
    pole(cream, x, 2.56, -5.66, 0.05, 0.13, 0.05);
  }
  sign(g, "LIME & COCONUT", 0, 4.59, -1.89, 5.87, 0.82, "#297a82");
  for (const x of [-3, 3]) {
    pole(cream, x, 2.1, -4.36, 0.35, 0.12, 0.31);
    for (let i = 0; i < 5; i++)
      ball(
        i % 2 ? 0x92b343 : 0xe5b156,
        x + 0.16 * cos(i * 2),
        2.24,
        -4.36 + 0.12 * sin(i * 2),
        0.13,
        0.13,
        0.12,
      );
  }
}

export function starbucks(g) {
  const center = -1.75;
  landmark(g, "StarbucksIsland", 0, 0, center).material =
    promenadeFinishes().joinery;
  landmark(g, "BakeryCase", -2.08, 1.22, center + 1.16, 0, 0.84);
  landmark(g, "CoffeeBarista", -0.64, 0.07, center);
  const { grille, roundel, flutes } = promenadeFinishes();
  // Patterned, backlit lenses read from both the counter and the upper gallery.
  const discs = new T.InstancedMesh(new T.CircleGeometry(1, 48), grille, 16);
  const lens = new T.Object3D();
  let i = 0;
  for (const x of [-3.18, -1.06, 1.06, 3.18])
    for (const dz of [-0.93, 0.93]) {
      for (const h of [3.069, 3.207]) {
        lens.rotation.x = h > 3.12 ? -PI / 2 : PI / 2;
        lens.position.set(x, h, center + dz);
        lens.scale.set(0.906, 0.828, 1);
        lens.updateMatrix();
        discs.setMatrixAt(i++, lens.matrix);
      }
    }
  g.add(discs);
  for (const side of [-1, 1]) {
    panel(
      g,
      "Starbucks fascia",
      (c) => {
        c.fillStyle = "#005e43";
        c.fillRect(0, 0, 768, 384);
        c.fillStyle = "#fff9e9";
        c.font = "bold 267px Arial";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("S T A R B U C K S", 384, 205, 699);
      },
      0,
      3.1,
      center + side * 1.927,
      5.25,
      0.5,
      side < 0 ? PI : 0,
    );
    const cladding = new T.Mesh(new T.PlaneGeometry(7.35, 0.89), flutes);
    cladding.rotation.y = side < 0 ? PI : 0;
    cladding.position.set(0, 0.66, center + side * 1.75);
    g.add(cladding);
    for (const face of [-1, 1]) {
      const badge = new T.Mesh(new T.CircleGeometry(0.57, 48), roundel);
      badge.rotation.y = (face * PI) / 2;
      badge.position.set(side * 4.23 + face * 0.022, 2.58, center);
      g.add(badge);
    }
  }
}

export function promenadeClub(g, stop, { box, pole }) {
  const boleros = stop.name === "Boleros";
  const x = -1 * stop.facing;
  const depth = -5.82;
  box(0x402e31, x, 2.15, depth - 0.15, 19.12, 4.3, 0.27);
  facade(g, boleros ? 1 : 2, x, 2.16, depth, 19.04, 4.25);
  // Keep the live venue's stage between the two seating groups.
  const stageZ = depth + 1.16;
  box(0x4d3548, x, 0.16, stageZ, 4.05, 0.32, 2.04);
  box(0xd2a876, x, 0.285, stageZ + 1.02, 4.05, 0.048, 0.055);
  const micX = x + 0.4;
  pole(0x272b30, micX, 0.35, stageZ + 0.21, 0.23, 0.05, 0.23);
  pole(0x848687, micX, 1.02, stageZ + 0.21, 0.022, 1.33, 0.022);
  pole(0x282b30, micX, 1.75, stageZ + 0.2, 0.049, 0.19, 0.049).rotation.x =
    -0.46;
  for (const side of [-1, 1]) {
    box(0x26282e, x + side * 1.65, 0.73, stageZ - 0.58, 0.54, 0.81, 0.43);
    for (const y of [0.57, 0.89])
      pole(
        0x44474c,
        x + side * 1.65,
        y,
        stageZ - 0.36,
        0.155,
        0.036,
        0.155,
      ).rotation.x = PI / 2;
  }
  for (const offset of [-7.5, -3.7, 3.7, 7.5]) {
    const z = depth + 1.51;
    pole(0x806858, x + offset, 0.44, z, 0.069, 0.87, 0.069);
    pole(0xb99678, x + offset, 0.89, z, 0.52, 0.07, 0.52);
    for (const side of [-1, 1])
      landmark(
        g,
        "CafeChair",
        x + offset + side * 0.87,
        0,
        z,
        side * PI * 0.45,
      );
  }
}

export function cafeFront(g, { box, pole, sign }) {
  box(0x563e42, 0, 2.26, -7.65, 13.8, 4.54, 0.4);
  box(0x744447, 0, 3.47, -2.86, 13.4, 0.83, 0.55);
  sign(g, "C A F É   P R O M E N A D E", 0, 3.48, -2.56, 7.1, 0.65, "#733b46");
  for (const x of [-5.85, -2.02, 2.02, 5.85])
    box(0x825447, x, 1.8, -3.03, 0.34, 3.61, 0.66);
  for (const x of [-4.12, 0, 4.12]) {
    box(0xe6b47b, x, 2.15, -7.38, 3.74, 2.54, 0.12);
    box(0x634044, x, 0.59, -5.99, 3.55, 1.16, 0.91);
    box(cream, x, 1.2, -5.99, 3.64, 0.1, 0.98);
    landmark(g, "BakeryCase", x, 1.25, -5.99);
    pole(navy, x, 2.98, -5.96, 0.031, 0.58, 0.031);
    pole(0xffddaa, x, 2.65, -5.96, 0.27, 0.17, 0.27);
    pole(navy, x, 0.53, -3.88, 0.07, 0.98, 0.07);
    pole(teak, x, 1.04, -3.88, 0.57, 0.085, 0.57);
    for (const side of [-1, 1]) {
      landmark(g, "CafeChair", x + side * 0.92, 0, -3.94, side * PI * 0.48);
    }
  }
}

export function robotBar(g, { box, pole, sign }) {
  box(0xe7e4d7, 0, 2.1, -7.31, 13.66, 4.2, 1);
  box(0x8795bc, 0, 2.29, -6.76, 10.9, 2.46, 0.12);
  const arms = [];
  for (const x of [-2.49, 2.49]) {
    box(cream, x, 0.49, -4.42, 4.19, 0.97, 3.26);
    arms.push(landmark(g, "BionicArm", x, 1, -4.41, 0, 1.6));
  }
  box(cream, 0, 0.67, -2.89, 11.65, 1.32, 1.26);
  for (let j = -3; j <= 3; j++)
    box(0xb5b5d0, j * 1.46, 1.335, -2.91, 0.16, 0.018, 0.99);
  for (let j = -12; j <= 12; j++) {
    const x = j * 0.4;
    pole(0xabbcca, x, 3.61, -5.65, 0.11, 0.58, 0.11);
    pole(0x5b74a8, x, 3.26, -5.65, 0.052, 0.17, 0.052);
  }
  sign(g, "BIONIC BAR", 0, 2.65, -6.65, 2.85, 0.44, "#525483");
  return arms;
}

function stone(c) {
  c.fillStyle = "#ce9983";
  c.fillRect(0, 0, 768, 384);
  const colors = [
    "#b57c75",
    "#ddaf92",
    "#eac5a2",
    "#c38b82",
    "#efcfb7",
    "#c68f84",
  ];
  for (let i = -7; i < 40; i++) {
    c.beginPath();
    for (let x = 0; x <= 768; x += 8) {
      const y =
        i * 13 +
        31 * sin(x * 0.011 + i * 0.23) +
        13 * sin(x * 0.022 - i * 0.11) +
        0.057 * x;
      if (x === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.lineWidth = 5 + ((i + 49) % 6);
    c.strokeStyle = colors[(i + 48) % 6];
    c.stroke();
  }
}

export function diningRoom(g, { box, pole, ball, sign }) {
  box(0xcfa880, 0, 3.48, -7.8, 14.35, 6.97, 0.3);
  panel(g, "onyx", stone, 0, 3.54, -7.619, 5, 6.36);
  for (const x of [-5.43, 5.43]) {
    box(cream, x, 3.08, -4.9, 3.1, 0.3, 5.61);
    box(gold, x, 3.83, -2.25, 3.12, 0.095, 0.09);
    for (let i = -3; i <= 3; i++)
      pole(navy, x + i * 0.43, 3.5, -2.26, 0.027, 0.66, 0.027);
    pole(cream, x * 0.71, 3.5, -6.79, 0.19, 7, 0.19);
  }
  landmark(g, "DiningChandelier", 0, 3.76, -4.48, 0, 1.46);
  for (let j = -2; j <= 2; j++) {
    const x = j * 2.34,
      z = -3.83 - (Math.abs(j) % 2) * 1.32;
    pole(teak, x, 0.45, z, 0.1, 0.9, 0.1);
    pole(cream, x, 0.89, z, 0.73, 0.09, 0.73);
    pole(0x547d6e, x, 1.04, z, 0.075, 0.21, 0.075);
    ball(0xf0a898, x, 1.18, z, 0.12, 0.094, 0.12);
    for (const side of [-1, 1]) {
      landmark(g, "CafeChair", x + 0.99 * side, 0, z, side * PI * 0.48, 0.95);
      pole(0xffffff, x + 0.42 * side, 0.951, z, 0.17, 0.025, 0.17);
    }
  }
  sign(g, "Main Dining Room", -5.05, 3.44, -2.11, 3.16, 0.46, "#785044");
}

export function aquaTheater(g, { box, pole, water, ball }) {
  const basin = water(g);
  basin.scale.set(0.72, 0.57, 1);
  basin.position.z = -6.5;
  fountain(
    g,
    [
      [-3.52, 0.16, -7.55, 0.45],
      [-2, 0.16, -7.9, 0.67],
      [2, 0.16, -7.9, PI - 0.67],
      [3.52, 0.16, -7.55, PI - 0.45],
    ],
    2.25,
    1.56,
  );

  for (let row = 0; row < 4; row++) {
    for (let i = -9; i <= 9; i++) {
      if (Math.abs(i) === 4 || !i) continue;
      const a = i * 0.105,
        r = 5.05 + row * 0.6;
      const x = r * sin(a) * 1.67,
        z = -6.7 + r * cos(a);
      const bench = box(
        row % 2 ? 0xe9b65d : 0xbd8958,
        x,
        0.27 + row * 0.21,
        z,
        0.89,
        0.18,
        0.42,
      );
      bench.rotation.y = a * 0.67;
      box(0xf4e2c6, x, 0.14 + row * 0.105, z, 0.68, 0.28 + row * 0.21, 0.28);
    }
  }
  for (const side of [-1, 1]) {
    const x = side * 5.56;
    for (const dx of [-0.65, 0.65]) {
      const tower = pole(cream, x + dx, 3.91, -7.4, 0.13, 7.93, 0.13);
      tower.rotation.z = -side * 0.07;
    }
    for (let j = 0; j < 7; j++) {
      box(steelColor, x + j * 0.07 * side, 0.71 + j, -7.41, 1.43, 0.08, 0.12);
      box(
        cream,
        x + j * 0.07 * side,
        1.18 + j,
        -7.41,
        0.064,
        1.67,
        0.08,
      ).rotation.z = (j % 2 ? 1 : -1) * 0.9;
    }
    box(cream, x + 0.39 * side, 7.82, -7.43, 2.06, 0.21, 1.33);
    box(0x287bb3, x, 4.76, -6.95, 2.82, 1.59, 0.12);
    panel(g, "reef", sealife, x, 4.76, -6.87, 2.67, 1.43);
    for (let i = 0; i < 3; i++)
      ball(0xffdf9e, x - 0.42 + i * 0.43, 7.7, -6.71, 0.11, 0.12, 0.1);
  }
}
const steelColor = 0xa8b9b9;

export function vueBar(g, { box, pole }) {
  landmark(g, "VueMosaic", 0, 0, -4.88);
  pole(0x506e84, 0, 0.55, -5.18, 2.86, 1.1, 1.23);
  pole(cream, 0, 1.15, -5.18, 3.03, 0.13, 1.37);
  for (let i = 0; i < 9; i++) {
    const a = (i * PI) / 8,
      x = 3.58 * cos(a),
      z = -5.15 + 2.03 * sin(a);
    pole(navy, x, 0.38, z, 0.075, 0.77, 0.075);
    pole(0x5d8eb2, x, 0.82, z, 0.3, 0.13, 0.29);
  }
  for (let i = 0; i < 14; i++) {
    const a = 0.1 + i * 0.219,
      x = 2.65 * cos(a),
      z = -5.16 + 1.18 * sin(a);
    box(0x86bac2, x, 0.56, z, 0.11, 1.01, 0.082);
  }
}

export function windjammer(g, { box, pole, ball, sign }) {
  box(cream, 0, 3.94, -5.48, 14.4, 0.27, 7.31);
  box(0x997554, 0, 1.95, -8.18, 14, 3.9, 0.24);
  for (let i = -5; i <= 5; i++) {
    const x = i * 1.2;
    box(0x72a5ae, x, 2.32, -8.03, 1.13, 2.8, 0.05);
    box(cream, x, 1.66, -7.99, 1.16, 0.042, 0.052);
  }
  const foods = [0xd9a15e, 0x76964d, 0xd96648, 0xf0cf73, 0x68954c, 0xcd8e58];
  for (const side of [-1, 1]) {
    const x = side * 3.16;
    box(0x997154, x, 0.51, -4.22, 5.17, 1.02, 1.53);
    box(cream, x, 1.05, -4.22, 5.32, 0.12, 1.66);
    for (let j = 0; j < 3; j++) {
      const dx = x - 1.56 + j * 1.56;
      box(0x728484, dx, 1.14, -4.22, 1.35, 0.095, 1.04);
      for (let k = 0; k < 7; k++)
        ball(
          foods[j + (side === 1 ? 3 : 0)],
          dx + 0.4 * sin(k * 2.1),
          1.24,
          -4.2 + 0.26 * cos(k * 1.8),
          0.16,
          0.11,
          0.126,
        );
    }
    for (const dx of [-2.45, 2.45])
      pole(steelColor, x + dx, 1.53, -4.55, 0.044, 0.94, 0.044);
    box(0xa9ccca, x, 2.06, -4.34, 5.16, 0.055, 1.16).rotation.x = 0.18;
    for (const dx of [-1.5, 1.5]) {
      pole(navy, x + dx, 3.43, -4.16, 0.025, 0.81, 0.025);
      pole(0xc79b65, x + dx, 2.98, -4.16, 0.3, 0.13, 0.3);
    }
  }
  sign(g, "Windjammer Marketplace", 0, 3.67, -1.79, 5.06, 0.57, "#6d594f");
}

export function livingWall(g, { box }, x, z) {
  box(0x425e45, x, 5.62, z, 6.83, 8.91, 0.24);
  panel(
    g,
    "garden wall",
    (c) => {
      c.fillStyle = "#284c38";
      c.fillRect(0, 0, 768, 384);
      const greens = [
        "#417a4e",
        "#47764c",
        "#598e53",
        "#89a953",
        "#a9bc78",
        "#315c43",
      ];
      for (let i = 0; i < 7100; i++) {
        const px = (i * 3719) % 769,
          py = ((i * 7393) % 397) + 8 * sin(i * 0.3);
        c.fillStyle =
          greens[
            Math.abs(
              Math.floor(
                2.6 + 1.4 * sin(px * 0.012 + py * 0.021) + 1.5 * sin(i),
              ),
            ) % greens.length
          ];
        c.beginPath();
        c.ellipse(px, py, 4 + (i % 4), 1.5 + (i % 3), sin(i * 1.6), 0, PI * 2);
        c.fill();
      }
    },
    x,
    5.63,
    z + 0.14,
    6.72,
    8.8,
  );
}
