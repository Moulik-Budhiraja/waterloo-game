import type {Room} from './room.ts'
import {boxRing,inRing,local,type Pt} from './geo.ts'
import {BRICK,CARPET,TILE,PLASTER,BOARD,SLATS,STEEL,STONE,LIGHT,WOOD,UPHOLSTERY,tint,type V} from './mesh.ts'
import {amber,ink,ivory,silver,pi,half,teal,oak} from './furniture.ts'
import {bulletin} from './great-hall.ts'
import {desk,hanging,core,studyCluster} from './library.ts'
import {studyBooth,board} from './classroom.ts'
import {lifeCentre,lifeRing,lifeCurve,officeFall,loftClear} from './life-centre-plan.ts'
import {lifeRise,pacLanding} from './life-rises.ts'
import {onLanding} from './life-plates.ts'
import {east,expansionAngle as ea,inEast} from './union-plan.ts'
const light=0xf9f7ec,yellow=0xedc358,metal=0x414346,wall=0xd9d7d1,blonde=0xd7ae75
function table(r:Room,x:number,z:number,a=0,chair='black',study=false){
  const {m}=r
  r.prop('longTable',x,z,a)
  r.block(x,z,1.809,1.554,a,.946,false)
  for(const side of [-1,1])for(const sign of [-1,1]){
    const p=local(x,z,a,.478*sign,side*.623)
    r.prop('chair-'+chair,...p,a+(side===1?pi:0))
  }
  if(study)r.prop('laptop',...local(x,z,a,-.441,.101),a,.764)
}
function atm(r:Room,x:number,z:number,a:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.354,0,1.198,2.716,.477,0x8b1531)
    m.box(0,1.176,.17,1.037,1.641,.248,0x37383b,STEEL)
    m.box(0,1.474,.302,.744,.543,.036,0x151923)
    m.face(0,1.459,.325,.632,.42,0x83b9bf,23,0,[0,0,1,1])
    m.box(0,1.095,.454,.819,.091,.362,0x16171b)
    m.box(0,.831,.314,.698,.069,.037,0xbcbcb8)
    m.box(.291,1.176,.348,.117,.037,.043,0x95ef66,LIGHT)
    m.box(0,2.164,.317,.871,.073,.183,light,LIGHT)
    r.label('CIBC',0,2.443,.263,1.069,.439,0,0x99182d,ivory)
  })
  r.block(x,z,1.202,.993,a,2.765)
}
function storefront(r:Room,x:number,z:number,w:number,d:number,a:number,title:string,hue:number){
  const p=(u:number,v:number)=>local(x,z,a,u,v)
  r.divider(...p(0,d/2),w,a,wall,-.266*w,true,r.h,title)
  r.divider(...p(0,-d/2),w,a,wall)
  for(const u of [-1,1])r.divider(...p(u*w/2,0),d,a+half,wall)
  r.carpet(x,z,w-.062,d-.036,0xbdb6ab,a,TILE)
  desk(r,...p(.083*w,-d*.183),w*.573,a,title,hue)
  r.label(title,...[p(0,d/2+.116)[0],3.179,p(0,d/2+.116)[1]] as V,w*.891,.578,a,hue,ivory)
  for(const v of [0,1.124,2.248])r.bench('seat-grey',...p(w/2-.644,-.573+v),a-half)
  r.plant(...p(-w/2+.689,-d/2+.731))
  r.zone(title,x,z,w,d,a)
}
function bikeRoom(r:Room){
  const {m}=r
  r.zone('WUSA Bike Centre',-73.192,-7.501,18.899,17.877)
  m.box(-73.441,1.004,-14.451,7.354,.145,1.134,oak,WOOD)
  r.block(-73.441,-14.451,7.354,1.094,0,1.237)
  for(const x of [-76.582,-73.687,-70.664])m.box(x,.481,-14.519,.351,.961,.935,metal)
  m.box(-73.441,1.966,-15.118,7.518,1.441,.118,0x454747,STEEL)
  r.label('BIKE CENTRE',-73.519,2.837,-14.984,4.961,.585,0,0x183a59,ivory)
  for(let j=0;j<21;j++){
    const x=-76.692+j*.327
    m.post(x,1.877-j%3*.206,-14.988,.497,.025,silver,6)
    m.post(x,2.175-j%3*.206,-14.988,.19,.059,[0xa82318,0x365078,0x976c38][j%3],9)
  }
  for(let j=0;j<4;j++){
    const x=-76.457+2.608*(j%2),z=-11.611+3.257*(j>>1)
    m.frame(x,0,z,-.265,()=>{
      for(const s of [-1,1])for(let i=0;i<22;i++){
        const p=(k:number):V=>[s*.552+.347*Math.cos(k*pi/11),.367+.347*Math.sin(k*pi/11),0]
        m.tube(p(i),p(i+1),.027,.027,ink,5)
        if(i%2===0)m.tube([s*.552,.367,0],p(i),.005,.005,silver,3)
      }
      const c=[0xc5342c,0x315788,0xf6c540,0x93654b][j]
      const pts:V[]=[[-.553,.367,0],[-.224,.868,0],[.384,.828,0],[.552,.367,0],[-.068,.329,0]]
      for(const [a,b] of [[0,1],[1,2],[2,3],[0,4],[1,4],[2,4]])m.tube(pts[a],pts[b],.027,.027,c,6)
      m.box(-.243,.891,0,.283,.088,.157,ink)
      m.tube([.378,.831,0],[.348,1.041,0],.021,.021,silver)
      m.box(.359,1.038,0,.042,.044,.523,ink)
    })
    r.block(x,z,1.895,.632,-.265,1.179,false)
  }
}
export function basement(r:Room){
  const m=r.m
  bikeRoom(r)
  r.zone('Lower Atrium',-17.383,.029,23.741,16.921)
  r.zone('Study Lounge 0134',-55.529,2.581,20.194,18.171)
  for(const x of [-77.666,-67.612])r.divider(x,-10.394,14.814,half,wall,4.141,true,r.h,'BIKE CENTRE')
  for(const j of [-1,1])r.divider(-72.626,-10.395+j*7.415,10.027,0,wall,j>0?1.612:NaN)
  storefront(r,-44.856,-18.748,10.192,9.499,0,'Campus Physio',0x326878)
  storefront(r,-73.262,5.011,9.481,12.618,0,'WUSA Thrift',0x2a4a67)
  storefront(r,-36.654,3.441,12.777,11.704,half,'Student Health Pharmacy',0x2a6056)
  storefront(r,-37.614,28.39,11.149,8.653,pi,'Campus Dentist',0x326f7d)
  storefront(r,-16.801,-14.231,10.623,7.313,0,'CIBC',0x941630)
  for(let i=0;i<3;i++)atm(r,-9.471+1.431*i,-11.088,.167)
  for(let j=0;j<3;j++)r.shelf(-40.113+2.196*j,6.593,2,half,'market')
  for(let i=0;i<3;i++)r.shelf(-76.91+i*3.303,7.862,3,half,'market')
  for(const v of [-6.844,11.997])r.divider(-55.386,v,21.388,v<0?pi:0,wall,-6.226,true,r.h,'STUDY LOUNGE 0134')
  for(const x of [-66.048,-44.699])r.divider(x,2.574,18.893,x< -54?-half:half,0x9baf52,0,true,r.h)
  r.carpet(-55.343,2.477,21.472,18.842,0x7d685b)
  for(let i=0;i<10;i++)for(let j=0;j<9;j++){
    const x=-64.826+2.094*i,z=-5.92+j*2.083
    m.horizontal(x,.017,z,.857,.857,0xb5a194,CARPET)
    m.horizontal(x,.021,z,.383,.383,0x746559,CARPET)
  }
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)table(r,-62.011+i*4.482,-2.846+j*5.225,0,'black',i===j)
  for(const j of [-1,1])for(let i=-2;i<=2;i++){
    const x=-55.351+i*1.887,z=j<0?-5.914:11.145
    r.bench(j<0?'sofa-red':'sofa-blue',x,z,j<0?0:pi)
    m.box(x,2.191,z-j*1.96,1.628,.161,1.336,0xbcb4a3)
    m.box(x,2.127,z-j*1.96,.577,.021,1.032,0xe4eafa,LIGHT)
  }
  for(let j=0;j<4;j++)m.box(-55.413,3.264,-5.553+j*5.242,20.82,.541,.616,0x4c433e)
  r.zone('Lower Level Flex',-58.389,25.014,26.932,16.148)
  r.divider(-56.214,17.948,22.739,pi,wall,7.791,true,r.h,'LOWER LEVEL FLEX')
  r.divider(-43.542,24.971,15.567,half,wall,1.681,true,r.h)
  r.carpet(-56.127,24.737,25.559,13.599,0x776d66)
  for(let i=0;i<8;i++)r.prop('chair-yellow',-60.332+i*1.323,30.785,pi)
  r.label('SLC flock',-56.625,1.757,31.484,11.051,3.19,pi,ivory,ink,'art')
  m.box(-56.637,1.692,31.571,11.186,3.43,.126,wall)
  r.block(-56.627,31.571,11.172,.164,0,3.393)
  for(let i=0;i<4;i++){
    const x=-74.813,z=20.467+3.893*i
    r.pod(x,z);r.pod(x-5.352,z)
  }
  for(const x of [-29.848,-22.188,-13.551,-5.131])for(const z of [-7.287,4.699])r.column(x,z,0xbab6b0,.342,true)
  for(const x of [-4.338,-1.902,.521])r.bench('sofa-grey',x,-8.415)
  r.bench('vend',2.471,-5.06,-half);r.bench('drinks',2.471,-3.848,-half)
  r.patron('browse',-9.477,-9.591,2.768)
  r.patron('talk',-18.137,2.594,.487);r.patron('talk',-17.71,3.556,3.414)
  for(const [x,z] of [[-18.993,-1.476],[-10.102,.527]]){
    m.box(x,1.117,z,1.083,2.244,.152,dark)
    m.box(x,.06,z,1.227,.124,.863,dark)
    r.label('Campus posters 3',x,1.231,z+.086,1.005,1.884,0,ink,ivory,'art')
    r.block(x,z,1.147,.561,0,2.233)
  }
  for(const x of [-59.711,-54.171])core(r,x,-18.806,5.338,10.607,0,'SERVICES')
  bulletin(r,-57.349,-13.338,3.975)
  hanging(r,'Lower Atrium',-34.548,-6.076,-half,3.465,2.939)
}
const dark=0x232830
function wayfinding(r:Room,x:number,z:number,a:number,title:string,code:string){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.59,0,.633,.838,.074,0x232728)
    m.box(0,1.377,.043,.603,.013,.023,0xffce21)
    r.label(title,0,1.736,.046,.592,.219,0,0x202527,ivory)
    r.label('SLC '+code,0,1.265,.052,.576,.107,0,0x202527,ivory)
  })
}
function galleryOffices(r:Room){
  const {m,h}=r
  // North and south office wings are seven risers below the expansion.
  // They have their own stairs from the Great Hall and join on the east.
  const room=(name:string,x:number,z:number,w:number,d:number,a:number)=>{
    const f=(u:number,v:number)=>local(x,z,a,u,v)
    r.divider(...f(0,d/2),w,a,wall,w*.214,true)
    r.divider(...f(0,-d/2),w,a,wall)
    for(const s of [-1,1])r.divider(...f(s*w/2,0),d,a+half,0xdedbd1)
    r.carpet(x,z,w,d,0x616568,a)
    r.pod(x,z,a)
    r.bench('workstation',...f(-w/2+.875,-d/2+.851),a)
    m.frame(...[x,0,z,a] as const,()=>{
      m.box(0,2.493,0,1.619,.063,.346,0xfffae9,LIGHT)
      r.label(name,-.95,1.512,d/2+.103,1.635,.315,0,0x35373a,ivory)
    })
  }
  onLanding(r,officeFall,()=>{
    r.h=2.561
    room('2109',-71.882,21.673,6.453,8.059,0)
    room('2105   /   WUSA',-58.144,21.341,13.838,7.521,0)
    room('2102',-45.874,21.299,5.507,7.514,0)
    room('2118',-45.628,-26.323,5.133,7.374,0)
    for(const x of [-62.511,-53.8]){
      r.bench('workstation',x,18.58)
      r.bench('workstation',x+1.397,18.58)
    }
    for(const x of [-72.964,-70.145])r.bench('workstation',x,31.08,pi)
    for(const x of [-61.609,-58.289,-54.969])r.bench('seat-black',x,29.164,pi)
    for(let j=0;j<9;j++){
      const x=-73.649+j*3.56
      m.box(x,2.499,26.655,1.537,.066,.267,0xfff6df,LIGHT)
    }
    r.plant(-74.475,27.287,true,1.246)
    r.h=h
  })
  // The long return wall carries the student society notice boards.
  onLanding(r,officeFall,()=>{
    for(const [i,z] of [-8.412,-1.82,4.913,11.739].entries()){
      bulletin(r,-44.103,z,4.61,half,i)
      r.bench('seat-black',-43.653,z-.555,half)
      r.bench('seat-black',-43.653,z+.555,half)
      m.box(-43.533,2.486,z,.228,.055,2.681,0xfff4d8,LIGHT)
    }
  })
  for(const [i,z] of [-6.144,.242,6.628,13.014].entries()){
    studyBooth(r,-32.217,z,6.363,4.211,-half,['2136','2135','2134','2133'][i],i<3)
  }
  desk(r,-31.512,22.273,5.282,pi,'WUSA',0x527a87)
  r.zone('SLC study rooms',-32.121,3.332,13.546,26.033)
  r.zone('Student offices',-58.011,23.495,37.754,12.454)
}
function blackGold(r:Room){
  const {m}=r
  const u=0,v=0,w=14.938,d=10.867
  const rot=ea-half-.096
  const origin=east(-14.185,7.905)
  const pavilion=(x:number,z:number)=>local(...origin,rot,x,z)
  const center=pavilion(u,v)
  for(const s of [-1,1]){
    const z=v+d*s/2
    r.divider(...pavilion(u,z),w,rot+(s<0?pi:0),wall,s<0?5.813:-5.914,true,r.h)
    if(s===-1){
      for(let j=0;j<3;j++){
        const [x,t]=pavilion(u-5.238+3.856*j,z+.097)
        r.label('SLC flock',x,1.624,t,3.799,1.451,rot,light,dark,'art')
        r.label('SLC flock',x,1.624,t,3.799,1.451,rot+pi,light,dark,'art')
      }
    }else{
      const p=pavilion(u,z-.113)
      m.frame(p[0],0,p[1],rot,()=>{
        for(let j=0;j<6;j++){
          const x=-3.821+j*1.986
          m.box(x,1.886,0,1.921,3.639,.066,0x454542,UPHOLSTERY)
          m.box(x+.973,1.927,-.017,.016,3.642,.041,0xe8ffff,LIGHT)
          m.box(x,.058,0,1.942,.045,.081,0x68696a,STEEL)
        }
      })
    }
  }
  r.divider(...pavilion(u-w/2,v),d,rot-half,blonde,0,true,r.h,'BLACK & GOLD')
  r.divider(...pavilion(u+w/2,v),d,rot+half,wall,NaN,true,r.h)
  wayfinding(r,...pavilion(u-w/2-.138,v+1.632),rot-half,'Black & Gold Room','2144')
  r.carpet(...center,w,d,0x777470,rot)
  const [sx,sz]=pavilion(u+w/2-.19,v)
  m.frame(sx,0,sz,rot-half,()=>{
    m.box(0,1.821,0,d,3.643,.111,0xdad8d1,BRICK)
    m.box(0,2.156,.092,3.096,1.881,.079,ink)
    m.box(0,2.147,.141,3.004,1.794,.034,0xd8d5cb,PLASTER)
    m.box(0,3.067,.133,3.211,.13,.123,ink)
    for(const j of [-1,1]){
      m.box(j*2.163,2.313,.159,.167,.517,.192,ink)
      m.box(j*1.982,1.036,.129,.19,.333,.084,ink)
    }
    m.box(-2.445,.536,.321,1.616,1.088,.492,0x373738)
    m.box(-2.445,1.093,.318,1.669,.113,.523,blonde,WOOD)
  })
  r.block(...local(sx,sz,rot-half,-2.445,.314),1.651,.569,rot-half,1.197,false)
  for(let i=0;i<8;i++){
    const [x,z]=pavilion(u+(i-3.5)*1.812,v)
    m.box(x,3.563,z,.071,.132,10.219,0xfff8f1,LIGHT,rot)
    m.box(x,3.527,z,.047,.062,10.218,0xa6a4a1,STEEL,rot)
  }
  r.zone('Black & Gold Room',...center,w,d,rot)
}
export function gallery(r:Room){
  const {m}=r
  galleryOffices(r)
  // Seats on the outside of the arc look over the food hall.
  for(let i=0;i<6;i++){
    const t=-1.119+i*.141
    const [x,z]=east(...lifeCentre(25.779,t))
    if(r.fits(x,z,2.22,2.122,ea+t+half,.268,false))table(r,x,z,ea+t+half,'black',i===3)
  }
  for(const z of [-5.165,.116,5.397,10.678]){
    for(let j=0;j<3;j++){
      const x=-24.926+j*5.768
      if(z<0||!r.fits(x,z,3.116,2.747,.068,.365,false)||inEast(x,z)[1]<34.015&&inEast(x,z)[0]>-28.17)continue
      studyCluster(r,x,z)
    }
  }
  for(const v of [35.778,41.133,58.697,65.771])for(const u of [-19.658,-3.233]){
    const pos=east(u,v)
    if(r.fits(...pos,1.071,1.071,0,.334,false))r.column(...pos,0xc1c1b9,.347,true)
  }
  for(let z=-4.771;z<=62.358;z+=3.626)for(const u of [-22.265,-16.659,-11.053,-5.447]){
    const p=east(u,z)
    if(!r.inside(...p,1.374)||z>24.5&&z<33.264||z<16.214&&u< -7.581)continue
    m.box(p[0],3.619+lifeRise(u,z,2),p[1],2.063,.057,.153,0xfff9dc,LIGHT,ea)
  }
  for(let i=0;i<2;i++)studyBooth(r,-21.022+6.092*i,-10.246,6.063,5.218,0,'STUDY '+(i+1),true)
  for(let j=0;j<2;j++)r.bench('seat-yellow',...east(-8.941-j*1.217,28.453),ea)
  r.zone('Marketplace gallery',...east(-21.64,27.498),23.154,7.789,ea+.55)
  hanging(r,'MC   ↑',...east(-3.647,30.689),ea-half,3.437,3.392)
  hanging(r,'PAC   ↑',-25.043,-14.612,0,2.963,3.126)
  hanging(r,'Student Life Centre',...east(-5.645,25.119),ea+half,3.774,3.046)
  // Main circulation between the MC bridge and the older building.
  r.carpet(...east(-3.123,30.689),6.138,3.861,0x615e5a,ea)
  r.patron('browse',...east(-4.973,28.266),ea+half)
  // This room occupies the broad band on the other side of the upper foyer.
  onLanding(r,pacLanding,()=>blackGold(r))
}
function egg(r:Room,u:number,v:number,color:number,a=ea+half){
  const [x,z]=east(u,v),m=r.m
  m.frame(x,0,z,a,()=>{
    const arc=(i:number,j:number,shrink:number):V=>{
      const p=i*pi/18,t=(j/12-.5)*pi
      const scale=Math.max(.006,Math.sin(p))*(1-shrink)
      const y=.888-.609*Math.cos(p)
      return [.493*Math.sin(t)*scale,y,-.441*Math.cos(t)*scale+.395*Math.cos(p)-.018]
    }
    // Curved white shell and separate fabric lining.
    for(let i=0;i<18;i++)for(let j=0;j<12;j++){
      const draw=(d:number)=>[arc(i,j,d),arc(i,j+1,d),arc(i+1,j+1,d),arc(i+1,j,d)] as [V,V,V,V]
      m.quad(...draw(0),light,PLASTER)
      m.quad(...draw(.082).reverse() as [V,V,V,V],color,UPHOLSTERY)
      if(!j||j===11)m.tube(arc(i,j===0?0:12,.02),arc(i+1,j===0?0:12,.02),.027,.026,light,5)
    }
    m.post(0,.377,.105,.127,.404,color,18,.402,UPHOLSTERY)
    m.post(0,.318,.105,.058,.404,light,19,.409)
    for(let j=0;j<4;j++){
      const a=j*half+.762
      m.tube([Math.sin(a)*.278,.033,.079+.258*Math.cos(a)],[Math.sin(a)*.189,.347,.079+.152*Math.cos(a)],.031,.039,light,7)
    }
    m.post(0,.341,1.077,.144,.317,color===0x40474e?0xa22e30:color,18,.334,UPHOLSTERY)
    for(const s of [-1,1])m.box(s*.14,.174,1.087,.037,.378,.337,light)
  })
  // Sit on the cushion in the opening. The tapered back, unlike the
  // cushion, rises above eye level. Trace its curved rim at the widest
  // latitude so the player can approach over the footstool.
  r.seat(...local(x,z,a,0,.105),a)
  r.block(...local(x,z,a,0,.105),.756,.748,a,.504,false)
  const rim=(j:number)=>{
    const t=(j/8-.5)*pi
    return r.world(...local(x,z,a,.468*Math.sin(t),-.406*Math.cos(t)-.027))
  }
  for(let j=0;j<8;j++)r.barriers.line(rim(j),rim(j+1),.058,r.y+.278,r.y+1.465,true,r.l)
  r.barriers.circle(...r.world(...local(x,z,a,0,1.077)),.334,r.y-.081,.588,false)
}
function rug(r:Room,u:number,v:number,w:number,d:number){
  const {m}=r
  r.carpet(...east(u,v),w,d,0x999691,ea)
  for(let i=0;i<w-1;i++)for(let j=0;j<d-1;j++)if(r.rnd()<.467){
    const [x,z]=east(u+.5+i-w/2,v+.5+j-d/2)
    m.horizontal(x,.021,z,1,1,r.rnd()<.163?yellow:r.rnd()<.483?0x242526:0x434241,CARPET,ea)
  }
}
function tubeLights(r:Room,u:number,v:number,w:number,d:number,n:number){
  const {m}=r
  const pos=east(u,v)
  m.frame(pos[0],0,pos[1],ea,()=>{
    for(let j=0;j<n;j++){
      const a=(j+.5)*d/n-d/2
      m.box(0,4.076,a,w-.636,.056,.063,0xfff9e1,LIGHT)
      m.box(0,4.102,a+.442,w-.487,.081,.098,0xc3c3bd,STEEL)
    }
  })
}
function ovalLights(r:Room,u:number,v:number,w:number,h:number,angle:number,c:number){
  const {m}=r,p=east(u,v)
  m.frame(p[0],3.347,p[1],ea+angle,()=>{
    const q=(j:number,t:number):V=>[Math.sin(t)*.443+Math.sign(Math.sin(j*half+.274))*(w/2-.443),0,Math.cos(t)*.443+Math.sign(Math.cos(j*half+.274))*(h/2-.443)]
    for(let j=0;j<4;j++){
      const begin=half*j
      for(let i=0;i<8;i++)m.tube(q(j,begin+i*pi/16),q(j,begin+(i+1)*pi/16),.039,.039,c,6,LIGHT)
      const s=q(j,begin),left=q((j+3)%4,begin)
      m.tube(s,left,.039,.039,c,6,LIGHT);m.post(s[0],0,s[2],loftClear-3.332,.013,metal,4)
    }
    m.emitters.push([...m.world(0,0,0),w*.47,h*.43])
  })
}
function prayer(r:Room){
  const {m}=r
  const a=ea,center=east(-9.724,-23.215),w=12.64,d=22.781
  for(const j of [-1,1]){
    r.divider(...east(-9.724,-23.215+j*d*.5),w,j>0?a:a+pi,wall,j>0?-3.266:NaN,false,r.h)
    r.divider(...east(-9.724+j*w*.5,-23.215),d,a+half,wall,NaN,j===1,r.h)
  }
  r.zone('Multi-Faith Room',...center,w,d,ea)
  wayfinding(r,...east(-11.301,-11.696),a,'Multi-Faith Room','3250')
  m.frame(center[0],0,center[1],ea,()=>{
    for(let j=0;j<12;j++){
      const z=-10.183+j*1.785
      m.box(6.102,1.758,z,.097,3.516,1.765,0xe5e4dc,PLASTER)
      m.box(6.033,1.084,z,.023,1.317,1.717,0xede9dc)
      for(let i=0;i<7;i++)m.post(-5.512+i*1.69,3.377,z,.131,.116,light,8,.116,LIGHT)
    }
    m.box(0,3.584,0,w,.176,d,0xe1e0db,PLASTER)
    m.box(0,1.511,11.274,4.153,3.043,.103,0xf1f0e8,53)
  })
  r.carpet(...center,w,d,0x625e55,ea)
  for(let i=-7;i<=7;i++){
    const [x,z]=east(-9.724,-23.215+i*1.409)
    m.horizontal(x,.018,z,12.281,.021,0x908677,CARPET,ea)
  }
  for(let j=0;j<2;j++)core(r,...east(-21.558,-19.668-j*8.944),5.716,8.572,ea,'WASHROOMS',0xc9c5b9)
}
// The two banks of picture windows in the Nest overlook MC and QNC.
// The five light strips turn the corner with the grille at the perimeter.
function nest(r:Room){
  const {m}=r
  r.zone('The Nest',...east(-1.917,30.568),8.925,10.319,ea)
  rug(r,-1.869,30.449,8.827,10.398)
  tubeLights(r,-1.824,30.497,8.869,10.223,7)
  for(const [u,v] of [[-.531,33.94],[-5.268,34.208],[-.539,24.957]]){
    r.column(...east(u,v),0xdcdcd7,.341,true)
  }
  for(let j=0;j<4;j++)egg(r,-.536,27.361+j*1.389,0x434952,ea+half-.039)
  for(let i=0;i<3;i++)egg(r,-4.062+i*1.229,33.047,0x434952,ea-.036)
  const p=east(-6.291,31.821)
  m.frame(p[0],0,p[1],ea+half,()=>{
    m.box(0,.924,.278,3.964,.089,.512,blonde,WOOD)
    for(let i=0;i<3;i++)m.box((i-1)*1.841,.456,.278,.052,.91,.478,metal,STEEL)
    m.box(0,1.886,0,4.637,3.775,.061,blonde,WOOD)
  })
  r.block(...east(-6.017,31.821),3.957,.517,ea+half,.976,false)
  for(let j=0;j<3;j++)r.bench('seat-black',...east(-5.422,30.643+j*1.121),ea-half)
  hanging(r,'The Nest',...east(-3.032,25.781),ea+pi,2.934,2.517)
}
function curvedLounge(r:Room){
  const {m}=r
  const point=(a:number,d:number)=>east(...lifeCentre(d,a))
  r.zone('Lounge on 3',...point(-.56,24.011),8.556,27.533,ea-.56)
  m.slab(lifeRing([...lifeCurve(21.82,.201,-1.294,20),...lifeCurve(25.746,-1.294,.201,20)]),.014,0x6d6c68,CARPET)
  for(let j=0;j<=6;j++){
    const a=.157-j*.224
    ovalLights(r,...lifeCentre(23.331,a),2.088,2.723,a+.047,j%3===1?0xf08579:0xfff4e4)
    const [x,z]=point(a,24.989)
    m.post(x,.011,z,r.h,.122,0xb4b6b3,12,.122,STEEL)
    r.block(x,z,.242,.242,ea,r.h)
  }
  for(let i=0;i<3;i++){
    egg(r,...lifeCentre(24.114,.124-i*.074),0x63979e,ea+half+.109-i*.074)
    egg(r,...lifeCentre(23.931,-1.056-i*.078),0xe0bf5d,ea+half-1.076-i*.078)
  }
  for(let i=0;i<5;i++){
    const t=-.203-i*.143
    table(r,...point(t,23.193),ea+t+half,'black',i%2===0)
    const a=ea+t,p=point(t,27.18)
    if(!r.fits(...p,2.68,2.775,a,.221,false))continue
    for(const j of [-1,1])r.bench('sofa-red',...local(...p,a,0,j*1.039),a+(j===1?pi:0))
    r.prop('longTable',...p,a)
    r.block(...p,1.822,.883,a,.782,false)
  }
  hanging(r,'Lounge on 3',...point(-1.273,23.509),ea-1.273+pi,2.947,2.733)
}
export function lounge(r:Room){
  const {m}=r
  nest(r)
  const fullHeight=r.h
  r.h=loftClear
  curvedLounge(r)
  for(let j=0;j<2;j++){
    const u=-27.217-3.689*j,v=24.658+2.778*j
    studyBooth(r,...east(u,v),4.449,3.953,ea+.644,'STUDY '+(3102+j))
  }
  r.h=fullHeight-pacLanding
  onLanding(r,pacLanding,()=>{
    // Study rooms follow the narrow band on the courtyard side.
    for(let i=0;i<5;i++){
      const z=-.731+3.444*i
      studyBooth(r,...east(-9.171+.096*z,z),3.438,3.973,ea+half-.096,'STUDY '+(3217-2*i),i===3)
    }

    for(let j=0;j<6;j++){
      const z=-4.883+j*3.247
      const [x,t]=east(-2.852,z)
      if(j<4)table(r,x,t,ea+half,'black',j===3)
      const [u,v]=east(-1.811,z)
      m.box(u,4.088,v,7.67,.074,.078,0xfffcf0,LIGHT,ea)
    }
    prayer(r)
    for(let j=0;j<4;j++)for(const i of [-1,1]){
      const p=east(-22.114+3.088*i,-32.373-3.621*j)
      if(r.fits(...p,2.361,2.316,ea,.431))r.pod(...p,ea)
    }
    for(let j=0;j<5;j++){
      const p=east(-6.457-1.777*j,-36.831)
      if(r.fits(...p,1.584,1.506,ea,.137))r.bench('sofa-grey',...p,ea+pi)
    }
    hanging(r,'Multi-Faith Room',...east(-11.204,-8.654),ea,3.396,3.017)
  })
  r.h=fullHeight
}
