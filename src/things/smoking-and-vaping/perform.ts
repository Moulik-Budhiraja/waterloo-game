import type {Navigation,Edge} from '../navigation/index.ts'
import {terrain} from '../held-props-and-grips/impact.ts'
import type {Captions} from '../subtitles-and-captions/index.ts'
import {bindLines,original} from '../localized-text-system/city.ts'
import type {WindField} from '../wind-field/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import {sounds} from './audio.ts'
import {Matrix4 as M,Vector3 as V,Quaternion as Q,Group} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Person} from '../../people.ts'
import {sampleBody} from '../character-animation/rig.ts'
import {playLayer,stopLayer,masks,type Layer} from '../character-animation/layers.ts'
import {usePose,type GripRequest,type Sweep} from '../held-props-and-grips/index.ts'
import {basis,blend,frame,point,rotation,socket} from '../held-props-and-grips/profiles.ts'
import type {Lease} from '../everyday-motion-library/index.ts'
import {actor,owner,kit,paper,donor} from './kit.ts'
import {Break,us,nearest,type Frame,type Receipt} from './break.ts'
import type {view} from './view.ts'

export const site={x:269.398729,y:7.457220,z:-252.094449,heading:.5+Math.PI}
export const up=new V(0,1,0)
export function perform(ctx:Context,person:Person,b:Break,k:ReturnType<typeof kit>,art:ReturnType<typeof view>,
  leases:Map<string,Lease>,save:()=>void,real:Sweep,env:EnvironmentState,wind:WindField,partner?:Person){
  const {inventory,grips,unit,lighter,product}=k,h=person.body!,{pod,direct,barrier}=b.setup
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
  // Detached court actors have no resident voice identity. Never advance or
  // close a conversation belonging to the player to play an ambient line.
  const caption=document.createElement('div')
  const captions=ctx.get<Captions>('subtitles-and-captions')
  caption.setAttribute('role','status')
  caption.style.cssText='position:absolute;bottom:16%;left:50%;transform:translateX(-50%);background:#111c;color:white;padding:.35em .65em;font:600 calc(18px * var(--ui-subtitle,1)) Inter,sans-serif;pointer-events:none'
  const other=partner?.body
  const stance={...site,heading:partner?.5:site.heading}
  const companion={...site,x:268.871360,y:7.522746,z:-253.059790}
  const nav=ctx.get<Navigation>('navigation')
  const edge:Edge={id:'court-A8-A6',row:0,start:8,end:6,a:[companion.x,companion.z],b:[site.x,site.z],
    width:1.8,kind:'walk',surface:'pavement',support:'ground'}
  const windAtStart=wind.sample(new V(site.x,site.y+1.6,site.z))
  const shield=!pod&&!direct&&windAtStart.speed>=4
  const heading=shield&&!partner?Math.atan2(-windAtStart.wind[0],-windAtStart.wind[1]):stance.heading
  const turnAngle=Math.atan2(Math.sin(heading-stance.heading),Math.cos(heading-stance.heading))
  let wasLit=false,settled=false,distance=1.1,offer:Layer|undefined,dropTime:number|undefined,gap=0,line=''
  const pose=(elapsed:number)=>{
    const v={elapsed,phase:0,moving:0,running:0,land:0,vy:0,grounded:true}
    person.pose({...stance,...v},floor)
    sampleBody(h,elapsed)
    if(partner&&other){
      partner.pose({...companion,...v,phase:(1.1-distance)/1.32*2*Math.PI,
        moving:smoothWeight(Math.min(1.1-distance,distance-.7)/.10)},floor)
      sampleBody(other,elapsed)
    }
  }
  pose(0)
  const active=new Map<string,Group>()
  art.fire.visible=false
  function attach(id:string,group:Group,time:number){
    const borrowed=id===lighter&&other
    const body=borrowed||h
    const request:GripRequest={actor:borrowed?donor:actor,owner,unit:id,token:id,time,body,generation:body.generation,
      revision:inventory.get(id)!.revision,profileRevision:1,partRevision:1,level:'0',mode:'held',stance:'stand',sweep,
      project:m=>{group.position.copy(point(m));group.quaternion.copy(rotation(m))}}
    const plan=grips.plan(request)
    if(!plan.ok)throw Error('plan '+id+JSON.stringify(plan))
    const result=grips.begin(request)
    if(!result.ok)throw Error('begin '+JSON.stringify(result))
    active.set(id,group);group.visible=true
  }
  attach(unit,art.hand,0)
  if(!pod&&!direct&&!partner)attach(lighter,art.fire,0)
  const clips=new Map([...leases].map(([name,l])=>[name,{duration:l.row.duration,sample:l.compile(name==='offer-light'&&other?other:h)}]))
  function gesture(body:typeof h,name:string,time:number){
    const clip=clips.get(name)
    const asking=name==='ask'
    if(!clip&&!asking)return
    const duration=asking?1.6:name.includes('light')?3:clip!.duration
    const cup=!!other&&name.includes('light')
    const r=playLayer(body,{token:name+time,kind:'gesture',mask:{Chest:1,Head:1,Spine:1,...cup?masks.L:{}},
      targets:cup?[{side:'L',socket:'palm',level:'0',object:lighter,part:'shield',revision:1,frame:new M(),
        sweep:(from,to,r)=>real(from,to,r,'hand','0')?.fraction,
        current:()=>{
          const {shoulders,right,forward}=basis(body)
          const at=now-time,weight=smoothWeight(Math.min(at,b.lower+.4-at)/.4)
          const rest=shoulders.addScaledVector(right,-.22).addScaledVector(up,-.32).addScaledVector(forward,.24)
          const target=socket(h,'mouth').addScaledVector(basis(h).forward,(b.setup.short?.072:.084)+(body===other?.08:0))
            .addScaledVector(right,-.072).addScaledVector(up,-.045)
          const q=new Q().setFromAxisAngle(up,body===other?companion.heading:stance.heading)
          return frame(rest.lerp(target,weight),q.multiply(new Q().setFromAxisAngle(new V(1,0,0),2.9*weight)))
        }}]:undefined,
      clip:{duration,sample:t=>{
        if(asking){
          const answer=Math.max(0,(t-1.2)/.4)
          const shake=(b.setup.willingness??0)>=750
          const pitch=body===h?-.18*Math.sin(Math.PI*Math.min(1,t/1.2)):shake?0:-.12*Math.sin(Math.PI*answer)
          const yaw=body===other&&shake?.16*Math.sin(2*Math.PI*answer):0
          return {Head:new Q().setFromAxisAngle(up,yaw).multiply(new Q().setFromAxisAngle(new V(1,0,0),pitch))}
        }
        const at=name.includes('light')?Math.min(t,.9)+Math.max(0,t-b.lower+.18):t
        const rotations=clip!.sample(Math.min(clip!.duration,at))
        if(shield&&name.includes('light')){
          const bend=.14*smoothWeight(t/.4)*smoothWeight((b.lower+.4-t)/.4)
          rotations.Chest=new Q().setFromAxisAngle(new V(1,0,0),-bend)
        }
        return rotations
      }},start:time,rate:1})
    if(!r.accepted)throw Error(r.refusal)
    return r.layer
  }
  function fit(f:Frame){
    const {time,local,action,hold}=f
    if(h.released||h.controlled||Math.abs(floor(site.x,site.z)-site.y)>.002)return false
    grips.advance(time-now);now=time
    if(other&&time===0&&!nearest([{id:donor,age:30,distance,level:0,onBreak:true,
      free:!inventory.held(donor).some(u=>u.grip),charges:b.charges,willingness:b.setup.willingness??0,
      eyesClear:!real(socket(h,'mouth'),socket(other,'mouth'),.01,'eyes','0'),
      handsClear:!real(basis(h).shoulders,basis(other).shoulders,.055,'hand','0')}],0))return false
    if(other&&(action==='ask'||action==='light')&&(other.released||other.controlled))return false
    if(other&&(action==='ask'||action==='light'&&last==='ask')){
      const next=action==='light'?.7:Math.max(.7,1.1-Math.max(0,time-1.6)*1.2)
      if(next<distance){
        const x=site.x-next*Math.sin(.5),z=site.z-next*Math.cos(.5)
        if(!nav.clearSection(edge,[companion.x,companion.z],[x,z],{mode:'walk',pace:1.2}))return false
        const [east,south]=ctx.physics.move(companion.x,companion.z,companion.y,x-companion.x,z-companion.z)
        if(Math.hypot(x-east,z-south)>1e-7)return false
        companion.x=east;companion.z=south;companion.y=floor(east,south);distance=next
      }
      if(!Number.isFinite(companion.y)||ctx.physics.blocked(companion.x,companion.y+.1,companion.z,.24,1.65)||
        ctx.physics.wet(companion.x,companion.z)||real(socket(h,'mouth'),socket(other,'mouth'),.01,'eyes','0'))return false
    }
    if(last!==action){
      if(layer)stopLayer(layer,'finished')
      if(offer)stopLayer(offer,'finished')
      last=action
      layer=gesture(h,other&&action==='light'?'receive-light':action,time)
      if(other&&(action==='ask'||action==='light')){
        offer=gesture(other,action==='ask'?'ask':'offer-light',time)
        if(action==='light'){
          if(Math.abs(Math.hypot(companion.x-site.x,companion.z-site.z)-.7)>1e-6)return false
          k.publish([{kind:'hold',id:lighter}],donor)
          const previous=grips.read(unit)?.time
          if(previous===undefined)return false
          attach(lighter,art.fire,previous)
        }
      }
    }
    if(action==='light'){
      const next=site.heading+(partner?-Math.PI:turnAngle*smoothWeight(local/.4))
      if(next!==stance.heading){
        const shoulder=(a:number,s:number)=>new V(site.x+s*.2*Math.cos(a),site.y+1.4,site.z-s*.2*Math.sin(a))
        for(const s of [-1,1])if(real(shoulder(stance.heading,s),shoulder(next,s),.10,'shoulder','0'))return false
      }
      stance.heading=next
    }
    const {right,forward,shoulders}=basis(h)
    const q=new Q().setFromAxisAngle(up,stance.heading)
    const use={kind:'mouth' as const,pitch:pod?.45:Math.PI/2,roll:0,lip:new V(0,pod?.0496:b.setup.short?.036:.042,0)}
    const target=usePose(h,product,'R',use)!
    const light=action==='light',draw=action.startsWith('draw')
    const lift=light?.6:.54,lower=light?b.lower:pod?2.34:1.8
    obstacle=f.first&&draw&&barrier&&barrier!=='open'?barrier:''
    for(const [id] of active){
      const fire=id===lighter,s=fire&&!other?-1:1
      const arm=fire&&other?basis(other):{right,forward,shoulders}
      const orientation=fire&&other?new Q().setFromAxisAngle(up,companion.heading):q
      const key=(x:number,y:number,z:number)=>frame(arm.shoulders.clone().addScaledVector(arm.right,s*x).addScaledVector(up,y).addScaledVector(arm.forward,z),orientation)
      const waist=key(.22,-.32,.24),chest=key(shield?.09:.14,-.12,.28)
      const contact=fire?frame(socket(h,'mouth').addScaledVector(forward,use.lip.y*2).addScaledVector(up,-.053),orientation):target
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
      if(fire&&hold&&b.resetAt>us(time))m.elements[13]-=.028*Math.sin(Math.PI*(b.resetAt/1e6-time)/.3)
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
    if(light&&hold&&us(time)>=b.resetAt){
      const tip=new V(0,-use.lip.y,0).applyQuaternion(art.hand.quaternion).add(art.hand.position)
      const flame=art.fire.position.clone().addScaledVector(up,.053)
      gap=Math.max(gap,flame.distanceTo(tip))
      if(gap>.005){failure='flame gap '+gap;return false}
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
      case 'asked':case 'accepted':case 'declined':
        line=e.marker==='asked'?'Could I get a light?':e.marker==='accepted'?'Sure.':'Sorry, no.'
        if(captions.read().speech){
          bindLines(caption,original(line))
          document.getElementById('game')!.append(caption)
        }
        break
      case 'approach':line='';caption.remove();break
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
        line='';caption.remove()
        if(offer)stopLayer(offer,'interrupted')
        if(layer)stopLayer(layer,'interrupted')
        for(const id of [...active.keys()])stow(id)
        if(dropTime===undefined&&!pod&&!b.released&&(b.waste||b.events.some(v=>v.marker==='extinguished'))&&inventory.get(paper)?.def.condition!=='spent')k.spent(b.length)
        break
    }
    if(['lit','consumed','extinguished','released','landed','stored','closed'].includes(e.marker))save()
  }
  function advance(t:number,cancel:boolean|'hit'=false){
    b.advance(t,fit,commit,!!cancel,()=>{
      const mouth=socket(h,'mouth'),local=env.at(mouth)
      return {speed:Math.max(wind.sample(mouth).speed,wind.sample(art.fire.position).speed),
        rain:local.exposure==='open'&&local.rateMmH>=5}
    },at=>{
      art.tick(at)
      if(cancel==='hit'&&us(at)===us(t)&&!b.closed&&!b.released){
        wasLit=b.lit
        grips.hit(actor,'court-hit',{time:t,minute:780,city:'Waterloo',room:'exterior',level:0})
        for(const id of active.keys())if(grips.flight(id)){active.delete(id);b.log('dropped');dropTime=t}
      }
      if(dropTime!==undefined){
        grips.fall(at-Math.max(now,dropTime),at,780,terrain(ctx))
        now=at
        if(!settled&&!grips.flight(unit)){
          settled=true
          if(wasLit){
            k.spent(b.length)
            if(at-dropTime<=.5&&!ctx.physics.wet(art.hand.position.x,art.hand.position.z))hot++
          }
          b.log('settled');save()
        }
      }
    })
    art.update(b,t)
    if(b.released){
      const f=Math.min(1,Math.max(0,(t-b.end-.4)/.4))
      art.hand.quaternion.copy(turn).multiply(new Q().setFromAxisAngle(new V(1,0,0),2*Math.PI*f))
      art.hand.position.copy(flight(f)).sub(new V(0,(b.setup.short?.036:.042)-.014,0).applyQuaternion(art.hand.quaternion))
    }
    if(!active.size)pose(t)
  }
  return {advance,dispose(){audio.dispose();caption.remove()},stats:()=>({line,distance,shield,heading:stance.heading,gap,failure,position,angle,lipMax,hot,start:start.toArray(),end:end.toArray(),mouth:socket(h,'mouth').toArray()})}
}
