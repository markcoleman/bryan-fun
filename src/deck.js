import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

import { TUNING as T, HAZARDS, POWERUPS, characterPower } from "./content.js";
import { CHARACTERS } from "./content.js";
import { crew, prop } from "./models.js";
import { deckFinish, contactShadow } from "./surfaces.js";
import { sectionBuilder, landscape } from "./ports.js";
const span = 480;
const palettes = [
  [0xffedbf, 0xd8f4ff, 0xfffafa],
  [0xffefcd, 0xc1faff, 0xffffff],
  [0xffe0a9, 0xc7efff, 0xfff9ec],
  [0xff9949, 0xffcce6, 0xffdfc5],
  [0xff9874, 0xb6adff, 0xcd93c3],
];

// Bake one repeating section into a single colored mesh, shared by every bay.
function ship(sunset) {
  const { parts, box, add } = sectionBuilder();
  const cream = 0xfff6da,
    teal = 0x136575,
    red = 0xf04428;
  box(span, 6, 550, 0x703722, 240, -5, -25);
  for (let i = 0; i < 16; i++) {
    const z = -282 + i * 34;
    for (let j = 0; j < 2; j++) {
      const x = 120 + 240 * j + ((i * 71) % 219);
      box(
        238.5,
        4,
        32.8,
        [0xe69e56, 0xeab066, 0xd68a47, 0xf1b677, 0xe5994f][(i * 2 + j) % 5],
        x,
        -2,
        z,
        0,
        i * 3 + j,
      );
      for (const dx of [-110, 110]) box(2, 0.5, 2, 0x975a38, x + dx, 0, z);
    }
  }
  // Painted lane inlays, gunwale, brass handrail and safety cables.
  for (const z of [-96, 98]) {
    box(span, 0.8, 9, cream, 240, 0, z);
    box(span, 1, 3, teal, 240, 0, z);
  }
  for (const side of [-1, 1]) {
    const edge = side * 240;
    box(span, 17, 22, teal, 240, 7, edge);
    box(span, 5, 23, cream, 240, 16, edge);
    for (const y of [34, 51, 68]) box(span, 2, 3, cream, 240, y, edge);
    for (let x = 0; x < span; x += 96) {
      box(7, 86, 7, cream, x, 43, edge);
      box(14, 7, 13, 0x195772, x, 21, edge);
    }
    box(span, 9, 10, 0x7b341e, 240, 85, edge);
    box(span, 3, 11, 0xffb447, 240, 90, edge);
    for (let i = 0; i < 8; i++) {
      const ring = new THREE.TorusGeometry(32, 9, 8, 12, Math.PI / 4);
      add(
        ring,
        i % 2 ? cream : red,
        240,
        55,
        edge - side * 16,
        (i * Math.PI) / 4 - Math.PI / 8,
      );
    }

    box(7, 264, 7, teal, 0, 132, edge);
    box(10, 9, 10, cream, 0, 264, edge);
    if (sunset) {
      for (const x of [104, 332]) {
        const z = side * 181;
        add(new THREE.CylinderGeometry(29, 20, 39, 12), teal, x, 19, z);
        add(new THREE.CylinderGeometry(31, 31, 6, 12), cream, x, 39, z);
        for (let i = 0; i < 12; i++)
          add(
            new THREE.SphereGeometry(1, 7, 6)
              .scale(8, 36 + (i % 4) * 7, 5)
              .rotateZ(0.3 + (i % 4) * 0.27)
              .rotateY(i * 2.4),
            [0x399657, 0x99bb37, 0x167961][i % 3],
            x + Math.cos(i * 2.4) * 15,
            58,
            z + Math.sin(i * 2.4) * 15,
          );
      }
      continue;
    }
    for (const x of [90, 165]) {
      const z = side * 170;
      box(53, 9, 100, cream, x, 16, z);
      for (let n = -2; n <= 2; n++)
        box(
          9,
          4,
          98,
          n % 2 ? cream : side > 0 ? red : teal,
          x + n * 10,
          22,
          z,
          0,
          "cloth",
        );
      for (const dx of [-20, 20]) box(5, 16, 83, teal, x + dx, 8, z);
    }
    box(4, 136, 4, cream, 128, 68, side * 207);
    for (let i = 0; i < 12; i++) {
      const cone = new THREE.ConeGeometry(
        82,
        34,
        3,
        1,
        true,
        (i * Math.PI) / 6,
        Math.PI / 6,
      );
      add(
        cone,
        i % 2 ? cream : side > 0 ? red : teal,
        128,
        135,
        side * 207,
        0,
        "cloth",
      );
    }
  }
  return mergeGeometries(parts);
}

