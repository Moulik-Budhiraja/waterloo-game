import {Matrix4,Mesh,MeshStandardMaterial,Vector3} from 'three'
import type {Context,Thing,Frame} from '../feature-modules/index.ts'
import type {Room} from '../../room.ts'
import {local} from '../../geo.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import {readAsset,loadLevel} from '../asset-pipeline/index.ts'
import type {Furniture,Room as Site,Evidence} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import {runtimes,type Crafting} from '../crafting-system/thing.ts'
import type {Event} from '../crafting-system/index.ts'
import type {InteractionArbitration} from '../interaction-arbitration/index.ts'
import {clear} from '../interaction-arbitration/geometry.ts'
import {caption} from '../localized-text-system/controls.ts'
import {ref,literal} from '../localized-text-system/index.ts'
import {wording} from '../localized-text-system/screen.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {fitContact} from '../character-animation/hands.ts'
import {smoothWeight} from '../character-animation/layers.ts'
import type {Grips} from '../held-props-and-grips/index.ts'
import {carry} from './carry.ts'
import {asset,data} from './asset.ts'
import {finish} from '../makerspace-equipment/finish.ts'
import {id,owner,kind,tools,plate,profile,session,fit,motion,drill} from './press.ts'

function prompt(en:string,fr:string){
  const locale=wording(ref('interaction.action.original',{action:literal(en,'en-CA')})).locale
  return caption(ref('interaction.action.original',{action:literal(locale==='fr-CA'?fr:en,locale)}))
}

