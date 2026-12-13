"""Build the Wonder explorer's original vertex-painted models in Blender 5.

From the repository root, run blender -b -P assets/ship/source/landmarks.py.
Only objects in the temporary authoring collection are exported.
"""

import itertools
from contextlib import contextmanager
from math import cos, pi, sin, tau
from pathlib import Path
from random import Random
from runpy import run_path

import bpy
from mathutils import Matrix, Vector

ivory, cream, ink, steel = "fff5dc", "e5c89a", "183141", "9cafb6"
teak, brass, light, walnut = "bd8049", "c8923f", "ffe7a5", "593729"
aqua, blue, leaf, lemon = "32c7c6", "227cb8", "9ec843", "ffbb28"
berry, red, rose = "b53363", "dd4332", "f4709c"


class Model:
    """One opaque, vertex-painted draw per model. Work in metres, Z up."""

    def __init__(self, name):
        self.name = name
        self.vertices, self.colors, self.faces, self.smooth = [], [], [], []
        self.transform = Matrix.Identity(4)

    @contextmanager
    def at(self, x=0, y=0, z=0, yaw=0, scale=(1, 1, 1)):
        previous = self.transform
        self.transform = (
            previous
            @ Matrix.Translation((x, y, z))
            @ Matrix.Rotation(yaw, 4, "Z")
            @ Matrix.Diagonal((*scale, 1))
        )
        try:
            yield
        finally:
            self.transform = previous

    def patch(self, vertices, faces, color, smooth=False):
        start = len(self.vertices)
        self.vertices.extend(self.transform @ Vector(v) for v in vertices)
        self.colors.extend([color] * len(vertices))
        self.faces.extend(tuple(start + i for i in face) for face in faces)
        self.smooth.extend([smooth] * len(faces))

    def rings(self, rings, color, smooth=False, caps=True):
        size, count = len(rings[0]), len(rings)
        faces = []
        for row in range(count - 1):
            for i in range(size):
                a, b = row * size + i, row * size + (i + 1) % size
                faces.append((a, b, b + size, a + size))
        if caps:
            faces.extend(
                [
                    tuple(reversed(range(size))),
                    tuple(range((count - 1) * size, count * size)),
                ]
            )
        self.patch([v for ring in rings for v in ring], faces, color, smooth)

    def turn(self, profile, color, sides=24, smooth=True):
        self.rings(
            [
                [
                    (rx * cos(tau * i / sides), ry * sin(tau * i / sides), z)
                    for i in range(sides)
                ]
                for z, rx, ry in profile
            ],
            color,
            smooth,
        )

    def box(self, x, y, z, w, d, h, color):
        self.rings(
            [
                [
                    (x + a * w / 2, y + b * d / 2, z + c * h / 2)
                    for a, b in [(-1, -1), (1, -1), (1, 1), (-1, 1)]
                ]
                for c in [-1, 1]
            ],
            color,
        )

    def oval(self, x, y, z, rx, ry, rz, color, sides=12):
        with self.at(x, y, z):
            self.turn(
                [
                    (rz * sin(a), rx * max(0.018, cos(a)), ry * max(0.018, cos(a)))
                    for a in [-pi / 2, -1.0, -0.52, 0, 0.52, 1, pi / 2]
                ],
                color,
                sides,
            )

    def pipe(self, path, radius, color, sides=8):
        points = list(map(Vector, path))
        guide = Vector((0, 0, 1))
        if abs((points[1] - points[0]).normalized().z) > 0.85:
            guide = Vector((1, 0, 0))
        rings = []
        for i, p in enumerate(points):
            tangent = (
                points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]
            ).normalized()
            # Transport the previous radial axis along the path so adjacent rings
            # keep their winding through elbows, knees and slide bends.
            u = (guide - tangent * guide.dot(tangent)).normalized()
            v = tangent.cross(u)
            r = radius[i] if isinstance(radius, list) else radius
            rings.append(
                [
                    p + r * (u * cos(tau * j / sides) + v * sin(tau * j / sides))
                    for j in range(sides)
                ]
            )
            guide = u
        self.rings(rings, color, True)

    def panel(self, vertices, color):
        self.patch(vertices, [tuple(range(len(vertices)))], color)

    def finish(self, collection):
        mesh = bpy.data.meshes.new(self.name)
        mesh.from_pydata(self.vertices, [], self.faces)
        mesh.update()
        paint = mesh.color_attributes.new(
            name="Paint", type="BYTE_COLOR", domain="POINT"
        )
        palette = {
            c: tuple(int(c[i : i + 2], 16) / 255 for i in (0, 2, 4)) + (1,)
            for c in set(self.colors)
        }
        for point, color in zip(paint.data, self.colors):
            point.color_srgb = palette[color]
        mesh.polygons.foreach_set("use_smooth", self.smooth)
        obj = bpy.data.objects.new(self.name, mesh)
        collection.objects.link(obj)
        return obj


def lounger(name, fabric):
    m = Model(name)
    # A continuous tensioned canvas sling inside bent aluminium side rails.
    curve = [
        (-0.95, 0.35),
        (-0.77, 0.43),
        (-0.32, 0.43),
        (0.01, 0.35),
        (0.29, 0.39),
        (0.61, 0.81),
        (0.86, 1.09),
    ]
    for i in range(len(curve) - 1):
        y, z = curve[i]
        yy, zz = curve[i + 1]
        for x, xx, c in [
            (-0.335, -0.312, ivory),
            (-0.312, 0.312, fabric),
            (0.312, 0.335, ivory),
        ]:
            m.panel([(x, y, z), (xx, y, z), (xx, yy, zz), (x, yy, zz)], c)
    for x in [-0.36, 0.36]:
        m.pipe([(x, y, z) for y, z in curve], 0.032, steel)
        m.pipe(
            [
                (x, -0.81, 0.37),
                (x, -0.7, 0.08),
                (x, -0.58, 0.045),
                (x, 0.53, 0.045),
                (x, 0.68, 0.11),
                (x, 0.72, 0.83),
            ],
            0.033,
            ivory,
        )
        m.pipe(
            [(x, -0.32, 0.43), (x, -0.32, 0.58), (x, 0.25, 0.59), (x, 0.39, 0.51)],
            0.022,
            steel,
        )
    for y, z in [(-0.93, 0.36), (0.86, 1.09), (0.53, 0.06)]:
        m.pipe([(-0.36, y, z), (0.36, y, z)], 0.03, ivory)
    return m


