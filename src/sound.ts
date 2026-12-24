import type {SoundAssets,Occurrence} from './things/sound-asset-pipeline/index.ts'
import {copy} from './things/localized-text-system/screen.ts'
import type {Sample} from './things/environment-state/local.ts'
import {roomPoint} from './things/environment-state/geometry.ts'
import {AudioService,type Point,type Handle,type Family,type Bus,type Source,type Role} from './things/audio-system/index.ts'
import {bell} from './trail.ts'
import {Vector3,type Camera} from 'three'
import {larchPaving} from './larch-entrance.ts'
import {oldPostApron} from './old-post-apron.ts'
import {alApron} from './arts-plan.ts'
import {amosApron} from './amos-entrance.ts'
import {roslinSurface} from './roslin-corner.ts'
import {onPommelGutter,pommelSurface} from './pommel-corner.ts'
import {princessSurface} from './albert-princess.ts'
import {onArtsSteps} from './arts-steps.ts'
import {dietzSurface} from './dietz-corner.ts'
import type {Traffic} from './traffic.ts'
import type {Transit} from './transit.ts'
import {along,clamp,distSq,Grid,lerp,random,segments,smooth,type Pt} from './geo.ts'
import type {Campus} from './data.ts'
import type {Walker} from './physics.ts'
import type {Room} from './room.ts'
import type {Ground} from './height.ts'
import {courtGround} from './tatham-court.ts'
import {onPatio} from './languages-patio.ts'
import {lotGround} from './tatham-lot.ts'
import {driveGround} from './tatham-drive.ts'

type Layer='park'|'creek'|'road'|'hall'
type Edge={a:Pt,b:Pt,width:number}
class Field {
  grid=new Grid<Edge>(32)
  range:number
  constructor(range:number){this.range=range}
  add(p:Pt[],width:number,closed=false){
    for(const [a,b] of segments(p,closed)){
      this.grid.addBox({a,b,width},[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])],this.range+width)
    }
  }
  sample(x:number,z:number,yaw:number){
    let d=this.range,pan=0
    for(const {a,b,width} of this.grid.at(x,z)||[]){
      const t=Math.sqrt(distSq(x,z,a,b))
      if(t-width>=d)continue
      d=t-width
      const u=along(x,z,a,b)
      pan=((lerp(a[0],b[0],u)-x)*Math.cos(yaw)-(lerp(a[1],b[1],u)-z)*Math.sin(yaw))/Math.max(4,t)
    }
    return {value:1-smooth(.5,this.range,d),pan}
  }
}
export class Acoustics {
  streams=new Field(17)
  streets=new Field(49)
  constructor(data:Campus){
    for(const s of data.streets){
      if(s.type==='stream')this.streams.add(s.p,s.w/2)
      if(s.type==='road')this.streets.add(s.p,s.w/2)
    }
    for(const a of data.areas)if(a.type==='water')this.streams.add(a.p,.25,true)
  }
  sample(x:number,z:number,yaw:number,room?:Room){
    const creek=this.streams.sample(x,z,yaw),road=this.streets.sample(x,z,yaw)
    const library=room&&(['LIB','DC'].includes(room.l.b.ref||'')||/librar|silent|quiet|study/i.test(room.at(x,z)||''))
    const dining=room&&room.l.b.shop&&!/dental|pharma|clinic|convenien|supplement|cannabis/i.test(room.l.b.shop)
    const outside=room?room.ground?.088:.03:1
    const park=outside*(.119-.067*road.value)
    const level=!room?.ground?.059:.084
    const people=room?library?.013:dining?.177:level*(room.patrons.length>2?1:.58):0
    return {park,creek:outside*creek.value*.183,road:outside*road.value*.174,hall:people,
      creekPan:creek.pan*.65,roadPan:road.pan*.56}
  }
}
export function floorType(terrain:Ground,x:number,z:number,room?:Room){
  if(room)return room.l.b.ref==='LIB'?'carpet':'tile'
  const face=terrain.surfaces?.deck(x,z)??terrain.surfaces?.groundAt(x,z)
  if(face)return face.code===5?'asphalt':[1,2,7].includes(face.code)?'grass':'paving'
  if(larchPaving(x,z)||alApron(x,z)||oldPostApron(x,z)||amosApron(x,z)||onPommelGutter(x,z))return 'paving'
  const lot=roslinSurface(x,z)||pommelSurface(x,z)||princessSurface(x,z)||dietzSurface(x,z)||driveGround(x,z)||lotGround(x,z,terrain)
  if(lot)return lot==='asphalt'?'asphalt':lot==='bed'||lot==='lawn'?'grass':'paving'
  const court=courtGround(x,z)
  if(court)return court==='lawn'?'grass':'paving'
  if(onPatio(x,z)||onArtsSteps(x,z,0))return 'paving'
  const surface=terrain.surface(x,z)
  if([1,2,7].includes(surface)){
    // Path 1 West's 5.4 m asphalt leg overlaps a grass cell before the concrete junction.
    if(x> -1&&x<9&&z>98&&z<111&&distSq(x,z,[2.2,100.94],[5.36,107.69])<=2.7**2)return 'asphalt'
    return 'grass'
  }
  return surface===5?'asphalt':'paving'
}

