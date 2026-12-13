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
  swimSurface,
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

test("The promenade car leaves a walkable aisle, and its display footprint blocks approach", () => {
  const s = stops.find((stop) => stop.name === "Café Promenade");
  const deck = deckOf(s);
  assert.equal(obstructed(deck, s.x + 3.1 * 20, 77 + 2.75 * 10), true);
  assert.equal(obstructed(deck, s.x + 3.1 * 20, 77), false);
});

test("Dive entries reach open water, and pool corners and whirlpool steps stay dry", () => {
  for (const s of stops.filter((stop) => stop.type === "pool")) {
    const y = 77 - 50 * s.facing;
    assert.equal(obstructed(deckOf(s), s.x, y), false);
    assert.equal(
      swimSurface(s, s.x, y),
      s.name === "Whirlpool" ? 0.621 : 0.153,
    );
    assert.equal(swimSurface(s, s.x, 77), null);
    assert.equal(
      swimSurface(s, s.x + 5.7 * 20, 77 - 2.1 * 10 * s.facing),
      null,
    );
  }
});

test("Boardwalk doorways and deck 16 approaches thread between the modeled fixtures", () => {
  const layouts = [
    [
      "Sugar Beach",
      [
        [0, 3.63],
        [2.92, 5.96],
      ],
      [
        [4, 3.63],
        [0.9, 5.96],
      ],
    ],
    [
      "Johnny Rockets",
      [
        [2.31, 2.34],
        [0, 4.77],
      ],
      [
        [0, 2.34],
        [6.7, 4.77],
      ],
    ],
    [
      "Boardwalk Dog House",
      [
        [1.49, 2.14],
        [0, 3.25],
      ],
      [
        [0, 4.4],
        [5.43, 2.87],
      ],
    ],
    [
      "Ultimate Abyss",
      [
        [0, 1.6],
        [3.1, 3.1],
      ],
      [
        [0, 2.4],
        [4.6, 6.3],
      ],
    ],
    [
      "Wonder Dunes",
      [
        [0, 4.35],
        [3.1, 1.9],
      ],
      [
        [3.29, 5.01],
        [-3.54, 4.96],
      ],
    ],
  ];
  for (const [name, open, blocked] of layouts) {
    const stop = stops.find((s) => s.name === name);
    const solid = ([x, depth]) =>
      obstructed(
        deckOf(stop),
        stop.x + x * stop.facing * 20,
        77 - (depth + 2) * stop.facing * 10,
      );
    for (const point of open)
      assert.equal(solid(point), false, name + " approach " + point);
    for (const point of blocked)
      assert.equal(solid(point), true, name + " fixture " + point);
  }
});

test("The Starbucks island has an open aisle on all four sides", () => {
  const stop = stops.find((s) => s.name === "Starbucks"),
    deck = deckOf(stop);
  const blocked = (x, z) => obstructed(deck, stop.x + x * 20, 77 + z * 10);
  assert.ok(blocked(0, -3.75));
  for (const [x, z] of [
    [0, 0],
    [0, -6.1],
    [-4.8, -3.75],
    [4.8, -3.75],
  ])
    assert.equal(blocked(x, z), false);
});

test("The promenade stairs connect to the gallery through its rail opening and back to the floor", () => {
  const stop = stops.find((s) => s.name === "Starbucks"),
    deck = deckOf(stop);
  const p = { x: stop.x - 8 * 20, y: 77 + 4.7 * 10, stride: 0 };
  const move = (dx, dy, n) => {
    for (let i = 0; i < n; i++) walk(p, deck, dx, dy, 1 / 120);
  };
  move(1, 0, 86);
  assert.ok(p.upstairs && p.elevation > 2 && p.elevation < 2.5);
  move(0, -1, 75);
  assert.ok(p.y >= 77 + 3.65 * 10);
  move(1, 0, 110);
  assert.equal(p.elevation, 4.8);
  move(0, 1, 79);
  assert.ok(p.y > 77 + 7.8 * 10);
  move(1, 0, 410);
  assert.ok(p.x > stop.x + 430 && p.elevation === 4.8);
  move(0, -1, 100);
  assert.ok(p.y >= 77 + 5.87 * 10 && p.elevation === 4.8);
  move(0, 1, 80);
  move(-1, 0, 410);
  move(0, -1, 135);
  assert.ok(p.y >= 77 + 3.65 * 10 && p.y <= 77 + 5.75 * 10);
  move(-1, 0, 220);
  assert.equal(p.elevation, 0);
  assert.equal(p.upstairs, false);
  // Approaching a stair sideways from the lower floor cannot teleport to the landing.
  assert.ok(obstructed(deck, stop.x, 77 + 4.7 * 10));
});
