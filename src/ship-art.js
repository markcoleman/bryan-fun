import * as T from "../node_modules/three/build/three.module.min.js";
import {
  addBulbs,
  illuminate,
  water,
  flooring,
  footShadow,
} from "./ship-light.js";
import { gait } from "./tipsy.js";
import { obstructed, roomDepth } from "./ship.js";
const white = 0xfff8e4,
  navy = 0x142f4e,
  coral = 0xfa5147,
  gold = 0xffbc26,
  mint = 0x04b9ac,
  wood = 0xc27139,
  blue = 0x168ac1;
const { sin, cos, PI } = Math;
const cube = new T.BoxGeometry(),
  sphere = new T.SphereGeometry(1, 12, 8),
  tube = new T.CylinderGeometry(1, 1, 1, 12);
const surfaces = new Map();
function mesh(parent, shape, color, x, y, z, w, h, d) {
  if (!surfaces.has(color))
    surfaces.set(
      color,
      new T.MeshPhongMaterial({
        color,
        specular: color === 0xb91d98 ? 0xffb9e5 : 0x191718,
        shininess: 36,
      }),
    );
  const o = new T.Mesh(shape, surfaces.get(color));
  o.castShadow = o.receiveShadow = true;
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  parent.add(o);
  return o;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function sign(parent, text, x, y, z, w, h, color = "#143650") {
  const canvas = document.createElement("canvas");
  canvas.width = 768;
  canvas.height = 144;
  const c = canvas.getContext("2d");
  c.fillStyle = color;
  c.fillRect(0, 0, 768, 144);
  c.strokeStyle = "#fed479";
  c.lineWidth = 5;
  c.strokeRect(9, 9, 750, 126);
  c.fillStyle = "#fff6d5";
  c.textAlign = "center";
  c.font = "bold 78px Georgia";
  c.fillText(text, 384, 98, 700);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const m = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
  );
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function cabinetScreen(parent, x, index) {
  const canvas = document.createElement("canvas");
  canvas.width = 288;
  canvas.height = 184;
  const c = canvas.getContext("2d");
  const fill = c.createLinearGradient(0, 0, 0, 184);
  fill.addColorStop(0, "#071751");
  fill.addColorStop(1, index % 2 ? "#ae287f" : "#007096");
  c.fillStyle = fill;
  c.fillRect(0, 0, 288, 184);
  c.fillStyle = "#c2edff";
  for (let i = 0; i < 48; i++)
    c.fillRect((i * 37) % 284, 17 + ((i * 21) % 158), 2, 2);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 8; i++) {
      c.fillStyle = ["#ffb32b", "#ff5581", "#52fff1"][j];
      c.fillRect(14 + 33 * i, 30 + 19 * j, 28, 13);
    }
  c.fillStyle = "#fff";
  c.beginPath();
  c.arc(60 + index * 36, 108, 7, 0, Math.PI * 2);
  c.fill();
  c.fillRect(44 + index * 33, 153, 62, 8);
  c.font = "bold 15px monospace";
  c.fillText("01  SCORE   000" + index + "50", 16, 19);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const screen = new T.Mesh(
    new T.PlaneGeometry(1.33, 0.89),
    new T.MeshBasicMaterial({ map }),
  );
  screen.position.set(x, 1.731, -5.11);
  parent.add(screen);
}
function person(parent, id) {
  const g = group(parent),
    baby = id === "bryan",
    barb = id === "barbra",
    crew = id === "crew";
  const skin = crew ? 0xb86741 : 0xffb489,
    hair =
      id === "doctor"
        ? 0x463631
        : barb
          ? 0x922f1e
          : baby || crew
            ? 0x4d271d
            : 0xffb92c,
    shirt =
      id === "doctor" ? white : barb ? 0xffbc71 : baby || crew ? white : mint;
  const head = group(g, 0, baby ? 1.17 : 1.66, 0);
  if (baby) head.scale.setScalar(1.24);
  const ball = (p, ...a) => mesh(p, sphere, ...a);
  ball(head, skin, 0, 0, 0, 0.395, 0.436, 0.388);
  if (!baby) {
    ball(head, hair, 0, 0.144, -0.085, 0.425, 0.39, 0.396);
    for (let i = 0; i < 12; i++)
      ball(
        head,
        hair,
        sin((i * PI) / 6) * 0.34,
        cos((i * PI) / 6) * (barb ? 0.36 : 0.24) + 0.14,
        -0.164,
        barb ? 0.19 : 0.106,
        barb ? 0.203 : 0.16,
        0.265,
      );
    if (crew) mesh(head, tube, white, 0, 0.412, 0, 0.455, 0.18, 0.45);
  } else
    for (let i = 0; i < 8; i++)
      ball(
        head,
        hair,
        0.066 * sin(i),
        0.475 + 0.067 * cos(i),
        0.04,
        0.05,
        0.045,
        0.055,
      );
  for (const s of [-1, 1]) {
    ball(head, skin, s * 0.38, 0, 0, 0.087, 0.104, 0.065);
    if (barb) ball(head, blue, s * 0.15, 0.05, 0.338, 0.169, 0.166, 0.077);
    ball(head, white, s * 0.15, 0.05, 0.36, 0.128, 0.139, 0.08);
    ball(head, navy, s * 0.137, 0.048, 0.437, 0.051, 0.068, 0.023);
    ball(head, white, s * 0.137 - 0.012, 0.072, 0.458, 0.013, 0.014, 0.01);
    ball(head, hair, s * 0.16, 0.227, 0.318, 0.102, 0.019, 0.026).rotation.z =
      s * 0.17;
  }
  ball(head, skin, 0, -0.052, 0.4, 0.071, 0.056, 0.059);
  ball(head, 0x672e28, 0, -0.167, 0.353, 0.112, 0.055, 0.023);
  ball(head, white, 0, -0.148, 0.374, 0.085, 0.019, 0.01);
  const hips = baby ? 0.41 : 0.74,
    shoulder = baby ? 0.74 : 1.27;
  ball(g, shirt, 0, (hips + shoulder) / 2, 0, 0.323, baby ? 0.31 : 0.44, 0.244);
  if (barb) {
    mesh(g, cube, 0xb52945, 0, 1, -0.24, 0.068, 0.93, 0.05).rotation.z = 0.58;
    ball(g, coral, 0.29, 0.73, -0.165, 0.18, 0.19, 0.1);
  }
  if (barb) {
    for (let j = 0; j < 8; j++)
      ball(
        g,
        0xfa634e,
        0.216 * sin(j * 2.4),
        0.86 + 0.097 * (j % 4),
        0.244 - 0.077 * Math.abs(sin(j * 2.4)),
        0.037,
        0.035,
        0.026,
      );
    for (const side of [-1, 1])
      ball(head, gold, 0.38 * side, -0.114, 0, 0.045, 0.052, 0.042);
  }
  if (id === "kyle")
    for (let i = 0; i < 12; i++)
      ball(
        g,
        gold,
        0.176 * sin(i * 4),
        0.788 + (0.44 * (i % 4)) / 3,
        (i % 2 ? 1 : -1) * 0.19,
        0.045,
        0.048,
        0.048,
      );
  if (!baby) {
    for (const side of [-1, 1])
      mesh(
        g,
        cube,
        crew ? navy : white,
        side * 0.071,
        1.266,
        0.188,
        0.075,
        0.162,
        0.051,
      ).rotation.z = side * -0.69;
    for (let j = 0; j < 3; j++)
      ball(g, white, 0, 1.14 - j * 0.111, 0.232, 0.018, 0.018, 0.018);
  }
  if (id === "doctor") {
    for (const side of [-1, 1])
      mesh(g, cube, navy, side * 0.14, 1.12, 0.224, 0.036, 0.38, 0.036);
    ball(g, blue, 0.14, 0.93, 0.22, 0.075, 0.075, 0.04);
    mesh(g, cube, blue, 0, 1, -0.244, 0.21, 0.064, 0.018);
    mesh(g, cube, blue, 0, 1, -0.244, 0.064, 0.21, 0.018);
  }
  if (!crew) batch(head);
  const limbs = [];
  for (const s of [-1, 1]) {
    const leg = group(g, 0.144 * s, hips, 0),
      arm = group(g, 0.321 * s, shoulder, 0);
    ball(
      leg,
      baby ? skin : 0x27547c,
      0,
      -hips * 0.43,
      0,
      0.117,
      hips * 0.55,
      0.113,
    );
    ball(leg, baby ? skin : wood, 0, -hips + 0.084, 0.057, 0.135, 0.092, 0.193);
    ball(arm, shirt, 0, -0.092, 0, 0.113, 0.164, 0.121);
    ball(
      arm,
      skin,
      0,
      baby ? -0.207 : -0.335,
      0,
      0.088,
      baby ? 0.166 : 0.26,
      0.09,
    );
    ball(arm, skin, 0, baby ? -0.32 : -0.57, 0, 0.1, 0.104, 0.104);
    limbs.push({ leg, arm, s });
  }
  const shadow = crew ? null : footShadow(parent);
  if (crew) return { g };
  const cheeks = group(g, 0, 1.585, 0.333);
  for (const side of [-1, 1])
    ball(cheeks, 0xf37560, 0.215 * side, 0, 0, 0.089, 0.047, 0.036);
  const prop = group(limbs[1].arm, 0, -0.58, 0.05);
  const glass = group(prop);
  mesh(glass, tube, 0xf49431, 0, 0.09, 0, 0.098, 0.23, 0.098);
  mesh(glass, tube, white, 0, 0.201, 0, 0.107, 0.03, 0.107);
  ball(glass, 0x94dc43, 0.076, 0.227, 0.024, 0.054, 0.058, 0.025);
  const mic = group(prop);
  mesh(mic, tube, navy, 0, 0.08, 0, 0.047, 0.25, 0.047);
  ball(mic, 0x889dac, 0, 0.233, 0, 0.092, 0.094, 0.092);
  prop.visible = cheeks.visible = false;
  return { g, limbs, shadow, cheeks, prop, glass, mic };
}
// Batch static geometry by primitive, with an instance color for each part.
function batch(root, shadows = true) {
  root.updateWorldMatrix(true, true);
  const inverse = root.matrixWorld.clone().invert();
  const lights = [];
  root.traverse((o) => {
    if (!o.userData.glow) return;
    const v = new T.Vector3()
      .setFromMatrixPosition(o.matrixWorld)
      .applyMatrix4(inverse);
    lights.push(v.toArray().concat(o.userData.glow));
  });
  addBulbs(root, lights);
  for (const primitive of [cube, sphere, tube]) {
    const objects = [];
    root.traverse((o) => {
      if (o.geometry === primitive && o.castShadow) objects.push(o);
    });
    if (!objects.length) continue;
    const instances = new T.InstancedMesh(
      primitive,
      new T.MeshLambertMaterial(),
      objects.length,
    );
    objects.forEach((o, i) => {
      instances.setMatrixAt(
        i,
        new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld),
      );
      instances.setColorAt(i, o.material.color);
      o.removeFromParent();
    });
    instances.castShadow = instances.receiveShadow = shadows;
    root.add(instances);
  }
}
function glow(o, size = 1, color = [1, 0.61, 0.22]) {
  o.userData.glow = [...color, size];
  return o;
}
function courtyard(section, s) {
  const park = s.number === 8;
  for (const side of [-1, 1]) {
    const g = group(section);
    g.rotation.y = side === 1 ? 0 : PI;
    const box = (...a) => mesh(g, cube, ...a);
    box(white, 0, 11.3, -11.5, 21.5, 22.6, 0.6);
    box(park ? 0xaf673e : 0xc8ddea, 0, 2.5, -10.9, 21.5, 5, 0.7);
    for (let i = -3; i <= 3; i++) {
      box(navy, i * 3, 2.07, -10.45, 2.52, 3.42, 0.19);
      box(0x498196, i * 3, 2.07, -10.32, 2.29, 3.15, 0.08);
      box(white, i * 3, 2.07, -10.25, 0.078, 3.15, 0.04);
      box(gold, i * 3, 4.14, -10.29, 2.81, 0.092, 0.1);
    }
    for (let j = -3; j <= 3; j++) {
      const x = j * 3;
      for (const y of [1.24, 2.63]) box(white, x, y, -10.24, 2.35, 0.05, 0.05);
      box(navy, x + 1.46, 3.32, -10.01, 0.14, 0.81, 0.66);
      glow(box(0xffe69a, x + 1.46, 3.04, -9.69, 0.26, 0.48, 0.21), 2.3);
    }
    for (let i = 0; i < 7; i++) {
      const y = 5.05 + i * 2.51;
      box(0x145274, 0, y + 1, -11, 21.5, 2.24, 0.2);
      box(white, 0, y, -10, 21.5, 0.23, 2.55);
      box(0x498da9, 0, y + 0.59, -8.81, 21.5, 0.87, 0.09);
      box(white, 0, y + 1.07, -8.81, 21.5, 0.068, 0.11);
      for (let j = -3; j <= 3; j++) {
        box(white, j * 3.07, y + 1.26, -10.05, 0.154, 2.51, 2.57);
        const lit = Math.cos(i * 211 + j * 37 + s.x) > 0.28;
        const pane = box(
          lit ? 0xffda89 : 0x76c2dc,
          j * 3.07 + 1.16,
          y + 1.27,
          -10.82,
          0.88,
          1.96,
          0.04,
        );
        if (lit) glow(pane, 3.4);
        box(0xcbe8ef, j * 3.07 + 0.03, y + 0.6, -8.74, 0.056, 0.93, 0.07);
        box(0x7fbace, j * 3.07 + 0.96, y + 0.87, -8.75, 1.64, 0.085, 0.035);
        if ((i + j) % 3 === 0)
          glow(
            box(0xffc279, j * 3.07 + 0.72, y + 1.85, -10.54, 0.17, 0.085, 0.14),
            1.7,
          );
      }
    }
    if (park) {
      for (let j = -5; j <= 5; j++) {
        const x = j * 1.92,
          z = -2.64 - 0.52 * cos(j * 0.8);
        box(0xbb9169, x, 0.18, z, 1.95, 0.36, 1.16);
        for (let k = 0; k < 4; k++) {
          mesh(
            g,
            sphere,
            k % 2 ? 0x63ac38 : 0x17764b,
            x - 0.74 + k * 0.49,
            0.58,
            z + 0.22 * sin(j + k),
            0.51,
            0.35 + 0.26 * cos(k + j),
            0.51,
          );
          mesh(
            g,
            sphere,
            k % 2 ? coral : gold,
            x - 0.74 + k * 0.49,
            0.89,
            z + 0.22 * sin(j + k),
            0.11,
            0.11,
            0.11,
          );
        }
        for (let leaf = 0; leaf < 12; leaf++) {
          const angle = leaf * 2.4 + j;
          const stem = mesh(
            g,
            sphere,
            [0x237347, 0x8abc40, 0x3f963d][leaf % 3],
            x + 0.81 * sin(angle),
            0.68 + 0.19 * cos(angle * 3),
            z + 0.42 * cos(angle),
            0.12,
            0.35,
            0.09,
          );
          stem.rotation.z = sin(angle) * 0.88;
          if (leaf % 4 === 0) {
            const dx = x + 0.81 * sin(angle),
              dz = z + 0.42 * cos(angle);
            for (let i = 0; i < 5; i++)
              mesh(
                g,
                sphere,
                j % 2 ? 0xf85e84 : 0xfff1ce,
                dx + 0.079 * sin(i * 1.257),
                1 + 0.077 * cos(i * 1.257),
                dz + 0.13,
                0.062,
                0.062,
                0.039,
              );
            mesh(g, sphere, gold, dx, 1, dz + 0.17, 0.056, 0.056, 0.035);
          }
        }
        if (j % 2 === 0) {
          box(navy, x, 0.31, z + 0.61, 0.17, 0.66, 0.17);
          glow(box(0xffedb4, x, 0.69, z + 0.61, 0.21, 0.23, 0.21), 1.18);
          box(navy, x, 0.84, z + 0.61, 0.24, 0.05, 0.24);
        }
        if (j % 3 === 0) {
          box(wood, x, 2.3, z, 0.18, 4.6, 0.18);
          for (let k = 0; k < 36; k++) {
            const angle = k * 1.23;
            glow(
              mesh(
                g,
                sphere,
                0xffef92,
                x + 0.146 * sin(angle),
                0.83 + 0.095 * k,
                z + 0.146 * cos(angle),
                0.036,
                0.04,
                0.036,
              ),
              0.62,
            );
          }
          for (let k = 0; k < 6; k++)
            mesh(
              g,
              sphere,
              k % 2 ? 0x498635 : 0x80b747,
              x + cos(k),
              4.27 + sin(k * 5) * 0.42,
              z + sin(k),
              1.23,
              0.83,
              1.14,
            );
        }
      }
    }
  }
  if (s.name === "Ultimate Abyss exit") {
    const g = group(section, 6, 0, 0);
    g.rotation.y = -PI / 2;
    for (const side of [-1, 1]) {
      const path = [];
      for (let j = 0; j <= 128; j++) {
        const t = j / 128,
          b = t * PI * 4.7;
        path.push(
          new T.Vector3(
            side * (1.18 + Math.min(1, t * 6) * (2.7 + 2.72 * sin(b))),
            1.06 + t * 19,
            -2.96 + t * -1.1 + cos(b) * 2.13,
          ),
        );
      }
      mesh(
        g,
        new T.TubeGeometry(new T.CatmullRomCurve3(path), 152, 0.72, 16, false),
        0xb91d98,
        0,
        0,
        0,
        1,
        1,
        1,
      );
      mesh(g, tube, white, side * 3.7, 10, -3.5, 0.32, 20, 0.32);
      mesh(g, sphere, navy, side * 1.2, 1, -0.74, 0.6, 0.6, 0.135);
      for (let j = 0; j < 7; j++) {
        const z = j * 2.2;
        mesh(g, tube, navy, side * 6, 0.55, z, 0.065, 1.1, 0.065);
        mesh(g, tube, wood, side * 6, 1.06, z, 0.8, 0.09, 0.8);
        for (const offset of [-1, 1]) {
          mesh(
            g,
            cube,
            0xffdfa1,
            side * 6 + offset * 1.34,
            0.98,
            z,
            0.09,
            0.094,
            0.55,
          );
          mesh(
            g,
            cube,
            coral,
            side * 6 + offset * 1.04,
            0.56,
            z,
            0.62,
            0.11,
            0.59,
          );
          mesh(
            g,
            cube,
            coral,
            side * 6 + offset * 1.34,
            0.91,
            z,
            0.08,
            0.83,
            0.59,
          );
          mesh(
            g,
            tube,
            navy,
            side * 6 + offset * 1.04,
            0.29,
            z,
            0.084,
            0.53,
            0.084,
          );
        }
        for (const offset of [-1, 1]) {
          mesh(
            g,
            tube,
            white,
            side * 6 + offset * 0.43,
            1.12,
            z,
            0.22,
            0.035,
            0.22,
          );
          mesh(
            g,
            tube,
            0xff9657,
            side * 6 + offset * 0.32,
            1.27,
            z - 0.34,
            0.082,
            0.3,
            0.082,
          );
          mesh(
            g,
            tube,
            white,
            side * 6 + offset * 0.32,
            1.48,
            z - 0.34,
            0.015,
            0.23,
            0.015,
          );
        }
        if (j % 2 === 0) {
          mesh(g, tube, white, side * 6, 1.9, z, 0.046, 1.7, 0.046);
          mesh(g, sphere, coral, side * 6, 2.84, z, 1.63, 0.26, 1.63);
        }
      }
    }
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = -1 + i * 4.3;
        mesh(g, tube, navy, 4.45 * side, 2.08, z, 0.048, 4.16, 0.048);
        mesh(g, cube, navy, 4.15 * side, 4.13, z, 0.63, 0.084, 0.091);
        mesh(g, tube, navy, 3.86 * side, 3.98, z, 0.22, 0.24, 0.22);
        glow(
          mesh(g, sphere, 0xffdb8c, 3.86 * side, 3.82, z, 0.19, 0.137, 0.19),
          2.81,
        );
      }
    }
    for (let row = 0; row < 3; row++) {
      const z = 1 + row * 6.4;
      for (let j = -12; j <= 12; j++) {
        const x = j * 0.74,
          y = 5.6 + 0.014 * x * x;
        mesh(g, cube, navy, x, y, z, 0.76, 0.03, 0.03).rotation.z = 0.028 * x;
        glow(
          mesh(g, sphere, 0xffdf8e, x, y - 0.102, z, 0.064, 0.086, 0.064),
          1.04,
        );
      }
    }
    for (const side of [-1, 1]) {
      for (let j = 0; j < 9; j++) {
        const t = 0.102 + j * 0.1,
          b = t * PI * 4.7;
        const band = new T.Mesh(
          new T.TorusGeometry(0.728, 0.042, 5, 22),
          surfaces.get(white),
        );
        band.position.set(
          side * (1.18 + Math.min(1, t * 6) * (2.7 + 2.72 * sin(b))),
          1.06 + t * 19,
          -2.96 - t * 1.1 + cos(b) * 2.13,
        );
        const tangent = new T.Vector3(
          side *
            (Math.min(1, t * 6) * 2.72 * cos(b) * PI * 4.7 +
              (t < 1 / 6 ? 6 * (2.7 + 2.72 * sin(b)) : 0)),
          19,
          -1.1 - sin(b) * 2.13 * PI * 4.7,
        );
        band.quaternion.setFromUnitVectors(
          new T.Vector3(0, 0, 1),
          tangent.normalize(),
        );
        g.add(band);
      }
    }
    const arch = [];
    for (let j = 0; j <= 32; j++)
      arch.push(
        new T.Vector3(3 * cos((j * PI) / 32), 5 * sin((j * PI) / 32), 0.64),
      );
    mesh(
      g,
      new T.TubeGeometry(new T.CatmullRomCurve3(arch), 44, 0.23, 10, false),
      white,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    mesh(g, cube, white, 0, 20.6, -3, 19, 1.16, 10);
    sign(g, "Wonder of the Seas", 0, 19.72, 2.12, 13, 2.1);
  }
  if (s.name === "Central Park") {
    for (const a of [-1, 1]) {
      const canopy = mesh(
        section,
        cube,
        0x50b5dc,
        0.3,
        2.14,
        -5 + a * 1.22,
        11,
        0.1,
        3.5,
      );
      canopy.rotation.x = a * 0.79;
      for (let j = -5; j <= 5; j++)
        mesh(
          section,
          cube,
          white,
          j,
          0.0 + 2.21,
          -5 + a * 1.22,
          0.087,
          0.11,
          3.55,
        ).rotation.x = a * 0.79;
    }
  }
}
// A small-scale exterior for the orbit view. Length runs along the X axis.
function exterior(scene) {
  const hull = group(scene);
  const box = (...a) => mesh(hull, cube, ...a);
  const round = (...a) => mesh(hull, sphere, ...a);
  round(white, 0, 0.82, 0, 38.7, 4.65, 7.36);
  round(white, 33, 1.2, 0, 5.08, 2.71, 6.48);
  box(white, 0, 1.94, 0, 68, 6.22, 13);
  for (const a of [-1, 1]) {
    for (let i = 0; i < 10; i++) {
      const y = 1.2 + i * 0.81;
      box(0x124766, 0, y, a * 6.55, 68, 0.64, 0.15);
      box(white, 0, y + 0.39, a * 6.55, 68, 0.12, 0.41);
      if (i > 2) box(0x4b95ac, 8, y, a * 3.87, 51, 0.58, 0.13);
    }
    for (let j = -33; j <= 33; j++) box(white, j, 5, a * 6.69, 0.05, 7.5, 0.07);
    for (let j = -6; j <= 6; j++)
      round(0xffad16, j * 4.9, 2.37, a * 6.78, 2.28, 0.48, 0.51);
    box(white, 0, 6.62, a * 5.41, 68, 4.41, 2.97);
    box(0xeeb164, 0, 8.91, a * 5.41, 68, 0.17, 3);
    for (const x of [-17, -7, 5])
      box(0x06c8e8, x, 9.04, a * 5.27, 5, 0.11, 1.8);
    for (let j = -17; j < 15; j++)
      box(j % 2 ? coral : gold, j * 1.8, 9.1, a * 6.49, 0.69, 0.11, 0.52);
    round(white, 34.2, 4, a * 5.1, 2.4, 4.46, 1.61);
  }
  box(white, -26, 6.72, 0, 16, 4.48, 12.8);
  round(white, -33, 6.2, 0, 6.68, 3.46, 6.71);
  round(0x89c6db, -32, 8.47, 0, 5.3, 1.9, 5.7);
  box(white, 12, 9.5, 0, 8, 1.1, 13.5);
  for (const a of [-1, 1]) {
    box(navy, 12, 11, a * 2.21, 4.36, 2.4, 2);
    box(white, 12, 12.21, a * 2.21, 4.72, 0.32, 2.35);
    round(white, -22, 10, a * 3.6, 1.25, 1.25, 1.25);
  }
  box(white, 25, 8.5, 0, 13, 0.81, 13.5);
  box(blue, 25, 9, 4, 8, 0.16, 4);
  round(0x82d0ec, 34, 4, 0, 4.6, 1.7, 5.44);
  for (let j = -11; j < 6; j++)
    round(0x43935e, j, 5 + cos(j) * 0.36, 1.44 * sin(j), 1.46, 1.15, 1.23);
  for (const a of [-1, 1]) {
    const points = [];
    for (let i = 0; i < 60; i++)
      points.push(
        new T.Vector3(
          30 + cos(i * 0.21) * 1.7,
          4 + i * 0.09,
          a * (1.42 + sin(i * 0.21)),
        ),
      );
    mesh(
      hull,
      new T.TubeGeometry(new T.CatmullRomCurve3(points), 74, 0.27, 8, false),
      0xbb258d,
      0,
      0,
      0,
      1,
      1,
      1,
    );
  }
  batch(hull);
  return hull;
}
const enclosed = (n) => ![6, 8, 15, 16].includes(n);
function buildLobby(level, deck) {
  const hall = group(level, -10.75);
  hall.rotation.y = PI / 2;
  const box = (...args) => mesh(hall, cube, ...args);
  box(navy, 0, -0.36, -5, 11, 0.7, 10);
  box(white, 0, 5, -5, 11, 0.24, 10);
  box(white, 0, 2.5, -10, 11, 5, 0.3);
  for (const side of [-1, 1]) {
    box(white, side * 5.35, 2.5, -5, 0.3, 5, 10);
    box(wood, side * 5.14, 0.68, -5, 0.17, 1.36, 10);
    box(gold, side * 5.04, 1.4, -5, 0.06, 0.07, 10);
    box(gold, side * 4.3, 0.012, -5, 0.09, 0.03, 10);
    glow(box(white, side * 2, 4.82, -4, 1.4, 0.12, 4), 1.6);
  }
  box(wood, -2.1, 2, -9.45, 5.9, 4, 0.85);
  box(navy, -2.1, 1.68, -8.95, 3.6, 3.36, 0.2);
  for (const side of [-1, 1]) {
    box(0xa9bac5, -2.1 + side * 0.82, 1.56, -8.8, 1.59, 3.12, 0.13);
    box(gold, -2.1 + side * 1.76, 1.68, -8.78, 0.08, 3.36, 0.12);
    box(gold, 0.22, 1.47 + side * 0.15, -8.96, 0.14, 0.14, 0.15);
  }
  sign(hall, "Elevator  ·  " + deck.number, -2.1, 3.72, -8.75, 3.56, 0.67);
  for (let i = 0; i < 11; i++) {
    const h = (i + 1) * 0.23;
    box(wood, 3, h / 2, -6.6 - i * 0.29, 3, h, 0.3);
    box(gold, 3, h, -6.46 - i * 0.29, 3, 0.045, 0.04);
  }
  for (const x of [1.5, 4.5])
    box(navy, x, 2.29, -8.06, 0.09, 0.1, 4.06).rotation.x = 0.67;
  sign(hall, "Stairs", 3, 3.9, -8.66, 2.86, 0.62);
  sign(hall, "Elevator  •  Stairs", 0, 4.21, 0.1, 5.7, 0.92);
  batch(hall);
}
// View from the entrance: dressing table on the left, bed to the right,
// seating at the far end and an uninterrupted path down the middle.
function furnishCabin({ box, ball, pole }, balcony) {
  const walnut = 0x553729,
    linen = 0xfffcf3,
    sand = 0xcdb79c,
    brass = 0xc59342,
    ochre = 0xce792e,
    slate = 0x345364;
  box(0x978579, 0, 0.017, -4.92, 13.2, 0.032, 5.94);
  box(0xc0ab92, 0, 0.04, -4.58, 4.7, 0.024, 4.93);
  for (const x of [-2.22, 2.22]) box(sand, x, 0.057, -4.58, 0.06, 0.018, 4.92);
  // Padded headboard, folded duvet and two pairs of pillows.
  box(walnut, 6.43, 2, -3.72, 0.24, 4, 3.5);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      box(sand, 6.24, 1.09 + j * 0.86, -2.69 - i * 0.7, 0.17, 0.838, 0.68);
  box(walnut, 4.31, 0.32, -3.75, 3.86, 0.56, 2.5);
  box(linen, 4.25, 0.73, -3.75, 3.92, 0.38, 2.59);
  box(0xf5ece2, 3.77, 0.98, -3.75, 3.04, 0.21, 2.65);
  box(linen, 4.88, 1.11, -3.75, 0.46, 0.11, 2.65);
  for (const side of [-1, 1]) {
    const z = -3.75 + side * 0.62;
    ball(linen, 5.76, 1.22, z, 0.37, 0.47, 0.65).rotation.z = -0.26;
    ball(brass, 5.38, 1.18, z, 0.23, 0.34, 0.49).rotation.z = -0.22;
    for (const h of [1.66, 2.18])
      glow(ball(0xffe598, 6.03, h, -3.75 + side * 1.49, 0.16, 0.13, 0.13), 1.2);
  }
  // Walnut vanity with a round, illuminated mirror and stool.
  box(walnut, -4.45, 2, -3.56, 0.22, 4, 3.05);
  box(walnut, -5.5, 2, -2.12, 2.15, 4, 0.28);
  box(sand, -3.87, 0.95, -3.56, 1.13, 0.13, 2.97);
  for (const z of [-2.2, -4.9]) box(walnut, -3.88, 0.49, z, 1.05, 0.95, 0.12);
  glow(ball(0xffdd92, -4.29, 2.06, -3.57, 0.1, 0.92, 0.92), 1.25);
  ball(0x9eb6bf, -4.23, 2.06, -3.57, 0.11, 0.85, 0.85);
  pole(walnut, -2.93, 0.29, -3.52, 0.26, 0.52, 0.26);
  pole(sand, -2.93, 0.59, -3.52, 0.45, 0.19, 0.45);
  // Hospitality tray and coffee service.
  box(walnut, -3.87, 1.04, -4.61, 0.86, 0.06, 0.57);
  for (const x of [-4.07, -3.72]) {
    pole(linen, x, 1.09, -4.61, 0.156, 0.032, 0.156);
    pole(linen, x, 1.205, -4.61, 0.112, 0.22, 0.112);
    pole(walnut, x, 1.318, -4.61, 0.092, 0.012, 0.092);
  }
  for (const z of [-2.34, -4.8]) box(brass, -3.32, 0.8, z, 0.07, 0.09, 0.23);
  // Lounge, cocktail table, framed seascape and folded drapes.
  box(sand, 4.24, 0.4, -6.98, 3.84, 0.7, 1.47);
  box(sand, 4.24, 1.04, -7.55, 3.84, 1.06, 0.37);
  for (const x of [3.03, 4.24, 5.45]) {
    box(linen, x, 0.81, -6.82, 1.17, 0.25, 1.15);
    ball(
      x === 4.24 ? slate : ochre,
      x,
      1.23,
      -7.13,
      0.48,
      0.4,
      0.19,
    ).rotation.x = -0.21;
  }
  box(walnut, 4.2, 2.66, -7.8, 2.96, 1.44, 0.08);
  box(0xa4d6de, 4.2, 2.66, -7.74, 2.82, 1.31, 0.05);
  box(slate, 4.2, 2.33, -7.69, 2.82, 0.5, 0.05);
  ball(0xffcd78, 4.92, 2.87, -7.67, 0.21, 0.21, 0.04);
  box(walnut, -3.27, 0.58, -6.84, 1.64, 0.29, 1.26);
  for (const x of [-3.97, -2.57]) box(brass, x, 0.31, -6.84, 0.065, 0.6, 1.07);
  pole(slate, -3.18, 0.91, -6.83, 0.148, 0.38, 0.148);
  for (const side of [-1, 1]) {
    ball(
      0x577951,
      -3.18 + side * 0.1,
      1.22,
      -6.83,
      0.074,
      0.26,
      0.079,
    ).rotation.z = -side * 0.58;
    box(ochre, -4.87, 0.93, -6.63 + side * 0.76, 1.31, 0.47, 0.16);
    box(sand, 4.24 + side * 1.9, 0.82, -6.98, 0.21, 0.71, 1.49);
  }
  box(ochre, -4.87, 0.52, -6.63, 1.31, 0.83, 1.61);
  box(ochre, -5.46, 1.03, -6.63, 0.36, 1.21, 1.61);
  for (const x of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      pole(
        i % 2 ? walnut : sand,
        x * (1.78 + i * 0.11),
        1.97,
        -6.62,
        0.091,
        3.94,
        0.14,
      );
    glow(box(0xffdf94, x * 2.38, 3.9, -4.81, 0.1, 0.08, 4.96), 1.3);
  }
  for (const z of [-2.4, -7.24]) box(0xffdf94, 0, 3.9, z, 4.82, 0.08, 0.12);
  if (!balcony) {
    box(walnut, 0, 1.98, -7.74, 3.44, 3.96, 0.18);
    for (const x of [-0.83, 0.83])
      box(0x846149, x, 1.98, -7.62, 1.61, 3.85, 0.08);
  }
}
function buildStop(root, s, deck) {
  const section = group(root, s.x / 20, 0, 0);
  let g = section;
  const box = (...a) => mesh(g, cube, ...a),
    ball = (...a) => mesh(g, sphere, ...a),
    pole = (...a) => mesh(g, tube, ...a);
  const t = s.type,
    n = s.number,
    accent = [coral, mint, blue, 0xb64371][(s.x / 430) % 4];
  const inside = enclosed(n);
  if (s.primary) {
    box(inside ? 0xbd7361 : 0xe2ac73, 0, -0.36, 0, 21.51, 0.7, 24);
    flooring(section, inside, n === 8);
    for (const side of [-1, 1]) {
      if (s === deck.stops[0]) box(white, -10.65, 4, side * 8.6, 0.24, 8, 6.9);
      if (inside) {
        if (
          deck.sections[s.x / 430].some(
            (stop) => stop.facing === -side && stop.balcony,
          )
        )
          continue;
        box(white, 0, 4, side * 11.7, 21.51, 8, 0.42);
        box(wood, 0, 0.82, side * 11.44, 21.51, 1.64, 0.12);
        box(gold, 0, 1.66, side * 11.42, 21.51, 0.08, 0.14);
        continue;
      }
      const z = 11.85 * side;
      for (let i = -5; i <= 5; i++)
        pole(white, i * 2, 0.59, z, 0.047, 1.18, 0.047);
      for (const y of [0.28, 0.68, 1.16])
        box(y > 1 ? wood : white, 0, y, z, 21.52, 0.074, 0.095);
    }
    if (s.x === deck.stops.at(-1).x && ![15, 16].includes(n)) {
      box(
        white,
        10.62,
        n === 6 || n === 8 ? 11 : 4,
        0,
        0.26,
        n === 6 || n === 8 ? 22 : 8,
        24,
      );
      sign(section, "Forward lobby  →", 10.45, 3, 0, 5, 0.94).rotation.y =
        -PI / 2;
    } else if (s.x === deck.stops.at(-1).x) {
      const end = 10.56;
      for (let j = -4; j <= 4; j++)
        pole(white, end, 0.56, j * 2.32, 0.05, 1.12, 0.05);
      for (const y of [0.28, 0.68, 1.12])
        box(y > 1 ? wood : white, end, y, 0, 0.09, 0.08, 23.8);
    }
  }
  g = group(section, 0, 0, -2 * s.facing);
  if (s.facing === -1) g.rotation.y = PI;
  if ((n === 6 || n === 8) && s.primary) courtyard(section, s);
  if (inside) {
    if (s.balcony) {
      // Recess the balcony into the hull, with solid partitions on both sides.
      box(white, 0, 6, -9.65, 21.5, 4, 0.45);
      for (const side of [-1, 1]) {
        box(white, side * 6.4, 2, -9.65, 8.7, 4, 0.45);
        box(white, side * 2.05, 2, -8.14, 0.23, 4, 3.44);
      }
      box(wood, 0, 0.018, -8.1, 4, 0.045, 3.5);
      for (let i = -4; i <= 4; i++)
        box(white, 0.5 * i, 0.62, -9.72, 0.065, 1.24, 0.065);
      for (const h of [0.32, 0.72, 1.22])
        box(h > 1 ? wood : white, 0, h, -9.72, 4.1, 0.085, 0.1);
    } else box(white, 0, 4, -9.65, 21.5, 8, 0.45);
    for (let j = -3; j <= 3; j++) {
      box(0x32647c, j * 3, 5.8, -9.38, 2.4, 2, 0.16);
      box(white, j * 3, 4.72, -8.95, 2.8, 0.19, 1.1);
      box(blue, j * 3, 5.17, -8.41, 2.65, 0.75, 0.06);
    }
    if (inside && s.primary) {
      box(white, 0, 7.9, 2, 21.5, 0.3, 24).castShadow = false;
      for (let j = -2; j <= 2; j++)
        box(gold, j * 4, 7.7, 0, 0.23, 0.16, 19.7).castShadow = false;
    }
  }
  function palm(x, z) {
    pole(white, x, 0.4, z, 0.68, 0.81, 0.68);
    pole(wood, x, 2.33, z, 0.131, 3.48, 0.131);
    for (let j = 0; j < 9; j++) {
      const a = j * 2.4;
      const leaf = ball(
        j % 2 ? 0x249859 : 0x75bf49,
        x + cos(a),
        4.18 + (j % 3) * 0.14,
        z + sin(a),
        1.58,
        0.137,
        0.36,
      );
      leaf.rotation.order = "YXZ";
      leaf.rotation.y = -a;
      leaf.rotation.z = -0.21 + (j % 3) * 0.18;
    }
  }
  if (!inside) {
    palm(-9, -6.2);
    palm(9, -6.2);
  }
  for (const a of [-1, 1]) {
    pole(navy, 9.9 * a, 2.04, -0.97, 0.064, 4.1, 0.064);
    glow(ball(white, 9.9 * a, 4.14, -0.97, 0.238, 0.294, 0.238), 3);
  }
  if (s.name === "Ultimate Abyss exit" || s.name === "Central Park") {
    // Landmarks above occupy the central space.
  } else if (t === "pool") {
    box(white, 0, 0.037, -3.7, 12, 0.11, 7.8);
    water(g);
    for (const side of [-1, 1]) {
      for (let j = -11; j <= 11; j++)
        box(
          j % 2 ? 0x21648b : 0x72b8ce,
          j * 0.5,
          0.104,
          -3.7 + side * 3.79,
          0.47,
          0.018,
          0.122,
        );
      for (const rail of [3.21, 3.96]) {
        const arch = new T.CatmullRomCurve3([
          new T.Vector3(rail * side, 0.1, 0.75),
          new T.Vector3(rail * side, 0.89, 0.45),
          new T.Vector3(rail * side, 0.88, -0.16),
          new T.Vector3(rail * side, 0.12, -0.44),
        ]);
        mesh(
          g,
          new T.TubeGeometry(arch, 20, 0.052, 8, false),
          0xecf6ff,
          0,
          0,
          0,
          1,
          1,
          1,
        );
      }
      for (let j = 0; j < 2; j++)
        box(white, side * 3.58, 0.32 + 0.24 * j, -0.415, 0.78, 0.061, 0.071);
    }
    for (const a of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        for (let k = 0; k < 3; k++)
          box(
            white,
            a * (6.61 + k * 0.14),
            0.587,
            -1.2 - j * 1.5,
            0.063,
            0.035,
            1.01,
          );
        pole(
          white,
          a * 8.21,
          0.694,
          -1.2 - j * 1.5,
          0.121,
          0.82,
          0.121,
        ).rotation.x = PI / 2;
        box(white, 7.5 * a, 0.29, -1.2 - j * 1.5, 2.38, 0.34, 1.08);
        box(j % 2 ? blue : gold, 7.5 * a, 0.5, -1.2 - j * 1.5, 2.27, 0.149, 1);
        box(
          j % 2 ? blue : gold,
          8.56 * a,
          0.86,
          -1.2 - j * 1.5,
          0.14,
          0.93,
          1,
        ).rotation.z = -a * 0.39;
      }
      pole(white, 7.43 * a, 1.4, -5.44, 0.07, 2.8, 0.07);
      for (let j = 0; j < 12; j++) {
        const b = (j * PI) / 6;
        const panel = ball(
          j % 2 ? white : coral,
          7.43 * a + 0.92 * cos(b),
          2.88,
          -5.44 + 0.92 * sin(b),
          1.13,
          0.18,
          0.55,
        );
        panel.rotation.order = "YXZ";
        panel.rotation.y = -b;
        panel.rotation.z = -0.22;
      }
      pole(white, a * 3.65, 1.75, -8, 0.084, 3.5, 0.084);
    }
    sign(g, s.name, 0, 3.35, -8, 7.8, 1.42);
  } else if (t === "slide" || s.name === "The Perfect Storm") {
    for (const a of [-1, 1]) {
      const points = [];
      for (let j = 0; j <= 64; j++) {
        const b = j / 8;
        points.push(
          new T.Vector3(
            4 * cos(b + a * 0.46),
            6 - j * 0.082,
            -4 + 2 * sin(b + a * 0.46),
          ),
        );
      }
      const geo = new T.TubeGeometry(
        new T.CatmullRomCurve3(points),
        70,
        0.55,
        12,
        false,
      );
      mesh(g, geo, a === 1 ? coral : gold, 0, 0, 0, 1, 1, 1);
      pole(white, 3 * a, 2.52, -4, 0.15, 5, 0.15);
    }
    sign(g, s.name, 0, 3, -1.2, 6, 1.06);
  } else if (t === "ride") {
    const base = g;
    const carousel = group(root, s.x / 20, 0, -7);
    root.userData.carousel = carousel;
    g = group(carousel, 0, 0, 5);
    pole(coral, 0, 0.225, -5, 3.66, 0.45, 3.66);
    pole(gold, 0, 2.4, -5, 0.42, 4.8, 0.42);
    pole(coral, 0, 4.01, -5, 3.8, 0.35, 3.8);
    for (let j = 0; j < 9; j++) {
      const x = 2.85 * cos(j * 0.698),
        z = -5 + 2.85 * sin(j * 0.698);
      pole(gold, x, 2, z, 0.067, 4, 0.067);
      ball(white, x, 1.5, z, 0.59, 0.33, 0.266);
      ball(white, x + 0.44, 1.88, z, 0.233, 0.414, 0.23);
    }
    batch(carousel);
    g = base;
    sign(g, s.name, 0, 4.24, -1, 5, 1);
  } else if (t === "sport") {
    if (s.name === "Sports Court") {
      box(blue, 0, 0.03, -4, 13, 0.06, 8);
      box(white, 0, 0.07, -4, 0.09, 0.02, 8);
      for (const a of [-1, 1]) {
        pole(navy, a * 5, 1.55, -6, 0.08, 3, 0.08);
        box(white, a * 5, 3, -6, 2.38, 1.46, 0.17);
        box(coral, a * 5, 2.58, -5.63, 0.94, 0.09, 0.62);
        ball(0xf87827, a * 4, 0.32, -4, 0.32, 0.32, 0.32);
      }
    } else if (s.name === "Wonder Dunes") {
      ball(0x61b948, 0, 0.04, -4, 6, 0.19, 3.55);
      pole(navy, 3, 1.1, -5, 0.046, 2.2, 0.046);
      box(coral, 3.48, 2, -5, 0.97, 0.52, 0.063);
      pole(navy, 3, 0.21, -5, 0.18, 0.03, 0.18);
      ball(white, -3, 0.29, -3, 0.103, 0.103, 0.103);
      for (let i = 0; i < 8; i++)
        ball(0xd7c296, 4 * cos(i), 0.23, -4 + sin(i) * 2.5, 0.5, 0.31, 0.44);
    } else if (s.name === "FlowRider") {
      box(blue, 0, 1, -4.4, 10, 0.42, 7.62).rotation.x = 0.27;
      for (const side of [-1, 1])
        box(gold, side * 4.94, 1.31, -4.4, 0.41, 0.88, 7.62).rotation.x = 0.27;
      for (let i = 0; i < 38; i++) {
        const z = sin(i * 73) * 3.34;
        ball(
          i % 2 ? white : mint,
          cos(i * 5) * 4,
          1.26 - z * 0.276,
          -4.4 + z,
          0.24,
          0.095,
          0.56,
        ).rotation.x = 0.28;
      }
      ball(coral, 0, 1.58, -5.1, 1.62, 0.15, 0.53);
    } else if (
      s.name === "Rock Climbing Wall" ||
      s.name === "Wonder Playscape"
    ) {
      box(0x597188, 0, 3.6, -6.12, 11, 7.22, 0.83);
      for (let i = 0; i < 50; i++)
        ball(
          [gold, mint, coral][i % 3],
          (i % 10) - 4.53,
          0.63 + Math.floor(i / 10) * 1.26 + 0.39 * sin(i),
          -5.63,
          0.24,
          0.134,
          0.18,
        );
      sign(g, s.name, 0, 7, -5.56, 6, 1);
    } else if (s.name === "Zip Line") {
      for (const side of [-1, 1])
        pole(white, side * 8, 2.91, -4, 0.2, 5.82, 0.2);
      box(navy, 0, 5.67, -4, 16, 0.08, 0.08).rotation.z = 0.02;
      for (const side of [-1, 1])
        pole(navy, side * 0.38, 4.94, -4, 0.044, 1.55, 0.044);
      box(gold, 0, 4.2, -4, 1.55, 0.12, 0.16);
    } else if (s.name === "Fitness Center") {
      for (const x of [-4, 0, 4]) {
        box(navy, x, 0.27, -4, 1.6, 0.32, 3.1);
        for (const a of [-1, 1])
          pole(white, x + a * 0.75, 1, -5, 0.065, 1.6, 0.065);
        box(blue, x, 1.71, -5, 1.61, 0.71, 0.19);
      }
    } else {
      box(
        s.name === "Running Track" ? coral : 0xa9e8f6,
        0,
        0.03,
        -4,
        17,
        0.06,
        7,
      );
      for (let i = 0; i < 4; i++)
        box(white, 0, 0.08, -6.4 + i * 1.6, 17, 0.02, 0.063);
    }
    if (!["Rock Climbing Wall", "Wonder Playscape"].includes(s.name))
      sign(g, s.name, 0, 3, -7.8, 6, 1.23);
  } else {
    const room = t === "room" || t === "spa",
      show = t === "show";
    if (s.balcony) {
      for (const side of [-1, 1]) {
        box(white, side * 4.52, 2, -8, 4.96, 4, 0.3);
        box(navy, side * 2.05, 1.7, -6.56, 0.14, 3.4, 0.23);
      }
      box(navy, 0, 3.67, -6.56, 4.2, 0.7, 0.26);
    } else box(room ? 0x7cb9c9 : navy, 0, 2, -8, 14, 4, 0.3);
    box(white, 0, 4.2, -5, 14.6, 0.35, 7);
    if (t !== "room")
      for (let j = -7; j <= 7; j++)
        box(
          j % 2 ? accent : white,
          j * 0.95,
          3.93,
          -1.58,
          0.95,
          0.62,
          1.42,
        ).rotation.x = 0.21;
    for (const a of [-1, 1]) {
      box(white, 6.72 * a, 2, -4.93, 0.33, 4, 6);
      pole(white, 6.5 * a, 2, -1.83, 0.15, 4, 0.15);
    }
    sign(g, s.name, 0, 4.37, -0.78, 7.2, 1.32);
    if (t !== "room")
      for (const x of [-4.6, 0, 4.6]) {
        pole(navy, x, 3.68, -3.1, 0.025, 0.67, 0.025);
        pole(gold, x, 3.27, -3.1, 0.29, 0.23, 0.29);
        glow(ball(white, x, 3.13, -3.1, 0.187, 0.09, 0.187), 1.65);
      }
    if (t === "room") {
      for (const side of [-1, 1]) {
        box(white, side * 4, 2, -1.83, 5.44, 4, 0.28);
        box(wood, side * 4, 0.63, -1.65, 5.44, 1.26, 0.1);
        box(gold, side * 4, 1.3, -1.59, 5.44, 0.06, 0.08);
        box(navy, side * 1.32, 1.62, -1.65, 0.14, 3.24, 0.38);
      }
      box(white, 0, 3.61, -1.83, 2.6, 0.82, 0.28);
      box(navy, 0, 3.22, -1.65, 2.8, 0.16, 0.38);
      const door = group(g, 0, 0, -1.85);
      root.userData.door = door;
      const panel = (...args) => {
        mesh(door, cube, ...args).castShadow = false;
      };
      panel(wood, 0, 1.56, 0, 2.56, 3.12, 0.14);
      for (const side of [-1, 1]) {
        panel(0x89432e, 0, 1.58, side * 0.08, 2.16, 2.72, 0.04);
        panel(gold, 0.92, 1.46, side * 0.14, 0.14, 0.46, 0.08);
        panel(gold, 0.8, 1.48, side * 0.21, 0.36, 0.07, 0.1);
      }
    }
    if (t === "room") furnishCabin({ box, ball, pole }, s.balcony);
    else if (room) {
      box(wood, -2, 0.35, -6, 4, 0.66, 3.6);
      box(white, -2, 0.77, -6, 4, 0.39, 3.6);
      box(mint, -2, 1, -5.36, 4.08, 0.14, 2.41);
      for (let j = 0; j < 2; j++)
        ball(white, -3 + j * 1.95, 1.07, -7, 0.8, 0.21, 0.432);
      for (const side of [-1, 1]) {
        const x = -2 + side * 2.78;
        box(wood, x, 0.48, -7.04, 1.32, 0.94, 1.13);
        box(0xffd896, x, 0.68, -6.45, 1.16, 0.29, 0.07);
        pole(gold, x, 1.28, -7, 0.07, 0.66, 0.07);
        glow(pole(0xffe2a2, x, 1.67, -7, 0.36, 0.48, 0.36), 1.45);
      }
      box(white, -2, 1.08, -4.87, 4.12, 0.04, 0.23);
      if (!s.balcony) {
        box(wood, 4, 1.56, -7.7, 2.5, 3.12, 0.28);
        ball(gold, 4.8, 1.42, -7.5, 0.11, 0.11, 0.11);
      }
    } else if (s.name === "Spotlight Karaoke") {
      box(0x48245c, 0, 0.24, -6.2, 12, 0.48, 3.44);
      box(gold, 0, 0.41, -4.46, 12, 0.074, 0.08);
      for (let j = -8; j <= 8; j++) {
        pole(j % 2 ? 0x9c214d : 0xc73354, j * 0.76, 2.04, -7.41, 0.48, 4, 0.43);
        glow(ball(gold, j * 0.68, 0.38, -4.36, 0.08, 0.08, 0.08), 0.86);
      }
      sign(g, "★  SPOTLIGHT  ★", 0, 2.34, -6.77, 6.7, 1.36, "#5b1857");
      for (const side of [-1, 1]) {
        box(navy, side * 4.85, 1.38, -5.22, 1.24, 1.88, 0.91);
        for (const y of [0.98, 1.81]) {
          ball(0x1c1529, side * 4.85, y, -4.75, 0.385, 0.385, 0.078);
          ball(0x754473, side * 4.85, y, -4.674, 0.156, 0.156, 0.04);
        }
      }
    } else if (t === "game") {
      for (let j = -2; j <= 2; j++) {
        const x = j * 2.24;
        box(j % 2 ? coral : blue, x, 1.26, -5.9, 1.73, 2.54, 1.34);
        box(navy, x, 1.69, -5.19, 1.47, 1.1, 0.12);
        glow(
          box(j % 2 ? 0xff5bac : mint, x, 2.38, -5.19, 1.4, 0.19, 0.18),
          1.45,
          j % 2 ? [1, 0.14, 0.45] : [0.12, 0.85, 1],
        );
        for (let i = 0; i < 3; i++)
          pole(
            [gold, coral, blue][i],
            x + 0.18 + i * 0.19,
            1.25,
            -4.88,
            0.077,
            0.074,
            0.077,
          );
        cabinetScreen(g, x, j + 2);
        sign(
          g,
          ["CORAL", "STAR", "TIDE", "SURF", "REEF"][j + 2],
          x,
          2.36,
          -5.064,
          1.36,
          0.256,
          j % 2 ? "#8a2146" : "#084659",
        );
        box(navy, x, 0.64, -5.206, 0.56, 0.51, 0.073);
        box(gold, x, 0.72, -5.154, 0.19, 0.039, 0.05);
        box(gold, x, 1.12, -5.03, 1.8, 0.21, 0.68);
        ball(coral, x - 0.42, 1.36, -4.9, 0.123, 0.16, 0.123);
      }
    } else if (show) {
      box(wood, 0, 0.32, -5, 13, 0.64, 5);
      for (let j = -5; j <= 5; j++) pole(0xa61c47, j, 2, -7, 0.65, 4, 0.31);
      for (const a of [-1, 1]) box(navy, 5 * a, 1.72, -3, 1.4, 2.3, 0.81);
      pole(white, 0, 1.48, -3, 0.045, 1.7, 0.045);
      ball(navy, 0, 2.31, -3, 0.13, 0.13, 0.13);
    } else {
      box(accent, 0, 0.64, -3.84, 10.5, 1.28, 1.1);
      box(wood, 0, 1.32, -3.84, 10.9, 0.14, 1.34);
      for (let j = -2; j <= 2; j++) {
        pole(navy, j * 2, 0.41, -2.38, 0.075, 0.82, 0.075);
        pole(coral, j * 2, 0.88, -2.38, 0.385, 0.18, 0.385);
        pole(white, j * 2, 1.44, -3.69, 0.356, 0.065, 0.356);
        ball(
          t === "food" ? gold : mint,
          j * 2,
          1.59,
          -3.69,
          0.213,
          0.164,
          0.182,
        );
      }
      for (let i = 0; i < 2; i++) {
        const y = 1.7 + i * 1.12;
        box(wood, 0, y, -7.36, 11, 0.13, 0.68);
        box(gold, 0, y + 0.071, -7.01, 11, 0.046, 0.036);
        for (let j = -9; j <= 9; j++) {
          const x = j * 0.545,
            h = 0.41 + 0.12 * cos(j * 4 + i);
          pole(
            [0x237d5c, coral, 0x287296, gold][(j + 9 + i) % 4],
            x,
            y + 0.07 + h / 2,
            -7.36,
            0.132,
            h,
            0.132,
          );
          pole(white, x, y + 0.24, -7.36, 0.137, 0.13, 0.137);
          pole(0x418c76, x, y + 0.13 + h, -7.36, 0.061, 0.18, 0.061);
          pole(gold, x, y + 0.228 + h, -7.36, 0.071, 0.05, 0.071);
        }
      }
      for (let i = -20; i <= 20; i++)
        box(0x854924, i * 0.25, 0.64, -3.28, 0.054, 1.15, 0.06);
      box(gold, 0, 1.19, -3.24, 10.51, 0.055, 0.055);
      box(gold, 0, 0.16, -3.24, 10.51, 0.055, 0.055);
      for (const x of [-3.8, 3.8]) {
        pole(0x269697, x, 1.64, -3.76, 0.16, 0.48, 0.16);
        for (let k = -2; k <= 2; k++)
          ball(
            0x539549,
            x + k * 0.064,
            1.97,
            -3.76,
            0.081,
            0.252,
            0.077,
          ).rotation.z = -k * 0.38;
      }
      const staff = person(g, "crew");
      staff.g.position.set(1, 0, -5.32);
    }
  }
  batch(section);
}
function release(root) {
  root.traverse((o) => {
    if (o.isInstancedMesh) {
      o.dispose();
      o.material.dispose();
    }
    if (o.material?.map && o.material.isMeshBasicMaterial) {
      o.material.map.dispose();
      o.material.dispose();
    }
    if (o.geometry && ![cube, tube, sphere].includes(o.geometry))
      o.geometry.dispose();
  });
  root.removeFromParent();
}
export function createShip(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(60, 1, 0.06, 360);
  scene.fog = new T.FogExp2(0xb9eeff, 0.016);
  const updateLight = illuminate(scene, renderer);
  const ocean = water(scene, true);
  const sky = group(scene);
  for (let i = 0; i < 21; i++) {
    for (let j = 0; j < 4; j++)
      mesh(
        sky,
        sphere,
        white,
        65 * cos(i * 5) + j * 2.5,
        9 + (i % 5) * 2 + sin(j * 2),
        65 * sin(i * 5),
        3.8,
        1.84 + (j % 2),
        3.5,
      );
  }
  batch(sky, false);
  let level, deck, cast, actors, hull;
  const segments = new Map();
  return function draw(world) {
    const { player: p, people, time, yaw, pitch } = world;
    const n = world.deck.number;
    updateLight(world, enclosed(n));
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      r = Math.min(devicePixelRatio, 1.65, Math.sqrt(1250000 / (w * h)));
    if (
      canvas.width !== Math.floor(w * r) ||
      canvas.height !== Math.floor(h * r)
    ) {
      renderer.setPixelRatio(r);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < h ? 72 : 59;
      camera.updateProjectionMatrix();
    }
    if (level) level.visible = !world.overview;
    if (hull) hull.visible = world.overview;
    if (actors)
      for (const a of actors) a.g.visible = a.shadow.visible = !world.overview;
    if (world.overview) {
      hull ??= exterior(scene);
      ocean.position.x = sky.position.x = 0;
      scene.fog.density = 0.005;
      const d = w < h ? 108 : 75,
        angle = world.orbit,
        elevation = world.tilt;
      camera.position.set(
        d * cos(elevation) * sin(angle),
        d * sin(elevation) + 4,
        d * cos(elevation) * cos(angle),
      );
      camera.lookAt(0, 4, 0);
      renderer.render(scene, camera);
      return;
    }
    scene.fog.density = enclosed(n) ? 0.003 : 0.006;
    if (enclosed(n)) scene.fog.color.set(world.evening ? 0xb68477 : 0xffe7c0);
    if (deck !== world.deck) {
      if (level) release(level);
      level = group(scene);
      deck = world.deck;
      segments.clear();
      buildLobby(level, deck);
      for (const s of deck.stops) {
        const section = group(level);
        buildStop(section, s, deck);
        segments.set(s, section);
      }
    }
    const pos = p.x / 20,
      z = (p.y - 77) / 10;
    for (const [s, segment] of segments) {
      const { carousel, door } = segment.userData;
      if (carousel) carousel.rotation.y = time * 0.78;
      if (door) door.visible = p.openDoor !== s.id;
    }
    if (cast !== p.id) {
      if (actors)
        for (const a of actors) {
          release(a.g);
          a.shadow.removeFromParent();
          a.shadow.geometry.dispose();
        }
      actors = [p, ...people].map((a) => person(scene, a.id));
      cast = p.id;
    }
    ocean.position.x = sky.position.x = pos;
    sky.position.y = 0.025 * sin(time);
    for (const [i, a] of [p, ...people].entries()) {
      const { g, limbs, shadow } = actors[i];
      const x = a.x / 20,
        v = (a.y - 77) / 10;
      const swimming = deck.stops.some(
        (s) =>
          s.type === "pool" &&
          Math.abs(s.x / 20 - x) < 5.75 &&
          v * s.facing < -2 &&
          v * s.facing > -9.4,
      );
      const { cheeks, prop, glass, mic } = actors[i];
      const n = i ? 0 : world.tipsy || 0;
      const dance = world.action > 0 && world.performing;
      const sing = !i && dance === "song";
      const sip = !i && world.sip > 0;
      const beat = sin(time * (p.id === "barbra" ? 6.6 : 8.3));
      const sway = n >= 2 ? sin(time * 3.35) * (n - 1) : 0;
      const trip =
        n === 4 && a.moving ? Math.pow(Math.max(0, sin(time * 3.5)), 8) : 0;
      cheeks.visible = n > 0;
      prop.visible = !!(sip || sing);
      glass.visible = !sing;
      mic.visible = !!sing;
      const phase = dance
        ? beat
        : a.moving
          ? sin(a.stride * 0.097 + Math.max(0, n - 1) * 0.32 * sin(time * 5))
          : 0;
      g.position.set(
        x,
        (swimming ? -0.74 + 0.066 * sin(time * 4) : 0.05) +
          0.065 * Math.abs(phase) +
          (world.action && i === 0 ? 0.5 * Math.abs(sin(time * 7)) : 0),
        v,
      );
      g.rotation.y = i
        ? a.heading
        : dance || sip
          ? yaw + 0.28 * beat
          : a.heading;
      g.rotation.z = dance ? 0.24 * beat : 0.116 * sway;
      g.rotation.x = trip * 0.55;
      if (dance) g.position.y += 0.11 * Math.abs(beat);
      shadow.visible = !swimming;
      if (
        i === 0 &&
        world.action > 0 &&
        !dance &&
        world.location.type === "ride"
      ) {
        const angle = 1.396 - 0.78 * time;
        g.position.set(
          world.location.x / 20 + 2.85 * cos(angle),
          1.66,
          -7 + 2.85 * sin(angle),
        );
        g.rotation.y = 0.78 * time;
        shadow.visible = false;
      }
      shadow.position.set(x, 0.014, v);
      for (const { arm, leg, s } of limbs) {
        leg.rotation.x = phase * s * (0.58 + n * 0.074) - trip * 0.42;
        leg.rotation.z = dance ? s * 0.22 : sway * 0.073;
        arm.rotation.x = swimming ? 1.4 + s * sin(time * 5) : -0.59 * s * phase;
        arm.rotation.z =
          s * (0.15 + (world.action ? 1.5 : 0.04 * sin(time * 2))) +
          sway * 0.12 +
          s * trip * 0.86;
        if (dance) {
          arm.rotation.z = s * (1.64 + beat * 0.65 * s);
          arm.rotation.x = 0.27 * beat;
        }
        if (s === 1 && prop.visible) {
          arm.rotation.set(-1.68, 0, -0.4);
          prop.rotation.set(1.68, 0, 0);
        }
      }
    }
    let dist = (w < h ? 6.5 : 5.3) * cos(pitch);
    for (let d = 0.35; d < dist; d += 0.16) {
      const x = p.x + 20 * sin(yaw) * d,
        y = p.y + 10 * cos(yaw) * d;
      if (y < -30 || y > 184 || obstructed(deck, x, y, p.openDoor)) {
        dist = Math.max(0.08, d - 0.32);
        break;
      }
    }
    const cabin =
      world.location.type === "room" &&
      roomDepth(world.location, p) > 1.8 &&
      Math.abs(p.x - world.location.x) < 145;
    if (cabin) dist = 0.08;
    const close = dist < 1.1;
    actors[0].g.visible = !close;
    const height = close ? 1.76 : Math.min(3.72, 1.23 + dist * Math.tan(pitch));
    camera.position.set(pos + sin(yaw) * dist, height, z + cos(yaw) * dist);
    camera.lookAt(
      pos - (close ? sin(yaw) : 0),
      close
        ? 1.76 - Math.tan(pitch - 0.17)
        : world.location.name === "Ultimate Abyss exit"
          ? 2.34
          : 1.18,
      z - (close ? cos(yaw) : 0),
    );
    // Hide a friend only when standing between the camera and the player.
    for (const [i, friend] of people.entries()) {
      const dx = (friend.x - p.x) / 20,
        dz = (friend.y - p.y) / 10;
      const along = dx * sin(yaw) + dz * cos(yaw);
      const across = dx * cos(yaw) - dz * sin(yaw);
      if (along > 0 && along < dist + 0.5 && Math.abs(across) < 0.83) {
        actors[i + 1].g.visible = actors[i + 1].shadow.visible = false;
      }
    }
    if (p.moving && world.tipsy >= 2)
      camera.rotateZ(gait(world.tipsy, time).roll);
    renderer.render(scene, camera);
  };
}
