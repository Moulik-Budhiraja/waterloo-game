import {X,Z,unit,deckCentre,deckWidth,piYaw,piBase,piOrigin,institute,piStair,plot,courtY,piRing,reflecting,piGround} from './perimeter-plan.ts'
import {struts} from './perimeter-shell.ts'
import {drawSteps,stepRails} from './site-stairs.ts'
import {segments} from './geo.ts'
import {STEEL,STONE,WATER,WOOD,SOIL,SLATS,type Batch} from './mesh.ts'
import type {CampusProps} from './site.ts'

const steel=0x666865
function waterCourt(m:Batch){
  for(const p of reflecting){
    const line=piRing(p)
    m.slab(line,-4.381,0x587578,WATER)
    for(const [a,b,w,yaw] of segments(line,true)){
      const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
      m.box(x,-4.827,z,w+.079,.906,.18,0x383e40,STONE,yaw)
      m.box(x,-4.352,z,w+.024,.052,.168,0x7c8280,STEEL,yaw)
    }
  }
  for(let i=0;i<6;i++){
    const u=X(69+49*i)
    m.box(u,-2.047,Z(186),.249,5.34,.563,0xa2a8a5,STEEL)
    m.box(u,-4.337,Z(186),.451,.334,.775,steel,STONE)
  }
  // Separate water, deck and promenade elevations. The north plank ramps
  // down to a threshold while its stringers shade the wall of the pool.
  for(let i=0;i<46;i++){
    const a=100+i*73/46,b=100+(i+1)*73/46,v=(a+b)/2
    const u=v<154?420:v<167?441:397
    m.box(X((380+u)/2),(piGround(...plot(391,v))??piBase)-.058,Z(v),X(u)-X(380),.138,Z(b)-Z(a)-.006,0x9d8266,WOOD)
  }
  for(let j=0;j<5;j++)m.box(X(380),piBase+.495,Z(104+16*j),.044,.997,.044,steel)
  for(const y of [.183,.484,.983]){
    m.tube([X(380),piBase+y+.248,Z(100)],[X(380),piBase+y,Z(122)],.021,.021,steel)
    m.tube([X(380),piBase+y,Z(122)],[X(380),piBase+y,Z(173)],.021,.021,steel)
  }
  // Repeated, narrow seats on the edge of the long pool.
  for(let i=0;i<6;i++){
    const u=X(78+47*i)
    m.box(u,-3.808,Z(100),3.944,.288,.629,0x93948c,STONE)
    for(let j=0;j<5;j++)m.box(u,-3.552,Z(100)+.109*(j-2),3.897,.229,.097,0x896349,WOOD)
  }
}
function west(m:Batch){
  // The stair crosses the sunken end court on a narrow footbridge before
  // reaching the sloping garden roof. Keep both front edges continuous.
  m.box(X(75),-3.925,Z(267.5),9.58,.225,5.892,0x87817b,STONE)
  for(const u of [50,101])m.box(X(u),-2.149,Z(267.4),.358,3.801,5.751,0x817e79,STONE)
  for(let j=0;j<66;j++){
    const u=44+241*j/66,v=44+241*(j+1)/66,x=(X(u)+X(v))*.5
    const y=courtY((u+v)/2),w=X(v)-X(u)
    m.box(x,y-.102,Z(deckCentre),w+.002,.202,deckWidth,0xb7aea0,STONE)
    if(u>106){
      m.box(x,y-.265,Z(273),w+.012,.398,Z(297)-Z(249),0x78804f,SOIL)
      m.box(x,(y-4.467)/2,Z(264.1),w+.011,y+3.987,4.135,0xa7a9a5)
    }
    if(j%3===0||j===65)for(const side of [1,-1]){
      const z=Z(deckCentre)+side*(deckWidth/2-.036)
      m.post(x,y-.161,z,1.173,.024,steel)
      const next=Math.min(285,u+12)
      for(const d of [.31,.554,.766,1.008])m.tube([X(u),courtY(u)+d,z],[X(next),courtY(next)+d,z],d>.9?.034:.009,.015,steel)
    }
  }
  for(const u of [135,154,173,192,211,230,249]){
    const y=courtY(u)
    m.box(X(u),y+.078,Z(262),1.849,.379,1.396,0xb4afa2,STONE)
    m.box(X(u),y+.345,Z(262),1.554,.267,1.119,0x5b743d,SLATS)
  }
}

export function instituteSite(site:CampusProps){
  if(!site.plan.layouts.some(l=>l.b.id===institute&&l.b.ref==='PI'))return
  const grid=site.physics.outdoor
  for(const [u,v] of struts)grid.circle(...plot(u,v),.389,-4.331,4.57)
  grid.line(plot(380,100),plot(380,173),.039,piBase-.35,-2.607,true)
  stepRails(piStair,grid)
  for(const k of [-1,1]){
    grid.line(plot(44,deckCentre+k*(deckWidth/2-.036)/unit),plot(285,deckCentre+k*(deckWidth/2-.036)/unit),.041,-.489,1.837,true)
  }
  for(let i=0;i<6;i++){
    const u=78+47*i
    grid.box(...plot(u,100),3.94,.606,piYaw,-4.218,.771,false)
    for(const j of [-1,0,1]){
      const [x,z]=plot(u+j*7.1,99.45)
      site.seat(x,-3.932,z,piYaw+Math.PI)
    }
  }
  site.add(...plot(407,115),m=>m.frame(piOrigin[0],0,piOrigin[1],piYaw,()=>waterCourt(m)))
  site.add(...plot(90,284),m=>{
    drawSteps(m,piStair)
    m.frame(piOrigin[0],0,piOrigin[1],piYaw,()=>west(m))
  })
}
