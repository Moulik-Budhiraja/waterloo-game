"""CIF studio cycle. All pivots and sections are in station-local mm."""

from math import cos, sin, tau


def build(g):
    sides = ((-1, 'left'), (1, 'right'))

    def loft(rings, material):
        # Sections wind counterclockwise looking back along the loft axis.
        n = len(rings[0])
        faces = [tuple(reversed(range(n)))]
        for k in range(0, (len(rings) - 1) * n, n):
            for i in range(n):
                a, b = k + i, k + (i + 1) % n
                faces.append((a, b, b + n, a + n))
        faces.append(tuple(range(len(rings) * n - n, len(rings) * n)))
        g.mesh([v for ring in rings for v in ring], faces, material)

    def disc(y, z, profile, material, count=32):
        angles = [tau * i / count for i in range(count)]
        loft([[(x, y + r * cos(t), z + r * sin(t)) for t in angles]
              for x, r in profile], material)

    # Widely spaced stabilisers with moulded boots and four flat sole patches.
    for z in (-495, 495):
        g.box((0, 53, z), (566, 62, 88), 'frame', 12)
        g.box((0, 76, z), (154, 38, 96), 'grey', 8)
        for s, _ in sides:
            g.box((s * 255, 49, z), (90, 84, 110), 'rubber', 12)
            g.box((s * 255, 10, z), (76, 20, 90), 'rubber', 4)
            g.box((s * 209, 53, z), (12, 67, 94), 'yellow', 5)
            g.rod((s * 58, 92, z), (s * 58, 100, z), 10, 'steel', 6)
    g.beam((0, 63, -490), (0, 63, 490), 78, 58, 'frame', 9)
    g.beam((0, 83, 475), (0, 329, 43), 78, 81, 'frame', 12)
    g.beam((0, 83, 49), (0, 326, 49), 72, 92, 'grey', 9)

    # Fork blades straddle the rotor; the shorter left drive cover runs
    # outside the blade, inside the crank's sweep.
    for s, _ in sides:
        x = s * 47
        g.beam((x, 80, -483), (x, 342, -319), 26, 55, 'frame', 6)
        g.beam((x, 321, -319), (x, 638, -361), 28, 61, 'yellow', 6)
        g.rod((s * 32, 340, -319), (s * 64, 340, -319), 39, 'grey', 16)
    g.rod((-73, 340, -319), (73, 340, -319), 16, 'steel', 12)
    g.rod((69, 340, -319), (79, 340, -319), 12, 'frame', 6)
    g.beam((0, 452, 85), (0, 663, -364), 79, 78, 'frame', 10)
    g.beam((0, 572, -352), (0, 822, -391), 86, 94, 'yellow', 11)
    g.beam((0, 312, 48), (0, 656, 134), 86, 92, 'yellow', 10)
    g.beam((0, 631, 128), (0, 674, 139), 97, 103, 'frame', 8)
    g.beam((0, 798, -387), (0, 838, -394), 98, 104, 'frame', 8)
    # Lock pins with contrasting scalloped pull knobs.
    for y, z in ((651, 133), (818, -390)):
        g.rod((0, y, z + 43), (0, y, z + 79), 11, 'chrome', 8)
        g.rod((0, y, z + 69), (0, y, z + 95), 26, 'grey', 10)
        g.rod((0, y, z + 93), (0, y, z + 100), 17, 'yellow', 10)

    # Resistance dial over the rotor shoulder, with a fixed brake shoe.
    g.rod((0, 566, -242), (0, 691, -242), 12, 'steel', 10)
    g.box((0, 573, -242), (52, 40, 64), 'frame', 8)
    g.rod((0, 675, -242), (0, 708, -242), 33, 'rubber', 12)
    g.rod((0, 704, -242), (0, 715, -242), 29, 'yellow', 12)
    g.box((0, 715, -258), (6, 3, 18), 'frame')

    # Opposed lifting loops on the diagonal spine.
    for s, name in sides:
        for y, z in ((572, -171), (628, -291)):
            g.rod((s * 34, y, z), (s * 110, y, z), 12, 'grey', 8)
        g.rod((s * 100, 568, -162), (s * 100, 632, -300), 16, 'rubber', 10)
        g.socket(name + '-carry-grip', (s * 100, 600, -231))

    # Tapered belt case, tangent to the two pulley housings.
    def guard(x, inset):
        return [(x, y + (r - inset) * cos(tau * i / 24),
                 z + (r - inset) * sin(tau * i / 24))
                for y, z, r, start in ((320, 50, 110, 0), (340, -319, 49, 12))
                for i in range(start, start + 13)]

    loft([guard(-88, 9), guard(-80, 0), guard(-65, 0)], 'pad')
    disc(320, 50, [(-92, 81), (-86, 89)], 'grey', 20)
    disc(320, 50, [(-94, 62), (-91, 67)], 'frame', 20)
    g.rod((-75, 320, 50), (75, 320, 50), 46, 'frame', 16)
    g.rod((73, 320, 50), (89, 320, 50), 32, 'grey', 12)
    g.rod((-90, 340, -319), (-86, 340, -319), 13, 'steel', 6)

    g.part('flywheel', (0, 340, -319))
    disc(340, -319, [(-19, 204), (-13, 213), (13, 213), (19, 204)], 'steel', 40)
    disc(340, -319, [(-21, 186), (21, 186)], 'yellow', 40)
    disc(340, -319, [(-24, 167), (-20, 176), (20, 176), (24, 167)], 'frame', 40)
    disc(340, -319, [(-29, 56), (-22, 68), (22, 68), (29, 56)], 'grey', 20)
    g.rod((-35, 340, -319), (35, 340, -319), 27, 'steel', 12)
    for i in range(6):
        # Swept relief on each face gives the eye a cadence cue.
        t = tau * i / 6
        profile = [(77, 0), (154, .21), (154, .54), (77, .44)]
        loft([[(x, 340 + r * cos(t + a), -319 + r * sin(t + a))
               for r, a in profile] for x in (-26, 26)], 'grey')

    g.part('crank', (0, 320, 50))
    g.rod((-108, 320, 50), (108, 320, 50), 20, 'steel', 12)
    for s, name in sides:
        y = 320 - 165 * s
        x = s * 107
        g.beam((x, 320, 50), (x, y, 50), 20, 32, 'steel', 5)
        for h, radius in ((320, 25), (y, 18)):
            g.rod((x - 11, h, 50), (x + 11, h, 50), radius, 'steel', 12)
            g.rod((s * 117, h, 50), (s * 121, h, 50), 10, 'frame', 6)
        g.rod((s * 115, y, 50), (s * 194, y, 50), 9, 'chrome', 8)

    for s, name in sides:
        x, y = s * 165, 320 - 165 * s
        g.part(name + '-pedal', (x, y, 50))
        g.box((x, y, 50), (86, 22, 126), 'grey', 5)
        g.box((x, y + 11, 50), (82, 6, 118), 'rubber', 2)
        for z in (6, 28, 50, 72, 94):
            g.box((x, y + 14, z), (76, 4, 7), 'pad')
        g.box((x + s * 43, y, 50), (4, 12, 62), 'yellow')
        g.socket(name + '-pedal', (x, y + 16, 50))

    g.part('saddle', (0, 656, 134))
    g.beam((0, 650, 132.5), (0, 792, 168), 56, 63, 'steel', 6)
    for y in range(693, 779, 21):
        z = 50 + (y - 320) / 4
        g.rod((-29, y, z), (29, y, z), 5, 'frame', 8)
    g.box((0, 791, 180), (70, 37, 152), 'frame', 7)
    g.box((0, 815, 203), (74, 26, 81), 'grey', 5)
    for s, _ in sides:
        x = s * 24
        g.rod((x, 843, 102), (x, 816, 204), 7, 'steel', 8)
        g.rod((x, 816, 204), (x, 846, 283), 7, 'steel', 8)
    # Narrow rolled nose, waisted flanks and a broad level sitting patch.
    sections = [(55, 15, 882), (68, 33, 891), (125, 39, 893),
                (164, 57, 897), (200, 88, 900), (243, 109, 900),
                (289, 108, 900), (322, 92, 898), (339, 65, 886)]
    contour = [(-.66, -56), (.66, -56), (.93, -44), (1, -24),
               (.91, -9), (.67, 0), (-.67, 0), (-.91, -9), (-1, -24), (-.93, -44)]
    loft([[(u * w, top + dy, z) for u, dy in contour] for z, w, top in sections], 'pad')
    loft([[(-.63*w, top-62, z), (.63*w, top-62, z), (.89*w, top-48, z),
           (-.89*w, top-48, z)] for z, w, top in sections[1:-1]], 'rubber')
    g.socket('saddle', (0, 900, 200))

    g.part('handlebar', (0, 818, -390))
    g.beam((0, 818, -390), (0, 969, -414), 58, 65, 'steel', 6)
    g.beam((0, 954, -411), (0, 1015, -223), 62, 48, 'frame', 7)
    g.rod((-197, 1015, -223), (197, 1015, -223), 16, 'frame', 12)
    g.box((0, 1015, -223), (75, 49, 60), 'grey', 8)
    for s, name in sides:
        x = s * 190
        g.rod((x, 1013, -211), (x, 1047, -409), 19, 'rubber', 12)
        g.rod((x, 1044, -395), (x, 1067, -435), 18, 'rubber', 10)
        g.rod((x, 1058, -426), (x, 1159, -465), 18, 'rubber', 12)
        g.rod((x, 1143, -459), (x, 1153, -463), 19, 'yellow', 12)
        g.socket(name + '-grip', (x, 1030, -310))
    # A compact rider-facing instrument on a short central riser.
    g.rod((0, 984, -331), (0, 1105, -389), 18, 'grey', 10)
    g.beam((0, 1060, -328), (0, 1182, -419), 174, 48, 'frame', 10)
    g.beam((0, 1102, -327), (0, 1190, -393), 148, 9, 'screen', 4)
    for x, material in ((-44, 'grey'), (0, 'yellow'), (44, 'grey')):
        g.rod((x, 1086, -320), (x, 1094, -309), 12, material, 10)
    g.part('frame')
