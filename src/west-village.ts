import {villageUpper} from './west-v1-hall.ts'
import {villageLower} from './west-laundry.ts'
import {mudies} from './west-mudies.ts'
import {Batch,BRICK,STEEL,STONE,ROOF,TILE,PANEL,WOOD,CARPET,SLATS} from './mesh.ts'
import {bounds,inRing,local,segments,type Ring,type Pt} from './geo.ts'
import type {Room} from './room.ts'
import type {Skin} from './park-club-kit.ts'
import {flight,guard,returnStair} from './stairs.ts'
import {vOutline,vEast,vNorth,vTier,vOrigin,vYaw,vSteps,vBase,terraceGrade} from './west-plan.ts'
import {baseFacade,bay,brick,cream,gold,iron,pi,ribbon,steelRail,trim} from './west-shell.ts'
import {gamesLounge,villageWelcome} from './west-v1-commons.ts'

const terrace=vTier+.025
const enclosure:Ring=[[-4.775,-11.844],[-4.775,-8.752],[6.221,-8.752],[6.221,-11.844]]
const laundry:Ring=[[-11.795,-31.73],[-11.795,-3.975],[38.846,-3.975],[38.846,-31.73]]
const cellar:Ring=[[29.147,-27.711],[29.147,-22.016],[33.597,-22.016],[33.597,-27.711]]
const upstairs=[
  {p:vNorth,h:8.683},{p:vEast,h:9.704}
]
const terracePerimeter:Ring=[
  [vSteps.left,vSteps.top-vSteps.width*.5],...vOutline.slice(9),...vOutline.slice(0,9),
  [vSteps.left,vSteps.top+vSteps.width*.5]
]

function exteriorSteps(m:Batch,near:boolean){
  const s=vSteps,end=s.top+s.width*.5,colour=0xb4afa1
  const y=(u:number,v:number)=>terraceGrade(u,v)-vBase
  function stairs(x:number,z:number,u:number,v:number,n:number,w:number,across=false){
    const dx=(u-x)/n,dz=(v-z)/n
    const W=across?Math.abs(dx)+.003:w,D=across?w:Math.abs(dz)+.003
    for(let j=0;j<n;j++){
      const a=x+(j+.5)*dx,b=z+(j+.5)*dz,h=y(a,b)
      m.box(a,h*.5-.261,b,W,h+.522,D,colour,STONE)
      if(near&&n!==1)m.box(a-dx*.401,h+.003,b-dz*.401,across?.042:W-.045,.012,across?D-.045:.042,0x746e62,STEEL)
    }
  }
  function side(u:number,v:number,x:number,z:number){
    const n=Math.ceil(Math.hypot(x-u,z-v)/.174)
    for(const h of [.166,1.044])m.tube([u,y(u,v)+h,v],[x,y(x,z)+h,z],.029,.029,iron,6,STEEL)
    for(let j=0;j<=n;j++){
      const a=u+(x-u)*j/n,b=v+(z-v)*j/n
      const w=j%6===0||j===n?.051:.019
      m.box(a,y(a,b)+.461,b,w,1.161,w,iron,STEEL)
    }
  }
  const u=(s.left+s.right)/2,v=(s.back+s.near)/2,x=(s.inner+s.outer)/2
  stairs(x,s.foot,x,s.first,7,s.outer-s.inner)
  stairs(x,s.first,x,s.back,1,s.outer-s.inner)
  stairs(s.inner,v,s.right,v,8,s.near-s.back,true)
  stairs(u,s.back,u,s.near,1,s.right-s.left)
  stairs(u,s.near,u,s.return,14,s.right-s.left)
  stairs(u,s.return,u,end,1,s.right-s.left)
  if(!near)return
  side(s.inner,s.foot,s.inner,s.first)
  side(s.outer,s.foot,s.outer,s.first)
  side(s.inner,s.first,s.inner,s.near)
  for(const d of [s.back,s.near])side(s.right,d,s.inner,d)
  side(s.left,s.back,s.right,s.back)
  for(const a of [s.left+.206,s.right])side(a,s.near,a,s.return)
  side(s.right,s.return,s.right,end)
  side(s.right,end,s.left,end)
}

