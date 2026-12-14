import {villaCourt} from './west-villa-court.ts'
import {lawnPlots} from './west-lawn-plots.ts'
import {lawnYard} from './west-lawn-yard.ts'
import {Batch,LIGHT,ROOF,SOIL,STEEL,STONE,TILE,WOOD,tint,type V} from './mesh.ts'
import {local,segments,type Pt,type Ring} from './geo.ts'
import type {CampusProps} from './site.ts'
import {fixture,stripe} from './park-kit.ts'
import {localClock} from './west-clock.ts'
import {vPoint as at,villageYaw as yaw,atriumFloor} from './west-luther-plan.ts'
import {bed,courtHole,courtPad,gazebo,low,patioPoint,pergolas,run,stair,steps,top,width} from './west-luther-court.ts'
import {lawnCourts} from './west-lawn-courts.ts'
import {lawnGames} from './west-lawn-game.ts'
import {sunGarden} from './west-luther-sun.ts'
import {villageGarden} from './west-luther-garden.ts'

const coping=0xd2ccc0,lime=0xc8bdad,quartz=0xb9b3a6
const iron=0x414044,cedar=0x935d44,sienna=0x74432d,paper=0xf6f3e6
const [gx,gz]=gazebo

function well(m:Batch){
  m.slab(courtPad,top,0xc5b7a9,TILE,[courtHole])
  m.slab(bed,low,0xab9886,TILE)
  for(const [a,b,w,angle] of segments(courtPad,true)){
    m.box((a[0]+b[0])/2,top-.11,(a[1]+b[1])/2,w+.014,.208,.033,lime,STONE,angle)
  }
  for(const [a,b,w,angle] of segments(bed)){
    m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,angle,()=>{
      m.box(0,(top+low)*.5+.158,0,w+.029,top-low+.351,.308,quartz,STONE)
      m.box(0,top+.367,0,w+.085,.092,.434,coping,STONE)
      m.box(0,top+.277,0,w+.038,.046,.336,iron)
      const count=Math.max(1,Math.ceil(w/1.635))
      for(let k=0;k<=count;k++){
        const x=w*(k/count-.5)
        m.post(x,top+.416,0,.566,.024,iron,7,.024,STEEL)
      }
      m.box(0,top+.967,0,w+.056,.048,.048,iron,STEEL)
      m.box(0,top+.606,0,w+.047,.03,.03,iron,STEEL)
    })
  }
  m.frame(stair.x,0,stair.z,stair.yaw,()=>{
    const v0=-run*steps*.5,rise=(top-low)/steps
    for(let i=0;i<steps;i++){
      const v=v0+(i+.5)*run,h=low+rise*(i+.5)
      m.box(0,h-.207,v,width+.012,.414,run+.001,lime,STONE)
      m.box(0,h+.003,v-run*.5+.035,width-.063,.007,.044,iron)
    }
    for(const side of [-1,1]){
      const x=side*width*.5
      m.box(x,(top+low)*.5,0,.169,top-low+.306,-v0*2,quartz,STONE)
      for(const y of [.321,.919]){
        const lower:V=[x,low+y,v0],upper:V=[x,top+y,-v0]
        m.tube(lower,upper,.03,.03,iron,7,STEEL,false)
        m.tube(lower,[x,low+y,v0-.297],.03,.03,iron,7,STEEL,false)
        m.tube(upper,[x,top+y,-v0+.297],.03,.03,iron,7,STEEL,false)
      }
      for(const k of [-1,1])m.post(x,k<0?low:top,k*(.297-v0),.925,.031,iron,7,.031,STEEL)
    }
  })
}

function octagon(radius:number):Ring{
  return Array.from({length:8},(_,i)=>[Math.sin((i+.5)*Math.PI/4)*radius,Math.cos((i+.5)*Math.PI/4)*radius])
}
const columns=octagon(2.283)
function pavilion(m:Batch){
  m.slab(octagon(2.459),.022,0xb9ab9a,TILE)
  const rim=octagon(2.594)
  m.slab(rim,2.512,0x58413a,WOOD,[],true)
  for(const [a,b,w,r] of segments(rim,true)){
    m.tri([a[0],2.564,a[1]],[b[0],2.564,b[1]],[0,3.853,0],0x534b4b,ROOF)
    m.tube([a[0],2.603,a[1]],[0,3.879,0],.04,.032,iron,7,STEEL,false)
    m.box((a[0]+b[0])/2,2.518,(a[1]+b[1])/2,w+.053,.153,.138,paper,WOOD,r)
  }
  m.post(0,3.782,0,.251,.118,iron,8,.042,STEEL)
  m.post(0,2.369,0,.141,.181,0xffedb3,10,.331,LIGHT)
  for(const [a,b,w,r] of segments(columns,true)){
    m.box(a[0],1.224,a[1],.148,2.537,.148,paper,WOOD,r)
    for(const y of [.186,2.347]){
      m.box(a[0],y,a[1],.221,.204,.221,paper,WOOD,r)
      m.box(a[0],y+.132,a[1],.256,.054,.256,coping,WOOD,r)
    }
    m.frame((a[0]+b[0])/2,0,(a[1]+b[1])/2,r,()=>{
      m.box(0,2.399,0,w,.116,.149,paper,WOOD)
      m.box(0,2.126,0,w,.057,.117,paper,WOOD)
      for(let i=-5;i<=5;i++)m.box(i*.137,2.244,0,.063,.211,.05,paper,WOOD)
      for(const sign of [-1,1])m.tube([sign*(w*.5-.071),1.774,0],[sign*(w*.5-.452),2.15,0],.047,.051,paper,6,WOOD,false)
    })
  }
}

