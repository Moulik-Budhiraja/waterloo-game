import {LIGHT,STEEL,STONE,TILE,type Batch,type V} from './mesh.ts'
import {random,type Ring} from './geo.ts'
import type {CampusProps} from './site.ts'
import type {Graphics} from './graphics.ts'
import {galleryBase as grade,galleryPosts,galleryPublic,galleryRamp,gallerySouth,gallerySteps,galleryWorld,galleryYaw,U} from './city-gallery-plan.ts'

const concrete=0xc5bfb2,weathered=0xb3ac9e,steel=0x413b3a,brick=0xb3a590
const beam=4.153,roof=3.965,pi=Math.PI
const columns=[1551,1680,1809,1938,2067,2196,2325,2454,2583].map(U)
const seats=[0,2,3,4]
const landing:Ring=[[-18.95,-2.26],[-11.68,-2.26],[-11.68,-.124],[22.54,-.124],
  [22.54,-2.316],[27.013,-2.316],[27.013,-11.643],[28.974,-11.643],
  [28.974,4.04],[33.57,4.04],[33.57,7.865],[-16.92,7.865],[-16.92,4.03],[-18.95,4.03]]

// Cast cylinders with alternate quarters removed. A thin web extends
// across the opening. Some carry a seat on the colonnade side.
function bollard(m:Batch,near:boolean,cw:boolean){
  const n=near?32:12,r=.91
  const shell=(start:number,end:number,base:number,top:number)=>{
    const p=(i:number,y:number,a:number):V=>[Math.sin(2*pi*i/n)*a,y,Math.cos(2*pi*i/n)*a]
    const plate:Ring=[]
    for(let j=start;j<=end;j++){
      const [x,,z]=p(j,base,r)
      plate.push([x,z])
      if(j===end)break
      m.quad(p(j,base,r),p(j+1,base,r),p(j+1,top,r),p(j,top,r),concrete,STONE)
      m.quad(p(j+1,base,r-.147),p(j,base,r-.147),p(j,top,r-.147),p(j+1,top,r-.147),weathered,STONE)
    }
    for(let j=end;j>=start;j--){const [x,,z]=p(j,base,r-.147);plate.push([x,z])}
    m.slab(plate,top,concrete,STONE)
    m.slab(plate,base,weathered,STONE,[],true)
    for(const k of [start,end])m.box(...p(k,(top+base)*.5,r-.073),.031,top-base,.145,concrete,STONE,2*pi*k/n)
  }
  m.frame(0,0,0,cw?pi:0,()=>{
    shell(0,n/2,0,3.894)
    shell(n/2,n,.016,1.205)
    shell(n/2,n*.75,1.214,3.894)
    shell(n*.75,n,2.235,3.89)
    m.box(0,1.104,-.317,.157,2.208,1.19,concrete,STONE)
    m.box(-.198,1.112,.031,.434,2.223,.147,weathered,STONE)
    m.box(-.283,1.667,.118,.228,1.013,.038,steel)
    m.box(-.283,1.667,.145,.073,.845,.021,0xffd69c,LIGHT)
    if(near){
      for(const h of [.666,1.641,3.388])for(const j of [3,7,11,14]){
        const a=j*2*pi/n
        m.box(.913*Math.sin(a),h,.913*Math.cos(a),.041,.045,.012,0x887f6e,STONE,a)
      }
      m.post(0,3.829,0,.058,.836,weathered,30,.836,STONE)
      m.post(0,2.189,0,.049,.78,weathered,24,.78,STONE)
    }
  })
}

function deck(m:Batch,gfx:Graphics,near:boolean){
  const s=gallerySteps,b=gallerySouth
  m.slab(landing,0,brick,TILE)
  const H=(u:number)=>galleryRamp(u)-grade
  for(const [a,u] of [[28.974,32.11],[32.11,37.42],[37.42,39.768]]){
    const y=H(a),h=H(u),z=a===28.974?-11.643:-8.69
    m.quad([a,y,4.04],[u,h,4.04],[u,h,u===39.768?-3.517:z],[a,y,z],brick,TILE,[a,-4.04,u,-z])
    m.quad([a,y,4.04],[a,-1,4.04],[u,-1,4.04],[u,h,4.04],concrete,STONE)
  }
  // Lower stone stair and the narrower return at the kiln end.
  for(let i=1;i<s.count;i++){
    const v=s.front+s.tread*(i-.5),x=(s.start+s.end)/2,w=s.end-s.start
    m.box(x,-s.rise*i-.307,v,w,.614,s.tread,concrete,STONE)
    if(near)m.box(x,-s.rise*i+.002,v+s.tread/2-.041,w,.007,.042,weathered,STONE)
  }
  for(const [a,end] of [[-16.92,s.start],[s.start,s.end],[s.end,33.57]]){
    m.box((a+end)/2,-.626,s.front-.092,end-a,1.252,.184,concrete,STONE)
  }
  m.box(-16.799,-.886,5.963,.242,1.772,3.809,concrete,STONE)
  for(const x of [-18.95,-17.872,-16.78])m.box(x,-.947,3.073,.172,1.894,1.929,weathered,STONE)
  m.box(-17.935,-.947,3.948,2.216,1.894,.157,concrete,STONE)
  m.box(b.u+.106,-.968,-1.462,.214,1.936,1.592,concrete,STONE)
  m.box(b.u+.098,-.964,b.v,.198,1.928,b.w+.235,concrete,STONE)
  m.box(33.469,-.71,5.953,.202,1.42,3.828,concrete,STONE)
  for(let i=1;i<b.count;i++){
    m.box(b.u-b.tread*(i-.5),-b.rise*i-.32,b.v,b.tread,.64,b.w,concrete,STONE)
  }
  for(const k of [-1,1]){
    const v=b.v+k*b.w/2
    for(const y of [.651,.951]){
      m.tube([b.u-3.31,y-1.59,v],[b.u,y,v],.032,.032,steel,7,STEEL)
      m.tube([b.u,y,v],[b.u+2.78,y,v],.032,.032,steel,7,STEEL)
    }
    for(const u of [-3.239,-2.12,-1.04,0,1.3,2.72]){
      m.post(b.u+u,Math.min(0,u*.482)-.086,v,1.038,.037,steel,7,.037,STEEL)
    }
  }
  // Low retaining wall between the level entrance and the street ramp.
  m.box(32.31,-.347,4.123,10.25,1.548,.256,concrete,STONE)
  m.box(32.31,.431,4.123,10.296,.061,.302,weathered,STONE)
  if(near){
    gfx.poster.sign(m,'C A N A D I A N   C L A Y   A N D   G L A S S   G A L L E R Y',32.396,.226,4.256,7.59,.202,0,concrete,0x252321)
    gfx.poster.sign(m,'GALERIE CANADIENNE DE LA CÉRAMIQUE ET DU VERRE',31.125,.023,4.256,6.052,.157,0,concrete,0x252321)

  }
}

