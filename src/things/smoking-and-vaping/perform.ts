import {sounds} from './audio.ts'
import {Matrix4 as M,Vector3 as V,Quaternion as Q,Group} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Person} from '../../people.ts'
import {sampleBody} from '../character-animation/rig.ts'
import {playLayer,stopLayer,type Layer} from '../character-animation/layers.ts'
import {usePose,type GripRequest,type Sweep} from '../held-props-and-grips/index.ts'
import {basis,blend,frame,point,rotation,socket} from '../held-props-and-grips/profiles.ts'
import type {Lease} from '../everyday-motion-library/index.ts'
import {actor,owner,kit,lighter,paper,pocket} from './kit.ts'
import {Break,type Frame,type Receipt} from './break.ts'
import type {view} from './view.ts'

export const site={x:269.398729,y:7.457220,z:-252.094449,heading:.5+Math.PI}
export const up=new V(0,1,0)
export function perform(ctx:Context,person:Person,b:Break,k:ReturnType<typeof kit>,art:ReturnType<typeof view>,
  leases:Map<string,Lease>,save:()=>void,real:Sweep){
  const {inventory,grips,unit,product}=k,h=person.body!,{pod,direct,barrier}=b.setup
  // The pedestrian in tools/models.py has its lip seam at 1.617 m and Head at 1.537.
  // Calibrate just this detached binding, preserving the shared rig and other owners.
  h.description={...h.description,sockets:{...h.description.sockets,mouth:['Head',0,.078,-.108]}}
  const floor=(x:number,z:number)=>ctx.physics.height(x,z)
  const audio=sounds(ctx,!!pod)
  let obstacle='',failure='',now=0,layer:Layer|undefined,last='',lipMax=0,angle=0,position=0,hot=0
  const sweep:Sweep=(a,z,r,part,level)=>{
    if(obstacle&&part==='hand'&&a.distanceToSquared(z)>1e-16){
      const normal=z.clone().sub(a).normalize(),centre=a.clone().lerp(z,.5)
      const d=centre.sub(a).dot(normal)
      if(d<=a.distanceTo(z)+r)return {part:obstacle,fraction:Math.max(0,(d-r)/a.distanceTo(z))}
    }
    return real(a,z,r,part,level)
  }
  const pose=(elapsed:number)=>{
    person.pose({...site,elapsed,phase:0,moving:0,running:0,land:0,vy:0,grounded:true},floor)
    sampleBody(h,elapsed)
  }
  pose(0)
  const active=new Map<string,Group>([[unit,art.hand]])
  if(!pod&&!direct)active.set(lighter,art.fire)
  art.fire.visible=active.has(lighter)
  for(const [id,group] of active){
    const request:GripRequest={actor,owner,unit:id,token:id,time:0,body:h,generation:h.generation,
      revision:inventory.get(id)!.revision,profileRevision:1,partRevision:1,level:'0',mode:'held',stance:'stand',sweep,
      project:m=>{group.position.copy(point(m));group.quaternion.copy(rotation(m))}}
    const plan=grips.plan(request)
    if(!plan.ok)throw Error('plan '+id+JSON.stringify(plan))
    const result=grips.begin(request)
    if(!result.ok)throw Error('begin '+JSON.stringify(result))
  }
  const clips=new Map([...leases].map(([name,l])=>[name,{duration:l.row.duration,sample:l.compile(h)}]))
  function fit(f:Frame){
    const {time,local,action,hold}=f
    if(h.released||h.controlled||Math.abs(floor(site.x,site.z)-site.y)>.002)return false
    grips.advance(time-now);now=time
    if(last!==action){
      if(layer)stopLayer(layer,'finished')
      last=action
      const clip=clips.get(action)
      if(clip){
        const r=playLayer(h,{token:action+time,kind:'gesture',mask:{Chest:1,Head:1,Spine:1},clip,start:time,rate:1})
        if(!r.accepted)return false
        layer=r.layer
      }
    }
    const {right,forward,shoulders}=basis(h)
    const q=new Q().setFromAxisAngle(up,site.heading)
    const use={kind:'mouth' as const,pitch:pod?.45:Math.PI/2,roll:0,lip:new V(0,pod?.0496:b.setup.short?.036:.042,0)}
    const target=usePose(h,product,'R',use)!
    const light=action==='light',draw=action.startsWith('draw')
    const lift=light?.6:.54,lower=light?1.08:pod?2.34:1.8
    obstacle=f.first&&draw&&barrier&&barrier!=='open'?barrier:''
    for(const [id] of active){
      const fire=id===lighter,s=fire?-1:1
      const key=(x:number,y:number,z:number)=>frame(shoulders.clone().addScaledVector(right,s*x).addScaledVector(up,y).addScaledVector(forward,z),q)
      const waist=key(.22,-.32,.24),chest=key(.14,-.12,.28)
      const contact=fire?frame(socket(h,'mouth').addScaledVector(forward,use.lip.y*2).addScaledVector(up,-.053),q):target
      let m=waist
      if(light||draw){
        if(local<lift-.2)m=blend(waist,chest,local/(lift-.2))
        else if(local<lift)m=blend(chest,contact,(local-lift+.2)/.2)
        else if(local<=lower)m=contact
        else if(local<lower+.2)m=blend(contact,chest,(local-lower)/.2)
        else m=blend(chest,waist,(local-lower-.2)/.2)
      }else if(action==='flick-filter'){
        const cock=key(.12,-.25,.32)
        m=local<.16?blend(waist,cock,local/.16):blend(cock,key(.52,-.24,.21), (local-.16)/.24)
      }else if(action==='stow-break')m=blend(waist,key(.18,-.44,.135),local/(pod?.4:.8))
      const res=grips.targets(id,{time,partRevision:1,use:hold&&!fire?use:{kind:'work',pose:m}})
      if(!res.ok){failure=id+JSON.stringify(res);return false}
    }
    pose(time);grips.finish(time)
    for(const [id] of active){
      const r=grips.read(id)
      if(!r||r.time!==time||!r.available&&!grips.confirm(id,'attach').ok){failure='fit '+id+JSON.stringify(r);return false}
      position=Math.max(position,r.position);angle=Math.max(angle,r.angle)
      if(id===unit&&hold){
        const lip=use.lip.clone().applyMatrix4(new M().fromArray(r.pose))
        const delta=lip.sub(socket(h,'mouth'))
        lipMax=Math.max(lipMax,delta.length())
        if(lipMax>.002||delta.dot(forward)<-.001||f.first&&!grips.confirm(id,'mouth').ok){failure='mouth '+lipMax;return false}
      }
    }
    return true
  }
  const start=new V(),end=new V(),turn=new Q().setFromAxisAngle(up,site.heading).multiply(new Q().setFromAxisAngle(new V(1,0,0),Math.PI/2))
  const place=(v:V)=>({anchor:unit,city:'Waterloo',room:'exterior',level:0,xyz:v.toArray(),q:turn.toArray(),support:'pavement'})
  function flight(f:number){
    const v=start.clone().lerp(end,f);v.y+=.48*f*(1-f)
    return v
  }
  function launch(){
    start.copy(art.hand.position).add(new V(0,(b.setup.short?.036:.042)-.014,0).applyQuaternion(art.hand.quaternion))
    const {right,forward}=basis(h)
    for(const direction of [right,forward]){
      end.copy(start).addScaledVector(direction,.8)
      end.y=floor(end.x,end.z)+.004
      if(!Number.isFinite(end.y)||ctx.physics.wet(end.x,end.z))continue
      let clear=true
      for(let i=1;i<=48;i++){
        const v=flight(i/48)
        if(ctx.physics.blocked(v.x,v.y-.004,v.z,.015,.008,'arm')){clear=false;break}
      }
      if(clear)return true
    }
    return false
  }
  function stow(id:string){
    k.putAway(id);active.get(id)!.visible=false;active.delete(id)
  }
  function commit(e:Receipt){
    audio.play(e.marker,e.marker==='landed'?end:socket(h,'mouth'))
    switch(e.marker){
      case 'ready':stow(lighter);break
      case 'birth':art.birth(e.time,socket(h,'mouth'),basis(h).forward);break
      case 'extinguished':if(b.flick&&!b.closed&&e.time>=b.end&&!launch())b.flick=false;break
      case 'released':
        if(!grips.release(unit,place(start),'cast',780).ok)throw Error('release')
        active.delete(unit);k.spent(28);break
      case 'landed':
        k.publish([{kind:'settle',id:unit,place:place(end)}])
        if(!hot)hot++
        break
      case 'stored':stow(unit);if(!pod)k.spent(b.length);break
      case 'closed':
        if(layer)stopLayer(layer,'interrupted')
        for(const id of [...active.keys()])stow(id)
        if(!pod&&!b.released&&(b.waste||b.events.some(v=>v.marker==='extinguished'))&&inventory.get(paper)?.def.condition!=='spent')k.spent(b.length)
        break
    }
    if(['lit','consumed','extinguished','released','landed','stored','closed'].includes(e.marker))save()
  }
  function advance(t:number,cancel=false){
    b.advance(t,fit,commit,cancel)
    art.update(b,t)
    if(b.released){
      const f=Math.min(1,Math.max(0,(t-b.end-.4)/.4))
      art.hand.quaternion.copy(turn).multiply(new Q().setFromAxisAngle(new V(1,0,0),2*Math.PI*f))
      art.hand.position.copy(flight(f)).sub(new V(0,(b.setup.short?.036:.042)-.014,0).applyQuaternion(art.hand.quaternion))
    }
    if(!active.size)pose(t)
  }
  return {advance,dispose:audio.dispose,stats:()=>({failure,position,angle,lipMax,hot,start:start.toArray(),end:end.toArray(),mouth:socket(h,'mouth').toArray()})}
}
