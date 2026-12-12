"""Original Boardwalk and sports deck models, in metres with the aisle toward -Y."""

from itertools import pairwise
from math import cos, pi, sin, tau

cream, porcelain, chrome, coal = "ffefce", "f6f1df", "aebfc8", "263746"
red, oxblood, gold = "ce2536", "802332", "efb53a"
mint, teal, pink = "71d9bd", "3bafa8", "ef779c"
timber = "bb895e"


def disc(m, x, y, z, radius, color, sides=28):
    # A face in the facade plane, its normal pointing into the aisle.
    m.panel(
        [
            (x + radius * cos(tau * i / sides), y, z + radius * sin(tau * i / sides))
            for i in range(sides)
        ],
        color,
    )


def horizontal_trim(m, edge, depth, height, face, top):
    for a, b in pairwise(edge):
        x, y, z = a
        u, v, w = b
        m.panel([a, b, (u, v, w + height), (x, y, z + height)], face)
        m.panel(
            [
                (x, y, z + height),
                (u, v, w + height),
                (u, v + depth, w + height),
                (x, y + depth, z + height),
            ],
            top,
        )


def diner_table(m):
    m.turn(
        [
            (0, 0.37, 0.37),
            (0.07, 0.39, 0.39),
            (0.115, 0.16, 0.16),
            (0.13, 0.062, 0.062),
            (0.79, 0.062, 0.062),
            (0.8, 0.59, 0.59),
            (0.86, 0.59, 0.59),
        ],
        chrome,
    )
    m.turn([(0.864, 0.565, 0.565), (0.882, 0.565, 0.565)], "e9d9a8")
    for dy, c in [(-0.09, red), (0.08, gold)]:
        with m.at(0.29, dy, 0.885):
            m.turn(
                [
                    (0, 0.052, 0.052),
                    (0.14, 0.052, 0.052),
                    (0.17, 0.032, 0.032),
                    (0.21, 0.012, 0.012),
                ],
                c,
                10,
            )
    for side in [-1, 1]:
        with m.at(side * 0.92, 0, 0, yaw=side * pi / 2):
            for x in [-0.21, 0.21]:
                m.pipe(
                    [
                        (x, -0.23, 0.035),
                        (x, -0.18, 0.43),
                        (x, 0.16, 0.44),
                        (x, 0.23, 0.035),
                    ],
                    0.026,
                    chrome,
                )
                m.pipe([(x, 0.16, 0.4), (x, 0.18, 0.7), (x, 0.18, 0.89)], 0.023, chrome)
            m.box(0, 0, 0.455, 0.53, 0.44, 0.09, red)
            m.box(0, 0.18, 0.76, 0.53, 0.082, 0.2, red)
            m.pipe([(-0.26, 0.18, 0.85), (0.26, 0.18, 0.85)], 0.024, chrome)


