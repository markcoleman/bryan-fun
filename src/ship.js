import { promenadeBounds, gallerySurface, stairs } from "./promenade-layout.js";
import { fixtureCollision } from "./venue-layouts.js";
import { restoreParty } from "./tipsy.js";
// Each row is a bow-to-stern section. Paired entries face each other.
// Anchors in pixels on the supplied 2021 diagrams, before any display scaling.
// The longitudinal spacing is compressed for walking. Menus are fictional.
const routes = [
  [
    3,
    "Dining & cabins",
    [
      "200,737|Conference Center|show|Travel talk",
      "37,1000|Cabin 3206|room;362,1000|Cabin 3606|room",
      "100,1237|Cabin 3233|room",
      "200,1990|Main Dining Room|food|French onion soup|Baked Alaska",
    ],
  ],
  [
    4,
    "Entertainment Place",
    [
      "190,135|Royal Theater|show|Voices",
      "90,580|The Attic|show|Late comedy;310,548|Golden Room|game|Lucky strike",
      "269,640|Diamond Club|bar|Cappuccino",
      "190,764|Studio B|show|Ice spectacular",
      "66,900|Art Gallery|shop|Art print;192,894|Center Ice Rink|sport|Ice dance",
      "190,1180|Casino Royale|game|Lucky strike",
      "45,1434|Izumi|food|Salmon roll|Hibachi rice",
      "190,1650|Main Dining Room|food|Prawn cocktail|Crème brûlée",
    ],
  ],
  [
    5,
    "Royal Promenade",
    [
      "200,321|Spa|spa",
      "200,522|Royal Theater|show|The Effectors II",
      "34,650|Running Track|sport|Sprint",
      "194,906|Starbucks|bar|Cold brew|Iced chai",
      "98,954|Spotlight Karaoke|game|High note;304,950|Boleros|show|Salsa night",
      "179,1023|Promenade Shops|shop|Deck postcard",
      "108,1230|Pub|bar|Ginger ale|Lime soda;299,1270|Sorrento’s|food|Pepperoni slice|Margherita",
      "114,1400|Café Promenade|food|Croissant|Coconut cookie;298,1400|Next Cruise|shop|Itinerary",
      "104,1495|Guest Services|shop|Ship guide;200,1520|Rising Tide Bar|lift",
      "312,1610|Bionic Bar|bar|Robot fizz|Circuit cooler",
      "200,2012|Main Dining Room|food|Lobster tail|Cheesecake",
    ],
  ],
  [
    6,
    "Boardwalk",
    [
      "200,333|Fitness Center|sport|Sprint",
      "190,629|Vitality Café|bar|Green juice|Berry smoothie",
      "45,1000|Cabin 6190|room;353,1000|Cabin 6590|room",
      "291,1360|Picture This|shop|Portrait",
      "293,1415|Focus|shop|Print",
      "113,1477|Schooner Bar|bar|Piano punch|Ginger fizz;310,1507|Shore Excursions|shop|Island map",
      "288,1893|Boardwalk Dog House|food|Coney dog|Chicken dog",
      "205,1980|Carousel|ride",
      "291,2023|Sugar Beach|shop|Candy bracelet",
      "114,2094|Playmakers Sports Bar & Arcade|game|Hoops;293,2101|Boardwalk Retail|shop|Sailor hat",
      "300,2207|Johnny Rockets|food|Double burger|Onion rings",
      "205,2264|Ultimate Abyss exit|shop|Slide photo",
      "202,2424|AquaTheater|show|inTENse",
    ],
  ],
  [
    7,
    "Balconies",
    [
      "40,345|Forward cabins|room;330,345|Ocean view cabins|room",
      "125,651|Interior cabins|room",
      "103,2002|Boardwalk balconies|room;287,2002|Aft balconies|room",
      "36,2416|Rock Climbing Wall|sport|Summit;364,2416|Rock Climbing Wall|sport|Summit",
    ],
  ],
  [
    8,
    "Central Park",
    [
      "49,322|Forward cabins|room;351,322|Ocean view cabins|room",
      "110,716|Park Retail|shop|Crystal pendant;292,667|Giovanni’s Wine Bar|bar|Grape fizz|Mint lemonade",
      "106,835|Park Café|food|Roast beef roll|Fruit cup;290,871|Giovanni’s Kitchen|food|Truffle pizza|Tiramisu",
      "186,1000|Central Park|shop|Botanical print",
      "205,1120|Rising Tide Bar|lift",
      "109,1254|Chops Grille|food|Filet mignon|Key lime pie;292,1248|150 Central Park|food|Braised short rib|Fried cheesecake",
      "200,1615|Music Hall|show|Live band",
      "123,1800|Boardwalk balconies|room;355,1833|Aft balconies|room",
    ],
  ],
  ...[9, 10, 11, 12].map((n) => [
    n,
    "Staterooms",
    [
      "45,145|Forward cabins|room;352,145|Ocean view cabins|room",
      "123,333|Interior cabins|room",
      "112,724|Central Park balconies|room;288,724|Park view cabins|room",
      ...(n === 9
        ? ["200,1596|Music Hall|show|Live band"]
        : n > 10
          ? [
              "200," +
                (n === 11 ? 1518 : 1363) +
                "|Wonderland|food|Chocolate globe|Garden salad",
            ]
          : []),
      "124," +
        (n === 12 ? 1530 : 1780) +
        "|Boardwalk balconies|room;278," +
        (n === 12 ? 1530 : 1780) +
        "|Aft balconies|room",
      "48," + { 9: 2040, 10: 2004, 11: 1940, 12: 1780 }[n] + "|Aft suites|room",
    ],
  ]),
  [
    14,
    "Adventure Ocean",
    [
      "195,136|Adventure Ocean|game|Space race",
      "264,356|Puzzle Break Center|game|Star catcher",
      "43,710|Ocean view cabins|room;278,664|Central Park balconies|room",
      "198,1395|Card Room|game|Pairs",
      "278,1700|Aft balconies|room",
    ],
  ],
  [
    15,
    "Pool & Sports Zone",
    [
      "201,50|Solarium|pool",
      "195,202|Solarium Bistro|food|Greek salad|Pita platter",
      "34,320|The Vue Bar|bar|Sunrise cooler|Lemon spritz;360,315|Whirlpool|pool",
      "325,483|The Perfect Storm|sport|Waterslide",
      "84,614|Splashaway Bay|pool;321,626|Beach Pool|pool",
      "121,785|The Lime & Coconut|bar|Coconut cooler|Lime slush;268,785|The Lime & Coconut|bar|Island punch|Lime soda",
      "122,922|Main Pool|pool;323,922|Main Pool|pool",
      "350,1242|Specialty Dining|food|Chicken & waffles|Cornbread",
      "89,1394|Windjammer|food|Buffet tower|Cinnamon roll;307,1394|Windjammer|food|Fruit bowl|Pancakes",
      "95,1630|FlowRider|sport|Catch a wave;310,1624|Wonder Playscape|sport|Climb",
    ],
  ],
  [
    16,
    "Sun deck",
    [
      "200,94|Hooked Seafood|food|Crab cakes|Sea bass",
      "201,656|The Lime & Coconut|bar|Lime soda|Island punch",
      "75,981|Sun Deck Retail|shop|Sun visor;330,1038|Arcade|game|Meteor dash",
      "75,1090|Social100|show|Teen disco;331,1081|El Loco Fresh|food|Fish taco|Quesadilla",
      "299,1202|Cantina Fresca|bar|Mango agua fresca|Limeade",
      "92,1371|Sports Court|sport|Free throw;332,1370|Wonder Dunes|sport|Putt",
      "207,1450|Zip Line|sport|Zip across",
      "94,1510|FlowRider|sport|Catch a wave;310,1506|Wonder Playscape|sport|Climb",
      "201,1533|Wipe Out Bar|bar|Surf shake|Berry ice",
      "200,1582|Ultimate Abyss|slide",
    ],
  ],
  [
    17,
    "Suite Neighborhood",
    [
      "95,168|Social 100 Patio|show|Patio party",
      "73,932|Suite 1712|room;326,932|Suite 1762|room",
      "62,1104|Suite Lounge|bar|Royal punch|Sparkling water;197,1094|Coastal Kitchen|food|Sea bass|Chocolate cake",
    ],
  ],
  [
    18,
    "Loft suites",
    [
      "80,834|Suite 1820|room;318,834|Suite 1850|room",
      ...[22, 24, 26, 28, 30, 32, 34, 36, 38].map(
        (v, i) =>
          "52," +
          (877 + i * 27) +
          "|Suite 18" +
          v +
          "|room;348," +
          (877 + i * 27) +
          "|Suite 18" +
          (v + 30) +
          "|room",
      ),
    ],
  ],
];
export const decks = routes.map(([number, title, rows]) => {
  const sections = rows.map((line, i) =>
    line.split(";").map((entry, j) => {
      const [point, name, type, ...options] = entry.split("|");
      const [left, top] = point.split(",").map(Number);
      const side = left < 155 ? "Port" : left > 245 ? "Starboard" : "Center";
      const facing = line.includes(";")
        ? j
          ? 1
          : -1
        : side === "Port"
          ? -1
          : 1;
      return {
        name,
        type,
        options,
        id: number + "-" + i + "-" + j,
        x: i * 430,
        number,
        left,
        top,
        side,
        facing,
        balcony:
          type === "room" &&
          number !== 8 &&
          /^(Suite |Aft suites|Aft balconies)/.test(name),
        primary: j === 0,
      };
    }),
  );
  const stops = sections.flat();
  return {
    number,
    title,
    sections,
    stops,
    promenade: number === 5 ? promenadeBounds(stops) : null,
  };
});
export function nearby(deck, x, y, yaw = 0) {
  const row =
    deck.sections[clamp(Math.round(x / 430), 0, deck.sections.length - 1)];
  const facing =
    Math.abs(y - 77) < 13 ? Math.sign(Math.cos(yaw)) : Math.sign(77 - y);
  return row.find((s) => s.facing === facing) ?? row[0];
}
export const stops = decks.flatMap((d) => d.stops);
export const deckOf = (stop) => decks.find((d) => d.number === stop.number);
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
// Positions use 20 units per metre lengthwise and 10 across the beam.
export const inLobby = (p) => p.x < -215;
export const adjacentDeck = (deck, direction) =>
  decks[decks.indexOf(deck) + direction];
