import {Ray,Vector3,type BufferGeometry} from 'three'
import type {Room} from '../../room.ts'
import {GLASS,PLASTER,STONE,BRICK,PAINT} from '../../mesh.ts'
import {local,type Pt} from '../../geo.ts'

export type Site={x:number,z:number,a:number,width:number,height:number,clamp?:number,rail?:number}
type Triangle={p:Vector3,q:Vector3,r:Vector3,glass:boolean,kind:number}
const locations=new WeakMap<Room,ReturnType<typeof index>>()

// Spatial index for just the reader-height slice. Coordinates stay in the
// builder's native frame so the world rotation never enters a contact test.
function index(r:Room){
  const cells=new Map<number,Triangle[]>()
  const cell=(n:number)=>Math.floor(n/2)
  function add(g:BufferGeometry,glass:boolean){
    const ids=g.index!,pos=g.getAttribute('position'),k=g.getAttribute('surface')
    for(let i=0;i<ids.count;i+=3){
      const a=ids.getX(i),b=ids.getX(i+1),c=ids.getX(i+2)
      if(Math.max(pos.getY(a),pos.getY(b),pos.getY(c))<1.02||Math.min(pos.getY(a),pos.getY(b),pos.getY(c))>1.90)continue
      const [p,q,r]=[a,b,c].map(j=>new Vector3().fromBufferAttribute(pos,j))
      const tri={p,q,r,glass:glass||k.getX(a)===GLASS,kind:k.getX(a)}
      for(let u=cell(Math.min(p.x,q.x,r.x));u<=cell(Math.max(p.x,q.x,r.x));u++){
        for(let v=cell(Math.min(p.z,q.z,r.z));v<=cell(Math.max(p.z,q.z,r.z));v++){
          const key=u+v*1024
          if(!cells.has(key))cells.set(key,[])
          cells.get(key)!.push(tri)
        }
      }
    }
  }
  if(!r.body)throw Error('Missing DC structure')
  add(r.body,false)
  if(r.glazing)add(r.glazing,true)
  return (x:number,z:number)=>{
    const nearby=new Set<Triangle>()
    for(let i=cell(x-2.55);i<=cell(x+2.55);i++)for(let j=cell(z-2.55);j<=cell(z+2.55);j++)
      for(const t of cells.get(i+j*1024)??[])nearby.add(t)
    return nearby
  }
}
// Probe a fixed wall from the circulation side. Never treat the door leaf,
// trim, poster, glazing or a presumptive CAD centreline as solid backing.
export function fixedSurface(room:Room,x:number,z:number,a:number,reach=.32){
  if(!locations.has(room))locations.set(room,index(room))
  const n=new Vector3(Math.sin(a),0,Math.cos(a)),p=new Vector3()
  const ray=new Ray(new Vector3(x,1.53,z).addScaledVector(n,reach),n.clone().negate())
  let depth=reach+.16,kind=-1
  for(const tri of locations.get(room)!(x,z)){
    if(!ray.intersectTriangle(tri.p,tri.q,tri.r,true,p))continue
    const d=p.distanceTo(ray.origin)
    if(d<depth){depth=d;kind=tri.glass?GLASS:tri.kind}
  }
  if(![PLASTER,STONE,BRICK,PAINT].includes(kind))return
  return local(x,z,a,0,reach-depth)
}
export function bearing(room:Room,s:Site){
  if(!locations.has(room))locations.set(room,index(room))
  const {x,z,a,width,height,clamp=0,rail}=s
  const triangles=locations.get(room)!(x,z)
  const n=new Vector3(Math.sin(a),0,Math.cos(a)),p=new Vector3()
  function first(ray:Ray,limit:number,front=false){
    let hit:Triangle|undefined
    for(const t of triangles){
      if(!ray.intersectTriangle(t.p,t.q,t.r,front,p))continue
      const d=p.distanceTo(ray.origin)
      if(d<=limit){hit=t;limit=d}
    }
    return {hit,d:limit}
  }
  const reader=local(x,z,a,0,.9),[u,v]=room.world(...reader)
  if(!room.inside(...reader)||room.barriers.blocked(u,room.y+.14,v,.29,1.56))return
  const hits:number[]=[],feet:number[]=[]
  // The 1220 × 720 carrier gives both faces a continuous plane. Its two
  // 80 × 24 feet bear on the steel crossbar, below the round handrail.
  if(rail!==undefined){
    if(Math.abs(rail)+width/2>.610001||height>.72)return
    for(const u of [-.4,.4])for(const dx of [-.04,0,.04])for(const dy of [-.012,0,.012]){
      const [bx,bz]=local(x,z,a,rail+u+dx,-.039)
      const base=new Vector3(bx,1.036+dy,bz)
      const contact=first(new Ray(base.addScaledVector(n,.04),n.clone().negate()),.042,true)
      if(!contact.hit||contact.hit.glass||Math.abs(contact.d-.04)>.001)return
      feet.push(contact.d-.04)
    }
  }
  for(const [i,j] of [[0,0],[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[0,-1],[1,0],[-1,0]]){
    // A narrow mullion takes the 40 x 100 mm shoe. Its bonded 240 mm
    // metal wing sits entirely outside the clear opening.
    const [bx,bz]=local(x,z,a,clamp?clamp+i*.02:i*width/2,clamp?-.009:0)
    const base=new Vector3(bx,1.53+j*(clamp?.05:height/2),bz)
    if(rail===undefined){
      const contact=first(new Ray(base.addScaledVector(n,.04),n.clone().negate()),.042,true)
      if(!contact.hit||contact.hit.glass||Math.abs(contact.d-.04)>.001)return
      if(hits.length<5)hits.push(contact.d-.04)
    }else if(hits.length<5)hits.push(Math.max(...feet.map(Math.abs)))
    const [px,pz]=local(x,z,a,i*width/2,.0011)
    const stop=first(new Ray(new Vector3(px,1.53+j*height/2,pz),n),2)
    if(stop.d<.9||stop.hit?.glass&&!room.inside(...local(px,pz,a,0,stop.d+.05))||
       !room.inside(...local(px,pz,a,0,stop.d)))return
  }
  const [east,south]=room.world(x,z)
  return {hits,feet,position:[east,room.y+1.53,south],yaw:room.yaw+a,reader:[u,v] as Pt,jambGap:null}
}

export function overlaps(a:Site,b:Site){
  const [dx,dz]=local(0,0,-a.a,b.x-a.x,b.z-a.z)
  return Math.abs(dx)<(a.width+b.width)*.5+.05&&Math.abs(dz)<.07
}

// Only the carrier extends beyond the existing railing. Add its four box
// sides at publication and release exactly those references on removal.
export function railBarrier(r:Room,s:Site){
  if(s.rail===undefined)throw Error('Missing rail offset')
  const centre=r.world(...local(s.x,s.z,s.a,s.rail,-.0075))
  let sides:ReturnType<typeof r.barriers.box>|undefined
  return (shown:boolean)=>{
    if(shown&&!sides)sides=r.barriers.box(...centre,1.22,.063,r.yaw+s.a,r.y+1.024,.866,true,r.l)
    if(!shown&&sides){
      const {cells}=r.barriers.grid
      for(const [key,cell] of cells){
        for(let i=cell.length-1;i>=0;i--)if(sides.includes(cell[i]))cell.splice(i,1)
        if(!cell.length)cells.delete(key)
      }
      sides=undefined
    }
  }
}

// Offline survey of vertical opaque returns. Sample the wall plane in the
// native frame, then require the full bearing and a walkable approach.
export function returns(r:Room,anchor:Pt,radius:number,width:number,height:number){
  if(!locations.has(r))locations.set(r,index(r))
  const seen=new Set<string>(),found:{s:Site,d:number}[]=[]
  const [x,z]=anchor
  for(const t of locations.get(r)!(x,z)){
    if(t.glass||![PLASTER,STONE,BRICK,PAINT].includes(t.kind))continue
    const {p,q,r:v}=t
    if(Math.min(p.y,q.y,v.y)>1.53||Math.max(p.y,q.y,v.y)<1.53)continue
    const n=q.clone().sub(p).cross(v.clone().sub(p)).normalize()
    if(Math.abs(n.y)>.001||n.lengthSq()<.9)continue
    const a=Math.atan2(n.x,n.z),u=(p.x-x)*n.x+(p.z-z)*n.z
    if(u>0||u< -radius)continue
    const pts=[p,q,v].map(b=>(b.x-x)*n.z-(b.z-z)*n.x)
    for(let i=Math.ceil(Math.max(-radius,Math.min(...pts))*10);i<=Math.min(radius*10,Math.max(...pts)*10);i++){
      if(i/10<Math.min(...pts)||Math.abs(i)>radius*10)continue
      const d=Math.hypot(i/10,u)
      if(d>radius)continue
      const [bx,bz]=local(x,z,a,i/10,u)
      const key=[bx,bz,a].map(k=>k.toFixed(4)).join(',')
      if(seen.has(key))continue
      seen.add(key)
      found.push({s:{x:bx,z:bz,a,width,height},d})
    }
  }
  return found.sort((a,b)=>a.d-b.d||a.s.a-b.s.a).map(v=>v.s)
}
