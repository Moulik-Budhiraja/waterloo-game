import {Batch,GLASS,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,type V} from './mesh.ts'
import {silver} from './furniture.ts'
import {local} from './geo.ts'
import type {Edge,Layout} from './layout.ts'
import type {Activity} from './actions.ts'
import type {Physics} from './physics.ts'
import type {Signs} from './graphics.ts'
import {streetGlass} from './shops-arcade.ts'
import type {Tenant} from './shops-plan.ts'
import {MARKET,DQ,SWAN,SUBS,PPX,AGHA,SHORE,ZACKS,GROWERS,PARK_DENTAL,WEST_PHARM} from './shops-west-plan.ts'
import {stationFront,stationProps} from './shops-station.ts'

const white=0xffffff,ivory=0xf6f0de,cream=0xe3d5bb,shadow=0xa29989,ink=0x292425,green=0x035d41,light=0x8aca36
const pi=Math.PI,half=pi/2
function cart(m:Batch,x:number,z:number,n:number){
  const w=(n-1)*.273
  m.box(x,.593,z,w+.652,.433,.484,green,SLATS)
  for(const s of [-1,1]){
    m.box(x,.195,z+s*.235,w+.816,.052,.054,0xaeb3ad,STEEL)
    m.box(x,.823,z+s*.245,w+.603,.033,.02,0x00714e)
  }
  for(let j=0;j<n;j++){
    const u=x+w*.5-j*.273
    m.box(u+.218,.932,z,.053,.057,.548,0x00724a)
    for(const s of [-1,1]){
      m.tube([u+.112,.164,z+s*.228],[u+.227,.932,z+s*.234],.019,.019,0xb2b3a6,5)
      m.box(u+.122,.086,z+s*.2,.11,.125,.081,0x1a1c1e)
    }
  }
}
function post(m:Batch,x:number,z:number){
  const c=0x4b4947
  m.box(x,.336,z,.766,.849,.746,c,STONE)
  m.box(x,.765,z,.781,.102,.77,0x9d958a,STONE)
  m.post(x,.816,z,2.654,.269,cream,13,.253,PLASTER)
  for(const h of [.845,.937,2.68,3.219,3.295])m.post(x,h,z,.049,.302,ivory,13)
  m.box(x,3.377,z,.714,.132,.717,cream)
  for(const s of [-1,1]){
    m.tube([x,2.693,z],[x+.71*s,3.173,z],.019,.019,ink,6)
    m.tube([x+.71*s,3.173,z],[x+2.05*s,3.424,z],.019,.019,ink,6)
  }
  m.box(x,1.92,z+.261,.115,.42,.094,0xafa892,STEEL)
  m.box(x,1.925,z+.309,.094,.345,.051,0xfff7da,LIGHT)
}

