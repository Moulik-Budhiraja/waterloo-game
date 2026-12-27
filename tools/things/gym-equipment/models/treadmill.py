"""CIF club treadmill. Game millimetres; the runner faces -Z."""

from math import cos, pi, sin


def build(g):
    def loft(rings, material, loop=False):
        # Each ring runs CCW looking back along the sweep axis.
        n = len(rings[0])
        end = n * (len(rings) - 1)
        faces = [] if loop else [tuple(reversed(range(n))), tuple(range(end, end + n))]
        for i in range(len(rings) if loop else len(rings) - 1):
            a, b = n * i, n * ((i + 1) % len(rings))
            for j in range(n):
                k = (j + 1) % n
                faces.append((a + j, a + k, b + k, b + j))
        g.mesh([p for ring in rings for p in ring], faces, material)

    def corners(w, bottom, top, cut):
        return [(-w + cut, bottom), (w - cut, bottom), (w, bottom + cut),
                (w, top - cut), (w - cut, top), (-w + cut, top),
                (-w, top - cut), (-w, bottom + cut)]

    # The two tangencies match the original room's 118 mm belt offset.
    # Sweep a thin continuous band, leaving the drum ends visible in the slots.
    front, rear = -773, 1009
    g.part('belt', (0, 215, 118))
    rings = []
    for z, start in ((rear, 0), (front, pi)):
        for i in range(13):
            a = start + pi * i / 12
            rings.append([(x, 215 + r * cos(a), z + r * sin(a))
                          for x, r in ((-315, 41), (315, 41), (315, 47), (-315, 47))])
    loft(rings, 'pad', True)
    g.socket('first-step', (0, 262, rear - 120))
    g.socket('run-centre', (0, 262, 0))
    g.part('frame')
    g.socket('run', (0, 262, rear))
    g.box((0, 105, 0), (814, 98, 2070), 'frame', 23)
    g.box((0, 220, 118), (704, 71, 1682), 'rubber', 9)
    for z in (front, rear):
        g.rod((-355, 215, z), (355, 215, z), 40, 'steel', 24)

    # Rounded motor cowl with a low trailing lip clear of the working surface.
    loft([[(x, y, z) for x, y in corners(w, low, high, cut)]
          for z, w, low, high, cut in [(-1060, 345, 96, 252, 34),
                                       (-1039, 398, 77, 305, 44),
                                       (-982, 431, 74, 344, 51),
                                       (-908, 433, 74, 347, 48),
                                       (-847, 416, 85, 321, 36),
                                       (-826, 386, 116, 296, 25)]], 'frame')
    g.box((0, 281, -803), (672, 29, 56), 'grey', 8)
    for i in range(-5, 6):
        g.box((i * 31, 210, -1060.5), (14, 57, 5), 'rubber', 2)

    for s, side in ((-1, 'left'), (1, 'right')):
        x = s * 391
        for z in (-883, 897):
            g.box((s * 357, 39, z), (133, 78, 183), 'rubber', 15)
            g.box((s * 357, 69, z), (145, 46, 196), 'grey', 9)
        g.box((x, 169, 112), (118, 171, 1850), 'frame', 21)
        g.box((x, 252, 91), (126, 49, 1732), 'grey', 11)
        g.box((x, 276, 91), (111, 13, 1714), 'steel', 5)
        for dx in (-33, -11, 11, 33):
            g.box((x + dx, 282, 97), (9, 5, 1668), 'pad')
        # Rear impact cap, tension adjuster and step-edge visibility band.
        g.box((x, 188, 1003), (136, 185, 120), 'frame', 25)
        g.box((x, 279, 984), (99, 7, 23), 'yellow', 3)
        g.rod((s * 453, 215, rear), (s * 464, 215, rear), 31, 'grey', 16)
        g.rod((s * 462, 215, rear), (s * 468, 215, rear), 17, 'rubber', 12)
        g.rod((s * 466, 215, rear), (s * 470, 215, rear), 9, 'steel', 6)

        # Raked box-section stanchions with dark boots and inset side spines.
        m = s * 409
        g.beam((m, 160, -823), (m, 1156, -530), 97, 139, 'yellow', 17)
        g.beam((m, 136, -830), (m, 365, -763), 125, 173, 'grey', 18)
        g.beam((s * 456, 347, -780), (s * 456, 1085, -563), 9, 43, 'frame', 4)
        g.beam((m, 1059, -559), (m, 1192, -520), 125, 172, 'frame', 20)
        for y, z in ((278, -788), (1129, -539)):
            g.rod((s * 467, y, z), (s * 478, y, z), 19, 'steel', 12)
            g.rod((s * 477, y, z), (s * 480, y, z), 8, 'frame', 6)

        # A foam sleeve sweeps around the return instead of ending in a cut pipe.
        g.rod((m, 1135, -502), (m, 1135, -346), 31, 'grey', 14)
        g.rod((m, 1135, -395), (m, 1135, -367), 36, 'steel', 14)
        path = [(1135, -372, 0, 33), (1135, -355, 0, 39), (1135, 30, 0, 39)]
        for i in range(1, 7):
            a = i * pi / 12
            path.append((1051 + 84 * cos(a), 30 + 84 * sin(a), a, 39))
        path.extend([(1015, 114, pi / 2, 37), (1004, 114, pi / 2, 28)])
        loft([[(m + r * cos(t), y + r * sin(t) * cos(a), z + r * sin(t) * sin(a))
               for t in (j * pi / 7 for j in range(14))] for y, z, a, r in path], 'pad')
        g.socket(side + '-grip', (m, 1135, -171))

    # Integrated bridge and physical emergency mushroom on the near edge.
    g.box((0, 1134, -533), (836, 120, 193), 'frame', 26)
    g.box((0, 1162, -446), (587, 72, 114), 'grey', 18)
    g.box((0, 1168, -393), (142, 70, 84), 'frame', 14)
    g.rod((0, 1196, -391), (0, 1211, -391), 46, 'yellow', 20)
    g.rod((0, 1208, -391), (0, 1235, -391), 34, 'red', 20)
    g.socket('stop', (0, 1235, -391))
    for s in (-1, 1):
        for x in (116, 179, 242):
            g.box((s * x, 1199, -436), (48, 12, 46), 'rubber', 5)
            g.box((s * x, 1205, -436), (10 if x == 179 else 22, 3, 10 if x == 179 else 5), 'white')
            if x == 242:
                g.box((s * x, 1205.5, -436), (5, 3, 22), 'white')

    # Panel local axes: up the sloped glass, then out towards the runner.
    def panel(x, u, d):
        return (x, 1350 + .96 * u + .28 * d, -628 - .28 * u + .96 * d)

    def bezel(sections, material):
        loft([[panel(x, u, d) for x, u in corners(w, low, high, cut)]
              for d, w, low, high, cut in sections], material)

    bezel([(-98, 199, -165, 134, 35), (-64, 259, -188, 181, 48),
           (27, 305, -205, 212, 48), (58, 296, -199, 212, 44)], 'frame')
    bezel([(55, 280, -170, 192, 36), (66, 274, -165, 186, 34)], 'grey')
    bezel([(64, 256, -107, 167, 21), (71, 252, -103, 163, 20)], 'rubber')
    bezel([(70, 240, -91, 151, 14), (73, 240, -91, 151, 14)], 'screen')
    g.socket('speed', panel(0, 43, 73))

    def mark(x, u, w, h, mat):
        g.beam(panel(x, u - h / 2, 73), panel(x, u + h / 2, 73), w, 3, mat)

    # Idle speed readout and a small interval profile beneath the glass rim.
    for x in (-43, 43):
        for s in (-1, 1):
            mark(x, 43 + s * 48, 46, 10, 'white')
            mark(x + s * 26, 43, 10, 84, 'white')
    mark(0, -4, 10, 10, 'white')
    for i, h in enumerate((9, 14, 22, 31, 25, 18, 12, 18, 31, 38, 25, 19, 12)):
        mark((i - 6) * 29, -65 + h / 2, 21, h, 'yellow' if i == 0 else 'blue')
    for s in (-1, 1):
        mark(161 * s, 86, 76, 7, 'blue')
        for i in range(3):
            mark((135 + i * 26) * s, 43, 17, 6, 'steel')
    g.beam(panel(0, -155, 79), panel(0, -133, 79), 401, 45, 'frame', 7)