function lights() {
  const pieces = [];
  for (let i = 0; i < 16; i++) {
    const sag = (t) => -42 * Math.sin((Math.PI * t) / 16);
    const a = sag(i),
      b = sag(i + 1),
      x = i * 30;
    pieces.push(
      new THREE.BoxGeometry(Math.hypot(30, b - a) + 1, 2, 2)
        .rotateZ(Math.atan2(b - a, 30))
        .translate(x + 15, (a + b) / 2, 0),
    );
    if (i % 2 === 0)
      pieces.push(new THREE.BoxGeometry(5, 9, 5).translate(x, a - 4, 0));
  }
  const group = new THREE.Group();
  group.add(
    new THREE.Mesh(
      mergeGeometries(pieces),
      new THREE.MeshBasicMaterial({ color: 0x243949 }),
    ),
  );
  const bulbs = [];
  for (let i = 0; i < 16; i += 2)
    bulbs.push(
      new THREE.SphereGeometry(6, 10, 8).translate(
        i * 30,
        -12 - 42 * Math.sin((Math.PI * i) / 16),
        0,
      ),
    );
  group.add(
    new THREE.Mesh(
      mergeGeometries(bulbs),
      new THREE.MeshBasicMaterial({ color: 0xfff4b5 }),
    ),
  );
  // One additive pass per bay for warm bulbs at dusk.
  const glow = document.createElement("canvas");
  glow.width = glow.height = 64;
  const ctx = glow.getContext("2d");
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "#ffdd85");
  gradient.addColorStop(0.32, "#ff922e80");
  gradient.addColorStop(1, "#ff832000");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);
  const halos = [];
  for (let i = 0; i < 16; i += 2)
    halos.push(
      new THREE.PlaneGeometry(56, 56).translate(
        i * 30,
        -12 - 42 * Math.sin((Math.PI * i) / 16),
        7,
      ),
    );
  const halo = new THREE.Mesh(
    mergeGeometries(halos),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(glow),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  halo.name = "glow";
  group.add(halo);
  return group;
}

