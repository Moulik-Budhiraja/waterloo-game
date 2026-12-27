import {landing,type Cast} from './loose.ts'
import type {Survey} from './sites.ts'
import {Group,Matrix4,Quaternion,Vector3 as V} from 'three'
import type {Context,Frame} from '../feature-modules/index.ts'
import type {Guidance} from '../../crowd.ts'
import type {Person} from '../../people.ts'
import {type Grips,hand,usePose} from '../held-props-and-grips/index.ts'
import {basis,blend,frame,point,rotation,socket} from '../held-props-and-grips/profiles.ts'
import {sceneSweep} from '../held-props-and-grips/thing.ts'
import {playLayer,stopLayer,smoothWeight,type Layer} from '../character-animation/layers.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {WindField} from '../wind-field/index.ts'
import {Break,type Receipt} from './break.ts'
import {owner,profile} from './kit.ts'
import {view} from './view.ts'
import {draw} from './policy.ts'
import {prepare,type assets} from './assets.ts'
import type {Stock,stockroom} from './supply.ts'
import {sounds} from './audio.ts'

type Input={actor:string,source:number,person:Person,age:number,key:string,pod:boolean,stock:Stock,
  at:Guidance,observed?:Survey,city?:string,casts?:Record<string,Cast>,notify:(event:Receipt,units:string[])=>void}
