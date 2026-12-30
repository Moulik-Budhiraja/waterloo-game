"""Wound rubber section. The loose edge meets the floor along +Z."""
from math import cos, sin, tau


def build(g):
    points, faces = [], []
    turns = 8
    for i in range(turns*24+1):
        a = i*tau/24
        radius = 6.1 + i/4
        for x,r in [(-305,radius), (305,radius), (305,radius+5.9), (-305,radius+5.92)]:
            points.append((x,60-r*cos(a),r*sin(a)))
        if i:
            for j in range(4):
                u,v = i*4+j,i*4+(j+1)%4
                faces.append((u-4,v-4,v,u))
    faces += [(0,3,2,1),tuple(range(len(points)-4,len(points)))]
    g.mesh(points,[tuple(reversed(face)) for face in faces],'blue')
    for side,sign in [('left',-1),('right',1)]:
        g.socket(side+'-grip',(285*sign,60,0))
