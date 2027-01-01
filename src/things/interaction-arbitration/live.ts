import type {Reference} from '../localized-text-system/index.ts'
import {caption,original} from '../localized-text-system/controls.ts'
import type {Handle,Offer,Provider,View} from './index.ts'
import type {Point,Space} from './geometry.ts'
import type {ActionPoint} from '../../actions.ts'
import type {Offer as Choice} from '../../life.ts'

export type Action=Offer&{run:(h:Handle)=>unknown}
export type Sources=Record<string,(v:View)=>Action[]>
export function adapter(id:string,query:Sources[string],after:()=>void):Provider{
  return {id,query,begin(h,o){
    try{
      const result=(o as Action).run(h)
      return result==='pending'?'pending':result!==false
    }finally{after()}
  }}
}
export function action(id:string,verb:string,label:string|Reference,priority:number,run:Action['run'],extra:Partial<Offer>={}):Action{
  const words=typeof label==='string'?{label,text:extra.text??original(label)}:caption(label)
  return {id,verb,priority,run,slot:'interact',kind:verb,generation:1,revision:1,self:id,
    intent:'interact',context:{owner:'walker'},continuation:priority===240,...extra,...words}
}
export function space(base:Point,reach:number,allowance:number,height:number,radius=.484,aim?:Point):Space{
  const {x,y,z}=base
  return {base:{x,y,z},reach,allowance,radius,aim:aim??{x,y:y+height,z}}
}
export function role(q:ActionPoint){
  return q.seat!==undefined?'sit':q.motion==='piano'?'piano':q.inspect?'inspect':q.book!==undefined?'book':
    q.product?'serve':q.refill?'refill':q.hotSauce?'sauce':q.validator?'validate':q.folding?'fold':q.motion??'operate'
}
export function pointKey(q:ActionPoint,scope='site'){
  return [scope,q.x,q.y,q.z,q.seat??q.yaw??'',role(q),q.product??q.book??''].join(':')
}
export function choices(){
  const generations=new WeakMap<object,number>()
  let next=0
  function generation(o:object){
    if(!generations.has(o))generations.set(o,++next)
    return generations.get(o)!
  }
  return (c:Choice,touch:boolean,run:Action['run'],standing:boolean,folding:boolean)=>{
    const q=c.point,r=c.person
    if(r)return action(String(r.id),'talk',c.label,100,run,{text:c.text,space:space(r,2.95,.79,1.34),generation:generation(r)})
    if(q&&!folding){
      const verb=role(q),seat=verb==='sit'||verb==='piano',service=q.product||q.refill
      const priority=seat?120:service?150:q.inspect||q.book!==undefined?130:160
      // After a shot at pool or foosball the camera looks down on the table, where a lower point would be too far from the middle.
      const height=seat?.616:service?1.048:q.book!==undefined?1.298:q.hotSauce?1.689:q.motion==='pool'||q.motion==='foosball'?1.05:.922
      const id=pointKey(q,c.scope)
      const target=space(q,touch&&seat?2.344:q.radius,.79,height,seat?.317:.484,q.inspect?.aim??q.inspect)
      // During a rally the camera frames the table. Keep the contact
      // and reach at the player's paddle and aim over the net.
      if(c.rally){target.contact=target.aim;target.aim=c.rally}
      return action(id,verb,c.label,priority,run,{text:c.text,generation:generation(q),revision:[q.run?generation(q.run):0,c.label,q.radius].join(':'),
        intent:verb==='sit'?'sit':'use',context:{owner:'life',target:id},
        space:target})
    }
    const verb=folding?'stop':c.pet??(c.dismiss?'dismiss':c.removeFrames?'remove':c.consume?'eat':c.read?'read':'stand')
    return action('player',verb,c.label,c.pet?210:standing||folding||c.dismiss?240:80,run,{
      text:c.text,kind:c.pet?'pet':verb,revision:c.revision??c.label,intent:verb==='stand'?'stand':'use',context:{owner:c.pet?'pets':'life'}})
  }
}

// Geometry-only callers have no host, but use the same projection and ordering.
import {Matrix4,PerspectiveCamera} from 'three'
import {better,project} from './index.ts'
import type {Chase} from '../../camera.ts'
import type {Aim} from '../../life.ts'
export function selectChoice(list:Choice[],feet:Point,cam:Chase,aim?:Aim){
  if(!list.length)return
  let camera=cam.camera
  if(!camera?.position.lengthSq()){
    camera=new PerspectiveCamera(55,16/9,.052,1250)
    const yaw=cam.yaw,pitch=cam.pitch??.2,arm=4.85*Math.cos(pitch)
    camera.position.set(feet.x+arm*Math.sin(yaw),feet.y+1.38+4.85*Math.sin(pitch),feet.z+arm*Math.cos(yaw))
    camera.lookAt(feet.x,feet.y+1.94,feet.z)
    camera.updateMatrixWorld()
  }
  const height=aim?.pad?6/aim.pad:540
  const view:View={actor:'player',serial:0,item:'',time:0,revision:0,feet,lens:camera.position,ray:feet,
    fov:camera.fov,yaw:cam.yaw,width:height*camera.aspect,height,device:'keyboard',touch:aim,
    clear:()=>true,matrix:new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).elements}
  const build=choices()
  let best:Parameters<typeof better>[0]|undefined,selected:Choice|undefined
  for(const c of list){
    const offer=build(c,!!aim,()=>{},false,false)
    const hit=project(view,offer)
    if(!hit)continue
    const score={...hit,priority:offer.priority,key:offer.id+'/'+offer.verb}
    if(!best||better(score,best)){best=score;selected=c}
  }
  return selected
}
