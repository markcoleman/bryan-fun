import * as T from "three";
import {
  facade,
  promenadeFinishes,
  surfaceTexture,
} from "./promenade-materials.js";
import { landmark } from "./landmarks.js";
import {
  bayWidth,
  galleryEdge,
  galleryHeight,
  stairs,
} from "./promenade-layout.js";

// A folded lightbox runs down the centre of the atrium. World coordinates keep
// the ribs and washes continuous when the explorer streams the next bay.
const ceiling = new T.ShaderMaterial({
  side: T.DoubleSide,
  uniforms: {
    grain: { value: null },
    relief: { value: null },
    polish: { value: null },
  },
  vertexShader: `
    varying vec2 hall;
    void main() {
      vec4 p = modelMatrix * vec4(position, 1.);
      hall = p.xz;
      gl_Position = projectionMatrix * viewMatrix * p;
    }`,
  fragmentShader: `
    varying vec2 hall;
    uniform sampler2D grain,relief,polish;
    void main() {
      float z = abs(hall.y);
      float panel = (hall.x - .31*z) / 1.79;
      float rib = abs(fract(panel + .5) - .5);
      float aa = max(fwidth(panel), .003);
      float band = .5 + .5*sin((hall.x - 64.5)*.064 - 1.25);
      vec3 hue = mix(vec3(.005,.58,.86), vec3(.35,.10,.82), smoothstep(.12,.63,band));
      hue = mix(hue, vec3(1.,.40,.09), smoothstep(.63,.98,band));
      vec3 opal = mix(hue, vec3(.89,.93,.95), .19 + .42 * smoothstep(.04,.5,rib));
      vec3 color = mix(opal, hue, exp(-8.*rib)*.9);
      color = mix(color, mix(hue,vec3(1.),.53), 1.-smoothstep(.035-aa,.056+aa,abs(rib-.062)));
      color = mix(vec3(.15,.23,.27), color, smoothstep(.014-aa,.018+aa,rib));
      color = mix(vec3(.30,.36,.37), color, smoothstep(.035,.077,z));
      vec2 uv = hall*.55;
      float stipple = texture2D(grain,uv).g;
      vec2 facet = texture2D(relief,uv).rg-.5;
      color *= .87+.16*stipple+dot(facet,vec2(.41,.31))*(1.-texture2D(polish,uv).g);
      gl_FragColor = vec4(color,1.);
      #include <colorspace_fragment>
    }`,
});
function panelMesh(parent, points, material) {
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.computeVertexNormals();
  parent.add(new T.Mesh(geo, material));
}

function quad(vertices, a, b, c, d) {
  vertices.push(...a, ...b, ...c, ...a, ...c, ...d);
}

function galleryFloor(section) {
  const points = [],
    h = galleryHeight + 0.006;
  for (const side of [-1, 1])
    for (let i = 0; i < 32; i++) {
      const x = (i / 32 - 0.5) * bayWidth,
        u = x + bayWidth / 32;
      const a = [x, h, side * galleryEdge(x)],
        b = [x, h, side * 11.58];
      const c = [u, h, side * 11.58],
        d = [u, h, side * galleryEdge(u)];
      if (side > 0) quad(points, a, b, c, d);
      else quad(points, d, c, b, a);
    }
  const geo = new T.BufferGeometry(),
    uv = [];
  for (let i = 0; i < points.length; i += 3)
    uv.push((points[i] + section.position.x) / 2.4, points[i + 2] / 2.4);
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.computeVertexNormals();
  const deck = new T.Mesh(geo, promenadeFinishes().terrazzo);
  deck.receiveShadow = true;
  section.add(deck);
}

function beam(make, a, b, material, width) {
  const vector = new T.Vector3(...b).sub(new T.Vector3(...a));
  const part = make(
    0xffffff,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    (a[2] + b[2]) / 2,
    width,
    vector.length(),
    width,
  );
  part.material = material;
  part.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    vector.normalize(),
  );
}

