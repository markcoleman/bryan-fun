import * as THREE from "three";

// Rings follow the actual texture landmarks from crown to chin. Each row
// gives image height, temple/jaw radius, face depth and rear skull depth.
const profiles = {
  bryan: [
    [0.02, 0, 0, 0],
    [0.06, 8, 8, 9],
    [0.15, 13, 13, 14],
    [0.29, 16, 15, 17],
    [0.45, 16.6, 16, 18],
    [0.58, 16, 15, 17],
    [0.72, 15.7, 15, 14],
    [0.83, 14, 14, 9],
    [0.91, 10, 13, 3],
    [0.96, 5, 11, -4],
    [0.98, 0, 8, -8],
  ],
  barbra: [
    [0.017, 0, 0, 0],
    [0.08, 10, 9, 10],
    [0.24, 15, 14, 16],
    [0.41, 16, 16, 17],
    [0.55, 15.4, 14.5, 16],
    [0.7, 15, 15, 13],
    [0.8, 13.8, 14, 8],
    [0.91, 8, 13, 0],
    [0.965, 0, 8, -8],
  ],
  kyle: [
    [0.015, 0, 0, 0],
    [0.055, 7, 8, 9],
    [0.15, 12, 13, 15],
    [0.3, 13.6, 14, 17],
    [0.46, 12.8, 12.6, 17],
    [0.56, 12.5, 13, 16],
    [0.7, 11.5, 13, 10],
    [0.79, 10, 13, 4],
    [0.87, 7.2, 13.5, -2],
    [0.916, 4, 13, -7],
    [0.93, 0, 10, -10],
  ],
  doctor: [
    [0.01, 0, 0, 0],
    [0.055, 8, 9, 10],
    [0.16, 13.5, 14, 15],
    [0.27, 14.8, 14, 17],
    [0.4, 14, 13.6, 18],
    [0.49, 13.6, 12.6, 17],
    [0.58, 13.4, 13.6, 15],
    [0.72, 12.5, 13, 10],
    [0.82, 11, 12, 4],
    [0.92, 7, 13, -1],
    [0.98, 3, 11, -6],
    [0.99, 0, 9, -9],
  ],
};
function section(rows, t) {
  let i = 0;
  while (i < rows.length - 2 && rows[i + 1][0] < t) i++;
  const a = rows[Math.max(0, i - 1)],
    b = rows[i],
    c = rows[i + 1],
    d = rows[Math.min(rows.length - 1, i + 2)];
  const f = (t - b[0]) / (c[0] - b[0]);
  if (i === 0)
    return c.slice(1).map((v) => v * Math.sqrt(f * (1.24 - 0.24 * f)));
  return [1, 2, 3].map(
    (k) =>
      b[k] +
      0.5 *
        f *
        (c[k] -
          a[k] +
          f *
            (2 * a[k] -
              5 * b[k] +
              4 * c[k] -
              d[k] +
              f * (3 * (b[k] - c[k]) + d[k] - a[k]))),
  );
}
const bump = (x, y, w, h) => Math.exp(-((x * x) / (w * w) + (y * y) / (h * h)));
export function headMesh(id, skin, map) {
  const baby = id === "bryan",
    doll = id === "barbra",
    kp = id === "kyle",
    adult = !baby && !doll;
  const rows = profiles[id],
    height = adult ? 42 : 40;
  const eye = baby ? 0.58 : doll ? 0.565 : kp ? 0.465 : 0.49;
  const nose = adult ? (kp ? 0.61 : 0.64) : 0.66;
  const lips = adult ? (kp ? 0.725 : 0.76) : 0.78;
  const hair = new THREE.Color(kp ? 0x68554a : doll ? 0x914827 : 0x301d19);
  const base = new THREE.Color(skin);
  const pos = [],
    uv = [],
    colors = [],
    indices = [];
  const nx = 100,
    ny = 76;
  for (let j = 0; j <= ny; j++) {
    const t = THREE.MathUtils.lerp(
      rows[0][0],
      rows.at(-1)[0],
      (1 - Math.cos((Math.PI * j) / ny)) / 2,
    );
    const [r, front, back] = section(rows, t);
    for (let i = 0; i < nx; i++) {
      const angle = (i * 2 * Math.PI) / nx,
        c = Math.cos(angle);
      const x = Math.sin(angle) * r,
        ax = Math.abs(x),
        y = (0.5 - t) * height;
      let z = (back - front) / 2 - (c * (back + front)) / 2;
      const sculpt =
        (adult ? 3.4 : 2.55) * bump(x, t - nose, 2.4, 0.043) +
        (adult ? 2.45 : 1.3) * bump(x, t - nose + 0.07, 1.9, 0.094) +
        1.05 * bump(ax - 2.1, t - nose - 0.007, 1.05, 0.021) +
        1.25 * bump(ax - 7, t - eye - 0.102, 3.7, 0.081) -
        0.94 * bump(ax - 5, t - eye, 3.5, 0.034) +
        0.86 * bump(ax - 5, t - eye + 0.053, 4, 0.032) +
        1.25 * bump(x, t - lips, 5, 0.057) +
        0.52 * bump(x, t - lips - 0.029, 3.3, 0.014) +
        0.56 * bump(x, t - lips + 0.025, 3.1, 0.013);
      z -= Math.max(c, 0) * sculpt;
      const fringe = doll ? 0.46 : kp ? 0.17 : 0.2;
      const line =
        fringe + (1 - c) * (doll ? 0.39 : 0.29) + 0.013 * Math.sin(angle * 11);
      const covered = !baby
        ? THREE.MathUtils.smoothstep(line - t, -0.025, 0.03)
        : 0;
      const wave =
        Math.sin(angle * 29 + t * 11 + 1.7 * Math.sin(angle * 4 + 6 * t)) +
        0.5 * Math.sin(angle * 47 - t * 7);
      const tint = base
        .clone()
        .lerp(hair, covered)
        .multiplyScalar(1 + 0.135 * covered * wave);
      const u = 0.5 - x / (baby ? 46 : doll ? 51 : 46);
      const mix =
        THREE.MathUtils.smoothstep(c, 0.15, 0.65) *
        THREE.MathUtils.smoothstep(r, 1, 6);
      const depth =
        covered *
        THREE.MathUtils.smoothstep(r, 0, 9) *
        (adult ? 0.11 : 0.16) *
        wave;
      pos.push(x + depth * Math.sin(angle), y, z - depth * c);
      uv.push(u, 1 - t);
      colors.push(tint.r, tint.g, tint.b, mix);
      if (j < ny) {
        const v = j * nx + i,
          next = j * nx + ((i + 1) % nx);
        indices.push(v, next, v + nx, next, next + nx, v + nx);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setIndex(indices);
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 4));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({
    map: map || null,
    vertexColors: true,
    roughness: 0.79,
  });
  // Vertex alpha feathers the photo-derived albedo into the temple and scalp.
  if (map)
    m.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <color_fragment>",
        "diffuseColor.rgb = mix(vColor.rgb, diffuseColor.rgb, vColor.a);",
      );
    };
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  mesh.receiveShadow = false;
  return mesh;
}