const practice={issuer:'pse',actor:'player',station:id,expiry:840,revision:1} as const
type State=typeof practice&{power:boolean,locked:boolean,finish:1,day:number,scope:'none'|'practice'|'earned'}
function accepts(value:unknown):value is State{
  const s=value as State
  return !!s&&s.actor===practice.actor&&s.issuer===practice.issuer&&s.station===id&&s.expiry===840&&s.revision===1&&typeof s.power==='boolean'&&typeof s.locked==='boolean'&&s.finish===1&&
    Number.isSafeInteger(s.day)&&['none','practice','earned'].includes(s.scope)
}
function setup(ctx:Context){
  const state:State=accepts(ctx.saved)?{...ctx.saved}:{...practice,power:true,locked:false,finish:1,day:0,scope:'none'}
  const c=ctx.get<Crafting>('crafting-system'),inv=ctx.get<Inventory>('inventory-and-ownership')
  const f=ctx.get<Furniture>('furniture-asset-contract'),audio=ctx.get<AudioService>('audio-system')
  const resolver=ctx.get<InteractionArbitration>('interaction-arbitration'),grips=ctx.get<Grips>('held-props-and-grips')
  const actor='player',qa=runtimes.get(ctx.city),manifest=readAsset(asset),defined=f.define(asset,data)
  if(!defined.ok)throw Error(JSON.stringify(defined.errors))
  const definition=defined.definition
  const equipment=ctx.get<{read:(key:string,who:string)=>unknown}>('makerspace-equipment')
  ctx.onCleanup(c.registerRecipes(owner,1,[plate]))
  ctx.onCleanup(grips.register(owner,1,[profile]))
  const listeners=new Set<(event:unknown)=>void>()
  function emit(event:unknown){for(const fn of listeners)try{fn(event)}catch(error){console.warn(error)}}
  const day=()=>session(ctx.clock.current())
  function grant(scope:State['scope']){
    state.day=day();state.scope=scope;ctx.checkpoint()
  }
  let serial=0,gap=0,denied=false,blocked=false,job:string|undefined,progress=0,failed=false
  let room:Room|undefined,pending:AbortController|undefined,ready:Promise<void>|undefined,current:ReturnType<typeof install>|undefined
  const permitted=(who:string)=>who===actor&&!denied&&!!day()&&state.day===day()&&state.scope!=='none'
  function install(r:Room,model:Awaited<ReturnType<typeof loadLevel>>,signal:AbortSignal){
    const [x,z]=r.world(33.544,-5.965),y=r.y,yaw=r.yaw,[bx,bz]=r.world(33.544,-5.2475)
    // The barrier has a closed 10 mm skin. Keep one micron outside its inclusive ray test.
    const [px,pz]=r.world(33.544,-5.237499),base={x:bx,y,z:bz},point={x:px,y:y+1.05,z:pz}
    const place={city:municipality(x,z),room:'PSE',level:1,anchor:id}
    const site:Site={instance:id,support:{id:'floor',ancestors:[],pose:{center:[0,0,0],rotation:[0,0,0,1]},gap:p=>p[1]-y},
      obstacles:[],required:['control','input','output'],connected:true,route:()=>true}
    const q:[number,number,number,number]=[0,Math.sin(yaw/2),0,Math.cos(yaw/2)]
    if(equipment.read(id,actor))throw Error('Press already bound')
    if(!f.fit(definition,{center:[x,y,z],rotation:q},site).ok)throw Error('Press fit')
    const scene=model.scene,part=(key:string)=>model.parts.get(key)!
    scene.position.set(x,y,z);scene.rotation.y=yaw
    const undo:(()=>void)[]=[]
    function dispose(){
      if(job)c.cancel(job)
      for(const release of undo.splice(0).reverse())release()
    }
    signal.addEventListener('abort',dispose,{once:true})
    const hidden=new Set<string>()
    const binding=f.bind(definition,{provider:owner,key:id,owner:'pse',revision:1,permitted:[actor],place:{...place,support:'floor',xyz:[x,y,z],q}},
      {room:()=>site,dismount(){},perform:(_,who)=>evidence(who).clear,clear:()=>true,
        project:(key,active)=>{if(active)hidden.delete(key);else hidden.add(key);part(key).visible=active}})
    undo.push(binding.release)
    const unit=binding.id
    function evidence(who:string):Evidence{
      const p=ctx.player,[side,front]=local(0,0,-yaw,p.x-bx,p.z-bz)
      const level=who===actor&&ctx.rooms.active===r&&!signal.aborted
      const stance=Math.abs(side)<=.450000001&&front>=.249999999&&front<=1.350000001
      const reach=Math.hypot(side,front)<=1.200000001&&Math.abs(p.y-y)<=.450000001
      const ok=level&&stance&&reach&&clear(ctx.physics,ctx.camera.position,point)&&
        clear(ctx.physics,{x:p.x,y:p.y+1.374,z:p.z},point)&&clear(ctx.physics,{x:p.x,y:p.y+.35,z:p.z},{...point,y:y+.35})
      return {profile:'adult',minute:ctx.clock.current().minute,level,stance,reach,clear:ok}
    }
    let health:ReturnType<Furniture['read']>|undefined
    undo.push(f.subscribe({id:unit},()=>{health=undefined;emit({id,type:'changed'})}))
    const intact=(required:string[])=>{
      const row=health??=f.read(unit,actor)
      return 'condition' in row&&row.condition.every(v=>!required.includes(v.id)||v.cp>0)
    }
    const head=part('head'),lever=part('control'),work=part('plate'),lamp=part('lamp') as Mesh
    const light=(lamp.material as MeshStandardMaterial).clone()
    lamp.material=light;lamp.position.set(0,1.012,.706)
    undo.push(finish(scene))
    let undoHands:(()=>void)|undefined
    const residuals:number[]=[]
    const tip=new Vector3()
    function tool(t:number){
      const track=motion(t)
      head.position.set(-.25*Math.sin(t*4*Math.PI),gap-track.feed,.25*(1-Math.cos(t*4*Math.PI)))
      head.rotation.y=t*4*Math.PI
      lever.position.y=track.lift
      tip.set(0,1.043,.25);head.localToWorld(tip)
      return Math.abs(tip.y-y-1.019)
    }
    undo.push(c.registerStation({id,family:'steel-press',equipment:unit,slots:1,tools,base,point,place,
      input:{unit,slot:'input'},output:{unit,slot:'output'},
      sample(who){
        const access=evidence(who).clear,available=access&&!state.locked&&!!day()&&intact(data.points[0].required)
        // Activity can still report idle on the first moving tick. The
        // current input must win over a coincident final contact.
        const {keys,input,stickX,stickY}=ctx.controls
        const moving=!!job&&(!!input.forward||!!input.right||input.jump||!!stickX||!!stickY||
          keys.has('KeyW')||keys.has('KeyS')||keys.has('KeyA')||keys.has('KeyD')||keys.has('Space'))
        const body=ctx.avatar.body,rig=!!body&&!body.controlled&&!body.released&&!moving
        return {open:available&&rig,collect:access&&intact(['frame','shelves']),power:state.power,
          permitted:permitted(who),tip:rig&&job?tool(c.job(job)?.elapsed??0):Infinity}
      },
      guard(who){
        const row=f.read(unit,who)
        if(!('revision' in row))return row.reason
        const held=f.reserve({id:unit,producer:owner,operation:id+'-'+ ++serial,target:'control',actor:who,expected:row.revision},evidence(who))
        const token=held.token
        if(!token)return held.reason
        return {contact:()=>f.contact(token,{...evidence(who),actor:who,target:'control',confirmed:true}).ok,release:()=>{f.release(token,'end')}}
      }}))
    r.group.attach(scene)
    undo.push(()=>scene.removeFromParent())
    let voice:ReturnType<AudioService['register']>|undefined
    try{voice=audio.register(owner,id,{asset:{instrument:drill},point,gain:.18,r:2,R:32,send:1,priority:0})}catch{}
    undo.push(()=>voice?.dispose())
    let mounted:string|undefined,travel=0,phase=0
    const selected=()=>{
      const item=inv.get(inv.selection(actor))
      return item?.def.kind===kind&&item.grip&&item.holder===actor?item:undefined
    }
    undo.push(c.registerVessel({id:id+'/rack',on:'rack',use:'mount',
      read:()=>({point,open:!!selected()&&!mounted&&!blocked&&!job&&evidence(actor).clear&&intact(['frame','shelves'])}),
      mix:event=>{mounted=event.unit;travel=0;emit({id,type:'mounted',...event})}}))
    function hands(t:number,total:number){
      const body=ctx.avatar.body
      if(!body||body.controlled||body.released)return
      const joints=['Spine','ArmL','ArmR','ForeL','ForeR','HandL','HandR'].map(key=>body.bones[key])
      const rest=joints.map(j=>j.quaternion.clone()),weight=smoothWeight(t/.3)*smoothWeight((total-t)/.1)
      body.bones.Spine.rotation.x+=(-.72-body.bones.Spine.rotation.x)*weight
      ctx.avatar.group.updateMatrixWorld(true)
      residuals.length=0
      for(const side of ['L','R'] as const){
        const goal=lever.localToWorld(new Vector3(side==='L'?-.15:.15,side==='L'?1.02:1.10,.731))
        const contact=fitContact(body,{side,socket:'grip',object:id,level:'1',part:'control',revision:1,
          frame:new Matrix4().makeRotationY(yaw).setPosition(goal),sweep:(a,b)=>clear(ctx.physics,a,b)?undefined:0},weight)
        residuals.push(contact.position??Infinity)
      }
      ctx.avatar.group.updateMatrixWorld(true)
      const applied=joints.map(j=>j.quaternion.clone())
      undoHands=()=>{
        if(body.controlled||body.released)return
        joints.forEach((joint,i)=>{if(joint.quaternion.equals(applied[i]))joint.quaternion.copy(rest[i])})
        ctx.avatar.group.updateMatrixWorld(true)
      }
    }
    const contents=()=>inv.contents(unit)
    const output=()=>contents().find(v=>'parent' in v.place&&v.place.slot==='output')
    let previous=output()?.id
    undo.push(inv.subscribe({},event=>{
      if(previous&&event.ids.includes(previous)&&event.terms.changes.some(change=>change.cause==='collect')){
        emit({id,type:'collection',item:previous,transaction:event.terms.serial})
        previous=undefined
      }
    }))
    function draw(dt=0){
      undoHands?.();undoHands=undefined
      const status=job?c.job(job):undefined,t=status?.elapsed??0,track=motion(t)
      tool(t)
      if(status){hands(t,status.total);phase=Math.max(0,t-.35);voice?.move(tip)}
      const item=selected(),full=output(),loaded=contents().some(v=>'parent' in v.place&&v.place.slot==='input')
      if(mounted!==item?.id||!evidence(actor).clear)mounted=undefined
      travel=mounted?Math.min(.6,travel+dt):0
      const show=!!item&&!full&&!job&&evidence(actor).clear
      part('rack').visible=show
      part('rack').position.y=mounted?-.02*(1-smoothWeight(travel/.6)):0
      work.visible=!!full||!!status||failed||loaded||!!mounted
      work.scale.x=failed?.42:1
      work.position.set(track.offset,1.017,.25)
      if(full)work.position.set(.55,.782,.52)
      if(mounted){
        const w=smoothWeight(travel/.6)
        work.position.set(.22+.33*w,1.02-.198*w,.73-.21*w)
      }
      for(const [i,name] of ['pilot','second'].entries()){
        const plug=part(name)
        plug.visible=work.visible&&!mounted&&!full&&!failed&&(!job||progress<2*i+2)
        plug.position.copy(work.position)
        plug.position.y-=job&&progress===2*i+1?.001:0
      }
      const chips=part('chips')
      chips.visible=!!status&&track.spray>0&&progress>0&&!failed
      chips.position.set(0,1.019,.25);chips.scale.setScalar(track.spray)
      light.color.set(!state.power?0x282b30:job?0x379ad1:permitted(actor)&&!state.locked&&!full?0x64b884:0xeeab36)
      for(const name of hidden)part(name).visible=false
      return {t,progress,residuals:residuals.slice(),tip:tip.toArray(),holes:full||mounted?2:Math.floor(progress/2),mounted,travel}
    }
    const events:Event[]=[]
    undo.push(c.subscribe({station:id},event=>{
      if(qa)events.push(event)
      if(event.type==='started'){job=event.job;progress=0;failed=false;phase=0}
      if(event.type==='peak'&&progress===0){voice?.move(tip);voice?.start({loop:true,programme:()=>phase})}
      if(event.type==='stroke')progress++
      if(event.type==='result'){
        failed=event.result?.outcome==='failed';previous=event.result?.item
        grant(failed?'none':'earned')
      }
      if(event.type==='miss'){voice?.stop();grant('none');progress=0}
      if(event.type==='cancel'||event.type==='finish'){voice?.stop();job=undefined;progress=0}
      emit({...event,id,type:event.type==='started'?'busy':event.type})
    }))
    undo.push(()=>undoHands?.())
    draw();emit({type:'ready',id})
    return {unit,base,point,voice,draw,scene,events,evidence,selected,output,get mounted(){return mounted}}
  }
  function reset(){
    pending?.abort();pending=undefined;room=undefined;current=undefined;failed=false
  }
  function mount(r:Room){
    if(r.l.b.ref!=='PSE'||r.level!==1||r===room)return
    reset();room=r
    const ticket=pending=new AbortController()
    const unload=()=>{if(ticket===pending)reset()}
    r.cleanup.push(unload)
    ticket.signal.addEventListener('abort',()=>{
      const i=r.cleanup.indexOf(unload)
      if(i>=0)r.cleanup.splice(i,1)
      emit({id,type:'removed'})
    })
    ready=(async()=>{
      await r.ready
      const model=await loadLevel(manifest,'pse',0,ticket.signal)
      if(ticket.signal.aborted){model.release();return}
      try{current=install(r,model,ticket.signal)}
      catch(error){ticket.abort();model.release();throw error}
      ticket.signal.addEventListener('abort',model.release,{once:true})
    })().catch(error=>{if(room===r)console.error('PSE press',error)})
    return unload
  }
  ctx.rooms.rendered.add(mount)
  ctx.onCleanup(()=>{ctx.rooms.rendered.delete(mount);reset()})
  ctx.onCleanup(resolver.register({id:owner,
    query(v){
      const station=current
      if(!station||v.actor!==actor||job||!station.evidence(actor).clear)return []
      const item=station.selected()
      if(item&&v.item!=='fists'&&v.item!==item.id)return []
      if(item)return [{id:item.id,generation:1,verb:'mount',revision:item.revision,slot:'primary',intent:'use',kind:'use',
        item:v.item,self:item.id,priority:160,context:{owner:'crafting',target:item.id},
        ...(station.mounted?prompt('Rack fitted','Support fixé'):
          prompt('Fit rack · ordinary · 2 × 6 mm, 80 mm apart','Monter sur le support · 2 × 6 mm, entraxe de 80 mm'))}]
      if(station.output()||c.offer(actor,id)?.plan)return []
      const action=state.locked?prompt('Press out of service','Perceuse hors service'):!day()?prompt('Supervised shop · Tue & Thu 11–14','Atelier supervisé · mardi et jeudi de 11 h à 14 h'):
        !permitted(actor)?prompt('Rack needs a bracket · join supervised practice','Il manque une fixation · participer à l’atelier'):
        !state.power?prompt('Press power off','Perceuse hors tension'):
        prompt('Bring flat bar (900 g) or spring steel (700 g)','Apporter un plat (900 g) ou de l’acier à ressort (700 g)')
      return [{id,generation:1,verb:'check-in',revision:action.label,slot:'interact',intent:'use',kind:'use',
        context:{owner:'crafting',target:id},priority:159,...action,
        space:{base:station.base,aim:station.point,reach:1.2,allowance:.45,radius:.12}}]
    },
    begin(h,o){
      if(!current?.evidence(h.view.actor).clear)return false
      if(o.id===id){
        if(state.locked||!day()||denied||permitted(actor))return false
        grant('practice');return true
      }
      if(current.selected()?.id!==o.id||current.mounted)return false
      inv.dispatch(actor,()=>{})
      return true
    }
  }))
  const catalogue=freeze([{id,family:'steel-press',tools}])
  const service={fit,mount,catalogue:(site:string)=>site==='PSE'?catalogue:[],
    power(on:boolean){if(state.power!==on){state.power=on;ctx.checkpoint();emit({id,type:'changed'})}},
    lock(locked:boolean){if(state.locked!==locked){state.locked=locked;ctx.checkpoint();emit({id,type:'changed'})}},
    part(key:string){
      const p=c.product(key)
      if(p?.definition===kind)return freeze({...p,kind,bores:[20,100],diameter:6,socket:'rack'})
    },
    read(key:string,who:string){
      if(key!==id||!current)return
      const allowed=permitted(who),output=current.output()
      const status=state.locked?'disconnected':!day()?'closed':!allowed?'denied':job?c.job(job)?.status:
        output?'waiting':!state.power?'off':'ready'
      return freeze({id,tools,job,status,point:{...current.point},revision:1,permitted:allowed,output:allowed?output?.id:undefined})
    },
    subscribe(fn:(event:unknown)=>void){listeners.add(fn);return ()=>listeners.delete(fn)}}
  if(qa&&typeof window!=='undefined'&&['127.0.0.1','localhost'].includes(location.hostname)){
    const test={ctx,qa,c,inv,audio,service,id,reset,place:mount,async ready(){await ready;return !!current},get station(){return current},
      credentials(allow:boolean){denied=!allow;grant(allow?'practice':'none')},
      loadBill(route:string){return c.supply(actor,'press-'+ ++serial,route==='a'?'flat-bar':'spring-steel',actor,{parent:current!.unit,slot:'input'},'fixture')},
      choose(route:string){return c.select(actor,id,JSON.stringify([kind,route]))},
      fault(name:string,n:number){if(name==='gap')gap=n;if(name==='power')state.power=!!n;if(name==='shelf')blocked=!!n},
      trace:()=>current?.events,pose:()=>current?.draw(),paired:(visible:boolean)=>{current!.scene.visible=visible},
      save:()=>ctx.checkpoint(),reload:()=>location.reload(),dispose:reset,
      edge:(primary:boolean,down:boolean)=>ctx.controls.arbitration?.edge(primary?'primary':'interact',down,'touch','touch'),
      step(n:number){for(let i=0;i<n;i++)qa.advance(.01);return current?.draw(n*.01)}}
    Object.assign(window,{metalQA:test})
    ctx.onCleanup(()=>Reflect.deleteProperty(window,'metalQA'))
  }
  const held=carry(ctx,inv,grips,()=>current?.mounted)
  function update({dt,elapsed}:Frame){
    held(elapsed)
    if(ctx.rooms.active&&!room)mount(ctx.rooms.active)
    if(current&&room===ctx.rooms.active)current.draw(dt)
  }
  return {service,update,save:()=>({...state})}
}
export default {id:'metalworking-station',version:1,scope:'world',accepts,requires:['crafting-system','makerspace-equipment','held-props-and-grips',
  'inventory-and-ownership','furniture-asset-contract','audio-system','interaction-arbitration'],setup} satisfies Thing
