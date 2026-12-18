"""Parametric Blender source for Waterloo. Run from the project root."""
import bpy, os, math, random, sys
from math import sin,cos,pi,sqrt
from mathutils import Vector,Matrix
from pathlib import Path

ROOT=Path.cwd()
OUT=ROOT/'public'/'assets'
OUT.mkdir(exist_ok=True,parents=True)
TAU=pi*2
rng=random.Random(423495)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.scene.unit_settings.system='METRIC'
def xyz(p):
    return (p[0],-p[2],p[1])
def linear(c):
    return tuple(((a/255+.055)/1.055)**2.4 if a>10 else a/3294.6 for a in [(c>>16)&255,(c>>8)&255,c&255])
def rgb(c,v=1):
    return tuple(max(0,min(1,a*v)) for a in linear(c))+(1.,)
def export(name):
    bpy.ops.export_scene.gltf(filepath=str(OUT/(name+'.glb')),export_format='GLB',
        export_yup=True,export_materials='EXPORT',export_animations=False,export_texcoords=True,
        export_normals=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_attributes=True)
    if os.environ.get('BLEND_OUT'):
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(os.environ['BLEND_OUT'])/(name+'.blend')),compress=True)
    print(name,(OUT/(name+'.glb')).stat().st_size,flush=True)

class Build:
    def __init__(self):
        self.verts=[];self.faces=[];self.colors=[];self.weights=[];self.groups=[];self.smooth=[]
        self.origin=Vector((0,0,0));self.matrix=Matrix.Identity(3)
        self.bone='Root';self.slot=0
    def vert(self,p,c,v=1,bone=None):
        q=Vector(p)
        if callable(bone or self.bone):w=(bone or self.bone)(*q)
        else:w=bone or self.bone
        self.weights.append({w:1} if isinstance(w,str) else w)
        self.groups.append(self.slot)
        self.verts.append(xyz(self.matrix@q+self.origin))
        self.colors.append(rgb(c,v))
        return len(self.verts)-1
    def face(self,idx,smooth=True):
        self.faces.append(idx);self.smooth.append(smooth)
    def rings(self,rings,n=16,closed=True,smooth=True):
        for lo,hi in zip(rings,rings[1:]):
            for i in range(n):
                j=(i+1)%n
                self.face([lo[i],hi[i],hi[j],lo[j]],smooth)
        if closed:
            self.face(rings[0],False);self.face(rings[-1][::-1],False)
    def loft(self,rows,c,n=20,noise=0,bend=None,power=1):
        rings=[]
        for k,row in enumerate(rows):
            y,x,z,rx,rz=row[:5];v=row[5] if len(row)>5 else 1
            ring=[]
            for j in range(n):
                a=TAU*j/n
                f=1+noise*(.48*sin(a*7+y*7)+.37*sin(a*13+y*17)+.22*cos(a*4-y*21))
                def sp(t):return math.copysign(abs(t)**power,t)
                pos=[x+rx*sp(cos(a))*f,y,z+rz*sp(sin(a))*f]
                shade=v
                if bend:pos,shade=bend(k,a,pos,shade)
                ring.append(self.vert(pos,c,shade))
            rings.append(ring)
        self.rings(rings,n)
    def oval(self,center,radii,c,n=14,m=9,tilt=0,shade=1):
        x,y,z=center;w,h,d=radii
        def adjust(k,a,p,v):
            u,t=p[0]-x,p[1]-y
            p[0]=x+u*cos(tilt)-t*sin(tilt);p[1]=y+u*sin(tilt)+t*cos(tilt)
            return p,v
        rows=[]
        for i in range(m+1):
            a=-1.54+3.08*i/m
            rows.append((y+h*sin(a),x,z,w*cos(a),d*cos(a),shade*(.82+.18*sin(a))))
        self.loft(rows,c,n,bend=adjust)
    def box(self,x,y,z,w,h,d,c,bevel=0):
        if bevel:
            r=min(bevel,w*.42,h*.42,d*.42)
            self.loft([(y-h/2,x,z,w/2-r*.56,d/2-r*.5,.75),(y-h/2+r,x,z,w/2,d/2,.92),
                       (y+h/2-r,x,z,w/2,d/2),(y+h/2,x,z,w/2-r*.56,d/2-r*.5)],c,16,power=.28)
        else:
            base=[]
            for yy in [-1,1]:
                base.append([self.vert((x+w*i/2,y+h*yy/2,z+d*j/2),c,1 if yy==1 else .86) for i,j in [(1,1),(-1,1),(-1,-1),(1,-1)]])
            self.rings(base,4,True,False)
    def line(self,p,q,r,c,n=7,end=None,fac=1):
        a=Vector(p);b=Vector(q)
        axis=(b-a).normalized()
        if axis.length<1e-5:return
        u=axis.cross(Vector((0,1,0)) if abs(axis.y)<.91 else Vector((1,0,0))).normalized()
        v=u.cross(axis)
        rings=[]
        for center,radius in [(a,r),(b,r if end is None else end)]:
            rings.append([self.vert(center+radius*(u*cos(i*TAU/n)+v*sin(i*TAU/n)),c,fac) for i in range(n)])
        self.rings(rings,n)
    def path(self,points,r,c,n=6):
        for a,b in zip(points,points[1:]):self.line(a,b,r,c,n)
    def obj(self,name,skinned=False):
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata(self.verts,[],self.faces);mesh.update()
        mesh.polygons.foreach_set('use_smooth',self.smooth)
        ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob)
        attr=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        attr.data.foreach_set('color',[q for c in self.colors for q in c])
        mesh.color_attributes.active_color=attr
        if skinned:
            slot=mesh.attributes.new(name='_PART',type='FLOAT',domain='POINT')
            slot.data.foreach_set('value',self.groups)
            groups={}
            for i,data in enumerate(self.weights):
                for k,v in data.items():
                    if v<=.0001:continue
                    if k not in groups:groups[k]=ob.vertex_groups.new(name=k)
                    groups[k].add([i],v,'REPLACE')
        return ob

