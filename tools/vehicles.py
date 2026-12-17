"""Original low and high detail road vehicles. Run in Blender in the project directory."""
import sys, os, math
from pathlib import Path
sys.path.insert(0,str(Path.cwd()/'tools'))
from models import Build, reset, export, rgb, bpy, sin, cos, pi, TAU
from mathutils import Vector

black=0x171a20
rubber=0x202126
grille=0x111215
metal=0x888e95
aluminum=0xc3c7c9
white=0xffffff
glass=0x202c39
cherry=0xca161b
tube=0xeff3ff

class Car(Build):
    def finish(self,name):
        obj=self.obj(name)
        s=obj.data.attributes.new(name='_SURFACE',type='FLOAT',domain='POINT')
        s.data.foreach_set('value',self.groups)
        return obj
    def polygon(self,pts,c,normal,shade=1):
        order=[self.vert(p,c,shade) for p in pts]
        n=(Vector(pts[1])-Vector(pts[0])).cross(Vector(pts[-1])-Vector(pts[0]))
        self.face(order if n.dot(Vector(normal))>=0 else order[::-1],False)

def tire(b,x0,r,z,side,near,kind):
    j=side
    def p(x,y,off):return ((x0+x)*j,r+y,z+off)
    n=26 if near else 14
    b.slot=0
    b.line(p(-.227,0,0),p(.041,0,0),r,rubber,n)
    b.line(p(.041,0,0),p(.057,0,0),r,rubber,n,r*.913)
    b.line(p(.057,0,0),p(.066,0,0),r*.698,grille,n)
    if not near:
        b.line(p(.066,0,0),p(.069,0,0),r*.627,0x797f86,12)
        return
    b.slot=3
    b.line(p(.066,0,0),p(.074,0,0),r*.676,metal,n)
    b.line(p(.074,0,0),p(.077,0,0),r*.619,0x34353a,n)
    b.slot=0
    b.line(p(.077,0,0),p(.079,0,0),r*.465,0x636362,20)
    b.box(*p(.081,.006,.384*r),.013,.144,.062,0x973631,.009)
    b.slot=3
    spokes=[5,7,6,10][kind]
    for i in range(spokes):
        a=i*TAU/spokes
        def spokePoint(u,t):return p(.089,u*sin(a)+t*cos(a),u*cos(a)-t*sin(a))
        b.polygon([spokePoint(.02,-.029),spokePoint(r*.645,-.021),
           spokePoint(r*.647,.005),spokePoint(.074,.034),spokePoint(.033,.027)],aluminum,(j,0,0))
        if kind%2==0:
            b.line(spokePoint(.081,0),spokePoint(r*.609,.056),.011,aluminum,4,.009)
    b.line(p(.079,0,0),p(.098,0,0),r*.205,0x767a7d,14)
    b.line(p(.098,0,0),p(.102,0,0),r*.117,black,10)
    for i in range(5):
        a=TAU*i/5+.2
        b.line(p(.096,.052*sin(a),.052*cos(a)),p(.101,.052*sin(a),.052*cos(a)),.009,aluminum,5)
    b.slot=0

def sedan(kind,near):
    reset()
    b=Car()
    estate=kind in (1,2)
    suv=kind==1
    length=[2.368,2.412,2.145,2.313][kind]
    width=[.907,.965,.88,.92][kind]
    high=[1.473,1.772,1.574,1.421][kind]
    base=[.944,1.089,.972,.917][kind]
    r=[.337,.375,.323,.349][kind]
    axle=[1.408,1.447,1.284,1.404][kind]
    waist=width-.064
    z1=-length;z2=length
    front=[-1.193,-1.265,-1.117,-1.29][kind]
    back=[1.746,2.185,1.942,1.937][kind]
    rf=[-.398,-.581,-.388,-.367][kind]
    rb=[.927,1.791,1.541,.784][kind]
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
        (high-.045,0,(rf+rb)/2,waist-(.201 if not suv else .149),(rb-rf)/2-.058)],glass,32 if near else 16,power=.277)
    b.slot=1
    if near:
        b.slot=0
        b.box(0,base+.015,.28,waist*1.81,.062,back-.03,0x252930,.027)
        b.box(0,base+.055,front+.33,waist*1.77,.108,.39,0x30343a,.036)
        for side in (-.374,.374):
            for row in (.27, min(back-.39,1.26)):
                b.box(side,base+.113,row,.443,.228,.139,0x41464b,.055)
                for offset in (-.063,.063):
                    b.line((side+offset,base+.19,row),(side+offset,base+.27,row),.011,metal,6)
                b.box(side,base+.301,row,.227,.137,.103,0x343840,.043)
        def rim(t):return (-.374+.151*cos(t),base+.141+.137*sin(t),-.5-.061*sin(t))
        for i in range(18):b.line(rim(i*TAU/18),rim((i+1)*TAU/18),.018,black,6)
        b.line(rim(0),rim(pi),.026,black,6)
    b.slot=1
    zh=(rf+rb)/2
    b.loft([(high-.082,0,zh,cabin(1)[0]+.019,(rb-rf)/2+.052,.77),
        (high-.027,0,zh,cabin(1)[0]-.016,(rb-rf)/2+.018),
        (high,0,zh,cabin(1)[0]-.101,(rb-rf)/2-.092),
        (high+.008,0,zh,cabin(1)[0]*.632,(rb-rf)/2-.184)],white,24 if near else 12,power=.359)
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
            b.line((j*(width-.161),r,ax),(j*(width-.117),r,ax),arch,grille,18)
            if near:
                pts=[]
                for k in range(15):
                    a=pi*k/14;z=ax+arch*cos(a)
                    pts.append((j*(w(z)-.024),r+arch*sin(a),z))
                b.path(pts,.033 if suv else .018,black,6)
            tire(b,width-.042,r,ax,j,near,kind)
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
            b.box(0,base-.298,z-.009,.756,.211,.081,black,.038)
            b.box(0,base-.309,z-.046,.721,.168,.019,grille)
            b.slot=3
            for k in range(5):b.box(0,base-.366+k*.032,z-.058,.694,.009,.017,0x717379)
            b.box(0,base-.285,z-.069,.077,.068,.028,aluminum,.009)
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
    return obj
def yCheck(y,s): return y>s
def silverCol(k):return 0x6d6c6b if k==3 else 0xc4c8cc
if __name__=='__main__':
    for k in range(4):
        ob=sedan(k,True)
        export(ob.name)