// A continuous crown widens into a swept bob with a scalloped hem.
// Vary the strand direction and highlights across the surface.
export function bob() {
  const g = new THREE.PlaneGeometry(1, 1, 156, 42);
  const p = g.attributes.position;
  const rgb = [];
  const base = new THREE.Color(0x8f492a);
  for (let j = 0; j <= 42; j++) {
    const t = j / 42;
    const edge = 0.42 + 0.56 * THREE.MathUtils.smoothstep(t, 0.08, 0.53);
    for (let i = 0; i <= 156; i++) {
      const a = edge + ((Math.PI - edge) * 2 * i) / 156;
      const strand =
        a +
        0.052 * Math.sin(8 * t + a * 3) +
        0.046 * t * Math.sin(19 * t + a * 4);
      const flow = Math.sin(strand * 17) + 0.5 * Math.cos(strand * 31);
      const fine = Math.sin(strand * 68) + Math.cos(strand * 47);
      const r =
        (18.3 + 1.05 * flow + 0.2 * fine + 1.4 * Math.sin(t * 12)) *
        Math.sqrt(1 - (1 - Math.min(1, t * 2.1)) ** 2);
      const curl = THREE.MathUtils.smoothstep(t, 0.84, 1);
      const y = 19.8 - 41 * t + curl * (1.15 * flow + 0.32 * fine);
      p.setXYZ(
        j * 157 + i,
        (r - 2 * curl) * Math.sin(a),
        y,
        1 - (r * 1.05 - 3 * curl) * Math.cos(a),
      );
      base
        .clone()
        .multiplyScalar(
          0.89 + 0.16 * flow + 0.08 * fine + 0.18 * Math.sin(t * 14 + a),
        )
        .toArray(rgb, rgb.length);
    }
  }
  g.setAttribute("color", new THREE.Float32BufferAttribute(rgb, 3));
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.62,
      side: THREE.DoubleSide,
    }),
  );
  mesh.castShadow = true;
  return mesh;
}