def sculpture():
    m = Model("PoolPetals")
    for i in range(3):
        with m.at(yaw=tau * i / 3):
            points = [
                (0, 0, 0.02),
                (0.06, 0, 1.2),
                (0.14, 0, 2.12),
                (0.46, 0, 2.85),
                (0.84, 0, 3.23),
            ]
            m.pipe(points, [0.13, 0.11, 0.115, 0.085, 0.05], berry)
            rows = []
            for j in range(10):
                t = j / 9
                width = 0.47 * (sin(pi * t) ** 0.75) + 0.025
                x = 0.20 + 1.39 * t
                z = 2.30 + 1.06 * sin(t * pi * 0.58)
                rows.append(
                    [
                        (x, -width, z + 0.28 * sin(pi * t)),
                        (x, 0, z),
                        (x, width, z + 0.28 * sin(pi * t)),
                    ]
                )
            for a, b in itertools.pairwise(rows):
                m.panel([a[0], b[0], b[1], a[1]], rose)
                m.panel([a[1], b[1], b[2], a[2]], "f497af")
            m.pipe([r[1] for r in rows], 0.028, "ffc5c6")
    return m


def cabana():
    m = Model("Casita")
    m.box(0, 0, 0.16, 2.86, 2.16, 0.28, teak)
    m.box(0, 0.29, 0.40, 2.45, 1.47, 0.28, ink)
    m.box(0, 0.27, 0.62, 2.46, 1.51, 0.21, "45afb3")
    for i in [-1, 0, 1]:
        m.oval(i * 0.73, 0.77, 0.92, 0.45, 0.19, 0.32, cream if i else lemon)
    for x in [-1.38, 1.38]:
        for y in [-1, 1]:
            m.pipe([(x, y, 0.23), (x, y, 2.3)], 0.055, ivory)
    for i in range(12):
        a, b = pi * i / 12, pi * (i + 1) / 12
        row = lambda t, y: (1.5 * cos(t), y, 2.29 + 0.50 * sin(t))
        m.panel(
            [row(a, -1.15), row(a, 1.15), row(b, 1.15), row(b, -1.15)],
            "efa637" if i % 3 else "ffd264",
        )
    for y in [-1.15, 1.15]:
        m.pipe(
            [
                (1.5 * cos(pi * i / 16), y, 2.29 + 0.5 * sin(pi * i / 16))
                for i in range(17)
            ],
            0.045,
            ivory,
        )
    return m


def solarium():
    m = Model("SolariumLattice")

    # The bow canopy is a faceted vault of diagonal white struts and sun sails.
    def node(i, j):
        angle = 0.16 + (0.5 * pi - 0.12) * j / 4
        return (
            i * 2.55,
            9.5 * sin(angle) - 1.2,
            2.8 + 4.45 * cos(angle) - 0.019 * (i * 2.55) ** 2,
        )

    for i in range(-4, 4):
        for j in range(4):
            a, b, c, d = node(i, j), node(i + 1, j), node(i + 1, j + 1), node(i, j + 1)
            m.pipe([a, b], 0.066, ivory)
            m.pipe([a, d], 0.069, ivory)
            m.pipe([a, c] if (i + j) % 2 else [b, d], 0.054, ivory)
            if (i + 2 * j) % 3 == 0:
                m.panel([a, c, b] if (i + j) % 2 else [a, d, b], "f3e6c9")
        m.pipe([node(i, 4), node(i + 1, 4)], 0.083, ivory)
    for i in [-4, -2, 0, 2, 4]:
        x, y, z = node(i, 4)
        m.pipe([(x, y, 0), (x, y, z)], 0.088, ivory)
        m.pipe([node(i, j) for j in range(5)], 0.10, ivory)
    return m


def splash():
    m = Model("SplashTower")
    for x in [-1.35, 1.35]:
        for y in [-0.86, 0.86]:
            m.pipe([(x, y, 0.1), (x, y, 4.04)], 0.075, aqua)
    m.box(0, 0, 2.24, 2.98, 1.99, 0.21, lemon)
    m.box(0, 0.88, 2.83, 2.85, 0.08, 1.03, rose)
    for x in [-1.35, 1.35]:
        for i in range(6):
            m.pipe(
                [(x, -0.85 + 0.32 * i, 2.34), (x, -0.85 + 0.32 * i, 3.17)], 0.029, ivory
            )
        m.pipe([(x, -0.85, 3.19), (x, 0.85, 3.19)], 0.05, leaf)
    for i in range(12):
        a, b = tau * i / 12, tau * (i + 1) / 12
        m.panel(
            [
                (0, 0, 4.75),
                (1.95 * cos(a), 1.36 * sin(a), 3.72),
                (1.95 * cos(b), 1.36 * sin(b), 3.72),
            ],
            rose if i % 2 else lemon,
        )
    for x in [-0.32, 0.32]:
        m.pipe([(x, -2.26, 0.11), (x, -0.95, 2.32)], 0.051, aqua)
    for i in range(8):
        t = i / 8
        m.pipe(
            [
                (-0.32, -2.26 + 1.31 * t, 0.11 + 2.21 * t),
                (0.32, -2.26 + 1.31 * t, 0.11 + 2.21 * t),
            ],
            0.041,
            lemon,
        )
    # Open half-pipe, spiralling out to a shallow runout.
    rings = []
    for i in range(41):
        t = i / 40
        a = -pi / 2 + t * 1.56 * pi
        r = 1.35 + 0.79 * t
        center = Vector((1.32 + r * cos(a), 1.32 + r * sin(a), 2.29 - 2.03 * t))
        rings.append(
            [
                center
                + Vector(
                    (
                        cos(a) * 0.46 * cos(j * pi / 8),
                        sin(a) * 0.46 * cos(j * pi / 8),
                        -0.33 * sin(j * pi / 8),
                    )
                )
                for j in range(9)
            ]
        )
    for a, b in itertools.pairwise(rings):
        for i in range(8):
            m.panel([a[i], b[i], b[i + 1], a[i + 1]], "ffca20")
    for j in [0, 8]:
        m.pipe([r[j] for r in rings], 0.05, "ffe984")
    return m