// All three wings have the same covered walk. Lay out the columns from
// each wing datum so a run continues through unequal tenant widths.
export function marketProps(l:Layout,e:Edge,t:Tenant,phys?:Physics,m?:Batch,site?:Activity){
  if(t.style==='station')return stationProps(l,e,t,phys,m)
  const {id}=t,w=e.length
  const solid=(x:number,z:number,width:number,d:number,h:number)=>{
    phys?.outdoor.box(...local(e.x,e.z,e.yaw,x,z),width,d,e.yaw,l.b.base-.106,h+.107,true)
  }
  function column(x:number,z=2.64,pots=0){
    solid(x,z,.744,.738,3.382)
    if(m)post(m,x,z)
    for(const s of pots===2?[-1,1]:pots?[pots]:[]){
      const u=x+s*.832
      solid(u,z,.711,.711,.541)
      if(!m)continue
      m.post(u,0,z,.445,.215,ivory,12,.395,PLASTER)
      m.post(u,.448,z,.072,.409,ivory,12,.426,PLASTER)
      m.post(u,.506,z,.017,.368,0x392e1e,10)
      for(let i=0;i<6;i++){
        const a=i*pi/3,v=.201*Math.cos(a),d=.201*Math.sin(a)
        m.post(u+v,.49,z+d,i%2?.186:.272,.151,i%2?0x516733:0x768331,7,.021)
      }
    }
  }
  if(id===MARKET){
    if(e!==l.edges[0])return
    const offset=-w/2
    for(let j=0;j<=6;j++)column(offset+j*6.174,2.644,[0,0,1,0,-1,1,0][j])
    column(offset-3.536,-.886)
    for(const x of [offset+14.823,offset+20.166]){
      solid(x,1.875,5.051,.611,.924)
      if(m)cart(m,x,1.875,17)
    }
    return
  }
  if(id===DQ||id===WEST_PHARM){
    if(id===DQ)for(let j=1;j<=3;j++)column(-w/2+2.771-j*6.155)
    for(const x of id===DQ?[-2.024,.477]:[2.065]){
      solid(x,.441,2.044,.593,.869)
      for(const u of [x-.627,x,x+.627]){
        const [px,pz]=local(e.x,e.z,e.yaw,u,.498)
        site?.seat(px,l.b.base,pz,e.yaw)
      }
      if(!m)continue
      for(const s of [-1,1]){
        m.box(x+s*.889,.227,.449,.056,.461,.476,ink)
        m.box(x+s*.922,.543,.456,.061,.184,.511,ink)
      }
      for(let j=0;j<7;j++){
        m.box(x,.444,.269+j*.066,2.031,.045,.053,ink)
        m.box(x,.503+.063*j,.249-j*.01,2.031,.052,.045,ink)
      }
    }
  }
  if(id===WEST_PHARM||id===DQ){
    const x=id===WEST_PHARM?3.764:-.73
    solid(x,2.189,.697,1.43,.957)
    if(m)for(let j=0;j<4;j++){
      const v=1.641+j*.336
      m.tube([x-.372,.013,v],[x-.161,.884,v],.023,.023,silver,7)
      m.tube([x-.161,.884,v],[x+.372,.013,v],.023,.023,silver,7)
    }
  }
  if(id===PPX){
    column(-w*.43,2.68)
    column(w*.447,2.68)
    return
  }
  const length=id===SUBS?w+7.651:w
  const [u,v]=local(0,0,-.677,e.a[0]-315,e.a[1]-877)
  const south=l.b.h>7,start=south?25.915-u:v+8.97
  const pitch=south?6.264:6.155
  for(let j=Math.ceil((start-.04)/pitch);j*pitch<start+length-.04;j++){
    const x=j*pitch-start-w/2
    const near=x+w/2-e.door!.t
    column(x,2.64,id===SWAN||id===WEST_PHARM?2:j%3?near>0?1:-1:0)
  }
}

function canopy(m:Batch,x:number,w:number,h:number,office=false){
  const z=2.974
  m.box(x,-.129,1.802,w,.284,3.628,0xb4aa99,STONE)
  m.box(x,.019,3.593,w,.042,.148,0xaaa091,STONE)
  m.box(x,3.492,1.426,w,.182,3.096,cream,PLASTER)
  m.box(x,4.185,z-.175,w,1.491,.336,cream,PLASTER)
  m.box(x,4.936,z-.171,w,.093,.481,0xb5afa3)
  m.box(x,3.461,z-.147,w,.075,.419,shadow)
  m.box(x,3.463,-.009,w,1.755,.134,cream,PLASTER)
  m.box(x,4.612,1.362,w,.236,3.084,cream)
  m.box(x,3.333,1.342,w,.073,.109,0x736d64)
  const n=Math.ceil(w/2.157)
  for(let i=0;i<n;i++){
    const u=x+w*((i+.5)/n-.5)
    m.box(u,3.334,1.348,.665,.082,.125,ivory,LIGHT)
    m.box(u,.016,1.787,.012,.004,3.527,shadow)
  }
  if(office)m.frame(0,0,1.643,0,()=>{
    m.box(x,h-1.015,.11,w,2.026,.342,cream,PLASTER)
    m.box(x,h-.022,.131,w,.095,.444,shadow)
    m.box(x,5.715,.052,w,1.614,.074,0x303131)
    for(let j=0;j<n;j++){
      const d=w/n,u=x-w/2+d*(j+.5)
      m.face(u,5.628,.109,d-.057,1.212,0x424f55,GLASS)
      m.box(u-d*.5,5.657,.116,.051,1.392,.071,ink)
    }
  })
}
function shutter(m:Batch,x:number,w:number,h:number){
  m.box(x,h/2,.024,w,h,.193,cream,PLASTER)
  m.box(x,1.384,.118,w,2.796,.074,ink)
  const n=Math.ceil(w/1.439)
  for(let i=0;i<n;i++){
    const d=w/n,u=x-w/2+(i+.5)*d
    m.face(u,1.429,.168,d-.061,2.519,i%3?0x415354:0x45575a,GLASS)
    m.box(u,1.161,.171,d-.058,1.925,.018,0x9e9b8d,SLATS)
  }
  canopy(m,x,w,h)
}
function marketGable(m:Batch,signs:Signs,size:number){
  const x=-size*.5
  const a:V=[x-3.91,6.346,-.947],b:V=[x+.042,6.346,3.005],tip:V=[x-1.934,7.41,1.029]
  m.frame(x-1.934,0,1.029,-pi/4,()=>{
    const w=5.588
    m.box(0,4.872,-.303,w,2.968,.63,green)
    m.box(0,3.472,.042,w,.138,.059,light)
    signs.sign(m,'大統華 T&T',0,4.677,.043,w,1.712,0,green,ivory,'shop')
    m.box(0,4.872,-2.284,w,2.968,3.864,cream,PLASTER)
    m.box(0,3.339,-2.283,w,.128,3.871,cream,PLASTER)
    m.box(0,-.118,-2.066,w,.271,4.65,0xb4aa99,STONE)
  })
  m.tri(a,b,tip,green)
  const rear:V=[tip[0]+3.079,tip[1],tip[2]-3.079]
  for(const p of [a,b]){
    m.tube(p,tip,.126,.126,0xc3b9a5,6)
    const q:V=[p[0]+3.079,p[1],p[2]-3.079]
    m.quad(p,q,rear,tip,shadow)
    m.quad(p,tip,rear,q,shadow)
  }
}