// Each contact object identifies one event, including delayed notes.
type Contact={category:'bell'|'transit'|'elevator'|'door'|'purchase'|'validation'|'refusal'}
type CaptionHooks={contact(key:string,event:Contact):()=>void,pose():void,travel(away:boolean):void,suspend():void}
export type Footfall={x:number,y:number,z:number,room?:Room,right:boolean,run:number,landing:boolean,weight:number,time:number}
// How the ground changes one recorded shoe, and what it adds to it.
type Shoe={soft:boolean,pace:number,low:number,gain:number,layer?:(rate:number)=>Float32Array|undefined}
export type Strike=Readonly<Shoe & {seed:number}>
// One footstep on any audio context, so a test can record what the game plays.
export function shoe(c:BaseAudioContext,steps:AudioBuffer,{soft,pace,low,gain,layer}:Shoe,run:number,landing:number,rng:()=>number){
  const src=c.createBufferSource(),tone=c.createBiquadFilter(),amp=c.createGain()
  src.buffer=steps
  src.playbackRate.value=pace+rng()*.117+run*.064-landing*.16
  const level=(.136+.072*run+.109*landing+rng()*.024)*(soft?1.197:1)
  amp.gain.value=level*gain
  tone.type='lowpass';tone.frequency.value=low
  src.connect(tone).connect(amp)
  return (input:AudioNode,t:number,slot:number):AudioScheduledSourceNode[]=>{
    amp.connect(input)
    src.start(t,slot*.5,.49)
    const samples=layer?.(c.sampleRate)
    if(!samples)return [src]
    const extra=c.createBufferSource(),share=c.createGain()
    extra.buffer=c.createBuffer(1,samples.length,c.sampleRate)
    extra.buffer.getChannelData(0).set(samples)
    share.gain.value=level
    extra.connect(share).connect(input)
    extra.start(t)
    return [src,extra]
  }
}
type Channel={handle:Handle,gain:GainNode,position:StereoPannerNode,started:boolean}
class Stage {
  ctx:AudioContext
  service:AudioService
  private abort=new AbortController()
  private handles=new Set<Handle>()
  private sources=new Set<AudioScheduledSourceNode>()
  private serial=0
  private contacts=new Map<Handle,Occurrence>()
  private assets:SoundAssets
  private descriptions=new Map<Handle,()=>void>()
  private release(h:Handle){
    const occurrence=this.contacts.get(h)
    if(occurrence){this.assets.cancel(occurrence);this.contacts.delete(h)}
    this.descriptions.get(h)?.()
    this.descriptions.delete(h)
    h.dispose()
    this.handles.delete(h)
  }
  private channel(key:string,node:AudioNode,source:Omit<Source,'asset'>){
    const h=this.service.register('legacy',key,{...source,asset:{instrument:(_,input)=>{
      node.connect(input)
      return {stop:()=>node.disconnect(input),ended:new Promise<void>(()=>{})}
    }}})
    this.handles.add(h)
    h.start({loop:true})
    return h
  }
  shot(kind:string,place:Point|undefined,bus:Bus,delay:number,make:(input:AudioNode,at:number,occurrence:Occurrence)=>AudioScheduledSourceNode[],R=32,family?:Family,contact?:{surface:ReturnType<typeof floorType>,coatings:ReturnType<Sample>}|{role:Role},event?:Contact){
    if(!this.active)return
    const key=kind+'-'+ ++this.serial,occurrence={owner:'legacy',key}
    const role=contact&&'role' in contact?contact.role:event?.category==='bell'?'environment':'player'
    const material=contact&&'surface' in contact?contact:undefined
    const h=this.service.register('legacy',key,{kind,point:place,bus,R,family,...material,mix:{role},asset:{instrument:(_,input,t)=>{
      const nodes=make(input,t,occurrence)
      const ended=Promise.all(nodes.map(n=>new Promise<void>(done=>n.onended=()=>done()))).then(()=>{})
      return {ended,stop:()=>{for(const n of nodes)n.stop()}}
    }}})
    this.handles.add(h)
    if(kind==='foot')this.contacts.set(h,occurrence)
    if(event&&this.owner.captions)this.descriptions.set(h,this.owner.captions.contact(key,event))
    const cancel=()=>this.release(h)
    if(!h.start({delay})||kind==='foot'&&!this.service.batching&&this.contacts.has(h))cancel()
    return cancel
  }
  // A foot that did not win a slot at this commit stays missed, even if a
  // fading slot becomes available twenty milliseconds later.
  prune(){for(const h of this.handles)if(!h.requested||this.contacts.has(h))this.release(h)}
  close(){
    this.abort.abort()
    for(const h of this.handles)this.release(h)
    this.handles.clear()
    for(const n of this.sources)try{n.stop()}catch{}
    this.sources.clear()
    this.output.disconnect()
    void this.ctx.close().catch(()=>{})
  }
  private shower!:Handle
  output:GainNode
  rain:GainNode
  rainCut:BiquadFilterNode
  rainAt=-1
  weather(intensity:number,indoors:boolean){
    if(!this.active)return
    const t=this.ctx.currentTime
    if(this.rainAt>t)return
    this.rainAt=t+.146
    this.rainCut.frequency.setTargetAtTime(indoors?883:5920,t,.095)
    this.rain.gain.setTargetAtTime(indoors?.023:.088,t,.235)
    this.shower.setGain(intensity)
  }
  steps?:AudioBuffer
  layers=new Map<Layer,Channel>()
  ready:Promise<void>
  active=false
  rng=random(260241)
  footsteps=0
  railway?:ReturnType<Stage['wheels']>
  nextRail=0
  wheels(family:'road'|'rail',at:Point){
    const c=this.ctx,volume=c.createGain()
    const motor=c.createOscillator(),traction=c.createGain()
    const handle=this.channel(family+'-'+ ++this.serial,volume,{point:at,kind:family,family,bus:'vehicles',gain:0,
      r:family==='road'?4.2:5,R:family==='road'?41:54})
    motor.type='triangle'
    motor.frequency.value=60
    traction.gain.value=.073
    motor.connect(traction).connect(volume)
    const noise=c.createBufferSource(),filter=c.createBiquadFilter(),tread=c.createGain()
    const randomValue=random(160306)
    const buffer=c.createBuffer(1,Math.floor(c.sampleRate*3.513),c.sampleRate)
    const samples=buffer.getChannelData(0)
    for(let i=0;i<samples.length;i++){
      const phase=(i/samples.length*16)%1
      const ripple=.72+.28*Math.exp(-phase*21)+.21*Math.exp(-Math.abs(phase-.35)*36)
      samples[i]=(randomValue()*2-1)*ripple
    }
    noise.buffer=buffer
    noise.loop=true
    filter.type='lowpass'
    filter.frequency.value=731
    tread.gain.value=2.4
    noise.connect(filter).connect(tread).connect(volume)
    noise.start();motor.start()
    this.sources.add(noise);this.sources.add(motor)
    return {handle,motor,traction,noise,filter}
  }
  private trainTarget?:Transit['trains'][number]
  train(p:Walker,yaw:number,transit:Transit,snap:boolean){
    if(!this.active)return
    const at=(q:Transit['trains'][number])=>q.boarded?{x:p.x,y:p.y+1.6,z:p.z}:q.poses[2]
    if(!snap&&p.elapsed<this.nextRail){
      const q=this.trainTarget
      if(q?.group.visible&&transit.trains.includes(q))this.railway?.handle.move(at(q))
      else this.railway?.handle.setGain(0)
      return
    }
    this.nextRail=p.elapsed+.086
    let d=54
    this.trainTarget=undefined
    for(const train of transit.trains){
      if(!train.group.visible)continue
      const q=train.poses[2],r=Math.hypot(q.x-p.x,q.z-p.z)
      if(r<d){d=r;this.trainTarget=train}
    }
    const q=this.trainTarget
    if(!q){this.railway?.handle.setGain(0);return}
    const speed=q.state.speed*q.rate/13.94,riding=q.boarded
    const layer=this.railway??=this.wheels('rail',at(q)),t=this.ctx.currentTime,k=snap?.017:.146
    layer.handle.move(at(q))
    layer.handle.setGain((riding?.173:.227)*(.122+.936*Math.sqrt(speed)))
    layer.motor.frequency.setTargetAtTime(52+speed*188,t,k)
    layer.noise.playbackRate.setTargetAtTime(.669+.486*speed,t,k)
    layer.traction.gain.setTargetAtTime(.037+.053*speed,t,k)
    layer.filter.frequency.setTargetAtTime((riding?91:168)+speed*(riding?282:1160),t,k)
  }
  cars:(ReturnType<Stage['wheels']>&{driver:number})[]=[]
  nextRoad=0
  road(p:Walker,yaw:number,traffic:Traffic,indoor:boolean,snap:boolean){
    if(!this.active)return
    if(!snap&&p.elapsed<this.nextRoad){
      for(const u of this.cars){
        const driver=traffic.visible.find(d=>d.id===u.driver)
        if(driver)u.handle.move(driver)
        else {u.driver=-1;u.handle.setGain(0)}
      }
      return
    }
    this.nextRoad=p.elapsed+.061
    const candidates=[]
    for(const d of traffic.visible){
      const dx=d.x-p.x,dz=d.z-p.z
      const range=Math.hypot(dx,dz)
      if(range>41)continue
      const closing=-((d.rx*d.velocity-p.vx)*dx+(d.rz*d.velocity-p.vz)*dz)/Math.max(1,range)
      const speed=Math.min(1,d.velocity/14)
      const level=.042+.156*speed
      const gain=level*(1-smooth(3,41,range))*Math.min(1,4.2/Math.max(.1,range))
      candidates.push({id:d.id,range,rate:343/(343-closing),gain,speed,level,d})
    }
    const best=candidates.sort((a,b)=>b.gain-a.gain).slice(0,4),t=this.ctx.currentTime
    const lag=snap?.014:.096
    for(const u of this.cars)if(!best.some(q=>q.id===u.driver)){
      u.driver=-1;u.handle.setGain(0)
    }
    for(const q of best){
      let u=this.cars.find(m=>m.driver===q.id)||this.cars.find(m=>m.driver<0)
      if(!u){
        u={...this.wheels('road',q.d),driver:q.id};this.cars.push(u)
      }
      u.driver=q.id
      u.handle.move(q.d);u.handle.setGain(q.level)
      u.motor.frequency.setTargetAtTime((43+(q.id%7)*5.1+q.speed*61)*q.rate,t,lag)
      u.noise.playbackRate.setTargetAtTime((.617+.847*q.speed)*q.rate,t,lag)
      u.traction.gain.setTargetAtTime(.081+.036*q.speed,t,lag)
      u.filter.frequency.setTargetAtTime(348+q.speed*1136,t,lag)
    }
  }
  piano(hz:number,vol:number,duration:number,delay=0,place=this.service.pose.ear,bus:Bus='music',R=32,event?:Contact,role:Role=bus==='music'?'programme':'player'){
    const c=this.ctx
    this.shot('piano',place,bus,delay,(input,t)=>{
      const keys=[]
      for(const [multiple,volume,length] of [[1,1,1.65],[2.001,.52,.951],[3.004,.234,.653],[4.01,.084,.486],[6.032,.031,.371]]){
        const key=c.createOscillator(),amp=c.createGain(),end=t+duration*length
        const gain=vol*volume*.85
        key.frequency.value=hz*multiple
        amp.gain.setValueAtTime(.00001,t)
        amp.gain.exponentialRampToValueAtTime(gain,t+.008)
        amp.gain.exponentialRampToValueAtTime(gain*.406,t+.065)
        amp.gain.exponentialRampToValueAtTime(.00001,end)
        key.connect(amp).connect(input);keys.push(key)
        key.start(t);key.stop(end+.008)
      }
      return keys
    },R,undefined,{role},event)
  }
  private owner:Sound
  constructor(c:AudioContext,service:AudioService,owner:Sound,assets:SoundAssets,expired:(error:Error)=>void) {
    this.assets=assets
    const fetchAudio=assets.core(this.abort.signal,expired)
    const unobserve=service.observe(event=>{
      if(event.owner!=='legacy'||event.kind!=='foot'||!assets.observe(event))return
      for(const [handle,occurrence] of this.contacts)if(occurrence.key===event.key){
        this.contacts.delete(handle)
        this.footsteps++
        break
      }
    })
    this.abort.signal.addEventListener('abort',unobserve,{once:true})
    this.owner=owner
    this.ctx=c;this.service=service
    this.output=c.createGain();this.rain=c.createGain();this.rainCut=c.createBiquadFilter()
    service.attach(c,this.output)
    this.output.gain.value=0
    this.output.connect(c.destination)

    this.rain.gain.value=0
    this.rainCut.type='lowpass'
    this.rainCut.frequency.value=3840
    const shower=c.createBufferSource()
    const buffer=c.createBuffer(2,c.sampleRate*5,c.sampleRate),randomDrop=random(836005)
    for(let i=0;i<2;i++){
      const samples=buffer.getChannelData(i)
      let low=0,tap=0,omega=0,last=0
      for(let j=0;j<samples.length;j++){
        if(randomDrop()<.004){tap=randomDrop()**3;omega=.064+.366*randomDrop();last=j}
        const n=randomDrop()-.5
        low=low*.94+n*.31
        samples[j]=.85*low+.61*n+.59*tap*Math.sin((j-last)*omega)
        tap*=.988
      }
    }
    shower.buffer=buffer
    shower.loop=true
    shower.connect(this.rainCut).connect(this.rain)
    this.shower=this.channel('rain',this.rain,{bus:'ambience',gain:0,kind:'rain',family:'beds'})
    this.sources.add(shower)
    shower.start()
    const load=async(key:Layer)=>{
      const gain=c.createGain(),position=c.createStereoPanner()
      gain.connect(position)
      const handle=this.channel(key,position,{kind:key,bus:'ambience',gain:0,family:'beds',mix:{crowd:key==='hall'}})
      const chan={gain,position,handle,started:false}
      this.layers.set(key,chan)
      const source=c.createBufferSource()
      source.loop=true
      source.buffer=await fetchAudio(key)
      this.abort.signal.throwIfAborted();this.sources.add(source)
      source.connect(gain);source.start()
      chan.started=true
    }
    this.ready=Promise.all([fetchAudio('feet').then(b=>{this.steps=b}),load('park'),load('creek'),load('road'),load('hall')]).then(()=>{})
  }
  mix(q:ReturnType<Acoustics['sample']>,snap=false){
    for(const [key,layer] of this.layers){
      const t=this.ctx.currentTime,k=snap?.025:.266
      layer.handle.setGain(q[key])
      if(key==='road'||key==='creek')layer.position.pan.setTargetAtTime(key==='road'?q.roadPan:q.creekPan,t,k)
    }
  }
  foot(side:number,surface:ReturnType<typeof floorType>,run:number,landing=0,place=this.service.pose.ear,coatings?:ReturnType<Sample>,ground?:Strike){
    if(!this.steps||!this.active)return
    const inRoom=surface==='tile',carpet=surface==='carpet',grass=surface==='grass'
    const rng=ground?random(ground.seed):this.rng,seed=Math.floor(rng()*3)
    const soft=ground?ground.soft:grass
    const play=shoe(this.ctx,this.steps,ground??{soft,pace:soft?.91:surface==='asphalt'?.869:inRoom?1.014:.966,
      low:soft?5570:carpet?1212:inRoom?5678:3843,gain:carpet?.62:1},run,landing,rng)
    if(inRoom&&!ground)this.rng()
    this.shot('foot',place,'effects',0,(input,t,occurrence)=>{
      const set=this.assets.set(soft?'soft':'hard')
      const take=this.assets.select(set,'player',occurrence,seed,side)
      if(take?.slot===undefined)throw Error('No ready footstep')
      return play(input,t,take.slot)
    },32,'footsteps',coatings?{surface,coatings}:undefined)
  }
  tone(freq:number,gain:number,duration:number,offset=0,slide=1,place:Point|null=this.service.pose.ear,bus:Bus='effects',family?:Family,event?:Contact){
    const c=this.ctx
    this.shot('tone-'+freq,place??undefined,bus,offset,(input,t)=>{
      const sound=c.createOscillator(),volume=c.createGain()
      sound.frequency.value=freq
      sound.frequency.exponentialRampToValueAtTime(freq*slide,t+duration)
      volume.gain.setValueAtTime(.00001,t)
      volume.gain.exponentialRampToValueAtTime(gain,t+.009)
      volume.gain.exponentialRampToValueAtTime(.00001,t+duration)
      sound.connect(volume).connect(input)
      sound.start(t);sound.stop(t+duration+.01)
      return [sound]
    },32,family,undefined,event)
  }
  ring(at:Point){return this.shot('bell',at,'effects',0,(input,t)=>[bell(this.ctx,input,t)],30,undefined,undefined,{category:'bell'})}
  transit(){
    const event:Contact={category:'transit'}
    this.tone(782,.044,.419,0,1,null,'interface',undefined,event)
    this.tone(622,.031,.596,.137,1,null,'interface',undefined,event)
  }
  picnic(beat:number,music:number,point:Point){
    this.piano([294,370,440,554,494,440,370,330][beat%8],music===2?.046:.009,.32,0,point,'music',18,undefined,'ordinary')
  }
  elevator(up:boolean,place=this.service.pose.ear){
    const event:Contact={category:'elevator'}
    this.tone(up?659:784,.066,.58,0,1,place,'effects',undefined,event)
    this.tone(up?784:659,.049,.717,.127,1,place,'effects',undefined,event)
  }
  door(shop:boolean,place:Point){
    const event:Contact={category:'door'}
    this.tone(184,.034,.126,0,.52,place,'effects',undefined,event)
    if(shop){
      this.tone(1254,.014,.503,.037,.994,place,'effects',undefined,event)
      this.tone(1704,.009,.312,.059,.984,place,'effects',undefined,event)
    }
  }
}
export class Sound {
  captions?:CaptionHooks
  beforeMix?:(paused:boolean)=>void
  // Set by ground-material-behaviour. Hears of every step, also while the
  // sound is off. Undefined plays the recorded shoe alone.
  ground?:(step:Footfall)=>Strike|undefined
  get isPaused(){return this.paused}
  travel(away:boolean,target?:{x:number,z:number}){
    this.captions?.travel(away)
    this.assets?.travel(away,target)
    const service=this.service
    service?.batchLevels(()=>{this.beforeMix?.(this.paused);service.travel(away)})
  }
  architecture?:import('./buildings.ts').Architecture
  engine?:Stage
  service?:AudioService
  assets?:SoundAssets
  failure?:string
  private hidden=false
  private loading=0
  private pending=false
  bind(service:AudioService){
    this.service=service
    return ()=>{
      if(this.service!==service)return
      this.reset();service.dispose();this.service=undefined
    }
  }
  private reset(){
    clearTimeout(this.loading);clearTimeout(this.suspend)
    this.pending=false
    this.service?.detach();this.engine?.close();this.engine=undefined
    this.nextMix=0
  }
  pose(p:Walker,camera:Camera,snap=false){
    const axis=(x:number,z:number)=>new Vector3(x,0,z).applyQuaternion(camera.quaternion)
    if(snap&&this.engine?.active)this.assets?.update()
    if(this.service)this.service.batching=true
    this.beforeMix?.(this.paused)
    this.captions?.pose()
    this.service?.commit({ear:{x:p.x,y:p.y+1.6,z:p.z},right:axis(1,0),forward:axis(0,-1)},snap)
    this.engine?.prune()
  }
  enabled=false
  field:Acoustics
  lastStep=-1
  grounded=true
  room?:Room
  nextMix=0
  private button:HTMLButtonElement
  private paused=false
  private focused=true
  private suspend=0
  constructor(button:HTMLButtonElement,data:Campus){
    this.field=new Acoustics(data)
    this.button=button
    this.ui()
    button.onclick=()=>{
      this.enable(!this.enabled)
      document.getElementById('scene')?.focus({preventScroll:true})
    }
    document.addEventListener('visibilitychange',()=>this.sync())
    window.addEventListener('pagehide',e=>{if(e.persisted){this.hidden=true;this.sync()}})
    window.addEventListener('pageshow',e=>{if(e.persisted){this.hidden=false;this.sync()}})
    window.addEventListener('blur',()=>{this.focused=false;this.sync()})
    window.addEventListener('focus',()=>{this.focused=true;this.sync()})
  }
  ui(){
    document.body.classList.toggle('audio',this.enabled)
    this.button.title=copy(this.enabled?'audio-system.control.mute':'audio-system.control.on')
    this.button.setAttribute('aria-label',this.button.title)
    this.button.setAttribute('aria-pressed',String(this.enabled))
  }
  enable(on:boolean){
    if(!on)this.captions?.suspend()
    if(!on&&this.pending)this.reset()
    if(on&&!this.engine&&this.service&&this.assets){
      let c:AudioContext|undefined
      try{
        c=new AudioContext()
        this.failure=undefined
        const e:Stage=this.engine=new Stage(c,this.service,this,this.assets,error=>this.failed(e,error))
        this.pending=true
        this.loading=window.setTimeout(()=>this.failed(e,Error('Audio load timeout')),15000)
        e.ready=Promise.all([e.ready,c.resume()]).then(()=>{
          if(this.engine!==e)return
          clearTimeout(this.loading);this.pending=false;this.sync()
        })
        void e.ready.catch(error=>this.failed(e,error))
      }catch(error){this.failure=String(error);if(!this.engine)void c?.close().catch(()=>{});this.reset();on=false}
    }
    this.enabled=on
    this.nextMix=0;this.ui();this.sync()
  }
  private failed(e:Stage,error?:unknown){
    if(this.engine!==e)return
    this.failure=String(error)
    this.reset();this.enabled=false;this.ui()
  }
  pause(value:boolean){this.paused=value;this.sync()}
  sync(){
    const e=this.engine
    if(!e){this.beforeMix?.(this.paused);return}
    const c=e.ctx
    clearTimeout(this.suspend)
    e.active=this.enabled&&!this.pending&&!this.paused&&!document.hidden&&this.focused&&!this.hidden
    const param=e.output.gain
    param.cancelScheduledValues(c.currentTime)
    param.setTargetAtTime(e.active?1:0,c.currentTime,.018)
    if(e.active)this.assets?.update()
    const service=this.service
    service?.batchLevels(()=>{this.beforeMix?.(this.paused);service.gate(e.active)})
    if(e.active){
      if(!this.pending&&c.state!=='running')void c.resume().catch(error=>this.failed(e,error))
    }else if(!this.pending)this.suspend=window.setTimeout(()=>{
      if(this.engine!==e||e.active||c.state!=='running')return
      void c.suspend().then(()=>{if(this.engine===e&&e.active)this.sync()}).catch(()=>{
        if(this.engine===e&&!e.active)param.setValueAtTime(0,c.currentTime)
      })
    },165)
  }
  listener(p:Walker,room:Room|undefined,rain:number,sample?:Sample){
    if(!this.engine?.active)return
    const local=sample?.('listener',roomPoint(p,room))
    this.engine.weather(local?.rain??rain,local?.indoor??!!room)
  }
  // Mark the same transition as consumed even if the next display frame
  // already contains the buffered launch, or the audio bus is muted.
  landing(p:Walker,weight:number,terrain:Ground,room?:Room,sample?:Sample){
    this.grounded=true
    this.lastStep=Math.floor(p.phase/Math.PI)
    this.strike(p,weight,true,terrain,room,sample)
  }
  private strike(p:Walker,weight:number,landing:boolean,terrain:Ground,room?:Room,sample?:Sample){
    const right=Math.floor(p.phase/Math.PI)%2,side=right?.15:-.15
    const place={x:p.x+side*Math.cos(p.heading),y:p.y+.05,z:p.z-side*Math.sin(p.heading)}
    const ground=this.ground?.({x:place.x,y:p.y,z:place.z,room,right:!!right,run:p.running,landing,weight,time:p.elapsed})
    if(this.engine?.active)this.engine.foot(right,floorType(terrain,p.x,p.z,room),p.running,weight,place,
      sample?.('foot',roomPoint(place,room)),ground)
  }
  tick(p:Walker,terrain:Ground,room:Room|undefined,yaw:number,snap:boolean,sample?:Sample){
    const e=this.engine,step=Math.floor(p.phase/Math.PI)
    if(e?.active){
      if(!snap&&(!room!==!this.room)){
        const l=(room||this.room)!.l
        const distance=(d:Point|{x:number,z:number})=>Math.hypot(p.x-d.x,p.z-d.z)
        const d=l.doors.reduce((a,b)=>distance(a)<distance(b)?a:b,l.doors[0])
        e.door(!!l.b.shop,{x:d?.x??p.x,z:d?.z??p.z,y:l.b.base+(d?.rise??0)+1.2})
      }
      if(p.elapsed>=this.nextMix||snap||this.room!==room){
        e.mix(this.field.sample(p.x,p.z,yaw,room),snap)
        this.nextMix=p.elapsed+.166
      }
    }
    if(!snap&&p.grounded&&(!this.grounded||step!==this.lastStep&&p.speed>.275)){
      this.strike(p,this.grounded?0:p.land,!this.grounded,terrain,room,sample)
      if(!this.grounded&&e?.active)e.tone(97,.052,.238,0,.502,{x:p.x,y:p.y+.05,z:p.z},'effects','footsteps')
    }
    this.grounded=p.grounded;this.lastStep=step;this.room=room
  }
}