def horse():
    m = Model("CarvedHorse")
    body = "e0ac6e"
    m.oval(-0.04, 0, 0.88, 0.62, 0.23, 0.30, body, 16)
    m.pipe(
        [(0.23, 0, 0.91), (0.38, 0, 1.10), (0.43, 0, 1.39), (0.48, 0, 1.52)],
        [0.23, 0.22, 0.16, 0.13],
        body,
        12,
    )
    m.pipe(
        [(0.43, 0, 1.46), (0.61, 0, 1.43), (0.77, 0, 1.35)],
        [0.16, 0.13, 0.095],
        body,
        12,
    )
    for side in [-1, 1]:
        m.pipe(
            [(0.43, 0.086 * side, 1.55), (0.42, 0.115 * side, 1.78)],
            [0.068, 0.012],
            body,
        )
        m.oval(0.545, side * 0.137, 1.49, 0.034, 0.016, 0.031, ink)
        m.oval(0.742, side * 0.094, 1.36, 0.022, 0.009, 0.014, walnut)
        for x, knee, hoof in [(-0.43, -0.58, -0.41), (0.30, 0.58, 0.39)]:
            shift = 0.20 if side == 1 else -0.06
            path = [
                (x, side * 0.135, 0.77),
                (knee + shift, side * 0.155, 0.53),
                (hoof + shift, side * 0.17, 0.25),
            ]
            m.pipe(path, [0.105, 0.075, 0.049], body)
            m.oval(hoof + shift + 0.012, side * 0.17, 0.22, 0.083, 0.057, 0.054, walnut)
    for j in range(6):
        m.oval(0.32 - 0.041 * j, 0, 1.47 - j * 0.073, 0.12, 0.132, 0.13, "955433")
    m.pipe(
        [
            (-0.5, 0, 0.98),
            (-0.73, 0.035, 0.89),
            (-0.82, 0.03, 0.64),
            (-0.89, 0.02, 0.55),
        ],
        [0.12, 0.119, 0.084, 0.023],
        "8b4e33",
    )
    m.oval(-0.08, 0, 1.03, 0.34, 0.252, 0.19, berry)
    m.oval(-0.08, 0, 1.11, 0.27, 0.24, 0.13, brass)
    for side in [-1, 1]:
        m.pipe(
            [
                (0.71, side * 0.11, 1.36),
                (0.36, side * 0.20, 1.04),
                (0.04, side * 0.24, 1.12),
            ],
            0.014,
            brass,
            6,
        )
    return m


def carousel():
    m = Model("CarouselPavilion")
    m.turn([(0.01, 3.71, 3.71), (0.15, 3.78, 3.78), (0.27, 3.63, 3.63)], teak, 48)
    m.turn([(0.08, 3.77, 3.77), (0.13, 3.77, 3.77)], brass, 48)
    m.turn(
        [(0.27, 0.93, 0.93), (0.45, 0.98, 0.98), (2.92, 0.75, 0.75), (3.37, 1, 1)],
        walnut,
        12,
    )
    for i in range(12):
        a = tau * i / 12
        with m.at(yaw=a):
            m.box(0.827, 0, 1.76, 0.07, 0.37, 1.86, brass)
            m.box(0.875, 0, 1.75, 0.04, 0.29, 1.65, "69a0a8")
            for h in [0.56, 2.79]:
                m.oval(0.89, 0, h, 0.07, 0.17, 0.105, brass)
    m.turn([(3.27, 3.89, 3.89), (3.43, 3.97, 3.97), (3.91, 3.84, 3.84)], "8d3943", 48)
    for h, r in [(3.28, 3.92), (3.4, 3.99), (3.91, 3.86)]:
        m.turn([(h, r, r), (h + 0.058, r, r)], brass, 48)
    for i in range(24):
        a, b = tau * i / 24, tau * (i + 1) / 24
        edge = lambda t, r, h: (r * cos(t), r * sin(t), h)
        m.panel(
            [
                edge(a, 3.88, 3.93),
                edge(b, 3.88, 3.93),
                edge(b, 0.22, 5.13),
                edge(a, 0.22, 5.13),
            ],
            "387bb1" if i % 2 else ivory,
        )
        with m.at(yaw=(a + b) / 2):
            m.oval(3.91, 0, 3.66, 0.1, 0.45, 0.30, brass)
            m.oval(4.005, 0, 3.67, 0.045, 0.35, 0.215, "396878" if i % 2 else "95465a")
            m.oval(4.05, 0, 3.68, 0.028, 0.14, 0.10, light)
            if i % 2 == 0:
                # Alternating gilded crests extend above the painted frieze.
                m.oval(3.88, 0, 3.96, 0.065, 0.31, 0.27, brass)
                m.oval(3.94, 0, 3.96, 0.032, 0.225, 0.19, "6c4756")
                for side in [-1, 1]:
                    m.pipe(
                        [
                            (4.0, side * 0.07, 4.07),
                            (3.99, side * 0.21, 4.09),
                            (3.98, side * 0.38, 3.91),
                            (3.96, side * 0.46, 3.94),
                        ],
                        0.030,
                        light,
                        6,
                    )
                m.oval(3.95, 0, 4.24, 0.047, 0.07, 0.10, light, 8)
            for k in [-1, 0, 1]:
                m.oval(3.976, k * 0.29, 3.345, 0.036, 0.042, 0.042, "fff0aa", 8)
    m.turn(
        [
            (5.04, 0.24, 0.24),
            (5.20, 0.26, 0.26),
            (5.32, 0.13, 0.13),
            (5.55, 0.055, 0.055),
        ],
        brass,
    )
    m.oval(0, 0, 5.55, 0.10, 0.10, 0.14, light)
    return m


def park_tree():
    m = Model("ParkTree")
    rng = Random(318)
    m.pipe(
        [(0, 0, 0), (0.08, 0, 0.9), (-0.04, 0.05, 2.1), (0.13, 0, 3.15)],
        [0.14, 0.105, 0.078, 0.043],
        "735c44",
        9,
    )
    foliage = ["386941", "608547", "8eac51", "407954", "68944d", "a1b95b"]
    for i in range(13):
        a = i * 2.4
        r = 0.58 + 0.41 * rng.random()
        h = 2.03 + 1.56 * rng.random()
        x, y = r * cos(a), r * sin(a)
        m.pipe(
            [(0, 0, h - 0.69), (0.52 * x, 0.52 * y, h - 0.38), (x, y, h)],
            [0.062, 0.045, 0.022],
            "796048",
            6,
        )
        for j in range(13):
            xx = x + rng.uniform(-0.43, 0.43)
            yy = y + rng.uniform(-0.43, 0.43)
            zz = h + rng.uniform(-0.24, 0.31)
            angle = rng.uniform(0, tau)
            with m.at(xx, yy, zz, angle):
                m.patch(
                    [
                        (-0.33, 0, 0),
                        (0.03, -0.18, 0.08),
                        (0.41, 0, 0.16),
                        (0.03, 0.18, 0.10),
                        (0.04, 0, 0.22),
                    ],
                    [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)],
                    rng.choice(foliage),
                )
    return m


