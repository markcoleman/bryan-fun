import { headMesh, bob } from "./heads.js";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const ink = 0x252038,
  white = 0xfff9e7,
  coral = 0xea4334,
  navy = 0x244b74,
  gold = 0xffb22d;
const paint = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.76,
});
const sphere = new THREE.SphereGeometry(1, 16, 12);
const rounded = new RoundedBoxGeometry(1, 1, 1, 2, 0.15);
const cube = new THREE.BoxGeometry();
const ring = new THREE.TorusGeometry(1, 0.28, 8, 24);

// Blend overlapping forms in a signed distance field before triangulation.
// The temporary grid is reused. Only the final skin is drawn during play.
const resolution = 32;
let grid;
function skinSurface(forms, softness) {
  grid ??= new MarchingCubes(resolution, paint, false, false, 18000);
  grid.reset();
  grid.isolation = 0;
  const n = resolution,
    field = grid.field;
  field.fill(-1000);
  const bounds = new THREE.Box3();
  for (const [x, y, z, w, h, d] of forms) {
    bounds.expandByPoint(new THREE.Vector3(x - w, y - h, z - d));
    bounds.expandByPoint(new THREE.Vector3(x + w, y + h, z + d));
  }
  const center = bounds.getCenter(new THREE.Vector3());
  const size = bounds
    .getSize(new THREE.Vector3())
    .multiplyScalar(0.62)
    .addScalar(1);
  for (const [cx, cy, cz, w, h, d] of forms) {
    const radius = Math.min(w, h, d);
    let index = 0;
    for (let k = 0; k < n; k++) {
      const z = (center.z + size.z * ((2 * k) / n - 1) - cz) / d;
      for (let j = 0; j < n; j++) {
        const y = (center.y + size.y * ((2 * j) / n - 1) - cy) / h;
        const yz = y * y + z * z;
        for (let i = 0; i < n; i++, index++) {
          const x = (center.x + size.x * ((2 * i) / n - 1) - cx) / w;
          const value = (1 - Math.sqrt(x * x + yz)) * radius;
          const blend = Math.max(0, softness - Math.abs(value - field[index]));
          field[index] =
            Math.max(value, field[index]) + (blend * blend) / (4 * softness);
        }
      }
    }
  }
  grid.update();
  const g = new THREE.BufferGeometry();
  for (const key of ["position", "normal"]) {
    const attribute = grid.geometry.getAttribute(key);
    g.setAttribute(
      key,
      new THREE.BufferAttribute(attribute.array.slice(0, grid.count * 3), 3),
    );
  }
  return g
    .scale(size.x, size.y, size.z)
    .translate(center.x, center.y, center.z);
}
function sweep(points, radius) {
  const path = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
  );
  return new THREE.TubeGeometry(path, 24, radius, 8, false);
}
function tailoring(profile) {
  const g = new THREE.LatheGeometry(
    profile.map(([r, y]) => new THREE.Vector2(r, y)),
    48,
  );
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const theta = Math.atan2(pos.getX(i), pos.getZ(i));
    const fold = 1 + 0.026 * Math.cos(theta * 8 + pos.getY(i) * 0.08);
    pos.setXYZ(i, pos.getX(i) * fold, pos.getY(i), pos.getZ(i) * 0.78 * fold);
  }
  g.computeVertexNormals();
  return g;
}
// Assemble colored parts in joint space. Rigid parts share a draw call.
function sculpt(build) {
  const pieces = [];
  function shape(base, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
    const g = base.index ? base.toNonIndexed() : base.clone();
    g.scale(w, h, d).rotateX(rx).rotateY(ry).rotateZ(rz).translate(x, y, z);
    g.deleteAttribute("uv");
    const c = new THREE.Color(color),
      rgb = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i);
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    pieces.push(g);
  }
  build({
    ball: (...args) => shape(sphere, ...args),
    box: (...args) => shape(rounded, ...args),
    bar: (...args) => shape(cube, ...args),
    loop: (...args) => shape(ring, ...args),
    surface: (color, forms, smooth = 3) =>
      shape(skinSurface(forms, smooth), color, 0, 0, 0, 1, 1, 1),
    pipe: (color, points, radius) =>
      shape(sweep(points, radius), color, 0, 0, 0, 1, 1, 1),
    shape,
  });
  const mesh = new THREE.Mesh(mergeGeometries(pieces), paint);
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}

