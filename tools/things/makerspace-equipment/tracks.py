# The head pivot is its working tip. The wall deck pivots about the rear edge.
if wall:
    block(0,0,0,.016,.26,.017,nickel)
    block(0,-.09,0,.033,.154,.029,red)
    disc(0,.125,0,.032,.027,nickel)
    disc(0,.125,.019,.014,.021,iron)
elif solder:
    tube(0,.027,0,.004,.054,nickel)
    tube(0,.106,0,.015,.104,iron)
    tube(0,.065,0,.019,.012,orange)
else:
    tube(0,.044,0,.002,.088,nickel)
    tube(0,.102,0,.009,.046,iron)
finish('head')
if wall:
    block(0,.875,.075,1.27,.05,.55,wood)
    if not level:
        for x in [-.46,.46]:
            rings([[(t,y,z) for y,z in [(.85,-.19),(.85,.25),(.64,-.19)]] for t in [x-.013,x+.013]],nickel)
elif solder:block(0,.914,.155,.19,.004,.098,iron)
else:block(-.18,.972,0,.03,.002,.037,iron)
finish('bed')
if wall:
    block(0,.93,.151,.15,.06,.12,nickel)
    if not level:
        for x in [-.046,.046]:tube(x,.97,.151,.019,.02,iron)
elif solder:
    block(0,.92,.155,.07,.008,.05,'246546')
    if not level:
        for i in range(4):tube(-.018+.012*i,.925,.155,.005,.002,'fec269')
else:block(-.18,.977,0,.041,.008,.129,leather)
finish('stock')
if wall:
    block(0,.05,-.038,.15,.1,.044,iron)
    for x in [-.034,.034]:
        disc(x,.05,0,.031,.036,'cf983f')
        if not level:
            for i in range(12):
                a=(i+(.5 if x>0 else 0))*pi/6
                block(x+.032*cos(a),.05+.032*sin(a),0,.009,.009,.034,'cf983f')
            disc(x,.05,.02,.013,.022,nickel)
    block(0,.012,.034,.15,.024,.012,nickel)
elif solder:
    block(0,.009,0,.07,.018,.05,iron)
    block(0,.024,0,.064,.012,.044,'f22118')
    if not level:
        for i in range(5):block(-.024+.012*i,.03,0,.005,.001,.037,'ff7a42')
else:
    n=[24,10,4][level]
    for i in range(n):
        a,b=[j*2*pi/n for j in (i,i+1)]
        rings([[(r*cos(t),y,r*sin(t)) for t,r in [(a,.021),(b,.021),(b,.025),(a,.025)]] for y in [0,.03]],leather)
    if not level:
        block(0,.015,.025,.012,.03,.003,leather)
        for j in range(4):block(0,.004+j*.007,.027,.002,.004,.001,cream)