def park_skylight():
    m = Model("ParkSkylight")

    def vertex(i, j):
        t = i / 12
        width = 0.19 + 1.94 * sin(pi * t) ** 0.72
        theta = j * pi / 4
        return ((t - 0.5) * 11.2, width * cos(theta), 0.33 + width * 0.90 * sin(theta))

    for i in range(12):
        for j in range(4):
            a, b, c, d = (
                vertex(i, j),
                vertex(i + 1, j),
                vertex(i + 1, j + 1),
                vertex(i, j + 1),
            )
            m.panel(
                [a, d, c, b], ["477c92", "72a9b3", "5e93aa", "91b9bd"][(i + 2 * j) % 4]
            )
            if i % 2 == 0:
                m.pipe([a, d], 0.044, steel)
            m.pipe([a, b], 0.032, ivory)
            if j in [1, 2]:
                m.pipe([a, c], 0.025, steel)
    for j in [0, 4]:
        m.pipe([vertex(i, j) for i in range(13)], 0.10, walnut)
    return m


def convertible():
    m = Model("PromenadeConvertible")
    # Long hood, short deck, inset grille and a cream open cabin.
    stations = [
        (-2.27, 0.68, 0.72),
        (-2.13, 0.84, 0.86),
        (-1.41, 0.92, 0.90),
        (-0.97, 0.9, 0.81),
        (0.66, 0.89, 0.78),
        (1.20, 0.91, 0.82),
        (2.10, 0.81, 0.73),
        (2.24, 0.77, 0.66),
    ]
    rings = []
    for x, w, h in stations:
        rings.append(
            [
                (x, -w * 0.83, 0.34),
                (x, -w, 0.49),
                (x, -w, h - 0.05),
                (x, -w * 0.85, h),
                (x, w * 0.85, h),
                (x, w, h - 0.05),
                (x, w, 0.49),
                (x, w * 0.83, 0.34),
            ][::-1]
        )
    m.rings(rings, "bc262c")
    m.box(-0.12, 0, 0.84, 1.56, 1.40, 0.10, "793c38")
    for x in [-0.72, 0.00]:
        for y in [-0.37, 0.37]:
            m.oval(x, y, 0.91, 0.31, 0.29, 0.095, "f5dfae")
            m.oval(x - 0.22, y, 1.05, 0.09, 0.30, 0.22, "e0c596")
            for k in [-1, 0, 1]:
                m.pipe(
                    [(x - 0.14, y + k * 0.12, 0.97), (x - 0.14, y + k * 0.12, 1.17)],
                    0.012,
                    ivory,
                    6,
                )
    for side in [-1, 1]:
        y = 0.72 * side
        m.pipe([(0.76, y, 0.81), (0.49, y * 0.91, 1.35)], 0.036, steel)
        m.pipe(
            [
                (-2.05, 0.855 * side, 0.48),
                (-1.4, 0.925 * side, 0.48),
                (0.9, 0.92 * side, 0.48),
                (2.1, 0.822 * side, 0.48),
            ],
            0.024,
            ivory,
        )
        m.pipe([(-0.38, 0.895 * side, 0.76), (-0.17, 0.895 * side, 0.76)], 0.025, steel)
    m.panel(
        [
            (0.74, -0.69, 0.88),
            (0.74, 0.69, 0.88),
            (0.49, 0.64, 1.34),
            (0.49, -0.64, 1.34),
        ],
        "87b7bf",
    )
    m.pipe([(0.49, -0.67, 1.35), (0.49, 0.67, 1.35)], 0.028, steel)
    m.oval(0.46, -0.31, 1.0, 0.05, 0.16, 0.14, ink)
    for x in [-1.44, 1.41]:
        for side in [-1, 1]:
            y = 0.87 * side
            for r, offset, c in [
                (0.34, 0.02, ink),
                (0.265, 0.085, ivory),
                (0.23, 0.094, ink),
                (0.18, 0.102, steel),
                (0.082, 0.125, "dce4df"),
            ]:
                m.pipe([(x, y, 0.37), (x, y + side * offset, 0.37)], r, c, 24)
            for k in range(8):
                a = k * tau / 8
                m.pipe(
                    [
                        (x + 0.085 * cos(a), y + side * 0.131, 0.37 + 0.085 * sin(a)),
                        (x + 0.163 * cos(a), y + side * 0.12, 0.37 + 0.163 * sin(a)),
                    ],
                    0.014,
                    ink,
                    5,
                )
    m.box(2.25, 0, 0.56, 0.05, 1.02, 0.20, ink)
    for k in range(9):
        m.box(2.285, k * 0.096 - 0.38, 0.55, 0.025, 0.017, 0.145, steel)
    for side in [-1, 1]:
        m.oval(2.22, 0.63 * side, 0.65, 0.065, 0.124, 0.124, steel)
        m.oval(2.26, 0.63 * side, 0.65, 0.054, 0.097, 0.097, light)
        for k in range(3):
            m.box(-2.275, side * (0.39 + 0.085 * k), 0.61, 0.03, 0.053, 0.14, red)
    for x in [-2.27, 2.25]:
        m.pipe(
            [
                (x * 0.97, -0.80, 0.39),
                (x, -0.67, 0.40),
                (x, 0.67, 0.40),
                (x * 0.97, 0.80, 0.39),
            ],
            0.058,
            steel,
        )
    return m


def robot():
    m = Model("BionicArm")
    m.turn(
        [(0, 0.41, 0.41), (0.07, 0.45, 0.45), (0.16, 0.42, 0.42), (0.23, 0.28, 0.28)],
        "233f80",
    )
    path = [
        (0, 0, 0.24),
        (0.01, 0, 0.51),
        (-0.27, 0, 1.06),
        (0.25, 0, 1.48),
        (0.54, 0, 1.28),
    ]
    for i, (a, b) in enumerate(itertools.pairwise(path)):
        m.pipe([a, b], [0.165 - i * 0.018, 0.128 - i * 0.018], "285ea4", 12)
        x, _y, z = b
        m.pipe([(x, -0.13, z), (x, 0.13, z)], 0.144 - i * 0.017, ink, 14)
        m.pipe([(x, -0.146, z), (x, -0.132, z)], 0.095 - i * 0.012, steel, 12)
    m.oval(0.55, 0, 1.24, 0.086, 0.078, 0.12, "2a3846")
    m.turn([(0, 0.085, 0.085), (0.06, 0.12, 0.12)], steel)
    with m.at(0.56, 0, 1.1):
        m.turn(
            [
                (-0.16, 0.075, 0.075),
                (0.02, 0.105, 0.105),
                (0.10, 0.067, 0.067),
                (0.16, 0.043, 0.043),
            ],
            steel,
            14,
        )
    return m


