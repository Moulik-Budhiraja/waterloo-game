import {aboveCourt,clerestoryEdge,insetCourt,openCourt} from './health-roof.ts'
import {whiteStair} from './health-stair.ts'
import {boxRing,inRing,local,segments,type Pt,type Ring} from './geo.ts'
import {insideDistance} from './layout.ts'
import {ink,ivory,pi,half,silver} from './furniture.ts'
import {LIGHT,PAINT,PANEL,PLASTER,STEEL,STONE,TILE} from './mesh.ts'
import {partitions} from './measured.ts'
import {guard,returnStair} from './stairs.ts'
import {courtJoin,courtStart,expHeights,foyer,hallHeights,hallmanYaw,office,officeYaw,prepEdge,raisedWing,vestibule,walkway} from './health-plan.ts'
import type {Room} from './room.ts'

export const snow=0xe8e9e6,aluminium=0xb7bcbd
export const gallery=hallHeights[2]-expHeights[2]
export const rect=(x:number,z:number,u:number,v:number):Ring=>[[x,z],[u,z],[u,v],[x,v]]
export const foyerCut:Ring=[[32.64,15.57],[39.53,15.57],[39.53,38.37],[32.64,38.37]]
export const cafeCut:Ring=[[21.03,44.03],[39.4,44.03],[42.31,47.04],[42.31,50.4],[40.14,53.39],[21.03,53.39]]
export const hallCut:Ring=[[89.49,-47.99],[100.13,-47.99],[102.38,-45.74],[102.38,-35.21],
  [99.49,-35.21],[99.49,-45.07],[89.49,-45.07]].map(([x,z])=>office(x,z))

// Switch the drawing grid, model height and collision datum together. Use
// for measured walls and built-ins only. Props remain in the building grid.
export function frame(r:Room,y:number,a:number,draw:()=>void){
  const {yaw,h}=r
  r.y+=y;r.h-=y;r.yaw+=a
  r.m.frame(0,y,0,a,()=>r.glass.frame(0,y,0,a,draw))
  r.y-=y;r.h=h;r.yaw=yaw
}

type Stair={x:number,z:number,a:number,w:number,run:number,landing:number,top:number,mirror?:number,raised?:boolean}
const exp:Stair[]=[
  {x:1.808,z:5.11,a:0,w:1.286,run:3.394,landing:1.194,top:4},
  {x:1.757,z:33.981,a:pi,w:1.265,run:3.275,landing:1.275,top:2},
  {x:24.72,z:37.149,a:half,w:1.231,run:2.723,landing:1.278,top:4}
]
const oblique=(x:number,z:number,a:number,w:number,run:number,landing:number):Stair=>{
  const [u,v]=office(x,z)
  return {x:u,z:v,a:a+officeYaw,w,run,landing,top:3}
}
const hall:Stair[]=[
  {x:44.065,z:12.889,a:pi+hallmanYaw,w:1.328,run:3.24,landing:1.327,top:3,raised:true},
  {x:77.423,z:4.14,a:hallmanYaw,w:1.298,run:3.269,landing:1.247,top:3},
  oblique(85.268,-51.241,half,1.232,3.65,1.338),
  oblique(105.614,-57.358,-half,1.176,1.907,1.164),
  oblique(105.655,-30.847,pi,1.196,2.276,1.101)
]
const wells=(r:Room)=>r.l.b.ref==='HLTH'?exp:r.l.b.ref==='BMH'?hall:[]
export function voids(r:Room,level:number){
  return wells(r).filter(q=>level>1&&q.top>=level).map(({x,z,a,w,run,landing})=>{
    const length=run+landing+.025
    return boxRing(...local(x,z,a,0,-length*.5),w*2+.048,length,a)
  })
}
export function stairs(r:Room){
  const n=r.level,m=r.m,expansion=r.l.b.ref==='HLTH'
  const levels=expansion?expHeights:hallHeights
  const headroom=r.headroom
  r.headroom=(u,v)=>wells(r).some(({x,z,a,w,run,landing,top})=>{
    const [i,j]=local(0,0,-a,u-x,v-z)
    return n<top&&Math.abs(i)<w+.23&&j<.285&&j>-run-landing-.23
  })?r.h+2.74:headroom(u,v)
  for(const {x,z,a,w,run,landing,top,mirror=1,raised} of wells(r)){
    if(n>top)continue
    for(let lower=1;lower<top;lower++){
      if(n!==lower&&n!==lower+1)continue
      const offset=lower===1&&(expansion||raised)?foyer:0
      const rise=levels[lower+1]-levels[lower]-offset
      frame(r,lower===n?offset:0,0,()=>returnStair(r,x,z,a,w,run,landing,rise,lower,false,mirror))
    }
    if(n===1||n===top){
      const [u,v]=local(x,z,a,(n===1?1:-1)*mirror*w*.5,.032)
      frame(r,n===1&&(expansion||raised)?foyer:0,0,()=>guard(r,u,0,v,w,a,0xa8a7a2,.1))
    }
    const [u,v]=local(x,z,a,0,.928)
    const h=n===1&&expansion?foyer:0
    m.box(u,r.h-.122,v,1.68,.054,.23,0xfff9e9,LIGHT,a)
    m.frame(x,h,z,a,()=>{
      m.box(0,2.441,.025,1.033,.298,.053,0x434e53)
      r.label('STAIR  '+n,0,2.438,.056,.895,.225,0,0x434e53,ivory)
    })
  }
}

