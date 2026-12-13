import {boxRing,type Pt,type Ring} from './geo.ts'
import {LIGHT,PAINT,STEEL,STONE} from './mesh.ts'
import {half,pi,ivory,silver} from './furniture.ts'
import type {Room} from './room.ts'
import {flight,stopAtEnd} from './stairs.ts'
import {sixRise} from './eng-six-plan.ts'

// The narrow central wells are surrounded by four short runs, each
// separated by a level turn. The longer first landing contains the door.
export const sixCores=[
  {x:-20.875,s:1,number:804},{x:-20.875,s:-1,number:808},
  {x:16.925,s:1,number:814},{x:16.925,s:-1,number:811}
]
const a=1.218,b=2.49,c=3.06,v=14.507,w=17.248,radius=.555
export function sixCorners(x:number,s:number):Ring{
  const z=.028+s*v,q=.028+s*w
  return [[x,z],[x+c,z],[x+c,q],[x,q]]
}
export function cornerStairs(r:Room,below:Ring[],above:Ring[]){
  const {m,level:n}=r
  for(const {x,s,number} of sixCores){
    const z=.028+s*v,q=.028+s*w
    const path:[Pt,Pt][]=[
      [[x+a,z],[x+b,z]],
      [[x+c,z+s*radius],[x+c,q-s*radius]],
      [[x+b,q],[x+radius,q]],
      [[x,q-s*radius],[x,z+s*radius]]
    ]
    const cut=boxRing(x+c*.5,(z+q)*.5,c+radius*2,w-v+radius*2,0)
    if(n>1)below.push(cut)
    if(n<5)above.push(cut)
    const rise=sixRise/4
    for(let lower=n-1;lower<=n;lower++){
      if(lower<1||lower>=5)continue
      const base=(lower-n)*sixRise
      for(const [i,[from,to]] of path.entries()){
        const y=base+rise*i,level=lower+(i>1?1:0)
        flight(r,{from,to,width:1.083,steps:3,edge:0x626865,lower,y,rise,level,landing:0,pair:true,openRail:0x778287})
        if(i===3)continue
        const [u,t]=sixCorners(x,s)[i+1]
        // The outside edge to the inside edge spans the full square.
        // The walking plane intersects the two adjacent runs exactly.
        const X=i<2?x+b:x-radius,U=i<2?x+c+radius:x+radius
        r.stairs.push({bottom:r.world(X,t),top:r.world(U,t),width:radius*2+.004,y:r.y+y+rise,
          rise:0,landing:0,lower,level:lower+(i===2?1:0)})
        m.box((X+U)*.5,y+rise-.109,t,U-X+.007,.222,radius*2+.017,0xb2b0a9,STONE)
        if(i===1){
          m.box(u,y+rise+1.522,q+s*.492,.659,.306,.064,0x263847,PAINT)
          r.label(String(lower+1),u,y+rise+1.523,q+s*.448,.344,.233,s>0?pi:0,0x263847,ivory)
        }
      }
    }
    const X=(x*2+a-radius)*.5
    m.box(X,-.112,z,a+radius+.012,.231,2*radius+.027,0xb0b0ae,STONE)
    m.box(x+.199,r.h-.103,z,.927,.069,.237,0xfff7e8,LIGHT)
    // Closing the centre also stops the chase camera from looking
    // through the inner edges on the small corner landings.
    const postX=x+c*.5,postZ=(z+q)*.5
    r.block(postX,postZ,c-radius*2-.033,w-v-radius*2-.034,0,r.h)
    for(const d of [-1,1]){
      m.box(postX+d*.918,r.h*.5,postZ,.036,r.h+.693,1.578,0x9a9fa0,STEEL)
      m.box(postX,r.h*.5,postZ+d*.783,1.881,r.h+.693,.039,0x9a9fa0,STEEL)
    }
    // Handrail along the long side of the ground-level landing.
    m.box(x+(a+radius)/2,.559,z+s*.543,a-radius,1.114,.062,silver,STEEL)
    r.wall([x+radius,z+s*.543],[x+a,z+s*.543],.036,1.108)
    if(n===1)stopAtEnd(r,path[3][1],1.065,0)
    if(n===5)stopAtEnd(r,path[0][0],1.067,half)
    r.zone('Stair '+(n*1000+number),postX,postZ,4.284,3.886)
  }
}