// The two raised blocks meet at the short side of the glazed link. Leave
// that passage open, and put the outer doorways on the courtyard side.
function upperEdges(visit:(p:Pt,q:Pt,h:number,open:boolean)=>void){
  for(const {p:ps,h} of upstairs){
    for(const [i,[p,q,len,a]] of [...segments(ps,true)].entries()){
      const cuts=ps===vEast&&i===0?[0,3.032,11.982,14.626,len]:
        ps===vNorth&&i===1?[0,6.112,8.671,len]:
        ps===vNorth&&i===3?[0,.676,3.012,len]:
        ps===vNorth&&i===4?[0,len]:[0,len]
      for(let j=1;j<cuts.length;j++){
        const shared=ps===vEast&&i===0&&j===1||ps===vNorth&&i===4
        const door=ps===vEast&&i===0?j===3:cuts.length===4&&j===2
        if(!shared)visit(local(...p,a,cuts[j-1],0),local(...p,a,cuts[j],0),h,door)
      }
    }
  }
}

export const villageSkin:Skin=(m,glass,l,gfx,near)=>{
  baseFacade(m,glass,l,gfx,near,vTier,'Village 1',i=>{
    if(i===3||i===6)return {...ribbon,sill:.658,head:3.719,pitch:2.94,jamb:.261}
    if(i===0||i===8||i===10||i===11)return {...ribbon,sill:.853,head:3.313,pitch:4.47,jamb:.87}
    if(i===9)return {...ribbon,sill:1.427,head:2.945,pitch:4.73,jamb:2.021}
  })
  m.frame(vOrigin[0],l.b.base,vOrigin[1],vYaw,()=>{
    m.slab(vOutline,vTier-.022,0xa7a499,STONE,[enclosure])
    exteriorSteps(m,near)
    upperEdges((a,b,top,open)=>{
      const angle=Math.atan2(a[1]-b[1],b[0]-a[0]),len=Math.hypot(b[0]-a[0],b[1]-a[1])
      const high=top-terrace
      m.frame((a[0]+b[0])*.5,terrace,(a[1]+b[1])*.5,angle,()=>{
        if(open){
          m.box(0,(high+2.683)*.5,0,len,high-2.683,.291,brick,BRICK)
          m.box(0,2.691,0,len+.132,.112,.313,trim,STEEL)
          for(const k of [-1,1])m.box(k*(len*.5-.046),1.353,0,.093,2.7,.265,trim,STEEL)
        }else{
          const windows=len>4.9?{sill:.632,head:high-.593,pitch:3.574,jamb:top>9?.359:.996}:undefined
          bay(m,glass,0,len,high,vYaw+angle,brick,near,windows)
        }
        m.box(0,high,.009,len+.065,.168,.394,iron,STEEL)
      })
    })
    for(const {p,h} of upstairs)m.slab(p,h,0x575349,ROOF)
    if(!near)return
    for(const [u,v,w,d] of [[9.12,-22.645,6.51,7.55],[19.387,-22.528,3.212,7.02],[19.022,-9.556,6.491,7.467]]){
      const h=8.69
      m.box(u,h+.321,v,w,.642,d,iron,SLATS)
      m.box(u,h+.672,v,w+.079,.064,d+.09,0x77766e,STEEL)
      for(const k of [-1,1]){
        m.post(u+w*.175*k,h+.737,v+d*.233, .341,.543,0xa5a6a1,12,.541,STEEL)
        m.post(u+w*.175*k,h+1.081,v+d*.233,.045,.515,iron,12)
      }
    }
    m.box(19.618,9.986,27.872,4.884,.621,1.687,0x817f75,SLATS)
    for(let j=0;j<3;j++)m.post(18.113+1.513*j,10.252,27.872,.142,.582,trim,16)
    m.box(7.917,13.793,5.988,.814,18.1,.859,0xb6b2a5,STONE)
    m.post(7.917,22.841,5.988,.46,.393,0x757a7a,10)
    steelRail(m,terracePerimeter,terrace)
  })
}

function stairways(r:Room){
  const m=r.m
  const up=r.level===2,lower=r.level===0
  if(!up){
    returnStair(r,31.372,-22.016,0,2.225,4.017,1.678,3.276,0)
    if(lower){
      // The upper run ends above the laundry corridor. Close its
      // underside so entering from below cannot snap to the top landing.
      m.box(32.484,1.421,-22.105,2.226,2.846,.162,0xac9e8b,BRICK)
      m.box(32.482,1.021,-22.008,1.442,2.048,.084,0x846345,WOOD)
      for(const k of [-1,1])m.box(32.482+k*.071,1.044,-21.923,.031,.277,.048,trim,STEEL)
      r.wall([31.372,-22.016],[33.597,-22.016],.1,2.856)
    }else guard(r,30.259,0,-22.016,2.229,0,iron,.108)
  }
  if(!lower){
    flight(r,{from:[-4.669,-10.298],to:[6.095,-10.298],width:2.971,y:up?-vTier:0,
      rise:vTier,lower:1,landing:1.61,steps:13,timber:true,edge:iron,openRail:iron,draw:!up})
    if(up)guard(r,-4.771,0,-10.298,3.071,pi*.5,iron,.105)
    else r.wall([6.144,-11.778],[6.144,-8.818],.064,4.681)
  }
  const h=r.h
  if(up)r.h=3.727
  r.elevator(-.948,-27.49,0,false,[0,1,2],'Village 1')
  r.h=h
}