// Same-level changes in grade use the floor function underfoot. The
// half-landings align with the two short ramps beside each staircase.
export function slope(r:Room,from:Pt,to:Pt,width:number,y:number,end:number,steps=0,bars:number[]=[]){
  const m=r.m
  const a=Math.atan2(from[1]-to[1],to[0]-from[0])
  const length=Math.hypot(to[0]-from[0],to[1]-from[1])
  m.frame(from[0],y,from[1],a,()=>{
    const dy=end-y
    if(steps){
      for(let i=0;i<steps;i++){
        const h=Math.max(i*dy/steps,(i+1)*dy/steps),d=Math.abs(dy/steps)
        m.box((i+.5)*length/steps,h-d*.5-.036,0,length/steps+.008,d+.072,width,0xd9d5cb,STONE)
        const u=(i+(dy<0?1:0))*length/steps+(dy<0?-.027:.027)
        m.box(u,h+.004,0,.047,.011,width-.02,0x555a5c,STEEL)
      }
    }else{
      const w=width/2
      m.quad([0,0,w],[length,dy,w],[length,dy,-w],[0,0,-w],0xd6d4cd,TILE)
      for(const k of [-w,w])m.quad([0,0,k],[0,-.215,k],[length,dy-.215,k],[length,dy,k],0xbebcb7,STONE)
    }
    for(const t of bars){
      const count=Math.max(1,Math.ceil(length/1.43))
      const v=t-width/2
      for(let j=0;j<=count;j++)m.post(j/count*length,j/count*dy-.104,v,1.062,.025,silver,8,.025,STEEL)
      for(const h of [.704,.964])m.tube([0,h,v],[length,dy+h,v],.023,.023,silver,8,STEEL)
      r.barriers.line(r.world(...local(...from,a,0,v)),r.world(...local(...to,a,0,v)),.038,
        r.y+Math.min(y,end)-.33,r.y+Math.max(y,end)+1.02,true,r.l)
    }
  })
}