export function marketFront(m:Batch,windows:Batch,l:Layout,e:Edge,signs:Signs,t:Tenant){
  if(t.style==='station')return stationFront(m,windows,l,e,t,signs)
  const {id}=t,w=e.length,h=l.b.h
  streetGlass(m,windows,e,t,0x231f1f)
  if([PARK_DENTAL,SHORE,GROWERS].includes(id)){
    const d=e.door!
    for(const [a,b] of [[0,d.t-d.w/2],[d.t+d.w/2,w]]){
      const high=id===GROWERS
      m.face((a+b-w)/2,high?1.262:.922,.076,b-a-.045,high?2.343:1.571,high?0x2a4235:0x9ca9b0,high?PAINT:GLASS)
    }
  }
  canopy(m,0,w,h,h>7)
  marketProps(l,e,t,undefined,m)
  if(id===MARKET){
    if(e===l.edges[0]){
      const x=27.768-w/2
      marketGable(m,signs,w)
      m.box(x,4.153,3.007,6.288,1.494,.192,green)
      m.box(x,3.416,3.106,6.31,.114,.035,light)
      signs.sign(m,t.sign,x,4.198,3.119,6.281,1.349,0,green,ivory,'shop')
      for(const u of [x-1.807,x-1.116,x-.424])signs.sign(m,t.sign+' window 0',u-1.611,1.393,.162,.542,.742,0,ivory,green,'art')
    }else{
      m.frame(w/2,0,0,-half,()=>shutter(m,8.821,17.642,4.794))
    }
    return
  }
  if(id===SUBS)shutter(m,w/2+3.8255,7.651,h)
  if(id===ZACKS)canopy(m,w/2+1.891,3.782,h)
  if(id===SHORE)canopy(m,-w/2-1.934,3.868,h,true)
  if(id===PPX){
    m.box(0,4.733,1.154,w,1.58,3.854,cream,PLASTER)
    m.box(0,5.544,1.073,w,.064,4.116,shadow)
  }
  const height=t.height??(id===AGHA?.951:.727),u=w*(t.span??.604)
  if(id===AGHA)m.box(0,4.183,3.004,u+.067,height+.053,.146,t.back)
  if(id===WEST_PHARM){
    for(const [u,v] of [[0,e.door!.t-.771],[e.door!.t+.771,w]]){
      m.box((u+v-w)/2,.209,.018,v-u,.418,.231,0x885d43,1)
    }
    signs.sign(m,'Westmount PHARMASAVE',-3.344,4.284,3.016,4.134,.766,0,0xc62446,white,'shop')
    signs.sign(m,'Canada Post',5.339,4.261,3.019,.687,.689,0,0xdb313a,white,'shop')
    signs.sign(m,t.sign,1.801,4.206,2.987,4.602,.502,0,t.back,0x302828,'shop')
    return
  }
  const centre=id===DQ?-.577:id===SWAN?-.306:0
  signs.sign(m,t.sign,centre,4.18,id===AGHA?3.09:2.985,u,height,0,t.back,t.ink,'shop',t.sub)
  if(id===DQ){
    for(let j=0;j<4;j++)signs.sign(m,t.sign+' window '+j,-2.265+j*1.166,1.513,.145,.961,1.202,0,ivory,ink,'art')
  }
}