function roofCourt(r:Room){
  const {m}=r
  r.h=5.04
  r.headroom=(x,z)=>inRing(x,z,vNorth)?3.747:inRing(x,z,vEast)?4.776:16
  m.slab(r.outer,0,0xada797,STONE,[enclosure])
  upperEdges((a,b,h,open)=>{if(!open)r.wall(a,b,.142,h-terrace)})
  for(const {p,h} of upstairs){
    m.slab(p,.009,0x968c7b,TILE)
    m.slab(p,h-terrace-.122,0xe4ded1,PANEL,[],true)
  }
  for(const [a,b] of segments(terracePerimeter))r.wall(a,b,.068,1.113)
  for(const [u,v,w,d] of [[-30.092,.612,6.026,5.26],[30.249,-9.546,5.904,5.806],
      [-6.621,-22.9,2.713,2.704],[-9.783,-22.9,2.713,2.704],[-6.621,-26.767,2.713,2.704],[-9.783,-26.767,2.713,2.704],
      [-5.676,2.844,2.845,2.762],[-2.356,2.844,2.845,2.762],[.978,2.844,2.845,2.762],[4.378,2.844,2.845,2.762]]){
    m.box(u,.412,v,w,.827,d,brick,BRICK)
    m.box(u,.841,v,w+.138,.117,d+.138,0xb6b3a2,STONE)
    m.horizontal(u,.904,v,w-.159,d-.159,0x53493b)
    r.block(u,v,w+.098,d+.098,0,.914,false)
    for(const k of [-1,1])r.prop('green',u+w*.215*k,v,.643*k,.911,.877)
  }
  r.block(7.917,5.988,.833,.862,0,12)
  m.box(-9.25,.348,15.222,10.376,.705,14.87,0x918a7f,SLATS)
  m.box(-9.25,.728,15.222,10.467,.118,15.042,0xa09889,ROOF)
  r.block(-9.25,15.222,10.467,15.042,0,.881,false)
  villageUpper(r)
  r.zone('Roof court',0,0,81.8,64.6)
}

function serviceFloor(r:Room){
  r.outer=laundry;r.bounds=bounds(laundry);r.h=3.016
  r.headroom=(x,z)=>x>28.83&&x<33.921&&z> -28.038&&z< -21.621?6.377:r.h
  r.m.slab(laundry,0,0xb6b1a0,TILE)
  r.m.slab(laundry,r.h,cream,PANEL,[cellar],true)
  for(const [a,b,d,yaw] of segments(laundry,true)){
    r.wall(a,b,.139)
    r.m.box((a[0]+b[0])/2,r.h/2,(a[1]+b[1])/2,d,r.h,.192,0xcabaaa,BRICK,yaw)
  }
  villageLower(r)
}

function lobby(r:Room){
  r.h=vTier-.202
  r.m.slab(r.outer,0,0xc8baa4,TILE,[cellar])
  r.m.slab(r.outer,r.h,0xe3dfd3,PANEL,[enclosure],true)
  r.headroom=(x,z)=>z> -12.24&&z< -8.337&&x> -5.634&&x<6.447?8.64:
    x< -12.041&&z<9.223?3.328:x< -3.132&&z>9.994?3.019:x>4.123&&z>13.964?3.283:x>19.12&&x<24.35&&z< -22.31&&z> -27.274?2.944:r.h
  r.m.horizontal(-25.651, .014,2.441,28.241,14.462,0xbda98b,WOOD)
  r.m.horizontal(5.41,.012,-21.642,19.114,7.568,0x938372,CARPET)
  gamesLounge(r)
  mudies(r)
  villageWelcome(r)
}

export function villageInterior(r:Room){
  if(r.level===2)roofCourt(r)
  else if(r.level===0)serviceFloor(r)
  else lobby(r)
  stairways(r)
}