export function crew(id, map) {
  const baby = id === "bryan",
    barbra = id === "barbra",
    kyle = id === "kyle",
    doctor = id === "doctor";
  const adult = kyle || doctor;
  const skin = baby ? 0xd99671 : barbra ? 0xf4b899 : kyle ? 0xdb9885 : 0xda896a;
  const shirt = baby
    ? 0xfff8e7
    : barbra
      ? 0xffe8e4
      : kyle
        ? 0x476886
        : 0x2d596d;
  const root = new THREE.Group(),
    hips = baby ? 25 : adult ? 34 : 28;
  const torso = sculpt(({ shape, ball, box, loop, pipe }) => {
    const profile = baby
      ? [
          [0, -6],
          [7, -5],
          [12, -3],
          [15, 1],
          [16, 6],
          [15, 13],
          [14, 20],
          [15, 23],
          [13, 26],
          [8, 29],
          [0, 30],
        ]
      : [
          [0, -2],
          [14, -2],
          [16, 0],
          [15.6, 2],
          [16, 3],
          [14, 10],
          [14, 18],
          [16, 23],
          [14, 26],
          [8, 29],
          [0, 29],
        ];
    shape(tailoring(profile), shirt, 0, 0, 0, 1, 1, 1);
    ball(skin, 0, 30, -1, adult ? 6 : 7, 9, 6.4);
    if (!kyle)
      pipe(
        shirt,
        [
          [-8, 28, 0],
          [-6, 28, -5],
          [0, 27, -7.4],
          [6, 28, -5],
          [8, 28, 0],
        ],
        1,
      );
    if (!baby) ball(navy, 0, -2, 0, 13.8, 6, 9.5);
    if (kyle) {
      // Soft folded hood with double drawstrings and a kangaroo pocket.
      ball(0x3b5774, 0, 24, 10, 12.6, 10, 5);
      ball(0x3b5774, 0, 26, 0, 12, 5.5, 11);
      for (const s of [-1, 1]) ball(shirt, s * 9, 28, 1, 4.1, 4.8, 8);
      pipe(
        shirt,
        [
          [-8, 28, -6],
          [-11, 30, 3],
          [0, 23, 14],
          [11, 30, 3],
          [8, 28, -6],
        ],
        3.9,
      );
      pipe(
        0x6584a3,
        [
          [-8, 30, -7],
          [-11, 32, 2],
          [0, 25, 14],
          [11, 32, 2],
          [8, 30, -7],
        ],
        0.7,
      );
      for (const side of [-1, 1]) {
        pipe(
          shirt,
          [
            [side * 10, 29, 0],
            [side * 6, 26, -8],
            [0, 24, -11],
          ],
          2.6,
        );
        pipe(
          0x324b66,
          [
            [side * 3, 25, -12],
            [side * 3.6, 18, -11.8],
            [side * 4, 10 + side, -12.2],
          ],
          0.55,
        );
        ball(0x8fa3ad, side * 4, 10 + side, -12.2, 0.58, 1, 0.58);
      }
      box(0x405f7e, 0, 5, -11.7, 17, 7, 2.45);
      for (const side of [-1, 1])
        pipe(
          0x537899,
          [
            [side * 5, 8, -12],
            [side * 7, 5, -12.7],
            [side * 9, 3, -11],
          ],
          0.4,
        );
    } else if (doctor) {
      for (const sign of [-1, 1]) {
        box(0x244657, sign * 5, 25, -9, 8, 8, 2, 0, 0, sign * 0.5);
        for (let i = 0; i < 6; i++) {
          const h = 3 + i * 3.6;
          for (let j = 0; j < 5; j++) {
            const x = (j - 2) * 5 + (i % 2 ? 1 : -1);
            const z =
              sign *
              (0.78 *
                Math.sqrt(
                  (14 +
                    Math.max(0, 10 - h) * 0.22 +
                    Math.max(h - 18, 0) * 0.38) **
                    2 -
                    x * x,
                ));
            ball(0x9abcc0, x, h, z, 0.52, 0.61, 0.63);
          }
        }
      }
      for (let i = 0; i < 5; i++)
        ball(white, 0, 2 + i * 5, -(i < 2 ? 12.5 : 11.5), 0.62, 0.62, 0.62);
    } else if (barbra) {
      pipe(
        0xae264a,
        [
          [-14, 2, 7],
          [-7, 9, 10.6],
          [0, 15, 11.7],
          [8, 23, 11],
          [11, 27, 7],
          [12, 27, 0],
        ],
        1.65,
      );
      box(0xe84377, -14, 3, 9, 14, 14, 8);
      box(0xff85a3, -14, 6, 13, 14, 6, 2);
      ball(gold, -14, 3, 14, 1.6, 1.6, 1);
    }
  });
  torso.position.y = hips;
  const head = headMesh(id, skin, map);
  head.name = "head";
  const detail = sculpt(({ ball, surface, pipe }) => {
    const ears = baby ? 15.7 : barbra ? 15 : 13;
    for (const side of [-1, 1]) {
      ball(skin, side * ears, -3, 0.4, 2.15, 4.45, 1.95);
      pipe(
        skin,
        [
          [side * (ears + 0.3), -6, -0.9],
          [side * (ears + 1.65), -3, -1.4],
          [side * (ears + 1.5), 0.1, -1.19],
          [side * ears, 0.8, -1.25],
        ],
        0.45,
      );
      ball(
        new THREE.Color(skin).multiplyScalar(0.7),
        side * (ears + 0.9),
        -3,
        -1.36,
        0.85,
        2.44,
        0.55,
      );
    }
  });
  head.add(detail);
  if (barbra) head.add(bob());
  head.scale.set(
    baby ? 0.89 : barbra ? 0.96 : 0.91,
    baby ? 0.83 : barbra ? 0.86 : 0.76,
    adult ? 0.94 : 0.95,
  );
  head.position.set(0, baby ? 45 : barbra ? 44 : 45, -2);
  torso.add(head);
  root.add(torso);
  torso.scale.set(adult ? 0.83 : 0.9, 1, adult ? 0.81 : 0.9);
  const limbs = [-1, 1].map((s) => {
    const arm = sculpt(({ surface, ball, box, shape }) => {
      // Curled fingers and thumb wrap toward the palm.
      const hand = kyle ? -14 : -12;
      for (let i = 0; i < 4; i++)
        ball(
          skin,
          s * 1.4,
          -18 + i * 1.86,
          hand - 3.1 + Math.abs(i - 1.5) * 0.42,
          2.5,
          1.05,
          1.81,
        );
      ball(skin, -s * 2.7, -12.7, hand - 1, 1.9, 2.66, 2.7);
      if (kyle) {
        surface(
          shirt,
          [
            [0, -7, 0, 5.65, 11, 5.8],
            [0, -15, -1, 5.4, 6, 5.6],
            [0, -17, -6, 4.8, 4.6, 8],
          ],
          3,
        );
        ball(skin, 0, -16, -14, 3.9, 4.2, 5);
        box(0x304b64, 0, -17, -11, 8.8, 8.8, 3);
        return;
      }
      if (doctor && s < 0) {
        box(ink, 0, -16, -8, 9, 9, 3);
        box(0x162632, -4, -16, -8, 3, 6, 6);
      }
      surface(
        skin,
        [
          [0, -5, 0, 4.9, 8, 5],
          [0, -13, 0, 4.3, 6, 4.5],
          [0, -16, -5, 4, 4, 7],
          [0, -15, -12, 4.6, 4.7, 5],
          [-s * 3, -12, -11, 2.2, 2.8, 3.6],
        ],
        2.65,
      );
      shape(
        tailoring([
          [0, -10],
          [5.7, -10],
          [5.9, -9],
          [5.8, -8.5],
          [6, -7],
          [6.4, -1],
          [6, 2],
          [4.6, 4],
          [2, 5],
          [0, 5.1],
        ]),
        shirt,
        0,
        0,
        0,
        1,
        1,
        1.28,
      );
    });
    arm.position.set(s * 14, 23, 0);
    if (adult) arm.scale.set(0.94, 1.15, 0.94);
    torso.add(arm);
    const leg = sculpt(({ ball, shape }) => {
      if (baby) {
        ball(skin, 0, -hips * 0.23, 0, 5.8, hips * 0.39, 6);
        shape(
          tailoring([
            [0, -6],
            [6.2, -6],
            [6.6, -5],
            [6.4, -4.6],
            [6.9, 0],
            [5, 3],
            [0, 4],
          ]),
          shirt,
          0,
          0,
          0,
          1,
          1,
          1.25,
        );
      } else {
        shape(
          tailoring([
            [0, -0.61],
            [3, -0.59],
            [4.7, -0.52],
            [5.2, -0.49],
            [5.1, -0.45],
            [6, -0.19],
            [6.3, 0],
            [5, 0.12],
            [0, 0.14],
          ]),
          navy,
          0,
          0,
          0,
          1,
          hips,
          1.42,
        );
      }
    });
    leg.position.set(s * (adult ? 5.1 : 6.2), hips, 0);
    if (adult) leg.scale.set(0.83, 1, 0.84);
    const calf = sculpt(({ ball, shape, pipe, surface }) => {
      if (baby) {
        surface(
          skin,
          [
            [0, -2, 0, 5, 6, 5],
            [0, -6.5, -2, 5, 4, 7],
            [0, -6.5, -8, 5, 3.5, 4.5],
          ],
          2,
        );
        for (let i = 0; i < 5; i++)
          ball(
            skin,
            s * (i * 1.8 - 3.6),
            -7.6,
            -11.3 + i * 0.24,
            1.13 - i * 0.06,
            1.48 - i * 0.1,
            1.9 - i * 0.1,
          );
        return;
      }
      shape(
        tailoring([
          [0, -0.4],
          [4.2, -0.4],
          [4.8, -0.38],
          [4.5, -0.35],
          [5.15, -0.16],
          [5, -0.04],
          [5.2, 0],
          [4.2, 0.08],
          [0, 0.1],
        ]),
        navy,
        0,
        0,
        0,
        1,
        hips,
        1.35,
      );
      const foot = -hips / 2;
      ball(white, 0, foot + 1.7, -2, 5.25, 1.8, 8.7);
      ball(adult ? 0x25344d : 0xcf5669, 0, foot + 3.4, -2, 5.1, 3.25, 8.5);
      for (const z of [-4, -6])
        pipe(
          white,
          [
            [-3, foot + 5, z],
            [0, foot + 6.5, z],
            [3, foot + 5, z],
          ],
          0.38,
        );
    });
    calf.position.y = -hips * 0.5;
    leg.add(calf);
    root.add(leg);
    return { s, leg, arm, calf };
  });
  return {
    root,
    greet(time) {
      this.pose(0, 0, false, false, false);
      root.rotation.y = Math.PI + 0.26;
      torso.rotation.x = 0;
      head.rotation.set(
        0.085,
        0.085 + Math.sin(time * 1.55) * 0.08,
        doctor ? 0.12 : -0.045,
      );
      for (const { s, arm, leg, calf } of limbs) {
        leg.rotation.set(0.035, -0.12 * s, 0.065 * s);
        calf.rotation.x = -0.035;
        arm.rotation.x = s > 0 ? -0.64 : 0.42;
        arm.rotation.z = s > 0 ? 0.36 : -1.94 + 0.21 * Math.cos(time * 4);
      }
    },
    pose(phase, jump, duck, hurt, moving) {
      root.rotation.y = 0;
      head.rotation.set(0, 0, 0);
      const stride = moving ? Math.sin(phase) : 0;
      root.rotation.z = hurt ? 1.15 : 0;
      root.position.y =
        jump +
        (duck
          ? -hips * (adult ? 0.302 : baby ? 0.154 : 0.183)
          : Math.abs(stride) * 2);
      torso.rotation.x = duck ? -1.1 : -0.16;
      torso.rotation.y = 0.14 * stride;
      head.rotation.x = duck ? 0.8 : 0.1;
      for (const { s, leg, arm, calf } of limbs) {
        const swing = s * stride;
        arm.rotation.x = duck ? -1 : jump ? 1.6 : -swing * 0.95;
        arm.rotation.z = s * (jump ? 0.94 : 0.19);
        leg.rotation.y = leg.rotation.z = 0;
        leg.rotation.x = duck
          ? 1.08
          : jump
            ? 0.9 + s * 0.48
            : swing * 0.83 + 0.14;
        calf.rotation.x = duck
          ? -1.93
          : jump
            ? -1.25
            : -0.12 -
              Math.max(0, Math.cos(phase) * s) * 1.18 * (moving ? 1 : 0);
      }
    },
  };
}

