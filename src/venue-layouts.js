// Fixture footprints in metres. X runs along the storefront and depth increases
// from the promenade toward the back wall in each stop's local coordinates.
const rect = (left, right, front, back) => (x, depth) =>
  x > left && x < right && depth > front && depth < back;
const ellipse =
  (cx, cd, rx, rd = rx) =>
  (x, depth) =>
    ((x - cx) / rx) ** 2 + ((depth - cd) / rd) ** 2 < 1;

// The club entrance and the patio tables face each other across the atrium.
function clubPatio(center) {
  return [
    rect(center - 2.14, center + 2.14, 3.51, 5.85),
    rect(center - 9.68, center + 9.68, 5.62, 6.17),
    ...[-7.5, -3.7, 3.7, 7.5].map((offset) =>
      rect(center + offset - 1.29, center + offset + 1.29, 3.79, 4.83),
    ),
  ];
}

const footprints = new Map([
  ["Boleros", clubPatio(-1)],
  ["Spotlight Karaoke", clubPatio(1)],
  ["Starbucks", [rect(-4.27, 4.27, -0.13, 3.63)]],
  [
    "Johnny Rockets",
    [
      ...[-4.63, 0, 4.63].map((x) => rect(x - 1.44, x + 1.44, 1.66, 3.02)),
      ...[-6.7, -2.22, 2.22, 6.7].map((x) =>
        rect(x - 0.3, x + 0.3, 4.45, 5.09),
      ),
      ellipse(-6.45, 1.35, 0.66), // Host stand.
      rect(1.3, 6.8, 5.15, 6.17), // Counter stools.
      rect(-6.8, 6.8, 6.02, 8.6),
    ],
  ],
  [
    "Boardwalk Dog House",
    [
      ...[-2.95, 0, 2.95].map((x) => ellipse(x, 2.14, 0.68)),
      ellipse(5.43, 2.87, 0.89), // Mustard bottle.
      rect(-4.9, 4.9, 3.62, 7.7),
      rect(-6.75, 6.75, 7.63, 8.35),
    ],
  ],
  [
    "Sugar Beach",
    [
      ...[-1, 1].flatMap((side) => {
        const x = side * 4.47;
        return [
          rect(x - 2.58, x + 2.58, 3.19, 4.07),
          rect(6.83 * side - 0.36, 6.83 * side + 0.36, 3.45, 7.9),
        ];
      }),
      rect(3.08, 6.12, 1.63, 2.71), // Stools.
      rect(-1.87, 1.87, 5.22, 6.7), // Candy island.
      rect(-7.05, 7.05, 7.44, 8.21),
    ],
  ],
  [
    "Ultimate Abyss",
    [
      rect(-2.4, 2.4, 2.03, 7.7), // Stair flight.
      rect(-5.44, 5.44, 5.48, 9.36), // Chutes behind the landing.
      ...[-2.83, 2.83].map((x) => rect(x - 0.26, x + 0.26, 1.14, 5.28)),
    ],
  ],
  [
    "Wonder Dunes",
    [
      ellipse(-3.25, 4.96, 2.48, 1.22), // Whale.
      ellipse(3.29, 5.01, 1.78), // Octopus.
      ellipse(-6.47, 3.5, 0.72), // Turtle.
      ...[
        [-6.6, 6.08],
        [0.24, 7.1],
        [6.72, 6.54],
      ].map(([x, d]) => ellipse(x, d, 0.72)),
      rect(-7.75, 7.75, 7.42, 8.28),
    ],
  ],
]);

// Use the standard stop rules for venues without a custom layout.
export function fixtureCollision(name, x, depth) {
  return footprints.get(name)?.some((contains) => contains(x, depth));
}
