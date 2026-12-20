import {label as words} from './things/localized-text-system/city.ts'
import {Batch,BOARD,GLASS,PANEL,ROOF,STEEL,TILE,WOOD,tint,type V} from './mesh.ts'

import type {Room} from './room.ts'
import {alum,clubWall,counter,iron,light,lockers,pi,table,walnut,white,type Skin} from './park-club-kit.ts'
import {bench} from './park-kit.ts'
import type {CampusProps} from './site.ts'
import {annex,bubble,indoorCourts} from './park-club-plan.ts'
import {forehand} from './park-games.ts'
import {Netting} from './park-fence.ts'

const half=54.688,side=15.932,base=2.87,rise=8.124,green=0x164a3a
const curtain=0x133863,paint=0xdeddd5
const cap=(n:number)=>Math.sqrt(Math.max(0,1-n*n))
function shoulder(x:number){
  return cap(Math.max(0,Math.abs(x)-46.44)/(half-46.44))
}
export function domeCeiling(x:number,z:number){
  return x>half?3.461:base+rise*cap(z/side)*shoulder(x)-.126
}
// A membrane has a rounded transverse section and a much shorter end
// radius. Sample both in angle, retaining the same curvature for headroom,
// rib cables, external skin and the white underside.
function dome(m:Batch,inside:boolean,detail:boolean){
  const n=detail?24:12,capCount=detail?7:4,mid=detail?28:10
  const xs:number[]=[]
  for(let i=0;i<capCount;i++)xs.push(-46.44-(half-46.44)*Math.cos(.5*pi*i/capCount))
  for(let i=0;i<=mid;i++)xs.push(46.44*(i*2/mid-1))
  xs.push(...xs.slice(0,capCount).reverse().map(x=>-x))
  const at=(x:number,j:number,offset=0):V=>{
    const t=pi*(j/n-.5)
    return [x,base+rise*shoulder(x)*Math.cos(t)+(inside?-.113:0)+offset,side*Math.sin(t)]
  }
  for(let i=1;i<xs.length;i++){
    const x=xs[i-1],u=xs[i]
    for(let j=0;j<n;j++){
      const c=tint(inside?0xece8dc:0xf3efe4,1-(i%2?.026:0)-(j%2?.009:0))
      const a=at(x,j),b=at(u,j),d=at(x,j+1),e=at(u,j+1)
      if(inside)m.quad(a,b,e,d,c)
      else m.quad(d,e,b,a,c)
      if(!detail)continue
      if(i>2&&i<xs.length-2)m.tube(a,d,inside?.011:.021,inside?.011:.021,inside?0xaba99f:0xd3d3cc,4,0,false)
      if(j%6===0)m.tube(a,b,.02,.02,inside?0xabaea2:0xd2cfc2,4,0,false)
    }
  }
}

