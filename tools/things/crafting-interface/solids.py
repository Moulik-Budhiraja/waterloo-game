"""Run blender -b --factory-startup -P tools/things/crafting-interface/solids.py.

Build the catalogue in local length, width, height axes. Export just the
anonymous solid with separate surface groups for run-time stock finishes.
"""
from pathlib import Path
import json
from math import cos, sin, tau
import subprocess

import bpy
from mathutils import Vector

root = Path(__file__).resolve().parents[3]
out = root / 'public/assets/things/crafting-interface'
rows = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', """
import {products} from './src/things/crafting-system/catalogue.ts'
console.log(JSON.stringify(products.map(p=>[p.id,p.def.size,p.routes[0].discipline])))
"""], cwd=root))
bpy.ops.wm.read_factory_settings(use_empty=True)
# 0 stock, 1 fittings, 2 trim, 3 accent, 4 light face, 5 secondary stock
parts = {}


def mesh(group, points, faces):
    vertices, polygons = parts.setdefault(group, ([], []))
    offset = len(vertices)
    vertices.extend(points)
    polygons.extend(tuple(offset+i for i in f) for f in faces)


def shell(lower, upper, g, caps=True):
    n = len(lower)
    sides = [(i, (i+1) % n, (i+1) % n+n, i+n) for i in range(n)]
    if caps:
        sides.extend([tuple(reversed(range(n))), tuple(range(n, 2*n))])
    mesh(g, lower+upper, sides)


def plate(points, z, h, g=0):
    shell([(x, y, z-h/2) for x, y in points], [(x, y, z+h/2) for x, y in points], g)


def box(x, y, z, a, b, h, g=0):
    plate([(x+i*a/2, y+j*b/2) for i, j in [(-1,-1),(1,-1),(1,1),(-1,1)]], z, h, g)


def rod(a, b, r, g=1, end=None, n=12):
    a, b = Vector(a), Vector(b)
    d = (b-a).normalized()
    u = d.orthogonal().normalized()
    v = d.cross(u)
    ring = [u*cos(tau*i/n)+v*sin(tau*i/n) for i in range(n)]
    shell([a+t*r for t in ring], [b+t*(r if end is None else end) for t in ring], g)


def disc(x, y, z, r, h, g=0, end=None, n=24):
    rod((x,y,z-h/2), (x,y,z+h/2), r, g, end, n)


def hoop(x, y, z, r, w, h, g=0, n=32, arc=1):
    # Closed rectangular section, including both ends of an open hook.
    pts, faces = [], []
    for i in range(n+1):
        t = tau*arc*i/n
        for radius, height in [(r-w,-h/2),(r,-h/2),(r,h/2),(r-w,h/2)]:
            pts.append((x+radius*cos(t),y+radius*sin(t),z+height))
        if i:
            for j in range(4):
                a, b = 4*i+j, 4*i+(j+1)%4
                faces.append((a-4,b-4,b,a))
    if arc < 1:
        faces.extend([(0,1,2,3), tuple(reversed(range(4*n,4*n+4)))])
    mesh(g, pts, faces)


def frame(x, y, z, a, b, w, h, g=0):
    for s in [-1,1]:
        box(x,y+s*(b-w)/2,z,a,w,h,g)
        box(x+s*(a-w)/2,y,z,w,b-2*w,h,g)


def ball(x, y, z, r, g=0):
    for i in range(8):
        a, b = (i-4)*tau/16, (i-3)*tau/16
        disc(x,y,z+r*(sin(a)+sin(b))/2,r*max(.01,cos(a)),r*(sin(b)-sin(a)),g,r*max(.01,cos(b)),16)


def wheel(x, y, z, r):
    rod((x,y-.07,z),(x,y+.07,z),r,2,n=24)
    rod((x,y-.08,z),(x,y+.08,z),r*.55,1)
    rod((x,y-.09,z),(x,y+.09,z),r*.22,3)


def model(k, family):
    def is_a(names):
        return k in names.split()
    sides = [-1,1]
    if is_a('dish-rack bicycle-rack wine-rack magazine-rack'):
        frame(0,0,0,1,.72,.035,.04,1)
        for i in range(9 if k=='dish-rack' else 5):
            x = -.46+i*(.115 if k=='dish-rack' else .23)
            for s in sides:
                rod((x,.33*s,0),(x+.06,.31*s,.28),.013)
            rod((x+.06,-.31,.28),(x+.06,.31,.28),.013)
        for s in sides:
            rod((-.48,s*.20,0),(.48,s*.20,0),.014)
    elif is_a('go-kart wind-up-car line-following-robot remote-toy-truck delivery-robot inspection-rover signal-robot garden-cart wagon bicycle-trailer skateboard longboard electric-skateboard furniture-dolly creeper-board'):
        box(0,0,.2,1,.54,.07)
        for s in sides:
            for j in sides:
                wheel(.36*s,.31*j,.12,.14)
        if is_a('garden-cart wagon bicycle-trailer'):
            frame(0,0,.38,1,.54,.04,.32)
            rod((.5,0,.2),(.9,0,.58),.03)
        elif k=='go-kart':
            box(-.2,0,.3,.32,.38,.09,2)
            box(-.33,0,.46,.08,.38,.32,2)
            rod((.3,0,.2),(.16,0,.52),.025)
            hoop(.16,0,.52,.15,.028,.03,2)
        elif not is_a('longboard skateboard furniture-dolly creeper-board electric-skateboard'):
            box(-.12,0,.37,.7,.49,.28,3)
            box(.3,0,.32,.34,.48,.18)
            for s in sides:
                disc(.32,.13*s,.42,.076,.055,4)
            if 'robot' in k or 'rover' in k:
                disc(-.1,0,.55,.17,.12,2)
                disc(-.1,0,.62,.14,.04,4)
        else:
            for s in sides:
                box(.36*s,0,.24,.12,.54,.02,2)
            if k=='electric-skateboard':
                box(0,0,.12,.42,.36,.12,2)
    elif is_a('balance-bicycle folding-bicycle kick-scooter pair-of-bicycle-stabilizers'):
        for s in sides:
            wheel(s*.4,0,.2,.2)
            rod((s*.4,0,.2),(s*.25,0,.56 if k!='kick-scooter' or s==1 else .18),.03,3)
        rod((-.4,0,.2),(.28,0,.5 if k!='kick-scooter' else .18),.04)
        rod((.25,0,.54),(.3,0,.8),.02)
        rod((.3,-.2,.8),(.3,.2,.8),.03,2)
        if k!='kick-scooter':
            box(-.25,0,.57,.19,.15,.05,2)
    elif k=='rolling-pin':
        rod((-.35,0,0),(.35,0,0),.085,0,n=32)
        for sign in sides:
            rod((.35*sign,0,0),(.5*sign,0,0),.032,5,.044)
            rod((.35*sign,0,0),(.37*sign,0,0),.06,1)
    elif k=='honey-dipper':
        rod((-.5,0,0),(.48,0,0),.026,0,.017)
        for i in range(6):
            x=.21+.05*i
            rod((x,0,0),(x+.026,0,0),.089-.004*(i-2.5)**2,0,n=24)
    elif is_a('pepper-mill bottle-stopper bench-dog knob spinning-top finger-torch garden-solar-light hall-lamp bicycle-bell'):
        if k=='pepper-mill':
            disc(0,0,-.18,.28,.58,0,.156)
            for z in [-.47,-.41,.09,.17]:
                disc(0,0,z,.29,.036,5)
            ball(0,0,.36,.27)
            disc(0,0,.64,.075,.075,1)
        elif k=='bench-dog':
            disc(0,0,0,.15,.9)
            box(0,.05,.45,.37,.42,.14,5)
            box(0,-.17,.45,.37,.04,.135,2)
        elif k=='spinning-top':
            disc(0,0,0,.02,.42,0,.45)
            disc(0,0,.23,.45,.08,5,.38)
            disc(0,0,.44,.08,.42)
        elif k=='finger-torch':
            disc(0,0,-.1,.24,.8)
            disc(0,0,.32,.25,.19,2,.36)
            disc(0,0,.42,.3,.02,4)
            box(.235,0,.03,.06,.13,.18,3)
        elif 'lamp' in k or 'light' in k:
            disc(0,0,-.28,.056,.72,1)
            disc(0,0,.29,.24,.4,4,.29)
            disc(0,0,.51,.36,.07,2)
            if k=='hall-lamp':
                disc(0,0,-.63,.38,.06)
            else:
                box(0,0,.56,.46,.46,.04,5)
        else:
            disc(0,0,0,.18,.74,1,.22)
            disc(0,0,.36,.34,.19,0,.37)
            disc(0,0,.485,.37,.06,5,.26)
            if k=='bicycle-bell':
                rod((0,0,.24),(.47,0,.28),.06,2)
                box(.47,0,.28,.09,.21,.1,2)
        if not is_a('spinning-top knob bicycle-bell'):
            for verts, faces in parts.values():
                verts[:] = [(z,y,-x) for x,y,z in verts]
    elif is_a('salad-fork pancake-turner potato-masher spice-scoop ladle pastry-cutter pizza-peel carbon-whisk paring-knife chefs-knife dough-scraper wood-chisel push-stick paddle smart-probe-thermometer practice-sword foam-bat ball-and-cup marking-gauge'):
        rod((-.52,0,0),(.06,0,0),.064,0,.044)
        rod((-.02,0,0),(.22,0,0),.034)
        if is_a('salad-fork pancake-turner potato-masher'):
            box(.2,0,0,.09,.32,.05,1)
            for i in range(4):
                box(.36,(i-1.5)*.09,0,.32,.05,.04,1)
            if k!='salad-fork':
                box(.5,0,0,.04,.32,.05,1)
        elif is_a('ladle spice-scoop ball-and-cup'):
            disc(.33,0,-.065,.13,.04,1,.18)
            hoop(.33,0,0,.18,.025,.11,1)
        elif is_a('pastry-cutter carbon-whisk'):
            for i in range(3):
                hoop(.3,0,.04*i,.18,.018,.024,1)
        else:
            plate([(.13,-.14),(.56,-.1),(.48,.04),(.13,.15)],0,.045,1)
            box(.12,0,0,.05,.28,.09,2)
    elif is_a('pair-of-chopsticks handlebar-grip-pair suspension-fork carbon-seat-post steering-column grip-sleeve'):
        for s in (sides if 'pair' in k or 'fork' in k else [0]):
            rod((-.5,.12*s,0),(.5,.12*s,0),.065,0,.022 if k=='pair-of-chopsticks' else .06)
            for j in range(3):
                rod((-.45+j*.04,.12*s,0),(-.43+j*.04,.12*s,0),.07,2)
        if k=='suspension-fork':
            box(-.44,0,0,.12,.25,.13,1)
    elif is_a('snow-sled rocking-chair'):
        for sign in sides:
            rod((-.5,.28*sign,0),(.42,.28*sign,0),.038,0)
            rod((.42,.28*sign,0),(.55,.28*sign,.09),.038,0)
            if k=='rocking-chair':
                rod((-.5,.28*sign,0),(-.57,.28*sign,.07),.038,0)
            for x in [-.31,.31]:
                rod((x,.28*sign,0),(x,.28*sign,.42 if k=='rocking-chair' else .13),.03,5)
        if k=='rocking-chair':
            box(0,0,.44,.74,.64,.07)
            for i in range(5):
                rod((-.32,(i-2)*.14,.44),(-.47,(i-2)*.14,1.14),.028,0)
            box(-.47,0,1.14,.08,.66,.09,5)
        else:
            for i in range(6):
                box(0,.112*(i-2.5),.15,1,.09,.04)
    elif is_a('floating-desk bedside-shelf trophy-shelf shoe-bench writing-bureau'):
        box(0,0,.62,1,.65,.05)
        for sign in sides:
            box(.46*sign,0,.31,.05,.60,.62)
        if k=='writing-bureau':
            for i in range(3):
                box(.29,0,.117+i*.195,.29,.58,.18,5)
                box(.29,-.32,.117+i*.195,.14,.05,.038,1)
            box(0,.3,.79,1,.055,.3)
            box(0,.21,.93,1,.24,.05)
        elif k=='floating-desk':
            box(0,.3,.31,.92,.05,.62,5)
        else:
            for i in range(2 if k=='shoe-bench' else 1):
                box(0,0,.055+i*.28,.9,.56,.04,5)
            if k=='trophy-shelf':
                box(0,.31,.55,1,.04,1.1)
    elif k=='sawhorse':
        box(0,0,.67,1,.16,.11)
        for sign in sides:
            rod((.4*sign,-.31,0),(.4*sign,0,.66),.045,0)
            rod((.4*sign,.31,0),(.4*sign,0,.66),.045,0)
            box(.4*sign,0,.26,.06,.4,.075,5)
    elif k=='bike-stand':
        frame(0,0,0,1,.54,.065,.065)
        for sign in sides:
            rod((-.41,.08*sign,0),(-.19,.08*sign,.63),.027)
            rod((-.19,.08*sign,.63),(.44,.08*sign,0),.027)
    elif k=='shim-pack':
        for i in range(4):
            y=i*.17
            shell([(-.5,y,0),(.5,y,0),(-.5,y,.09)], [(-.5,y+.16,0),(.5,y+.16,0),(-.5,y+.16,.09)],0)
        box(-.21,.335,.074,.1,.7,.023,2)
    elif is_a('plant-stand step-block folding-stool laptop-riser chess-table rowing-seat balance-board'):
        for s in sides:
            for j in sides:
                rod((.46*s,.32*j,0),(.35*s,.22*j,.56),.045,0)
            box(0,.30*s,.05,1,.055,.08,5)
        box(0,0,.58,1,.64,.08)
        if k=='chess-table':
            for i in range(8):
                for j in range(8):
                    if (i+j)%2:
                        box((i-3.5)/8,(j-3.5)*.08,.63,.125,.08,.02,2)
    elif is_a('door-wedge wheel-chock corner-shelf'):
        plate([(-.5,-.3),(.5,-.3),(-.5,.3)],0,.22)
        box(-.45,0,.12,.06,.47,.03,5)
    elif is_a('helmet bucket-hat wool-hat'):
        for i in range(7):
            r=.42*(1-(i/7)**2)**.5
            hoop(0,0,.055*i,r,.06,.066)
        disc(0,0,.37,.23,.06)
        if k=='wool-hat':
            hoop(0,0,0,.46,.1,.15,5)
            ball(0,0,.46,.1,5)
        elif k=='bucket-hat':
            hoop(0,0,0,.58,.2,.04,5)
        else:
            for sign in sides:
                rod((.28*sign,0,.36),(.34*sign,0,.09),.035,2)
            box(.39,0,0,.4,.6,.045,2)
    elif is_a('pen-cup funnel plant-saucer colander burl-serving-bowl silk-lampshade candle-holder bird-feeder'):
        flare=.005 if k=='pen-cup' else .04
        for i in range(6):
            r=.28+i*flare
            if k=='colander' and i in [1,3]:
                for j in range(18):
                    angle=tau*j/18
                    disc(r*cos(angle),r*sin(angle),i*.075,.038,.08,1,n=6)
            else:
                hoop(0,0,i*.075,r,.055,.078,0 if i<5 else 5)
        if k not in ['silk-lampshade','funnel']:
            disc(0,0,-.025,.28,.06)
        if k=='funnel':
            hoop(0,0,-.16,.27,.04,.32)
        if k=='bird-feeder':
            disc(0,0,.61,.55,.28,3,.025)
            for sign in sides:
                disc(sign*.36,0,.47,.02,.2,1)
        if k=='colander':
            for sign in sides:
                hoop(sign*.48,0,.36,.13,.04,.05,1)
        if k=='silk-lampshade':
            for verts, faces in parts.values():
                verts[:] = [(x,-y,-z) for x,y,z in verts]
    elif is_a('axle-spacer napkin-ring trivet pot-coaster cookie-cutter shower-hook lens-holder signet-ring steering-wheel carbon-race-wheel gear-set planetary-gearbox regenerative-hub water-pump-housing gear-reducer self-balancing-wheel earbud-case lens-cover cable-tidy rope-skipping-set sled-rope cargo-strap propeller-guard splitting-ring splatter-screen'):
        hoop(0,0,0,.5,.09,.15,0,32,.78 if k=='shower-hook' else 1)
        if k=='signet-ring':
            box(-.45,0,.06,.2,.33,.22,3)
        elif is_a('pot-coaster lens-cover earbud-case'):
            disc(0,0,.04,.44,.08,5)
        elif is_a('steering-wheel carbon-race-wheel gear-set planetary-gearbox regenerative-hub water-pump-housing gear-reducer self-balancing-wheel propeller-guard trivet splatter-screen'):
            hoop(0,0,0,.16,.08,.21,1)
            for i in range(12 if 'wheel' in k or k=='splatter-screen' else 4):
                a=tau*i/(12 if 'wheel' in k or k=='splatter-screen' else 4)
                rod((.12*cos(a),.12*sin(a),0),(.46*cos(a),.46*sin(a),0),.018)
            if 'gear' in k:
                for i in range(16):
                    box(.5*cos(tau*i/16),.5*sin(tau*i/16),0,.09,.09,.13,1)
    elif is_a('picture-frame wall-mirror paint-stencil drill-template speaker-grille carbon-drone-frame control-panel box-grater'):
        frame(0,0,0,1,.76,.08,.08)
        if k=='wall-mirror':
            box(0,0,0,.86,.64,.03,1)
        elif k!='picture-frame':
            for i in range(5):
                box((i-2)*.15,0,0,.035,.64,.05,5)
            for s in sides:
                box(0,.12*s,0,.85,.04,.056,5)
    elif k=='knife-block':
        box(0,0,0,.82,.6,.5)
        for i in range(5):
            box(.14*(i-2),0,.255,.043,.42-.05*i,.035,2)
    elif is_a('key-cabinet tool-chest jewellery-box display-case'):
        box(0,0,0,1,.65,.095)
        frame(0,0,.24,1,.65,.047,.4)
        if k in ['key-cabinet','tool-chest']:
            for i in range(3):
                box(0,-.33,.109+i*.133,.89,.046,.117,5)
                box(0,-.37,.109+i*.133,.27,.044,.043,1)
        else:
            box(0,0,.435,.036,.55,.044,5)
        if k!='display-case':
            box(0,0,.47,1,.65,.083)
            box(0,-.339,.426,.108,.042,.127,1)
    elif is_a('window-box battery-tray serving-tray bicycle-basket pill-organizer fuel-can-carrier'):
        box(0,0,0,1,.65,.06)
        frame(0,0,.16,1,.65,.05,.3)
        for i in range(3 if k!='pill-organizer' else 6):
            box(-.32+.13*i,0,.13,.024,.56,.23,5)
        for s in sides:
            box(s*.51,0,.2,.06,.29,.06,1)
    elif is_a('toy-boat racing-yacht-model'):
        plate([(-.5,-.2),(.25,-.2),(.58,0),(.25,.2),(-.5,.2)],0,.15)
        rod((0,0,0),(0,0,.68),.018)
        for s in sides:
            rod((0,0,.12),(.38*s,0,.12),.018)
            shell([(0,-.01,.12),(.38*s,-.01,.12),(0,-.01,.64)],[(0,.01,.12),(.38*s,.01,.12),(0,.01,.64)],4 if s>0 else 3)
    elif is_a('marionette stuffed-bear robot-dog hobby-horse pull-along-duck'):
        ball(0,0,.3,.24)
        ball(.18,0,.57,.19,5)
        for s in sides:
            ball(.31,.105*s,.605,.035,2)
            if k=='pull-along-duck':
                wheel(0,.16*s,.1,.1)
            else:
                ball(.16,.13*s,.72,.07)
                rod((.02,.11*s,.32),(.06,.23*s,0),.08,0)
                rod((.02,.14*s,.42),(.15,.29*s,.3),.06,5)
        box(.36,0,.52,.14,.15,.06,3)
        if k=='hobby-horse':
            rod((0,0,.3),(0,0,-.9),.036,0)
    elif is_a('kite stunt-kite silk-kite-sail tent-fly bandana'):
        plate([(-.6,0),(.16,-.46),(.46,0),(.16,.46)],0,.016)
        box(.16,0,.016,.02,.92,.018,5)
        box(-.07,0,.016,1.06,.02,.018,5)
    elif is_a('prosthetic-hand oven-mitt pair-of-cut-resistant-gloves'):
        for s in (sides if k.startswith('pair') else [0]):
            y=.29*s
            box(0,y,0,.52,.4,.12)
            for i in range(4):
                rod((.22,y+(i-1.5)*.1,0),(.54-abs(i-1.5)*.065,y+(i-1.5)*.11,.05),.049,5,.036)
            rod((-.08,y+.17,0),(.14,y+.29,.1),.065,0)
    elif is_a('fleece-vest reflective-vest tailored-waistcoat expedition-parka merino-sweater rain-poncho apron flame-proof-apron'):
        plate([(-.38,-.52),(.38,-.52),(.31,.24),(.38,.44),(.18,.52),(0,.31),(-.18,.52),(-.38,.44),(-.31,.24)],0,.08)
        for s in sides:
            box(.18*s,-.18,.052,.25,.26,.026,5)
            if k in ['expedition-parka','merino-sweater','rain-poncho']:
                rod((.31*s,.38,0),(.59*s,-.32,0),.125,0,.074)
        box(0,0,.06,.02,.66,.02,2)
        if 'apron' in k:
            hoop(0,.51,0,.19,.038,.04,5)
    elif is_a('juggling-ball pin-cushion bean-bag cushion saddle-cover'):
        ball(0,0,0,.5)
        hoop(0,0,0,.51,.03,.045,5)
    elif is_a('pair-of-slippers pair-of-shin-guards pair-of-knee-pads pair-of-elbow-pads'):
        for sign in sides:
            y=sign*.23
            plate([(-.52,y-.1),(-.43,y-.19),(.34,y-.19),(.52,y-.09),(.52,y+.11),(.3,y+.19),(-.42,y+.19),(-.52,y+.11)],0,.067,2)
            if k=='pair-of-slippers':
                box(.25,y,.09,.46,.37,.14)
                box(.05,y,.167,.088,.38,.026,4)
            else:
                for pos in [-.31,.31]:
                    box(pos,y,.07,.087,.42,.12,5)
                box(0,y,.13,.74 if 'shin' in k else .41,.32,.12)
                for i in range(3):
                    box(0,y+.08*(i-1),.2,.38,.04,.026,4)
    elif k=='silk-sleep-mask':
        for sign in sides:
            disc(.19*sign,0,.046,.235,.08)
        hoop(0,.085,0,.41,.04,.035,2)
    elif is_a('cable-label-set gift-tag-set tire-patch-set'):
        for i in range(4):
            x=i*.265
            if k=='tire-patch-set':
                disc(x,0,0,.123,.04,3)
                disc(x,0,.024,.096,.02,2)
            else:
                plate([(x-.11,-.22),(x+.11,-.22),(x+.11,.18),(x,.25),(x-.11,.18)],0,.032)
                hoop(x,.21,.022,.05,.016,.03,5)
    elif k=='sock-puppet':
        rod((-.55,0,0),(.21,0,0),.17,0,.22)
        for sign in sides:
            box(.29,0,sign*.106,.37,.36,.118)
            ball(.26,sign*.116,.202,.064,4)
            ball(.295,sign*.126,.215,.034,2)
    elif is_a('climbing-harness chin-guard goalie-blocker'):
        hoop(0,0,0,.46,.08,.11)
        for sign in sides:
            hoop(.2*sign,-.29,0,.22,.05,.067,5)
            box(.2*sign,.1,.04,.067,.68,.067,2)
        box(0,0,.09,.44,.14,.09,1)
    elif family=='textiles':
        for s in (sides if k.startswith('pair') else [0]):
            y=.37*s
            plate([(-.5,y-.21),(-.4,y-.3),(.41,y-.3),(.5,y-.19),(.5,y+.2),(.41,y+.3),(-.4,y+.3),(-.5,y+.2)],0,.12)
            frame(0,y,.065,.87,.53,.018,.016,5)
            if 'bag' in k or 'purse' in k:
                hoop(0,y+.3,0,.22,.045,.046,2)
                box(0,y+.17,.08,.94,.065,.04,5)
            else:
                for i in range(4):
                    box(-.34+i*.054,y,.068,.023,.55,.02,3 if i%2 else 4)
    elif family=='cooking':
        if is_a('pot-of-rice pot-of-chili pan-of-noodles pan-of-paella'):
            disc(0,0,0,.43,.22,1,.49)
            hoop(0,0,.15,.49,.03,.13,1)
            disc(0,0,.14,.46,.06,4 if k=='pot-of-rice' else 0)
            if k.startswith('pot-'):
                for sign in sides:
                    hoop(.5*sign,0,.12,.123,.04,.054,2)
            else:
                rod((.44,0,.13),(.95,0,.19),.048,2,.07)
            if k=='pan-of-noodles':
                for i in range(6):
                    hoop(.05*cos(i),.05*sin(i),.18+.008*i,.10+.05*i,.033,.025,4,24,.91)
            else:
                for i in range(24):
                    r=.06+i*.014
                    disc(r*cos(2.4*i),r*sin(2.4*i),.18,.048,.04,4 if k=='pot-of-rice' else [3,5,2][i%3],.032,8)
        elif k=='fish-supper':
            disc(0,0,0,.5,.04,4)
            plate([(-.4,-.14),(-.21,-.05),(.12,-.16),(.4,0),(.12,.15),(-.21,.05),(-.4,.17)],.055,.068)
            disc(.25,0,.096,.022,.02,2)
            for i in range(6):
                box(-.23+i*.08,.26,.061,.062,.18,.065,3)
        elif k=='batch-of-cookies':
            for i in range(3):
                for j in range(2):
                    x,y=.32*i,.32*j
                    disc(x,y,.05,.15,.08,0,.14)
                    for dx,dy in [(.085,0),(-.06,.06),(.0,-.067)]:
                        disc(x+dx,y+dy,.09,.026,.014,2,n=8)
        elif is_a('bag-of-trail-mix pack-of-jerky'):
            box(0,0,0,.78,.58,.12,4)
            for sign in sides:
                box(.42*sign,0,0,.07,.62,.042,3)
            for i in range(18 if 'trail' in k else 5):
                if 'trail' in k:
                    box(.1*(i%6-2.5),.13*(i//6-1),.075,.075,.092,.049,[0,5,3][i%3])
                else:
                    box(0,.088*(i-2),.08,.61,.064,.051,0)
        elif is_a('stack-of-pancakes wedding-cake layer-cake three-cheddar-pie'):
            for i in range(4):
                r=.5-i*(.095 if k=='wedding-cake' else .012)
                disc(0,0,.15*i,r,.135)
                disc(0,0,.15*i+.074,r,.025,4)
            ball(0,0,.57,.07,3)
        elif is_a('loaf-of-bread herb-focaccia cheese-sandwich'):
            for i in range(3):
                box(0,0,.08*i,1,.65,.08,3 if i==1 else 0)
            for i in range(4):
                box((i-1.5)*.21,0,.21,.035,.5,.022,5)
        elif 'tray' in k or k=='tasting-menu':
            box(0,0,0,1,.76,.04,1)
            frame(0,0,.045,1,.76,.02,.06,1)
            for i in range(4):
                for j in range(3):
                    x,y=(i-1.5)*.24,(j-1)*.24
                    if 'roast' in k:
                        box(x,y,.08,.13,.19,.11,[3,5,0][(i+j)%3])
                    elif 'dumpling' in k:
                        disc(x,y,.07,.108,.098,4,.035,8)
                        box(x,y,.128,.105,.022,.039,4)
                    elif 'bun' in k:
                        ball(x,y,.085,.091)
                        box(x,y,.174,.094,.022,.012,4)
                    else:
                        disc(x,y,.06,.097,.08,0,.078,12)
                        disc(x,y,.1,.046,.018,3 if (i+j)%2 else 5)
        else:
            disc(0,0,0,.4,.14,4,.5)
            hoop(0,0,.09,.5,.03,.1,4)
            disc(0,0,.09,.47,.053)
            if 'pan-' in k or 'cup-' in k:
                hoop(.57,0,.06,.16,.045,.06,2)
            if k=='sunny-side-up-egg':
                ball(0,0,.12,.16,3)
            elif k=='bowl-of-cereal':
                for i in range(19):
                    r=.05+.018*i
                    hoop(r*cos(2.4*i),r*sin(2.4*i),.145,.052,.024,.047,4,12)
            elif k=='cup-of-hot-chocolate':
                for x,y in [(-.2,.1),(.15,.19),(.11,-.19)]:
                    disc(x,y,.141,.113,.076,4)
            elif k=='plate-of-croutons':
                for i in range(14):
                    r=.07+.022*i
                    box(r*cos(2.4*i),r*sin(2.4*i),.165,.118,.095,.086,0)
            elif k=='bean-dip':
                for i in range(6):
                    hoop(0,0,.12+i*.008,.4-i*.058,.032,.034,3)
            elif k=='glass-of-lemonade':
                rod((0,0,.08),(.38,0,.36),.03,3)
            else:
                for i in range(17):
                    r=.11+i*.018
                    disc(r*cos(2.4*i),r*sin(2.4*i),.13,.056,.049,[3,4,5][i%3],.045,8)
    elif is_a('desk-fan wind-spinner mechanical-orrery sundial star-projector'):
        disc(0,0,0,.45,.07)
        disc(0,0,.19,.056,.36,1)
        for i in range(5):
            t=tau*i/5
            rod((0,0,.24),(.4*cos(t),.4*sin(t),.24),.025,1,.08)
            if k=='mechanical-orrery':
                ball(.4*cos(t),.4*sin(t),.24,.067,i)
        if k=='desk-fan':
            hoop(0,0,.24,.51,.04,.15,2)
    elif k=='extension-cord':
        for i in range(3):
            hoop(0,0,i*.07,.44,.062,.066,2)
        box(.42,0,.13,.18,.36,.14,4)
        for s in sides:
            box(.42+.043*s,.23,.13,.015,.11,.05,1)
    elif k=='reading-light':
        disc(0,0,0,.25,.06)
        rod((0,0,.03),(-.22,0,.51),.029)
        rod((-.22,0,.51),(.23,0,.72),.028)
        disc(.23,0,.66,.2,.18,0,.074)
        disc(.23,0,.56,.167,.044,4)
    elif k=='electronic-dice':
        box(0,0,0,1,1,.48)
        box(0,0,.24,.91,.91,.025,2)
        for i,j in [(0,0),(1,1),(-1,1),(-1,-1),(1,-1)]:
            disc(.265*i,.265*j,.27,.085,.035,4)
    elif k=='stair-counter-band':
        hoop(0,0,0,.5,.076,.2,2)
        box(0,-.44,0,.44,.24,.28)
        box(0,-.57,0,.36,.04,.21,5)
    elif k=='metronome':
        shell([(x*.3,y*.23,0) for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]],
              [(x*.12,y*.1,1) for x,y in [(-1,-1),(1,-1),(1,1),(-1,1)]],0)
        rod((0,-.24,.1),(.2,-.17,.9),.018)
        box(.11,-.22,.54,.12,.084,.09,2)
    elif k=='foot-switch':
        box(0,0,0,1,.72,.14,2)
        box(-.11,0,.12,.7,.66,.14)
        for i in range(6):
            box(-.38+i*.1,0,.2,.048,.61,.024,2)
    elif is_a('steady-hand-tester buzzer-game'):
        box(0,0,0,1,.5,.09)
        line=[(-.4,0,0),(-.4,0,.38),(-.09,0,.24),(.12,0,.43),(.39,0,.33),(.39,0,0)]
        for a,b in zip(line,line[1:]):
            rod(a,b,.018)
        hoop(-.4,0,.22,.108,.022,.026,3)
        rod((-.4,-.1,.22),(-.4,-.31,.22),.028,2)
        disc(.34,-.16,.058,.064,.046,3)
    elif is_a('battery-tester continuity-beeper two-way-intercom'):
        box(0,0,0,.66,.47,.17)
        box(-.08,0,.094,.36,.32,.026,2)
        if k=='two-way-intercom':
            for i in range(5):
                box(-.085,.05*(i-2),.11,.28,.02,.022,1)
            rod((-.28,.18,0),(-.61,.18,.045),.023)
        else:
            disc(-.08,0,.114,.123,.033,4)
            rod((-.08,0,.133),(-.021,.084,.133),.009,2)
            for sign in sides:
                g=3 if sign>0 else 2
                rod((.29,sign*.12,0),(.54,sign*.21,.017),.015,g)
                rod((.54,sign*.21,.017),(.76,sign*.21,.017),.035,g)
                rod((.76,sign*.21,.017),(.85,sign*.21,.017),.009,1)
        disc(.205,0,.106,.073,.053,3)
    elif is_a('usb-power-bank smart-plug'):
        box(0,0,0,.83,.48,.19)
        for i in range(4):
            disc(.18,.049*(i-1.5),.1,.015,.014,4)
        if k=='usb-power-bank':
            for sign in sides:
                box(.42,sign*.11,0,.019,.14,.071,2)
                box(.432,sign*.11,.013,.01,.105,.014,5)
        else:
            for sign in sides:
                box(-.51,sign*.113,0,.21,.026,.094,1)
                box(.42,sign*.113,0,.016,.026,.106,2)
    elif is_a('heat-leak-camera room-mapper parking-sensor'):
        box(0,0,0,.84,.49,.21)
        for x in ([-.23,.23] if k=='parking-sensor' else [0]):
            disc(x,0,.13,.18,.1,2)
            hoop(x,0,.19,.168,.019,.048,1)
            disc(x,0,.188,.123,.021,5)
        if k=='heat-leak-camera':
            box(0,-.39,0,.25,.43,.17,2)
            box(0,-.33,.09,.14,.065,.039,3)
        if k=='room-mapper':
            for i in range(6):
                a=i*tau/6
                disc(.32*cos(a),.24*sin(a),.11,.027,.045,4)
    elif k=='assistive-page-turner':
        box(0,0,0,1,.17,.09)
        disc(-.34,0,.115,.084,.17,2)
        rod((-.34,0,.185),(.25,.28,.185),.027,1)
        rod((.25,.28,.185),(.25,.28,.055),.054,5)
        disc(.4,0,.062,.055,.044,3)
    elif k=='balance-trainer':
        disc(0,0,0,.28,.22,2,.39)
        disc(0,0,.14,.5,.062)
        for sign in sides:
            box(.226*sign,0,.19,.204,.52,.048,2)
        disc(0,0,.18,.054,.031,4)
    elif family=='electronics' or k=='burl-mantel-clock':
        box(0,0,0,1,.6,.23)
        box(0,0,.122,.93,.53,.032,2)
        if is_a('bookshelf-speaker portable-radio alarm-clock burl-mantel-clock lamp-dimmer weather-gauge doorbell heat-leak-camera parking-sensor'):
            disc(-.15,0,.17,.24,.07,1)
            disc(-.15,0,.205,.195,.03,4 if 'clock' in k else 2)
            disc(-.15,0,.225,.07,.03,3)
            if 'clock' in k:
                box(-.15,.075,.24,.016,.16,.014,2)
                box(-.1,0,.24,.12,.018,.014,2)
        else:
            box(-.13,0,.155,.49,.35,.046,5)
            for i in range(3):
                box(-.24,.09*(i-1),.18,.15+.09*i,.032,.012,4)
        for i in range(3):
            disc(.31,(i-1)*.145,.156,.056,.064,3 if i==0 else 1)
        if k=='portable-radio':
            rod((-.44,.25,0),(-.77,.67,0),.016)
            frame(0,.31,0,.55,.22,.04,.04,2)
        if k=='bookshelf-speaker':
            hoop(-.15,0,.245,.228,.022,.044,2)
            disc(.22,0,.22,.105,.07,2)
        if k=='plant-moisture-alarm':
            for s in sides:
                rod((-.45,.15*s,0),(-.77,.15*s,0),.035)
    elif is_a('desk-hook wall-hook hose-hanger chain-guard mudguard violin-shell dental-model'):
        hoop(0,0,0,.42,.12,.12,0,24,.72)
        if k=='dental-model':
            for i in range(13):
                ball(.36*cos(i*.37),.36*sin(i*.37),.09,.062,4)
        elif k=='violin-shell':
            hoop(.53,0,0,.31,.06,.12)
            box(.9,0,.065,.98,.16,.06,2)
        else:
            box(.4,0,0,.22,.11,.18,1)
    elif is_a('bench-hook book-end phone-stand titanium-bracket'):
        box(0,0,0,1,.62,.064)
        box(-.46,0,.32,.08,.62,.64,5)
        if k=='bench-hook':
            box(.46,0,-.08,.08,.62,.16,5)
        elif k=='phone-stand':
            box(.29,0,.095,.07,.62,.19,5)
            box(-.46,0,.69,.08,.62,.14,2)
        elif k=='titanium-bracket':
            for sign in sides:
                rod((-.43,.24*sign,.54),(.36,.24*sign,0),.046,1)
    elif is_a('camera-mount watch-stand camera-gimbal music-stand truing-gauge'):
        disc(0,0,0,.35,.09)
        disc(0,0,.36,.055,.72,1)
        if k=='watch-stand':
            rod((-.4,0,.7),(.4,0,.7),.15,2)
        elif k=='music-stand':
            box(0,0,.95,1,.05,.64)
            box(0,-.06,.65,1,.14,.045,5)
        else:
            box(0,0,.69,.69,.18,.08,1)
            for sign in sides:
                box(.32*sign,0,.84,.07,.18,.37,2)
                rod((.28*sign,0,1),(.39*sign,0,1),.062,1)
            if k=='camera-gimbal':
                box(0,0,1,.54,.29,.31)
                rod((0,-.12,1),(0,-.31,1),.127,2)
    elif is_a('hinge-pair bag-clip drawer-slide'):
        for sign in sides:
            box(0,.15*sign,0,1,.26,.044,1)
            for x in [-.37,.37]:
                disc(x,.15*sign,.024,.04,.014,2)
        if k=='drawer-slide':
            box(.24,0,.046,1,.23,.048,5)
        else:
            for i in range(5):
                rod((-.5+i*.2,0,0),(-.31+i*.2,0,0),.055,i%2)
    elif is_a('corner-clamp chain-breaker bearing-puller precision-hand-plane'):
        box(0,0,0,1,.5,.075)
        box(-.45,0,.24,.1,.5,.48,5)
        if k=='precision-hand-plane':
            rod((-.14,0,.01),(.05,0,.41),.105,1)
            ball(.32,0,.16,.125,5)
        else:
            box(0,0,.44,.87,.22,.07,1)
            rod((.24,0,.09),(.24,0,.56),.045,1)
            disc(.24,0,.56,.11,.06,2)
            if k=='bearing-puller':
                box(.45,0,.24,.1,.5,.48,5)
    elif is_a('board-game-tile-set puzzle sample-swatch-board wooden-block-set valve-cap-set'):
        for i in range(4):
            for j in range(3):
                if k=='valve-cap-set':
                    disc(i*.24,j*.24,0,.11,.17,(i+j)%2)
                else:
                    box(i*.24,j*.24,0,.226,.226,.08+.02*j,(i+j)%3)
    elif is_a('folding-screen folding-lantern'):
        for i in range(3):
            y=.07*(i%2)
            box(i*.31,y,.39,.29,.042,.76,4)
            for sign in sides:
                box(i*.31+sign*.14,y,.39,.027,.061,.83)
                box(i*.31,y,.39+sign*.36,.3,.062,.032)
        if k=='folding-lantern':
            hoop(.31,0,.86,.13,.028,.041,2)
    elif k=='tortilla-press':
        for i in range(2):
            disc(0,0,.065*i,.4,.058)
        box(-.39,0,.095,.09,.17,.18,1)
        rod((-.39,0,.16),(.58,0,.24),.042,5)
    elif k=='whistle':
        rod((-.19,-.19,0),(-.19,.19,0),.21,0,n=24)
        frame(.2,0,0,.54,.36,.077,.14)
        box(.29,0,.08,.36,.36,.033)
        hoop(-.41,0,0,.11,.03,.064,1)
    elif k=='drawer-divider':
        frame(0,0,0,1,.74,.026,.21)
        for sign in sides:
            box(.16*sign,0,0,.024,.69,.21)
        box(0,0,0,.96,.026,.21)
    elif k=='garden-marker':
        plate([(-.51,0),(-.32,-.09),(0,-.09),(0,-.28),(.51,-.28),(.51,.28),(0,.28),(0,.09),(-.32,.09)],0,.032)
        for i in range(3):
            box(.25,.11*(i-1),.018,.37,.021,.009,5)
    elif k=='marble-run':
        box(0,0,0,1,.78,.048)
        for i in range(4):
            sign=(-1)**i
            rod((-.44*sign,.29-.18*i,.05),(.34*sign,.22-.18*i,.05),.025,5)
        ball(-.37,.37,.075,.045,3)
    elif is_a('cutting-board coat-peg-rail sanding-block ruler slate-cheese-board slate-house-number address-plaque bat-house-panel wayfinding-sign engraved-award light-box-sign engraved-slate-sign inlaid-tabletop carbon-shin-plate'):
        box(0,0,0,1,.62,.075)
        frame(0,0,.042,.94,.56,.023,.017,5)
        if k=='coat-peg-rail':
            for i in range(5):
                disc((i-2)*.18,0,.13,.045,.22,1,.065)
        elif k=='ruler':
            for i in range(15):
                box((i-7)*.056,.12,.05,.012,.15 if i%2 else .29,.02,2)
        elif 'sign' in k or k in ['address-plaque','slate-house-number']:
            plate([(-.3,-.04),(.11,-.04),(.11,-.15),(.34,0),(.11,.15),(.11,.04),(-.3,.04)],.05,.024,4)
        else:
            for s in sides:
                disc(.38*s,.19,.044,.043,.02,1)
    else:
        raise ValueError(k)


def export(name, size):
    coords = [v for vs, fs in parts.values() for v in vs]
    low, high = ([f(axis) for axis in zip(*coords)] for f in (min,max))
    for group, (verts, faces) in parts.items():
        key = 'p'+str(group)
        mesh_data = bpy.data.meshes.new(key)
        scaled = [tuple((v[i]-low[i])/(high[i]-low[i])*size[i]/1000-size[i]/2000 for i in range(3)) for v in verts]
        mesh_data.from_pydata(scaled, [], faces)
        mesh_data.update()
        obj = bpy.data.objects.new(key, mesh_data)
        bpy.context.collection.objects.link(obj)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_materials='NONE',
                              export_texcoords=False,export_animations=False,export_vertex_color='NONE')
    for obj in list(bpy.data.objects):
        data = obj.data
        bpy.data.objects.remove(obj,do_unlink=True)
        bpy.data.meshes.remove(data)
    parts.clear()


# Stable opaque file names even if the catalogue is reordered.
import hashlib
for key, size, family in rows:
    if key not in ['wooden-spoon','cable-clip','bike-tail-light']:
        model(key, family)
        export(hashlib.sha256(key.encode()).hexdigest()[:12], size)

# Inventory keys stay in the program, never in the silhouette response.
index = root/'src/things/crafting-interface/solids.ts'
entries = [f"  '{key}':'{hashlib.sha256(key.encode()).hexdigest()[:12]}'" for key, _, _ in rows
           if key not in ['wooden-spoon','cable-clip','bike-tail-light']]
index.write_text('// Generated by solids.py\nexport const solids:Record<string,string>={\n'+',\n'.join(entries)+'\n}\n')
