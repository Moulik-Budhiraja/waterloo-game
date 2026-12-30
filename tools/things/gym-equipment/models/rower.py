"""CIF air rower. All pivots and contact points are in game millimetres."""

from math import cos, sin, tau


def build(g):
    # Cross feet, rear trestle and welded front keel.
    for z, half in ((-921, 305), (1166, 246)):
        g.box((0, 36, z), (2 * half - 40, 48, 78), 'frame', 7)
        for s in (-1, 1):
            g.box((s * (half - 34), 33, z), (68, 66, 108), 'rubber', 8)
            g.box((s * (half - 73), 36, z), (12, 51, 81), 'yellow')
    g.beam((0, 44, 1160), (0, 203, 1058), 95, 62, 'frame', 6)
    g.beam((0, 46, -921), (0, 201, -810), 108, 85, 'frame', 7)
    g.box((0, 199, -544), (88, 80, 680), 'frame', 8)
    g.box((0, 216, -251), (99, 84, 114), 'grey', 6)
    g.box((0, 216, 445), (90, 72, 1370), 'frame', 5)
    g.box((0, 254, 445), (76, 8, 1370), 'steel', 2)
    g.box((0, 221, 1111), (102, 91, 40), 'rubber', 6)
    for s in (-1, 1):
        g.box((s * 45, 228, 450), (3, 9, 1270), 'grey')
        g.box((s * 51, 221, 1111), (3, 42, 12), 'yellow')

    # Turned shroud with a rolled lip. The intake ribs are open, not painted
    # on the side of a solid cylinder; a second, swept rotor sits inside.
    hub = (0, 540, -975)

    def polar(x, r, a):
        return (x, hub[1] + r * cos(a), hub[2] + r * sin(a))

    def turn(profile, material):
        # CCW section in the (axial, radial) plane.
        n = len(profile)
        verts = [polar(x, r, i * tau / 32) for i in range(32) for x, r in profile]
        faces = []
        for i in range(32):
            a, b = n * i, n * ((i + 1) % 32)
            for j in range(n):
                k = (j + 1) % n
                faces.append((a + j, a + k, b + k, b + j))
        g.mesh(verts, faces, material)

    def vane(x0, x1, r0, r1, a, sweep, width, material):
        points = [polar(x, r, angle + side * width / (2 * r))
                  for x in (x0, x1)
                  for r, angle, side in ((r0, a, -1), (r1, a + sweep, -1),
                                         (r1, a + sweep, 1), (r0, a, 1))]
        faces = [(3, 2, 1, 0), (4, 5, 6, 7)]
        for i in range(4):
            j = (i + 1) % 4
            faces.append((i, j, j + 4, i + 4))
        g.mesh(points, faces, material)

    # Alternating slats and real exhaust openings around the circumference.
    turn([(64, 211), (106, 211), (106, 230), (91, 245), (64, 245)], 'frame')
    turn([(-106, 211), (-64, 211), (-64, 245), (-91, 245), (-106, 230)], 'frame')
    for i in range(32):
        vane(-67, 67, 225, 245, tau * i / 32, .025, 26, 'frame')
    for s in (-1, 1):
        x = s * 106
        turn([(x - 3, 215), (x + 3, 215), (x + 3, 226), (x - 3, 226)], 'yellow')
        for i in range(20):
            vane(s * 95 - 7, s * 95 + 7, 69, 214, tau * i / 20, 0.20, 13, 'grey')
        g.rod((s * 84, 540, -975), (s * 111, 540, -975), 78, 'frame', 20)
        g.beam((s * 122, 540, -975), (s * 122, 201, -799), 34, 67, 'frame', 6)
        g.rod((s * 108, 540, -975), (s * 143, 540, -975), 42, 'yellow', 16)
        g.rod((s * 141, 540, -975), (s * 150, 540, -975), 21, 'steel', 8)
    g.box((0, 203, -799), (280, 69, 88), 'frame', 7)
    g.part('flywheel', hub)
    g.rod((-6, 540, -975), (6, 540, -975), 206, 'rubber', 32)
    g.rod((-91, 540, -975), (91, 540, -975), 48, 'steel', 16)
    for i in range(12):
        vane(-78, 78, 42, 201, tau * i / 12, -0.32, 14, 'steel' if i == 0 else 'pad')
    g.part('frame')

    # A folding monitor arm grows from the crown, above the chain guide.
    g.beam((0, 766, -966), (0, 926, -866), 51, 44, 'grey', 5)
    g.beam((0, 926, -866), (0, 1000, -636), 48, 38, 'frame', 5)
    g.rod((-34, 926, -866), (34, 926, -866), 31, 'frame', 12)
    g.rod((-37, 926, -866), (37, 926, -866), 12, 'steel', 8)
    g.box((0, 1004, -620), (182, 192, 48), 'frame', 12)
    g.box((0, 1023, -595), (155, 124, 9), 'grey', 4)
    g.box((0, 1023, -590), (140, 109, 4), 'screen')
    for x in (-60, -30, 0, 30, 60):
        g.box((x, 936, -595), (21, 15, 8), 'yellow' if not x else 'grey')
    g.box((0, 650, -754), (101, 68, 68), 'grey', 7)
    g.box((0, 650, -722), (61, 29, 6), 'rubber')
    # A pair of open-ended rests supports the parked bar without blocking
    # a straight pull. The middle stays clear for the chain and its ferrule.
    for s in (-1, 1):
        g.beam((s * 42, 630, -749), (s * 67, 612, -507), 17, 27, 'frame', 3)
        g.box((s * 67, 625, -498), (22, 24, 54), 'rubber', 4)
    outlet = (0, 650, -720)
    g.socket('chain-outlet', outlet)
    g.part('chain', outlet)
    g.box((0, 650, -623), (9, 8, 194), 'steel')
    for i in range(11):
        g.box((0, 650, -710 + 17 * i), (12, 11, 9), 'grey')
    g.part('handle', (0, 650, -490))
    g.box((0, 650, -502), (53, 40, 49), 'frame', 7)
    g.socket('chain-end', (0, 650, -526))
    g.rod((-256, 650, -490), (256, 650, -490), 13, 'grey', 12)
    for s, name in ((-1, 'left'), (1, 'right')):
        g.rod((s * 98, 650, -490), (s * 260, 650, -490), 19, 'rubber', 12)
        g.rod((s * 94, 650, -490), (s * 102, 650, -490), 21, 'yellow', 12)
        g.socket(name + '-grip', (s * 180, 650, -490))

    # Shoe coordinates: t towards the toes, h normal to the tread. The
    # socket plane is the actual face of the raised rubber insert (h = 0).
    g.part('frame')
    g.rod((-163, 169, -408), (163, 169, -408), 21, 'grey', 12)
    for s, name in ((-1, 'left'), (1, 'right')):
        def shoe(x, t, h):
            return (110 * s + x, 190 + .8 * t + .6 * h, -380 - .6 * t + .8 * h)

        g.beam(shoe(0, -151, -17), shoe(0, 151, -17), 129, 24, 'grey', 6)
        g.beam(shoe(0, -143, -4), shoe(0, 143, -4), 115, 8, 'rubber', 3)
        g.beam(shoe(0, -144, -14), shoe(0, -144, 43), 119, 18, 'frame', 4)
        for x in (-57, 57):
            g.beam(shoe(x, -146, 10), shoe(x, -65, 10), 10, 33, 'frame', 3)
        # Continuous band over the instep, with a small outer buckle.
        path = [(-61, -10), (-61, 38), (-41, 67), (0, 78),
                (41, 67), (61, 38), (61, -10)]
        points = [shoe(x * scale, t, h * scale) for x, h in path
                  for scale, t in ((1, 20), (1, 55), (.92, 55), (.92, 20))]
        end = len(points) - 4
        faces = [(0, 1, 2, 3), (end + 3, end + 2, end + 1, end)]
        for i in range(0, end, 4):
            for j in range(4):
                a, b = i + j, i + (j + 1) % 4
                faces.append((a, a + 4, b + 4, b))
        g.mesh(points, faces, 'pad')
        g.beam(shoe(s * 53, 15, 50), shoe(s * 53, 60, 50), 23, 16, 'yellow', 3)
        g.socket(name + '-foot', shoe(0, 0, 0))

    # Rolling bogie with two axles and a tapered, chamfered seat pan.
    g.part('carriage', (0, 360, -40))
    for z in (-104, 24):
        g.rod((-44, 280, z), (44, 280, z), 22, 'rubber', 12)
        g.rod((-62, 280, z), (62, 280, z), 10, 'steel', 8)
    for s in (-1, 1):
        g.box((s * 52, 284, -40), (13, 57, 177), 'grey', 4)
    g.box((0, 308, -40), (221, 22, 184), 'frame', 9)
    outline = [(-84, -106), (84, -106), (117, -80), (146, 46),
               (135, 88), (101, 112), (-101, 112), (-135, 88),
               (-146, 46), (-117, -80)]
    verts = [(x * scale, y, z * scale - 40) for y, scale in
             ((315, .91), (325, 1), (348, 1), (360, .91)) for x, z in outline]
    n = len(outline)
    faces = [tuple(range(n)), tuple(reversed(range(3 * n, 4 * n)))]
    for j in range(3):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            faces.append((a, a + n, b + n, b))
    g.mesh(verts, faces, 'pad')
    g.socket('seat', (0, 360, -40))
    g.part('frame')