export const roomDepth = (s, p) => (s.facing * (77 - p.y)) / 10 - 2;
// Height of the water at a walking position. Pool-local coordinates are metres.
export function swimSurface(stop, x, y) {
  const u = (x - stop.x) / 20;
  const depth = (stop.facing * (77 - y)) / 10 - 2;
  if (stop.type !== "pool") return null;
  if (stop.name === "Whirlpool")
    return (u / 3.2) ** 2 + ((depth - 4.5) / 2.58) ** 2 < 1 ? 0.621 : null;
  const cornerX = Math.max(0, Math.abs(u) - (11.55 / 2 - 1.35));
  const cornerZ = Math.max(0, Math.abs(depth - 3.7) - (7.42 / 2 - 1.35));
  return cornerX * cornerX + cornerZ * cornerZ < 1.35 ** 2 ? 0.153 : null;
}
export function obstructed(deck, x, y, openDoor, upstairs = false) {
  if (deck.promenade) {
    const z = (y - 77) / 10;
    const surface = gallerySurface(deck.promenade, x / 20, z, upstairs);
    if (upstairs) return surface === null;
    const u = x / 20 - deck.promenade.start;
    if (
      u >= stairs.foot &&
      u <= stairs.end &&
      z >= stairs.inner &&
      z <= stairs.outer
    )
      return surface === null;
  }
  if (x < -340 || x > deck.stops.at(-1).x + 190) return true;
  if (x < -204) return Math.abs(y - 77) > 44;
  const s = nearby(deck, x, y);
  const u = (s.facing * (x - s.x)) / 20,
    v = (s.facing * (y - 77)) / 10 + 2,
    a = Math.abs(u);
  // The displayed convertible is shared by the two facing stops in this row.
  if (
    deck.number === 5 &&
    deck.sections[s.x / 430][0].name === "Café Promenade"
  ) {
    const dx = (x - s.x) / 20 - 3.1,
      dz = (y - 77) / 10 - 2.75;
    if (
      Math.abs(dx * Math.cos(0.22) + dz * Math.sin(0.22)) < 2.48 &&
      Math.abs(dz * Math.cos(0.22) - dx * Math.sin(0.22)) < 1.12
    )
      return true;
  }
  if (s.name === "AquaTheater") {
    const width = Math.abs((y - 77) / 10);
    // Center steps and two side aisles between the curved benches.
    const radius = Math.hypot(width / 1.67, 6.7 - (x - s.x) / 20);
    return (
      width > 0.45 &&
      Math.abs(width - 3.6) > 0.53 &&
      width < 8.8 &&
      radius > 4.78 &&
      radius < 7.18
    );
  }
  if (s.name === "Central Park") return Math.abs(y - 77) > 16;
  if (s.name === "Ultimate Abyss exit")
    return (
      (x > s.x + 96 && Math.abs(y - 77) > 6 && Math.abs(y - 77) < 36) ||
      Math.abs(Math.abs(y - 77) - 60) < 16
    );
  if (s.type === "room") {
    // The front wall meets both side walls. Only the central sliding door opens.
    if (
      a < 7.26 &&
      Math.abs(v + 1.83) < 0.48 &&
      (openDoor !== s.id || a > 0.94)
    )
      return true;
    if (a < 7.26 && v < -6.14) return !s.balcony || a > 1.38 || v < -9.1;
    if (v < -2.1 && a < 7.26) {
      if (u > 1.96 && v > -5.36) return true; // bed
      if (u < -2.15 && v > -5.35) return true; // vanity and stool
      if (v < -5.78 && a > 1.4) return true; // lounge and drapes
    }
  }
  if (v > 1) return false;
  if (a > 9.45 && Math.abs(v + 0.97) < 0.52) return true;
  if (a > 8.2 && a < 9.85 && Math.abs(v + 6.2) < 1.1) return true;
  const fixture = fixtureCollision(s.name, u, -v);
  if (fixture !== undefined) return fixture;
  switch (s.type) {
    case "pool":
      if (s.name === "Whirlpool")
        return a > 5.75 && a < 8.05 && v < -0.3 && v > -5.23;
      if (
        s.name === "Splashaway Bay" &&
        (u - 1.57) ** 2 + (v + 5.4) ** 2 < 1.35 ** 2
      )
        return true;
      if (
        (s.name === "Main Pool" || s.name === "Beach Pool") &&
        ((v < -7.14 && a < 6.76) ||
          (a > 4.81 && a < 7.49 && v < -7.04 && v > -9.3))
      )
        return true;
      return a > 5.9 && a < 9.1 && v < -0.25 && v > -6;
    case "sport":
      if (["Rock Climbing Wall", "Wonder Playscape"].includes(s.name))
        return v < -5.22 && a < 5.94;
      if (s.name === "FlowRider") return v < -0.6 && a < 5.5;
      if (s.name === "Fitness Center") return v < -2 && v > -6 && a < 5;
      return s.name === "The Perfect Storm"
        ? v < -0.8 && a < 5
        : Math.abs(a - 5) < 0.54 && Math.abs(v + 6) < 0.55;
    case "slide":
      return v < -0.8 && a < 5;
    case "ride":
      return Math.hypot(u, v + 5) < 4.05;
  }
  if (v < -1.35 && a > 6.06 && a < 7.26) return true;
  if (a > 7.25) return false;
  if (v < -7.18) return true;
  if (s.type === "room") return false;
  if (s.type === "spa") return v < -3.78 && u < 0.4 && u > -4.4;
  if (s.type === "show") return v < -2.14;
  if (s.type === "game") return a < 5.77 && v < -4.22;
  return a < 5.85 && v < -1.58;
}
export function walk(player, deck, dx, dy, dt) {
  const k = (dt * 138) / Math.max(1, Math.hypot(dx, dy));
  let x = clamp(player.x + dx * k, -340, deck.stops.at(-1).x + 182);
  if (obstructed(deck, x, player.y, player.openDoor, player.upstairs))
    x = player.x;
  const room = nearby(deck, x, player.y);
  const reach = room.balcony && roomDepth(room, player) > 6.14 ? 111 : 97;
  let y = clamp(player.y + dy * k * 0.5, 77 - reach, 77 + reach);
  if (obstructed(deck, x, y, player.openDoor, player.upstairs)) y = player.y;
  if (deck.promenade) {
    player.elevation =
      gallerySurface(deck.promenade, x / 20, (y - 77) / 10, player.upstairs) ??
      0;
    player.upstairs = player.elevation > 0;
  }
  player.stride += Math.hypot(x - player.x, (y - player.y) * 2);
  player.moving = x !== player.x || y !== player.y;
  Object.assign(player, { x, y });
}
export function journal(raw, id, now = 0) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {}
  const valid = (items, list) =>
    Array.isArray(items)
      ? [...new Set(items.filter((v) => list.includes(v)))]
      : [];
  return {
    location:
      stops.find((s) => s.id === data?.location) ??
      stops.find((s) => s.name === "Beach Pool"),
    visited: valid(
      data?.visited,
      stops.map((s) => s.id),
    ),
    items: valid(
      data?.items,
      stops.flatMap((s) => s.options),
    ),
    quests: valid(data?.quests, ["bryan", "barbra", "kyle"]),
    best: clamp(Math.floor(Number(data?.best) || 0), 0, 5),
    evening: data?.evening === true,
    party: restoreParty(data?.party, id, now),
  };
}
export const requests = {
  bryan: [
    "Onion rings",
    "Johnny Rockets",
    "I’ve been doing laps around the carousel. Some onion rings would really round out my day.",
  ],
  barbra: [
    "Mint lemonade",
    "Giovanni’s Wine Bar",
    "I saved you a seat in the shade. Bring me a mint lemonade before Kyle finds it.",
  ],
  kyle: [
    "Fish taco",
    "El Loco Fresh",
    "I found a shortcut to the buffet. It ends at a wall. Can you grab me a fish taco?",
  ],
};
export const verbs = {
  room: "Rest",
  food: "Order",
  bar: "Drinks",
  pool: "Swim",
  game: "Play",
  sport: "Play",
  show: "Join",
  shop: "Browse",
  lift: "Ride",
  ride: "Ride",
  slide: "Slide",
  spa: "Relax",
};

// Friends wait beside the main corridor. Only an invited friend walks along it.
// Using the longitudinal distance keeps them outside venues and private rooms.
export function updateFriend(friend, player, invited, dt) {
  const gap = player.x - friend.x;
  const distance = invited ? Math.max(0, Math.abs(gap) - 52) : 0;
  const step = Math.min(distance, dt * 154, dt * distance * 4);
  friend.moving = step > 0.01;
  if (!friend.moving) return;
  friend.x += Math.sign(gap) * step;
  friend.heading = (Math.sign(gap) * Math.PI) / 2;
  friend.stride += step;
}
