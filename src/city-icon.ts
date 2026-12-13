import type {Block} from './data.ts'
import type {Edge,Plan} from './layout.ts'
import type {Graphics} from './graphics.ts'
import {local,random} from './geo.ts'
import {BRICK,BARK,GLASS,STEEL,STONE,type Batch} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {addressPlate} from './city-entries.ts'
import type {CoveredPassage} from './city-data.ts'
import {passageFrame,passageGap} from './city-passages.ts'
import {DARK_BAY,GLAZED_BAY} from './city-windows.ts'
import {balconies,type Wall} from './city-facades.ts'

const white=0xdfddd4,black=0x262830,brick=0x423a3e,metal=0x404248
const lobbyTop=6.449

function lobby(m:Batch,gfx:Graphics,north:boolean,number?:string){
  const width=2.213,panel=2.397
  m.box(0,1.483,.149,width+.378,3.311,.123,black)
  m.face(0,1.493,.219,width,2.996,0x435965,GLASS)
  for(const x of [-width/2,0,width/2])m.box(x,1.492,.246,.086,2.989,.113,black)
  for(const y of [.133,.918,2.34])m.box(0,y,.254,width,.097,.108,black)
  for(const side of [-1,1]){
    m.box(.579*side,.993,.314,.934,.042,.049,0xc7b054,STEEL)
    m.box(.174*side,1.227,.336,.031,.591,.058,0xb6b6b2,STEEL)
  }
  m.box(0,3.795,.206,panel,1.335,.11,black)
  const face=(name:string,x:number,y:number,w:number,h:number)=>
    gfx.poster.sign(m,name,x,y,.267,w,h,0,black,0xfff9ed)
  face('ICON/',0,4.007,2.186,.733)
  if(!north&&number){
    m.frame(-.73,.941,.047,0,()=>addressPlate(m,gfx,number,true))
    face('PHILLIP STREET',.249,3.461,1.368,.236)
  }else face('330 PHILLIP STREET',0,3.461,1.931,.239)
  face(north?'NORTH TOWER':'SOUTH TOWER',0,3.242,1.467,.156)
}

// Along Phillip the six-storey link meets balconies at each tower.
// Both vestibules have two storeys of glazing beneath the balcony slab.
function frontSpan(f:Wall,lo:number,hi:number,top:number,n:number,tower:boolean,door?:number,retail=false){
  const {m,detail}=f,w=hi-lo
  if(w<.06)return
  const centre=(lo+hi)/2,rows=f.levels-n,bays=Math.max(1,Math.round(w/2.82))
  const color=tower?0x48515a:0x535362
  if(top<7){
    const lower=retail?4.111:-.263
    if(!retail)m.face(centre,-.876,0,w,1.931,0x767278,STONE)
    m.face(centre,(top+lower)/2,0,w,top-lower,tower?0x60717b:0x465665,GLAZED_BAY,0,[f.seed,0,f.seed+bays,1])
    if(detail){
      const count=Math.max(1,Math.round(w/(tower?1.637:2.65)))
      for(let i=0;i<=count;i++){
        const x=lo+i*w/count,post=i===0||i===count||!tower&&i%2===0
        const start=door!==undefined&&Math.abs(x-door)<1.34?4.416:retail?lower:-.207
        if(post){
          m.box(x,(top+start)/2,.241,.323,top-start,.661,brick,BRICK)
        }else m.box(x,(top+start)/2,.057,.076,top-start,.124,black)
      }
      for(const y of [2.973,4.48])if(y>=lower)m.box(centre,y,.074,w,.069,.111,black)
      m.box(centre,top,.421,w,.244,1.102,white,STONE)
    }
  }
  const h=f.hi-top
  m.face(centre,top+h*.5,0,w,h,color,DARK_BAY,0,[f.seed,0,f.seed+bays,rows])
  if(detail){
    for(let i=0;i<=bays;i++){
      const edge=i===0||i===bays
      const x=centre+(i/bays-.5)*(w-.324)
      m.box(x,top+h*.5,.106,edge?.331:.148,h,edge?.457:.278,tower&&edge?white:metal,STEEL)
    }
    if(!tower){
      for(let i=1;i<bays;i++)if(i%2===1){
        const x=lo+i*w/bays
        m.box(x,top+h*.342,.146,.758,h*.686,.329,white,STONE)
      }
    }else balconies(f,centre,w-.413,top,h,rows,white,1.389)
    m.box(centre,f.hi-.132,.217,w,.261,.623,white,STONE)
  }
}