// Handrail fixed to the west wall, and a continuous glass return above
// the small concrete curb on the open side. The ramp drops 612 mm.
function southRamp(r:Room){
  const m=r.m,a=32.94,b=42.04,l=32.673,x=34.121,h=foyer
  slope(r,[33.34,a],[33.34,b],1.58,h,0)
  m.quad([x-.047,h+.139,a],[x-.047,.139,b],[x+.047,.139,b],[x+.047,h+.139,a],snow,STONE)
  for(const s of [-1,1]){
    const p=x+.047*s
    m.quad([p,h+.139,a],[p,h-.376,a],[p,-.376,b],[p,.139,b],0xa59c85,STONE)
    m.quad([p,.139,b],[p,-.376,b],[p,h-.376,a],[p,h+.139,a],0xa59c85,STONE)
  }
  const n=6
  for(let j=0;j<n;j++){
    const u=j/n,v=(j+1)/n,z=a+u*(b-a)+.006,Z=a+v*(b-a)-.006
    const y=h*(1-u),Y=h*(1-v)
    r.glass.quad([x,y+.126,z],[x,Y+.126,Z],[x,Y+1.149,Z],[x,y+1.149,z],0xb9d8d7)
    m.box(x,y+.643,z,.014,1.019,.012,0x98a7a2,STEEL)
    for(const k of [.16,.83]){
      const t=(j+k)/n,H=foyer*(1-t),w=a+t*(b-a)
      for(const [U,V]of [[l,32.61],[x-.08,x]]){
        m.tube([U,H+.816,w],[V,H+.816,w],.015,.015,silver,6,STEEL)
        m.post(U,H+.809,w,.082,.014,silver,7,.014,STEEL)
        m.tube([V,H+.817,w],[V+.018,H+.817,w],.042,.042,silver,8,STEEL)
      }
    }
  }
  m.tube([x,h+1.149,a],[x,1.149,b],.026,.026,0x665e55,6,STEEL)
  for(const u of [l,x-.08]){
    m.tube([u,h+.91,a],[u,.91,b],.021,.021,0x9d978c,8,STEEL)
    m.tube([u,h+.91,a-.195],[u,h+.91,a],.021,.021,0x9d978c,8,STEEL)
    m.tube([u,.91,b],[u,.91,b+.195],.021,.021,0x9d978c,8,STEEL)
  }
  r.wall([l,a],[l,b],.035,1.606)
  r.wall([x,a],[x,b],.072,1.747)
}

export function gradeChanges(r:Room){
  if(r.level!==1)return
  if(r.l.b.ref==='BMH'){
    slope(r,[44.58,8.44],[44.58,9.61],2.24,0,foyer,4,[.082,2.16])
    r.m.horizontal(44.06,foyer,11.379,3.26,3.54,0xb9b6ae,TILE)
    return
  }
  if(r.l.b.ref!=='HLTH')return
  slope(r,[34.703,6.015],[34.703,7.18],5.015,vestibule,foyer,4,[.08,2.267,4.86])
  const high=(vestibule+foyer)*.5
  // Entry ramps have a landing level with the Hallman North link.
  slope(r,[38.43,6.015],[38.43,9.64],2.44,vestibule,high,0,[.08,2.334])
  r.m.horizontal(38.43,high,10.5225,2.44,1.765,0xd6d4cd,TILE)
  slope(r,[38.43,11.405],[38.43,14.37],2.44,high,foyer,0,[.08,2.334])
  r.m.box(38.18,1.068,15.54,2.058,.912,.148,snow,PLASTER)
  r.wall([37.12,15.54],[39.21,15.54],.074,1.576)
  slope(r,[39.65,10.168],[43.43,10.168],2.304,high,foyer,0,[.084])
  r.wall([37.21,9.64],[37.21,11.405],.074,1.97)
  r.m.tube([37.21,high+.964,9.64],[37.21,high+.964,11.405],.023,.023,silver,8,STEEL)
  slope(r,[36.89,36.424],[36.89,37.36],5.52,foyer,0,4)
  const x=35.692,m=r.m
  // The 37.2 m box in the furniture drawing is a handrail end, not
  // a full-height post through the landing.
  for(const [z,h]of [[35.889,foyer],[37.726,0]]){
    m.box(x,h+.512,z,.045,1.022,.053,0x767978,STEEL)
  }
  for(const [z,h,Z,H]of [[35.889,foyer,36.217,foyer],[36.217,foyer,37.44,0],[37.44,0,37.726,0]]){
    m.tube([x,h+1.014,z],[x,H+1.014,Z],.026,.026,0x777777,7,STEEL)
  }
  r.wall([x,35.889],[x,37.726],.047,1.63)
  southRamp(r)
  slope(r,[35.72,54.64],[35.72,56.425],6.34,0,walkway,7,[.092,2.286,4.139,6.25])
  slope(r,[30.78,56.19],[25,56.19],1.28,0,walkway/2,0,[.015,1.244])
  slope(r,[25,57.34],[32.55,57.34],1.02,walkway/2,walkway,0,[.042,.983])
  r.m.horizontal(24.365,walkway/2,56.77,1.27,2.44,0xd3d0ca,TILE)
  r.m.horizontal(31.665,0,56.19,1.77,1.28,0xd3d0ca,TILE)
  for(const [a,b] of [[[23.73,57.94],[23.73,55.55]],[[23.73,55.55],[25,55.55]],[[30.78,56.83],[32.55,56.83]]] as [Pt,Pt][]){
    r.wall(a,b,.052,1.2)
    r.m.tube([a[0],.881,a[1]],[b[0],.881,b[1]],.024,.024,silver,8,STEEL)
    r.m.post(...[a[0],walkway/2,a[1],1.43,.028,silver] as const)
  }
}

