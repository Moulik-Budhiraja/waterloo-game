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

type Channel={gain:GainNode,position:StereoPannerNode,started:boolean}
class Stage {
  ctx=new AudioContext()
  output=this.ctx.createGain()
  rain=this.ctx.createGain()
  rainCut=this.ctx.createBiquadFilter()
  rainAt=-1
  weather(intensity:number,indoors:boolean){
    if(!this.active)return
    const t=this.ctx.currentTime
    if(this.rainAt>t)return
    this.rainAt=t+.146
    this.rainCut.frequency.setTargetAtTime(indoors?883:5920,t,.095)
    this.rain.gain.setTargetAtTime(intensity*(indoors?.023:.088),t,.235)
  }
  steps?:AudioBuffer
  layers=new Map<Layer,Channel>()
  ready:Promise<void>
  active=false
  rng=random(260241)
  lastVariant=[-1,-1]
  footsteps=0
  railway?:ReturnType<Stage['wheels']>
  nextRail=0
  wheels(){
    const c=this.ctx,volume=c.createGain(),pan=c.createStereoPanner()
    const motor=c.createOscillator(),traction=c.createGain()
    volume.gain.value=0
    volume.connect(pan).connect(this.output)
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
    return {pan,volume,motor,traction,noise,filter}
  }
  train(p:Walker,yaw:number,transit:Transit,snap:boolean){
    if(!this.active||!snap&&p.elapsed<this.nextRail)return
    this.nextRail=p.elapsed+.086
    let d=54,speed=0,side=0,riding=false
    for(const train of transit.trains){
      if(!train.group.visible)continue
      const q=train.poses[2],dx=q.x-p.x,dz=q.z-p.z,r=Math.hypot(dx,dz)
      if(r>=d)continue
      d=r;speed=train.state.speed*train.rate/13.94;riding=train.boarded
      side=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(d,3)
    }
    if(d===54&&!this.railway)return
    const layer=this.railway??=this.wheels(),t=this.ctx.currentTime,k=snap?.017:.146
    const gain=(riding?.173:.227)*(1-smooth(5,54,d))*(.122+.936*Math.sqrt(speed))
    layer.volume.gain.setTargetAtTime(gain,t,k)
    layer.pan.pan.setTargetAtTime(riding?0:side*.71,t,k)
    layer.motor.frequency.setTargetAtTime(52+speed*188,t,k)
    layer.noise.playbackRate.setTargetAtTime(.669+.486*speed,t,k)
    layer.traction.gain.setTargetAtTime(.037+.053*speed,t,k)
    layer.filter.frequency.setTargetAtTime((riding?91:168)+speed*(riding?282:1160),t,k)
  }
  cars:(ReturnType<Stage['wheels']>&{driver:number})[]=[]
  nextRoad=0
  road(p:Walker,yaw:number,traffic:Traffic,indoor:boolean,snap:boolean){
    if(!this.active||!snap&&p.elapsed<this.nextRoad)return
    this.nextRoad=p.elapsed+.061
    const candidates=[]
    for(const d of traffic.visible){
      const dx=d.x-p.x,dz=d.z-p.z
      const range=Math.hypot(dx,dz)
      if(range>41)continue
      const closing=-((d.rx*d.velocity-p.vx)*dx+(d.rz*d.velocity-p.vz)*dz)/Math.max(1,range)
      const speed=Math.min(1,d.velocity/14)
      const gain=(.042+.156*speed)*(1-smooth(3,41,range))*(indoor?.16:1)*Math.min(1,4.2/Math.max(.1,range))
      const side=(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(2.6,range)
      candidates.push({id:d.id,range,rate:343/(343-closing),gain,speed,side})
    }
    const best=candidates.sort((a,b)=>b.gain-a.gain).slice(0,4),t=this.ctx.currentTime
    const lag=snap?.014:.096
    for(const u of this.cars)if(!best.some(q=>q.id===u.driver)){
      u.driver=-1;u.volume.gain.setTargetAtTime(0,t,lag)
    }
    for(const q of best){
      let u=this.cars.find(m=>m.driver===q.id)||this.cars.find(m=>m.driver<0)
      if(!u){
        u={...this.wheels(),driver:q.id};this.cars.push(u)
      }
      u.driver=q.id
      u.volume.gain.setTargetAtTime(q.gain,t,lag)
      u.pan.pan.setTargetAtTime(q.side*.884,t,lag)
      u.motor.frequency.setTargetAtTime((43+(q.id%7)*5.1+q.speed*61)*q.rate,t,lag)
      u.noise.playbackRate.setTargetAtTime((.617+.847*q.speed)*q.rate,t,lag)
      u.traction.gain.setTargetAtTime(.081+.036*q.speed,t,lag)
      u.filter.frequency.setTargetAtTime((indoor?146:348)+q.speed*(indoor?82:1136),t,lag)
    }
  }
  piano(hz:number,vol:number,duration:number,delay=0){
    if(!this.active)return
    const c=this.ctx,t=c.currentTime+delay
    for(const [multiple,volume,length] of [[1,1,1.65],[2.001,.52,.951],[3.004,.234,.653],[4.01,.084,.486],[6.032,.031,.371]]){
      const key=c.createOscillator(),amp=c.createGain(),end=t+duration*length
      const gain=vol*volume*.85
      key.frequency.value=hz*multiple
      amp.gain.setValueAtTime(.00001,t)
      amp.gain.exponentialRampToValueAtTime(gain,t+.008)
      amp.gain.exponentialRampToValueAtTime(gain*.406,t+.065)
      amp.gain.exponentialRampToValueAtTime(.00001,end)
      key.connect(amp).connect(this.output)
      key.start(t);key.stop(end+.008)
    }
  }
  constructor() {
    const c=this.ctx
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
    shower.connect(this.rainCut).connect(this.rain).connect(this.output)
    shower.start()
    const fetchAudio=async(name:string)=>{
      const response=await fetch('/assets/sound/'+name+'.mp3')
      if(!response.ok)throw Error('Missing audio '+name)
      return c.decodeAudioData(await response.arrayBuffer())
    }
    const load=async(key:Layer)=>{
      const gain=c.createGain(),position=c.createStereoPanner()
      gain.gain.value=0
      gain.connect(position).connect(this.output)
      const chan={gain,position,started:false}
      this.layers.set(key,chan)
      const source=c.createBufferSource()
      source.loop=true
      source.buffer=await fetchAudio(key)
      source.connect(gain);source.start()
      chan.started=true
    }
    this.ready=Promise.all([fetchAudio('feet').then(b=>{this.steps=b}),load('park'),load('creek'),load('road'),load('hall')]).then(()=>{})
  }
  mix(q:ReturnType<Acoustics['sample']>,snap=false){
    for(const [key,layer] of this.layers){
      const t=this.ctx.currentTime,k=snap?.025:.266
      layer.gain.gain.setTargetAtTime(q[key],t,k)
      if(key==='road'||key==='creek')layer.position.pan.setTargetAtTime(key==='road'?q.roadPan:q.creekPan,t,k)
    }
  }
  foot(side:number,surface:ReturnType<typeof floorType>,run:number,landing=0){
    if(!this.steps||!this.active)return
    const c=this.ctx,soft=surface==='grass',inRoom=surface==='tile',carpet=surface==='carpet'
    const src=c.createBufferSource(),tone=c.createBiquadFilter(),amp=c.createGain(),pan=c.createStereoPanner()
    src.buffer=this.steps
    const k=(this.lastVariant[side]+1+Math.floor(this.rng()*2))%3
    this.lastVariant[side]=k
    src.playbackRate.value=(soft?.91:surface==='asphalt'?.869:inRoom?1.014:.966)+this.rng()*.117+run*.064-landing*.16
    amp.gain.value=(.136+.072*run+.109*landing+this.rng()*.024)*(soft?1.197:carpet?.62:1)
    pan.pan.value=side?.153:-.153
    tone.type='lowpass';tone.frequency.value=soft?5570:carpet?1212:inRoom?5678:3843
    src.connect(tone).connect(pan).connect(amp).connect(this.output)
    if(inRoom){
      const delay=c.createDelay(.12),bounce=c.createGain()
      delay.delayTime.value=.042+this.rng()*.023;bounce.gain.value=.13
      amp.connect(delay).connect(bounce).connect(this.output)
    }
    src.start(c.currentTime,(side*3+k+(soft?6:0))*.5,.49)
    this.footsteps++
  }
  tone(freq:number,gain:number,duration:number,offset=0,slide=1){
    if(!this.active)return
    const c=this.ctx,t=c.currentTime+offset
    const sound=c.createOscillator(),volume=c.createGain()
    sound.frequency.value=freq
    sound.frequency.exponentialRampToValueAtTime(freq*slide,t+duration)
    volume.gain.setValueAtTime(.00001,t)
    volume.gain.exponentialRampToValueAtTime(gain,t+.009)
    volume.gain.exponentialRampToValueAtTime(.00001,t+duration)
    sound.connect(volume).connect(this.output)
    sound.start(t);sound.stop(t+duration+.01)
  }
  elevator(up:boolean){
    this.tone(up?659:784,.066,.58)
    this.tone(up?784:659,.049,.717,.127)
  }
  door(shop:boolean){
    this.tone(184,.034,.126,0,.52)
    if(shop){
      this.tone(1254,.014,.503,.037,.994)
      this.tone(1704,.009,.312,.059,.984)
    }
  }
}
export class Sound {
  engine?:Stage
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
    window.addEventListener('blur',()=>{this.focused=false;this.sync()})
    window.addEventListener('focus',()=>{this.focused=true;this.sync()})
  }
  ui(){
    document.body.classList.toggle('audio',this.enabled)
    this.button.title=this.enabled?'Mute sound':'Turn on sound'
    this.button.setAttribute('aria-label',this.button.title)
    this.button.setAttribute('aria-pressed',String(this.enabled))
  }
  enable(on:boolean){
    if(on&&!this.engine){
      try{
        const e=this.engine=new Stage()
        e.ready.catch(()=>{
          if(this.engine===e){
            void e.ctx.close();this.engine=undefined
            this.enable(false)
          }
        })
      }catch{on=false}
    }
    this.enabled=on
    this.nextMix=0;this.ui();this.sync()
  }
  pause(value:boolean){this.paused=value;this.sync()}
  sync(){
    const e=this.engine
    if(!e)return
    const c=e.ctx
    clearTimeout(this.suspend)
    e.active=this.enabled&&!this.paused&&!document.hidden&&this.focused
    const param=e.output.gain
    param.cancelScheduledValues(c.currentTime)
    param.setTargetAtTime(e.active?1:0,c.currentTime,.018)
    if(e.active)void c.resume().catch(()=>this.enable(false))
    else if(c.state!=='closed')this.suspend=window.setTimeout(()=>{if(!e.active&&c.state==='running')void c.suspend()},165)
  }
  tick(p:Walker,terrain:Ground,room:Room|undefined,yaw:number,snap:boolean){
    const e=this.engine,step=Math.floor(p.phase/Math.PI)
    if(e?.active){
      if(!snap&&(!room!==!this.room))e.door(!!(room||this.room)?.l.b.shop)
      if(p.elapsed>=this.nextMix||snap||this.room!==room){
        e.mix(this.field.sample(p.x,p.z,yaw,room),snap)
        this.nextMix=p.elapsed+.166
      }
      if(!snap&&p.grounded&&(!this.grounded||step!==this.lastStep&&p.speed>.275)){
        e.foot(step%2,floorType(terrain,p.x,p.z,room),p.running,this.grounded?0:p.land)
        if(!this.grounded)e.tone(97,.052,.238,0,.502)
      }
    }
    this.grounded=p.grounded;this.lastStep=step;this.room=room
  }
}
