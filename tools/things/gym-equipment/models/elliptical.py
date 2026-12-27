"""CIF rear-drive cross trainer, stopped at right foot forward."""
from math import cos, radians, sin


def build(g):
    # Closed stepped shells. Sections are CCW when seen from the final cap.
    def shell(rings, mat):
        n = len(rings[0])
        verts = [p for ring in rings for p in ring]
        faces = [tuple(reversed(range(n)))]
        for base in range(0, len(verts) - n, n):
            for j in range(n):
                a, b = base + j, base + (j + 1) % n
                faces.append((a, b, b + n, a + n))
        faces.append(tuple(range(len(verts) - n, len(verts))))
        g.mesh(verts, faces, mat)

    def axle(a, b, y, z, radius, mat, sides=12):
        g.rod((a, y, z), (b, y, z), radius, mat, sides)

    # Low bridge and stabilisers. Leave the full length of both sides open.
    for z in (-960, 960):
        g.box((0, 58, z), (766, 76, 108), 'frame', 16)
        for s in (-1, 1):
            g.box((s * 350, 20, z), (100, 40, 130), 'rubber', 8)
            g.box((s * 373, 60, z), (48, 78, 114), 'grey', 12)
            g.rod((s * 338, 91, z), (s * 338, 102, z), 13, 'steel', 6)
    g.box((0, 78, 0), (144, 72, 1950), 'frame', 15)
    g.box((0, 112, -737), (180, 80, 380), 'grey', 17)
    g.beam((0, 111, -784), (0, 880, -410), 119, 148, 'yellow', 19)
    g.beam((0, 109, -312), (0, 510, -592), 88, 89, 'frame', 11)
    g.beam((0, 872, -409), (0, 1550, -536), 93, 105, 'frame', 16)
    g.box((0, 872, -415), (152, 152, 172), 'frame', 26)
    axle(-282, 282, 880, -410, 42, 'grey', 16)

    # Tapered flywheel case with stepped circular service covers.
    cy, cz = 340, 695
    outline = [(cy + 291 * cos(radians(i)), cz + 297 * sin(radians(i)))
               for i in range(0, 360, 15)]
    shell([[(x, cy + k * (y - cy), cz + k * (z - cz)) for y, z in outline]
           for x, k in [(-91, .89), (-69, 1), (69, 1), (91, .89)]], 'frame')
    g.box((0, 119, 634), (188, 106, 472), 'frame', 20)
    for s in (-1, 1):
        axle(s * 88, s * 96, cy, cz, 237, 'grey', 24)
        axle(s * 94, s * 99, cy, cz, 203, 'yellow', 24)
        axle(s * 97, s * 102, cy, cz, 190, 'pad', 24)
        axle(s * 100, s * 111, cy, cz, 89, 'rubber', 16)
        for i in range(6):
            a = radians(30 + 60 * i)
            axle(s * 94, s * 100, cy + 220 * cos(a), cz + 220 * sin(a), 7, 'steel', 6)

    # Sloped console: layered bezel, recessed dark glass, membrane keys and lip.
    c, t = cos(radians(24)), sin(radians(24))

    def panel(u, v, d, w, h, depth, cut, mat):
        a, b = w / 2, h / 2
        border = [(-a + cut, -b), (a - cut, -b), (a, -b + cut), (a, b - cut),
                  (a - cut, b), (-a + cut, b), (-a, b - cut), (-a, -b + cut)]
        shell([[(u + x, 1607 + (v + y) * c + p * t, -485 - (v + y) * t + p * c)
                for x, y in border] for p in (d, d + depth)], mat)

    panel(0, 0, -92, 334, 290, 55, 60, 'grey')
    panel(0, 0, -42, 438, 368, 54, 46, 'frame')
    panel(0, 32, 10, 384, 252, 9, 24, 'grey')
    panel(0, 32, 17, 362, 232, 5, 16, 'screen')
    for i in (-2, -1, 0, 1, 2):
        panel(65 * i, -121, 9, 53, 31, 10, 7, 'yellow' if not i else 'grey')
    panel(0, -164, 8, 310, 15, 40, 6, 'pad')
    g.socket('console', (0, 1607 + 32 * c + 22 * t, -485 - 32 * t + 22 * c))

    g.part('crank', (0, cy, cz))
    axle(-136, 136, cy, cz, 41, 'steel')
    for s in (-1, 1):
        z = cz - s * 250
        g.beam((s * 122, cy, cz), (s * 122, cy, z), 24, 66, 'grey', 7)
        axle(s * 108, s * 138, cy, z, 38, 'grey')
        axle(s * 132, s * 152, cy, z, 21, 'steel')
        g.socket(('left' if s < 0 else 'right') + '-crank-pin', (s * 160, cy, z))

    for s, side in [(-1, 'left'), (1, 'right')]:
        x, pole = s * 160, s * 286
        z = -s * 250
        a = radians(18 * s)

        def arm(d):
            return (pole, 880 + d * cos(a), -410 + d * sin(a))

        g.part(side + '-arm', arm(0))
        axle(s * 212, s * 264, 880, -410, 52, 'frame')
        axle(s * 254, s * 319, 880, -410, 65, 'yellow', 16)
        axle(s * 316, s * 328, 880, -410, 46, 'frame')
        axle(s * 326, s * 335, 880, -410, 19, 'steel', 6)
        _, y0, z0 = arm(-706)
        g.beam(arm(-706), arm(-12), 53, 67, 'frame', 10)
        g.beam(arm(-136), arm(-30), 57, 72, 'yellow', 8)
        axle(s * 174, s * 302, y0, z0, 18, 'steel')
        axle(s * 255, s * 316, y0, z0, 42, 'grey')
        axle(s * 313, s * 324, y0, z0, 17, 'steel', 6)
        g.socket(side + '-arm-pin', (x, y0, z0))
        g.rod(arm(28), arm(296), 20, 'frame', 12)
        g.rod(arm(240), arm(265), 25, 'yellow', 12)
        g.rod(arm(262), arm(445), 24, 'pad', 12)
        g.rod(arm(436), arm(450), 26, 'rubber', 12)
        g.socket(side + '-grip', arm(355))

        # Heel end kicks up to the crank beyond the tray. Both centre spans
        # remain horizontal at the stopped phase, despite opposing rockers.
        g.part(side + '-tray', (x, 270, z))
        axle(s * 128, s * 194, y0, z0, 38, 'grey')
        g.beam((x, y0, z0), (x, y0, z + 182), 55, 59, 'frame', 9)
        g.beam((x, y0, z + 164), (x, cy, z + cz), 49, 56, 'frame', 9)
        axle(s * 140, s * 192, cy, z + cz, 43, 'frame')
        axle(s * 189, s * 201, cy, z + cz, 22, 'steel', 8)
        g.socket(side + '-front-bearing', (x, y0, z0))
        g.socket(side + '-rear-bearing', (x, cy, z + cz))

        # Broad rounded toe, narrower heel, ribbed tread and raised toe stop.
        sole = [(-43, -180), (43, -180), (61, -164), (75, 120), (71, 157),
                (49, 180), (-49, 180), (-71, 157), (-75, 120), (-61, -164)]

        def deck(levels, mat):
            shell([[(x + u * k, y, z - v * k) for u, v in sole] for y, k in levels], mat)

        deck([(218, .70), (246, 1), (257, 1)], 'grey')
        deck([(255, .95), (266, .93)], 'rubber')
        for i in range(-5, 6):
            g.box((x, 267, z + i * 28), (111 - 2 * i, 6, 14), 'pad')
        g.box((x, 271, z - 170), (104, 40, 18), 'frame', 6)
        for edge in (-1, 1):
            g.beam((x + edge * 44, 269, z - 171), (x + edge * 68, 255, z - 126),
                   14, 35, 'frame', 4)
        g.box((x, 249, z + 179), (71, 8, 5), 'yellow')
        g.socket(side + '-foot', (x, 270, z))
        g.socket(side + '-entry', (x + s * 54, 270, z))
