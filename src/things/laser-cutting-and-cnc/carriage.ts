import {Mesh,Vector3,type Object3D} from 'three'
import type {MachineFrame,ProcessContext} from '../makerspace-equipment/thing.ts'
import {decode,type Design} from './stencil.ts'
import {toolpath} from './router.ts'
import type {surface} from './surface.ts'

// Preserve the shared shell's six draws. The bristles slide on the
// spindle, independently of its plunge, within the head's vertex buffer.
export function carriage(parts:ReadonlyMap<string,Object3D>,model:ReturnType<typeof surface>){
  const head=parts.get('head') as Mesh,bridge=parts.get('bed')!
  const position=head.geometry.getAttribute('position')
  const brush:number[]=[],collar:{index:number,y:number}[]=[]
  head.geometry.computeBoundingBox()
  const bounds=head.geometry.boundingBox!
  const centre=(bounds.min.z+bounds.max.z)/2
  for(let i=0;i<position.count;i++){
    const y=position.getY(i)
    if(Math.abs(y-.988)<1e-6&&Math.hypot(position.getX(i),position.getZ(i)-centre)>.02)brush.push(i)
    if(y>bounds.max.y-.051)collar.push({index:i,y})
  }
  function plunge(y:number,top:number){
    head.position.y=y-.988
    for(const i of brush)position.setY(i,.988+Math.max(0,top-y))
    for(const v of collar)position.setY(v.index,v.y-head.position.y)
    position.needsUpdate=true
  }
  const tip=new Vector3()
  let source:string|undefined,shape:Design|undefined,track:ReturnType<typeof toolpath>|undefined,last=''
  return (frame:MachineFrame,context:ProcessContext,issued:(id:string)=>Design|undefined)=>{
    const {active,output,scene,id,hidden,failed}=context
    if(active&&!active.drawing){
      model.drawEmpty()
      source=undefined;shape=undefined;track=undefined;last=''
      return
    }
    parts.get('stock')!.visible=false
    parts.get('product')!.visible=false
    const raw=active?.drawing??output
    if(raw!==source&&!failed){
      source=raw
      shape=active?.drawing?decode(active.drawing,id):output?issued(output):undefined
      track=shape?toolpath(shape):undefined
      last=''
    }
    if(!shape||!track){
      head.position.set(0,0,0);plunge(.994,.988);bridge.position.set(0,0,0)
      model.drawEmpty()
      return {gain:0}
    }
    const visible=!hidden.has('frame')&&!hidden.has('bed')
    const running=visible&&!hidden.has('head')&&!hidden.has('guard')&&active?.status==='running'
    const shelf=!!output&&!active&&!hidden.has('shelves')
    const path=track(active?frame.s:30,running)
    const {x,y,z,origin,gain}=path
    head.position.set(x,y-.988,z-origin)
    bridge.position.set(0,0,z-origin)
    plunge(y,path.top)
    frame.tip.copy(scene.localToWorld(tip.set(x,y,z)))
    Object.assign(frame,{x,y,z,gain,holes:path.opened,chips:path.chips.length,glow:false,wisps:0,fraction:path.fraction})
    const state=[frame.s,visible,running,shelf,failed,!!active].join('/')
    if(last!==state){
      model.routed(path,shape,visible&&!!active,visible&&failed,visible&&shelf)
      last=state
    }
    return {gain}
  }
}