export function foyerStair(r:Room){
  if(r.level>2)return
  whiteStair(r)
  if(r.level===1)return
  function overlook(x:number,y:number,z:number,w:number,a=0){
    guard(r,x,y,z,w,a,0,.095)
    const count=Math.ceil(w/1.496)
    r.m.frame(x,y,z,a,()=>{
      r.m.box(0,.052,0,w,.102,.09,0xdbdfd6,STEEL)
      r.m.box(0,-.067,.011,w,.184,.054,0xc5d1ca,PAINT)
      for(let i=1;i<count;i++){
        const p=w*(i/count-.5)
        r.m.box(p,.415,0,.013,1.353,.047,0xd6ded9,STEEL)
        for(const k of [-1,1])for(const h of [-.022,-.133]){
          r.m.tube([p+k*.059,h,-.051],[p+k*.059,h,.051],.024,.024,silver,7,STEEL)
        }
      }
    })
  }
  overlook(34.846,0,15.59,4.44)
  overlook(39.311,0,15.59,.337)
  overlook(32.627,0,26.954,22.76,half)
  overlook(36.101,gallery,38.36,6.904)
  r.wall([32.66,38.36],[39.51,38.36],.053,1.115)
  // Stair at 2834C down to the older Matthews floor, within level two.
  slope(r,[31.467,33.129],[31.467,35.563],2.011,0,gallery,8,[.106,1.928])
  // The exposed side of the lift shaft and return at the corner of
  // 2677 reach the lower floor. Avoid leaving the slab edge floating.
  frame(r,gallery,0,()=>{
    r.m.box(32.349,r.h*.5,38.687,.477,r.h,.481,snow,PLASTER)
    r.block(32.349,38.687,.477,.481,0,r.h)
    r.divider(30.385,35.945,6.194,half,snow)
    r.m.box(25.542,-gallery*.5,39.018,9.513,-gallery,.16,snow,PLASTER)
    r.m.box(32.551,-gallery*.5,34.352,.178,-gallery,2.462,snow,PLASTER)
  })
  r.stairs.push({bottom:r.world(31.467,33.129),top:r.world(31.467,35.563),width:2.02,
    lower:2,level:2,y:r.y,rise:gallery,landing:0})
  for(const [x,z,w,d] of [[31.367,37.304,2.265,3.483],[30.18,41.665,18.74,5.304],[43.04,44.565,7.63,12.55]]){
    r.stairs.push({bottom:r.world(x,z-d/2),top:r.world(x,z+d/2),width:w,lower:2,level:2,
      y:r.y+gallery,rise:0,landing:0})
  }
}

