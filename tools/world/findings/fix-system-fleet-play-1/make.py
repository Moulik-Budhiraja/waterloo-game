import sys,os
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(sys.argv[-1])/'tools'))
import vehicles,models
models.OUT=Path.cwd()/'public/assets'
os.environ['BLEND_OUT']=str(Path.cwd())
# Use the game's mesh builder and shader slots, with a shorter crown,
# sloping rear glass and swept lamps for the sale car.
from vehicles import (reset,Car,math,pi,cos,sin,white,glass,black,aluminum,metal,
                      yCheck,silverCol,grille,tire,cherry,tube)
def sedan(kind,near,visitor=False):
    reset()
    b=Car()
    wheels=[]
    sx=2.076/2.19
    sz=4.640/4.9019866
    estate=kind in (1,2)
    suv=kind==1
    length=[2.368,2.412,2.145,2.313][kind]
    width=[.907,.965,.88,.92][kind]
    high=[1.473,1.772,1.574,1.421][kind]
    base=[.944,1.089,.972,.917][kind]
    r=[.337,.375,.323,.349][kind]
    axle=[1.408,1.447,1.284][kind] if visitor else 1.35/sz
    waist=width-.064
    z1=-length;z2=length
    front=[-1.193,-1.265,-1.117,-1.29][kind]
    back=[1.97,2.185,1.942,1.937][kind]
    rf=[-.235,-.581,-.388,-.367][kind]
    rb=[.68,1.791,1.541,.784][kind]
    arch=r+.045
    def w(z):
        return width*(1-.035*(z/length)**2-.125*max(0,abs(z)/length-.842)**2/.158**2)+.024*math.exp(-((abs(z)-axle)*4)**2)
    def hood(z):
        hoodSlope=max(0,(front-z)/(length+front))
        return base+.04*(z/length)-(.088 if suv else .144)*hoodSlope**1.83-.073*(max(0,z/length-.906)/.094)**1.84
    def sill(z):
        u=abs(abs(z)-axle)
        if u<=arch:return r+math.sqrt(max(0,arch**2-u**2))
        return (.237 if suv else .169)+.071*(abs(z)/length)**5
    zs=[-length,-length+.055,-length+.12,-length+.253,-length+.465,front,-.965,-.737,-.2,.126,.667,.981,back,length-.281,length-.123,length-.054,length]
    zs.extend([.324,-.324,-.043])
    for side in (-1,1):
        n=16 if near else 9
        zs.extend(side*axle+arch*cos(i*pi/n) for i in range(n+1))
        zs.extend((side*axle-arch-.013,side*axle+arch+.013))
    zs=sorted(set(round(z,5) for z in zs))
    rings=[];b.slot=1
    for z in zs:
        v=w(z);h=hood(z);lo=sill(z)
        if min(z+length,length-z)<.011:v-=.021;h-=.021
        f=max(.035,h-lo)
        outline=[(0,h,1.18),(.597*v,h-.004,1.14),(.822*v,h-.022,1.026),
             (.925*v,h-.077*f,.91),(.982*v,h-.127*f,1.07),(v,h-.236*f,.88),
             (.992*v,h-.316*f,.947),(.995*v,h-.554*f,.773),(.98*v,lo+f*.109,.55),
             (.927*v,lo,.42),(0,lo,.05)]
        contour=outline+ [(-x,y,s) for x,y,s in reversed(outline[1:-1])]
        rings.append([b.vert((x,y,z),white,s) for x,y,s in contour])
    b.rings(rings,len(rings[0]))
    # Tapered upper cabin including separate windshield, rear glass and side pillars.
    def cabin(k):
        zf=front+(rf-front)*k;zb=back+(rb-back)*k
        x=waist-(.175 if not suv else .119)*k
        y=base+(high-base-.066)*k
        return x,y,zf,zb
    b.slot=2
    b.loft([(base-.101,0,(front+back)/2,waist-.011,(back-front)/2),
        (base+.018,0,(front+back)/2,waist-.005,(back-front)/2),
        (high-.096,0,(rf+rb)/2,waist-(.167 if not suv else .11),(rb-rf)/2+.037),
        (high-.045,0,(rf+rb)/2,waist-(.201 if not suv else .149),(rb-rf)/2-.058)],glass,48 if near else 16,power=.34)
    b.slot=1
    zh=(rf+rb)/2
    b.loft([(high-.082,0,zh,cabin(1)[0]+.019,(rb-rf)/2+.052,.77),
        (high-.027,0,zh,cabin(1)[0]-.016,(rb-rf)/2+.018),
        (high,0,zh,cabin(1)[0]-.101,(rb-rf)/2-.092),
        (high+.008,0,zh,cabin(1)[0]*.632,(rb-rf)/2-.184)],white,48 if near else 12,power=.49)
    for j in (-1,1):
        b.slot=1
        xx,yt,zf,zb=cabin(1)
        b.line((j*(waist-.043),base-.042,front+.016),(j*(xx-.03),yt,rf+.041),.055,white,7,.047)
        b.line((j*(waist-.077),base-.016,back-.093),(j*(xx-.035),yt,rb-.067),.117,white,8,.085)
        b.line((j*(waist-.086),base+.018,back-.251),(j*(xx-.044),yt,rb-.141),.085,white,7,.059)
        b.line((j*waist,base,front+.067),(j*waist,base+.049,back-.137),.042,white,7,.067)
        b.slot=3
        b.line((j*(waist+.014),base+.031,front+.078),(j*(waist+.014),base+.073,back-.179),.016,aluminum if kind!=3 else black,6)
        b.slot=0
        for z in ([.14,1.201] if estate else [.227,.991]):
            if z>rb-.15:continue
            b.line((j*waist,base+.04,z),(j*(xx+.022),yt-.007,z+.038),.061,black,7,.053)
        if near:
            b.slot=0
            for z in [front+.234,.209,back-.691]:
                h=hood(z)
                pts=[((w(z)*f+.011)*j,y,z+shift) for y,f,shift in [(h-.061,.97,0),(h-.134,.99,-.003),(.638,.993,-.025),(.376,.993,-.02),(.231,.97,.017)] if yCheck(y,sill(z))]
                b.path(pts,.0043,0x202425,4)
            b.line((j*(width-.015),.226,-axle+.405),(j*(width-.016),.249,axle-.401),.031,black,5)
            for z in [.033,back-.81]:
                b.slot=3
                b.box(j*w(z),hood(z)-.124,z,.061,.037,.184,silverCol(kind),.012)
            b.slot=0
            b.line((j*(waist-.03),base+.021,front+.22),(j*(width+.036),base+.121,front+.289),.049,black,7)
            b.slot=1
            b.oval((j*(width+.071),base+.132,front+.293),(.117,.073,.105),white,12,6)
            b.slot=2
            b.oval((j*(width+.071),base+.132,front+.387),(.087,.05,.017),glass,9,4)
            if suv:
                b.slot=3
                b.line((j*(xx-.083),high+.031,rf+.211),(j*(xx-.082),high+.033,rb-.184),.025,silverCol(kind),6)
        for ax in [-axle,axle]:
            b.slot=0
            # Upper wheel well only. The lower half of a full disc protrudes under the tread.
            panel=[(j*(width-.22),r+arch*sin(k*pi/24),ax+arch*cos(k*pi/24)) for k in range(25)]
            b.polygon(panel,grille,(j,0,0))
            if near:
                pts=[]
                for k in range(15):
                    a=pi*k/14;z=ax+arch*cos(a)
                    pts.append((j*(w(z)-.024),r+arch*sin(a),z))
                b.path(pts,.033 if suv else .018,black,6)
            start=len(b.verts)
            tire(b,width-.042 if visitor else 0,r,ax,j,near,kind)
            if visitor:
                wheels.append((start,len(b.verts)))
                continue
            # Centre the full-radius tread (-227 to +41 mm in the shared builder).
            track=1.547 if ax<0 else 1.563
            for i in range(start,len(b.verts)):
                x,y,h=b.verts[i]
                b.verts[i]=((j*track/2+(x+j*.093)*.205/.268)/sx,y,h)
            wheels.append((start,len(b.verts)))
    b.slot=0
    b.box(0,.25,0,(width-.24)*2,.174,2*length-.351,0x181818,.038)
    for f in [-1,1]:
        z=length*f
        b.slot=0
        b.box(0,.32,z,.92,.206,.055,grille,.028)
        b.box(0,.211,z,1.548,.065,.078,black,.021)
        b.slot=3
        b.box(0,.233,z+.046*f,1.13,.022,.021,metal)
        b.slot=0
        if f<0:

            b.polygon([(-.47,.743,z-.033),(.47,.743,z-.033),(.282,.514,z-.045),(-.282,.514,z-.045)],grille,(0,0,-1))
            b.box(0,.706,z-.048,.82,.063,.034,black,.012)
            b.slot=3
            b.box(0,.632,z-.064,.079,.071,.02,aluminum,.009)
            for j in [-1,1]:
                b.line((0,.518,z-.05),(j*.30,.528,z-.05),.012,metal,6)
                b.line((j*.30,.528,z-.05),(j*.48,.683,z-.05),.012,metal,6)
        else:
            b.box(0,base-.078,z,.134,.069,.017,metal)
            b.box(0,base-.201,z+.021,1.492,.015,.026,metal)
        b.slot=0
        b.box(0,.489 if f>0 else .364,z+f*.058,.346,.174,.019,0xdfe0d8)
        for k in range(6):b.box(-.123+k*.048,.492 if f>0 else .369,z+f*.073,.018,.056,.006,0x293550)
        for j in [-1,1]:
            if f==1:
                b.slot=0
                b.box(j*.562,.331,z,.217,.054,.047,cherry,.012)
                b.slot=3
                b.line((j*.546,.237,z-.08),(j*.546,.232,z+.084),.049,silverCol(kind),9)
                b.slot=0;b.line((j*.546,.232,z+.084),(j*.546,.232,z+.087),.037,black,9)
            else:
                b.slot=0;b.box(j*.625,.362,z,.226,.104,.066,black,.017)

            y=hood(z)-.097
            if f<0:
                b.slot=0
                b.polygon([(j*.32,.575,z-.05),(j*.428,.715,z-.05),(j*.791,.74,z-.017),(j*.688,.637,z-.032)],black,(0,0,-1))
                b.slot=4
                for n in range(6):
                    x=.426+n*.048
                    b.box(j*x,.637+.009*n,z-.054+n*.003,.04,.065-.006*n,.02,0xadc1d0,.006)
                b.line((j*.38,.595,z-.065),(j*.721,.656,z-.05),.014,tube,6)
                b.line((j*.721,.656,z-.05),(j*.84,.75,z+.262),.023,tube,6)
                continue
            b.slot=4
            b.path([(j*.45,y+.065,z+.04),(j*.718,y+.084,z+.04),(j*.754,y-.086,z+.04),(j*.514,y-.155,z+.041)],.029,cherry,8)
            b.slot=0
            b.box(j*.557,y,z,.371,.159,.041,0x532024 if f>0 else 0x272b30,.017)
            b.slot=4
            b.box(j*.551,y+.017,z+f*.026,.327,.074,.034,0xdd2629 if f>0 else 0x929eaa,.013)
            b.box(j*.558,y+.043,z+f*.047,.322,.018,.016,0xff453c if f>0 else tube)
            b.box(j*.679,y-.003,z+f*.05,.039,.084,.018,0xff453c if f>0 else tube)
            b.box(j*.731,y,z+f*.021,.029,.062,.028,0xff742f)
            b.slot=0
            b.line((j*.711,y+.026,z+f*.012),(j*(width-.075),y+.066,z-f*.223),.065,0x741e1c if f>0 else black,6,.035)
    if estate:
        b.slot=1
        b.box(0,high-.033,rb+.053,1.44,.058,.146,white,.014)
        b.slot=4
        b.box(0,high-.066,rb+.129,.526,.022,.012,cherry)
    if near:
        b.slot=0
        for j in [-1,1]:b.line((j*.322-.287,base+.012,front-.018),(j*.322+.287,base+.039,front+.017),.011,black,5)
    obj=b.finish(('sedan','utility','hatch','sport')[kind])
    wheel=obj.data.attributes.new(name='_WHEEL',type='FLOAT',domain='POINT')
    for number,(start,end) in enumerate(wheels,1):
        for i in range(start,end):wheel.data[i].value=number
    return obj
obj=sedan(0,True)
obj.name='fleet'
points=obj.data.vertices
for i,size in enumerate([2.076,4.640,1.416]):
    low=min(v.co[i] for v in points)
    high=max(v.co[i] for v in points)
    print('axis',i,low,high)
    for v in points:
        v.co[i]=(v.co[i]-low)*size/(high-low)-(size/2 if i<2 else 0)
# The asymmetric bumpers shift the bounding-box centre. Set each axle
# relative to the finished body.
ids=obj.data.attributes['_WHEEL'].data
for number in range(1,5):
    group=[v for v in points if ids[v.index].value==number]
    centre=(min(v.co.y for v in group)+max(v.co.y for v in group))/2
    for v in group:
        v.co.y+=(1.35 if number%2 else -1.35)-centre
# Lower the undertray to the no-load specification without moving the sills.
for v in points:
    if abs(v.co.x)<.72 and v.co.z<.155 and not ids[v.index].value:
        v.co.z=.125
models.export('fleet')
for kind,name in enumerate(['sedan','utility','hatch']):
    obj=sedan(kind,True,True)
    obj.name='visitor-'+name
    models.export(obj.name)
