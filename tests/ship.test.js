import test from "node:test";
import assert from "node:assert/strict";
import {
  decks,
  stops,
  requests,
  journal,
  walk,
  verbs,
  deckOf,
  adjacentDeck,
  updateFriend,
  obstructed,
  inLobby,
  roomDepth,
} from "../src/ship.js";

test("Every destination can be walked to and has an action", () => {
  assert.deepEqual(
    decks.map((d) => d.number),
    [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18],
  );
  assert.equal(new Set(stops.map((s) => s.id)).size, stops.length);
  for (const deck of decks) {
    const p = { x: 0, y: 77, stride: 0 };
    for (const s of deck.stops) {
      assert.equal(deckOf(s), deck);
      assert.ok(verbs[s.type]);
      if (["food", "bar", "shop", "game"].includes(s.type))
        assert.ok(s.options.length);
      for (let i = 0; i < 420 && p.x < s.x; i++) walk(p, deck, 1, 0, 1 / 120);
      assert.ok(Math.abs(p.x - s.x) < 3);
    }
    walk(p, deck, 1, 1, 5);
    assert.equal(p.x, deck.stops.at(-1).x + 182);
    assert.equal(p.y, 174);
    walk(p, deck, 0, -1, 97 / 69);
    walk(p, deck, -1, 0, 90);
    assert.equal(p.x, -340);
    assert.ok(p.y >= -20);
  }
});
test("Each delivery, moving bar and slide has a destination", () => {
  for (const [item, place] of Object.values(requests))
    assert.ok(stops.find((s) => s.name === place).options.includes(item));
  assert.deepEqual(
    stops.filter((s) => s.type === "lift").map((s) => s.number),
    [5, 8],
  );
  assert.equal(stops.find((s) => s.name === "Ultimate Abyss exit").number, 6);
});
test("Exploration saves tolerate missing, damaged and duplicate data", () => {
  assert.equal(journal("{").location.name, "Beach Pool");
  const s = journal(
    JSON.stringify({
      location: "invalid",
      visited: ["bad", "3-0-0", "3-0-0"],
      best: 999,
      quests: ["kyle", "cat"],
      items: ["Onion rings", "oops"],
      evening: "true",
    }),
  );
  assert.deepEqual(s.visited, ["3-0-0"]);
  assert.deepEqual(s.quests, ["kyle"]);
  assert.deepEqual(s.items, ["Onion rings"]);
  assert.equal(s.best, 5);
  assert.equal(s.evening, false);
});
test("Cabin beds and bar counters block travel while pool water is open", () => {
  for (const [name, blocked] of [
    ["Giovanni’s Wine Bar", true],
    ["Forward cabins", true],
    ["Beach Pool", false],
  ]) {
    const s = stops.find((v) => v.name === name),
      deck = deckOf(s);
    const p = { x: s.x - 22 * s.facing, y: 77, stride: 0 };
    for (let tick = 0; tick < 220; tick++) walk(p, deck, 0, -s.facing, 1 / 120);
    assert.equal(Math.abs(p.y - 77) < 90, blocked);
  }
});
test("Map anchors fit each PDF image and resolve on the intended side", async () => {
  const { readFile } = await import("node:fs/promises");
  const { nearby } = await import("../src/ship.js");
  for (const deck of decks) {
    const png = await readFile(
      new URL("../assets/plans/" + deck.number + ".png", import.meta.url),
    );
    for (const stop of deck.stops) {
      assert.ok(stop.left > 0 && stop.left < png.readUInt32BE(16));
      assert.ok(stop.top > 0 && stop.top < png.readUInt32BE(20));
      assert.equal(
        nearby(deck, stop.x, 77, stop.facing === 1 ? 0 : Math.PI),
        stop,
      );
    }
  }
  for (const [name, levels] of [
    ["Music Hall", [8, 9]],
    ["Wonderland", [11, 12]],
    ["Arcade", [16]],
    ["Windjammer", [15]],
    ["El Loco Fresh", [16]],
    ["Main Dining Room", [3, 4, 5]],
  ]) {
    assert.deepEqual(
      [...new Set(stops.filter((s) => s.name === name).map((s) => s.number))],
      levels,
    );
  }
});

test("Lobby stairs follow the available levels and end at the top and bottom", () => {
  for (const [i, deck] of decks.entries()) {
    assert.equal(adjacentDeck(deck, 1), decks[i + 1]);
    assert.equal(adjacentDeck(deck, -1), decks[i - 1]);
    const p = { x: -265, y: 77, stride: 0 };
    assert.ok(inLobby(p));
    for (let n = 0; n < 240; n++) walk(p, deck, 1, 0, 1 / 120);
    assert.ok(p.x > 0);
    for (let n = 0; n < 240; n++) walk(p, deck, -1, 0, 1 / 120);
    assert.ok(inLobby(p));
  }
});
test("Cabin doors block both ways and only the open doorway admits a guest", () => {
  for (const s of stops.filter((s) => s.type === "room")) {
    const p = { x: s.x, y: 77, stride: 0 };
    function move(direction, ticks) {
      for (let n = 0; n < ticks; n++)
        walk(p, deckOf(s), 0, -s.facing * direction, 1 / 120);
    }
    move(1, 100);
    assert.ok(roomDepth(s, p) < 1.83);
    p.openDoor = s.id;
    move(1, 35);
    assert.ok(roomDepth(s, p) > 2.31);
    p.openDoor = null;
    move(-1, 100);
    assert.ok(roomDepth(s, p) > 1.83);
    p.openDoor = s.id;
    move(-1, 60);
    assert.ok(roomDepth(s, p) < 0);
    p.x += 40;
    move(1, 100);
    assert.ok(roomDepth(s, p) < 1.83);
  }
});
test("Suite balconies open only through the room and end at a railing", () => {
  for (const s of stops.filter((s) => s.balcony)) {
    const p = { x: s.x, y: 77 - 50 * s.facing, stride: 0 };
    for (let i = 0; i < 150; i++) walk(p, deckOf(s), 0, -s.facing, 1 / 120);
    assert.ok(roomDepth(s, p) > 8.9 && roomDepth(s, p) <= 9.1);
    for (let i = 0; i < 100; i++) walk(p, deckOf(s), s.facing, 0, 1 / 120);
    assert.ok(Math.abs(p.x - s.x) <= 28);
  }
});
test("Friends wait by default, follow only by invitation and stay outside cabins", () => {
  const friend = { x: 0, y: 87, stride: 0, heading: 0 },
    player = { x: 430, y: 10 };
  updateFriend(friend, player, false, 1);
  assert.equal(friend.x, 0);
  for (let i = 0; i < 600; i++) updateFriend(friend, player, true, 1 / 120);
  assert.ok(Math.abs(player.x - friend.x - 52) < 1);
  assert.equal(friend.y, 87);
  const x = friend.x;
  player.x = -100;
  updateFriend(friend, player, false, 1);
  assert.equal(friend.x, x);
  assert.equal(friend.moving, false);
});
test("Cabin furniture flanks a clear central aisle", () => {
  for (const s of stops.filter((s) => s.type === "room")) {
    const blocked = (x, z) =>
      obstructed(
        deckOf(s),
        s.x + x * 20 * s.facing,
        77 - (z + 2) * 10 * s.facing,
        s.id,
      );
    assert.ok(blocked(4, 3.6));
    assert.ok(blocked(-3.2, 3.6));
    assert.ok(blocked(4, 6.1));
    for (let z = 0; z < 6.1; z += 0.1) assert.ok(!blocked(0, z));
  }
});
