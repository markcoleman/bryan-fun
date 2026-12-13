"""Royal Promenade architecture and freestanding coffee bar. Metres, Z up."""

from itertools import pairwise
from math import cos, sin, pi, tau

shell, steel, brass = "eee7dc", "a5b4ba", "d2ab77"
walnut, oak, espresso = "664741", "bd8861", "302e33"
green, stone, light = "006447", "eee4cb", "ffe09c"


def gallery(m):
    # One side of a 21.5 m bay. Its opposite is turned through 180 degrees.
    edge = [(i * 21.5 / 32 - 10.75, 6.35 + 0.48 * cos(i * tau / 32))
            for i in range(33)]
    for (x, y), (u, v) in pairwise(edge):
        for z, h, inset, c in [(4.39, 0.09, 0.19, walnut),
                               (4.48, 0.07, 0.08, light),
                               (4.55, 0.20, 0, shell),
                               (4.75, 0.05, 0, oak)]:
            m.rings([[(x, y + inset, a), (u, v + inset, a),
                      (u, 11.8, a), (x, 11.8, a)] for a in (z, z + h)], c)
    # Recessed shop windows downstairs and furnished, glazed bays upstairs.
    m.box(0, 11.74, 4.72, 21.5, 0.32, 9.44, walnut)
    # The recessed photographic elevations sit between the solid joinery.
    for x in [-10.48, 10.48]:
        for z, h in [(2.17, 4.34), (6.99, 4.30)]:
            m.box(x, 11.38, z, .36, .36, h, walnut)
            m.box(x, 11.185, z, .048, .035, h, brass)
    for z in [.105, 4.87]:
        m.box(0, 11.35, z, 21.4, .30, .19, steel)
    m.box(0, 8.91, 9.28, 21.5, 5.79, 0.32, shell)
    m.box(0, 6.05, 9.10, 21.5, 0.16, 0.16, brass)
    for i in range(12):
        x = (i - 5.5) * 1.78
        with m.at(x, 6.37, 9.095):
            m.turn([(0, .085, .085), (.024, .098, .098)], light, 10)
    # Splayed structural ribs sweep in to meet the luminous central ceiling.
    x = -9.96
    m.pipe([(x, 7.85, 0.02), (x, 7.85, 3.7), (x, 7.56, 5.4),
            (x, 6.54, 7.95), (x, 5.94, 9.26)],
           [.32, .35, .31, .25, .21], shell, 10)
    m.pipe([(x, 7.65, 4.8), (x + .74, 7.73, 6.69),
            (x + 2.02, 8.18, 9.18)], [.28, .24, .21], shell, 10)
    with m.at(x, 7.85, 0):
        m.turn([(0, .40, .40), (.17, .40, .40), (.22, .34, .34)], steel, 16)


def rounded_rect(hw, hd, r):
    points = []
    for i, (sx, sy) in enumerate([(1, 1), (-1, 1), (-1, -1), (1, -1)]):
        for j in range(7):
            a = (i + j / 6) * pi / 2
            points.append((sx * (hw - r) + r * cos(a), sy * (hd - r) + r * sin(a)))
    return points


def slab(m, w, d, r, bottom, top, color):
    edge = rounded_rect(w / 2, d / 2, r)
    m.rings([[(x, y, z) for x, y in edge] for z in [bottom, top]], color)