export function iconFront(f:Wall,e:Edge,q:CoveredPassage,b:Block,plan?:Plan,gfx?:Graphics){
  const {yaw,uv}=passageFrame(q.p)
  if(Math.sin(e.yaw-yaw)>-.995)return false
  const [a,v]=uv([e.x,e.z])
  if(a>1.01)return false
  const w=e.length,left=-w/2,right=w/2,gap=passageGap(e,q)
  const north=v<0,tower=north?-53.63:52.83
  const atDoor=Math.abs(tower-v)<w/2
  const retail=!!b.city?.retail?.length
  if(gap){
    frontSpan(f,left,gap.left,lobbyTop,2,false,undefined,retail)
    frontSpan(f,gap.left,gap.right,9.657,3,false)
    frontSpan(f,gap.right,right,lobbyTop,2,false,undefined,retail)
  }else if(atDoor){
    const door=b.city?.front&&!north?local(0,0,-e.yaw,b.city.front[0]-e.x,b.city.front[1]-e.z)[0]:tower-v
    const split=(north?-43.74:43.399)-v
    frontSpan(f,left,split,lobbyTop,2,north,door,!north&&retail)
    frontSpan(f,split,right,lobbyTop,2,!north,door)
    if(gfx&&plan&&f.detail===2){
      const y=plan.terrain.at(...local(e.x,e.z,e.yaw,door,.166))-b.base
      f.m.frame(door,y,0,0,()=>lobby(f.m,gfx,north,b.city?.number))
    }
  }else frontSpan(f,left,right,lobbyTop,2,false,undefined,retail)
  return true
}

// Measured against leaf-off and summer orthos. The planters bordering
// the passage are oblong, with a broad seating edge facing the driveway.
export function iconCourt(site:CampusProps){
  const q=site.plan.layouts.find(l=>l.b.id===553423731)?.b.city?.ground
  if(!q)return
  const {at,yaw}=passageFrame(q.p)
  const boxes=[
    [-4.288,-6.71,4.644,2.049],[-4.288,7.389,4.644,2.119],
    [-8.361,-23.56],[-9.051,-32.481],[-8.364,-40.627],[-9.045,-48.39],
    [-8.351,24.876],[-9.042,33.329],[-8.361,41.459],[-9.023,49.637]
  ]
  for(const [i,[u,v,w=2.848,d=2.772]] of boxes.entries()){
    const [x,z]=at(u,v),y=site.plan.terrain.at(x,z),side=i<2?-Math.sign(v):1
    site.physics.outdoor.box(x,z,w,d,yaw,y-.265,.911)
    const angle=yaw+(side<0?Math.PI:0)
    const [sx,sz]=at(u,v+side*(d/2-.157))
    site.seat(sx,y+.044,sz,angle)
    site.add(x,z,m=>m.frame(x,y,z,angle,()=>{
      m.box(0,.109,0,w,.714,d,0xb8b6ac,STONE)
      m.box(0,.439,0,w+.058,.113,d+.036,0xd5d2c5,STONE)
      m.box(0,.487,-.125,w-.46,.042,d-.747,0x544a34)
      for(const k of [-1,1])m.box(k*(w/2-.474),.491,d/2-.179,.019,.016,.33,0x595851)
      const rng=random(131+i),n=Math.round(w/.44)
      for(let j=0;j<n;j++)for(let k=-1;k<=1;k++){
        const a=((j+.5)/n-.5)*(w-.464)+(rng()-.5)*.176
        const b=k*(d-.977)/3-.176+(rng()-.5)*.133
        const h=.342+rng()*.526,r=.253+rng()*.114
        m.post(a,.451,b,h*.852,r*.77,0x41612a,5,r,BARK)
        m.post(a,.445+h*.693,b,h*.374,r*1.032,[0x55753a,0x708a36,0x7c9a4d][j%3],5,r*.236,BARK)
      }
    }))
  }
}
