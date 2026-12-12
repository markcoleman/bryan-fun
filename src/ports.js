import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { mapSurface } from "./surfaces.js";

// Local +X follows the run, +Z is the right shoulder. Two alternating
// sections keep landmarks staggered as the course wraps.
export function sectionBuilder() {
  const parts = [];
  function add(g, color, x, y, z, angle = 0, surface) {
    mapSurface(g, surface);
    if (!g.index)
      g.setIndex(
        Array.from({ length: g.attributes.position.count }, (_, i) => i),
      );
    g.rotateZ(angle).translate(x, y, z);
    const c = new THREE.Color(color),
      rgb = new Float32Array(g.attributes.position.count * 3);
    // Boost neon and lamp colors so they stay luminous on shaded facades.
    if ([0x42ffff, 0xff529e, 0xffeea2, 0xffffff].includes(color))
      c.multiplyScalar(4);
    for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb, i);
    g.setAttribute("color", new THREE.BufferAttribute(rgb, 3));
    parts.push(g);
  }
  const box = (w, h, d, ...args) =>
    add(new THREE.BoxGeometry(w, h, d), ...args);
  return { parts, box, add };
}
export function landscape(port, variant) {
  const { parts, box, add } = sectionBuilder();
  const cream = 0xfff4d6,
    wood = 0x96522a;
  function palm(x, z, h) {
    const lean = -Math.sign(z) * 0.19;
    for (let i = 0; i < 10; i++) {
      const t = (i + 0.5) / 10;
      add(
        new THREE.CylinderGeometry(
          8 - 3 * t,
          10 - 3 * t,
          h / 10 + 2,
          8,
        ).rotateX(lean),
        i % 2 ? 0x9e5728 : 0xbc763e,
        x,
        t * h,
        z + t * h * lean,
      );
    }
    const crown = z + h * lean;
    for (let i = 0; i < 11; i++) {
      const angle = i * 2.4 + x;
      const length = i < 7 ? 138 : 98;
      // Folded leaves arch outwards from the crown.
      const leaf = new THREE.PlaneGeometry(length, 2, 8, 2),
        p = leaf.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const t = p.getX(j) / length + 0.5,
          v = p.getY(j);
        p.setXYZ(
          j,
          length * t,
          Math.sin(t * Math.PI) * 38 +
            t * (i < 7 ? -52 : 24) -
            Math.abs(v) * 10,
          v * (Math.sin(t * Math.PI) * 22 + 1) * (j % 2 ? 0.8 : 1),
        );
      }
      leaf.computeVertexNormals();
      add(
        leaf.rotateY(angle),
        [0x208253, 0x69ac35, 0x08765a, 0x96c93f][i % 4],
        x,
        h,
        crown,
      );
    }
    for (let i = -1; i <= 1; i++)
      add(
        new THREE.SphereGeometry(10, 7, 5),
        0x754522,
        x + i * 11,
        h - 10,
        crown + 9,
      );
  }
  function shrub(x, z, y = 0) {
    for (let i = 0; i < 12; i++)
      add(
        new THREE.SphereGeometry(1, 6, 4)
          .scale(9, 32 + (i % 4) * 6, 5)
          .rotateZ(0.35 + (i % 5) * 0.25)
          .rotateY(i * 2.4),
        [0x126552, 0x55a738, 0xa6c83f][i % 3],
        x + Math.cos(i * 2.4) * 18,
        y + 15,
        z + Math.sin(i * 2.4) * 18,
      );
    for (let i = 0; i < 4; i++)
      add(
        new THREE.SphereGeometry(6, 6, 4),
        i % 2 ? 0xff5846 : 0xffbf16,
        x + i * 9 - 15,
        y + 38 + (i % 2) * 8,
        z + 10,
      );
  }
  if (port === 1) {
    box(480, 12, 630, 0xffda93, 240, -6, -135, 0, "grain");
    // A scalloped strand of wet sand, foam and shallow turquoise water.
    for (const [z, y, color] of [
      [186, -1, 0xebb76a],
      [209, -2, 0xfffefa],
      [225, -3, 0x68ede1],
      [259, -4, 0x16cdd3],
      [310, -5, 0x0bb1c3],
    ]) {
      const strip = new THREE.PlaneGeometry(480, 100, 32, 1).rotateX(
        -Math.PI / 2,
      );
      const p = strip.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const a = (p.getX(i) * Math.PI) / 240;
        p.setZ(
          i,
          p.getZ(i) + 12 * Math.sin(a) + 6 * Math.sin(3 * a + z * 0.04),
        );
      }
      add(strip, color, 240, y, z);
    }
    for (let i = 0; i < 26; i++) {
      const x = (i * 137) % 480;
      box(10 + (i % 6) * 7, 0.3, 2, 0xd5ffff, x, -1, 234 + ((i * 29) % 115));
    }
    palm(variant ? 346 : 80, -194, variant ? 214 : 270);
    if (!variant) palm(323, 158, 236);
    for (let i = 0; i < 7; i++) {
      const x = 30 + i * 70;
      add(
        new THREE.IcosahedronGeometry(1, 0).scale(69, 34 + (i % 3) * 16, 60),
        i % 2 ? 0x987258 : 0xc79060,
        x,
        4,
        -241,
      );
      shrub(x, -168 - (i % 3) * 15);
    }
    for (let i = 0; i < 55; i++) {
      const x = (i * 81) % 479,
        z = (i % 2 ? 1 : -1) * (70 + ((i * 31) % 81));
      add(
        new THREE.IcosahedronGeometry(1 + (i % 3)),
        i % 3 ? cream : 0xd29258,
        x,
        0,
        z,
      );
    }
    for (let i = 0; i < 5; i++)
      add(
        new THREE.ConeGeometry(5, 16, 5)
          .rotateZ(Math.PI / 2)
          .translate(7, 0, 0)
          .rotateY(i * Math.PI * 0.4),
        0xff6431,
        120,
        2,
        117,
      );
  }
  if (port === 2) {
    box(480, 18, 304, 0x754020, 240, -11, 0);
    for (let i = 0; i < 16; i++)
      box(29.3, 6, 300, i % 3 ? 0xffda98 : 0xeeb975, 15 + i * 30, -3, 0, 0, i);
    for (const side of [-1, 1]) {
      const z = side * 142;
      box(480, 5, 12, 0x229d9e, 240, 0, z);
      for (const x of [0, 120, 240, 360]) {
        add(new THREE.CylinderGeometry(8, 10, 119, 9), wood, x, 5, z);
        add(new THREE.CylinderGeometry(9, 9, 13, 9), cream, x, 54, z);
        if (side === 1 || x === 0)
          for (let j = 0; j < 6; j++) {
            const sag = (t) => 48 - 14 * Math.sin((t * Math.PI) / 6);
            const a = sag(j),
              b = sag(j + 1);
            box(
              22,
              3,
              3,
              cream,
              x + 10 + j * 20,
              (a + b) / 2,
              z,
              Math.atan2(b - a, 20),
            );
          }
      }
    }
    box(315, 12, 238, wood, 282, -7, -260);
    const wall = variant ? 0x1ec4be : 0xfa7279,
      trim = variant ? 0xff9545 : 0x179eae;
    box(259, 142, 154, wall, 285, 71, -290);
    for (let i = 1; i < 13; i++) box(259, 2, 2, cream, 285, i * 11, -213);
    for (const x of [163, 407]) box(9, 146, 9, cream, x, 73, -171);
    for (const x of [214, 356]) {
      box(61, 67, 6, cream, x, 75, -210);
      box(51, 57, 6, 0x164962, x, 75, -206);
      for (const dx of [-39, 39]) box(16, 64, 7, trim, x + dx, 75, -206);
      box(3, 58, 8, cream, x, 75, -203);
      box(54, 3, 8, cream, x, 75, -203);
    }
    box(53, 105, 7, cream, 285, 52, -208);
    box(44, 100, 7, trim, 285, 50, -203);
    box(154, 10, 112, cream, 285, 143, -185);
    for (let i = 0; i < 14; i++)
      box(20, 7, 77, i % 2 ? cream : 0xffba36, 155 + 20 * i, 132, -184);
    box(286, 12, 204, trim, 285, 149, -286);
    box(284, 9, 197, cream, 285, 157, -286);
    add(
      new THREE.SphereGeometry(1, 14, 8).scale(94, 48, 88),
      0xffda93,
      60,
      -38,
      -235,
    );
    palm(60, -212, 241);
    shrub(165, -175);
    if (variant) {
      add(
        new THREE.SphereGeometry(1, 16, 8).scale(130, 51, 103),
        0xffda93,
        294,
        -41,
        284,
      );
      palm(294, 284, 278);
      shrub(251, 276);
      shrub(337, 284);
    }
  }
  if (port === 4) {
    box(480, 8, 326, 0x494369, 240, -4, 0, 0, "grain");
    for (const side of [-1, 1]) {
      const at = (d) => side * d,
        odd = variant === (side > 0 ? 1 : 0);
      const neon = odd ? 0x42ffff : 0xff529e;
      box(480, 1, 4, 0xffc144, 240, 0, at(113));
      for (let i = 0; i < 4; i++) {
        box(120, 11, 245, 0xbdaac0, 60 + 120 * i, 0, at(282));
        box(119, 3, 17, cream, 60 + 120 * i, 6, at(164));
        box(56, 1, 5, cream, 60 + i * 120, 0, at(64));
      }
      if (variant)
        for (let j = 0; j < 9; j++)
          box(55, 1, 16, 0xffeeee, 56, 0.2, at(9 + j * 18));
      const floors = odd ? 3 : 2;
      const wall = odd ? 0xf1a7ae : 0x80dacf;
      box(365, 126 * floors, 185, wall, 245, 63 * floors, at(389));
      for (let f = 0; f < floors; f++) {
        const y = 126 * f;
        for (let i = 0; i < 7; i++) {
          const x = 98 + i * 49;
          box(44, 78, 8, cream, x, y + 51, at(295));
          box(39, 70, 9, 0x282755, x, y + 51, at(289));
          box(
            33,
            58,
            9,
            (i + f) % 3 === 0 ? 0xffbc64 : 0x47477b,
            x,
            y + 53,
            at(287),
          );
          box(3, 72, 8, 0x362e55, x, y + 50, at(281));
        }
        box(392, 18, 59, cream, 245, y + 117, at(286));
        box(392, 6, 60, neon, 245, y + 116, at(285));
      }
      box(70, 126 * floors + 33, 53, cream, 245, 63 * floors + 16, at(273));
      for (const dx of [-19, 0, 19])
        box(
          8,
          126 * floors + 32,
          10,
          neon,
          245 + dx,
          63 * floors + 20,
          at(245),
        );
      const sign = new THREE.PlaneGeometry(54, 182).rotateY(-Math.PI / 2);
      add(sign, 0xffffff, 204, 200, at(224), 0, odd ? "hotel" : "club");
      box(12, 183, 55, 0x372047, 211, 200, at(224));
      palm(odd ? 95 : 382, at(210), odd ? 286 : 241);
      box(87, 25, 46, cream, 45, 17, at(243));
      shrub(43, at(243), 26);
      const lamp = odd ? 362 : 120;
      add(
        new THREE.CylinderGeometry(3, 5, 163, 8),
        0x232547,
        lamp,
        86,
        at(181),
      );
      add(new THREE.SphereGeometry(15, 12, 8), 0xffeea2, lamp, 175, at(181));
    }
  }
  return mergeGeometries(parts);
}