def canopy_gallery():
    m = Model("PoolGallery")

    def edge(x):
        return 1.02 + 0.014 * x * x

    for i in range(20):
        x = i - 10
        for z, depth, h, c in [(2.99, 1.80, 0.28, ivory), (3.16, 1.79, 0.055, teak)]:
            m.rings(
                [
                    [
                        (xx, edge(xx) + off, zz)
                        for xx, off in [(x, 0), (x + 1, 0), (x + 1, depth), (x, depth)]
                    ]
                    for zz in [z - h / 2, z + h / 2]
                ],
                c,
            )
        for k in [0, 0.5]:
            xx = x + k
            m.pipe([(xx, edge(xx), 3.14), (xx, edge(xx), 4.03)], 0.026, steel, 6)
        for h, c in [(3.40, ivory), (3.68, ivory), (4.04, teak)]:
            m.pipe(
                [(x, edge(x), h), (x + 1, edge(x + 1), h)],
                0.034 if h < 4 else 0.053,
                c,
                6,
            )
    for x in [-9, -5, 0, 5, 9]:
        y = edge(x) + 0.87
        m.pipe([(x, y, 0), (x, y, 2.92)], 0.13, ivory)
    # Stretched white fabric dips between the two painted, splayed piers.
    for x in [-6.8, 6.8]:
        y = edge(x) + 1.15
        m.pipe([(x, y, 3.1), (x * 0.94, y, 5.68)], [0.3, 0.49], "ecb193", 12)
        with m.at(x, y, 3.25):
            for j in range(18):
                a = j * tau / 18
                for k in range(3):
                    m.oval(
                        0.32 * cos(a),
                        0.32 * sin(a),
                        0.21 + k * 0.53,
                        0.084,
                        0.085,
                        0.21,
                        [rose, leaf, aqua][(k + j) % 3],
                        8,
                    )
    for i in range(20):
        x0 = -9.6 + i * 0.96

        def p(x, y):
            return (
                x,
                y + edge(x),
                5.52
                + 0.84 * (abs(x) / 9.6) ** 3
                + 0.26 * (y - 0.6) ** 2
                - 0.28 * cos(x * 0.43),
            )

        m.panel(
            [p(x0, -0.79), p(x0 + 0.96, -0.79), p(x0 + 0.96, 2.8), p(x0, 2.8)], "fff3d4"
        )
        m.pipe([p(x0, -0.79), p(x0 + 0.96, -0.79)], 0.059, ivory)
    return m


def chandelier():
    m = Model("DiningChandelier")
    m.pipe([(0, 0, 0), (0, 0, 2.32)], 0.058, brass)
    for i in range(32):
        a = i * 2.4
        t = i / 31
        r = 0.28 + 1.06 * sin(t * pi) ** 0.72
        z = 0.05 + 1.64 * t
        with m.at(yaw=a):
            m.pipe(
                [(0, 0, z + 0.10), (r * 0.62, 0, z - 0.10), (r, 0, z + 0.12)],
                [0.038, 0.031, 0.024],
                brass,
                6,
            )
            m.rings(
                [
                    [
                        (r + dx, dy, z + h)
                        for dx, dy in [(-w, 0), (0, -w * 0.62), (w, 0), (0, w * 0.62)]
                    ]
                    for h, w in [(0, 0.015), (0.21, 0.15), (0.52, 0.044), (0.60, 0.012)]
                ],
                light if i % 3 else "e2bd81",
            )
    return m


def resort_guest():
    m = Model("DeckGuest")
    skin = "ad714c"
    for side in [-1, 1]:
        m.pipe(
            [
                (side * 0.13, 0.09, 0.51),
                (side * 0.15, -0.30, 0.42),
                (side * 0.16, -0.81, 0.40),
            ],
            [0.094, 0.081, 0.053],
            skin,
        )
        m.oval(side * 0.16, -0.84, 0.405, 0.061, 0.13, 0.071, skin)
        m.pipe(
            [
                (side * 0.20, 0.47, 0.82),
                (side * 0.24, 0.16, 0.57),
                (side * 0.16, -0.04, 0.57),
            ],
            [0.073, 0.06, 0.048],
            skin,
        )
    m.oval(0, 0.19, 0.56, 0.225, 0.24, 0.135, ink)
    m.pipe(
        [(0, 0.22, 0.58), (0, 0.46, 0.79), (0, 0.53, 0.85)],
        [0.16, 0.21, 0.15],
        "31a8a1",
    )
    m.oval(0, 0.59, 1.02, 0.137, 0.14, 0.17, skin)
    m.oval(0, 0.61, 1.13, 0.216, 0.206, 0.027, "dcb67a")
    m.oval(0, 0.62, 1.17, 0.147, 0.142, 0.083, "edd2a1")
    return m