def shift(k1,k2,y,low,hi):
    t=min(1,max(0,(y-low)/(hi-low)))
    return {k1:1-t,k2:t}

def character(style='student'):
    npc=style!='student'
    slim=style in ('reader','scholar','barista')
    short=style in ('runner','server','barista')
    bagged=style in ('student','pedestrian','scholar')
    capped=style in ('runner','server')
    apron=style in ('server','barista')
    reset()
    b=Build()
    boneinfo={'Root':((0,0,0),None),'Hips':((0,.948,0),'Root'),'Spine':((0,1.023,0),'Hips'),
      'Chest':((0,1.271,0),'Spine'),'Head':((0,1.537,-.022),'Chest')}
    skin=0xc58a64; lip=0x8c483d; hair=0x241a17; coat=0xd96e34; cuff=0x994120
    pants=0x273445;seam=0x3c485a; leather=0x825239; shoe=0xeee8dc
    bag=0x273237;bagLight=0x3a4a4d; trim=0x151c23; zipc=0x949bab;ivory=0xf5ecd6
    n=12 if npc else 32
    if style in ('reader','runner','server'):shoe=0xb9a78a
    for sign,side in [(-1,'L'),(1,'R')]:
        t='Thigh'+side;s='Shin'+side;f='Foot'+side
        arm='Arm'+side;fore='Fore'+side;hand='Hand'+side
        boneinfo[t]=((sign*.096,.934,0),'Hips');boneinfo[s]=((sign*.1,.511,-.011),t)
        boneinfo[f]=((sign*.105,.1,.008),s)
        boneinfo[arm]=((sign*.192,1.464,-.006),'Chest')
        boneinfo[fore]=((sign*.251,1.16,.019),arm)
        boneinfo[hand]=((sign*.26,.892,-.041),fore)
        def leg(x,y,z):
            if y>.85:return shift(t,'Hips',y,.85,1.02)
            return shift(s,t,y,.455,.566)
        b.bone=leg;b.slot=2
        # Belt line, tapered jeans, knee darts, ripples and double turned hem.
        rows=[(.112,.109,.006,.052,.063,.72),(.135,.109,.006,.052,.064,1),(.148,.109,.007,.055,.067,.76),
              (.165,.109,.007,.056,.067,.95),(.176,.11,.009,.051,.057,.74),(.193,.109,.01,.059,.06,1.06),
              (.213,.11,.011,.052,.068,.81),(.27,.107,.019,.054,.066,.94),(.353,.104,.023,.065,.076,1.01),
              (.419,.102,.012,.064,.071,.9),(.453,.101,.008,.061,.071,.8),(.484,.101,.0,.069,.074,.92),
              (.506,.101,-.008,.068,.075,1.06),(.527,.101,-.008,.067,.071,.93),(.548,.099,-.006,.072,.08,1),
              (.59,.1,-.003,.07,.083,1),(.679,.099,.002,.08,.094,1.02),(.774,.096,.004,.09,.102,1),
              (.84,.087,.006,.093,.112,.87),(.886,.084,.005,.094,.108,.92),(.95,.078,.001,.09,.099,.8),
              (.987,.076,.0,.089,.098,.77)]
        def wrinkle(k,a,p,v):
            if k in (3,4,5,6,10,11,12,13,14,18):p[1]+=.011*sin(a*2+k*1.2)+.009*cos(a+sign*k)
            return p,v*(.965+.045*sin(a*4+p[1]*11))
        b.loft([(y,sign*x,z,w,d,v) for y,x,z,w,d,v in (rows if not npc else rows[::2])],pants,n,.035,wrinkle)
        b.loft([(.123,.109*sign,.006,.055,.067),(.131,.109*sign,.006,.057,.068),(.158,.109*sign,.006,.057,.068),(.163,.109*sign,.006,.054,.067)],seam,12 if npc else 24,.02)
        if not npc:
            b.path([(sign*(x+w+.0003),y,z+.008) for y,x,z,w,d,v in rows[3:-2]],.0012,0x727272,4)
            b.path([(sign*x,y,z) for x,y,z in [(.038,.914,.112),(.065,.845,.114),(.112,.826,.108),(.15,.85,.087),(.157,.924,.078)]],.0019,0x8e7259,4)
        b.slot=0;b.bone=f
        x=sign*.109
        b.loft([(.046,x,0,.049,.068),(.169,x,.005,.045,.052)],0xcec5b4,12)
        # Shaped sole and toe box with heel pull, laces and suede reinforcement.
        b.loft([(.006,x,-.057,.056,.139,.61),(.014,x,-.057,.062,.144),(.037,x,-.057,.062,.145),(.044,x,-.056,.061,.143,.85)],shoe,14 if npc else 28,power=.69)
        b.loft([(.04,x,-.056,.06,.141,.86),(.061,x,-.055,.06,.14),(.081,x,-.05,.059,.13),
                (.095,x,-.025,.056,.104),(.125,x,-.008,.054,.083),(.132,x,.002,.051,.074)],0xe0d9c8,16 if npc else 28,.017,power=.73)
        b.loft([(.08,x,.042,.057,.039),(.132,x,.041,.052,.04)],0x223239,14,power=.6)
        if not npc:
            for j in range(5):
                z=-.126+j*.016;y=.095+j*.008
                b.line((x-.031,y,z),(x+.031,y+.002,z-.004),.0035,ivory)
            for j in range(2):
                sx=x+sign*.058
                b.line((sx,.053,-.071+j*.021),(sx,.092,-.038+j*.021),.006,0x425057)
            b.box(x,.121,.082,.027,.041,.005,leather,.002)
        # Sleeves are continuous through the elbow and weighted to the clavicle.
        b.slot=1
        def sleeve(x,y,z):
            if y>1.405:return shift(arm,'Chest',.217-abs(x),-.012,.11)
            return shift(fore,arm,y,1.099,1.207)
        b.bone=sleeve
        rows=[(.883,.262,-.044,.041,.042,.75),(.952,.262,-.033,.048,.048,.9),(.964,.261,-.03,.055,.053,1),
              (.997,.261,-.027,.054,.053,.91),(1.02,.26,-.022,.059,.061,1.07),(1.047,.258,-.014,.056,.059,.82),
              (1.095,.253,-.002,.064,.07,1),(1.14,.251,.01,.061,.069,.91),(1.157,.252,.015,.063,.068,.82),
              (1.19,.251,.015,.073,.073,1.05),(1.227,.243,.012,.07,.077,.87),(1.27,.235,.009,.078,.077,.95),
              (1.35,.225,.001,.08,.086,1),(1.431,.21,-.004,.086,.092,1),(1.471,.193,-.005,.089,.099,1.04),
              (1.501,.183,-.007,.075,.087,1),(1.527,.163,-.006,.052,.063,.93),(1.535,.149,-.005,.028,.04,.9)]
        if short:
            b.slot=3
            b.loft([(y,x*sign,z,w*.807,d*.816,v) for y,x,z,w,d,v in rows[:13:2]],skin,n,.024)
            b.slot=1
            b.loft([(y,x*sign,z,w,d,v) for y,x,z,w,d,v in rows[10:]],coat,n,.023,wrinkle)
            b.loft([(y,sign*.244,.012,.075,.08) for y in [1.218,1.253]],cuff,n)
            b.bone=fore;b.slot=0
            if sign==1 and not apron:b.line((.262,.895,-.035),(.262,.934,-.033),.047,trim,10)
        else:
            if style=='varsity':b.slot=0
            b.loft([(y,sign*x,z,w,d,v) for y,x,z,w,d,v in (rows if not npc else rows[::2])],ivory if style=='varsity' else coat,n,.045,wrinkle)
            b.slot=1;b.bone=fore
            b.loft([(.887,.262*sign,-.043,.044,.046),(.896,.262*sign,-.042,.047,.048),(.941,.262*sign,-.034,.05,.051)],cuff,16)
            if style=='varsity':
                b.slot=0
                b.line((sign*.262,.908,-.036),(sign*.262,.92,-.035),.049,ivory,10)
        if not npc:
            b.line((.262*sign,.889,-.041),(.262*sign,.898,-.041),.046,0xe0b699,18)
            b.bone=sleeve
            b.path([(x*sign,y,z+d) for y,x,z,w,d,_ in rows[3:16]],.0016,0xb35529,4)
        b.slot=3;b.bone=hand;x=sign*.262
        b.loft([(.765,x,-.054,.025,.044,.89),(.808,x,-.05,.032,.049),(.856,x,-.043,.028,.042),
                (.9,x,-.04,.025,.033)],skin,12)
        if npc:b.oval((x-.006*sign,.758,-.054),(.026,.065,.043),skin,9,5)
        else:
            for j in range(4):
                u=-.088+j*.023
                ll=[.069,.083,.08,.066][j]
                b.line((x,.791,u),(x-.001*sign,.788-ll*.6,u-.005),.012,skin,8,.011)
                b.line((x-.001*sign,.788-ll*.6,u-.005),(x-.019*sign,.788-ll,u),.011,skin,8,.008)
            b.line((x-sign*.014,.844,-.068),(x-sign*.024,.80,-.109),.018,skin,8,.013)
            b.line((x-sign*.024,.80,-.109),(x-sign*.032,.768,-.117),.014,skin,8,.01)
    b.slot=2;b.bone='Hips'
    b.loft([(.856,0,.013,.15,.107),(.905,0,.012,.169,.117),(.997,0,.002,.162,.106)],pants,n)
    b.slot=1
    def torso(x,y,z):return shift('Spine','Chest',y,1.1,1.35)
    b.bone=torso
    def drape(k,a,p,v):
        p[1]+=(.013*cos(2*a)+.007*sin(3*a+k*.8))*(1 if p[1]<1.24 else .42)
        return p,v*(1+.045*sin(a*7+k*.65))
    b.loft([(.91,0,-.001,.183,.129,.75),(.932,0,-.002,.19,.133,.79),(.975,0,-.002,.189,.14,.92),
            (1.003,0,-.003,.198,.145,1.06),(1.032,0,-.006,.185,.133,.85),(1.076,0,-.004,.18,.138,1),
            (1.17,0,-.006,.175,.125,.92),(1.286,0,-.006,.197,.129,.96),(1.38,0,-.006,.216,.14,1),
            (1.433,0,-.006,.23,.139,.99),(1.48,0,-.007,.219,.124,.98),(1.513,0,-.004,.184,.107,.97),
            (1.538,0,-.004,.12,.09,.89),(1.549,0,-.003,.089,.076,.79)],coat,n+4,.041,drape,power=.92)
    b.bone='Chest'
    # Folded hood, neckline, cords and central zip.
    if bagged:
        b.loft([(1.355,0,.108,.087,.045,.56),(1.389,0,.113,.151,.068,.81),(1.43,0,.113,.17,.079,1),
                (1.485,0,.096,.162,.088,.83),(1.519,0,.07,.142,.098,.95),(1.541,0,.055,.124,.099,1.12),
                (1.56,0,.044,.101,.093,.99)],coat,n,.075,drape)
        b.loft([(1.489,0,-.018,.117,.103,.86),(1.52,0,-.022,.114,.111),(1.551,0,-.021,.092,.083)],cuff,n,.03)
        b.loft([(1.512,0,-.025,.092,.103),(1.543,0,-.024,.086,.092)],ivory,n)
    else:
        b.loft([(1.514,0,-.013,.102,.099,.67),(1.548,0,-.013,.088,.077,.92),
                (1.556,0,-.013,.081,.071,.69)],cuff,n)
        b.slot=0
        if style=='varsity':
            b.loft([(1.519,0,-.013,.112,.106),(1.561,0,-.013,.096,.091)],ivory,n)
            b.loft([(1.53,0,-.013,.111,.105),(1.543,0,-.013,.109,.104)],0xb79856,n)
            b.bone=torso
            for i in range(6):
                y=.997+i*.083
                z=-.15+.02*sin(i*.92)
                b.line((0,y,z+.01),(0,y,z-.006),.009,0xd8c7ab,7)
            b.bone='Chest'
            for side in [-1,1]:b.path([(-.103+side*.045,1.429,-.142),(-.103+side*.026,1.369,-.141),(-.103,1.422,-.141)],.007,ivory,5)
        if style=='reader':
            # Leather shoulder bag.
            b.slot=5;b.bone=torso
            b.path([(-.216,1.04,-.003),(-.127,1.132,-.121),(-.044,1.243,-.15),(.095,1.431,-.149),(.132,1.502,-.097),(.152,1.527,-.027),
                    (.136,1.49,.082),(.111,1.404,.114),(-.078,1.21,.127),(-.188,1.129,.096),(-.208,1.047,.018)],.016,bag,6)
            b.bone='Hips'
            b.box(-.208,.952,.072,.119,.213,.213,bag,.034)
            b.box(-.236,1.004,.072,.084,.146,.225,bagLight,.031)
            b.slot=0
            b.box(-.28,.977,.072,.018,.042,.039,0xc79d51)
        if apron:
            b.bone=torso;b.slot=5
            b.loft([(.743,0,-.078,.203,.093),(1.006,0,-.064,.193,.119),(1.168,0,-.056,.186,.103)],bag,n,power=.637)
            b.box(0,1.242,-.165,.274,.344,.023,bag,.009)
            for side in [-1,1]:b.path([(side*.11,1.34,-.17),(side*.093,1.501,-.121),(side*.081,1.541,-.075)],.012,bag,5)
            b.slot=0
            b.box(-.046,1.348,-.182,.101,.044,.01,ivory)
            b.box(-.055,1.346,-.188,.064,.011,.004,0x383236)
    if not npc:
        b.bone=torso
        b.path([(0,.91,-.132),(0,1.004,-.15),(0,1.17,-.137),(0,1.284,-.142),(0,1.418,-.151),(0,1.512,-.134)],.004,cuff)
        b.bone='Chest'
        for s in (-1,1):
            b.path([(.05*s,1.523,-.127),(.041*s,1.469,-.147),(.049*s,1.344+s*.02,-.151)],.0038,0xe0d9c3)
            b.line((.049*s,1.34+s*.02,-.151),(.049*s,1.363+s*.02,-.151),.004,0x5a4537)
    b.slot=3
    b.loft([(1.479,0,-.013,.066,.062,.65),(1.537,0,-.016,.064,.063,.79),(1.606,0,-.022,.058,.062,.67),
            (1.654,0,-.028,.075,.078,.74)],skin,n)
    b.bone='Head'
    def face(k,a,p,v):
        if sin(a)<-.5 and k in (3,4,5,6):p[2]+=.006*cos(a*4)
        return p,v
    b.loft([(1.566,0,-.073,.028,.036,.69),(1.578,0,-.059,.05,.054,.86),(1.607,0,-.046,.075,.077,.94),
            (1.641,0,-.037,.084,.094,1.05),(1.68,0,-.036,.09,.098,1),(1.704,0,-.032,.089,.101,.92),
            (1.727,0,-.029,.089,.105,1),(1.766,0,-.023,.088,.099),(1.801,0,-.02,.075,.081),
            (1.827,0,-.021,.047,.057),(1.839,0,-.02,.018,.029)],skin,n,.008,face)
    for s in (-1,1):
        b.oval((s*.088,1.658,-.016),(.015,.035,.023),skin,10,7)
        if not npc:b.oval((s*.098,1.658,-.021),(.006,.019,.013),0xb06a4c,10,6)
        b.slot=0
        b.oval((s*.037,1.682,-.127),(.018,.006,.006),0xefe3cc,10,5,s*.055)
        b.oval((s*.036,1.682,-.132),(.006,.0065,.003),0x2d201d,9,6)
        b.line((s*.018,1.703,-.135),(s*.06,1.706,-.118),.005,hair,8,.004)
        b.line((s*.017,1.687,-.134),(s*.054,1.688,-.125),.0019,0x613d2b,6)
        b.slot=3
    b.loft([(1.643,0,-.131,.016,.008,.75),(1.653,0,-.139,.014,.017),(1.664,0,-.136,.011,.013),
            (1.702,0,-.129,.009,.005)],skin,12)
    b.slot=0
    b.path([(-.023,1.62,-.12),(0,1.617,-.127),(.023,1.62,-.12)],.0032,lip,7)
    b.oval((0,1.611,-.122),(.016,.004,.005),0xbd7557,9,5)
    b.slot=4
    b.loft([(1.602,0,.035,.065,.042,.6),(1.64,0,.03,.082,.067,.77),(1.684,0,.02,.093,.081,.8),
            (1.716,0,.0,.101,.103),(1.758,0,-.025,.107,.125),(1.796,0,-.026,.104,.122),
            (1.827,0,-.031,.09,.097),(1.846,0,-.033,.054,.063),(1.854,0,-.036,.02,.036)],hair,n,.06)
    for j in range(18 if npc else 52):
        a=2.4*j;r=.025+.073*sqrt(rng.random())
        x=cos(a)*r;z=sin(a)*r*1.15-.034
        y=1.814-3.92*r*r+.01*sin(a*4)+.008*rng.random()
        b.oval((x,y,z),(.022+rng.random()*.014,.031+rng.random()*.016,.04),rng.choice([0x241c19,0x2c211d,0x352721,0x1b1715]),8,5,-.7+.38*cos(a))
    if not npc:
        for j in range(42):
            a=j*TAU/42
            p=(.095*cos(a),1.751+.038*sin(a),-.034+.112*sin(a))
            b.line(p,(p[0]+.017,p[1]+.047,p[2]-.026),.009,hair,6,.002)
    if slim:
        b.slot=4
        for j in [-1,1]:
            b.oval((j*.084,1.678,.004),(.028,.102,.089),hair,10,8,j*.069)
            b.path([(j*.06,1.76,-.109),(j*.089,1.703,-.098),(j*.095,1.65,-.054),(j*.092,1.594,-.051)],.011,hair,6)
        if style=='reader':
            b.loft([(1.381,0,.134,.094,.055,.65),(1.417,0,.129,.129,.056),
                    (1.55,0,.057,.125,.104,.85),(1.702,0,.033,.102,.089,.99)],hair,20,.14,power=.74)
            for j in [-1,1]:
                b.oval((j*.096,1.548,-.011),(.025,.125,.052),hair,10,7,j*.13)
        else:
            b.oval((0,1.811,.066),(.074,.069,.082),hair,12,8)
            if not apron:
                b.loft([(1.396,0,.219,.016,.022,.63),(1.46,0,.223,.044,.048,.92),
                    (1.624,0,.172,.061,.061),(1.733,0,.159,.043,.043,.79),
                    (1.799,0,.119,.041,.041,.8)],hair,14,.15)
                b.line((0,1.784,.137),(0,1.766,.149),.044,trim,8)
        b.slot=0
        for side in [-1,1]:b.oval((side*.099,1.628,-.038),(.007,.009,.009),0xd9ad6c,7,4)
    if capped:
        b.slot=5
        b.loft([(1.726,0,-.016,.118,.141),(1.757,0,-.016,.129,.158),(1.81,0,-.012,.127,.141),
                (1.852,0,-.012,.107,.126),(1.88,0,-.021,.023,.028)],bag,16)
        b.oval((0,1.742,-.159),(.121,.013,.095),bag,16,5)
        b.slot=0
        b.box(0,1.794,-.173,.067,.034,.006,0xeae3ce)
    if style in ('varsity','reader','scholar'):
        b.slot=0
        for side in [-1,1]:
            cx=side*.038
            pts=[(cx+.031*cos(i*TAU/12),1.682+.023*sin(i*TAU/12),-.147+side*.008*cos(i*TAU/12)) for i in range(13)]
            b.path(pts,.0027,0x151619,4)
            b.path([(side*.066,1.69,-.14),(side*.092,1.69,-.084),(side*.101,1.675,-.006)],.003,trim,5)
        b.line((-.011,1.689,-.15),(.011,1.689,-.15),.003,trim,5)
    # A canvas daypack with a padded yoke, pocket, grab loop and reflector tab.
    if bagged:
        b.bone='Chest';b.slot=5
        for s in (-1,1):
            pts=[(s*.152,1.032,.13),(s*.202,1.15,.006),(s*.179,1.242,-.089),(s*.143,1.404,-.127),
                 (s*.145,1.484,-.097),(s*.142,1.524,-.032),(s*.147,1.521,.07),(s*.131,1.466,.139),(s*.112,1.414,.183)]
            for a,d in zip(pts,pts[1:]):
                b.line(a,d,.023,bag,9)
            b.box(.158*s,1.333,-.115,.047,.052,.026,trim,.006)
            if not npc:
                b.box(.158*s,1.336,-.129,.037,.013,.005,0x63686b,.002)
                b.line((s*.148,1.169,.15),(s*.17,1.052,.096),.008,trim,6)
        b.loft([(1.008,0,.195,.135,.083,.69),(1.023,0,.195,.17,.103,.91),(1.085,0,.196,.177,.108),
                (1.238,0,.197,.174,.104),(1.364,0,.2,.16,.094),(1.426,0,.193,.132,.079),(1.455,0,.192,.075,.064)],
               bag,n,.028,power=.56)
        b.path([(-.046,1.436,.192),(-.046,1.485,.19),(0,1.499,.19),(.046,1.485,.19),(.046,1.436,.19)],.009,trim)
        b.box(0,1.137,.29,.282,.194,.084,bagLight,.032)
        b.box(0,1.197,.336,.255,.015,.008,trim,.002)
        b.box(.087,1.178,.343,.009,.039,.006,leather,.001)
        b.box(0,1.321,.3,.081,.047,.008,0xb56a39,.004)
        b.slot=0
        b.box(0,1.324,.306,.057,.014,.003,0xf5c551)
        for j in range(3):b.box(-.017+j*.017,1.324,.309,.01,.011,.002,0x302524)
        if not npc:
            b.slot=5
            for s in (-1,1):
                b.path([(s*.164,1.037,.24),(s*.175,1.19,.241),(s*.161,1.332,.242),(s*.132,1.419,.244),(s*.076,1.444,.24),(0,1.45,.241)],.0042,trim)
                b.path([(s*.165,1.073,.244),(s*.173,1.198,.242),(s*.165,1.311,.243)],.0019,0x7f8a88)
            b.line((-.18,1.08,.202),(-.176,1.24,.203),.035,0x778e94,14,.034)
            b.line((-.176,1.24,.203),(-.173,1.26,.204),.034,0xacb7ae,14,.019)
            b.line((-.173,1.26,.204),(-.173,1.293,.204),.021,0x212725,14)
            b.line((-.175,1.05,.2),(-.175,1.174,.20),.041,bagLight,14,.044)
            b.line((-.175,1.17,.2),(-.175,1.18,.20),.045,trim,14)
            b.box(0,1.063,.337,.20,.008,.004,0xaeb9b4)
            b.line((.156,1.30,.249),(.161,1.34,.249),.005,zipc)
            b.box(.161,1.288,.248,.014,.042,.007,leather,.003)
            b.box(0,1.035,.287,.224,.029,.013,leather,.005)
    if slim:
        # Keep the skeleton lengths while tapering shoulder and waist dimensions.
        b.verts=[(x*(.896 if z>1.43 and z<1.58 else .835 if 1.024<z<1.322 else .924 if z>1.32 else .949),
                  y*(.86 if 1.03<z<1.275 else .946),z) for x,y,z in b.verts]
    if style=='varsity':
        b.verts=[(x*(1.103 if .872<z<1.54 else 1.021),y*(1.139 if .872<z<1.54 else 1.016),z) for x,y,z in b.verts]
    mesh=b.obj('Walker',True)
    armature=bpy.data.armatures.new('Student')
    rig=bpy.data.objects.new('Student',armature)
    bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active=rig
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(point,parent) in boneinfo.items():
        bone=armature.edit_bones.new(name)
        bone.head=xyz(point);bone.tail=Vector(xyz(point))+Vector((0,0,.07))
        if parent:bone.parent=armature.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    mod=mesh.modifiers.new('Armature','ARMATURE');mod.object=rig;mesh.parent=rig
    export(style)