export async function begin(ctx:Context,shop:ReturnType<typeof stockroom>,pool:ReturnType<typeof assets>,
  input:Input,signal:AbortSignal){
  const {actor,source,person,age,key,pod,stock,at,notify}=input
  const grips=ctx.get<Grips>('held-props-and-grips'),{inv}=shop
  const body=person.body!,generation=body.generation,offset=(source%71)*1.9643
  const env=ctx.get<EnvironmentState>('environment-state'),wind=ctx.get<WindField>('wind-field')
  const primary=shop.select(actor,pod?'pod':'paper'),lighter=pod?undefined:shop.select(actor,'lighter')
  if(!primary||(pod?!stock.pulls:!lighter||!stock.charges))throw Error('depleted')
  const items=lighter?[primary,lighter]:[primary],units=items.map(v=>v.id)
  const short=!pod&&primary.def.size[0]===72
  const variant=(id:string)=>short&&id===primary.id?'short':'default'
  const [models,leases]=await Promise.all([pool.acquire(signal),
    prepare(pod?['draw-pod','stow-break']:['light','draw-paper','stow-break',...input.observed?['flick-filter']:[]],actor,age*12,signal),
    ...units.map(id=>grips.ready(id,1,variant(id)))])
  signal.throwIfAborted()
  if(body!==person.body||body.generation!==generation||body.released||body.controlled||
    items.some(v=>inv.get(v.id)?.revision!==v.revision))throw Error('stale')
  const sweep=sceneSweep(ctx),art=view(models.copy,pod,models.ink,env,wind,sweep)
  // The 72 mm profile is centred 6 mm nearer the filter. The model
  // shortens from its ash end, leaving the tipping in place.
  if(short){
    const stick=new Group()
    stick.add(...art.hand.children.slice());stick.position.y=-.006
    art.hand.add(stick)
  }
  for(const unit of items){
    const shell=draw('shell',unit.id),index=shell<400?0:shell<700?1:2
    const name=unit===lighter?'tank':pod?'battery':''
    if(name)art.group.getObjectByName(name)!.userData.cell=(unit===lighter?[2,3,6]:[7,8,9])[index]
  }
  const audio=sounds(ctx,pod)
  const choose=(channel:string,i=0)=>draw(channel,key+'/'+i)
  // Without a surveyed landing clear of pedestrians and traffic, use the case.
  let cast:Cast|undefined
  const discard=input.observed?.areas.some(a=>a.designated)&&input.casts?choose('discard'):150
  const b=new Break({pod,short,pulls:Math.min(stock.pulls,3),gap:choose('gap'),strikes:[choose('strike'),choose('strike',1)],discard})
  const product=profile(pod?'pod':'paper',pod?.0992:short?.072:.084)
  const use={kind:'mouth' as const,pitch:pod?.45:Math.PI/2,roll:0,lip:new V(0,pod?.0496:short?.036:.042,0)}
  // The pedestrian mesh lip seam is 78 mm above its Head pivot. Offset
  // this item's contact patch without changing the shared body description.
  const mouthPoint=()=>body.bones.Head.localToWorld(new V(0,.078,-.108))
  function mouthUse(){
    const q=rotation(usePose(body,product,side,use)!)
    const delta=socket(body,'mouth').sub(mouthPoint()).applyQuaternion(q.invert())
    return {...use,lip:use.lip.clone().add(delta)}
  }
  const active=new Set<string>(),token=(id:string)=>key+'/'+id
  let layer:Layer|undefined,last='',elapsed=0,requested=0,attached=false,closed=false
  const start=at.a,up=new V(0,1,0),weather=wind.sample(mouthPoint())
  const shield=!pod&&weather.speed>=4
  const heading=shield?Math.atan2(-weather.wind[0],-weather.wind[1]):start
  const turn=Math.atan2(Math.sin(heading-start),Math.cos(heading-start))
  function release(id:string){
    const initial=items.find(v=>v.id===id)!
    if(active.delete(id)&&!grips.release(token(id),initial.place,'stow',shop.now()).ok){
      grips.cancel(token(id),'interrupted')
      shop.stow(actor,id,initial.place)
    }
    if(id===primary!.id)art.hand.visible=false
    else art.fire.visible=false
  }
  function close(){
    if(closed)return
    closed=true
    if(layer)stopLayer(layer,'interrupted')
    for(const id of active)release(id)
    if(stock.lit){
      shop.spend(actor,stock.lit,b.length)
      stock.lit=null
    }
  }
  signal.addEventListener('abort',()=>{close();art.dispose();audio.dispose()},{once:true})
  art.hand.visible=art.fire.visible=false
  if(!shop.change(actor,units.map(id=>({kind:'hold',id}))))throw Error('hands')
  for(const id of units)active.add(id)
  for(const id of units){
    const item=inv.get(id)!,mesh=id===primary.id?art.hand:art.fire
    const request={actor,owner,body,unit:id,token:token(id),generation,revision:item.revision,variant:variant(id),
      level:'0',stance:'stand',mode:'held' as const,partRevision:1,profileRevision:1,sweep,
      time:ctx.player.elapsed,layerOffset:offset,poseTime:()=>ctx.player.elapsed,
      project(m:Matrix4){mesh.position.copy(point(m));mesh.quaternion.copy(rotation(m))
        mesh.visible=true}}
    if(!grips.plan(request).ok||!grips.begin(request).ok){close();throw Error('fit')}
  }
  pool.show(art.group,models.batch,signal)
  function effect(e:Receipt){
    audio.play(e.marker,mouthPoint())
    if(e.marker==='lit'){stock.charges--;stock.lit=primary!.id;stock.length=b.length}
    if(e.marker==='ready'&&lighter)release(lighter.id)
    if(e.marker==='consumed'){if(pod)stock.pulls--;else stock.length=b.length}
    if(e.marker==='birth')art.birth(e.time,mouthPoint(),basis(body).forward)
    if(e.marker==='extinguished'&&b.flick&&e.time>=b.end){
      const {right,forward}=basis(body)
      cast=landing(ctx,primary!.id,actor,input.city!,art.hand,short,[right.multiplyScalar(side==='R'?1:-1),forward],at.a,input.observed)
      if(!cast)b.flick=false
    }
    if(e.marker==='released'&&cast){
      const id=primary!.id
      if(!grips.release(token(id),cast.start,'cast',shop.now()).ok){
        b.released=false;b.flick=false;return
      }
      input.casts![id]=cast
      active.delete(id);art.hand.visible=false
      shop.spend(actor,id,28);stock.lit=null
    }
    if(e.marker==='landed')return // the independent swept unit owns contact
    if(e.marker==='closed'){close();return}
    notify(e,units)
  }
  const side=hand(inv.get(primary.id),actor)!
  function targets(time:number,t:number){
    const {action,local,hold}=b.pose(t)
    const {shoulders,right,forward}=basis(body)
    if(last!==action){
      last=action
      if(layer)stopLayer(layer,'finished')
      layer=undefined
      const lease=leases.get(action)
      if(lease){
        const sample=lease.compile(body)
        const result=playLayer(body,{kind:'gesture',mask:{Head:1,Spine:1,Chest:1},token:key+action+t,start:time+offset,
          rate:1,clip:{duration:lease.row.duration,sample}})
        if(!result.accepted)return false
        layer=result.layer
      }
    }
    const light=action==='light',lift=light?.6:.54,lower=light?b.lower:pod?2.34:1.8
    if(light)at.a=start+turn*smoothWeight(local/.4)
    const q=new Quaternion().setFromAxisAngle(up,at.a)
    for(const id of active){
      const fire=id!==primary!.id,sign=(side==='R'?1:-1)*(fire?-1:1)
      const keyframe=(x:number,y:number,z:number)=>frame(shoulders.clone().addScaledVector(right,sign*x)
        .addScaledVector(up,y).addScaledVector(forward,z),q)
      const waist=keyframe(.22,-.32,.24),chest=keyframe(shield?.09:.14,-.12,.28)
      let m=waist
      if(light||action.startsWith('draw')){
        const contact=fire?frame(mouthPoint().addScaledVector(forward,2*use.lip.y).addScaledVector(up,-.053),q):
          usePose(body,product,side,mouthUse())!
        m=local<lift-.2?blend(waist,chest,local/(lift-.2)):local<lift?blend(chest,contact,(local-lift+.2)/.2):
          local<=lower?contact:local<lower+.2?blend(contact,chest,(local-lower)/.2):blend(chest,waist,(local-lower-.2)/.2)
      }else if(action==='flick-filter'){
        const cock=keyframe(.12,-.25,.32)
        m=local<.16?blend(waist,cock,local/.16):blend(cock,keyframe(.52,-.24,.21),(local-.16)/.24)
      }else if(action==='stow-break')m=blend(waist,keyframe(.18,-.44,.135),local/(pod?.4:.8))
      if(!grips.targets(token(id),{time,partRevision:1,use:hold&&!fire?mouthUse():{kind:'work',pose:m}}).ok)return false
    }
    return true
  }
  // Crowd has already posed this frame. Check the previous target against the
  // measured hand before authorizing its markers, then queue the next target.
  function update(frame:Frame,cancel=false){
    const time=frame.elapsed
    let valid=!cancel&&body.generation===generation&&body===person.body&&!body.controlled&&!body.released
    for(const id of active){
      const sample=grips.read(id)
      if(!sample||sample.time!==time||!sample.available&&!grips.confirm(token(id),'attach').ok)valid=false
    }
    if(valid&&attached&&b.pose(requested).hold){
      const delta=use.lip.clone().applyQuaternion(art.hand.quaternion).add(art.hand.position).sub(mouthPoint())
      valid=delta.length()<=.002&&delta.dot(basis(body).forward)>=-.001
      if(valid&&b.pose(requested).action==='light'){
        const tip=new V(0,-use.lip.y,0).applyQuaternion(art.hand.quaternion).add(art.hand.position)
        valid=tip.distanceTo(art.fire.position.clone().addScaledVector(up,.053))<=.005
      }
    }
    if(!valid){close();return 'interrupted'}
    const air=()=>{
      const mouth=mouthPoint(),local=env.at(mouth)
      return {speed:Math.max(wind.sample(mouth).speed,pod?0:wind.sample(art.fire.position).speed),
        rain:local.exposure==='open'&&local.rateMmH>=5}
    }
    b.advance(requested,f=>{
      if(f.first){
        if(!grips.targets(token(primary!.id),{time,partRevision:1,use:mouthUse()}).ok||
          !grips.confirm(token(primary!.id),'mouth').ok)return false
      }
      return true
    },effect,false,air,art.tick)
    art.update(b,requested)
    if(closed)return b.failed||b.events.some(e=>e.marker==='weather')?'weather':b.events.some(e=>e.marker==='miss')?'interrupted':'complete'
    attached=true
    elapsed+=Math.min(.05,frame.dt)
    requested=elapsed
    if(!targets(time,requested)){close();return 'blocked'}
  }
  function trail(dt:number){
    if(!art.visible())return false
    const end=requested+dt
    while(requested<end){requested=Math.min(end,requested+1/60);art.tick(requested)}
    art.update(b,requested)
    return !!art.visible()
  }
  return {update,close,units,trail}
}
