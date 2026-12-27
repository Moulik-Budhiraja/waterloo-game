"""Twin high returns, independent 2:1 falls and a common selector carriage."""
from math import cos, sin, pi


def build(g):
    box, rod, beam = g.box, g.rod, g.beam
    # An octagonal blank, with optional successive inset rings for the upholstery.
    # Outline is CCW in XY; rotating the blank puts its finished face upward.
    def blank(z, rings, material, horizontal=False):
        points, faces = [], [tuple(reversed(range(8)))]
        for depth, outline in rings:
            n = len(points)
            for x, y in outline:
                points.append((x, depth, z - y) if horizontal else (x, y, z + depth))
            if n:
                for i in range(8):
                    a, b = n + i, n + (i + 1) % 8
                    faces.append((a - 8, b - 8, b, a))
        faces.append(tuple(range(n, n + 8)))
        g.mesh(points, faces, material)

    def corners(w, d, cut):
        return [(-w+cut,-d), (w-cut,-d), (w,-d+cut), (w,d-cut),
                (w-cut,d), (-w+cut,d), (-w,d-cut), (-w,-d+cut)]

    # T chassis. The central spline leaves the floor beside the seat clear.
    box((0, 65, -462), (800, 90, 205), 'frame', 12)
    box((0, 64, 35), (118, 84, 955), 'frame', 10)
    box((0, 60, 548), (624, 80, 112), 'frame', 10)
    for s in (-1, 1):
        box((s*348, 14, -504), (124, 28, 272), 'rubber', 6)
        box((s*258, 13, 553), (128, 26, 174), 'rubber', 6)
        rod((s*350, 25, -599), (s*350, 38, -599), 16, 'steel', 6)
        rod((s*258, 24, 619), (s*258, 35, 619), 12, 'steel', 6)
        x = s*359
        box((x, 1110, -462), (84, 2000, 120), 'yellow', 11)
        box((x, 219, -462), (96, 238, 134), 'grey', 8)
        box((x, 1150, -522), (32, 1560, 5), 'frame')
        beam((x, 670, -416), (x, 1186, 32), 62, 84, 'frame', 8)
        beam((x, 1186, 32), (x, 1990, -100), 62, 84, 'yellow', 8)
        beam((x, 1990, -488), (x, 1990, -79), 76, 108, 'frame', 8)
        box((x, 1186, 32), (78, 121, 104), 'grey', 10)
        for y in (413, 526, 639, 752, 865, 978, 1091):
            rod((s*399, y, -462), (s*403, y, -462), 12, 'rubber', 6)
        rod((s*150, 103, -462), (s*150, 2090, -462), 16, 'chrome', 10)
        rod((s*150, 107, -462), (s*150, 140, -462), 42, 'rubber', 10)
    box((0, 2105, -462), (810, 90, 166), 'frame', 13)
    box((0, 2106, -379), (576, 22, 6), 'yellow')

    # A swept saddle post and steel adjustment sleeve under the cushion.
    beam((0, 90, 60), (0, 388, 324), 98, 112, 'grey', 9)
    box((0, 372, 326), (116, 116, 124), 'frame', 8)
    box((0, 428, 326), (84, 66, 84), 'steel')
    rod((55, 366, 326), (99, 366, 326), 17, 'yellow', 10)
    box((0, 463, 350), (384, 32, 364), 'frame', 10)
    blank(350, [(475, corners(211, 191, 37)), (487, corners(220, 200, 41)),
                (521, corners(220, 200, 41)), (538, corners(203, 183, 35))], 'pad', True)
    g.socket('seat', (0, 538, 350))
    g.socket('entry', (0, 510, 550))
    beam((0, 95, 44), (0, 1210, 44), 94, 86, 'frame', 8)
    beam((0, 98, -268), (0, 537, 41), 77, 71, 'grey', 6)
    box((0, 904, 91), (220, 684, 30), 'frame', 9)

    def back(i):
        return [(-109, 555+i), (109, 555+i), (145-i, 591+i), (186-i, 1133),
                (129-i, 1272-i), (-129+i, 1272-i), (-186+i, 1133), (-145+i, 591+i)]
    blank(100, [(0, back(8)), (13, back(0)), (53, back(0)), (71, back(18))], 'pad')
    g.socket('back', (0, 905, 171))

    # Rear-access selector. Numbering follows the load order, top down.
    outline = corners(226, 95, 23)
    for index in range(1, 18):
        y = 167 + (17-index)*61
        g.part(f'plate-{index:02}', (0, y, -462))
        blank(-462, [(y-27, outline), (y+27, outline)], 'grey', True)
        box((0, y+28, -462), (375, 12, 142), 'frame')
        rod((0, y, -555), (0, y, -559), 12, 'rubber', 6)
        box((157, y, -557), (42 if index % 5 == 0 else 20, 7, 4), 'steel')
        g.socket(f'pin-hole-{index:02}', (0, y, -559))
    y = 1021
    g.part('selector-pin', (0, y, -557))
    rod((0, y, -457), (0, y, -592), 9, 'steel', 8)
    rod((0, y, -579), (0, y, -619), 24, 'yellow', 12)
    g.socket('pin', (0, y, -619))
    # Raised 15 kg legend on the selector flag, read from the -Z aisle.
    box((-96, y, -582), (164, 49, 9), 'yellow', 3)
    strokes = [((0, 12), (6, 17)), ((6, 17), (6, -15)), ((0, -15), (12, -15)),
               ((39, 16), (21, 16)), ((21, 16), (21, 1)), ((21, 1), (39, 1)),
               ((39, 1), (39, -15)), ((39, -15), (21, -15)),
               ((57, 17), (57, -15)), ((57, -5), (71, 6)), ((60, -3), (72, -15)),
               ((96, 6), (96, -19)), ((96, -19), (81, -19)), ((96, 5), (80, 5)),
               ((80, 5), (80, -10)), ((80, -10), (96, -10))]
    for (a, b), (c, d) in strokes:
        beam((-43-a, y+b, -587), (-43-c, y+d, -587), 4, 4, 'frame')

    g.part('equalizer', (0, 1310, -462))
    box((0, 1310, -462), (509, 67, 78), 'yellow', 9)
    rod((0, 1147, -462), (0, 1300, -462), 26, 'steel', 10)
    box((0, 1190, -462), (365, 42, 134), 'frame', 7)
    for s in (-1, 1):
        rod((s*150, 1168, -462), (s*150, 1229, -462), 32, 'grey', 8)
    g.socket('stack', (0, 1177, -462))

    # Cable centreline follows the pitch circle, not a chord through the wheel.
    def wrap(x, y, z, start, stop):
        verts, faces = [], []
        steps = round(abs(stop-start)*8/pi)
        for i in range(steps+1):
            t = start + (stop-start)*i/steps
            for j in range(6):
                a = j*pi/3
                r = 66 + 6*sin(a)
                verts.append((x+6*cos(a), y+r*sin(t), z+r*cos(t)))
                if i:
                    k, m = 6*i+j, 6*i+(j+1)%6
                    quad = (k-6, k, m, m-6)
                    faces.append(quad if stop > start else quad[::-1])
        g.mesh(verts, faces, 'rubber')

    for s, side in ((-1, 'left'), (1, 'right')):
        x = s*285
        g.part('frame')
        rod((x, 2031, -528), (x, 2080, -528), 17, 'steel', 8)
        rod((x, 2056, -330), (x, 2056, -100), 6, 'rubber', 6)
        rod((x, 1990, -34), (x, 1186, -34), 6, 'rubber', 6)
        for name, h, z, a, b in (('lift', 1310, -462, pi, 2*pi),
                                  ('return', 1990, -330, pi, pi/2),
                                  ('nose', 1990, -100, pi/2, 0),
                                  ('guide', 1186, 32, pi, 1.5*pi)):
            moving = name == 'lift'
            if moving:
                g.part('equalizer', (0, 1310, -462))
            else:
                g.part('frame')
            wrap(x, h, z, a, b)
            end = x-36*s if moving else 403*s
            rod((x+27*s if moving else x-27*s, h, z), (end, h, z), 17, 'steel', 8)
            g.part(f'{side}-{name}-pulley', (x, h, z))
            rod((x-16, h, z), (x+16, h, z), 62, 'grey', 16)
            rod((x-20, h, z), (x+20, h, z), 41, 'frame', 10)
        for label, z, top in (('anchor', -528, 2035), ('rise', -396, 1990)):
            g.part(f'{side}-{label}-cable', (x, top, z))
            rod((x, top, z), (x, 1310, z), 6, 'rubber', 6)
        g.part(f'{side}-press-cable', (x, 1120, 32))
        rod((x, 1120, 32), (x, 1120, 139), 6, 'rubber', 6)
        g.socket(f'{side}-outlet', (x, 1120, 32))
        g.part(f'{side}-grip', (x, 1120, 256))
        g.socket(f'{side}-grip', (x, 1120, 256))
        g.socket(f'{side}-clevis', (x, 1120, 139))
        rod((x, 1120, 114), (x, 1120, 140), 21, 'rubber', 10)
        rod((x, 1120, 136), (x, 1120, 163), 13, 'yellow', 8)
        for sign in (-1, 1):
            h = 1120+sign*81
            rod((x, 1120, 154), (x, h, 220), 10, 'steel', 8)
            rod((x, h, 214), (x, h, 265), 11, 'steel', 8)
            rod((x, h-sign*16, 256), (x, h+sign*6, 256), 19, 'yellow', 10)
        rod((x, 1053, 256), (x, 1187, 256), 16, 'rubber', 12)
    g.part('frame')