def diner(m):
    m.box(0, 5.27, 0.044, 14.15, 6.5, 0.085, "bab3a0")
    for i in range(24):
        for j in range(5):
            m.box(
                (i - 11.5) * 0.53,
                5.55 + j * 0.53,
                0.096,
                0.526,
                0.526,
                0.012,
                "333e43" if (i + j) % 2 else porcelain,
            )
    m.box(0, 8.27, 1.9, 14.2, 0.23, 3.8, "b3bbb9")
    for i in [-2, -1, 0, 1, 2]:
        x = i * 2.68
        m.box(x, 8.13, 2.03, 2.52, 0.05, 2.22, "646b66")
        m.box(x, 8.08, 2.04, 2.43, 0.025, 0.065, chrome)
        if i > 0:
            m.box(x, 6.76, 0.65, 2.67, 0.88, 1.10, red)
            m.box(x, 6.7, 1.27, 2.67, 1.06, 0.14, chrome)
            m.box(x, 6.24, 0.69, 2.65, 0.042, 0.064, porcelain)
            for offset in [-0.61, 0.61]:
                with m.at(x + offset, 5.66, 0.10):
                    m.turn(
                        [
                            (0, 0.23, 0.23),
                            (0.06, 0.25, 0.25),
                            (0.11, 0.066, 0.066),
                            (0.65, 0.066, 0.066),
                            (0.67, 0.28, 0.28),
                            (0.73, 0.28, 0.28),
                        ],
                        chrome,
                    )
                    m.turn([(0.73, 0.27, 0.27), (0.82, 0.27, 0.27)], red)
            continue
        m.box(x, 6.81, 0.56, 1.86, 1.22, 1.02, oxblood)
        m.box(x, 6.65, 0.74, 1.89, 1.21, 0.18, red)
        m.box(x, 7.3, 1.05, 1.88, 0.26, 0.69, red)
        for j in range(6):
            m.pipe(
                [
                    (x - 0.78 + j * 0.31, 7.145, 0.89),
                    (x - 0.78 + j * 0.31, 7.145, 1.34),
                ],
                0.016,
                "f8b6a7",
                6,
            )
        m.box(x, 5.91, 0.90, 1.54, 0.71, 0.09, porcelain)
        m.pipe([(x, 5.91, 0.09), (x, 5.91, 0.87)], 0.072, chrome)
    m.box(0, 6.45, 3.72, 14.04, 3.17, 0.16, porcelain)
    for x in [-4.1, 0, 4.1]:
        with m.at(x, 5.58, 3.59):
            m.turn(
                [(0, 0.33, 0.33), (0.08, 0.34, 0.34), (0.11, 0.24, 0.24)], "ffe4aa", 18
            )
    for x in [-6.7, -2.22, 2.22, 6.7]:
        m.pipe([(x, 4.77, 0.08), (x, 4.77, 3.72)], 0.112, chrome, 14)
    m.box(0, 5.1, 4.64, 14.4, 0.64, 2.0, timber)
    for i in range(9):
        m.box(0, 4.77, 3.77 + i * 0.228, 14.42, 0.028, 0.038, "977350")
    for x in [-5.98, -4.82, -3.66, 3.66, 4.82, 5.98]:
        for r, y, c in [
            (0.45, 4.74, porcelain),
            (0.36, 4.73, chrome),
            (0.3, 4.72, "475763"),
        ]:
            disc(m, x, y, 4.68, r, c)
        for i in range(-2, 3):
            half = (0.29**2 - (i * 0.096) ** 2) ** 0.5
            m.box(x, 4.70, 4.68 + i * 0.096, half * 2, 0.034, 0.019, chrome)
    # The canopy undulates both in plan and across the section, like a chrome bumper.
    edge = []
    for i in range(53):
        x = -7.15 + i * 0.275
        edge.append((x, 3.21 - 0.31 * cos(x * 1.12), 3.61 + 0.215 * cos(x * 1.12)))
    horizontal_trim(m, edge, 1.88, 0.32, red, "a34a47")
    for dz, c in [(0.015, gold), (0.09, "ffba63"), (0.305, chrome), (0.36, porcelain)]:
        m.pipe([(x, y - 0.018, z + dz) for x, y, z in edge], 0.038, c, 8)
    m.box(0, 4.45, 4.74, 2.8, 0.29, 1.59, porcelain)
    for x in [-1.29, 1.29]:
        for d in [-0.055, 0.055]:
            m.pipe([(x + d, 4.28, 4.02), (x + d, 4.28, 5.47)], 0.026, chrome)
    for x in [-4.63, 0, 4.63]:
        with m.at(x, 2.34, 0.09):
            diner_table(m)
            m.pipe([(0, 0, 0.87), (0, 0, 2.71)], 0.037, chrome)
            m.turn(
                [(2.52, 1.62, 1.62), (2.65, 1.53, 1.53), (2.99, 0.11, 0.11)],
                red,
                10,
                False,
            )
            for i in range(10):
                a = i * tau / 10
                m.pipe(
                    [(0, 0, 2.99), (1.52 * cos(a), 1.52 * sin(a), 2.65)],
                    0.013,
                    "e9645a",
                    5,
                )
            m.oval(0, 0, 3.0, 0.068, 0.068, 0.08, oxblood)
    # White host stand with a dark kick plate at the patio entrance.
    with m.at(-6.45, 1.35, 0.015):
        m.turn(
            [
                (0, 0.44, 0.33),
                (0.14, 0.46, 0.35),
                (0.17, 0.42, 0.32),
                (1.1, 0.42, 0.32),
                (1.2, 0.46, 0.35),
            ],
            porcelain,
        )
        m.turn([(0.02, 0.461, 0.354), (0.12, 0.461, 0.354)], coal)
        m.box(0, -0.1, 1.26, 0.76, 0.49, 0.09, red)