function staircase({ box, pole }, glass) {
  const { foot, top, end, inner, outer, steps } = stairs;
  const { terrazzo, steel, walnut } = promenadeFinishes();
  const run = (top - foot) / steps,
    width = outer - inner,
    z = (inner + outer) / 2;
  for (let i = 0; i < steps; i++) {
    const x = foot + (i + 0.5) * run,
      h = ((i + 1) * galleryHeight) / steps;
    box(0xffffff, x, h - 0.095, z, run + 0.008, 0.19, width).material =
      terrazzo;
    box(
      0xffffff,
      x - run / 2 + 0.028,
      h - 0.012,
      z,
      0.057,
      0.025,
      width,
    ).material = steel;
    box(
      0x443f39,
      x - run / 2 + 0.08,
      h + 0.001,
      z,
      0.025,
      0.004,
      width - 0.064,
    );
    box(
      0xffda9c,
      x - run / 2 - 0.005,
      h - 0.047,
      z,
      0.018,
      0.017,
      width - 0.11,
    );
  }
  box(
    0xffffff,
    (top + end) / 2,
    galleryHeight - 0.11,
    (inner + 6.8) / 2,
    end - top,
    0.22,
    6.8 - inner,
  ).material = terrazzo;
  for (const side of [inner, outer]) {
    beam(
      box,
      [foot, 0.04, side],
      [top, galleryHeight - 0.13, side],
      steel,
      0.16,
    );
    beam(
      pole,
      [foot, 1.02, side],
      [top, galleryHeight + 1.02, side],
      walnut,
      0.054,
    );
    for (let i = 0; i < 7; i++) {
      const x = foot + ((top - foot) * i) / 7,
        u = x + (top - foot) / 7 - 0.025;
      const h = ((x - foot) / (top - foot)) * galleryHeight,
        k = ((u - foot) / (top - foot)) * galleryHeight;
      quad(
        glass,
        [x, h + 0.14, side],
        [u, k + 0.14, side],
        [u, k + 0.96, side],
        [x, h + 0.96, side],
      );
      pole(0xffffff, x, h + 0.5, side, 0.03, 1, 0.03).material = steel;
      for (const offset of [0.26, 0.81])
        box(0xffffff, x, h + offset, side, 0.106, 0.063, 0.08).material = steel;
    }
  }
}

// Low opal ribs step outward from a raised ridge. Every other bay opens into a
// deeper glazed lantern with diamond mullions like the skylights in the photos.
function lightbox(section, { box, pole }, stop, roof) {
  const { steel, diffuser } = promenadeFinishes();
  ceiling.uniforms.grain.value = diffuser.map;
  ceiling.uniforms.relief.value = diffuser.normalMap;
  ceiling.uniforms.polish.value = diffuser.roughnessMap;
  const half = bayWidth / 2,
    lightWell = (stop.x / 430) % 2 === 1;
  for (const side of [-1, 1]) {
    const edges = lightWell
      ? [
          [-half, -2.4],
          [2.4, half],
        ]
      : [[-half, half]];
    for (const [a, b] of edges)
      quad(
        roof,
        [a, 10.62, 0],
        [b, 10.62, 0],
        [b, 9.3, side * 6.1],
        [a, 9.3, side * 6.1],
      );
    for (let j = 0; j < 12; j++) {
      const x = -half + (j * bayWidth) / 12;
      if (lightWell && Math.abs(x) < 2.45) continue;
      beam(box, [x, 10.59, 0], [x + 0.75, 9.27, side * 6.1], steel, 0.078);
    }
    if (lightWell) {
      const corners = [
        [-2.4, 10.62, 0],
        [2.4, 10.62, 0],
        [2.4, 9.3, side * 6.1],
        [-2.4, 9.3, side * 6.1],
      ];
      const ridge = [0, 11.78, side * 1.8];
      for (let i = 0; i < 4; i++) {
        const a = corners[i],
          b = corners[(i + 1) % 4];
        roof.push(...a, ...b, ...ridge);
        beam(box, a, b, steel, 0.13);
        beam(pole, a, ridge, steel, 0.047);
      }
    }
    for (const x of [-8, -4, 0, 4, 8]) {
      const trim = pole(0xffffff, x, 9.083, side * 6.34, 0.125, 0.042, 0.125);
      trim.material = steel;
      const lamp = pole(0xffefd0, x, 9.055, side * 6.34, 0.09, 0.021, 0.09);
      lamp.userData.glow = [1, 0.83, 0.54, 1.05];
    }
  }
}

