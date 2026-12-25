import {DynamicDrawUsage,InstancedMesh,Matrix4} from 'three'
import type {Room} from './room.ts'

export function foldAmount(fold:number,down:boolean,dt:number){
  return down?Math.max(0,fold-dt*12.5):Math.min(1,fold+dt*2.884)
}

// The frame stays in the static furniture batch. The matching cushion
// has a local origin at its hinge, so the same pivot works on every
// terrace, including chairs viewed from the adjoining floor.
export function foldingSeats(r:Room,chair:string,cushion:string,height:number,depth:number,angle:number){
  const frames=r.items.entries.get(chair)
  if(!frames?.length)return
  const hinge=new Matrix4().makeTranslation(0,height,depth)
  const tilt=new Matrix4().makeRotationX(-angle),matrix=new Matrix4()
  const places=frames.map(frame=>{
    const e=frame.elements
    const [x,z]=r.world(e[12],e[14])
    const open=frame.clone().multiply(hinge)
    r.items.add(cushion,0,0,0).multiplyMatrices(open,tilt)
    return {x,z,y:r.y+e[13],open,used:false,fold:1,requested:undefined as boolean|undefined}
  })
  let mesh:InstancedMesh|undefined,px=Infinity,py=Infinity,pz=Infinity
  const moving=new Set<number>()
  r.activity.animate((dt,p)=>{
    if(!mesh){
      const group=r.group.getObjectByName(cushion)
      if(!(group instanceof InstancedMesh))return
      mesh=group
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      const visitors=(r.layers??[r]).flatMap(q=>q.patrons.filter(v=>v.type==='seated'||v.type==='study'))
      for(const [i,s] of places.entries()){
        if(!visitors.some(v=>Math.abs(v.p[0]-s.x)<.04&&Math.abs(v.p[1]-s.z)<.04&&Math.abs(v.base-s.y)<.04))continue
        mesh.setMatrixAt(i,s.open)
        s.fold=0
        s.used=true;moving.delete(i)
      }
      mesh.instanceMatrix.needsUpdate=true
    }
    if(px!==p.x||py!==p.y||pz!==p.z){
      // During a lateral slide, lower the next cushion just before the
      // visitor crosses the armrest, and let the previous one rebound.
      for(let i=0;i<places.length;i++){
        const q=places[i]
        if(!q.used&&q.requested===undefined&&Math.abs(q.y-p.y)<.21&&Math.abs(q.x-p.x)<.335&&Math.abs(q.z-p.z)<.335)moving.add(i)
      }
      px=p.x;py=p.y;pz=p.z
    }
    if(!moving.size)return
    for(const i of moving){
      const q=places[i]
      const down=q.requested??(Math.abs(q.y-p.y)<.21&&(q.x-p.x)**2+(q.z-p.z)**2<.335**2)
      const next=foldAmount(q.fold,down,dt)
      if(next===1)moving.delete(i)
      if(q.fold===next)continue
      q.fold=next
      const t=next*next*(3-2*next)
      mesh.setMatrixAt(i,matrix.multiplyMatrices(q.open,tilt.makeRotationX(-angle*t)))
      mesh.instanceMatrix.needsUpdate=true
    }
  })
  return (index:number,down:boolean|undefined)=>{
    const q=places[index]
    if(!q||q.used)return false
    q.requested=down
    px=Infinity
    moving.add(index)
    return true
  }
}