def wordmark():
    reset()
    # The plinth defines the horizontal scale. Outlines use a common
    # cap height and the two separate sets of observed letter widths.
    def arc(x,y,rx,ry,a,b,n=12):
        return [(x+rx*cos(r),y+ry*sin(r)) for r in (a+(b-a)*i/n for i in range(n+1))]
    r=[(0,0),(0,100),(54,100),*arc(54,66,40,34,pi/2,-1.19,25)[1:],
        (100,0),(74,0),(50,32),(26,32),(26,0)]
    eye=[(26,51),(26,80),*arc(52,65.5,16,14.5,pi/2,-pi/2,22)]
    e=[(0,0),(0,100),(96,100),(96,80),(29,80),(29,61),(88,61),(88,41),(29,41),(29,20),(100,20),(100,0)]
    glyphs={
        'W':[[(0,100),(15,100),(31,33),(44,100),(56,100),(70,33),(85,100),
            (100,100),(80,0),(67,0),(50,64),(38,0),(25,0)]],
        'A':[[(0,0),(39,100),(58,100),(100,0),(78,0),(69,22),(30,22),(21,0)],
             [(35,41),(49,74),(63,41)]],
        'T':[[(0,100),(100,100),(100,80),(63,80),(63,0),(37,0),(37,80),(0,80)]],
        'E':[e], 'R':[r,eye],
        'L':[[(0,0),(0,100),(31,100),(31,20),(100,20),(100,0)]],
        'O':[arc(50,50,50,50,0,TAU,56)[:-1],arc(50,50,29.4,30.9,0,-TAU,48)[:-1]],
        'U':[[(0,100),(24,100),*arc(50,42,26,23,pi,TAU,22),(76,100),(100,100),*arc(50,42,50,42,TAU,pi,32)]],
        'N':[[(0,0),(0,100),(22,100),(75,38),(75,100),(100,100),(100,0),(80,0),(25,64),(25,0)]],
        'I':[[(0,0),(0,100),(100,100),(100,0)]],
        'V':[[(0,100),(25,100),(50,32),(75,100),(100,100),(61,0),(39,0)]],
        'S':[[(0,15),(16,31),(28,25),(40,21),(55,19),(64,20),(70,23),(71,28),(69,32),(61,36),(24,46),(14,51),
              (9,55),(5,61),(4,71),(7,81),(13,89),(24,96),(39,99),(53,100),(70,98),(83,94),(94,88),
              (80,71),(67,77),(54,80),(41,81),(32,79),(29,75),(30,69),(35,66),(49,62),(76,55),
              (89,49),(96,42),(99,34),(99,24),(96,17),(89,10),(81,5),(71,2),(58,0),(45,0),(31,2),(15,7)]],
        'Y':[[(0,100),(26,100),(50,60),(74,100),(100,100),(61,40),(61,0),(39,0),(39,40)]],
        'F':[[*e[:9],(29,0)]]
    }
    rows=[('WATERLOO',[(45,167),(164,249),(244,312),(325,389),(407,478),(496,552),(557,643),(651,737)],.91,.058,.048),
          ('UNIVERSITYOF',[(47,75),(87,116),(133,140),(155,186),(198,222),(237,264),(276,301),(315,322),
                          (335,361),(372,402),(443,476),(488,512)],.35,1.035,.037)]
    for name,spans,height,base,thickness in rows:
        curve=bpy.data.curves.new(name,'CURVE')
        curve.dimensions='2D'
        curve.fill_mode='BOTH'
        curve.extrude=thickness
        curve.bevel_depth=.002
        curve.bevel_resolution=1
        for letter,(left,right) in zip(name,spans,strict=True):
            for contour in glyphs[letter]:
                poly=curve.splines.new('POLY')
                poly.points.add(len(contour)-1)
                for q,(x,y) in zip(poly.points,contour):
                    q.co=((left+(right-left)*x/100-396.5)*.01119,base+height*y/100,0,1)
                poly.use_cyclic_u=True
        obj=bpy.data.objects.new(name,curve)
        bpy.context.collection.objects.link(obj)
        obj.rotation_euler.x=pi*.5
        bpy.context.view_layer.objects.active=obj
        obj.select_set(True)
        bpy.ops.object.convert(target='MESH')
        bpy.context.active_object.select_set(False)
    export('wordmark')
if __name__=='__main__':
    wordmark()
    if '--wordmark' in sys.argv:
        sys.exit(0)
    character()
    for style in ['pedestrian','reader','server','scholar','barista','varsity','runner']:character(style)
