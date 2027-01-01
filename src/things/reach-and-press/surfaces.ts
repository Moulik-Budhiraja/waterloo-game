import {action,caption} from '../localized-text-system/controls.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {Vector3 as V} from 'three'
import type {Room} from '../../room.ts'
import type {ActionPoint} from '../../actions.ts'
import {parts,rotation,type Part} from './fit.ts'
import {local} from '../../geo.ts'
import {drawn,front,near,open,type Patch} from './clearance.ts'

// Coordinates in the same frame as the owner's Batch. The floor trigger
// remains the eligibility anchor even when a different stance fits better.
export function surface(room:Room|undefined,point:ActionPoint,x:number,y:number,z:number,a:number,
  width:number,height:number,options:Partial<Pick<Part,'guard'|'effect'|'travel'|'panel'|'owner'>> & {flat?:boolean,tilt?:number}={}){
  const [u,v]=room?room.world(x,z):[x,z],yaw=(room?.yaw??0)+a
  const center=new V(u,(room?.y??0)+y,v)
  const face=rotation(yaw).setPosition(center)
  const tilt=options.flat?Math.PI/2:options.tilt
  if(tilt)face.multiply(rotation(0).makeRotationX(-tilt))
  const part:Part={point,room,center,yaw,face,width,height,revision:1,
    effect:note=>{point.run?.(note,yaw);return true},...options,
    guard:()=>parts.get(point)===part&&(options.guard?.()??true)}
  parts.set(point,part)
  room?.cleanup.push(()=>parts.delete(point))
  return part
}
export function machine(room:Room,point:ActionPoint,x:number,z:number,a:number,u:number,y:number,v:number,
  width:number,height:number,options?:Parameters<typeof surface>[8]){
  const [cx,cz]=local(x,z,a,u,v)
  return surface(room,point,cx,y,cz,a,width,height,options)
}

// Only infer from a real face in the completed room batch. Project onto
// the nearest worktop or small vertical panel, inset from its edges, where
// a hand can get at it.
export function counters(room:Room){
  const points=[...new Set([...room.activity.points.cells.values()].flat())]
    .filter(q=>(q.product||q.refill)&&!parts.has(q))
  if(!points.length)return
  const {positions:p,normals:n}=room.m.coordinates('scan'),f=room.m.indices
  const faces=[],inset=.06
  for(let i=0;i+5<f.length;i+=3){
    const j=f[i]*3
    if(f[i+3]!==f[i]||f[i+4]!==f[i+2]||f[i+5]!==f[i]+3)continue
    i+=3
    const flat=n[j+1]>.999
    if(!flat&&Math.abs(n[j+1])>.001)continue
    const w=Math.hypot(p[j+3]-p[j],p[j+5]-p[j+2])
    const h=Math.hypot(p[j+9]-p[j],p[j+10]-p[j+1],p[j+11]-p[j+2])
    if(flat?(w<.15||h<.15||Math.min(w,h)>1.6):(w<.025||h<.025||w>.33||h>.26))continue
    const y=(p[j+1]+p[j+7])/2
    if(y<.7||y>1.62)continue
    faces.push({j,w,h,y,flat})
  }
  const slides=[0,.12,-.12,.24,-.24,.36,-.36]
  let around:ReturnType<typeof drawn>|undefined
  for(const point of points){
    const [x,z]=room.toRoom([point.x,point.z])
    // Instanced equipment is populated after the room batch is cleared.
    // Read its owner transform while available, using furniture.ts dimensions.
    const props=point.refill?['fountain']:['vend','drinks']
    let nearest=.85
    for(const name of props)for(const m of room.items.entries.get(name)??[]){
      const v=new V().setFromMatrixPosition(m),a=Math.atan2(m.elements[8],m.elements[10])
      const scale=new V().setFromMatrixScale(m).x
      const [cx,cz]=local(v.x,v.z,a,0,scale*(point.refill?.5865:.59))
      const distance=Math.hypot(x-cx,z-cz)
      if(distance>=nearest||Math.abs(point.y-room.y-v.y)>.4)continue
      nearest=distance
      const [u,y,d,w,h]=point.refill?[0,.784,.4826,.4667,.024]:[.408,1.299,.457,.134,.118]
      machine(room,point,v.x,v.z,a,u*scale,v.y+y*scale,d*scale,w*scale,h*scale).inferred=true
    }
    if(parts.has(point))continue
    const found:(Patch&{score:number})[]=[]
    for(const {j,w,h,y,flat} of faces){
      const dy=room.y+y-point.y
      if(flat?dy<.78||dy>1.25:dy<1||dy>1.56)continue
      const u=(p[j]+p[j+6])/2,v=(p[j+2]+p[j+8])/2
      const dx=x-u,dz=z-v
      if(Math.abs(dx)+Math.abs(dz)>w+h+1.2)continue
      const co=(p[j+3]-p[j])/w,si=(p[j+5]-p[j+2])/w
      const clamp=(t:number,d:number)=>Math.max(-d/2+inset,Math.min(d/2-inset,t))
      const along=dx*co+dz*si,across=dz*co-dx*si
      // Nearest first, then along the worktop and deeper onto it.
      for(const right of flat?slides:[0])for(const deep of flat?[0,.08,.16]:[0]){
        const side=flat?clamp(along+right,w):0,edge=flat?clamp(across,h):0
        const depth=edge-Math.sign(edge)*Math.min(Math.abs(edge),deep)
        const cx=u+side*co-depth*si,cz=v+side*si+depth*co
        const distance=Math.hypot(x-cx,z-cz)
        if(distance>.85||!flat&&(dx*n[j]+dz*n[j+2]<0||distance>.56))continue
        const score=distance+Math.abs(dy-(flat?1:1.28))*.45+(flat?0:.18)
        const a=flat?Math.atan2(x-cx,z-cz):Math.atan2(n[j],n[j+2])
        found.push({x:cx,y,z:cz,a,w:flat?2*inset:w,h:flat?2*inset:h,tilt:flat?Math.PI/2:0,score})
      }
    }
    found.sort((a,b)=>a.score-b.score)
    const [nearby]=found
    if(!nearby)continue
    around??=drawn(room,points.map(q=>room.toRoom([q.x,q.z])))
    const beside=near(around,[x,z])
    let hit:Patch|undefined=found.find(q=>open(room,beside,q))
    if(!hit)for(const q of front(beside,nearby,point.y-room.y,slides))if(open(room,beside,q)){hit=q;break}
    hit??=nearby
    surface(room,point,hit.x,hit.y,hit.z,hit.a,hit.w,hit.h,{tilt:hit.tilt}).inferred=true
  }
}
export const calls=new WeakMap<object,ActionPoint[]>()

export function callButtons(room:Room,lift:{x:number,z:number,name?:string},x:number,z:number,a:number,
  u:number,v:number,heights:number[],width:number,height:number,grade=0){
  const row=calls.get(lift)??[]
  calls.set(lift,row)
  for(const y of heights){
    const point={x:lift.x,z:lift.z,y:room.y+grade,radius:1.82,...(lift.name?caption(ref('map.location.name',{name:literal(lift.name)})):action('lift.picker.name'))}
    machine(room,point,x,z,a,u,grade+y,v,width,height,{owner:'lift'})
    row.push(point)
  }
}
