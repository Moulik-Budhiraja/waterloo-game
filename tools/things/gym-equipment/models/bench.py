"""CIF flat press bench. Game coordinates in mm, head at negative Z."""

from math import cos, pi, sin


def _pad(g, z, width, length):
    # Cut the corners on the backing board, then roll the vinyl up and over
    # the welt. Keep the whole central contact patch planar.
    def loop(y, inset):
        ring = []
        for i, (sx, sz) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
            for j in range(5):
                a = (4 * i + j) * pi / 8
                ring.append((sx * (width / 2 - 43) + (43 - inset) * cos(a), y,
                             z + sz * (length / 2 - 43) + (43 - inset) * sin(a)))
        return ring

    layers = [(368, 23), (375, 13), (386, 5), (409, 2), (466, 2),
              (481, 8), (489, 17), (492, 29)]
    for profile, material in ((layers, 'pad'),
                              ([(457, 4), (459, 0), (462, 0), (464, 4)], 'grey')):
        verts = [p for y, inset in profile for p in loop(y, inset)]
        n = 20
        faces = [tuple(range(n)), tuple(reversed(range(len(verts) - n, len(verts))))]
        for i in range(len(verts) - n):
            j = i + 1 if i % n != n - 1 else i + 1 - n
            faces.append((i, i + n, j + n, j))
        g.mesh(verts, faces, material)
    g.box((0, 365, z), (width - 69, 15, length - 70), 'frame', 6)


def _stamp(g, x, z, direction):
    # Octagonal end insert. Cut an open-top 4 one mm into the face, with
    # the same reading direction from either end of the free weight.
    def point(u, v, depth):
        return (x + direction * u, 365 + v, z + direction * depth)

    vertices, faces = [], []

    def quad(a, b, c, d):
        start = len(vertices)
        vertices.extend((a, b, c, d))
        faces.append(tuple(range(start, start + 4)))

    rim = [(58, 36), (36, 58), (-36, 58), (-58, 36),
           (-58, -36), (-36, -58), (36, -58), (58, -36)]
    for i, b in enumerate(rim):
        a = rim[i - 1]
        quad(point(*a, 153), point(*b, 153), point(*b, 160), point(*a, 160))
    for y, top, left, right in [(-36, -16, -58, 5), (-36, -16, 19, 58),
                                (-16, -3, -58, -27), (-16, -3, 29, 58),
                                (-3, 36, -58, -27), (-3, 36, -13, 5),
                                (-3, 36, 19, 58)]:
        quad(point(left, y, 160), point(right, y, 160),
             point(right, top, 160), point(left, top, 160))
    for v, w, r, s in [(-58, -36, 36, 58), (36, 58, 58, 36)]:
        quad(point(-r, v, 160), point(r, v, 160), point(s, w, 160), point(-s, w, 160))
    digit = [(-27, 36), (-27, -16), (5, -16), (5, -36), (19, -36),
             (19, -16), (29, -16), (29, -3), (19, -3), (19, 36), (5, 36),
             (5, -3), (-13, -3), (-13, 36)]
    for i, b in enumerate(digit):
        a = digit[i - 1]
        quad(point(*a, 160), point(*b, 160), point(*b, 159), point(*a, 159))
    g.mesh(vertices, faces, 'grey')
    g.mesh([point(u, v, 159) for u, v in digit],
           [(0, 1, 12, 13), (1, 6, 7, 12), (2, 3, 4, 5), (11, 8, 9, 10)], 'yellow')


