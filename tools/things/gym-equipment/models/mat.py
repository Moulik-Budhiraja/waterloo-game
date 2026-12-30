def build(g):
    g.box((0, 3, 0), (610, 6, 1800), 'blue', 2)
    for s in (-1,1):
        g.socket(('left' if s<0 else 'right')+'-grip',(s*285,3,840))
        g.socket(('left' if s<0 else 'right')+'-foot',(s*150,6,0))
        g.box((0,5.9,s*843),(570,.3,8),'grey')
        for i in range(4):
            g.box((s*257,5.9,760-i*18),(35,.3,5),'yellow')
    g.socket('entry',(0,6,885))