def palm():
    m = Model("ResortPalm")
    m.turn(
        [(0, 0.51, 0.51), (0.07, 0.56, 0.56), (0.64, 0.65, 0.65), (0.69, 0.66, 0.66)],
        "e8d7af",
        24,
    )
    m.turn([(0.68, 0.58, 0.58), (0.70, 0.58, 0.58)], "6b5a3b", 24)
    m.pipe(
        [(0, 0, 0.62), (0.04, 0, 1.54), (0.17, 0.03, 2.69), (0.31, 0.07, 3.58)],
        [0.15, 0.135, 0.103, 0.115],
        "99724c",
        10,
    )
    for j in range(10):
        t = j / 10
        m.pipe(
            [
                (0.30 * t, 0.07 * t, 0.8 + 2.65 * t),
                (0.30 * t, 0.07 * t, 0.83 + 2.65 * t),
            ],
            0.146 - 0.035 * t,
            "ba935a",
            9,
        )
    for i in range(12):
        a = i * 2.4
        with m.at(0.31, 0.07, 3.5, a):
            span = 1.24 + 0.64 * (i % 4) / 3
            lift = 0.72 + 0.3 * (i % 3)
            path = []
            for j in range(13):
                t = j / 12
                path.append(
                    (span * t, 0.10 * sin(pi * t), lift * sin(t * pi * 0.9) - 0.47 * t)
                )
            m.pipe(path, [0.048 * (1 - j / 14) for j in range(13)], "617d3e", 5)
            for j in range(1, 12):
                x, y, z = path[j]
                width = 0.34 * sin(j * pi / 13) ** 0.68
                for side in [-1, 1]:
                    m.panel(
                        [
                            (x - 0.09, y, z),
                            (x + 0.09, y, z + 0.015),
                            (x + 0.25, y + side * width, z - 0.12 - 0.16 * width),
                        ],
                        ["377747", "5d934c", "7ba24c"][(i + j // 4) % 3],
                    )
    return m


def club_chair():
    m = Model("CafeChair")
    m.turn(
        [
            (0.39, 0.33, 0.33),
            (0.44, 0.40, 0.37),
            (0.54, 0.39, 0.36),
            (0.58, 0.33, 0.31),
        ],
        "d39c5d",
        20,
    )
    for i in range(14):
        a, b = -0.22 + i * 3.58 / 14, -0.22 + (i + 1) * 3.58 / 14

        def rim(t, top):
            return (
                0.40 * cos(t),
                0.37 * sin(t),
                0.51 if not top else 0.68 + 0.29 * max(0, sin(t)),
            )

        m.panel([rim(a, 0), rim(b, 0), rim(b, 1), rim(a, 1)], "dca760")
        m.pipe([rim(a, 1), rim(b, 1)], 0.028, "e8b87a", 6)
    for x in [-0.22, 0.22]:
        for y in [-0.20, 0.20]:
            m.pipe([(x * 1.26, y * 1.26, 0.028), (x, y, 0.42)], [0.029, 0.044], walnut)
    return m


def pastry_case():
    m = Model("BakeryCase")
    m.box(0, 0, 0.10, 2.18, 0.76, 0.19, steel)
    for y in [-0.35, 0.35]:
        for x in [-1.05, 1.05]:
            m.pipe([(x, y, 0.18), (x, y * 0.83, 0.84)], 0.026, steel)
    for z in [0.20, 0.50, 0.84]:
        m.box(0, 0, z, 2.15, 0.67, 0.045, "c2d9d6")
    for level in range(2):
        for i in range(6):
            x = -0.86 + i * 0.34
            for j in [-1, 1]:
                y = j * 0.13
                if level == 0:
                    m.oval(x, y, 0.28, 0.14, 0.095, 0.089, "be7a3e", 9)
                    for k in [-1, 0, 1]:
                        m.oval(
                            x + 0.056 * k,
                            y - 0.008,
                            0.326 - 0.01 * abs(k),
                            0.032,
                            0.083,
                            0.051,
                            "e7ad66",
                            8,
                        )
                else:
                    m.oval(x, y, 0.58, 0.112, 0.095, 0.07, "945942")
                    m.oval(x, y, 0.64, 0.105, 0.090, 0.052, "eecab0")
                    m.oval(x, y, 0.695, 0.039, 0.035, 0.032, red)
    return m


def vue_roof():
    m = Model("VueMosaic")
    colors = ["60b8c2", "92d5c2", "6687b7", "edb77b", "b6d97e", "dba1bb", "c2d8cd"]
    for i in range(14):
        a, b = tau * i / 14, tau * (i + 1) / 14
        ca = (a + b) / 2
        pt = lambda t, r, h: (r * cos(t) * 1.2, r * sin(t) * 0.78, h)
        hub = pt(0, 0, 4.06)
        edge1, edge2 = (
            pt(a, 4.6, 3.68 + 0.17 * cos(a * 2)),
            pt(b, 4.6, 3.68 + 0.17 * cos(b * 2)),
        )
        ridge = pt(ca, 2.28, 4.12 + 0.13 * sin(ca * 2))
        for j, tri in enumerate(
            [(hub, edge1, ridge), (hub, ridge, edge2), (edge1, edge2, ridge)]
        ):
            m.panel(tri, colors[(i * 3 + j) % 7])
        for line in [(edge1, ridge), (edge2, ridge), (hub, ridge), (edge1, edge2)]:
            m.pipe(line, 0.046, ivory, 6)
        if i % 3 == 0:
            x, y, _z = edge1
            m.pipe(
                [(x * 0.56, y * 0.56, 0.02), (x * 0.78, y * 0.78, 2.24), edge1],
                [0.12, 0.093, 0.067],
                ivory,
            )
    return m


def ship_portrait():
    m = Model("WonderHull")
    # Swept waterline, flared bow and stepped, open aft terraces.
    ivory_hull = "eaece6"
    stations = [
        (-39, 0.12),
        (-38, 1.38),
        (-36, 3.07),
        (-33, 4.56),
        (-29, 5.58),
        (-23, 6.13),
        (-15, 6.35),
        (11, 6.35),
        (24, 6.30),
        (31, 6.04),
        (35, 5.47),
        (37, 4.69),
    ]

    def halfbeam(x):
        for (a, w), (b, v) in itertools.pairwise(stations):
            if x <= b:
                return w + (v - w) * (x - a) / (b - a)
        return stations[-1][1]

    hull = []
    for x, w in stations:
        tip = max(0, (-x - 28) / 11)
        hull.append(
            [
                (x + tip * 3, -w * 0.49, -2.45),
                (x + tip * 1.8, -w * 0.82, -1.43),
                (x, -w, 1.04),
                (x - tip * 0.4, -w, 2.89 + tip * 0.71),
                (x - tip * 0.4, w, 2.89 + tip * 0.71),
                (x, w, 1.04),
                (x + tip * 1.8, w * 0.82, -1.43),
                (x + tip * 3, w * 0.49, -2.45),
            ][::-1]
        )
    m.rings(hull, ivory_hull)
    for side in [-1, 1]:
        for x in range(-34, 35):
            for h in [0.16, 0.72, 1.24]:
                w = halfbeam(x)
                m.box(
                    x,
                    side * (w - 0.15 if h < 0.5 else w + 0.008),
                    h,
                    0.27,
                    0.081,
                    0.18,
                    ink,
                )
        # Each deck has dark cabin glazing, glass fronts, and thin white slab edges.
        for tier in range(9):
            height = 2.95 + tier * 0.68
            start = -34 + max(0, tier - 2) * 0.83
            end = 36.4 - max(0, tier - 1) * 0.94
            xs = [start] + [x for x, _ in stations if start < x < end] + [end]
            for a, b in itertools.pairwise(xs):
                wa, wb = halfbeam(a), halfbeam(b)
                for lo, hi, shift, color in [
                    (0, 0.51, -0.17, "31556b"),
                    (0.11, 0.39, 0.014, "7096a2"),
                    (0.49, 0.60, 0.042, ivory_hull),
                ]:
                    m.panel(
                        [
                            (a, side * (wa + shift), height + lo),
                            (b, side * (wb + shift), height + lo),
                            (b, side * (wb + shift), height + hi),
                            (a, side * (wa + shift), height + hi),
                        ],
                        color,
                    )
                m.panel(
                    [
                        (a, side * (wa + 0.055), height + 0.61),
                        (b, side * (wb + 0.055), height + 0.61),
                        (b, side * 2.17, height + 0.61),
                        (a, side * 2.17, height + 0.61),
                    ],
                    ivory_hull,
                )
                m.panel(
                    [
                        (a, side * 2.17, height),
                        (a, side * 2.17, height + 0.61),
                        (b, side * 2.17, height + 0.61),
                        (b, side * 2.17, height),
                    ],
                    "698b98",
                )
            for k in range(int((end - start) / 1.1)):
                x = start + 0.5 + k * 1.1
                m.box(
                    x,
                    side * (halfbeam(x) + 0.025),
                    height + 0.29,
                    0.055,
                    0.066,
                    0.5,
                    ivory_hull,
                )
        for j in range(10):
            x = -23 + j * 5.20
            with m.at(x, side * (halfbeam(x) + 0.19), 2.61):
                m.turn(
                    [
                        (-0.45, 1.54, 0.3),
                        (-0.29, 2.1, 0.48),
                        (0.09, 2.24, 0.52),
                        (0.19, 1.91, 0.48),
                    ],
                    "efa829",
                    20,
                )
                m.turn([(0.14, 1.87, 0.43), (0.39, 1.56, 0.33)], "e9d8a5", 20)
                for k in range(7):
                    m.box(
                        -1.26 + k * 0.42, side * 0.45, 0.2, 0.29, 0.04, 0.12, "315266"
                    )
        for x in [-32, -29, 27, 30, 33]:
            w = halfbeam(x)
            m.box(x, side * (w - 0.08), 1.75, 0.44, 0.15, 0.42, ink)
        # Raised pool promenade with tiered yellow deck chairs, separate from the park opening.
        m.box(-2, side * 4.16, 9.13, 50, 3.93, 0.17, "d5a15f")
        for x in range(-22, 21):
            m.box(x, side * 5.65, 9.27, 0.5, 0.74, 0.095, lemon if x % 3 else blue)
        for x in [-14, -4]:
            m.oval(x, side * 4.37, 9.26, 3.36, 1.12, 0.11, "47c9d8", 20)
            for j in [-1, 1]:
                m.oval(x + j * 2.6, side * 4.37, 9.47, 0.32, 0.32, 0.10, rose)
        for j in range(8):
            m.oval(-14 + j * 2.38, side * 0.85, 5.15, 0.92, 0.82, 0.63, "4d824c")
    # Enclosed multi-faceted Solarium and forward bridge.
    m.box(-26.4, 0, 7.49, 8.4, 9.95, 3.32, ivory_hull)

    # The bridge decks wrap around the bow and join both balcony strips.
    def bridge_corner(tier, i, offset, height):
        pivot = -26.4
        nose = -36.1 + tier * 0.16
        a = pi / 2 + i * pi / 24
        return (
            pivot + (pivot - nose + offset) * cos(a),
            (halfbeam(pivot) - 0.22 + offset) * sin(a),
            2.92 + tier * 0.69 + height,
        )

    for tier in range(8):
        for j in range(24):
            for low, high, offset, color in [
                (0, 0.18, 0.01, ivory_hull),
                (0.18, 0.51, 0, "45687d"),
                (0.53, 0.70, 0.08, ivory_hull),
            ]:
                m.panel(
                    [
                        bridge_corner(tier, j, offset, low),
                        bridge_corner(tier, j + 1, offset, low),
                        bridge_corner(tier, j + 1, offset, high),
                        bridge_corner(tier, j, offset, high),
                    ],
                    color,
                )
            m.pipe(
                [
                    bridge_corner(tier, j, 0.026, 0.18),
                    bridge_corner(tier, j, 0.026, 0.52),
                ],
                0.039,
                ivory,
                5,
            )
    with m.at(-30, 0, 8.42):
        m.turn(
            [(-0.10, 5.33, 4.68), (0.17, 5.40, 4.72), (0.31, 5.17, 4.57)],
            ivory_hull,
            40,
        )
    for i in range(16):
        a, b = pi * i / 16, pi * (i + 1) / 16
        pt = lambda t, j: (
            -28.8 - 6.28 * cos(t) * sin(j * pi / 12),
            5.2 * sin(t) * sin(j * pi / 12),
            8.59 + 1.88 * cos(j * pi / 12),
        )
        # Full elliptical vault under a network of white ribs.
        for j in range(1, 7):
            for side in [-1, 1]:
                pts = [pt(t, k) for t, k in [(a, j), (b, j), (b, j - 1), (a, j - 1)]]
                pts = [(x, y * side, z) for x, y, z in pts]
                m.panel(pts, "c4dce1" if (i + j) % 3 else ivory)
                m.pipe(pts[:2], 0.037, ivory, 5)
                if i % 2 == 0:
                    m.pipe([pts[0], pts[2]], 0.04, ivory, 5)
    m.box(-23.7, 0, 9.45, 4.5, 12.4, 0.54, ivory_hull)
    m.box(-24.47, 0, 9.86, 2.6, 11.8, 0.47, "375569")
    m.box(-24.25, 0, 10.16, 3.47, 12.48, 0.19, ivory_hull)
    for x, y in [(-22.3, -3.2), (-22.3, 3.2), (11.4, -4.5), (11.4, 4.5)]:
        m.oval(x, y, 10.2, 0.60, 0.60, 0.62, ivory_hull)
    m.pipe([(-22, 0, 9.53), (-22, 0, 12.28)], [0.14, 0.065], ivory)
    m.box(-22, 0, 11.58, 0.15, 3.26, 0.12, ivory)
    # Twin exhaust stacks, sweeping sun shelters and the three Perfect Storm flumes.
    for side in [-1, 1]:
        with m.at(10.9, side * 2.14, 9.3):
            m.turn([(0, 2.35, 1.03), (2.26, 1.68, 0.72)], ivory_hull, 20)
            for x in [-0.8, 0.05, 0.87]:
                m.pipe([(x, 0, 1.95), (x + 0.18, 0, 2.75)], 0.31, ink, 10)
        for j in range(12):
            y = side * (j / 11 * 6)
            m.pipe(
                [
                    (4.2, y, 10.33 + 0.72 * (abs(y) / 6) ** 2),
                    (6.52, y, 10.48 + 0.72 * (abs(y) / 6) ** 2),
                ],
                0.32,
                ivory,
                6,
            )
        m.pipe([(6.4, side * 6.03, 8.88), (6.45, side * 6, 10.95)], [0.11, 0.23], ivory)
    for n, c in enumerate([blue, lemon, "ed8423"]):
        path = []
        for i in range(70):
            t = i / 69
            a = t * tau * 1.44 + n * 0.88
            path.append(
                (-17.5 + 2.18 * cos(a), 2.82 + 1.43 * sin(a), 9.46 + 2.74 * (1 - t))
            )
        m.pipe(path, 0.154, c, 8)
    for x in [-19, -17, -15.8]:
        m.pipe([(x, 2.7, 9.17), (x, 2.7, 12.21)], 0.074, ivory)
    # AquaTheater and recessed Boardwalk at the stern.
    m.box(26, 0, 3.37, 21, 8, 0.8, teak)
    m.oval(34.8, 0, 3.91, 2.12, 2.9, 0.16, blue)
    for i in range(5):
        arc = [
            (
                34.5 - (2.42 + i * 0.39) * cos(t * pi / 24),
                (3.2 + i * 0.44) * sin(t * pi / 24),
                4.03 + i * 0.19,
            )
            for t in range(-12, 13)
        ]
        m.pipe(arc, 0.14, "c69d67")
    for side in [-1, 1]:
        m.pipe(
            [(32.9, side * 4.15, 4.1), (30.7, side * 4.21, 9.36)], [0.29, 0.21], ivory
        )
        path = [
            (
                28.5 + 1.84 * cos(i * 0.126),
                side * (2.3 + 1.04 * sin(i * 0.126)),
                4.02 + i * 0.073,
            )
            for i in range(91)
        ]
        m.pipe(path, 0.19, "c13b87", 9)
    m.box(23.9, 0, 10.54, 7.8, 10.14, 0.68, ivory_hull)
    m.box(24.1, -2.55, 10.93, 4.7, 3.27, 0.10, "3189b9")
    m.box(24.1, 2.55, 10.93, 4.7, 3.27, 0.10, "5ca679")
    return m


def bromeliad():
    m = Model("Bromeliad")
    for row in range(2):
        for i in range(9 - row * 3):
            a = i * 2.4 + row * 0.87
            with m.at(yaw=a):
                span = 0.47 - row * 0.18
                m.patch(
                    [
                        (0, 0, 0),
                        (0.14, -0.068, 0.22),
                        (0.14, 0, 0.18),
                        (0.14, 0.068, 0.22),
                        (span, 0, 0.29 + row * 0.19),
                    ],
                    [(0, 1, 2), (0, 2, 3), (1, 4, 2), (2, 4, 3)],
                    ["598647", "91a44c", "4a8153"][i % 3],
                )
    for i in range(9):
        with m.at(z=0.27 + i * 0.027, yaw=i * 2.4):
            m.patch(
                [(0, -0.044, 0), (0.112, 0, 0.13), (0, 0.044, 0), (0, 0, 0.094)],
                [(0, 1, 3), (1, 2, 3), (2, 0, 3)],
                ["c63c62", "e16772", "e3986a"][i // 3],
            )
    return m


def visitors():
    """A light articulated background guest, using +Y as the back of the body."""
    torso = Model("VisitorTorso")
    skin = "a87456"
    torso.turn(
        [
            (0.75, 0.17, 0.115),
            (0.86, 0.19, 0.125),
            (1.26, 0.244, 0.141),
            (1.34, 0.154, 0.103),
        ],
        "62afac",
        16,
    )
    torso.oval(0, 0, 0.76, 0.177, 0.127, 0.108, "405c74")
    torso.oval(0, 0, 1.36, 0.077, 0.073, 0.12, skin)
    torso.oval(0, -0.132, 1.502, 0.034, 0.031, 0.042, skin)
    torso.oval(0, 0, 1.52, 0.143, 0.133, 0.181, skin, 16)
    torso.oval(0, 0.018, 1.60, 0.147, 0.129, 0.11, "533d30")
    torso.oval(0, 0, 1.665, 0.211, 0.186, 0.029, "ead3a5", 16)
    torso.turn(
        [(1.67, 0.144, 0.131), (1.73, 0.135, 0.118), (1.77, 0.117, 0.091)], "d8bc80", 18
    )
    for side in [-1, 1]:
        torso.oval(side * 0.058, -0.122, 1.54, 0.047, 0.020, 0.030, ink)
        torso.pipe(
            [
                (side * 0.078, -0.11, 1.32),
                (side * 0.11, -0.134, 1.16),
                (side * 0.074, -0.152, 1.03),
            ],
            0.012,
            walnut,
            6,
        )
    torso.box(0, -0.161, 1.035, 0.166, 0.065, 0.097, ink)
    torso.oval(0.022, -0.20, 1.04, 0.039, 0.016, 0.034, steel)
    for i in range(8):
        x = 0.18 * sin(i * 2.3)
        z = 0.89 + (i % 4) * 0.094
        torso.oval(x, -0.115, z, 0.022, 0.019, 0.032, "eac98f", 8)
    leg = Model("VisitorLeg")
    leg.pipe(
        [(0, 0, -0.01), (0, 0.013, -0.25), (0, 0.02, -0.40)],
        [0.089, 0.077, 0.066],
        "405c74",
        10,
    )
    leg.pipe(
        [(0, 0.02, -0.39), (0, 0.006, -0.55), (0, -0.014, -0.69)],
        [0.064, 0.066, 0.045],
        skin,
        10,
    )
    leg.oval(0, -0.055, -0.70, 0.070, 0.12, 0.046, ivory)
    arm = Model("VisitorArm")
    arm.pipe([(0, 0, 0), (0, 0.02, -0.15)], [0.085, 0.067], "62afac", 10)
    arm.pipe(
        [(0, 0.02, -0.13), (0, 0.033, -0.28), (0, -0.02, -0.43)],
        [0.061, 0.051, 0.037],
        skin,
    )
    arm.oval(0, -0.027, -0.44, 0.046, 0.05, 0.061, skin)
    return [torso, arm, leg]


def build(output):
    # Blender's -P and MCP both run scripts outside the normal package search path.
    venues = run_path(str(Path(__file__).with_name("ship_venues.py")))["VENUES"]
    venues.update(run_path(str(Path(__file__).with_name("ship_promenade.py")))["VENUES"])
    collection = bpy.data.collections.new("Wonder model export")
    bpy.context.scene.collection.children.link(collection)
    models = [
        lounger("SlingChair", "397ec1"),
        lounger("SunSling", "eebc39"),
        sculpture(),
        cabana(),
        solarium(),
        splash(),
        horse(),
        carousel(),
        park_tree(),
        bromeliad(),
        park_skylight(),
        convertible(),
        robot(),
        canopy_gallery(),
        chandelier(),
        resort_guest(),
        ship_portrait(),
        palm(),
        club_chair(),
        pastry_case(),
        vue_roof(),
        *visitors(),
    ]
    for name, furnish in venues.items():
        model = Model(name)
        furnish(model)
        models.append(model)
    try:
        for model in models:
            model.finish(collection)
        bpy.ops.export_scene.gltf(
            filepath=str(output),
            export_format="GLB",
            collection=collection.name,
            export_materials="NONE",
            export_vertex_color="ACTIVE",
            export_meshopt_compression_enable=True,
            export_all_vertex_colors=True,
            export_yup=True,
            export_texcoords=False,
            export_animations=False,
            export_cameras=False,
            export_lights=False,
        )
    finally:
        for obj in list(collection.objects):
            mesh = obj.data
            bpy.data.objects.remove(obj, do_unlink=True)
            bpy.data.meshes.remove(mesh)
        bpy.data.collections.remove(collection)
    return {model.name: len(model.faces) for model in models}


if __name__ == "__main__":
    result = build(Path("assets/ship/wonder.glb").resolve())
