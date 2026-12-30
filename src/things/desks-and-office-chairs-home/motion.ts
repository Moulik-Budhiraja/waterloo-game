import {Group,Matrix4,Mesh,Quaternion,Vector3} from 'three'
import type {Person} from '../../people.ts'
import {fitContact} from '../character-animation/hands.ts'
import type {State,Joint} from './station.ts'

// Rods in the Blender export run along local Y. Keep both bearings
// attached while the telescoping brace and flexible lead change length.
function span(o:Mesh,a:Vector3,b:Vector3){
  const delta=b.clone().sub(a)
  o.geometry.computeBoundingBox()
  o.position.lerpVectors(a,b,.5)
  o.scale.y=delta.length()/o.geometry.boundingBox!.getSize(new Vector3()).y
  o.quaternion.setFromUnitVectors(new Vector3(0,1,0),delta.normalize())
}
export function furniturePose(group:Group,s:State){
  const [desk,chair]=group.children
  chair.visible=s.placement!=='held'
  chair.position.set(s.placement==='desk'?s.desk==='gaming'?.2:0:2.15,0,
    s.placement==='desk'?-(s.chair==='task'?.25:s.chair==='racer'?.34:.28):0)
  const lift=(s.height-740)/1000
  const angle=(90-s.leaf)*Math.PI/180
  const pivot=new Vector3(0,.74,.5),axis=new Vector3(1,0,0)
  desk.traverse(o=>{
    if(!(o instanceof Mesh))return
    const base=o.userData.rest??={p:o.position.clone(),q:o.quaternion.clone(),scale:o.scale.clone()}
    o.position.copy(base.p);o.quaternion.copy(base.q);o.scale.copy(base.scale)
    const name=o.name
    if(s.desk==='lift'){
      if(/^piston/.test(name)){
        o.position.y+=lift/2
        o.scale.y*=1+lift/.285
      }else if(/^cable/.test(name)){
        const i=Math.round(Math.acos(Math.max(-1,Math.min(1,(o.position.x-.3)/.06)))*12/Math.PI-.5)
        const end=(n:number)=>new Vector3(.3+.06*Math.cos(n*Math.PI/12),
          .62-.06*Math.sin(n*Math.PI/12)+lift*(1-n/12),.665)
        span(o,end(i),end(i+1))
      }else if(!/^(foot|column|collar)/.test(name))o.position.y+=lift
    }
    if(s.desk==='secretary'){
      if(/^leaf/.test(name)){
        o.position.sub(pivot).applyAxisAngle(axis,angle).add(pivot);o.rotateOnWorldAxis(axis,angle)
      }else if(/^(stay|strut)/.test(name)){
        const pin=new Vector3(0,.69,.5)
        if(name.startsWith('stay')){
          o.position.sub(pin).applyAxisAngle(axis,-angle).add(pin);o.rotateOnWorldAxis(axis,-angle)
        }else{
          const x=base.p.x
          const tip=new Vector3(x,0,-.43).applyAxisAngle(axis,-angle).add(pin)
          span(o,new Vector3(x,.405,.5),tip)
        }
      }else if(/^(pull|drawer)/.test(name))o.position.z-=s.drawer/1000
    }
  })
  for(const o of group.children.slice(2))if(o.userData.load)o.position.y=s.height/1000
  group.updateMatrixWorld(true)
}
export function control(s:State,j:Joint){
  const a=(90-s.leaf)*Math.PI/180
  if(j==='leaf')return {aim:[-.34,.74+.46*Math.sin(a),.5-.46*Math.cos(a)],base:[-.76,0,.25]}
  if(j==='drawer')return {aim:[0,.56,.50-s.drawer/1000],base:[0,0,-.045]}
  return {aim:[-.52,s.height/1000-.015,0],base:[-.52,0,-.35]}
}
export function hands(body:Person,group:Group,x:number,y:number,z:number,weight:number,side:'L'|'R',typing=true){
  if(!body.body)return Infinity
  const point=group.localToWorld(new Vector3(x,y,z).multiplyScalar(.001))
  const start=body.bones['Arm'+side].getWorldPosition(new Vector3())
  const dir=typing?new Vector3(0,-.36,1).applyQuaternion(group.quaternion).normalize():point.clone().sub(start).normalize()
  const frame=new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0,-1,0),dir)).setPosition(point)
  const result=fitContact(body.body,{side,frame,level:'home',object:group.uuid,part:typing?'key':'control',revision:1,
    socket:'fingertip',pole:new Vector3(side==='L'?-.82:.82,-.6,.15),
    sweep:(_,to)=>to.y<group.position.y?0:undefined},weight)
  return (result.position??Infinity)*1000
}
