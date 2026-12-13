// Export photographic surfaces and tangent-space detail from the approved sheets.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
const root = "assets/ship/source/promenade-",
  out = "assets/ship/promenade/";
await mkdir(out, { recursive: true });
for (const [master, name] of [
  ["light", "street"],
  ["gallery", "gallery"],
  ["facades", "facades"],
])
  await sharp(root + master + ".png")
    .webp({ quality: 91 })
    .toFile(out + name + ".webp");

const sheets = {
  kiosk: [
    ["grille"],
    ["roundel"],
    ["flutes", 1.7, 0.39],
    ["limestone", 0.58, 0.29],
  ],
  hardware: [
    ["steel", 0.47, 0.26],
    ["walnut", 0.83, 0.32],
    ["terrazzo", 0.79, 0.48],
    ["diffuser", 0.54, 0.64],
  ],
};
for (const [sheet, quadrants] of Object.entries(sheets)) {
  const source = root + sheet + ".png";
  const { width, height } = await sharp(source).metadata();
  const w = Math.floor(width / 2),
    h = Math.floor(height / 2);
  for (const [i, [name, relief, roughness]] of quadrants.entries()) {
    const crop = sharp(source).extract({
      left: (i % 2) * w + 2,
      top: Math.floor(i / 2) * h + 2,
      width: w - 4,
      height: h - 4,
    });
    await crop
      .clone()
      .resize(512, 512)
      .webp({ quality: 90 })
      .toFile(out + name + ".webp");
    if (!relief) continue;
    // Luminance gradients estimate fine relief. Roughness stays close to the
    // finish's base value so a dark vein in polished stone still reflects light.
    const size = 256;
    const luma = await crop.resize(size, size).greyscale().raw().toBuffer();
    const normal = Buffer.alloc(size * size * 3),
      rough = Buffer.alloc(size * size);
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const k = y * size + x;
        const dx =
          ((luma[y * size + Math.min(size - 1, x + 1)] -
            luma[y * size + Math.max(0, x - 1)]) *
            relief) /
          255;
        const dy =
          ((luma[Math.min(size - 1, y + 1) * size + x] -
            luma[Math.max(0, y - 1) * size + x]) *
            relief) /
          255;
        const length = Math.hypot(dx, dy, 1);
        normal[3 * k] = Math.round(127.5 * (1 - dx / length));
        normal[3 * k + 1] = Math.round(127.5 * (1 + dy / length));
        normal[3 * k + 2] = Math.round(127.5 * (1 + 1 / length));
        rough[k] = Math.round(255 * (roughness + 0.08 * (1 - luma[k] / 255)));
      }
    await sharp(normal, { raw: { width: size, height: size, channels: 3 } })
      .webp({ lossless: true })
      .toFile(out + name + "-normal.webp");
    await sharp(rough, { raw: { width: size, height: size, channels: 1 } })
      .webp({ lossless: true })
      .toFile(out + name + "-roughness.webp");
  }
}