def _weight(g, side, x, z):
    center = (x, 365, z)
    g.part('dumbbell-' + side, center)
    g.socket(side + '-grip', center)
    g.rod((x, 365, z - 91), (x, 365, z + 91), 16, 'steel', 12)
    for d in (-1, 1):
        for start, end, r, mat in [(48, 54, 16.6, 'chrome'), (65, 79, 23, 'grey'),
                                   (73, 87, 32, 'chrome')]:
            g.rod((x, 365, z + d * start), (x, 365, z + d * end), r, mat, 12)
        # Flat lands on the twelve-sided heads seat against the saddle liners.
        rings = [(77, 85), (90, 100), (140, 100), (154, 86)]
        verts = []
        for depth, radius in rings:
            for i in range(12):
                angle = (2 * i + 1) * pi / 12
                r = radius / cos(pi / 12)
                verts.append((x + d * r * cos(angle), 365 + r * sin(angle), z + d * depth))
        faces = [tuple(reversed(range(12))), tuple(range(36, 48))]
        for i in range(36):
            j = i + 1 if i % 12 != 11 else i - 11
            faces.append((i, j, j + 12, i + 12))
        g.mesh(verts, faces, 'rubber')
        g.rod((x, 365, z + d * 149), (x, 365, z + d * 156), 79, 'yellow', 12)
        _stamp(g, x, z, d)
    g.part('frame')


def build(g):
    _pad(g, -239, 345, 1062)
    _pad(g, 510, 374, 373)
    for name, z in [('head', -597), ('upper-back', -352), ('pelvis', 202), ('seat', 510)]:
        g.socket(name, (0, 492, z))

    # Splayed trestles, boxed spine and an inset pair of carrying handles.
    g.box((0, 314, 0), (94, 101, 1320), 'frame', 7)
    for end in (-1, 1):
        z = end * 565
        g.box((0, 62, z), (548, 65, 88), 'grey', 7)
        g.beam((0, 78, z), (0, 310, end * 458), 85, 85, 'frame', 6)
        g.box((0, 339, end * 596), (238, 44, 69), 'frame', 5)
        for s in (-1, 1):
            g.box((s * 262, 53, z), (88, 106, 116), 'rubber', 9)
            g.box((s * 214, 62, z), (14, 71, 94), 'yellow', 3)
            g.rod((s * 134, 91, z), (s * 134, 100, z), 12, 'steel', 6)

    shoulder = -352
    for s, side in ((-1, 'left'), (1, 'right')):
        for z in (17, 193):
            g.rod((s * 31, 287, z), (s * 145, 246, z), 13, 'grey')
        g.rod((s * 145, 246, 9), (s * 145, 246, 201), 17, 'rubber', 12)
        g.socket('carry-' + side, (s * 145, 246, 105))

        # Indexed hinge cheeks, axle washers and a pull pin below the seat gap.
        g.box((s * 50, 321, 305), (18, 94, 182), 'grey', 6)
        for z, radius, mat, stop in [(261, 14, 'steel', 68), (306, 30, 'yellow', 67),
                                     (306, 19, 'steel', 76), (306, 11, 'frame', 82),
                                     (355, 14, 'steel', 68)]:
            g.rod((s * 55, 322, z), (s * stop, 322, z), radius, mat, 12 if radius > 14 else 6)
        for z in range(-155, 206, 45):
            g.rod((s * 45, 326, z), (s * 48, 326, z), 8, 'rubber', 8)

        # Each bell rests on two separate U shoes, leaving the grip well open.
        x = s * 290
        g.socket('saddle-' + side, (x, 365, shoulder))
        for z in (shoulder - 115, shoulder + 115):
            g.beam((s * 29, 305, z), (s * 243, 231, z), 46, 42, 'frame', 4)
            g.box((x, 241, z), (209, 34, 62), 'grey', 5)
            g.box((x, 259, z), (99, 12, 44), 'rubber', 3)
            for k in (-1, 1):
                g.beam((x + k * 65, 243, z), (x + k * 100, 303, z), 20, 52, 'yellow', 3)
        _weight(g, side, x, shoulder)

    g.rod((28, 303, 371), (104, 303, 371), 8, 'chrome')
    g.rod((94, 303, 371), (125, 303, 371), 20, 'yellow', 12)
    g.socket('adjustment-pin', (125, 303, 371))
