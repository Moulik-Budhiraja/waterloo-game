from math import cos, sin, tau


def build(g):
    def disc(y,h,r,paint):
        g.rod((0,y,0),(0,y+h,0),r,paint,40)
    disc(0,25,350,'rubber')
    disc(25,110,334,'frame')
    disc(135,10,311,'grey')
    disc(145,47,180,'frame')
    disc(192,12,124,'yellow')
    for i in range(8):
        x,z = 260*cos(i*tau/8),260*sin(i*tau/8)
        g.rod((x,145,z),(x,151,z),11,'steel',6)
    g.part('post',(0,204,0))
    disc(204,501,46,'chrome')
    for i in range(11):
        disc(204+22*i,17,77,'rubber')
    disc(627,78,72,'frame')
    g.part('sleeve',(0,1230,0))
    disc(705,28,172,'rubber')
    disc(733,994,180,'pad')
    disc(1727,28,172,'rubber')
    for y in (766,1660):
        disc(y,22,181,'yellow')
        disc(y+27,5,181,'grey')
    g.socket('strike',(0,1430,180))