const pillars=[-8.517,-5.683,-2.845,0,2.845,5.683,8.517]
const frontZ=-16.824
// The club's gambrel, projecting dormers and full-length spectator
// balcony are visible across the two west clay courts.
function balcony(m:Batch,near:boolean){
  const roof=0x554b42,trim=0xe8e5d8
  m.frame(68.936,0,frontZ,pi*.5,()=>{
    const profile=[[-10.106,3.767],[-8.466,6.181],[-4.928,7.359],[-1.335,6.181],[.243,3.767]]
    const w=8.64
    for(let j=1;j<profile.length;j++){
      const [v,h]=profile[j-1],[u,k]=profile[j]
      m.quad([-w,k,u],[w,k,u],[w,h,v],[-w,h,v],roof,ROOF)
      for(const s of [-1,1]){
        const x=w*s
        m.quad([x,3.711,u],[x,3.711,v],[x,h,v],[x,k,u],0x615343,ROOF)
        m.quad([x,k,u],[x,h,v],[x,3.711,v],[x,3.711,u],0x685744,ROOF)
        m.tube([x,k,u],[x,h,v],.074,.074,trim,4)
      }
      if(near)for(let i=0;i<12;i++){
        const p=i/12
        m.box(0,h+(k-h)*p+.016,v+(u-v)*p,w*2,.029,.048,0x453b33)
      }
    }
    m.box(0,3.538,1.802,18.397,.26,3.844,trim)
    m.box(0,3.671,1.807,18.434,.049,3.851,0x777970)
    m.box(0,3.478,3.741,18.452,.234,.143,0xdbdacf)
    for(const x of pillars){
      m.post(x,-.127,3.116,3.592,.117,trim,10)
      m.post(x,3.275,3.116,.156,.158,trim)
      m.post(x,.019,3.116,.279,.134,0x99958c)
    }
    for(const [i,x] of [-6.367,-3.182,0,3.182,6.367].entries()){
      const a=i===2?1.104:.794
      m.frame(x,0,.237,0,()=>{
        m.box(0,4.582,-.39,a*2,1.912,1.101,trim)
        m.tri([-a,5.521,.177],[a,5.521,.177],[0,6.378,.177],trim)
        for(const s of [-1,1]){
          const l:V=[s*(a+.092),5.463,.254],h:V=[0,6.431,.254],L:V=[l[0],5.463,-1.84],H:V=[0,6.431,-2.229]
          m.quad(l,h,H,L,roof,ROOF)
          m.quad(L,H,h,l,roof,ROOF)
          m.tube(l,h,.052,.052,trim,4)
          m.tri([s*a,5.521,.147],[s*a,5.521,-1.228],[s*a,3.862,-.74],trim)
        }
        const y=i===2?4.561:4.974,b=i===2?1.609:.929
        m.box(0,y,.168,1.268*a,b+.096,.137,trim)
        m.face(0,y,.243,1.134*a,b,0x293c3e,GLASS)
        if(i===2)m.box(0,y,.251,.06,b,.021,trim)
        else m.box(0,y,.258,.898,.049,.028,trim)
      })
    }
    if(!near)return
    for(let i=0;i<=111;i++){
      const x=(i/111-.5)*18.134
      m.box(x,4.193,3.608,i%9===0?.047:.014,1.071,.024,0x3e423f)
    }
    for(const y of [3.773,4.706])m.box(0,y,3.608,18.225,.052,.067,iron)
    for(const s of [-1,1]){
      for(let i=0;i<21;i++)m.box(9.072*s,4.212,.153+i*.17,.024,1.048,.022,0x41423e)
      m.box(9.072*s,4.715,1.835,.071,.056,3.61,iron)
      m.box(9.072*s,3.771,1.835,.071,.052,3.61,iron)
    }
    for(const x of [-7.16,-4.242,-1.363,1.363,4.242,7.16]){
      m.post(x,2.761,3.084,.728,.009,iron,4)
      m.post(x,2.589,3.084,.209,.126,0x865e44,8,.221)
      m.post(x,2.788,3.084,.114,.289,0x58783a,8,.226)
      for(let j=0;j<8;j++){
        const a=j*pi/4
        m.post(x+.248*Math.cos(a),2.739-.026*(j%3),3.084+.249*Math.sin(a),.134,.053,j%2===0?0xbb375e:0xe596a1,6)
      }
    }
  })
}
export function terrace(site:CampusProps){
  const yaw=bubble.yaw+pi*.5,at=(x:number,z:number)=>bubble.at(68.936+z,frontZ-x)
  for(const u of pillars){
    const p=at(u,3.116)
    site.physics.outdoor.circle(...p,.138,site.plan.terrain.at(...p)-.157,3.781)
  }
  for(const u of [-4.245,4.245])bench(site,at(u,.687),yaw,2.136)
}

export const tennisSkin:Skin=(m,glass,l,gfx,near)=>{
  const [x,z]=l.origin
  m.frame(x,l.b.base,z,l.yaw,()=>{
    dome(m,false,near)
    balcony(m,near)
    m.slab(annex,3.761,0x72756f,ROOF)
    m.box(56.513,3.623,-4.083,3.863,.233,14.771,0xc9c9c1,STEEL)
    m.box(60.921,3.673,-6.612,9.07,.287,3.573,0xc5c6c1,STEEL)
    m.box(57.926,3.883,6.184,1.398,.308,1.436,0xacaea4,STEEL)
    m.post(57.926,4.045,6.184,.267,.614,0x7a7e75)
    for(const s of [-1,1]){
      m.frame(0,0,side*s,s===1?0:pi,()=>{
        m.box(0,.412,0,half*2,4.921,.079,green)
        m.box(0,2.862,.018,half*2,.078,.12,0xcfcdc0)
        if(near)for(let j=0;j<33;j++){
          const u=(j-16)*3.321
          m.box(u,1.426,.064,.033,2.921,.03,0x326554)
          m.box(u,.194,.112,.14,.179,.116,alum)
        }
      })
    }
    m.box(-half,.389,0,.069,4.956,side*2,green)
    for(const [a,b] of [[-side,-11.459],[10.51,side]])m.box(half,.41,(a+b)*.5,.087,4.911,b-a,green)
    if(near){
      // Louvers on the white equipment room, seen from the car park.
      for(const v of [4.23,8.275]){
        m.box(61.714,2.143,v,.075,.733,1.257,iron)
        for(let i=0;i<7;i++)m.box(61.761,1.831+i*.095,v,.073,.043,1.237,alum)
      }
      m.box(61.712,1.086,6.171,.11,2.164,1.04,0xc9c8c1)
      m.box(61.816,1.08,6.573,.114,.08,.199,iron)

    }
    m.frame(69.192,3.276,-16.986,pi*.5,()=>{
      m.box(0,0,0,16.947,.317,.311,white)
    })
  })
  for(const [index,e] of l.edges.entries()){
    if(index<4||index>14)continue
    const front=index===11||index===12||index===13
    const wood=front||index===10
    clubWall(m,glass,l,e,gfx,near,3.817,wood?0xdcded3:0xe5e5d9,wood?WOOD:0,wood?0x454c44:green,front)
  }
}