function measuredExp(r:Room){
  const n=r.level
  // The long theatre wall drifts 34 mm across the drawing. It and the
  // 2692 return at the edge of the structural grid evade axis pairing.
  if(n===2){
    r.divider(32.601,3.849,7.443,half,snow)
    r.divider(13.955,30.452,27.314,0,snow)
  }
  const zone=(x:number,z:number)=>n===1&&raisedWing(x,z)?x>16.96&&z>11.53&&z<28.43?1:2:0
  for(const id of n===1?[0,1,2]:[0]){
    frame(r,id?foyer:0,0,()=>{
      const h=r.h
      if(id===1)r.h=2.307
      partitions(r,{
        color:snow,trim:0x727778,wood:0x896044,
        skip:(x,z,w,d)=>zone(x,z)!==id||insideDistance(x,z,r.outer)<.242||
          n===1&&x>32.11&&z<31&&z>7.815||n===1&&x>24.38&&x<25.1&&z>32.41&&z<33.13||
          n===1&&x>17.145&&x<17.568&&z>11.6&&z<28.43&&d>.66||
          n===1&&x>4.74&&x<17.13&&(Math.abs(z-11.51)<.07||Math.abs(z-28.525)<.07)&&w>.8||
          n===1&&x>25.5&&z>41.5&&w<.53&&d<.53||
          n===1&&Math.abs(x-36.65)<.31&&Math.abs(z-37.245)<.26||
          n===2&&x>24.682&&x<25.261&&z>11.522&&z<28.45&&d>.248||
          n===2&&x>30.275&&z>=32.51&&z<39.125||
          n===2&&x<24.105&&z>30.22&&z<30.81||
          n===4&&x<3&&z>9.56&&z<10.67,
        door:(x,z)=>{
          if(zone(x,z)!==id||x>32||x<.45||n===1&&x>23.98&&x<24.9&&z>9.48&&z<30.4||
            n===1&&x>20.51&&z>39.2||n===2&&z>38.99)return 'omit'
          if(n===1&&x>19&&x<24.7&&z>=12&&z<28||
            n===2&&x>24.8&&x<28.7&&z>12&&z<28||
            n===3&&x>21&&x<29.1&&z>18&&z<28.85||
            n===4&&x>24.8&&x<28.67&&z>14&&z<29)return 'closed'
          return 'open'
        }
      })
      r.h=h
    })
  }
}

