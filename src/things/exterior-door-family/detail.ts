import {Box3,Mesh,Vector3} from 'three'
import type {Panel} from '../../buildings.ts'
import {local} from '../../geo.ts'
import {key} from '../world-streaming/index.ts'
import {partKey,type Detail,type Part} from '../level-of-detail/index.ts'
import {id,type Cut} from './fit.ts'
import type {ExteriorDoors} from './index.ts'

// A host mesh already owns its print and texture coordinates. Keep that
// geometry at every projection until a cheaper mesh has equivalent proof.
export function watchPanel(detail:Detail,doors:ExteriorDoors,panel:Panel,cuts:Cut[],stops:(()=>void)[]){
  const {center,yaw,width,height,y}=panel
  const polygon=[[-1,0],[1,0],[1,height],[-1,height]].map(([side,h])=>{
    const [x,z]=local(...center,yaw,side*width/2,0)
    return new Vector3(x,y+h,z)
  })
  const cut=cuts[0]
  stops.push(detail.registerOpening({host:id+'/'+cut.legacy!.key,polygon,floor:cut.level,
    rooms:[cut.building+'/'+cut.level],open:false,transmission:1,
    // Interiors already owns distance-based loading. Registration lives
    // exactly as long as the furnished room and never pins it after travel.
    prepare(){}}))
  for(const [i,c] of cuts.entries()){
    const node=panel.parts![i],instance=c.legacy!.key
    const levels=()=>{
      let draws=0,triangles=0
      for(const child of node.children)if(child instanceof Mesh&&child.visible){
        const g=child.geometry
        draws++;triangles+=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count)/3
      }
      return [{level:0,triangles,draws,bytes:0,missing:0,limit:Infinity,proof:()=>true}]
    }
    const record:Part={area:key(...center),owner:id,instance,part:'leaf',variant:'host',revision:0,
      bounds:new Box3().setFromObject(node),transform:node.matrixWorld,bindings:node,passes:['eye','shadow','reflection'],
      levels:levels(),batch:instance,apply(){}}
    const k=partKey(record)
    stops.push(detail.registerPart(record),doors.subscribe(instance,()=>{
      node.updateWorldMatrix(true,true)
      detail.changePart(k,{bounds:new Box3().setFromObject(node),levels:levels()})
    }))
  }
}