export function galleryPlaza(m:Batch,gfx:Graphics,near:boolean){
  deck(m,gfx,near)
  for(const [i,u] of galleryPosts.entries()){
    m.frame(u,0,6.47,i%3===2?pi*.5:0,()=>bollard(m,near,i%2===0))
    if(seats.includes(i))m.box(u-.886,.213,5.68,1.626,.426,.657,concrete,STONE)
    m.post(u,.003,6.47,.049,.923,weathered,near?30:12)
  }
  // Flat steel blade hung from the front elevation by nine tie rods.
  m.box(4.831,roof,3.742,47.775,.153,1.583,steel,STEEL)
  m.box(4.831,beam,-1.964,46.75,.306,.543,steel,STEEL)
  for(const [i,u] of columns.entries()){
    m.box(u,.325,.44,.408,.65,.463,concrete,STONE)
    m.tube([u,.578,.489],[u,beam,.965],.071,.071,steel,near?11:6,STEEL)
    m.box(u,4.133,.757,.125,.344,5.976,steel,STEEL)
    m.tube([u,7.023,-2.067],[u,4.27,3.824],.024,.024,steel,6,STEEL)
    if(near){
      m.box(u,7.096,-2.027,.128,.448,.218,steel,STEEL)
      for(const y of [4.017,4.276])m.box(u,y,.756,.259,.058,5.978,steel,STEEL)
      m.box(u,3.858,2.008,.108,.039,1.397,0xffebc8,LIGHT)
      m.box(u,.663,.441,.299,.035,.366,steel,STEEL)
      if(i<columns.length-1)for(const dx of [.88,2.683])
        m.box(u+dx,roof-.081,3.743,.014,.012,1.582,0x242021)
    }
  }
}

export function gallerySite(site:CampusProps){
  if(!site.plan.layouts.some(l=>galleryPublic(l.b)))return
  const out=site.physics.outdoor
  site.add(...galleryWorld(35.607,6.101),m=>{
    // Low bank of rounded river stones at the toe of the sign.
    const rng=random(91743)
    for(let i=0;i<398;i++){
      const u=33.696+rng()*3.876,v=4.35+rng()*3.667
      const [x,z]=galleryWorld(u,v)
      const h=.052+rng()*.115
      m.post(x,site.plan.terrain.at(x,z)-.055,z,h,.079+rng()*.074,i%4===1?0x918d86:0xb2aca2,6,h*.536,STONE)
    }
  })
  const line=(u:number,v:number,x:number,z:number,r:number,lo:number,hi:number)=>
    out.line(galleryWorld(u,v),galleryWorld(x,z),r,grade+lo,grade+hi,hi>.6)
  for(const u of columns){
    line(u,.492,u,.623,.178,-.2,4.24)
    const [x,z]=galleryWorld(u,2.008)
    site.gfx.air?.add(x,grade+3.844,z,5.8,.69,false)
  }
  for(const [i,u] of galleryPosts.entries()){
    line(u,6.47,u,6.47,.907,-.194,3.916)
    const [x,z]=galleryWorld(u-.18,6.402)
    site.gfx.air?.add(x,grade+1.691,z,3.91,.59,false)
    if(seats.includes(i)){
      line(u-1.412,5.68,u-.431,5.68,.308,-.072,.426)
      const [x,z]=galleryWorld(u-1.219,5.68)
      site.seat(x,grade,z,galleryYaw+pi)
    }
  }
  line(27.203,4.123,37.44,4.123,.126,-1.551,.447)
  const b=gallerySouth
  for(const k of [-1,1])line(b.u-3.34,b.v+k*b.w/2,b.u+2.78,b.v+k*b.w/2,.042,-2.058,.984)
  // Closed courtyard gate at the rail side.
  line(U(1958),-24.24,U(2023),-24.24,.069,-.91,2.677)
}