def dog_house(m):
    m.box(0, 5.39, 0.05, 13.3, 6.49, 0.1, "e9cf9d")
    for i in range(-7, 8):
        for j in range(5):
            if (i + j) % 3 == 0:
                with m.at(i * 0.82, 2.57 + j * 1.13, 0.112, yaw=pi / 4):
                    m.box(0, 0, 0, 0.48, 0.48, 0.014, "bb5c48")
    m.box(0, 7.93, 2.26, 13.23, 0.26, 4.52, "95683f")
    m.box(0.52, 7.50, 2.05, 1.14, 0.16, 1.75, porcelain)
    m.box(0.52, 7.403, 2.05, 0.98, 0.03, 1.58, red)
    for i in range(5):
        m.box(0.50, 7.38, 2.45 - i * 0.19, 0.63 - i % 2 * 0.18, 0.023, 0.041, cream)
    for x in [-5.5, -2.76, 0, 2.76, 5.5]:
        m.oval(x, 4.06, 3.55, 0.14, 0.14, 0.056, "ffe8a8")
    for i in range(-10, 11):
        for j in range(3):
            m.box(
                i * 0.51,
                7.77,
                0.93 + j * 0.52,
                0.5,
                0.05,
                0.5,
                ["e3c596", "f1d698", "eee0b5"][(i + j) % 3],
            )
            disc(m, i * 0.51, 7.735, 0.93 + j * 0.52, 0.057, "b77657", 8)
    m.box(0, 4.47, 0.56, 9.19, 1.19, 1.11, "abb2a9")
    for i in range(33):
        m.box(-4.49 + i * 0.28, 3.86, 0.56, 0.036, 0.042, 1.05, chrome)
    m.box(0, 4.45, 1.14, 9.42, 1.4, 0.12, red)
    for i in range(5):
        x = -3.41 + i * 1.7
        m.box(x, 4.41, 1.214, 1.57, 0.8, 0.07, chrome)
        for j in range(5):
            m.pipe(
                [
                    (x - 0.53 + j * 0.245, 4.13, 1.28),
                    (x - 0.48 + j * 0.245, 4.4, 1.31),
                    (x - 0.50 + j * 0.245, 4.69, 1.28),
                ],
                0.087,
                ["bc6c3c", "a85d45", "de9847"][i % 3],
                8,
            )
    for x in [-4.4, -1.49, 1.49, 4.4]:
        m.pipe([(x, 4.04, 1.2), (x, 4.04, 1.72), (x, 4.58, 1.91)], 0.033, chrome)
    m.pipe([(-4.43, 4.04, 1.72), (4.43, 4.04, 1.72)], 0.037, chrome)
    # The striped metal hood frames an inset arched black sign.
    m.box(0, 4.9, 3.66, 12.54, 3.24, 0.24, "cfaa78")
    for i in range(94):
        x = -6.26 + i * 0.135
        m.panel(
            [
                (x, 3.19, 3.77),
                (x + 0.134, 3.19, 3.77),
                (x + 0.134, 4.26, 4.79),
                (x, 4.26, 4.79),
            ],
            ["81929a", "a5b2b4", "c5cfcd"][i % 3],
        )
    m.box(0, 4.53, 5.22, 12.57, 0.42, 0.9, "3c3540")
    for i in range(-5, 6):
        x = i * 1.08
        c = red if i % 2 else gold
        m.box(x, 4.297, 4.99, 0.35, 0.025, 0.37, c)
        m.box(x, 4.296, 5.22, 0.23, 0.027, 0.13, c)
        m.pipe([(x, 4.284, 5.27), (x, 4.284, 5.48)], [0.067, 0.019], c)
    arch = [
        (3.12 * cos(pi * i / 36), 3.04, 3.79 + 1.46 * sin(pi * i / 36))
        for i in range(37)
    ]
    m.panel(arch, "292634")
    m.pipe(arch, 0.089, chrome)
    m.pipe([(-3.12, 3.02, 3.76), (3.12, 3.02, 3.76)], 0.064, chrome)
    for x in [-5.45, 5.45]:
        m.pipe([(x, 4.74, 0.09), (x, 4.74, 3.58)], 0.12, "ae9778")
    # Oversized squeeze bottle at the edge of the hatch.
    with m.at(5.43, 2.87, 0.11):
        m.turn(
            [
                (0, 0.62, 0.62),
                (0.15, 0.68, 0.68),
                (2.73, 0.68, 0.68),
                (2.96, 0.6, 0.6),
                (3.05, 0.43, 0.43),
                (3.26, 0.42, 0.42),
                (3.29, 0.29, 0.29),
                (3.79, 0.075, 0.075),
                (3.86, 0.059, 0.059),
            ],
            "f2bc22",
            32,
        )
        for z in [0.24, 0.36, 2.67, 2.76]:
            m.turn([(z, 0.684, 0.684), (z + 0.033, 0.684, 0.684)], "af821e", 30)
    for x in [-2.95, 0, 2.95]:
        m.pipe([(x, 2.14, 0.13), (x, 2.14, 1.08)], 0.046, chrome)
        with m.at(x, 2.14, 0.12):
            m.turn([(0, 0.24, 0.24), (0.06, 0.24, 0.24)], chrome)
            m.turn([(0.953, 0.48, 0.48), (1.0, 0.48, 0.48)], red)


