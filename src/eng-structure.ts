import {edgeFrame,strips} from './layout.ts'
import {gates} from './links.ts'
import {boxRing,along,distSq,local,type Pt,type Ring} from './geo.ts'
import {CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,STEEL,STONE,TILE} from './mesh.ts'
import {half,pi,ivory} from './furniture.ts'
import {partitionSteps} from './measured.ts'
import {swingDoors} from './room-door.ts'
import {guard} from './stairs.ts'
import {engSeam} from './eng-plan.ts'
import {accessToStair,engineeringStairs,coresFor,inCore} from './eng-stairs.ts'
import {glassPanels} from './eng-glazing.ts'
import {longLight,pods,screen} from './eng-atrium.ts'
import type {Room} from './room.ts'

const raw=0xb6b4b2,smoke=0x414549,iron=0x262b2d,metal=0xb3b9ba
const cut=(l:number,t:number,r:number,b:number)=>boxRing((l+r)/2,(t+b)/2,r-l,b-t,0)
const near=(a:number,b:number,margin=.158)=>Math.abs(a-b)<margin
export function crossDoors(n:number):Pt[]{
  // The project drawings show the three stair exits and the narrow
  // crossover beside Stair B separately from the two public lobbies.
  if(n===1)return [[-36.494,-35.566],[-35.239,-34.301],[-7.166,-6.234],
    [-5.918,-3.041],[23.619,24.541],[25.068,27.132]]
  if(n===2)return [[-5.85,3.993],[24.946,27.214]]
  if(n<=6)return [[-35.211,-33.16],[-1.198,.643],[1.84,3.705],[24.947,27.209]]
  return []
}
function crossing(r:Room,seven:boolean){
  // Use one shared split on both sides. Crossing the wall changes the
  // active room and keeps both sides of the landing at the same height.
  const {level:n,h,m}=r,z=engSeam
  const lo=n===1?-38.82:-43.01,hi=n===1?27.67:30.46,open=crossDoors(n)
  const parts=[lo,...open.flat(),hi]
  for(let i=0;i<parts.length;i+=2){
    const a=parts[i],b=parts[i+1],x=(a+b)/2,w=b-a
    r.wall([a,z],[b,z],.086,h)
    if(!seven)continue
    m.box(x,h*.5,z,w,h+.013,.177,n===1?0xd4d2cd:0x969894,PLASTER)
    m.box(x,.086,z,w,.174,.218,iron)
  }
  if(!seven)return
  for(const [a,b] of open){
    const x=(a+b)/2,w=b-a
    m.box(x,(h+2.83)*.5,z,w,h-2.83,.237,raw,STONE)
    for(const s of [-1,1]){
      m.box(x+s*w/2,1.416,z,.076,2.854,.26,smoke,STEEL)
      const width=Math.min(w-.135,3.16)
      m.box(x,3.049,z+s*.149,width,.324,.067,iron,PAINT)
      r.label(s>0?'ENGINEERING  7':'ENGINEERING  5',x,3.049,z+s*.19,width-.08,.278,s>0?0:pi,iron,ivory)
    }
  }
}
function perimeter(r:Room,seven:boolean){
  const {level:n,h,m}=r,exits=r.ground?r.l.doors:gates(r.l,n)
  for(const e of edgeFrame(r.outer)){
    const w=e.length
    const gate=exits.find(d=>distSq(...r.toRoom([d.x,d.z]),e.a,e.b)<.004)
    const t=gate?along(...r.toRoom([gate.x,gate.z]),e.a,e.b)*w:0
    const joint=near(e.a[1],engSeam,.014)&&near(e.b[1],engSeam,.014)
    if(joint&&seven)continue
    const a=joint?e.a[0]-(n===1?27.67:30.46):0,b=joint?e.a[0]+(n===1?38.82:43.01):0
    const spans=joint?[[0,a],[b,w]]:strips({...e,door:gate?{...gate,t}:undefined})
    m.frame(e.x,0,e.z,e.yaw,()=>{
      for(const [start,end] of spans){
        if(end-start<.014)continue
        const d=end-start,x=(start+end-w)*.5,low=r.ground?.095:.716
        if(d<.61||joint||!seven&&n===1&&e.z>64){
          m.box(x,h*.5,-.057,d,h,.115,0xd8d8d1,PLASTER)
        }else{
          m.box(x,low*.5,-.059,d,low,.132,raw,STONE)
          m.box(x,h-.222,-.106,d,.447,.211,0x898e91,STEEL)
          m.box(x,low+.038,-.125,d,.08,.269,metal,STEEL)
          const ph=h-.43-low,y=low+ph*.5,qty=Math.ceil(d/1.589)
          for(let j=0;j<=qty;j++)m.box(x+d*(j/qty-.5),y,-.06,.055,ph,.134,0x677073,STEEL)
          m.box(x,2.704,-.069,d,.063,.152,0x677073,STEEL)
          // Outside the curtain wall is drawn on outward-facing panels.
          // The atrium, upper study spaces and garden look through it.
          if(r.ground||seven||n>=3)r.glass.face(...m.world(x,y,-.046),d,ph,0xc7d4db,0,e.yaw)
          else m.face(x,y,-.011,d,ph,0xb0c9d5,GLASS,pi)
        }
        if(!r.ground)r.wall(local(...e.a,e.yaw,start,0),local(...e.a,e.yaw,end,0),.101,h+.15)
      }
      if(gate){
        const x=t-w*.5
        m.box(x,(h+2.83)*.5,-.079,gate.w,h-2.83,.106,0x646d70,STEEL)
        m.box(x,3.018,-.223,1.026,.298,.246,0x285e4e)
        r.label('label' in gate?String(gate.label):'EXIT',x,3.018,-.356,.933,.245,pi,0x216247,ivory)
        m.horizontal(x,.017,-.905,Math.min(w,gate.w+.137),1.794,0x3f4140,CARPET)
      }
    })
  }
  crossing(r,seven)
}
function lightGrid(r:Room,seven:boolean,holes:Ring[]){
  const [x0,z0,x1,z1]=r.bounds
  for(let x=x0+3.421;x<x1;x+=5.36)for(let z=z0+2.6;z<z1;z+=4.05){
    if(!r.inside(x,z,1.725))continue
    if(seven&&r.level>=3&&r.level<=5&&z>-.35&&z<15.76&&(x< -5||x>14&&x<31&&r.level===4))continue
    if(holes.some(p=>Math.min(...p.map(q=>q[0]))<x+1.65&&Math.max(...p.map(q=>q[0]))>x-1.65
      &&Math.min(...p.map(q=>q[1]))<z&&Math.max(...p.map(q=>q[1]))>z))continue
    longLight(r,x,z,3.25)
  }
}
function portals(r:Room,x:number,z:number,a:number,from:number,to:number,spans:Pt[]){
  const m=r.m
  const cuts=[from,...spans.flat(),to]
  for(let i=0;i<cuts.length;i+=2){
    const u=cuts[i],v=cuts[i+1]
    if(v-u>.04)screen(r,...local(x,z,a,(v+u)/2,0),v-u,a)
  }
  m.frame(x,0,z,a,()=>{
    for(const [u,v] of spans){
      for(const k of [u,v])m.box(k,1.359,0,.071,2.739,.192,metal,STEEL)
      m.box((u+v)*.5,2.748,0,v-u+.079,.094,.192,metal,STEEL)
      m.box((u+v)*.5,(2.795+r.h)*.5,0,v-u,r.h-2.795,.068,0x84a2af,GLASS)
      m.box((u+v)*.5,2.617,0,.654,.107,.191,iron,STEEL)
    }
  })
}
export function vestibules(r:Room,seven:boolean){
  if(!r.ground)return
  if(!seven){
    portals(r,0,59.599,0,-5.978,4.19,[[-4.432,-2.615],[-1.602,.225],[1.881,3.716]])
    return
  }
  portals(r,-35.35,0,-half,24.227,30.45,[[25.029,27.042],[27.44,29.471]])
  portals(r,24.3,0,-half,22.338,25.524,[[22.827,24.859]])
  portals(r,0,1.584,0,-5.764,3.986,[[-4.806,-2.786],[-1.865,.155]])
  for(const [x,z,w,d] of [[-37.1,27.33,3.18,5.39],[25.95,23.83,3.26,2.6],[-2.54,-.688,5.21,4.39]]){
    r.m.horizontal(x,.023,z,w,d,0x434543,CARPET)
  }
}
function skipInner(seven:boolean,n:number,x:number,z:number){
  if(!seven)return n===2&&near(z,59.597)&&x> -6.09&&x<4.33
  return n===1&&(near(x,-35.35)&&z>24.34&&z<30.4||near(x,24.3)&&z>22.344&&z<25.62||near(z,1.58)&&x>-5.76&&x<3.98)
}
function* planWalls(r:Room,seven:boolean){
  const n=r.level,cores=coresFor(seven,n)
  const data=r.plan.data.assembly?.[r.l.b.ref+'-'+n]
  const doors=data?.[4]?.flatMap(s=>s.doors)??[]
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(near(z,engSeam,.47)&&d<.76||skipInner(seven,n,x,z))return true
    if(cores.some(c=>inCore(c,x,z)))return true
    // Some exports turn the direction arrows on the landings into
    // filled triangular bands of 12 × 72 cm.
    if(near(w,.12,.024)&&near(d,.72,.05)&&cores.some(c=>near(x,c.x,1.718)&&near(z,c.z,c.w)))return true
    if(!seven){
      if(n>=2&&x> -1.932&&x<.53&&z>42.2&&z<56.393)return true
      return false
    }
    if(n===1&&x> -32.85&&x< -23.34&&z>21.947&&z<22.441&&d<.222)return true
    // The L-shaped outline of 1416 is an opaque base and a clear shopfront.
    if(n===1&&(near(x,8.17)&&z>25.37&&z<30.24||near(z,25.40)&&x>8.12&&x<10.9))return true
    if(n>1&&x> -35.21&&x<27.18&&z>22.456&&z<34.62)return true
    if(n>1&&z>21.84&&z<22.23&&x> -32.825&&x<24.914&&d<.61&&n!==2)return true
    if(n<=2&&x> -17.086&&x< -5.695&&z>=12.401&&z<22.296)return true
    if(n===2&&x> -3.08&&x<1.16&&z>2.43&&z<9.98)return true
    if(n===2&&near(x,-30.66,.073)&&d>9.1)return true
    if(n===3&&x> -27&&x< -17.8&&z>13.4&&z<14.94)return true
    if((n===4||n===5)&&z>2.1&&z<13.71&&(x> -40.23&&x< -23.44||x> -22.93&&x< -6.13||n===4&&x>14.79&&x<30.84))return true
    return false
  }
  yield* partitionSteps(r,{color:0xe4e2dc,trim:0x595c5e,wood:0xb99b71,skip,sill:(x,z)=>seven&&n===3&&near(x,-22.39,2.11)&&near(z,10.83,.04)?.826:0,door:(x,z)=>{
    if(near(z,engSeam,.68)||skipInner(seven,n,x,z))return 'omit'
    if(doors.some(([a,b])=>Math.hypot(a-x,b-z)<.067)||accessToStair(seven,n,x,z))return 'open'
    if(!seven){
      if(n===1&&(Math.hypot(x-26,z-36.8)<.84||near(z,42.36)&&near(x,-3.97,.96)||near(x,-8.34)&&near(z,39.95,.9)))return 'open'
      if(n===2&&(near(z,41.34)&&near(x,4.96)||near(z,39.81)&&near(x,26.2,1.09)||near(x,-6.35)&&(near(z,48.14,1.04)||near(z,41.34))))return 'open'
      if(n>1&&near(x,-.704,.944)&&(near(z,56.72)||near(z,42.13)))return 'open'
      return 'closed'
    }
    if(n===1&&near(x,12.29)&&near(z,21.96))return 'omit'
    if(n===1&&near(x,24.75)&&near(z,-1.18,1.034))return 'omit'
    if(n===1&&near(z,5.14)&&near(x,-19.25,1.044))return 'open'
    if(n===1&&near(z,30.32)&&near(x,25.54,1.1))return 'open'
    if(n===2&&(near(x,-17.08)&&near(z,8.62)||near(x,-6.72)&&near(z,10.64)))return 'open'
    if(n===2&&near(z,17.24,.132)&&x> -35&&x<28)return 'open'
    if(n>2&&n<6&&near(z,19.89,.12)&&x> -32&&x<24)return 'open'
    if(n>2&&z>21.67&&z<22.64&&near(x,1.25,2.31))return 'open'
    if(n===7&&near(x,10.99)&&near(z,16.62))return 'open'
    if(n>1&&(near(z,22.49,.27)||near(z,17.25,.12))&&(near(x,-34,1.111)||near(x,26,1.123)))return 'open'
    if(n>=2&&(near(x,4.99,.23)||near(x,-6.55,.224))&&(near(z,-1.18,.61)||near(z,16.14,.63)))return 'open'
    return 'closed'
  }})
  yield
  glassPanels(r,{skip})
  if(seven&&n===1){
    r.m.box(24.75,(r.h+2.287)*.5,-1.185,.147,r.h-2.287,1.991,0xe4e2dc,PLASTER)
    swingDoors(r,24.75,-1.185,half,1.935,{style:'panel',swing:1,name:'E7 1401C'})
  }
  // Recessed and sliding leaves with no swing arc on the office plots.
  if(seven&&n===6){
    screen(r,-8.267,-2.254,1.122)
    screen(r,-6.511,8.637,3.73,half)
  }
  if(!seven&&n===2){
    screen(r,-43.573,41.257,1.399,half)
    screen(r,12.731,42.01,1.411)
  }
  if(!seven&&n===3){
    screen(r,-22.739,56.858,1.462)
    screen(r,-12.525,56.858,4.155)
  }
  if(!seven&&n===4)screen(r,-41.926,42.012,.669)
}
export function* engineeringFloor(r:Room,seven:boolean){
  const {m,level:n,h}=r,below:Ring[]=[],above:Ring[]=[]
  engineeringStairs(r,seven,below,above)
  if(seven){
    const atrium=(f:number):Ring=>{
      const end=f===2?-5.755:24.91,t=22.181
      const outline:Ring=[[-32.83,t]]
      for(const [a,b] of pods(f))outline.push([a,t],[a,23.69],[b,23.69],[b,t])
      outline.push([end,t],[end,34.468],[-32.83,34.468])
      return outline
    }
    if(n>1)below.push(atrium(n))
    above.push(atrium(n+1))
    if(n<=2){
      const gaps=[cut(-16.951,12.519,-6.006,21.97),cut(-2.74,2.779,.738,9.599)]
      if(n===1)above.push(...gaps)
      else{
        below.push(...gaps)
        for(const x of [-2.749,.752])guard(r,x,0,6.192,6.886,half)
        for(const z of [2.76,9.619])guard(r,-.999,0,z,3.534)
      }
    }
  }else{
    if(n>2)below.push(cut(-5.825,42.107,1.552,56.876))
    if(n>=2)above.push(cut(-5.825,42.107,1.552,56.876))
    if(n<=2){
      // The west vestibule returns to x=-5.977. Keep the opening on
      // the gallery side of the glass to avoid cutting into that return.
      const open=[cut(-41.27,49.598,-6.124,64.024),cut(-67.823,35.079,-52.519,51.87)]
      if(n===1)above.push(...open)
      else{
        below.push(...open)
        guard(r,-23.697,0,49.572,35.197)
        for(const x of [-41.295,-6.124])guard(r,x,0,56.814,14.49,half)
        guard(r,-52.509,0,43.492,16.851,half)
      }
    }
  }
  r.floorVoids.push(...below)
  m.slab(r.outer,0,n===1?0xa3a09b:0xbebcb8,TILE,below)
  m.slab(r.outer,h,0xd7d6d3,PANEL,above,true)
  yield
  lightGrid(r,seven,above)
  perimeter(r,seven)
  yield* planWalls(r,seven)
  vestibules(r,seven)
  if(seven){
    r.elevator(4.011,11.885,-half,true,undefined,'Engineering 7',1.173)
    r.elevator(4.011,4.066,-half,false,undefined,'Engineering 7',.763)
  }else r.elevator(4.021,45.032,-half,true,undefined,'Engineering 5',.472)
}