const legAt=[-4.48,-2.237,0,2.237,4.48]
function pergola(m:Batch){
  for(const s of [-1,1]){
    const z=s*.712
    m.box(0,2.339,z,9.803,.169,.158,sienna,WOOD)
    for(const x of legAt){
      m.box(x,1.099,z,.142,2.623,.141,cedar,WOOD)
      m.box(x,.118,z,.217,.232,.215,iron,STEEL)
      for(const k of [-1,1])m.tube([x,1.919,z],[x+.43*k,2.331,z],.051,.051,sienna,6,WOOD,false)
    }
  }
  for(let i=-13;i<=13;i++)m.box(i*.372,2.493,0,.098,.167,1.978,cedar,WOOD)
  for(let i=-4;i<=4;i++)m.box(0,2.602,i*.211,9.833,.077,.061,sienna,WOOD)
}

function gardenBench(site:CampusProps,p:Pt,a:number,w=1.616,h?:number){
  const [x,z]=at(...p),y=h??site.plan.terrain.at(x,z)
  fixture(site,[x,z],a+yaw,m=>{
    for(const s of [-1,1]){
      const u=s*(w*.5-.157)
      m.box(u,.151,.097,.054,.563,.061,iron,STEEL)
      m.box(u,.366,-.171,.064,.976,.057,iron,STEEL)
      m.box(u,.636,-.019,.061,.048,.372,iron,STEEL)
      m.box(u,.528,.142,.047,.254,.061,iron,STEEL)
      m.box(u,.398,-.012,.058,.074,.457,iron,STEEL)
    }
    for(let i=0;i<6;i++){
      m.box(0,.458,-.191+i*.078,w,.054,.067,tint(cedar,1+i%3*.058),WOOD)
      if(i<5)m.box(0,.522+.078*i,-.216,w,.064,.044,tint(cedar,1+i%3*.058),WOOD)
    }
  },y)
  site.physics.outdoor.box(x,z,w,.447,a+yaw,y-.069,.962)
  for(const s of [-1,1]){
    const [u,v]=local(x,z,a+yaw,s*.357,0)
    site.seat(u,y,v,a+yaw)
  }
}

function plantBox(m:Batch,w:number){
  m.box(0,.227,0,w,.44,.573,0x866450,WOOD)
  m.box(0,.453,0,w-.073,.046,.516,0x624330,SOIL)
  for(const s of [-1,1]){
    m.box(0,.443,s*.282,w+.036,.082,.075,sienna,WOOD)
    m.box((w*.5-.023)*s,.442,0,.077,.084,.536,sienna,WOOD)
    for(let j=0;j<=4;j++)m.box(w*(j*.25-.5),.232,s*.285,.057,.405,.047,sienna,WOOD)
  }
}

function court(site:CampusProps){
  const bar=site.physics.outdoor
  fixture(site,at(-64,-17),yaw,m=>{
    m.frame(64,0,17,0,()=>{
      well(m)
      m.frame(gx,top,gz,0,()=>pavilion(m))
      m.frame(-65.976,low,-16.011,0,()=>plantBox(m,2.834))
    })
  },0)
  for(const p of columns)bar.circle(...at(gx+p[0],gz+p[1]),.117,top-.078,2.634)
  for(const [a,b] of segments(bed))bar.line(at(...a),at(...b),.183,low-.119,top+.974)
  for(const s of [-1,1]){
    const u=s*width*.5
    bar.line(at(...patioPoint(u,-1.324)),at(...patioPoint(u,1.324)),.074,low-.119,top+.939)
  }
  bar.box(...at(-65.976,-16.011),2.834,.578,yaw,low-.027,.583)
  const [a,c]=at(gx,gz)
  site.gfx.air?.add(a,top+2.344,c,5.34,.508,true)
  gardenBench(site,[gx,gz-1.693],0,1.383,top+.022)
  gardenBench(site,[-68.317,-17.838],Math.PI*.5,1.991,low)
  gardenBench(site,[-64.574,-20.364],-.157,2.157,low)
  for(const [u,v] of pergolas){
    const h=-2.006
    fixture(site,at(u,v),yaw,pergola,h)
    for(const x of legAt)for(const z of [-.712,.712])bar.circle(...at(u+x,v+z),.089,h-.262,2.661)
    for(const x of [-3.358,1.119]){
      const dir=v< -12?1:-1
      gardenBench(site,[u+x,v-.302*dir],dir>0?0:Math.PI,1.699,h)
    }
  }
}

export function lutherSite(site:CampusProps){
  const [x,z]=at(-28.926,-11.535)
  localClock(site,'Atrium Suites clock',[x,13.694,z],yaw-Math.PI/2,iron,1.403,141)
  court(site)
  villageGarden(site)
  if(site.plan.layouts.some(l=>l.b.name==='Garden Villas'))villaCourt(site,gardenBench)
  sunGarden(site)
  lawnCourts(site)
  lawnGames(site)
  lawnYard(site)
  lawnPlots(site)
  for(const s of [-1,1])for(const [u,v,h] of [[-31.716,-11.535+4.087*s,1.59],[6.116,-11.535+4.027*s,3.719]])
    site.physics.outdoor.box(...at(u,v),.418,.416,yaw,atriumFloor-.33,h-atriumFloor+.33)
  for(const [u,v] of [[-30.275,-11.535],[5.279,-11.535]]){
    const [x,z]=at(u,v)
    site.gfx.air?.add(x,u<0?1.273:3.435,z,7.113,1.062,true)
  }
  // Zebra crossing running straight through the pergola court.
  const crossing=at(-36.121,-11.548)
  site.add(...crossing,m=>{
    for(let j=-3;j<=3;j++){
      const x=-36.121+j*1.111
      stripe(site,m,[at(x,-12.776),at(x,-10.357)],.417,0xe5e4d9,.029)
    }
  })
}
