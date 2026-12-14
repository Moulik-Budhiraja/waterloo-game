import {Group} from 'three'
import {Batch,STEEL,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'

// Clock faces are part of the building mesh. Only the hands move.
export function localClock(site:CampusProps,name:string,[x,y,z]:V,yaw:number,shade:number,size=1,range=32){
  const obj=new Group()
  obj.name=name
  obj.position.set(x,y,z)
  obj.rotation.y=yaw
  obj.scale.setScalar(size)
  for(const length of [.254,.377]){
    const m=new Batch()
    m.box(0,(length-.034)/2,length>.3?.022:0,.022,length+.068,.012,shade,STEEL)
    obj.add(m.mesh(site.gfx.walls))
  }
  site.group.add(obj)
  site.animate((_dt,p)=>{
    obj.visible=Math.abs(p.x-x)<range&&Math.abs(p.z-z)<range
    if(!obj.visible)return
    const t=site.gfx.air?.localDate?.hour??12
    obj.children[0].rotation.z=-t*Math.PI/6
    obj.children[1].rotation.z=-(t%1)*Math.PI*2
  })
}
