import {Matrix4,Vector3,Quaternion} from 'three'
import type {Person} from '../../people.ts'
import type {Physics} from '../../physics.ts'
import {fitContact} from '../character-animation/hands.ts'
import {clear,intersects,type Point} from '../interaction-arbitration/geometry.ts'
import {point,travel,type Station} from './fronts.ts'

export function reach(body:Person,phys:Physics,s:Station,target:Point,weight:number,side:'L'|'R'){
  if(!body.body)return
  const start=body.bones['Arm'+side].getWorldPosition(new Vector3())
  const dir=new Vector3(target.x,target.y,target.z).sub(start).normalize()
  const frame=new Matrix4().makeRotationFromQuaternion(startQuaternion(dir)).setPosition(target.x,target.y,target.z)
  return fitContact(body.body,{side,socket:s.kind==='switch'||s.kind==='tv'?'fingertip':'grip',
    level:String(s.room.level),object:s.key,part:'control',revision:s.state.revision,frame,
    sweep:(a,b)=>clear(phys,a,b,s.wall)?undefined:0},weight)
}
function startQuaternion(dir:Vector3){
  return new Quaternion().setFromUnitVectors(new Vector3(0,-1,0),dir)
}
export function edge(s:Station,f:number){
  const drawer=s.kind==='drawer',a=drawer?0:travel(s.kind,f),x=-s.side*s.width/2,z=drawer?travel(s.kind,f):0
  return [point(s,x,s.height,z),point(s,x+s.side*s.width*Math.cos(a),s.height,z+s.width*Math.sin(a))]
}
export function obstructed(s:Station,f:number,people:readonly Point[]){
  const [a,b]=edge(s,f)
  if(s.stop!==undefined&&(s.state.closing?f<s.stop:f>s.stop))return true
  for(const p of people){
    if(p.y+1.9<a.y||p.y>a.y+.4)continue
    if(intersects(a,b,{a:[p.x,p.z],b:[p.x,p.z],r:.225,top:a.y+1,base:a.y-1,camera:false}))return true
  }
  return false
}
export function barrier(s:Station){
  const grid=s.room.barriers
  if(s.wall){
    for(const cell of grid.grid.cells.values()){
      const i=cell.indexOf(s.wall)
      if(i>=0)cell.splice(i,1)
    }
    s.wall=undefined
  }
  if(!s.state.fraction||s.disposed)return
  const [a,b]=edge(s,s.state.fraction)
  s.wall=grid.line([a.x,a.z],[b.x,b.z],.015,a.y-.31,a.y+.45,false)
}
