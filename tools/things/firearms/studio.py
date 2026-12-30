"""Exterior silhouettes only. Run python3 tools/things/firearms/studio.py to write recipes."""
from pathlib import Path
import hashlib
import json
import math

HERE = Path(__file__).resolve().parent
GUNS = dict(ridge=(1098.55,185,65,3039), field=(1155.7,190,62,3005),
            club=(939.8,162,54,2223), duty=(189,139,34,695),
            watch=(800,275,85,2900), compact=(185,128,34,670))
PACKS = dict(ridge=(90,65,28,100), club=(60,45,32,80), duty=(110,32,22,79),
             watch=(175,70,27,120), compact=(100,32,22,60))
BANDS = ['hill','shell','rim','short','patrol']
COLOURS = dict(olive='525843', black='24272a', charcoal='393e43', walnut='70452f',
               maple='996d45', web='454744', steel='93989c', coat='272c32', shadow='111417',
               **dict(zip(BANDS,['bc8335','ae3d36','e1d8b5','53789c','64734b'])))
REGIONAL = 'https://www.siu.on.ca/en/directors_report_details.php?drid=3741'
URL = dict(ridge='https://ruger.com/products/americanRifleGenII/specSheets/46930.html',
           club='https://ruger.com/products/1022Standard/specSheets/1103.html',
           field='https://www.winchesterguns.com/content/dam/winchester-repeating-arms/support/print-catalogs/2014/2014-winchester-repeating-arms-catalog.pdf#page=6',
           duty='https://us.glock.com/en/products/law-enforcement/pistols/g45-mos',
           compact='https://us.glock.com/en/products/law-enforcement/pistols/g19-gen5',
           watch='https://www.coltcanada.com/products/c8a4/')
MODELS = {**GUNS, **{'box-'+k:v for k,v in PACKS.items()},
          **{k+s:(16,12,8,m) for k,m in zip(BANDS,[20,40,3,10,12]) for s in ('','-spent')},
          'holster':(220,165,55,210),'short-case':(285,210,85,700),
          'long-case':(1180,344,120,2600),'key':(60,25,5,20)}
Q = [0,0,0,1]


def bevel(a,b,c,d,r):
    if not r:
        return [(a,b),(c,b),(c,d),(a,d)]
    return [(a+r,b),(c-r,b),(c,b+r),(c,d-r),(c-r,d),(a+r,d),(a,d-r),(a,b+r)]


