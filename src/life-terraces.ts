import {Batch,ROOF,SLATS,STEEL} from './mesh.ts'
import {type Ring} from './geo.ts'
import {edgeFrame} from './layout.ts'
import {lifeLoft,lifeTower,lifeTop,loftDeck} from './life-centre-plan.ts'

const limestone=0xd5d1c6,flashing=0xbfc3c2,silver=0xa7acae,cinder=0x535453
// Original third storey and the two short upstands trace the spring
// survey. The new plant room follows the oblique return visible in
// the 2025 summer and 2026 leaf-off aerials.
const plant:Ring=[
  [18.741,-45.806],[28.634,-45.806],[28.634,-16.632],
  [14.792,-3.509],[5.162,-11.475],[18.741,-26.571]
]
const roofSteps:Ring[]=[
  [[-42.627,-12.392],[-33.707,-12.392],[-33.707,-3.433],[-44.227,-3.433],
    [-44.227,-7.121],[-42.627,-7.121]],
  [[-44.227,9.97],[-33.612,9.97],[-33.612,18.471],[-42.375,18.471],[-42.375,14.194],[-44.227,14.194]]
]

function raised(m:Batch,p:Ring,from:number,to:number,tile:number,side:number,near:boolean){
  m.slab(p,to,tile,ROOF)
  for(const e of edgeFrame(p)){
    m.box(e.x,(to+from)/2,e.z,e.length+.049,to-from,.099,side,to-from>2?SLATS:STEEL,e.yaw)
    if(near)m.box(e.x,to+.016,e.z,e.length+.134,.089,.179,flashing,STEEL,e.yaw)
  }
}
function stack(m:Batch,x:number,z:number,y:number,top:number,r:number,near:boolean){
  const n=near?15:7
  m.post(x,y-.077,z,top-y-.094,r*.69,silver,n,r*.69,STEEL)
  m.post(x,top-.172,z,.171,r,flashing,n,r*.994,STEEL)
  if(!near)return
  m.post(x,y,z,.134,r*.913,cinder,n,r*.841,ROOF)
  m.post(x,top-.412,z,.243,r*.742,0x4b4e51,n,r*.742,SLATS)
  m.post(x,top-.001,z,.019,r*.58,limestone,n,r*.496,STEEL)
}
export function unionRoofs(m:Batch,outer:Ring,near:boolean){
  const tower=lifeTower(outer),loft=lifeLoft(outer)
  m.slab(tower,lifeTop,0xabaead,ROOF)
  m.slab(loft,loftDeck,0x857d70,ROOF)
  raised(m,roofSteps[0],loftDeck-.028,12.124,0x888175,flashing,near)
  raised(m,roofSteps[1],loftDeck-.028,12.053,0x817b72,flashing,near)
  stack(m,-30.512,-4.61,loftDeck,13.152,.842,near)
  stack(m,-24.427,-4.696,loftDeck,13.227,.872,near)
  stack(m,-10.467,-11.768,loftDeck,13.302,.702,near)
  stack(m,-9.086,-11.84,loftDeck,13.102,.493,near)
  const high=17.793
  raised(m,plant,lifeTop-.115,high,0xb5b1a7,0x4e5254,near)
  for(const [x,z,h,d] of [[9.844,-11.218,.679,.743],[24.417,-15.477,.733,.457],
    [22.219,-39.749,.715,.516],[20.73,-37.879,.783,.393],[24.749,-37.801,.86,.407]]){
    stack(m,x,z,high,high+h,d,near)
  }
  // Four banks of equipment sit in the screened well east of the
  // mechanical room. The screens project above the flat roof.
  const base=lifeTop+.019
  m.box(34.462,base,-41.614,11.599,.121,8.829,cinder,ROOF)
  for(const s of [-1,1])m.box(34.432,base+1.153,-41.614+s*4.328,11.692,2.337,.104,silver,SLATS)
  m.box(40.184,base+1.153,-41.614,.133,2.337,8.692,silver,SLATS)
  for(let j=0;j<4;j++){
    const z=-44.691+j*2.069,x=35.013+(j%2)*.178
    m.box(x,base+.575,z,7.293,1.149,1.351,0x9b9c92,STEEL)
    if(!near)continue
    for(let k=-3;k<=3;k++){
      m.post(x+k*.991,base+1.148,z,.077,.441,limestone,10,.441,STEEL)
      m.post(x+k*.991,base+1.224,z,.01,.362,0x434444,9,.361,SLATS)
    }
  }
}
