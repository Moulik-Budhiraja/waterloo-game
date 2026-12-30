from math import sin, cos, tau


def build(g):
    # Flattened casting, turned shoulder and cast-in handle.
    rings = [(0, 68), (6, 75), (35, 98), (76, 110), (111, 105),
             (140, 91), (161, 67), (183, 34), (188, 26)]
    n = 32
    points = [(r*cos(tau*i/n), y, r*sin(tau*i/n)) for y, r in rings for i in range(n)]
    faces = [(j+i, j+i+n, j+(i+1)%n+n, j+(i+1)%n)
             for j in range(0, len(points)-n, n) for i in range(n)]
    faces += [tuple(range(n)), tuple(reversed(range(len(points)-n,len(points))))]
    g.mesh(points, faces, 'frame', len(faces)-2)
    for s in (-1,1):
        # Sweep each elbow continuously so no angled caps show through.
        rail = [(60,131),(94,184),(94,252)]
        rail += [(62 + 32*cos(tau*i/32),252 + 32*sin(tau*i/32)) for i in range(1,9)]
        path, quads = [], []
        for i,(x,y) in enumerate(rail):
            before, after = rail[max(0,i-1)], rail[min(len(rail)-1,i+1)]
            dx,dy = after[0]-before[0],after[1]-before[1]
            length = (dx*dx+dy*dy)**.5
            for j in range(12):
                a=tau*j/12
                path.append((s*(x + 16*dy*cos(a)/length), y - 16*dx*cos(a)/length, 16*sin(a)))
                if i:
                    u,v = 12*i+j,12*i+(j+1)%12
                    face = (u-12,u,v,v-12)
                    quads.append(face if s>0 else face[::-1])
        g.mesh(path,quads,'grey',len(quads))
        g.socket(('left' if s<0 else 'right')+'-grip',(s*39,284,0))
        g.rod((s*55,284,0),(s*62,284,0),16,'yellow',16)
    g.rod((-55,284,0),(55,284,0),16,'grey',12)
    g.rod((0,78,105),(0,78,110),30,'grey',24)
    for y in (67,89):
        g.rod((0,y,110),(0,y,110.8),13,'yellow',16)
        g.rod((0,y,110.8),(0,y,111),7,'grey',16)