function drapes(r:Room){
  const m=r.m
  for(const s of [-1,1]){
    m.frame(0,0,0,s===1?0:pi,()=>{
      const n=117
      for(let k=0;k<n;k++){
        const x=-half+2*half*k/n,w=2*half/n
        const h=Math.min(3.72,domeCeiling(x,-15.694)-.11,domeCeiling(x+w,-15.694)-.11)
        m.face(x+w*.25,h*.5,-15.738,w*.501,h,tint(curtain,.926+(k%3)*.038))
        m.face(x+w*.75,h*.5,-15.762,w*.501,h,tint(curtain,.814+(k%4)*.041))
        m.box(x,h*.5,-15.726,.052,h,.118,0x1a3b59)
        m.box(x+w*.5,h-.051,-15.751,w,.094,.104,0x294964)
      }
    })
  }
  m.box(-half+.071,1.428,0,.144,2.951,side*2,curtain)
  for(const [a,b] of [[-side,-8.889],[-6.032,side]]){
    m.box(half-.074,1.428,(a+b)*.5,.179,2.851,b-a,curtain)
    r.wall([half,a],[half,b],.112,3.014)
  }
  m.box(half,2.687,-7.466,.227,.384,3.25,green)
  r.label('CLUBHOUSE',half-.12,2.663,-7.466,1.96,.341,-pi*.5,green,white)
  for(const s of [-1,1])m.box(half,1.269,-7.46+s*1.466,.246,2.56,.111,alum)
}

function court(r:Room,net:Netting,u:number,index:number){
  const m=r.m
  m.frame(u,0,0,0,()=>{
    const line=(x:number,z:number,w:number,d:number)=>m.horizontal(x,.027,z,w,d,paint)
    for(const s of [-1,1]){
      for(const x of [5.485,4.115])line(s*x,0,.061,23.77)
      line(0,s*11.885,11.029,.091)
      line(0,s*6.401,8.243,.053)
      line(0,s*11.799,.053,.158)
      m.post(s*6.41,.023,0,1.118,.061,iron,8)
      m.tube([s*6.41,1.076,0],[0,.934,0],.032,.032,paint,6)
      const v=s*15.781,a=s===1?pi:0
      m.frame(0,2.336,v,a,()=>{
        m.box(0,0,.053,.691,.648,.062,green)
        r.gfx.poster.sign(m,String(index+1),0,0,.091,.571,.512,0,green,white)
      })
      for(const z of [1.61,7.31,11.38]){
        const h=domeCeiling(u,s*z)-.721
        for(const side of [-1,1]){
          const p=side*4.192,height=Math.min(h,domeCeiling(u+p,s*z)-.46)
          m.post(p,height+.119,s*z,Math.max(.217,domeCeiling(u+p,s*z)-height),.019,0xb4b2a8,5)
          light(m,p,height,s*z,1.649,.472)
        }
      }
    }
    line(0,0,.052,12.849)
    m.box(0,.486,0,.053,.91,.038,0xd2cec2)
    for(const s of [-1,1]){
      const x=s*7.72
      m.box(x,.427,0,.461,.073,1.803,0x6f9182)
      for(const t of [-1,1])m.box(x,.219,t*.685,.369,.429,.079,green)
      m.box(x+s*.192,.703,0,.065,.302,1.77,green)
      m.box(x,.076,0,.343,.108,1.719,green)
    }
  })
  for(const s of [-1,1]){
    net.panel([u,.04,0],[u+6.4*s,.17,0],.896,0x22252d,.073)
    r.block(u+s*7.72,0,.497,1.813,0,.881)
    r.seat(u+s*7.698,0,-s*pi*.5)
  }
  r.wall([u-6.42,0],[u+6.42,0],.039,.986,false)
  if(index!==0){
    const x=u-8.8635
    m.tube([x,3.289,-13.357],[x,3.289,13.357],.034,.034,green,6)
    net.panel([x,.066,-13.22],[x,.066,13.22],3.211,0x354239,.085)
    for(const v of [-13.22,13.22]){
      m.post(x,.014,v,3.247,.044,green)
      m.post(x,3.27,v,domeCeiling(x,v)-3.263,.016,alum)
    }
    r.wall([x,-13.241],[x,13.241],.037,3.252,false)
  }
  forehand(r,u,index%2===0?1:-1)
  r.zone('Court '+(index+1),u,0,17.691,29.16)
}

