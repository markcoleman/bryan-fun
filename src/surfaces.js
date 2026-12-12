import * as THREE from "three";

// A shared atlas keeps every ship section in one draw call. The left half
// contains eight different planks. The right holds sailcloth and white paint.
export function deckFinish() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, 1024, 512);
  let seed = 452;
  function noise() {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    return (seed >>> 0) / 4294967296;
  }
  for (let i = 0; i < 8; i++) {
    const y = i * 64;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, y, 512, 64);
    ctx.clip();
    const stain = ctx.createLinearGradient(0, y, 0, y + 64);
    for (const [p, c] of [
      [0, "#8d624b"],
      [0.035, "#ffefde"],
      [0.08, "#fffaf1"],
      [0.7, "#f6e9da"],
      [0.945, "#e7d2c2"],
      [1, "#9a776c"],
    ])
      stain.addColorStop(p, c);
    ctx.fillStyle = stain;
    ctx.fillRect(0, y, 512, 64);
    const knot = 80 + noise() * 352,
      center = 20 + noise() * 24;
    for (let j = 0; j < 125; j++) {
      const base = noise() * 64,
        phase = noise() * 6,
        start = noise() * 610 - 180;
      ctx.beginPath();
      const end = start + 200 + noise() * 40;
      for (let x = start; x < end; x += 5) {
        const bend =
          Math.exp(-(((x - knot) / 48) ** 2)) * (base < center ? -1 : 1) * 5;
        ctx.lineTo(
          x,
          y + base + bend + Math.sin(x * 0.023 + phase) * 1.7 + noise() * 0.45,
        );
      }
      ctx.lineWidth = noise() * 1.5 + 0.3;
      ctx.strokeStyle = j % 3 ? "rgba(103,50,23,.115)" : "rgba(255,255,240,.6)";
      ctx.stroke();
    }
    if (i % 3 === 0) {
      ctx.strokeStyle = "#743d2840";
      for (let r = 1; r < 5; r++) {
        ctx.beginPath();
        ctx.ellipse(knot, y + center, r * 4, r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  // Warp and weft with a raised stitched hem.
  for (let i = 0; i < 384; i += 4) {
    ctx.fillStyle = i % 8 ? "#cfbca938" : "#493d3724";
    ctx.fillRect(512 + i, 0, 2, 384);
    ctx.fillRect(512, i, 384, 2);
  }
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#49312a55";
  ctx.strokeRect(520, 8, 368, 368);
  ctx.setLineDash([7, 4]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#fff9ed";
  ctx.strokeRect(526, 14, 356, 356);
  // Grain for sand and pavement, plus vertical Miami hotel signs.
  for (let i = 0; i < 16000; i++) {
    ctx.fillStyle = noise() < 0.5 ? "#644b411c" : "#a6948011";
    ctx.fillRect(513 + noise() * 375, 389 + noise() * 121, 1 + noise() * 3, 1);
  }
  for (const [x, label, color] of [
    [900, "HOTEL", "#44ffff"],
    [961, "CLUB", "#ff499d"],
  ]) {
    ctx.fillStyle = "#211233";
    ctx.fillRect(x, 0, 60, 214);
    ctx.setLineDash([]);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 4, 4, 52, 206);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.font = "900 34px sans-serif";
    ctx.textAlign = "center";
    [...label].forEach((letter, i) =>
      ctx.fillText(letter, x + 30, 20 + ((i + 0.5) * 194) / label.length),
    );
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({
    vertexColors: true,
    map,
    bumpMap: map,
    bumpScale: 0.34,
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
}
export function mapSurface(geometry, surface) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const u = uv.getX(i),
      v = uv.getY(i);
    if (surface === "grain") uv.setXY(i, 0.505 + u * 0.36, 0.008 + v * 0.22);
    else if (surface === "hotel" || surface === "club")
      uv.setXY(
        i,
        ((surface === "hotel" ? 901 : 962) + u * 58) / 1024,
        0.585 + v * 0.411,
      );
    else if (surface === "cloth")
      uv.setXY(i, 0.504 + u * 0.367, 0.26 + v * 0.73);
    else if (Number.isInteger(surface))
      uv.setXY(
        i,
        0.002 + u * 0.496,
        1 - ((surface % 8) + 0.015 + 0.97 * v) / 8,
      );
    else uv.setXY(i, 0.95, 0.5);
  }
}

// Soft contact under the runner remains anchored when the character jumps.
export function contactShadow() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const feather = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  feather.addColorStop(0, "#30182d");
  feather.addColorStop(1, "#30182d00");
  ctx.fillStyle = feather;
  ctx.fillRect(0, 0, 64, 64);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(80, 56),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.8;
  return shadow;
}