def design(key, level):
    L,H,W,mass = MODELS[key]
    parts, sockets, pieces = {}, [], []
    gun = key in GUNS
    side = key in ('duty','compact')
    gx,gy = (37,49) if side else (225,113) if key=='watch' else (310,H-76) if gun else (L/2,H/2)
    def xyz(x,y,z=0):
        return [(-z if key.endswith("-case") else z)/1000,(y-gy)/1000,(x-gx)/1000]
    def socket(name,part,x,y,z=0,size=(12,12,12)):
        sockets.append(dict(id=name,part=part,center=xyz(x,y,z),size=[v/1000 for v in size],rotation=Q))
    def poly(part,colour,points,width,z=0,solid=True):
        xs,ys = zip(*points)
        a,b,c,d = min(xs),min(ys),max(xs),max(ys)
        p = parts.setdefault(part,dict(id=part,parent=None,slots=['finish'],anchor='free',
            mass=1,status='solid',intact=part,replacement=None,pivot=xyz((a+c)/2,(b+d)/2,z),shapes=[]))
        if solid:
            p['shapes'].append(dict(id='zone-'+str(len(p['shapes'])),type='box',rotation=Q,
                center=xyz((a+c)/2,(b+d)/2,z),size=[width/1000,(d-b)/1000,(c-a)/1000]))
        pieces.append((part,colour,points,width,z))
    def block(part,colour,a,b,c,d,width,r=0,z=0,solid=True):
        poly(part,colour,bevel(a,b,c,d,0 if level==2 else r),width,z,solid)
    def trim(part,colour,a,b,c,d,width):
        if level==0:
            block(part,colour,a,b,c,d,width,0,0,False)
    if gun:
        f = 'frame'
        if side:
            outline = ([(6,6),(11,0),(44,0),(53,7),(67,78),(L-5,78),(L,94),(0,94),(12,78),(17,71)]
                       if key=='compact' else [(4,0),(50,0),(66,86),(L-6,86),(L,103),(0,103),(13,86),(19,78)])
            poly(f,'black',outline,W-4)
            block('front','charcoal',100,H-51,L-1,H-34,24,3)
            block('action','coat',2,H-35,L,H-5,W-.5 if level==0 else W,4)
            block('magazine','shadow',8,0,46,7,32,2)
            block('action','black',10,H-6,24,H,17,1)
            if level<2:
                poly(f,'black',[(54,51),(94,51),(106,H-46),(99,H-46),(90,57),(55,57)],14,solid=False)
                block(f,'charcoal',19,12,46,69,31,6,solid=False)
                for i in range(7):
                    trim('action','shadow',13+i*4,H-30,15+i*4,H-10,W+.0)
                for i in range(9):
                    trim(f,'black',21,17+5*i,43,19+5*i,32)
                trim('action','steel',45,H-10,149,H-9,W)
            mx,my,ax,ay = 27,4,90,H-22
        elif key=='watch':
            poly(f,'black',[(0,40),(31,40),(124,139),(200,146),(206,219),(0,233)],66)
            block(f,'charcoal',173,141,594,244,W-.5 if not level else W,11)
            poly(f,'black',[(171,43),(222,37),(268,155),(206,156)],44)
            poly('magazine','coat',[(331,16),(405,0),(372,94),(368,151),(295,151),(300,81)],40)
            block('front','coat',553,184,L,212,28,4)
            block('action','shadow',208,238,546,H,43,5)
            if level<2:
                block('front','black',752,177,L,219,42,4)
                block(f,'coat',4,44,21,223,69,5)
                for i in range(12):
                    trim(f,'shadow',395+i*15,152,402+i*15,227,W)
                for i in range(14):
                    trim('action','steel',222+i*21,264,234+i*21,273,48)
                for i in range(3):
                    trim('magazine','black',332+i*12,33,337+i*12,132,43)
            mx,my,ax,ay = 336,117,300,250
        else:
            wood = dict(ridge='olive',field='walnut',club='maple')[key]
            end = 381 if key=='field' else 748 if key=='ridge' else 674
            shape = [(0,0),(40,5),(199,H-85),(261,H-94),(296,H-110),(330,H-70),
                     (end-28,H-63),(end,H-48),(end,H-32),(340,H-32),(269,H-47),
                     (211,H-23),(63,H-26),(0,H-41)]
            if key=='club':
                shape[2:6]=[(155,65),(204,67),(258,52),(299,49),(367,66),(446,85)]
            if key=='field':
                shape[2:6]=[(190,83),(252,83),(289,74),(326,113)]
            poly(f,wood,shape,W-5)
            block('front','coat',368,H-35,L,H-12,24,4)
            block(f,'black',0,0,19,H-38,W,6)
            if key=='field':
                block('magazine','shadow',371,H-62,880,H-36,24,6)
                block('action',wood,584,H-87,817,H-27,W-.5 if not level else W,13)
                block(f,'coat',372,H-70,566,H,51,10)
                for i in range(13):
                    trim('action','shadow',610+i*14,H-79,614+i*14,H-36,W)
                mx,my,ax,ay=500,H-52,701,H-60
            else:
                block('action','coat',345,H-39,544,H,44,8)
                block('magazine','shadow',405,H-(93 if key=='ridge' else 73),493,H-60,37,5)
                if level<2 and key=='ridge':
                    poly('action','steel',[(372,H-23),(381,H-24),(356,H-67),(342,H-68)],W)
                mx,my,ax,ay=443,H-65,385,H-21
            if level<2:
                block('front','black',L-35,H-37,L,H-9,31,4)
                poly(f,'shadow',[(313,H-69),(338,H-105),(385,H-104),(402,H-61),
                                 (393,H-61),(378,H-97),(345,H-97),(321,H-63)],17,solid=False)
                trim('front','steel',575,H-17,L-28,H-15,25)
                trim('action','steel',396 if key!='field' else 608,H-15 if key!='field' else H-37,
                     510 if key!='field' else 790,H-12 if key!='field' else H-35,46 if key!='field' else W)
                for i in range(8):
                    trim(f,'charcoal' if key=='ridge' else 'walnut',270+i*7,H-83,273+i*7,H-58,W-4)
        socket('grip',f,gx,gy)
        socket('front','front',L,H-42 if side else 198 if key=='watch' else H-24)
        socket('action','action',ax,ay)
        if key in PACKS:
            l,h,w,_=PACKS[key]
            socket('magazine',f,mx,my,0,(w,h,l))
            if level<2:
                a,b = (12,6) if side else (300,144) if key=='watch' else (405,H-64)
                block(f,'shadow',a,b,a+(32 if side else 69),b+4,26,solid=False)
        socket('support','action' if key=='field' else f,gx+(0 if side else 320 if key=='watch' else 400),
               gy if side else 146 if key=='watch' else H-(86 if key=='field' else 61))
        socket('case',f,L/2,H/2)
        socket('holster',f,gx,gy)
        parts['action']['pivot']=xyz(ax,ay)
        parts['magazine']['pivot']=xyz(mx,my)
    elif key.endswith('-case'):
        big = L>500
        rim = 10 if big else 20
        front = 8 if big else 15
        edge = 8 if big else 10
        wall = [(0,front,L,front+edge),(0,H-edge,L,H),
                (0,front+edge-.1,rim,H-edge+.1),(L-rim,front+edge-.1,L,H-edge+.1)]
        block('tray','charcoal',0,front,L,H,8,7,-W/2+4)
        for a,b,c,d in wall:
            block('tray','black',a,b,c,d,W/2-7.9,2,-W/4+3.95)
        block('lid','charcoal',0,front,L,H,9 if level<2 else W/2-.1,7,W/2-4.5 if level<2 else W/4+.05)
        if level<2:
            for a,b,c,d in wall:
                block('lid','charcoal',a,b,c,d,W/2-9,2,W/4-4.4)
        block('latch','steel',L/2-17,front-2,L/2+17,front+5,24,3)
        parts['lid']['pivot']=xyz(L/2,H,W/2)
        for x in ([L/2-180,L/2+180] if big else [L/2]):
            if level==2:
                block('tray','web',x-52,0,x+52,front+1,15,0,-14)
            else:
                poly('tray','web',[(x-52,front+1),(x-52,3),(x-48,0),(x+48,0),
                     (x+52,3),(x+52,front+1),(x+45,front+1),(x+45,4),(x-45,4),(x-45,front+1)],15,-14)
        if not level:
            for x in (14,L-32):
                block('lid','black',x,24,x+18,H-20,4,3,W/2-2.1,False)
            block('tray','web',rim,front+edge,L-rim,H-edge,3,4,-W/2+9,False)
        socket('case','tray',L/2,(front+H)/2)
        socket('grip','tray',L/2-(180 if big else 0),2,-14)
        if big:
            socket('support','tray',L/2+180,2,-14)
    elif key=='holster':
        poly('shell','web',[(0,31),(27,0),(L,0),(L,H),(27,H),(0,121)],10,-22.5)
        block('shell','black',0,37,12,120,45,4,5)
        for y in (16,135):
            block('shell','black',10,y,162,y+12,45,3,5)
        poly('shell','charcoal',[(5,45),(33,16),(164,16),(137,78),(171,147),(29,147),(5,120)],9,23)
        block('shell','web',186,0,201,H,12,3,-12)
        socket('holster','shell',L/2,H/2)
    elif key=='key':
        block('bow','steel',0,8,55,17,4,2)
        block('bow','olive',36,0,L,H,W,6)
        trim('bow','shadow',45,10,52,15,W)
        socket('grip','bow',48,12)
    elif key.startswith('box-'):
        block('magazine','coat',0,2,L,H-2,W-2,6)
        block('magazine','black',0,0,9,H,W,2)
        if level<2:
            for i in (0.31,0.68):
                block('magazine','charcoal',15,H*i,L-6,H*i+3,W,1,solid=False)
        socket('grip','magazine',L/2,H/2)
    else:
        band=key.split('-')[0]
        block('token','charcoal' if '-' in key else 'steel',0,0,L,H,W-1,3)
        block('token',band,2,1,6,11,W-.3 if '-' in key else W,1,solid=False)
        for i in range(BANDS.index(band)+1):
            block('token','black',7+i*1.5,2,7.7+i*1.5,10,W-.3 if '-' in key else W,solid=False)
        if '-' in key:
            for y in (4,7):
                poly("token","web",[(1,y),(15,y),(1,y+1)] if level==2 else bevel(1,y,15,y+1,0),W,solid=False)
        socket('grip','token',8,6)
    if gun:
        separate=PACKS.get(key,[0])[-1]
        for part in parts.values():
            part['mass']=(separate if part['id']=='magazine' else (mass-separate)/3)/1000 if separate else mass/4000
    else:
        for part in parts.values():
            part['mass']=mass/1000/len(parts)
    return parts,sockets,pieces,xyz


