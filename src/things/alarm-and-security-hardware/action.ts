import {Vector3,type Bone} from 'three'
import {project,type Handle,type Offer,type Provider,type View} from '../interaction-arbitration/index.ts'
import type {Fire,Mount} from './index.ts'
const clamp=(x:number)=>Math.min(1,Math.max(0,x))
export function station(id:string,fire:Fire,placements:Mount[],accessible:(m:Mount)=>boolean,bones:Record<string,Bone>){
  let view:View|undefined
  let stroke:{handle:Handle,m:Mount,start:number,contact:boolean,committed:boolean,returnAt?:number}|undefined
  function pose(m:Mount){
    const s=stroke?.m===m?stroke:undefined,t=s?(s.returnAt??fire.time)-s.start:0
    const weight=s?.returnAt===undefined?1:1-clamp((fire.time-s.returnAt)/.1)
    const latched=fire.device(m.id)?.latched
    const angle=(latched?1:weight*clamp((t-.16)/.16))*55*Math.PI/180
    const guard=m.kind==='double'?(latched?1:clamp((t-.12)/.04)*weight)*.01:0
    return {angle,guard}
  }
  function contact(m:Mount){
    const {angle}=pose(m)
    const depth=.04+.02*Math.cos(angle)+.045*Math.sin(angle)
    return {x:m.point.x+Math.sin(m.yaw)*depth,y:m.point.y+.012-.045*Math.cos(angle)+.02*Math.sin(angle),
      z:m.point.z+Math.cos(m.yaw)*depth}
  }
  function offer(m:Mount,v:View):Offer|undefined{
    const d=fire.device(m.id)
    if(!d||!['double','single'].includes(d.kind)||d.latched||d.condition!=='intact'||!accessible(m))return
    const aim={...m.point,x:m.point.x+.06*Math.sin(m.yaw),z:m.point.z+.06*Math.cos(m.yaw)}
    if((v.feet.x-aim.x)*Math.sin(m.yaw)+(v.feet.z-aim.z)*Math.cos(m.yaw)<=0)return
    const label=globalThis.document?.documentElement.lang==='fr-CA'?'Tirer le levier':'Pull handle'
    return {id:m.id,verb:'pull',generation:1,revision:d.revision,kind:'station',slot:'interact',intent:'interact',
      context:{owner:'walker',target:m.id},priority:50,directOnly:true,
      label,
      space:{base:{...aim,y:m.base.y},aim,contact:contact(m),reach:1.25,allowance:.35,radius:.08}}
  }
  const provider:Provider={id,query(v){
    view=v
    return placements.flatMap(m=>offer(m,v)??[])
  },begin(handle,o){
    const m=placements.find(m=>m.id===o.id)
    if(!m||stroke)return false
    stroke={handle,m,start:fire.time,contact:false,committed:false}
    return 'pending'
  },cancel(h){if(stroke?.handle===h)stroke.returnAt=fire.time}}
  function reach(a:Bone,b:Bone,p:Vector3,w:number){
    const local=a.parent!.worldToLocal(p.clone()).sub(a.position).normalize()
    const q=a.quaternion.clone().setFromUnitVectors(b.position.clone().normalize(),local)
    a.quaternion.slerp(q,w)
  }
  function advance(dt:number){
    let remaining=dt
    while(remaining>1e-9){
      const s=stroke
      if(!s){fire.advance(remaining);return}
      // Geometry changes at the start of a step win even when it spans contact.
      if(!s.committed&&s.returnAt===undefined){
        const o=view&&offer(s.m,view)
        if(!view||!o||o.revision!==s.handle.winner.revision||!project(view,o)){
          s.returnAt=fire.time;s.handle.report('miss');s.handle.report('finish')
        }
      }
      const edge=s.returnAt!==undefined?s.returnAt+.1:s.start+(!s.contact?.12:!s.committed?.32:.5)
      const amount=Math.min(remaining,Math.max(0,edge-fire.time))
      fire.advance(amount);remaining-=amount
      const {handle:h,m}=s,t=fire.time-s.start
      if(s.returnAt!==undefined){if(fire.time+1e-9>=edge)stroke=undefined;continue}
      if(!s.committed){
        const o=view&&offer(m,view)
        if(!view||!o||o.revision!==h.winner.revision||!project(view,o)){
          s.returnAt=fire.time;h.report('miss');h.report('finish');continue
        }
        if(!s.contact&&t>=.12-1e-9){s.contact=h.report('contact');if(!s.contact){s.returnAt=fire.time;continue}}
        if(t>=.32-1e-9){
          if(!h.report('commit')){s.returnAt=fire.time;continue}
          s.committed=fire.pull(m.id,h.view.actor,Number(h.winner.revision))
        }
      }
      const {ArmR:a,ForeR:b,HandR:c}=bones
      if(a&&b&&c){
        const target=new Vector3().copy(contact(m)),weight=Math.min(clamp(t/.12),clamp((.5-t)/.18))
        reach(a,b,target,weight);reach(b,c,target,weight)
      }
      if(t>=.5-1e-9){h.report('finish');stroke=undefined}
    }
  }
  return {provider,advance,pose,contact}
}