def candy_spiral(m, accent):
    def point(radius, spoke):
        angle = spoke * tau / 8 + radius * 0.91
        return (radius * cos(angle), -0.10 * (1 - radius**2), radius * sin(angle))

    for sector in range(8):
        color = porcelain if sector % 2 else (accent if sector % 4 else teal)
        for j in range(7):
            for k in range(3):
                a, b = sector + k / 3, sector + (k + 1) / 3
                face = [point(j / 7, a), point((j + 1) / 7, a), point((j + 1) / 7, b)]
                if j:
                    face.append(point(j / 7, b))
                m.panel(face, color)


def sugar_beach(m):
    wall = "fff4d4"
    m.box(0, 5.21, 0.054, 13.79, 6.85, 0.106, porcelain)
    for i in range(30):
        m.box(
            (i - 14.5) * 0.45,
            1.86,
            0.112,
            0.448,
            0.35,
            0.012,
            coal if i % 2 else porcelain,
        )
    m.box(0, 7.92, 2.2, 13.77, 0.2, 4.4, "ffe2a1")
    # Clear bins and rainbow bulk-candy tubes can be seen through the open doors.
    spectrum = [
        "e07492",
        "f39c9a",
        "e88643",
        "efb235",
        "ecd54a",
        "88be67",
        "41b191",
        "5da9b9",
        "8979a5",
    ]
    for i in range(33):
        x = (i - 16) * 0.39
        c = spectrum[(i // 4) % len(spectrum)]
        m.pipe([(x, 7.69, 2.19), (x, 7.69, 3.63)], 0.178, c, 10)
        m.box(x, 7.69, 1.76, 0.365, 0.41, 0.7, c)
        m.box(x, 7.453, 1.71, 0.33, 0.035, 0.12, porcelain)
    for side in [-1, 1]:
        m.box(side * 4.56, 3.63, 2.1, 4.74, 0.28, 4.2, wall)
        m.box(side * 6.83, 5.65, 2.1, 0.16, 4.32, 4.2, wall)
        m.box(side * 2.13, 3.6, 1.63, 0.24, 0.5, 3.26, mint)
    m.box(0, 3.64, 4.02, 13.8, 0.33, 1.55, wall)
    m.box(0, 3.58, 3.21, 4.50, 0.52, 0.19, mint)
    m.box(0, 5.59, 4.73, 13.88, 4.5, 0.19, "dd735b")
    for x in [-0.89, 0.89]:
        m.box(x, 5.96, 0.68, 1.43, 0.95, 1.3, "f2aa9f")
        m.box(x, 5.96, 1.38, 1.5, 0.99, 0.12, porcelain)
        for i in range(3):
            color = spectrum[(i * 2 + (1 if x > 0 else 4)) % len(spectrum)]
            with m.at(x - 0.38 + i * 0.38, 5.91, 1.45):
                m.turn(
                    [
                        (0, 0.13, 0.13),
                        (0.026, 0.16, 0.16),
                        (0.22, 0.16, 0.16),
                        (0.26, 0.13, 0.13),
                    ],
                    color,
                    14,
                )
                m.turn(
                    [(0.26, 0.15, 0.15), (0.29, 0.15, 0.15), (0.31, 0.09, 0.09)],
                    porcelain,
                    14,
                )
    # Sliding glazed leaves parked either side of the open turquoise entrance.
    for side in [-1, 1]:
        for x in [1.32, 1.95]:
            m.box(x * side, 3.48, 1.63, 0.067, 0.11, 2.99, chrome)
        for h in [0.17, 2.98]:
            m.box(1.635 * side, 3.48, h, 0.69, 0.11, 0.077, chrome)
        m.box(1.39 * side, 3.40, 1.38, 0.041, 0.087, 0.36, chrome)
    for x, z, r, c, swirl in [
        (-5.79, 2.91, 0.88, gold, True),
        (-3.58, 2.19, 0.91, pink, False),
        (-2.84, 4.03, 0.55, "a4d383", False),
        (2.98, 3.93, 0.66, "a6d584", False),
        (4.33, 2.05, 0.99, gold, True),
        (5.97, 3.53, 0.56, "efa39c", True),
        (-4.58, 3.96, 0.38, pink, False),
    ]:
        if z - r > 1:
            m.pipe([(x, 3.35, 0.13), (x, 3.35, z)], 0.063, porcelain)
            for j in range(int((z - r) / 0.26)):
                m.pipe(
                    [(x, 3.35, 0.18 + j * 0.26), (x, 3.35, 0.27 + j * 0.26)],
                    0.066,
                    [mint, pink, gold][j % 3],
                )
        m.oval(x, 3.37, z, r * 1.045, 0.155, r * 1.045, "edcd99", 24)
        if not swirl:
            m.oval(x, 3.27, z, r, 0.22, r, c, 24)
            m.oval(
                x - r * 0.26,
                3.073,
                z + r * 0.33,
                0.12 * r,
                0.018,
                0.18 * r,
                "fff0be",
                12,
            )
            continue
        with m.at(x, 3.17, z, scale=(r, 1, r)):
            candy_spiral(m, c)
    for i, c in enumerate([mint, gold, pink]):
        with m.at(3.65 + i * 0.96, 2.17, 0.11):
            m.turn(
                [
                    (0, 0.29, 0.29),
                    (0.07, 0.35, 0.35),
                    (0.43, 0.36, 0.36),
                    (0.49, 0.32, 0.32),
                ],
                c,
            )


def abyss(m):
    purple, bone = "503552", "f6f0df"
    m.box(0, 3.22, 0.008, 13.68, 7.92, 0.044, "418ea6")
    m.box(0, -0.72, 0.032, 6.40, 1.88, 0.048, "d8af75")
    for side in [-1, 1]:
        for y in [-0.77, 1.1, 2.97]:
            with m.at(side * 2.83, y, 0.041):
                m.turn(
                    [
                        (0, 0.22, 0.22),
                        (0.055, 0.23, 0.23),
                        (0.09, 0.044, 0.044),
                        (0.93, 0.044, 0.044),
                        (0.95, 0.077, 0.077),
                        (1, 0.077, 0.077),
                    ],
                    chrome,
                    12,
                )
        m.pipe(
            [
                (side * 2.83, -0.77, 0.98),
                (side * 2.83, 0.16, 0.84),
                (side * 2.83, 1.1, 0.98),
                (side * 2.83, 2.03, 0.84),
                (side * 2.83, 2.97, 0.98),
            ],
            0.029,
            coal,
        )

    # The open mouth is the stair portal. Slender ribs expose the sky behind the head.
    def arch(t, y, r, h):
        return (r * cos(t), y, 0.08 + h * sin(t))

    front = [arch(pi * i / 48, 0, 2.17, 3.83) for i in range(49)]
    inner = [arch(pi * i / 48, -0.19, 1.91, 3.27) for i in range(49)]
    for i in range(48):
        m.panel([front[i], front[i + 1], inner[i + 1], inner[i]], purple)
        a, b = pi * i / 48, pi * (i + 1) / 48
        m.panel(
            [
                front[i],
                front[i + 1],
                arch(b, 0.73, 2.15, 3.91),
                arch(a, 0.73, 2.15, 3.91),
            ],
            "5e415b" if i % 16 < 8 else purple,
        )
    m.pipe(inner, 0.069, "78627b", 8)
    for j in range(6):
        depth = 0.38 + j * 0.53
        r = 2.2 - 0.105 * j
        h = 3.8 - 0.095 * j
        points = [arch(pi * i / 30, depth, r, h) for i in range(31)]
        m.pipe(points, 0.097, "5e586c", 9)
        for i in range(18):
            a = 0.12 * pi + i * 0.043 * pi
            m.panel(
                [
                    arch(a, depth, r, h),
                    arch(a + 0.046 * pi, depth, r, h),
                    arch(a + 0.046 * pi, depth + 0.22, r - 0.04, h - 0.02),
                    arch(a, depth + 0.22, r - 0.04, h - 0.02),
                ],
                "645066",
            )
    for side in [-1, 1]:
        for i in range(8):
            a = 0.13 * pi + i * 0.045 * pi
            x, y, z = arch(a, -0.17, 1.94, 3.28)
            m.pipe(
                [
                    (side * x, y, z),
                    (side * x * 0.97, y - 0.21, z - 0.12),
                    (side * x * 0.9, y - 0.46, z - 0.46 - (i % 3) * 0.12),
                ],
                [0.115, 0.079, 0.007],
                bone,
                9,
            )
        m.oval(side * 1.72, 0.28, 2.76, 0.40, 0.44, 0.46, "352b46")
        m.oval(side * 1.78, -0.013, 2.83, 0.32, 0.24, 0.33, "457cbd")
        m.oval(side * 1.80, -0.20, 2.81, 0.19, 0.079, 0.2, "304c89")
        m.oval(side * 1.88, -0.25, 2.93, 0.073, 0.042, 0.084, "c2e8e5")
        # Raised stair flight with twin handrails and individual open treads.
        for x in [0.63, 1.38]:
            x *= side
            m.pipe([(x, 0.02, 0.08), (x, 3.82, 2.14)], 0.092, chrome)
            m.pipe([(x, 0.02, 1.0), (x, 3.82, 3.06)], 0.037, chrome)
            for j in range(4):
                d = 0.23 + j * 1.04
                m.pipe([(x, d, d * 0.54 + 0.07), (x, d, d * 0.54 + 1.0)], 0.029, chrome)
    for y in [0.68, 1.31, 1.94, 2.57]:
        m.panel(
            [
                (0, y - 0.33, 3.79 - y * 0.14),
                (0, y + 0.27, 4.31 - y * 0.14),
                (0, y + 0.31, 3.65 - y * 0.14),
            ],
            purple,
        )
    for i in range(12):
        m.box(0, 0.14 + i * 0.32, 0.12 + i * 0.171, 2.82, 0.37, 0.12, "82939a")
        m.box(0, -0.037 + i * 0.32, 0.16 + i * 0.171, 2.82, 0.035, 0.03, porcelain)
    m.pipe(
        [
            (0, 0.61, 3.82),
            (0, 0.38, 4.58),
            (0, -0.07, 4.93),
            (0, -0.62, 4.82),
            (0, -0.94, 4.53),
        ],
        [0.095, 0.082, 0.072, 0.067, 0.052],
        coal,
        10,
    )
    m.oval(0, -0.94, 4.4, 0.18, 0.18, 0.22, "ffe375", 16)
    m.box(0, 4.03, 1.99, 4.13, 1.01, 0.18, chrome)
    for side in [-1, 1]:
        for y in [3.62, 4.42]:
            m.pipe([(side * 1.91, y, 0.03), (side * 1.91, y, 2.98)], 0.076, "bbc6c7")
        m.pipe([(side * 1.91, 3.62, 2.99), (side * 1.91, 4.42, 2.99)], 0.048, chrome)
        # The chutes peel apart aft of the stair landing. The final bend turns
        # through the deck, aligned with the separate Boardwalk exit scene.
        path = []
        for i in range(47):
            t = i / 46
            path.append(
                (
                    side * (0.89 + 3.7 * sin(t * pi * 0.85) ** 2),
                    4.26 + 2.24 * sin(t * pi) - 0.51 * t,
                    2.63 - 1.8 * t * t - 0.95 * t**5,
                )
            )
        m.pipe(path, 0.57, "ad317d", 20)
        for i in range(4, 44, 5):
            m.pipe(path[i : i + 2], 0.589, "d35695", 20)
        m.pipe([(side * 3.9, 5.35, 0), (side * 3.9, 5.35, 1.67)], 0.13, chrome)


def dunes(m):
    sea, sand = "34689a", "cf8571"
    m.box(0, 0, 0.035, 15.8, 7.66, 0.065, sea)
    # Raised ocean mural along the outside edge of the course.
    for side in [-1, 1]:
        for i in range(26):
            x = i * 0.279
            points = []
            for u in [x, x + 0.279]:
                h = 0.45 + 0.20 * cos(u * 0.97) + 0.06 * sin(u * 3)
                points.append((side * (0.32 + u), 3.50 + 0.15 * cos(u), h))
            a, b = points
            m.panel([(a[0], a[1], 0.068), (b[0], b[1], 0.068), b, a], "339cae")
            m.pipe([a, b], 0.031, "9cd7d3", 6)
    # Sculpted blue sails frame the course on the aft rail.
    for x, h in [(4.95, 2.12), (6.08, 3.03), (7.12, 2.59)]:
        rim = [
            (x, 3.44, 0.08),
            (x - 0.13, 3.44, h * 0.49),
            (x - 0.51, 3.44, h * 0.88),
            (x - 0.74, 3.44, h),
            (x - 0.13, 3.44, h * 0.9),
            (x + 0.34, 3.44, h * 0.58),
            (x + 0.32, 3.44, 0.08),
        ]
        m.panel(rim, "4aa4ba")
        m.pipe(rim[:4], 0.041, porcelain, 7)
    # Irregular, nested putting surfaces with a continuous rolled curb.
    for cx, cy, rx, ry, phase in [
        (-3.75, 0.34, 3.23, 2.52, 0.4),
        (3.55, -0.08, 3.48, 2.78, 2.15),
    ]:
        outline = []
        for i in range(64):
            a = tau * i / 64
            r = 1 + 0.13 * cos(3 * a + phase) + 0.06 * sin(2 * a)
            outline.append((cx + rx * r * cos(a), cy + ry * r * sin(a), 0.095))
        m.panel(outline, sand)
        m.pipe(outline + [outline[0]], 0.068, "9f665e", 7)
    for x, y in [(-5.2, -0.57), (5.67, -0.95)]:
        with m.at(x, y, 0.105):
            m.turn([(0, 0.135, 0.135), (0.012, 0.135, 0.135)], coal)
    for x, y in [(-4.89, -2.08), (2.82, -1.84)]:
        m.box(x, y, 0.11, 0.68, 0.42, 0.045, "70919b")
        m.oval(x - 0.07, y, 0.19, 0.083, 0.083, 0.083, porcelain)
    # The turtle and starfish sit on the rubber surround beside the two tees.
    with m.at(-6.47, -0.85, 0.085, yaw=0.64):
        for s in [-1, 1]:
            for end in [-1, 1]:
                m.oval(s * 0.33, end * 0.29, 0.12, 0.24, 0.11, 0.083, "89a86b", 10)
        m.oval(0, 0.1, 0.26, 0.47, 0.56, 0.27, "928f49", 16)
        for i in range(7):
            a = tau * i / 7
            m.oval(
                0.32 * cos(a),
                0.10 + 0.38 * sin(a),
                0.399,
                0.13,
                0.14,
                0.041,
                "b3a659",
                10,
            )
        m.oval(0, -0.49, 0.30, 0.20, 0.22, 0.18, "98b765", 12)
        for s in [-1, 1]:
            m.oval(s * 0.138, -0.61, 0.33, 0.042, 0.036, 0.045, coal, 8)
    with m.at(0.39, -1.46, 0.112):
        for i in range(5):
            with m.at(yaw=tau * i / 5):
                m.pipe(
                    [(0, 0, 0.11), (0.36, 0.01, 0.09), (0.69, 0.10, 0.032)],
                    [0.172, 0.126, 0.026],
                    "df9667",
                    8,
                )
                for j in [1, 2, 3]:
                    m.oval(
                        j * 0.14,
                        0.018 * j,
                        0.25 - j * 0.036,
                        0.036,
                        0.036,
                        0.02,
                        cream,
                        8,
                    )
    # A breaching whale above its putting tunnel, with flukes and pleated jaw.
    with m.at(-3.54, 0.61, 0.12, yaw=0.32):
        for s in [-1, 1]:
            m.oval(s * 1.02, 0, 0.26, 0.66, 0.55, 0.28, "4499af", 16)
        m.oval(0, 0, 0.98, 1.78, 0.68, 0.67, "354c70", 20)
        m.oval(-0.98, -0.045, 0.66, 0.91, 0.64, 0.23, "a2bdc6", 18)
        for i in range(7):
            x = -1.69 + i * 0.168
            m.pipe(
                [(x, -0.24, 0.5), (x + 0.03, -0.49, 0.54), (x + 0.15, -0.60, 0.68)],
                0.018,
                "668a9c",
                6,
            )
        for s in [-1, 1]:
            m.pipe(
                [(0.0, s * 0.50, 0.91), (0.38, s * 0.94, 0.65), (0.93, s * 1.22, 0.48)],
                [0.27, 0.19, 0.035],
                "486585",
                12,
            )
            m.oval(-1.23, s * 0.526, 1.12, 0.078, 0.042, 0.078, "15293f")
        m.pipe(
            [(1.12, 0, 1.02), (1.79, 0, 1.27), (2.13, 0, 1.79), (2.17, 0, 2.07)],
            [0.37, 0.26, 0.18, 0.115],
            "395473",
            12,
        )
        for s in [-1, 1]:
            m.pipe(
                [(2.16, 0, 2.0), (2.20, s * 0.40, 2.18), (2.42, s * 0.78, 2.27)],
                [0.145, 0.19, 0.025],
                "405c7a",
                12,
            )
    # Eight splayed curling tentacles leave gaps for the ball.
    with m.at(3.29, 0.66, 0.1):
        for i in range(8):
            a = tau * i / 8
            with m.at(yaw=a):
                path = [
                    (0.28, 0, 1.17),
                    (0.66, 0.03, 1.11),
                    (1.07, 0.10, 0.7),
                    (1.33, 0.18, 0.20),
                    (1.48, 0.36, 0.12),
                    (1.56, 0.56, 0.19),
                    (1.48, 0.66, 0.31),
                ]
                m.pipe(
                    path, [0.23, 0.208, 0.175, 0.135, 0.096, 0.069, 0.024], "d57346", 11
                )
                for x, y, z in path[2:5]:
                    m.oval(x, y - 0.125, z, 0.058, 0.035, 0.047, "f4bf8d", 8)
        m.oval(0, 0.08, 1.61, 0.69, 0.62, 0.69, "df7b4a", 18)
        for s in [-1, 1]:
            m.oval(s * 0.25, -0.49, 1.53, 0.14, 0.07, 0.155, "ffe4a6")
            m.oval(s * 0.25, -0.558, 1.55, 0.067, 0.03, 0.08, coal)
    for x, y, h, c in [
        (-6.6, 1.73, 2.66, "d8707e"),
        (0.18, 2.75, 3.06, "b375af"),
        (6.72, 2.19, 2.74, "e68b47"),
    ]:
        m.pipe(
            [(x, y, 0.08), (x + 0.22, y, 0.86), (x + 0.34, y, 1.71), (x + 0.12, y, h)],
            [0.13, 0.114, 0.117, 0.1],
            "d3ad8c",
            12,
        )
        with m.at(x + 0.12, y, h):
            for i in range(24):
                a = tau * i / 24
                b = tau * (i + 1) / 24

                def lip(t):
                    return (0.74 * cos(t), 0.74 * sin(t), -0.29 + 0.055 * cos(12 * t))

                m.panel(
                    [
                        (0, 0, 0.32),
                        (0.56 * cos(a), 0.56 * sin(a), 0.14),
                        (0.56 * cos(b), 0.56 * sin(b), 0.14),
                    ],
                    c,
                )
                m.panel(
                    [
                        (0.56 * cos(a), 0.56 * sin(a), 0.14),
                        lip(a),
                        lip(b),
                        (0.56 * cos(b), 0.56 * sin(b), 0.14),
                    ],
                    c,
                )
    for x, y in [(-7, 1.54), (6.8, 2.3), (0.32, 2.83)]:
        for j in range(5):
            m.oval(
                x + 0.36 * cos(j * 2),
                y + 0.3 * sin(j * 2),
                0.19,
                0.36,
                0.31,
                0.24,
                "8b9ba6",
                8,
            )


VENUES = {
    "RocketsDiner": diner,
    "BoardwalkDogHouse": dog_house,
    "SugarBeach": sugar_beach,
    "AbyssAngler": abyss,
    "WonderDunes": dunes,
}
