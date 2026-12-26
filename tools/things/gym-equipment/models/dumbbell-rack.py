def build(g):
    # Clockwise outlines, starting at the upper left. Split the surrounding
    # metal at the two left corners so neither face needs a polygonal hole.
    digits = {
        5: (7, [(-25, 40), (25, 40), (25, 25), (-9, 25), (-9, 9),
                (25, 9), (25, -40), (-25, -40), (-25, -25), (9, -25),
                (9, -6), (-25, -6)]),
        4: (11, [(-27, 40), (-11, 40), (-11, -3), (6, -3), (6, 40),
                 (22, 40), (22, -3), (30, -3), (30, -18), (22, -18),
                 (22, -40), (6, -40), (6, -18), (-27, -18)]),
        3: (3, [(-25, 40), (25, 40), (25, -40), (-25, -40),
                (-25, -25), (9, -25), (9, -7), (-17, -7), (-17, 8),
                (9, 8), (9, 25), (-25, 25)]),
    }

    def stamp(kg, point, left, right, depth, material):
        cut, outline = digits[kg]
        rim = [point(u, v, 0) for u, v in outline]
        n = len(rim)
        a = list(range(n, n + len(left)))
        b = list(range(n + len(left), n + len(left) + len(right)))
        g.mesh(rim + left + right, [a + list(range(cut, n)) + [0],
                                    [a[-1]] + b + [a[0]] + list(range(cut + 1))], material)
        floor = [point(u, v, depth) for u, v in outline]
        if depth:
            g.mesh(rim + floor, [(i, (i+1) % n, (i+1) % n + n, i+n)
                                 for i in range(n)], 'grey')
        g.mesh(floor, [tuple(reversed(range(n)))], 'yellow')

    def head(x, y, z, side, kg):
        # The same 200 mm across flats for every mass; heavier castings
        # have broader shoulders and a narrower exposed shaft.
        inner = 69 + (5 - kg) * 8
        profile = [(-42, -100), (42, -100), (100, -42), (100, 42),
                   (42, 100), (-42, 100), (-100, 42), (-100, -42)]

        def ring(d, scale):
            return [(x + side*d, y + v*scale, z - side*u*scale) for u, v in profile]

        back, edge, end = ring(inner, 1), ring(148, 1), ring(160, .86)
        strip = [(i, (i+1) % 8, (i+1) % 8 + 8, i+8) for i in range(8)]
        body = strip.copy()
        if side == 1:
            # Flush second reading on the aisle-facing flat, visible even
            # when the adjacent bell hides the engraved end.
            del body[6]
            stamp(kg, lambda u, v, d: (x + (inner+148)/2 + u*.76, y + v*.76, z+100),
                  [back[6], back[7]], [edge[7], edge[6]], 0, 'pad')
        g.mesh(back + edge, [tuple(reversed(range(8)))] + body, 'pad')
        g.mesh(edge + end, strip, 'grey')
        stamp(kg, lambda u, v, d: (x + side*(160-d), y + v, z - side*u),
              end[5:] + end[:1], end[1:5], 1, 'frame')

    def handle(x, y, z):
        # Both ends are captive inside the castings; omit the hidden caps.
        r = 16 / 2**.5
        ring = [(16, 0), (r, r), (0, 16), (-r, r), (-16, 0), (-r, -r), (0, -16), (r, -r)]
        g.mesh([(x+dx, y+h, z+d) for dx in (-87, 87) for h, d in ring],
               [(i, (i+1) % 8, (i+1) % 8 + 8, i+8) for i in range(8)], 'chrome')

    def saddle(x, y, z):
        # The rising lips follow the lower facets with 4 mm clearance.
        section = [(10, -92), (10, 92), (72, 92), (26, 46), (26, -46), (72, -92)]
        verts = [(x + dx, y + h, z + dz) for dx in (-165, 165) for h, dz in section]
        faces = [(i, i+6, (i+1) % 6 + 6, (i+1) % 6) for i in range(6)]
        g.mesh(verts, faces + [tuple(range(6)), tuple(range(11, 5, -1))], 'rubber')

    for side in (-1, 1):
        x = side * 1390
        g.box((x, 49, 0), (112, 72, 640), 'frame', 7)
        for dz in (-280, 280):
            g.box((x, 10, dz), (140, 20, 120), 'rubber')
            g.rod((x, 82, dz), (x, 96, dz), 17, 'steel', 6)
        g.beam((x, 62, 192), (x, 1170, -181), 104, 104, 'yellow', 6)
        g.beam((x, 70, -226), (x, 845, -72), 70, 72, 'frame')
        g.beam((x, 1150, -174), (x, 1183, -185), 110, 106, 'rubber', 3)

    for row in range(3):
        y, z, kg = 290 + 342*row, 115 - 115*row, 5 - row
        for dz in (-57, 57):
            g.box((0, y-18, z+dz), (2710, 60, 76), 'frame')
        g.box((0, y-31, z+95), (2660, 9, 4), 'yellow')
        for side in (-1, 1):
            x = side * 1390
            g.box((x, y-19, z), (115, 68, 214), 'grey')
            g.rod((x+side*55, y-19, z), (x+side*67, y-19, z), 17, 'steel', 6)
        for col in range(7):
            x = (col-3)*377
            key = f'{row+1}-{col+1}'
            saddle(x, y, z)
            grip = (x, y+126, z)
            g.socket('cradle-' + key, grip)
            g.part('dumbbell-' + key, grip)
            g.socket('grip-' + key, grip)
            handle(*grip)
            for side in (-1, 1):
                head(*grip, side, kg)
            g.part('frame')