function clubhouse(r:Room){
  const m=r.m
  m.slab(annex,.014,0xb9b6a5,TILE)
  m.slab(annex,3.574,0xf2eee3,PANEL,[],true)
  // The equipment room is separated from the public passage by a solid
  // door. Entrance to the courts is through the two open airlock bays.
  m.box(56.54,1.769,2.31,3.987,3.565,.14,0xccc9bd)
  m.box(56.428,1.111,2.193,1.062,2.195,.104,0x405d54)
  r.label('STAFF',56.428,1.636,2.132,.542,.138,pi,green,white)
  r.wall([54.688,2.31],[58.49,2.31],.1,3.59)
  for(const u of [55.423,58.473]){
    for(const [a,b] of [[-11.473,-8.654],[-6.231,-4.89]]){
      m.box(u,1.379,(a+b)*.5,.14,2.792,b-a,0x173c37)
      r.wall([u,a],[u,b],.087,2.846)
      m.box(u,1.449,a,.184,2.878,.069,alum,STEEL)
      m.box(u,1.449,b,.184,2.878,.069,alum,STEEL)
    }
    m.box(u,3.104,-8.201,.153,.94,6.56,green)
  }
  m.horizontal(57.177,.023,-7.409,6.312,2.86,0x475656)
  m.horizontal(63.745,.023,-6.694,3.573,2.636,0x474a45)
  r.label('COURTS  1 – 6',58.55,2.986,-7.468,1.934,.336,pi*.5,green,white)
  lockers(r,57.966,-1.234,-pi*.5,11,0x476652)
  for(const v of [-4.636,-2.113,1.058,-7.843])light(m,56.617,3.444,v,1.584,.431)
  for(const u of [60.536,63.59])light(m,u,3.452,-6.683,1.721,.431)
  r.zone('Tennis Club',60.6,-6.393,10.273,4.04)
  r.zone('Club lounge',64.01,-17.741,9.833,15.32)
  r.zone('Lockers',56.612,-1.193,3.893,6.812)
  m.horizontal(64.31,.021,-17.525,8.889,14.76,0xc09569,BOARD)
  counter(r,60.269,-12.934,pi*.5,4.042,walnut,'Waterloo Tennis Club')
  r.patron('standing',59.634,-12.76,pi*.5)
  for(const v of [-10.721,-14.618,-18.341,-22.533])for(const u of [61.223,65.924])light(m,u,3.429,v,1.822,.51)
  for(const v of [-13.791,-18.49,-23.083])table(r,66.46,v,.12,3,'wood')
  for(const v of [-16.489,-19.354]){
    r.prop('sofa-green',59.962,v,pi*.5)
    r.block(59.962,v,1.741,.831,pi*.5,.918)
    m.box(61.22,.371,v,.723,.08,1.289,walnut,WOOD)
    m.box(61.22,.172,v,.307,.329,.51,iron)
    r.block(61.22,v,.745,1.332,0,.421,false)
  }
  r.prop('green',59.763,-24.461)
  r.prop('pot',68.114,-9.173)
  r.prop('bin',61.155,-10.358)
  m.box(60.217,1.053,-22.327,1.913,2.091,1.268,green)
  m.box(61.196,1.143,-22.267,.1,1.66,1.123,iron)
  m.box(61.266,1.462,-22.267,.048,.619,.638,0x5c8581)
  m.box(61.267,.789,-22.267,.047,.22,.501,0x151c1b)
  r.label('COLD  DRINKS',61.263,1.913,-22.267,.926,.127,pi*.5,green,white)
  r.block(60.217,-22.327,1.965,1.322,0,2.179)
  r.counter(words('park-tennis.counter.get-a-drink'),61.715,-22.267,'drink')
  m.box(61.177,1.571,-10.717,.149,1.306,2.279,walnut,WOOD)
  for(const v of [-11.696,-9.729])m.post(61.177,.02,v,.98,.039,iron,8)
  r.block(61.177,-10.717,.194,2.281,0,2.23)
  r.label('WATERLOO TENNIS CLUB',61.254,1.947,-10.717,2.051,.239,pi*.5,green,white)
  for(let j=0;j<4;j++){
    const v=-11.485+.526*j
    m.box(61.269,1.413,v,.027,.645,.424,0xf7f1df)
    for(let k=0;k<5;k++)m.box(61.284,1.612-.087*k,v,.01,.031,.237,0x6b776f)
  }
}
export function tennisInterior(r:Room){
  const {m}=r
  r.h=10.87
  r.headroom=domeCeiling
  // Green hard courts with blue perimeter curtains.
  m.horizontal(0,0,0,109.376,31.864,0x648467)
  dome(m,true,true)
  drapes(r)
  const net=new Netting()
  indoorCourts.forEach((u,i)=>court(r,net,u,i))
  net.mount(r.group)
  if(r.outer.length>4)clubhouse(r)
}
