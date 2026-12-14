import * as T from 'three'
import type {Room} from './room.ts'

type Projection=T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>

// The screen unwinds from a fixed housing. Reveal the slide with a
// stationary projector while the bottom rail travels down the whiteboard.
export function roller(r:Pick<Room,'group'|'cleanup'>,surfaces:Projection[]){
  const {width,height}=surfaces[0].geometry.parameters
  const geometry=new T.BoxGeometry(width+.052,.04,.038)
  const material=new T.MeshBasicMaterial({color:0x484543})
  const texture=surfaces[0].material.map!
  const screens=surfaces.map(surface=>{
    const rail=new T.Mesh(geometry,material)
    rail.name='Screen rail'
    rail.position.copy(surface.position)
    rail.rotation.copy(surface.rotation)
    r.group.add(rail)
    return {surface,rail,top:surface.position.y+height/2}
  })
  r.cleanup.push(()=>{geometry.dispose();material.dispose()})
  let t=0
  const place=()=>{
    const q=t*t*(3-2*t)
    texture.offset.y=1-q
    texture.repeat.y=q
    for(const {surface,rail,top} of screens){
      surface.position.y=top-height*q*.5
      surface.scale.y=q
      surface.visible=q>.0001
      rail.position.y=top-height*q
      rail.visible=surface.visible
    }
  }
  place()
  return (dt:number,lower:boolean)=>{
    const next=Math.max(0,Math.min(1,t+(lower?dt:-dt)/1.512))
    if(next===t)return
    t=next
    place()
  }
}
