"""CIF half rack. Dimensions, including part pivots, are in game mm."""
from math import cos, sin, pi


def _post(g, x):
    # Punch the full depth of the tube. Share each cell's horizontal edges
    # with its neighbours; only the two ends of the entire post are closed.
    yellow, bore = [], []
    for y in range(1100, 1601, 25):
        low = 180 if y == 1100 else y - 12.5
        high = 2360 if y == 1600 else y + 12.5
        border = [(42, y), (42, high), (0, high), (-42, high),
                  (-42, y), (-42, low), (0, low), (42, low)]
        hole = [(9*cos(i*pi/4), y + 9*sin(i*pi/4)) for i in range(8)]
        for z in (12, -72):
            for i in range(8):
                j = (i+1) % 8
                ring = [border[i], border[j], hole[j], hole[i]]
                yellow.append([(x+u, v, z) for u, v in (ring if z == 12 else ring[::-1])])
        for i, (a, b) in enumerate(hole):
            c, d = hole[(i+1) % 8]
            bore.append([(x+a,b,12), (x+c,d,12), (x+c,d,-72), (x+a,b,-72)])
    outline = [(42,180), (42,2360), (-42,2360), (-42,180)]
    for i, (a, b) in enumerate(outline):
        c, d = outline[(i+1) % 4]
        yellow.append([(x+a,b,-72), (x+c,d,-72), (x+c,d,12), (x+a,b,12)])
    for faces, material in ((yellow, 'yellow'), (bore, 'frame')):
        _quads(g, faces, material)


def _quads(g, faces, material):
    vertices = list(dict.fromkeys(p for face in faces for p in face))
    index = {p: i for i, p in enumerate(vertices)}
    g.mesh(vertices, [tuple(index[p] for p in face) for face in faces], material)


def _plate(g, side, y, z):
    # Turned bumper with a raised outer lip, recessed field and steel hub.
    # Run from the inboard face over the tread to the outboard face.
    surfaces = {'pad': [], 'rubber': [], 'grey': [], 'steel': []}

    def point(x, r, i):
        angle = (i % 24) * pi/12
        return (side*x, y + r*cos(angle), z + side*r*sin(angle))

    profile = [(760, 24), (760, 216), (769, 225), (811, 225), (820, 216),
               (820, 184), (813, 172), (813, 82), (820, 65), (820, 24)]
    materials = ['pad', 'rubber', 'rubber', 'rubber', 'pad', 'rubber', 'pad', 'grey', 'steel']
    for (a, r), (b, t), mat in zip(profile, profile[1:], materials):
        for i in range(-12, 12):
            if r == 172 and i in (-1, 0):
                continue  # reserved for the recessed mass mark
            surfaces[mat].append([point(a,r,i), point(a,r,i+1), point(b,t,i+1), point(b,t,i)])

    # Cut a 1 mm deep '10' into the two top facets. Interpolate along the
    # chords so the field meets the turned rim without extending through it.
    def mark(u, v, depth):
        r = (172, 154, 143, 113, 102, 82)[v]
        i = (-1, -.76, -.52, -.28, 0, .48, .76, 1)[u]
        p = point(813-depth, r, 0)
        q = point(813-depth, r, 1 if i >= 0 else -1)
        return tuple(a + abs(i)*(b-a) for a,b in zip(p,q))

    digits = ['.......', '.###.#.', '.#.#.#.', '.###.#.', '.......']
    for v, row in enumerate(digits):
        for u, char in enumerate(row):
            cut = char == '#'
            corners = [(u,v), (u+1,v), (u+1,v+1), (u,v+1)]
            surfaces['steel' if cut else 'pad'].append([mark(*p, cut) for p in corners])
            if cut:
                for k, (du,dv) in enumerate(((0,-1),(1,0),(0,1),(-1,0))):
                    if digits[v+dv][u+du] == '.':
                        a, b = corners[k], corners[(k+1)%4]
                        surfaces['grey'].append([mark(*a,0), mark(*b,0), mark(*b,1), mark(*a,1)])
    for material, faces in surfaces.items():
        _quads(g, faces, material)


