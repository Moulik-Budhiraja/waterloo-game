import {publish,current} from './collision.ts'
import type {Perception} from '../perception/index.ts'
import {Providers,type RecordSource,type Force,type Command,type Breakage} from './providers.ts'
import {Stager} from './stage.ts'
import {District,validLocal,type Decide} from './district.ts'
import type {Mount} from './mounts.ts'
import {validFacts,type Fact} from './encounters.ts'
import type {Access} from './lane.ts'
import {Residents,type Traveller} from './residents.ts'
import {Admissions} from './admission.ts'
import {Desk,type loadStrap} from './desk.ts'
import {pacLamps} from '../../life-desk.ts'
import {local,type Pt} from '../../geo.ts'
import {impact} from './impact.ts'
import {action} from '../localized-text-system/controls.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {Vector3 as V} from 'three'
import {domtarPairs} from '../../eng-earth-door.ts'
import type {Room} from '../../room.ts'
import {Bounds} from '../../physics.ts'
import type {Context} from '../feature-modules/index.ts'
import type {PlayerActivity} from '../player-activity-state/index.ts'
import {LocalIndex,type InteractionArbitration,type Provider,type Offer,type Handle,type View} from '../interaction-arbitration/index.ts'
import type {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {dt} from '../physics-and-ragdoll/body.ts'
import type {Layer} from '../character-animation/layers.ts'
import {Telescope,slideKey} from './telescope.ts'
import type {Panel} from '../../buildings.ts'
import {Acoustics} from './acoustics.ts'
import {Linkage,Plate} from './pair.ts'
import {assist,brace,choose,clearing,platePoint,follow,occupied,reachLayer,retract,type Choice} from './hand.ts'
import {owner,Leaf,bindPhysics,site,sweep,drive,limit,width,key,rate,seating,type Volume} from './hinge.ts'

type Attempt={handle:Handle,token:string,choice:Choice,leaf:Leaf,layer:Layer,start:number,marker:number,
  tap:boolean,committed:boolean,recovery?:number}
type Data=Record<string,unknown>
type Notice=Data&{event:string,time:number,key:string,revision:number,generation:number}
type Saved={key:string,q:number,delay:number,returning:boolean,locked:boolean,revision:number}
function validDoors(data:unknown):data is Saved[]{
  return Array.isArray(data)&&data.length<=2&&new Set(data.map(s=>s?.key)).size===data.length&&
    data.every(s=>s&&[key(1),key(-1)].includes(s.key)&&Number.isFinite(s.q)&&s.q>=0&&s.q<=1&&
      Number.isFinite(s.delay)&&s.delay>=0&&s.delay<=5&&typeof s.returning==='boolean'&&
      typeof s.locked==='boolean'&&Number.isSafeInteger(s.revision)&&s.revision>0)
}
type Save=Saved[]|{doors:Saved[],facts:Fact[],local?:ReturnType<District['save']>}
export function accepts(data:unknown):data is Save{
  return validDoors(data)||!!data&&typeof data==='object'&&'doors' in data&&validDoors(data.doors)&&
    'facts' in data&&validFacts(data.facts)&&(!('local' in data)||validLocal(data.local))
}
export class DoorWorld {
  providers=new Providers(this)
  district:District
  residents=new Residents(this)
  ctx:Context
  activity:PlayerActivity
  resolver:InteractionArbitration
  solver:PhysicsService
  room?:Room
  plate?:Plate
  linkage?:Linkage
  slide?:Telescope
  desk?:Desk
  strap?:Awaited<ReturnType<typeof loadStrap>>
  admission=new Admissions(this)
  get reaching(){return !!this.attempt||this.admission.active.has('player')}
  private stopSlide?:()=>void
  private acoustics=new Acoustics()
  leaves:Leaf[]=[]
  index=new LocalIndex<Leaf>()
  attempt?:Attempt
  // The short walk back from a tapped pull. It outlasts the grip.
  private retreat?:{leaf:Leaf,choice:Choice,to?:Pt,until:number}
  generation=0
  isolated=false
  initialOpen=false
  poseVisitors?:(dt:number)=>void
  clearVisitors?:()=>void
  yaw=0
  occupants:Volume[]=[]
  private saved=new Map<string,Saved>()
  private observers=new Map<(n:Notice)=>void,string>()
  private seen=new Set<string>()
  private pending:(()=>void)[]=[]
  private delivering=false
  private transfers=new Map<Leaf,NonNullable<ReturnType<typeof impact>>>()
  private stopStep?:()=>void
  private binding?:ReturnType<DoorWorld['bind']>
  private origin=0
  private now=0
  private approach=0
  private incident=0
  private sounds=0
  private availableAt=0
  private dirty=false
  private stopped=false
  private oldCast?:Context['physics']['viewCast']
  private cast?:Context['physics']['viewCast']
  constructor(ctx:Context){
    this.ctx=ctx
    this.solver=ctx.get<PhysicsService>('physics-and-ragdoll')
    this.activity=ctx.get<PlayerActivity>('player-activity-state')
    this.resolver=ctx.get<InteractionArbitration>('interaction-arbitration')
    this.district=new District(this)
    this.arts=ctx.plan?.layouts.find(l=>l.b.ref==='AL')
    const arch=ctx.sound.architecture
    if(arch){
      arch.telescope=this.adoptSlide
      ctx.onCleanup(()=>{if(arch.telescope===this.adoptSlide)arch.telescope=undefined})
    }
    if(accepts(ctx.saved)){
      for(const s of Array.isArray(ctx.saved)?ctx.saved:ctx.saved.doors)this.saved.set(s.key,s)
      if(!Array.isArray(ctx.saved)){
        this.residents.history.restore(ctx.saved.facts)
        if(ctx.saved.local)this.district.restore(ctx.saved.local)
      }
    }
    ctx.onCleanup(this.activity.register(owner,{interact:1}))
    ctx.onCleanup(this.resolver.register(this.provider))
    ctx.onCleanup(this.activity.subscribe(({current})=>{
      this.admission.revoked(current.action?.token)
      const a=this.attempt
      if(a&&current.action?.token!==a.token)this.cancel('revoked')
    }))
    ctx.onCleanup(this.solver.on('impact',e=>{
      const l=this.leaves.find(l=>l.handle===e.a||l.handle===e.b)??this.district.find(e.a.id)??(e.b&&this.district.find(e.b.id))
      if(!l)return
      const transfer=this.transfers.get(l)
      if(transfer&&e.reaction)transfer.impulse=e.reaction[l.handle===e.a?1:0]
      this.emit('impact',l,{incident:transfer?.incident,episode:e.episode,impulse:e.impulse,point:e.point})
    }))
  }
  breakage(read:Breakage){return this.providers.connect(read)}
  access(read:Decide){return this.district.access(read)}
  authorize(read:Access){return this.admission.authorize(read)}
  route(actor:Traveller){return this.residents.enlist(actor)}
  subscribe(filter:string,listener:(e:Notice)=>void){
    this.observers.set(listener,filter)
    return ()=>this.observers.delete(listener)
  }
  emit(event:string,l:Pick<Leaf,'key'|'q'|'revision'>,details:Data={}){
    if(!this.desk&&!this.isolated&&['commit','released','blocked','seated','drive','rest'].includes(event))this.dirty=true
    if(!this.observers.size)return
    const n=Object.freeze({event,time:this.ctx.player.elapsed-this.origin,key:l.key,
      generation:l instanceof Leaf&&l.ordinary?l.generation:this.generation,revision:l.revision,q:l.q,...details})
    this.delivering=true
    try{for(const [fn,key] of this.observers)if(!key||key===l.key)try{fn(n)}catch{/* independent observers */}}
    finally{this.delivering=false}
  }
  cue(l:Leaf,sound:string){
    this.emit('sound',l,{sound})
    if(!this.isolated){
      const point=sound==='press'||sound==='dry'?platePoint(l):l.grip(1)
      const {x,y,z}=point
      this.ctx.get<Perception>('perception')?.emit({owner,serial:++this.sounds,world:'waterloo',revision:0,
        time:this.ctx.player.elapsed,level:l.level,routine:true,action:sound,actor:l.operator==='player'?'player':undefined,
        points:[{x,y,z,role:'leaf',detail:'action'}],sound:{x,y,z,kind:sound==='slam'?'impact':'latch',subtype:sound}})
    }
    const frequency=sound==='press'?1480:sound==='dry'?310:sound==='click'?740:sound==='slam'?85:sound==='rattle'?215:510
    this.ctx.sound.engine?.tone(frequency,.35,.12,0,sound==='rattle'?1.7:sound==='press'?1:.38,
      sound==='press'||sound==='dry'?platePoint(l):l.grip(1),'effects',undefined,{category:'door'})
  }
  private snapshot(l:Leaf):Saved{
    return {key:l.key,q:l.q,revision:l.revision,locked:l.locked,returning:l.motion==='return',
      delay:l.motion==='waiting'?l.delay:5}
  }
  save(){
    if(!this.isolated)for(const l of this.leaves)this.saved.set(l.key,this.snapshot(l))
    const doors=[...this.saved.values()],facts=Array.from(this.residents.history.facts.values(),f=>({...f}))
    const local=this.district.save()
    return local.length?{doors,facts,local}:facts.length?{doors,facts}:doors
  }
  read(key:string){
    const pad=this.desk?.pads.find(p=>p.key===key)
    if(pad)return {...pad.read(),generation:this.generation,owner,policy:'credentialled',side:1}
    if(key===slideKey)return this.slide?.read()
    const l=this.leaves.find(l=>l.key===key)
    if(!l)return this.district.read(key)??this.providers.read(key)
    const a=this.attempt?.leaf===l?this.attempt:undefined
    return {...this.snapshot(l),generation:this.generation,matrix:l.matrix().toArray(),angle:l.sign*l.q*limit,
      motion:l.motion,owner:l.handle?.owner,parts:'intact',power:this.linkage?.power??true,policy:l.locked?'locked':'public',
      held:l.motion==='held'?l.operator:null,side:a?.choice.side??null,clearance:l.gap,geometry:l.geometry()}
  }
  aperture(key:string,v:Volume){
    const external=this.providers.aperture(key,v)
    if(external!==undefined)return external
    return !!this.read(key)&&this.leaves.every(l=>l.distance(v)>0)&&
      !this.ctx.physics.blocked(v.x,v.y,v.z,v.r,v.h)
  }
  audit(city:string){
    if(city!=='Waterloo')return this.providers.audit(city)
    const primary=this.desk?this.desk.pads.map(p=>p.read()):this.slide?[this.slide.read()]:this.leaves.map(l=>this.read(l.key))
    return [...primary,...this.district.list(),...this.providers.audit(city)]
  }
  request(key:string,revision:number,actor:string,serial:number,intent:'open'|'close'|'release'|'motor'|'fast-close'|Force|Command){
    if(this.stopped)return {status:'refused',reason:'stopped',revision}
    if(this.delivering){
      this.pending.push(()=>this.request(key,revision,actor,serial,intent))
      return {status:'queued',revision}
    }
    if(typeof intent==='object')return this.providers.command(key,revision,actor,serial,intent)
    const l=this.leaves.find(l=>l.key===key)??this.district.find(key),id=JSON.stringify([key,actor,serial,intent])
    if(!['open','close','release','motor','fast-close'].includes(intent)||!l||l.revision!==revision||this.seen.has(id)||!actor||!Number.isSafeInteger(serial))
      return {status:'refused',reason:'missing, stale or duplicate',revision:l?.revision}
    if(!l.enabled||this.district.group(l)?.mode==='fixed'||(this.district.decide(l,l.face||1,actor)?.locked??l.locked)&&!l.q||this.attempt?.leaf===l||this.residents.grip?.leaf===l||this.transfers.has(l))
      return {status:'refused',reason:'unavailable',revision}
    if(intent==='motor'&&(l.ordinary||this.transfers.size||this.attempt||this.residents.grip||!this.linkage?.activate()))
      return {status:'refused',reason:'unavailable',revision}
    if(intent!=='motor'&&!l.ordinary)this.linkage?.disengage()
    this.seen.add(id)
    if(this.seen.size>512)this.seen.delete(this.seen.values().next().value!)
    l.revision++
    if(intent==='release')l.release()
    else if(intent==='motor')this.emit('motor',l,{actor,serial})
    else if(l.q===(intent==='open'?1:0))l.rest()
    else{l.operator=actor;l.motion='stroke';l.speed=rate(intent==='open'?1:-1,intent==='fast-close')}
    this.emit('drive',l,{actor,serial,intent})
    return {status:'accepted',revision:l.revision}
  }
  bind(source:string,revision:number,records:Leaf[]|RecordSource[]){
    if(!this.stopped&&records.length&&records.every(r=>'exterior' in r))return this.providers.bind(source,revision,records)
    if(!records.every(r=>r instanceof Leaf))throw Error('Mixed owners')
    if(this.stopped||!source||!Number.isSafeInteger(revision)||this.leaves.length||!records.length)throw Error('Invalid door binding')
    const installed:Leaf[]=[]
    let released=false
    const release=()=>{
      if(released)return
      released=true
      this.stopStep?.();this.stopStep=undefined
      for(const leaf of installed)this.drop(leaf)
      this.save()
      this.acoustics.clear()
      for(const leaf of installed.reverse()){
        this.index.remove(leaf);leaf.dispose();this.emit('removed',leaf)
      }
      const {physics}=this.ctx
      if(physics.viewCast===this.cast)physics.viewCast=this.oldCast
      publish(physics,'local')
      this.leaves=[]
      if(!this.district.count){this.seen.clear();this.pending.length=0}
    }
    try{
      for(const leaf of records){
        const s=this.isolated?undefined:this.saved.get(leaf.key)
        if(s){
          leaf.q=s.q;leaf.locked=s.locked;leaf.rest();leaf.delay=s.delay;leaf.revision=s.revision
          if(s.returning)leaf.motion='return'
        }
        if(this.isolated&&this.initialOpen){leaf.q=1;leaf.rest()}
        bindPhysics(this.solver,leaf)
        installed.push(leaf)
        this.index.put(leaf,leaf.at,3)
      }
      this.leaves=records;this.generation++
      this.stopStep=this.solver.beforeStep((_,tick)=>this.step(tick),'tick')
      this.publish()
      for(const leaf of records)this.emit('ready',leaf)
    }catch(e){release();throw e}
    return {ready:Promise.resolve(),release}
  }
  private publish(){
    const grid=new Bounds()
    for(const l of this.leaves)l.bounds(grid)
    publish(this.ctx.physics,'local',grid)
    const [a,b]=this.leaves
    if(this.room&&a&&b)domtarPairs.get(this.room)?.pose(a.q*limit,b.q*limit)
  }
  private parked?:{q:number,revision:number,delay:number,motion:Telescope['motion']}
  readonly stages=new Stager<Panel>()
  private arts?:Context['plan']['layouts'][number]
  private adoptSlide=(d:Panel)=>{
    if(this.stopped||!this.arts||!d.parts||d.parts.length!==4)return false
    const p=this.ctx.player
    if(this.slide?.panel===d)return true
    if(Math.hypot(p.x-d.center[0],p.z-d.center[1])>12||Math.abs(p.y-d.y)>3)return false
    const model=this.ctx.sound.architecture?.live.get(this.arts)
    if(!model||!model.panels.includes(d))return false
    this.releaseSlide()
    const parked=this.parked
    if(parked)d.open=parked.q
    const entry='entry/'+this.arts.b.id+'/'+model.panels.indexOf(d)
    try{
      const slide=this.slide=new Telescope(this.ctx,this.solver,d,entry,(event,data)=>{
        this.emit(event,{key:slideKey,q:d.open,revision:this.slide?.revision??1},data)
      })
      if(parked){
        slide.revision=parked.revision+1
        slide.delay=parked.delay
        // Resume a pending safety opening only after presence is evaluated.
        slide.motion=parked.motion==='opening'&&!this.isolated?'stopped':parked.motion
        this.parked=undefined
      }
      this.generation++
      slide.resetApproach(this.volumes())
      this.castAt(slide.at,4)
      this.stopSlide=this.solver.beforeStep((_,tick)=>{
        if(this.slide===slide)slide.step(tick,this.volumes())
      },'tick')
      this.emit('ready',{key:slideKey,q:d.open,revision:slide.revision})
      return true
    }catch(error){console.error('AL binding',error);return false}
  }
  private castAt(at:{x:number,z:number},radius:number){
    const {physics}=this.ctx
    if(this.cast&&physics.viewCast===this.cast)return
    const previous=this.oldCast=physics.viewCast
    physics.viewCast=this.cast=(x,y,z,u,v,w)=>{
      const t=previous?.(x,y,z,u,v,w)??1
      if(!this.district.count&&(Math.min(x,u)>at.x+radius||Math.max(x,u)<at.x-radius||
        Math.min(z,w)>at.z+radius||Math.max(z,w)<at.z-radius))return t
      const hit=this.solver.ray([x,y,z],[u,v,w],{owner,accepts:['solid'],actors:false,
        test:(_,part)=>part==='frame'||part.startsWith('frame/')||part==='pane'||part==='panel'})[0]
      return Math.min(t,hit?.fraction??1)
    }
  }
  private releaseSlide(){
    if(this.slide){
      const {panel,revision,delay,motion}=this.slide
      this.parked={q:panel.open,revision,delay,motion}
      this.acoustics.clear()
    }
    if(this.slide&&this.ctx.physics.viewCast===this.cast)this.ctx.physics.viewCast=this.oldCast
    this.stopSlide?.();this.stopSlide=undefined
    this.slide?.dispose();this.slide=undefined
  }
  // Retain the last solid projection until all four guides are available.
  suspendSlide(){
    const grid=current(this.ctx.physics)
    this.stages.clear()
    this.releaseSlide()
    publish(this.ctx.physics,'local',grid)
  }
  stageSlide(load:(signal:AbortSignal)=>Promise<{value:Panel,release:()=>void}>){
    return this.stages.replace(load,panel=>{
      if(!panel.telescoping||panel.parts?.length!==4||!panel.parts.every(p=>p.parent&&p.children.length>=2))
        throw Error('Incomplete telescope')
      if(!this.adoptSlide(panel))throw Error('Missing host')
    })
  }
  detach(){
    this.stages.clear()
    this.releaseSlide()
    this.admission.dispose()
    this.residents.leave()
    this.clearVisitors?.()
    this.desk?.dispose();this.desk=undefined
    if(this.room){
      const pair=domtarPairs.get(this.room)
      this.linkage?.disengage()
      this.linkage=undefined;this.plate=undefined
      pair?.adopt(false)
    }
    this.availableAt=0
    this.binding?.release();this.binding=undefined;this.room=undefined;this.approach=0
  }
  prepare(seconds:number,yaw:number){
    const {rooms,player:p}=this.ctx,r=rooms.active
    this.yaw=yaw
    this.district.prepare()
    if(this.slide){
      const d=this.slide.panel,model=this.arts&&this.ctx.sound.architecture?.live.get(this.arts)
      if(!model?.panels.includes(d)||Math.hypot(p.x-d.center[0],p.z-d.center[1])>12||Math.abs(p.y-d.y)>3)
        this.releaseSlide()
      else{
        // Interiors replaces its mesh cast on either side of the cut.
        this.castAt(this.slide.at,4)
        if(!seconds)this.slide.resetApproach(this.volumes())
      }
    }
    if(r!==this.room){
      if(this.room)this.detach()
      if(r&&this.strap&&pacLamps.has(r)&&r.body&&!this.stopped){
        this.room=r;this.generation++
        try{
          this.desk=new Desk(this.ctx,r,this.strap,this.admission.access,(event,pad,data)=>this.emit(event,pad,data),()=>this.volumes())
        }catch(error){console.error('PAC binding',error)}
        return
      }
      const pair=r&&domtarPairs.get(r)
      if(pair&&r&&!this.stopped&&this.ctx.avatar.body){
        const at=site(r)
        this.room=r
        try{this.binding=this.bind('EIT',1,[new Leaf(at,1),new Leaf(at,-1)])}
        catch(error){this.room=undefined;console.error('EIT binding',error);return}
        pair.adopt(true)
        this.plate=new Plate(pair.face)
        this.linkage=new Linkage(this.leaves,this.ctx.sound,(event,data)=>{
          this.emit(event,this.leaves[0],data)
          if(event==='seated')this.cue(this.leaves[0],'click')
        })
        this.castAt(at,2)
      }
    }
    if(this.district.count)this.castAt(p,8)
    else if(!this.slide&&!this.leaves.length&&this.cast&&this.ctx.physics.viewCast===this.cast)this.ctx.physics.viewCast=this.oldCast
    const a=this.attempt,back=this.retreat
    this.plate?.spring(p.elapsed)
    this.residents.prepare()
    this.poseVisitors?.(seconds)
    if(back){
      const left=back.until-(p.elapsed-seconds),{input}=this.ctx.controls
      // Once the walker takes over, the old retreat target is no longer valid.
      if(left<1e-9||input.forward||input.right||!p.grounded||this.ctx.avatar.body?.controlled)this.retreat=undefined
      else assist(this.ctx,back.leaf,back.choice,Math.min(seconds,left),true,back.to)
    }
    if(!a||a.recovery!==undefined)return
    if(a.choice.part==='plate'){
      if(a.layer.ended)this.plate?.release(p.elapsed)
      else this.plate?.press(p.elapsed-a.start)
    }
    if(!this.valid(a)||a.layer.ended&&!a.layer.results.length){this.cancel('ownership');return}
    if(!a.committed)assist(this.ctx,a.leaf,a.choice,Math.min(seconds,Math.max(0,.30-(p.elapsed-seconds-a.start))),false)
    else if(a.tap&&a.choice.pull&&!a.leaf.ordinary)assist(this.ctx,a.leaf,a.choice,Math.min(seconds,Math.max(0,.78-(p.elapsed-seconds-a.start))),true)
  }
  private offer(l:Leaf,c:Choice,aim:V):Offer{
    const plate=c.part==='plate'
    const words=action(plate?'interaction.prompt.press':c.pull?
      c.closing?'interaction.prompt.pull-closed':'interaction.prompt.pull':
      c.closing?'interaction.prompt.push-closed':'interaction.prompt.push')
    const generation=l.ordinary?l.generation:this.generation
    const terms=this.district.decide(l,c.side,'player')?.revision??l.terms
    return {id:l.key+'/'+c.part,slot:'interact',verb:words.label,...words,kind:plate?'plate':'grip',generation,
      context:{owner,target:l.key,hands:1,movement:'free'},intent:'interact',priority:160,
      revision:l.ordinary?terms:this.generation,layer:this.ctx.rooms.active?.l.b.name??'exterior',directOnly:false,
      space:{aim,base:{x:aim.x,y:l.at.y,z:aim.z},allowance:.30,reach:1.2,radius:plate?.076:.055},
      policy:plate?undefined:{duration:.30,on:'crossing',tap:true},metadata:{...c,actor:'player',normal:l.normal(plate?0:l.q).multiplyScalar(c.side).toArray(),
        availability:terms,key:l.key}}
  }
  private query(v:View){
    const result:Offer[]=[]
    if(this.ctx.player.elapsed<this.availableAt)return result
    if(this.desk)result.push(...this.admission.offers(v))
    if(this.residents.grip)return result
    const a=this.attempt
    if(a){
      if(!a.committed&&a.recovery===undefined){
        const aim=a.choice.part==='plate'?platePoint(a.leaf):a.leaf.grip(a.choice.side,a.leaf.q,a.choice.offset);aim.y=a.leaf.at.y+a.choice.height
        result.push(this.offer(a.leaf,a.choice,aim))
      }
      return result
    }
    if(this.plate?.face.getObjectByName('ControlFace')){
      const fit=choose(this.ctx,this.leaves[0],v,true)
      if(fit)result.push(this.offer(this.leaves[0],fit.choice,fit.aim))
    }
    for(const l of this.index.near(v.feet)){
      const fit=choose(this.ctx,l,v)
      if(fit)result.push(this.offer(l,fit.choice,fit.aim))
    }
    return result
  }
  private provider:Provider={
    id:owner,query:v=>this.query(v),
    begin:(handle,offer)=>{
      if(offer.kind==='reader')return this.admission.begin(handle,offer)
      const leaf=this.leaves.find(l=>l.key===handle.metadata?.key)??this.district.find(String(handle.metadata?.key))
      if(!leaf||this.attempt||handle.winner.generation!==(leaf.ordinary?leaf.generation:this.generation)||!this.activity.can('interact',offer.context).allowed)return false
      const token=this.activity.begin('interact',offer.context)
      if(!token)return false
      const choice=handle.metadata as Choice,layer=reachLayer(this.ctx,leaf,choice,token,()=>this.plate?.depth??0)
      if(!layer){this.activity.cancel(token,'arm unavailable');return false}
      this.attempt={leaf,token,handle,choice,layer,start:this.ctx.player.elapsed,marker:this.solver.time+.30,tap:false,committed:false}
      this.emit('begin',leaf,{serial:handle.serial,device:handle.device,choice})
      return 'pending'
    },
    hold:(h,elapsed,crossed)=>{
      if(this.attempt?.handle===h&&crossed&&elapsed>=.3-1e-9)this.contact(this.attempt)
    },
    release:(h,elapsed,tap)=>{
      const a=this.attempt
      if(a?.handle!==h||a.recovery!==undefined)return
      if(tap&&elapsed<.3-1e-9){a.tap=true;return}
      if(!a.committed)this.contact(a)
      if(a.committed)this.endStroke(a)
    },
    cancel:(h,reason)=>{
      const tap=this.admission.active.get('player')
      if(tap?.handle===h)this.admission.cancel(tap,reason)
      if(this.attempt?.handle===h)this.cancel(reason)
    }
  }
  private valid(a:Attempt){
    const {player,avatar,rooms}=this.ctx
    return !a.handle.signal.aborted&&player.grounded&&avatar.body===a.layer.body&&!a.layer.body.controlled&&
      !a.layer.body.released&&(a.leaf.ordinary?this.district.find(a.leaf.key)===a.leaf:rooms.active===this.room)&&a.leaf.enabled&&!occupied(this.ctx,a.choice.arm)&&
      this.activity.can('interact',{owner,token:a.token,target:a.leaf.key,hands:1}).allowed
  }
  private contact(a:Attempt){
    if(a.committed||a.recovery!==undefined||this.attempt!==a)return
    if(!this.valid(a)){this.cancel('permission');return}
    const {leaf:l,layer,handle:h,token,choice}=a,fit=layer.results[0]
    const evidence={serial:h.serial,status:fit?.status,position:fit?.position,angle:fit?.angle,weight:layer.weight,
      socket:fit?.socket,actual:fit?.actual?.toArray(),target:fit?.target.toArray()}
    if(layer.ended||!layer.confirmed||fit?.status!=='fit'){
      this.emit('miss',l,evidence);h.report('miss','fit');this.recover(a);return
    }
    if(choice.part==='plate'&&(!this.plate?.face.getObjectByName('ControlFace')||this.plate.depth<.002-1e-9)){
      this.emit('miss',l,evidence);h.report('miss','plate');this.recover(a);return
    }
    if(!h.report('contact'))return
    this.emit('contact',l,evidence)
    if(choice.part==='plate'){
      const reason=this.linkage?.refusal
      if(reason||!this.linkage||this.transfers.size){
        this.cue(l,'dry')
        this.ctx.city.notify(fixed(reason==='offline'?'interaction.prompt.offline':'interaction.prompt.locked'))
        this.ctx.city.until=this.ctx.player.elapsed+1.5
        h.report('refusal',reason);this.emit('refusal',l,{reason,serial:h.serial})
        this.recover(a,true);return
      }
      if(!this.activity.commit(token,{effect:()=>this.linkage!.activate()})){this.cancel('commit');return}
      a.committed=true
      this.cue(l,'press')
      h.report('commit');this.emit('commit',l,{part:choice.part,serial:h.serial})
      this.recover(a);return
    }
    const decision=this.district.decide(l,choice.side,'player')
    if((decision?.locked??l.locked)&&l.q===0){
      const reason=decision?.reason??'locked'
      this.cue(l,'rattle');this.ctx.city.notify(fixed(reason==='locked'?'interaction.prompt.locked':'interaction.prompt.denied'))
      this.ctx.city.until=this.ctx.player.elapsed+1.5
      h.report('refusal',reason);this.emit('refusal',l,{reason,serial:h.serial})
      this.recover(a,true);return
    }
    if(!this.activity.commit(token,{effect:()=>{
      if(!l.ordinary)this.linkage?.disengage()
      l.operator='player';l.motion=a.tap?'stroke':'held';l.speed=a.tap?rate(choice.closing?-1:1):0
      l.revision++;a.committed=true;return true
    }})){this.cancel('commit');return}
    if(a.tap&&choice.pull&&l.ordinary)this.retreat={leaf:l,choice,to:clearing(l,choice,this.ctx.player),until:a.start+.78}
    this.cue(l,'release')
    h.report('commit');this.emit('commit',l,{serial:h.serial,tap:a.tap})
    if(!a.tap)this.emit('held',l,{serial:h.serial})
  }
  private recover(a:Attempt,refused=false){
    if(a.recovery!==undefined)return
    if(a.choice.part==='plate')this.plate?.release(this.ctx.player.elapsed)
    a.recovery=this.ctx.player.elapsed+.18
    retract(a.layer,this.ctx.player.elapsed)
    if(refused){
      this.availableAt=a.recovery
      this.attempt=undefined;this.activity.cancel(a.token,'locked')
    }else this.activity.recover(a.token)
  }
  private endStroke(a:Attempt){
    if(a.recovery!==undefined)return
    const l=a.leaf
    if(l.motion==='held')l.release()
    if(l.motion==='stroke')l.motion='coast'
    this.emit('released',l,{serial:a.handle.serial})
    this.recover(a)
  }
  cancel(reason:string){
    const a=this.attempt
    if(!a)return
    this.attempt=this.retreat=undefined
    if(a.choice.part==='plate')this.plate?.release(this.ctx.player.elapsed)
    else if(a.committed&&a.recovery===undefined){
      a.leaf.release()
      this.emit('released',a.leaf,{serial:a.handle.serial})
    }
    if(a.recovery===undefined){
      this.availableAt=this.ctx.player.elapsed+.18
      retract(a.layer,this.ctx.player.elapsed)
    }
    if(!a.handle.signal.aborted)a.handle.report('cancel',reason)
    this.activity.cancel(a.token,reason)
    this.emit('cancel',a.leaf,{reason,serial:a.handle.serial})
  }
  volumes():Volume[]{
    const {player:p,people}=this.ctx
    const volumes:Volume[]=[{x:p.x,y:p.y,z:p.z,r:.30,h:1.74,id:'player',eligible:p.grounded},...this.occupants,...this.residents.volumes()]
    const at=this.desk?.pads[0].at??this.slide?.at??this.leaves[0]?.at??p
    if(!this.isolated)for(const a of people.selected)if((Math.hypot(a.x-at.x,a.z-at.z)<6||this.district.count&&Math.hypot(a.x-p.x,a.z-p.z)<9)&&!this.residents.registeredActor(String(a.id)))
      volumes.push({x:a.x,y:a.y,z:a.z,r:.30,h:1.74,id:String(a.id)})
    return volumes
  }
  before(tick:number){
    if(this.now===tick*dt)return
    this.now=tick*dt
    for(const op of this.pending.splice(0))op()
    const a=this.attempt
    if(a&&a.tap&&!a.committed&&a.marker<=this.now-dt+1e-9)this.contact(a)
  }
  private step(tick:number){
    this.before(tick)
    if(this.linkage?.active){
      if(this.linkage.step(this.solver,tick,this.volumes()))this.publish()
      return
    }
    let changed=false
    for(const l of this.leaves)changed=this.manual(l,tick)||changed
    if(changed)this.publish()
  }
  manual(l:Leaf,tick:number,bodies=this.volumes()){
    const a=this.attempt
    let changed=false
    if(l.motion==='seated'||this.transfers.has(l))return false
    if(l.motion==='blocked'){
      const obstacle=this.volumes().find(v=>v.id===l.blockedBy)
      if(obstacle?l.distance(obstacle)>.002:!sweep(this.solver,l,l.q,.002)){
        if(++l.clears>=2)l.rest()
      }else l.clears=0
      return false
    }
    if(a?.leaf===l&&a.committed&&a.recovery===undefined&&this.now<=a.marker+1e-9)return false
    const {input}=this.ctx.controls,angle=this.yaw-l.yaw()
    const projection=l.opening*(input.forward*Math.cos(angle)+input.right*Math.sin(angle))/Math.max(1,Math.hypot(input.right,input.forward))
    const next=l.next(dt,l.operator==='player'?projection:0,input.run)
    if(next===l.q){
      if(l.motion==='brake'&&l.brake<1e-9)l.rest()
      if(l.motion==='held')l.speed=0
      if(l.motion==='motor'&&l.q===1||l.motion==='return'&&l.q===0)l.rest()
      return false
    }
    const path=l.clearance(next,bodies)
    const hit=sweep(this.solver,l,path.q)
    // The leaf comes no faster than the student pulling it steps back.
    if(path.hit==='player'&&!hit&&this.retreat?.leaf===l)return drive(this.solver,l,path.q,tick)
    const to=hit?l.q+(path.q-l.q)*hit.fraction:path.q
    const blocked=hit?.body.id??path.hit
    // A limit may split the tick. Use the velocity arriving at the
    // stop, rather than averaging in the stationary remainder.
    const velocity=l.motion==='stroke'||l.motion==='held'||l.motion==='coast'?l.speed:(next-l.q)/dt
    const speed=Math.abs(velocity)*l.travel
    const incident=blocked?++this.incident:0
    const transfer=blocked&&impact(this.solver,l,to,velocity,incident,bodies.find(v=>v.id===blocked))
    if(transfer){
      this.transfers.set(l,transfer);l.q=to;l.revision++;changed=true
    }else changed=drive(this.solver,l,to,tick)||changed
    if(blocked){
      if(velocity<0)this.residents.close(l,speed,blocked)
      l.operator=undefined
      l.motion='blocked';l.speed=0;l.blockedBy=blocked;l.clears=0
      if(hit)l.gap=0
      this.emit('blocked',l,{subject:blocked,incident,speed,gap:l.gap,point:hit?.point})
      if(!transfer&&blocked==='player')this.react(l,incident)
      if(a?.leaf===l&&a.committed)this.endStroke(a)
    }else if(l.q===0||l.q===1){
      if(!l.q)this.residents.close(l,speed)
      if(l.motion==='held')l.speed=0
      else{l.rest();this.emit('rest',l)}
      if(l.q===0){this.cue(l,seating(speed));this.emit('seated',l,{speed})}
      if(a?.leaf===l&&a.tap&&a.committed)this.endStroke(a)
    }else if(l.motion==='brake'&&l.brake<1e-9)l.rest()
    return changed
  }
  drop(l:Leaf){
    if(this.retreat?.leaf===l)this.retreat=undefined
    if(this.attempt?.leaf===l)this.cancel('unload')
    if(this.residents.grip?.leaf===l)this.residents.release()
    this.transfers.get(l)?.dispose();this.transfers.delete(l)
  }
  emitRoute(m:Mount,actor:string){
    this.residents.approaching.set(actor,m)
  }
  react(l:Leaf,incident:number,impulse?:[number,number,number]){
    const body=this.ctx.avatar.body
    if(!body||body.controlled)return
    this.solver.bindRig(body)
    const down=!!impulse&&this.solver.knockDown(body,impulse)
    if(!down)brace(body,this.ctx.player.elapsed,String(incident))
    this.emit('response',l,{incident,down,impulse})
  }
  update(){
    for(const [leaf,t] of this.transfers){
      this.transfers.delete(leaf)
      t.finish()
      if(t.actor?.id==='player')this.react(leaf,t.incident,t.impulse)
      if(leaf.ordinary)this.district.moved(leaf)
      else this.publish()
    }
    this.residents.update()
    if(this.admission.active.size)this.admission.update(this.residents.present)
    this.acoustics.update(this.ctx.sound.service,this.leaves,this.slide,this.arts)
    if(this.dirty&&!this.isolated){
      this.dirty=false
      this.ctx.checkpoint()
    }
    const first=this.leaves[0]
    if(first){
      const {x,z,y}=this.ctx.player
      const [u,v]=local(0,0,-first.at.yaw,x-first.at.x,z-first.at.z)
      if(Math.abs(y-first.at.y)>.30||Math.abs(u)>width||Math.abs(v)>2)this.approach=0
      else if(Math.abs(v)>.30&&this.approach!==Math.sign(v)){
        if(this.approach)this.emit('crossed',this.leaves[u<0?0:1],{actor:'player',side:this.approach})
        this.approach=Math.sign(v)
      }
    }
    const a=this.attempt,t=this.ctx.player.elapsed
    if(!a)return
    if(a.recovery!==undefined){
      if(t+1e-9<a.recovery)return
      if(this.retreat?.leaf===a.leaf)this.retreat=undefined
      this.attempt=undefined
      if(!a.handle.signal.aborted)a.handle.report('finish')
      this.activity.finish(a.token)
      this.emit('recovered',a.leaf,{serial:a.handle.serial})
    }else if(!this.valid(a))this.cancel('lost')
    else if(!a.committed){
      if(t-a.start>=.30-1e-9)this.contact(a)
    }else if(a.layer.ended||!follow(a.layer))this.endStroke(a)
  }
  reset(){
    this.resolver.cancel('reset')
    this.cancel('reset')
    this.district.clear()
    this.isolated=true
    const d=this.slide?.panel
    this.detach();this.occupants=[];this.origin=this.ctx.player.elapsed
    this.parked=undefined
    if(d){d.open=0;this.adoptSlide(d)}
    this.prepare(0,this.yaw)
  }
  dispose(){
    if(this.stopped)return
    this.stopped=true;this.providers.dispose();this.district.dispose();this.detach()
    if(this.cast&&this.ctx.physics.viewCast===this.cast)this.ctx.physics.viewCast=this.oldCast
    this.observers.clear()
    this.strap?.geometry.dispose();this.strap?.material.dispose()
  }
}