function measuredHall(r:Room,key:string,angle:number){
  const n=r.level
  const clip=r.outer.map(([x,z])=>local(0,0,-angle,x,z))
  const position=(u:number,v:number)=>local(0,0,angle,u,v)
  const omit=(u:number,v:number)=>{
    const [x,z]=position(u,v)
    return n===1&&angle===officeYaw&&(
      // The round posts, the narrower white return and the two jambs
      // are modeled from both views down the 1801 vestibule.
      Math.abs(u-79.756)<.074&&(Math.abs(v+47.063)<.099||Math.abs(v+49.408)<.099)||
      Math.abs(u-73.37)<.12&&Math.abs(v+48.69)<.11)||
      n===1&&angle===officeYaw&&u>99.94&&u<102&&Math.abs(v+29.93)<.16||
      n===1&&x>94.68&&x<95.19&&z>17.46&&z<19.46||
      // A tiny diagonal fill at the 1005 jamb appears a second time
      // as a 33 cm square when the Hallman grid is applied to BMH-01.
      n===1&&angle===hallmanYaw&&Math.abs(u-93.935)<.01&&Math.abs(v-46.46)<.01||
      angle===officeYaw&&u>106.37&&u<108.71&&v> -57.64&&v< -56.989||
      angle===officeYaw&&u>105.4&&u<106.082&&v> -30.74&&v< -27.58||
      n<=2&&Math.hypot(x-66.398,z-51.272)<1.918||
      Math.hypot(x-108.042,z-38.183)<1.695||
      n===1&&x<45.55&&z>8.35&&z<12.8||
      n===1&&x>20.37&&x<24.29&&z<58.72||
      n===1&&z>84.16&&z<86.29&&x>31.956&&x<37.18||
      x>44.17&&x<46.93&&z>45.25&&z<48.04
  }
  frame(r,0,angle,()=>{
    partitions(r,{
      key:key+'-'+n,clip,color:n===1?0xe4ded2:0xe5e2db,trim:0x625f58,wood:0x916344,
      skip:(u,v,w,d)=>omit(u,v)||insideDistance(u,v,clip)<.231||Math.min(w,d)<.039,
      door:(u,v)=>{
        if(omit(u,v))return 'omit'
        // The door into 3502 serves the lift landing beside the roof
        // glazing. Keep it open across the edge of the service zone.
        if(n===3&&angle===officeYaw&&Math.hypot(u-103.01,v+48.52)<.17)return 'open'
        if(n===1&&angle===officeYaw&&(
          Math.abs(v+49.73)<.1&&(Math.abs(u-90.13)<.1||Math.abs(u-86.2)<.1)||
          Math.abs(v+44.95)<.1&&Math.abs(u-88.67)<.1))return 'omit'
        const [x,z]=position(u,v)
        if(x>78.9&&x<89.1&&z>3.7&&z<11.97||
          x>108&&x<118.38&&z>31.6&&z<40.04||
          n===1&&x>24.31&&x<32.6&&z>58.1&&z<68.92||
          x>57.9&&x<68.99&&z>65.9&&z<71.1)return 'closed'
        return 'open'
      }
    })
  })
}
export function healthWalls(r:Room){
  if(r.l.b.ref==='HLTH')measuredExp(r)
  else{
    measuredHall(r,'LHI',hallmanYaw)
    if(r.l.b.ref==='BMH')measuredHall(r,'BMH',officeYaw)
  }
  // Elevated wings have different perimeters from the ground-floor walks.
  if(!r.ground)for(const [a,b] of segments(r.outer,true)){
    if(r.level===2&&(a===courtJoin&&b===courtStart||a===courtStart&&b===courtJoin))continue
    r.wall(a,b,.094,r.h+.315)
  }
}

