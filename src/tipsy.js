// Cartoon timing only. The clock is supplied by the exploration controller.
export const stepMs = 60000;
export const moods = ["Steady", "Relaxed", "Tipsy", "Wobbly", "Last call"];
const specials = new Map([
  ["Pub", "Draft beer"],
  ["Bionic Bar", "Robot rum punch"],
  ["Schooner Bar", "Espresso martini"],
  ["Giovanni’s Wine Bar", "House red"],
  ["The Vue Bar", "Sunset spritz"],
  ["The Lime & Coconut", "Piña colada"],
  ["Cantina Fresca", "Margarita"],
  ["Wipe Out Bar", "Rum runner"],
  ["Suite Lounge", "Champagne"],
  ["Rising Tide Bar", "Paloma"],
  ["Diamond Club", "Champagne"],
]);
export const adult = (id) => id === "barbra" || id === "kyle";
export const special = (id, place) =>
  adult(id) ? specials.get(place) : undefined;
export const level = (party, now) =>
  Math.max(0, Math.min(4, Math.ceil((party.until - now) / stepMs)));
export function restoreParty(data, id, now) {
  const until =
    adult(id) &&
    Number.isSafeInteger(data?.until) &&
    data.until > now &&
    data.until <= now + stepMs * 4
      ? data.until
      : 0;
  const memory =
    adult(id) && ["dance", "song", "stumble"].includes(data?.memory)
      ? data.memory
      : null;
  return { until, memory };
}
export function serve(party, id, place, now) {
  const current = level(party, now);
  if (!special(id, place) || current === 4) return false;
  party.until = Math.max(party.until, now) + stepMs;
  if (current === 3) party.memory = "stumble";
  return true;
}
const quips = {
  barbra: [
    "",
    "I packed a tiny umbrella. They put it in my glass!",
    "Hold my bag. I’m bringing back disco.",
    "That floor just tried to cut in.",
    "I’m perfec’ly fine. My sandals are seasick.",
  ],
  kyle: [
    "",
    "Now THIS is vacation.",
    "My hips found a shortcut!",
    "I think I turned left twice at the same palm tree.",
    "I know a shor… shor… where’d the buffet go?",
  ],
};
export const quip = (id, n) => quips[id]?.[n] ?? "";
export function reaction(friend, id, n, memory) {
  if (n === 0 && memory) {
    if (memory === "song")
      return id === "barbra"
        ? "I’m still humming your ballad about the buffet."
        : "The whole deck knows your pizza song now.";
    if (memory === "dance")
      return id === "barbra"
        ? "You taught the captain the handbag hustle!"
        : "Is that shortcut shuffle going to be a regular thing?";
    return "Remember when you asked the floor to hold still?";
  }
  const lines = {
    bryan: [
      "",
      "Can I have the little umbrella?",
      "Do the funny walk again!",
      "Are your feet arguing?",
      "I’ll get an adult. A different adult.",
    ],
    barbra: [
      "",
      "Enjoying yourself, Kyle?",
      "Those hips need a permit.",
      "That’s the third time you’ve waved at that chair.",
      "I’m walking you back. No shortcuts.",
    ],
    kyle: [
      "",
      "Looking relaxed, Barbra!",
      "Can you teach me that step?",
      "I’ll hold your bag. You hold the railing.",
      "Let’s find your cabin before you adopt another deck chair.",
    ],
  };
  return lines[friend]?.[n] ?? "";
}
export function song(id, n) {
  if (!n) return "♪ One more sunset, one more song… ♪";
  return id === "barbra"
    ? "♪ I will alwaaays love… the buffaaaay! ♪"
    : "♪ Take me hoooome, pizza rooooads! ♪";
}

// A lopsided stride, then a wider weave. Never move an idle player.
export function gait(stage, time) {
  const strength = Math.max(0, stage - 1);
  if (!strength) return { turn: 0, pace: 1, roll: 0 };
  return {
    turn:
      strength * (0.126 * Math.sin(time * 2.5) + 0.052 * Math.sin(time * 4.3)),
    pace: 1 - strength * 0.055 * (1 + Math.sin(time * 5)),
    roll: strength * 0.021 * Math.sin(time * 2.5),
  };
}