export function prop(kind) {
  return sculpt(({ box, ball, loop, bar, shape, surface }) => {
    if (kind === "suitcase" || kind === "baggage") {
      for (const z of kind === "baggage" ? [-23, 23] : [0]) {
        box(ink, 0, 24, z, 59, 38, 32);
        box(coral, 0, 24, z, 56, 37, 34);
        for (const s of [-1, 1]) {
          box(ink, s * 12, 45, z, 3, 13, 3);
          ball(ink, s * 20, 5, z, 5, 5, 6);
          box(0xff8654, s * 19, 24, z, 5, 37, 35);
        }
        box(ink, 0, 51, z, 27, 4, 5);
        box(gold, 6, 31, z + 18, 13, 9, 2, 0, 0, 0.3);
      }
    } else if (kind === "gull") {
      surface(
        white,
        [
          [0, 18, 0, 18, 16, 26],
          [0, 27, 18, 16, 16, 15],
          [-20, 21, 0, 12, 6, 14],
          [20, 21, 0, 12, 6, 14],
        ],
        5,
      );
      ball(gold, 0, 22, 34, 9, 5, 11);
      for (const s of [-1, 1]) {
        ball(ink, s * 7, 30, 31, 2.5, 3, 2);
        box(ink, s * 7, 35, 30, 11, 2, 2, 0, 0, s * 0.35);
        ball(white, s * 30, 23, 0, 25, 5, 13, 0, 0, s * 0.38);
        ball(navy, s * 54, 31, 0, 14, 4, 10, 0, 0, s * -0.15);
      }
    } else if (kind === "trolley") {
      for (const s of [-1, 1]) {
        ball(ink, s * 25, 6, 0, 6, 6, 7);
        bar(gold, s * 30, 30, 0, 4, 51, 5);
      }
      for (const y of [13, 41]) {
        box(0x128476, 0, y, 0, 70, 9, 50);
        for (const x of [-16, 16]) {
          ball(white, x, y + 5, 0, 15, 3, 16);
          ball(x > 0 ? gold : coral, x, y + 10, 0, 12, 7, 12);
        }
      }
    } else if (kind === "donut") {
      loop(0xe88728, 0, 0, 0, 10, 10, 15);
      loop(0xff5499, 0, 1, 2, 10, 10, 12);
      for (let i = 0; i < 12; i++)
        bar(
          i % 2 ? white : gold,
          10 * Math.sin(i * 0.524),
          10 * Math.cos(i * 0.524),
          5.5,
          3,
          1,
          1,
          0,
          0,
          i,
        );
    } else if (kind === "espresso") {
      shape(
        new THREE.CylinderGeometry(17, 2, 15, 20),
        0x572b21,
        0,
        6,
        0,
        1,
        1,
        1,
      );
      ball(white, 0, 14, 0, 17, 2, 17);
      ball(ink, 3, 16, 0, 4, 1.5, 3);
      box(white, 0, -9, 0, 3, 20, 3);
      ball(white, 0, -18, 0, 10, 2, 10);
    } else {
      box(gold, 0, 0, 0, 24, 29, 20);
      loop(white, 13, 0, 0, 8, 10, 7);
      for (const x of [-8, 0, 8]) ball(white, x, 14, 0, 8, 6, 10);
    }
  });
}