export async function loadSkins() {
  const loader = new THREE.TextureLoader();
  return Object.fromEntries(
    await Promise.all(
      CHARACTERS.map(async ({ id }) => {
        const texture = await loader.loadAsync(
          new URL("../assets/cartoon/" + id + "-skin.webp", import.meta.url)
            .href,
        );
        texture.colorSpace = THREE.SRGBColorSpace;
        return [id, texture];
      }),
    ),
  );
}
export class Deck {
  constructor(canvas, art, skins) {
    this.skins = skins;
    this.canvas = canvas;
    this.art = art;
    this.gl = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
    });
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(53, 1, 3, 2800);
    this.gl.shadowMap.enabled = true;
    this.gl.shadowMap.type = THREE.PCFShadowMap;
    this.scene.fog = new THREE.Fog(0xffedce, 480, 1850);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.35);
    this.sun.position.set(300, 600, 30);
    this.sun.target.position.z = -170;
    this.sun.castShadow = true;
    Object.assign(this.sun.shadow.camera, {
      left: -360,
      right: 360,
      bottom: -400,
      top: 400,
      near: 50,
      far: 1200,
    });
    this.sun.shadow.camera.updateProjectionMatrix();
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.normalBias = 0.9;
    this.sky = new THREE.HemisphereLight(0xffffff, 0xffbc98, 1.95);
    this.contact = contactShadow();
    this.rim = new THREE.DirectionalLight(0xffedba, 1);

    this.scene.add(this.rim, this.contact);
    this.scene.add(this.sun, this.sun.target, this.sky);
    this.track = new THREE.Group();
    const material = deckFinish();
    const cable = lights();
    this.glow = cable.getObjectByName("glow").material;
    this.routes = palettes.map((_, port) => {
      const route = new THREE.Group(),
        aboard = port === 0 || port === 3;
      const pieces = aboard
        ? [ship(port === 3)]
        : [landscape(port, 0), landscape(port, 1)];
      for (let i = -1; i <= 5; i++) {
        const section = new THREE.Mesh(
          pieces[(i + 2) % pieces.length],
          material,
        );
        section.receiveShadow = section.castShadow = true;
        section.rotation.y = Math.PI / 2;
        section.position.z = -i * span;
        route.add(section);
        if (aboard) {
          const string = cable.clone();
          string.position.set(-240, 264, -i * span);
          route.add(string);
        }
      }
      this.track.add(route);
      return route;
    });
    this.scene.add(this.track);
    const water = new THREE.Mesh(
      new THREE.PlaneGeometry(5500, 1800, 1, 12),
      new THREE.MeshBasicMaterial({
        color: 0x1ab2c0,
        vertexColors: true,
        transparent: true,
        fog: false,
      }),
    );
    // Fade the water into the original port illustration at the horizon.
    const positions = water.geometry.attributes.position;
    const colors = [];
    for (let i = 0; i < positions.count; i++)
      colors.push(
        1,
        1,
        1,
        THREE.MathUtils.smoothstep(900 - positions.getY(i), 0, 600),
      );
    water.geometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(colors, 4),
    );
    water.rotation.x = -Math.PI / 2;
    water.position.y = -33;
    this.scene.add(water);
    this.water = water;
    this.textures = new Map();
    this.people = new Map();
    this.objects = new Map();
    this.marker = new THREE.Vector3();
    this.aura = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0xffbc20,
        transparent: true,
        opacity: 0.24,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.aura.scale.set(40, 54, 42);
    this.scene.add(this.aura);
  }
  object(kind, z, y, angle = 0) {
    if (!this.objects.has(kind)) this.objects.set(kind, { items: [], used: 0 });
    const pool = this.objects.get(kind);
    if (!pool.items[pool.used]) {
      const mesh = pool.items[0]?.clone() ?? prop(kind);
      pool.items.push(mesh);
      this.scene.add(mesh);
    }
    const item = pool.items[pool.used++];
    item.visible = true;
    item.position.set(0, y, z);
    item.rotation.y = angle;
    return item;
  }
  cue({ ctx: c, width, height }, distance, y, label, urgent = false) {
    const pos = this.marker.set(0, y, -distance).project(this.camera);
    const size = Math.max(12, Math.min(17, width / 60));
    const x = ((pos.x + 1) * width) / 2,
      top = Math.max(
        height * (width < 640 ? 0.217 : 0.11),
        ((1 - pos.y) * height) / 2 - size * 2.5,
      );
    c.font = "900 " + size + "px sans-serif";
    c.textAlign = "center";
    const w = c.measureText(label).width + size * 1.65;
    c.fillStyle = urgent ? "#be4028" : "#163e4b";
    c.strokeStyle = "#fff6da";
    c.lineWidth = 2;
    c.beginPath();
    c.roundRect(x - w / 2, top, w, size * 1.95, size * 0.65);
    c.fill();
    c.stroke();
    c.fillStyle = "#fff6da";
    c.fillText(label, x, top + size * 1.32);
  }
  draw(view, run, { character, power, time, dt, motion }) {
    const { width, height, dpr, ctx } = view;
    if (!width || !height) return;
    // Scale the drawing buffer only after sustained slow or fast frames.
    if (dt > 0) {
      this.slow = dt > 1 / 34 ? (this.slow || 0) + 1 : 0;
      this.fast = dt < 1 / 55 ? (this.fast || 0) + 1 : 0;
      if (this.slow >= 12) this.quality = 0.75;
      if (this.fast >= 180) this.quality = 1;
    }
    const ratio =
      Math.min(dpr, 1.5, Math.sqrt(1250000 / (width * height))) *
      (this.quality || 1);
    const w = Math.round(width * ratio),
      v = Math.round(height * ratio);
    if (this.canvas.width !== w || this.canvas.height !== v)
      this.gl.setSize(w, v, false);
    const port = run?.port ?? 0,
      scroll = run?.scroll ?? 265;
    const jump = run?.y ?? 0;
    const camera = this.camera,
      aspect = width / height;
    const phone = aspect < 1;
    camera.fov = (phone ? 65 : 53) + (run?.boost > 0 && motion ? 4 : 0);
    camera.aspect = aspect;
    const side = phone ? 40 : 72;
    camera.position.set(side, 120 + jump * 0.64, 175);
    if (!run && !phone) {
      camera.position.set(56, 86, 145);
      camera.fov = 48;
    }
    camera.rotation.order = "YXZ";
    camera.rotation.set(!run && !phone ? -0.21 : -0.256, 0.115, 0);
    camera.clearViewOffset();
    if (!run)
      camera.setViewOffset(
        width,
        height,
        phone ? -width * 0.12 : -width * 0.39,
        phone ? -height * 0.12 : 0,
        width,
        height,
      );
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    this.track.position.z = scroll % (2 * span);
    this.routes.forEach((route, i) => (route.visible = i === port));
    this.water.visible = port !== 4;
    this.water.position.y = port === 1 ? -7 : -33;
    const [sun, sky, fog] = palettes[port];
    const dusk = port >= 3;
    this.contact.material.opacity = 0.58 - jump * 0.0035;
    this.sun.position.set(300, dusk ? 315 : 545, -30);
    this.sun.intensity = dusk ? 1.9 : 2.18;
    this.rim.color.setHex(dusk ? 0xffaf60 : 0xffedbe);
    // The crew faces the opposite way on the boarding screen.
    this.rim.position.set(-3, 2, run ? -5 : 6);
    this.rim.intensity = !run ? 1.45 : dusk ? 1.65 : 0.87;
    if (!run) this.rim.color.setHex(0xfff6f4);
    this.sky.intensity = port === 4 ? 1.6 : dusk ? 1.18 : 1.57;
    this.sun.color.setHex(sun);
    this.sky.color.setHex(sky);
    this.scene.fog.color.setHex(fog);
    this.glow.opacity = dusk ? 1 : 0.15;
    this.water.material.color.setHex(
      [0x10b4cd, 0x0bb1c3, 0x32cfc8, 0xbf7880, 0x735fa3][port],
    );
    if (!this.textures.has(port)) {
      const map = new THREE.Texture(
        this.art["port-" + (port === 1 ? 3 : port + 1)],
      );
      map.colorSpace = THREE.SRGBColorSpace;
      map.needsUpdate = true;
      this.textures.set(port, map);
    }
    const bg = this.textures.get(port);
    bg.repeat.set(Math.min(1, aspect * 0.38), 1.14);
    bg.offset.set((1 - bg.repeat.x) * 0.63, -0.17);
    this.scene.background = bg;
    const id = run?.character ?? character;
    if (!this.people.has(id)) {
      const model = crew(id, this.skins[id]);
      this.people.set(id, model);
      this.scene.add(model.root);
    }
    for (const [name, person] of this.people) person.root.visible = name === id;
    const runner = this.people.get(id);
    if (!run) runner.greet(motion ? time : 0);
    else
      runner.pose(
        scroll * 0.054,
        jump,
        run?.duck > 0 && !jump,
        run?.status === "over",
        true,
      );
    this.aura.visible = run?.boost > 0 || run?.invulnerable > 0;
    this.aura.position.y = jump + 43;
    for (const pool of this.objects.values()) pool.used = 0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Map the runner's collision center to depth zero. Simulation distances
    // and vertical clearance are unchanged, including the second suitcase.
    const origin = scroll + T.runnerX + T.runnerWidth / 2;
    let nearest = Infinity;
    for (const o of run?.obstacles ?? []) {
      const hazard = HAZARDS[o.type],
        distance = o.x + hazard.width / 2 - origin;
      if (o.hit || distance < -hazard.width / 2 - 8) continue;
      this.object(o.type, -distance, hazard.bottom);
      if (distance > 0 && distance < 640 && distance < nearest) {
        nearest = distance;
        if (distance > 75 || !(jump || run.duck > 0))
          this.cue(
            view,
            distance,
            o.type === "gull" ? 132 : 145,
            hazard.instruction,
            distance < run.speed * 0.54,
          );
      }
    }
    for (const p of run?.pickups ?? []) {
      const distance = p.x - origin;
      if (p.taken || p.missed || distance < -12 || distance > 800) continue;
      this.object(
        p.kind,
        -distance,
        p.y + (motion ? Math.sin(time * 4 + p.x) * 2 : 0),
        motion ? Math.sin(time * 3 + p.x) * 0.44 : 0,
      );
      if (POWERUPS[p.kind] && distance < 350 && nearest > 430)
        this.cue(view, distance, p.y + 24, "BOOST");
    }
    if (!run) {
      for (const distance of [220, 320]) this.object("donut", -distance, 48);
      this.object(characterPower(id, power), -440, 55);
      this.object("suitcase", -650, 0);
    }
    for (const { items, used } of this.objects.values())
      for (let i = used; i < items.length; i++) items[i].visible = false;
    for (const label of view.labels) label.life -= dt;
    const latest = view.labels.at(-1);
    if (latest) {
      ctx.font = "bold 20px Georgia";
      ctx.fillStyle = "#fff8ce";
      ctx.strokeStyle = "#713613";
      ctx.lineWidth = 3;
      const x = width * 0.16,
        y = height * 0.54 + latest.life * 24;
      ctx.strokeText(latest.text, x, y);
      ctx.fillText(latest.text, x, y);
    }
    view.labels = view.labels.filter((l) => l.life > 0);

    this.gl.render(this.scene, camera);
  }
}
