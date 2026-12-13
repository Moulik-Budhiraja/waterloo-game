import {BRICK,LIGHT,PANEL,STEEL,UPHOLSTERY,WOOD,type V} from './mesh.ts'
import {local} from './geo.ts'
import {half,pi,cream,iron,trim} from './west-shell.ts'
import {locked,partition,residenceDoors} from './west-college.ts'
import {notice,panelLights} from './west-furnish.ts'
import {kitchenette} from './west-grebel-lobby.ts'
import {gLounge,gRidge} from './west-grebel-plan.ts'
import type {Room} from './room.ts'

const blue=0xb4cbd2,oak=0x9c734a,linen=0xc3ab8d
const start=gRidge.start,end=8.319,depth=1.251
const left=gLounge-gRidge.pitch,right=gLounge+gRidge.pitch

function couch(r:Room,x:number,z:number,a:number,n:number){
  const {m}=r,w=.732*n+.216
  m.frame(x,0,z,a,()=>{
    m.box(0,.227,0,w,.384,.916,0x846954,UPHOLSTERY)
    m.box(0,.588,-.353,w,.789,.242,linen,UPHOLSTERY)
    for(const s of [-1,1]){
      m.box(s*(w*.5-.082),.493,.032,.184,.499,.856,linen,UPHOLSTERY)
      m.box(s*(w*.5-.114),.056,0,.134,.115,.743,0x443427)
    }
    for(let i=0;i<n;i++){
      const u=(i-(n-1)*.5)*.732
      m.box(u,.429,.073,.714,.117,.698,linen,UPHOLSTERY)
      m.box(u,.717,-.271,.707,.529,.244,linen,UPHOLSTERY)
    }
    m.box(w*.5-.391,.633,-.079,.426,.369,.154,0x315366,UPHOLSTERY,-.159)
  })
  r.block(x,z,w,.924,a,.964,false)
  for(let i=0;i<n;i++){
    const p=local(x,z,a,.732*(i-(n-1)*.5),.127)
    if(i===0&&r.rnd()<.33)r.patron('seated',...p,a)
    else r.seat(...p,a)
  }
}
function lounge(r:Room){
  const {m}=r,x=gLounge
  const name=r.level===4?'John Marshall Student Lounge':'Third Floor Lounge'
  r.zone(name,x,4.485,7.073,6.263)
  r.carpet(x,4.485,6.958,6.081,0x675e49)
  r.divider(x,depth,7.121,pi,blue,-2.507,false,r.h,name)
  for(const u of [left,right])partition(r,[u,depth],[u,7.589],blue,PANEL)
  if(r.level===4){
    for(const s of [-1,1]){
      const peak=x+gRidge.pitch*.5*s
      for(const j of [-1,1]){
        const a:V=[peak,3.471,1.288],b:V=[peak+1.792*j,2.667,1.288]
        const c:V=[peak+1.792*j,2.667,7.544],d:V=[peak,3.471,7.544]
        if(j>0)m.quad(a,b,c,d,cream,PANEL)
        else m.quad(a,d,c,b,cream,PANEL)
      }
      m.tri([peak-1.79,2.668,7.491],[peak,3.499,7.491],[peak+1.79,2.668,7.491],0x653e3f)
      m.tri([peak-1.79,2.668,1.288],[peak+1.79,2.668,1.288],[peak,3.499,1.288],blue)
      m.post(peak,3.086,4.384,.396,.014,iron,7)
      m.post(peak,2.974,4.384,.139,.182,cream,10,.184,LIGHT)
    }
    m.box(x,2.598,4.415,.205,.171,6.154,cream)
  }else panelLights(r,x,4.392,2,2,3.327,2.547)
  for(const s of [-1,1]){
    const u=x+1.793*s
    for(const j of [-1,1])for(let i=0;i<4;i++)
      m.box(u+j*(1.541+.041*i),1.707,7.364+.056*(i%2),.061,1.997,.087,0x522f32,UPHOLSTERY)
    m.box(u,.391,7.434,3.174,.647,.168,cream,STEEL)
    m.box(u,.728,7.439,3.266,.088,.217,trim,STEEL)
  }
  m.box(right-.262,.462,5.236,.374,.914,3.412,oak,WOOD)
  m.box(right-.291,.944,5.236,.462,.076,3.489,0x4f473d)
  r.block(right-.284,5.236,.468,3.481,0,.975,false)
  m.box(right-.177,1.681,4.997,.113,.989,1.857,iron)
  m.face(right-.241,1.689,4.997,1.783,.933,0x263137,0,-half)
  kitchenette(r,x-.983,1.729,0,3.926)
  m.box(left+.617,1.024,1.899,.939,2.061,.995,0xdadcda)
  m.box(left+.617,.762,2.404,.919,1.45,.029,cream)
  m.box(left+.617,1.782,2.404,.917,.546,.029,cream)
  r.block(left+.619,1.918,.946,1.015,0,2.063)
  m.box(x+1.437,.427,1.783,.71,.849,.703,oak,WOOD)
  m.box(x+1.437,1.033,1.822,.636,.351,.588,cream)
  m.box(x+1.437,1.075,2.103,.592,.102,.056,iron)
  r.block(x+1.389,1.809,.632,.711,0,1.201,false)
  couch(r,x-2.914,4.67,half,3)
  couch(r,x-.929,6.643,pi,3)
  couch(r,x+1.256,6.643,pi,2)
  couch(r,x-.742,3.393,0,3)
  r.prop('coffee',x-.337,4.976)
  r.block(x-.337,4.976,1.299,.694,0,.434,false)
  panelLights(r,x,2.518,2,1,3.113,0,2.57)
}

function hall(r:Room){
  r.carpet(-29.748,-.053,75.49,2.379,0x746658)
  r.zone('Residence hallway',-29.835,-.062,75.532,2.462)
  const north=r.level===3?[[start,-46.332],[-34.811,15.223]]:[[start,15.223]]
  for(const [lo,hi] of north)residenceDoors(r,(lo+hi)*.5,-1.309,hi-lo,0,Math.round((hi-lo)/3.567),0xe6e1d7)
  for(const [lo,hi] of [[start,left],[right,end]])
    residenceDoors(r,(lo+hi)*.5,depth,hi-lo,pi,Math.round((hi-lo)/3.567),0xebe4d5)
  partition(r,[end,depth],[end,.29],0xe3dfd9,BRICK)
  if(r.level===4){
    partition(r,[end,.29],[15.196,.29])
    partition(r,[15.196,.29],[15.196,7.622])
    partition(r,[15.223,-1.307],[18.956,-1.307])
    // Leave the connection to the lift landing and the east stair clear.
    partition(r,[18.956,-6.663],[18.956,-1.307])
    partition(r,[18.956,.304],[18.956,7.627])
    partition(r,[17.999,.36],[17.999,5.368])
    locked(r,16.853,-1.187,0,'Residence')
  }
  for(let j=0;j<23;j++){
    const x=-65.997+3.541*j
    r.m.box(x,r.h-.116,-.515,1.243,.127,.511,trim,STEEL)
    r.m.box(x,r.h-.185,-.515,1.159,.039,.431,0xfff4dd,LIGHT)
  }
  r.m.box(-67.481,1.429,-.034,.167,2.894,2.59,cream)
  locked(r,-67.383,-.021,half,'Stairs')
}

export function grebelResidence(r:Room){
  const h=r.h
  if(r.level===4)r.h=2.676
  hall(r);lounge(r)
  r.h=h
}