def recipes():
    for key,(l,h,w,_) in MODELS.items():
        parts,sockets,_,_=design(key,0)
        bounds=[w/1000,h/1000,l/1000]
        family=key.removeprefix('box-')
        recipe=dict(version=1,item='firearms',model=key,origin='grip',reference='campus-bench',
            seed=37,budget='small' if l<=500 else 'prop',
            inputs=[dict(path='../'+p,sha256=hashlib.sha256((HERE/p).read_bytes()).hexdigest())
                    for p in ('studio.py','export.py')],
            sources=[dict(date='2026-12-26',url=URL.get(family,REGIONAL),dimensions=bounds)],
            variants=[dict(id='base',tint={},outputs=[f'base-l{i}.glb' for i in range(3)])],
            levels=[dict(bounds=bounds,maxInstances=12,eligible=i==0) for i in range(3)],
            parts=list(parts.values()),slots=[dict(id='finish')],sockets=sockets,joints=[],clips=[])
        folder=HERE/key
        folder.mkdir(exist_ok=True)
        (folder/'recipe.json').write_text(json.dumps(recipe,indent=2)+'\n')
        (folder/'build.py').write_text('import runpy, pathlib\nrunpy.run_path(str(pathlib.Path(__file__).resolve().parents[1]/"export.py"))\n')


if __name__=='__main__':
    recipes()