def build(g):
    # Flush lifting deck, fine expansion lines between maple staves and
    # replaceable rubber drop strips. The perimeter reveals the dark plinth.
    g.box((0, 40, 0), (2564, 80, 2416), 'frame', 8)
    for i in range(-5, 6):
        g.box((130*i, 91, 0), (129, 24, 2300), 'maple')
    g.socket('entry', (0, 80, 1200))
    g.socket('platform', (0, 103, 100))
    for s, name in ((-1, 'left'), (1, 'right')):
        x = s*650
        g.box((s*1000, 91, 0), (532, 24, 2300), 'rubber', 5)
        g.box((s*724, 90, 0), (12, 22, 2296), 'steel')
        # Continuous skid; rear bracing stays behind the lifting line.
        g.box((x, 142, -158), (110, 80, 1710), 'frame', 6)
        g.box((x, 1270, -875), (84, 2180, 84), 'yellow', 4)
        _post(g, x)
        for height in range(1100, 1601, 100):
            g.box((x+s*29, height, 12), (18, 4, 2), 'frame')
        g.beam((x, 165, -425), (x, 574, -862), 64, 64, 'grey')
        g.box((x, 2347, -450), (104, 126, 1020), 'frame', 6)
        for z in (-875, -30):
            g.box((x, 2288, z), (98, 152, 96), 'frame')
            g.box((x, 229, z), (102, 110, 108), 'grey')
            for y in (212, 261, 2242, 2300):
                g.rod((x+s*44,y,z), (x+s*61,y,z), 14, 'steel', 6)
        # Cantilever spotter arms. The replaceable top is the Y=750 stop.
        g.box((x, 656, -30), (100, 180, 102), 'frame', 5)
        g.box((x, 699, 334), (84, 78, 644), 'grey', 5)
        g.box((x, 743, 336), (78, 14, 612), 'rubber')
        g.box((x, 727, 657), (88, 108, 26), 'frame', 4)
        g.beam((x, 582, 6), (x, 675, 274), 54, 42, 'frame')
        g.rod((x+s*45,621,-30), (x+s*64,621,-30), 19, 'steel', 8)
        g.socket(name+'-catch', (x, 750, 300))
    g.box((0, 2338, -875), (1210, 114, 80), 'frame', 4)
    g.rod((-610, 2340, -30), (610, 2340, -30), 20, 'grey', 12)

    y, z = 1400, 100
    for s, name in ((-1, 'left'), (1, 'right')):
        x = s*650
        g.part(name+'-hook', (x, y, -30))
        g.box((x, y-20, -30), (98, 122, 104), 'frame', 5)
        g.rod((x,y,-88), (x,y,33), 8, 'steel', 8)
        g.box((x, y-36, 79), (82, 32, 130), 'frame', 4)
        g.box((x, y-18, 78), (76, 8, 100), 'pad')
        g.box((x, y-18, 139), (84, 60, 20), 'grey', 4)
        g.socket(name+'-seat', (x, y-14, z))

    g.part('bar', (0, y, z))
    g.rod((-740,y,z), (740,y,z), 14, 'steel', 12)
    for s, name in ((-1, 'left'), (1, 'right')):
        def axle(start, end, radius, material, sides=12):
            g.rod((s*start,y,z), (s*end,y,z), radius, material, sides)

        g.socket(name+'-grip', (s*390, y, z))
        for dx in (300, 477):
            axle(dx, dx+8, 14.4, 'grey')
        axle(730, 1100, 25, 'chrome', 16)
        axle(729, 761, 45, 'steel')
        _plate(g, s, y, z)
        axle(819, 864, 49, 'yellow')
        axle(862, 875, 42, 'frame')
        axle(1095, 1099, 26, 'grey')
        g.box((s*841, y+47, z+7), (32, 22, 48), 'frame', 4)
    g.part('frame')