export function floors(r:Room){
  const n=r.level,m=r.m,expansion=r.l.b.ref==='HLTH',hall=r.l.b.ref==='BMH'
  const wells=voids(r,n)
  const tone=n===1?0xc9bfae:0xbab6ad
  if(!expansion){
    if(hall&&n>=2){
      wells.push(hallCut)
      r.holes.push(hallCut)
      for(const [a,b] of segments(hallCut,true))r.wall(a,b,.054,r.h)
      // The survey uses a diagonal at the edge of the stair well. It is
      // outside the two orthogonal partition grids used for this wing.
      if(n===3){
        const [x,z]=office(101.255,-46.865),width=2.25*Math.SQRT2
        m.frame(x,0,z,officeYaw-pi/4,()=>{
          m.box(0,.075,0,width,.15,.111,0x5a5653,STEEL)
          m.box(0,1.065,0,width,.081,.128,0x90623f,PAINT)
          m.box(0,1.008,0,width,.05,.06,0x625955,STEEL)
          for(let i=-9;i<=9;i++)m.box(i*width/18,.56,0,.029,.94,.039,0x675b53,STEEL)
        })
      }
    }
    if(hall&&n===1)wells.push(rect(49.13,68.88,57.61,80.602))
    m.slab(r.outer,0,tone,TILE,wells)
    const holes=voids(r,n+1)
    if(hall&&n<3)holes.push(hallCut)
    m.slab(hall&&n===1?insetCourt(r.outer,28):hall&&n===3?clerestoryEdge():r.outer,r.h,0xdad7d0,PANEL,holes,true)
    if(hall&&n===3)r.headroom=(x,z)=>aboveCourt(x,z)?r.h+.271:r.h
    if(hall&&n===2)r.headroom=(x,z)=>inRing(x,z,hallCut)?r.h+1.152:r.h
    if(hall&&n===1)r.headroom=(x,z)=>{
      if(inRing(x,z,hallCut)||openCourt(x,z))return 7.12
      const [u,v]=local(0,0,-officeYaw,x,z)
      if(u>99.4&&u<104.11&&v< -26.41&&v> -35.21)return 2.248
      if(u>84.28&&u<104.14&&v> -49.72&&v< -45.20||
        u>102.23&&u<104.14&&v> -45.20&&v< -35.21)return 2.415
      return r.h
    }
    return
  }
  const theatre=rect(.41,9.63,23.948,30.32)
  if(n===1){
    const plate:Ring=[[0,0],[0,39.04],...prepEdge,[32.55,39.04],[32.55,32.94],[34.13,32.94],[34.13,36.424],
      [39.65,36.424],[39.65,7.18],[32.01,7.18],[32.01,0]]
    m.slab(plate,foyer,0xe1dfd7,TILE)
    m.slab(rect(32.01,-1.26,39.65,6.015),vestibule,0xdddcd3,TILE)
    const cafe:Ring=[[20.81,39.04],[20.81,57.99],[23.73,57.99],[23.73,55.55],[32.55,55.55],
      [32.55,54.64],[38.89,54.64],...r.outer.slice(9,17),[39.65,37.36],[34.13,37.36],
      [34.13,42.04],[32.55,42.04],[32.55,39.04],...prepEdge.slice().reverse()]
    m.slab(cafe,0,0xdedbd0,TILE)
    for(const [p,q,w,a]of segments(prepEdge))
      m.box((p[0]+q[0])/2,foyer/2,(p[1]+q[1])/2,w+.015,foyer,.107,0xbab5aa,STONE,a)
    m.slab(rect(32.55,56.425,38.89,58.24),walkway,0xb4afa3,TILE)
    m.slab(rect(20.81,53.415,38.89,58.24),3.185,0xdcdcd9,PANEL,[],true)
    m.slab(rect(39.65,9.018,43.43,11.32),3.374,0xe3e1de,PANEL,[],true)
    r.headroom=(x,z)=>x>32.4&&z>15.15&&z<38.37?8.59:x<24.1&&z>9.56&&z<30.35?8.78:
      z>44&&z<53.69?7.118:z>=38.37?3.366:r.h
  }else if(n===2){
    const entranceVoid=rect(32.286,-1.11,39.531,2.365)
    wells.push(entranceVoid)
    r.holes.push(entranceVoid)
    r.wall([32.286,-1.11],[32.286,2.365],.056)
    const high:Ring=[[0,0],[0,39.04],[30.455,39.04],[30.455,33.129],[32.64,33.129],
      [32.64,15.57],[39.65,15.57],[39.65,-1.26],[32.01,-1.26],[32.01,0]]
    const low:Ring=[[30.455,35.563],[30.455,39.04],[20.81,39.04],[20.81,53.69],[41.17,53.69],
      [44.37,50.82],courtStart,courtJoin,[39.65,38.053],[32.64,38.31],[32.64,35.563]]
    m.slab(high,0,0xd5d3c9,TILE,[...wells,theatre])
    m.slab(high,-.353,snow,PANEL,[...wells,theatre],true)
    m.slab(low,gallery,0xcac6bc,TILE,[cafeCut])
    m.slab(low,gallery-.324,snow,PANEL,[cafeCut],true)
    r.holes.push(foyerCut,cafeCut)
    for(const [a,b,len,angle] of segments(cafeCut,true)){
      if(a[1]>50&&b[1]>50||a[0]<21.1&&b[0]<21.1)continue
      frame(r,gallery,0,()=>guard(r,(a[0]+b[0])/2,0,(a[1]+b[1])/2,len,angle))
    }
    m.slab(r.outer,r.h,0xeeeeec,PLASTER,voids(r,3),true)
  }else{
    m.slab(r.outer,0,0xb4b6af,TILE,wells)
    m.slab(r.outer,r.h,0xe3e1de,PANEL,voids(r,n+1),true)
  }
}
