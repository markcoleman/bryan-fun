import { landscape } from "../src/ports.js";
import test from "node:test";
import assert from "node:assert/strict";
import { Box3 } from "three";
import { crew, prop } from "../src/models.js";
import { CHARACTERS, HAZARDS, POWERUPS } from "../src/content.js";

test("the articulated crew ducks below the gull without rescaling", () => {
  for (const { id } of CHARACTERS) {
    const model = crew(id);
    const bounds = () => new Box3().setFromObject(model.root, true);
    model.greet(0);
    assert.ok(Math.cos(model.root.rotation.y) < 0);
    model.pose(0, 0, false, false, false);
    assert.equal(model.root.rotation.y, 0);
    const standing = bounds();
    assert.ok(standing.max.y > HAZARDS.gull.bottom, id);
    model.pose(0, 0, true, false, true);
    const duck = bounds();
    assert.ok(duck.max.y < HAZARDS.gull.bottom, id);
    assert.ok(Math.abs(duck.min.y) < 2, id);
    assert.equal(model.root.scale.y, 1);
    model.pose(0, 110, false, false, true);
    assert.ok(bounds().min.y > HAZARDS.trolley.height, id);
  }
});
test("every 3D hazard and collectible has bounded geometry", () => {
  for (const kind of [
    ...Object.keys(HAZARDS),
    ...Object.keys(POWERUPS),
    "donut",
  ]) {
    const mesh = prop(kind);
    mesh.geometry.computeBoundingSphere();
    const { radius } = mesh.geometry.boundingSphere;
    assert.ok(radius > 0 && radius < 100, kind);
  }
});

test("each head has bounded UVs and a complete scalp behind the face", () => {
  for (const { id } of CHARACTERS) {
    const { root } = crew(id);
    const head = root.getObjectByName("head");
    const { uv, position, color } = head.geometry.attributes;
    assert.equal(uv.count, position.count);
    assert.ok(
      uv.array.every((n) => n >= 0 && n <= 1),
      id,
    );
    let front = false,
      back = false;
    for (let i = 0; i < position.count; i++) {
      if (position.getZ(i) < -10 && color.getW(i) === 1) front = true;
      if (position.getZ(i) > 10 && color.getW(i) === 0) back = true;
    }
    assert.ok(front && back, id);
  }
});

test("both sections of each onshore route merge and keep the running lane clear", () => {
  for (const port of [1, 2, 4])
    for (const variant of [0, 1]) {
      const geometry = landscape(port, variant);
      const { position, normal, uv, color } = geometry.attributes;
      for (const attr of [position, normal, uv, color]) {
        assert.equal(attr.count, position.count);
        assert.ok(attr.array.every(Number.isFinite));
      }
      for (let i = 0; i < position.count; i++) {
        if (Math.abs(position.getZ(i)) < 45)
          assert.ok(position.getY(i) < 2 || position.getY(i) > 140);
      }
    }
});