export function promenade(section, tools, stop, bounds) {
  const { box, pole } = tools;
  const { steel, walnut } = promenadeFinishes();
  const first = stop.name === "Starbucks",
    last = stop.name === "Bionic Bar";
  const glass = [],
    roof = [],
    half = bayWidth / 2;
  function guard(x, z, u, v) {
    const h = galleryHeight;
    // A small joint between sheets exposes the stainless glass clamps.
    const dx = (u - x) * 0.009,
      dz = (v - z) * 0.009;
    quad(
      glass,
      [x + dx, h + 0.1, z + dz],
      [u - dx, h + 0.1, v - dz],
      [u - dx, h + 0.94, v - dz],
      [x + dx, h + 0.94, z + dz],
    );
    beam(pole, [x, h + 1, z], [u, h + 1, v], walnut, 0.056);
    beam(pole, [x, h + 0.13, z], [u, h + 0.13, v], steel, 0.028);
    pole(0xffffff, x, h + 0.51, z, 0.033, 1.02, 0.033).material = steel;
    for (const offset of [0.25, 0.82])
      box(0xffffff, x, h + offset, z, 0.115, 0.057, 0.094).material = steel;
  }
  for (const side of [-1, 1]) {
    const wing = landmark(
      section,
      "PromenadeGallery",
      0,
      0,
      0,
      side < 0 ? 0 : Math.PI,
    );
    wing.castShadow = false;
    wing.material = promenadeFinishes().joinery;
    const rotation = side < 0 ? 0 : Math.PI;
    facade(section, 3, 0, 6.98, side * 11.47, 21.46, 4.33, rotation);
    facade(section, 0, 0, 2.24, side * 11.47, 21.46, 4.4, rotation);
    const joints = Array.from(
      { length: 17 },
      (_, i) => -half + (i * bayWidth) / 16,
    );
    if (first && side > 0) joints.push(stairs.top, stairs.end);
    joints.sort((a, b) => a - b);
    for (let i = 1; i < joints.length; i++) {
      const x = joints[i - 1],
        u = joints[i];
      if (first && side > 0 && x >= stairs.top && u <= stairs.end) continue;
      guard(x, side * galleryEdge(x), u, side * galleryEdge(u));
    }
    for (const x of [-6.4, 1.7, 5.1]) {
      // Small groups of chairs and a low table give the galleries a human scale.
      if (side > 0 && x === 1.7) continue;
      landmark(
        section,
        "CafeChair",
        x - 0.67,
        galleryHeight,
        side * 10.49,
        1.1,
      );
      landmark(
        section,
        "CafeChair",
        x + 0.67,
        galleryHeight,
        side * 10.49,
        -1.1,
      );
      pole(0x815943, x, galleryHeight + 0.31, side * 10.36, 0.06, 0.62, 0.06);
      pole(0xd6ae84, x, galleryHeight + 0.65, side * 10.36, 0.38, 0.065, 0.38);
    }
    if (first || last) {
      const x = first ? -half + 0.02 : half - 0.02;
      guard(x, side * galleryEdge(x), x, side * 11.62);
    }
  }
  if (first) {
    staircase(tools, glass);
    guard(stairs.top, stairs.inner, stairs.end, stairs.inner);
    guard(stairs.end, stairs.inner, stairs.end, galleryEdge(stairs.end));
  }
  if (first || last) {
    const endX = (first ? bounds.front : bounds.aft) - stop.x / 20;
    box(0x646879, endX, 9.18, 0, 0.18, 2.82, 23.7).castShadow = false;
    box(0xf7dca4, endX, 7.82, 0, 0.23, 0.11, 23.7);
  }
  galleryFloor(section);
  lightbox(section, tools, stop, roof);
  panelMesh(section, glass, promenadeFinishes().glazing);
  panelMesh(section, roof, ceiling);
  if (stop.name === "Café Promenade")
    landmark(section, "PromenadeConvertible", 3.1, 0.02, 2.75, -0.22);
}

// A stationary panorama at each reference viewpoint lets guests pan around the
// ship, then continue walking from the corresponding position in the 3D room.
export function createLookout() {
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 4);
  camera.position.z = 1;
  const material = new T.ShaderMaterial({
    uniforms: {
      photo: { value: null },
      center: { value: new T.Vector2() },
      span: { value: new T.Vector2() },
    },
    vertexShader: `varying vec2 at;
      void main(){ at=uv-.5; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader: `uniform sampler2D photo; uniform vec2 center,span; varying vec2 at;
      void main(){
        vec2 uv=center+at*span;
        gl_FragColor=texture2D(photo,vec2(fract(uv.x),uv.y));
        #include <colorspace_fragment>
      }`,
    depthTest: false,
    depthWrite: false,
  });
  scene.add(new T.Mesh(new T.PlaneGeometry(2, 2), material));
  let upper;
  return (renderer, world, aspect) => {
    const balcony = world.lookout === "gallery";
    if (balcony && !upper) {
      upper = surfaceTexture("gallery");
    }
    const map = balcony ? upper : promenadeFinishes().envMap;
    if (!map.image) return false;
    const height = Math.min(0.88, 1.9 / aspect);
    const v = 0.51 - (world.pitch - (balcony ? 0.51 : 0.13)) / Math.PI;
    material.uniforms.photo.value = map;
    material.uniforms.span.value.set((height * aspect) / 2, height);
    material.uniforms.center.value.set(
      0.535 - (world.yaw - world.lookoutHeading) / (2 * Math.PI),
      T.MathUtils.clamp(v, height / 2, 1 - height / 2),
    );
    renderer.render(scene, camera);
    return true;
  };
}
