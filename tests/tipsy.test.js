import test from "node:test";
import assert from "node:assert/strict";
import { journal, stops } from "../src/ship.js";
import {
  level,
  serve,
  special,
  stepMs,
  restoreParty,
  reaction,
  quip,
  song,
} from "../src/tipsy.js";

test("Only adult cast members get specials, separate from bag and quest drinks", () => {
  for (const stop of stops) {
    assert.equal(special("bryan", stop.name), undefined);
    const drink = special("barbra", stop.name);
    if (drink) {
      assert.ok(["bar", "lift"].includes(stop.type));
      assert.ok(!stops.some((s) => s.options.includes(drink)));
    }
  }
  const p = restoreParty({}, "bryan", 0);
  assert.equal(serve(p, "bryan", "Pub", 0), false);
  assert.equal(serve(p, "kyle", "Starbucks", 0), false);
  assert.equal(level(p, 1), 0);
});

test("Four stages, last call, cooldown and reload", () => {
  const now = 123456;
  const p = restoreParty(null, "barbra", now);
  for (let n = 1; n <= 4; n++) {
    assert.equal(serve(p, "barbra", "Schooner Bar", now + n * 1000), true);
    assert.equal(level(p, now + n * 1000), n);
  }
  assert.equal(serve(p, "barbra", "Pub", now + 5000), false);
  const raw = JSON.stringify({ party: p });
  for (let i = 0; i <= 4; i++) {
    const time = now + 1000 + i * stepMs;
    const save = journal(raw, "barbra", time);
    assert.equal(level(save.party, time), 4 - i);
    assert.equal(save.party.memory, "stumble");
  }
  assert.equal(journal(raw, "bryan", now + 5000).party.until, 0);
});
test("Friends remember karaoke after rest and react to the selected character", () => {
  const memory = restoreParty({ memory: "song", until: 0 }, "kyle", 9000);
  assert.match(reaction("barbra", "kyle", 0, memory.memory), /pizza/);
  assert.notEqual(song("barbra", 2), song("kyle", 2));
  assert.notEqual(quip("barbra", 4), quip("kyle", 4));
  assert.notEqual(reaction("bryan", "kyle", 3), reaction("barbra", "kyle", 3));
  assert.deepEqual(restoreParty({ until: 1e13, memory: "bogus" }, "kyle", 10), {
    until: 0,
    memory: null,
  });
});