def kiosk(m):
    # Open between the two worktops. The low timber plinth follows the island.
    slab(m, 8.52, 3.72, .68, 0, .07, "876b5c")
    for side in [-1, 1]:
        with m.at(0, side * 1.21, .07):
            slab(m, 7.88, .92, .32, 0, .13, espresso)
            slab(m, 7.99, 1.01, .37, .13, 1.04, oak)
            slab(m, 8.14, 1.12, .40, 1.04, 1.15, stone)
            for j in range(-24, 25):
                m.box(j * .143, side * .504, .56, .026, .022, .85, "8b614b")
            m.box(0, side * .514, .96, 7.33, .027, .043, light)
    for x in [-3.56, 3.56]:
        m.box(x, 0, .64, .69, 1.88, 1.12, walnut)
        m.box(x, 0, 1.19, .78, 1.89, .09, stone)
        for y in [-1.39, 1.39]:
            m.pipe([(x, y, 1.22), (x, y, 3.12)], .064, espresso, 12)
    # Dark open pergola with eight circular, etched canopy panels as in photo 2.
    for y in [-1.86, 0, 1.86]:
        m.box(0, y, 3.13, 8.58, .12, .23, espresso)
    for i in range(5):
        m.box((i - 2) * 2.12, 0, 3.13, .12, 3.81, .23, espresso)
    for x in [-3.18, -1.06, 1.06, 3.18]:
        for y in [-.93, .93]:
            with m.at(x, y, 3.12):
                m.turn([(-.045, .92, .84), (.045, .92, .84)], steel, 36)
                m.turn([(.048, .85, .78), (.068, .85, .78)], "e2d4b9", 36)
                # Leaf tracery on the canopy, readable from the balcony above.
                for side in [-1, 1]:
                    path = [(side * .60 * cos(tau * j / 24) * .69 + side * .16,
                             .45 * sin(tau * j / 24) + .27 * cos(tau * j / 24),
                             .079) for j in range(25)]
                    m.pipe(path, .018, "a3ada0", 6)
    m.box(0, -1.84, 3.10, 5.26, .16, .51, green)
    m.box(0, 1.84, 3.10, 5.26, .16, .51, green)
    # Espresso machine, group heads, grinder and a stack of takeaway cups.
    m.box(.78, -1.18, 1.42, 1.42, .49, .36, steel)
    m.box(.78, -1.16, 1.69, 1.46, .58, .23, espresso)
    for x in [.39, .79, 1.19]:
        m.pipe([(x, -.9, 1.64), (x, -.85, 1.53), (x + .14, -.78, 1.53)], .031, steel)
    with m.at(1.98, -1.2, 1.22):
        m.turn([(0, .16, .16), (.24, .13, .13), (.36, .09, .09),
                (.37, .15, .15), (.70, .20, .20), (.73, .20, .20)], espresso, 14)
    for x in [-.46, -.74, 2.56]:
        with m.at(x, -1.19, 1.23):
            m.turn([(0, .068, .068), (.16, .101, .101)], shell, 14)
            for j in range(5):
                m.turn([(.16 + .024*j, .096, .096), (.178 + .024*j, .102, .102)], stone, 14)


def barista(m):
    # Human proportions relative to the 1.22 m counter.
    skin, hair, shirt = "a37053", "3f332f", "efe9dd"
    for side in [-1, 1]:
        m.pipe([(side*.105, 0, .88), (side*.13, 0, .46), (side*.14,.013,.1)],
               [.106,.083,.064], "34383a", 12)
        m.oval(side*.14,-.054,.075,.083,.147,.057,espresso)
    m.turn([(.81,.188,.134),(.96,.173,.125),(1.27,.236,.141),
            (1.38,.212,.117),(1.42,.096,.093)], shirt, 18)
    m.panel([(-.16,-.134,.67),(.16,-.134,.67),(.15,-.161,1.13),
             (.107,-.149,1.33),(-.107,-.149,1.33),(-.15,-.161,1.13)], green)
    for side in [-1,1]:
        m.pipe([(side*.086,-.105,1.41),(side*.106,-.151,1.31)],.013,green)
        m.pipe([(side*.21,0,1.33),(side*.247,-.035,1.15)], [.087,.067], shirt)
        m.pipe([(side*.247,-.035,1.15),(side*.259,-.108,1.035),
                (side*.174,-.29,1.10)], [.062,.056,.036],skin)
        m.oval(side*.169,-.303,1.10,.043,.071,.034,skin)
    m.oval(0,.006,1.414,.06,.056,.08,skin)
    m.oval(0,-.012,1.56,.118,.119,.16,skin,20)
    m.oval(0,-.119,1.55,.027,.035,.035,skin)
    m.oval(0,.015,1.635,.125,.128,.105,hair,20)
    m.oval(0,.124,1.63,.078,.083,.075,hair,16)
    for side in [-1,1]:
        m.oval(side*.048,-.117,1.59,.019,.008,.010,hair)
    m.box(.063,-.159,1.254,.068,.009,.029,"e7d9c2")


VENUES = {"PromenadeGallery": gallery, "StarbucksIsland": kiosk, "CoffeeBarista": barista}
