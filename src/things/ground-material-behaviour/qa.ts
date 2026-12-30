import {CircleGeometry,Color,InstancedMesh,Matrix4,MeshBasicMaterial,PerspectiveCamera,Vector3,type Object3D} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {Vec} from '../physics-and-ragdoll/service.ts'
import {graphics} from '../material-library/bridge.ts'
import {isKind,type Kind} from './kinds.ts'
import {combine,dry,type Condition} from './feel.ts'
import type {Contact,Feel,Resolver} from './resolve.ts'
import {plan,strike,type Step,type Steps} from './steps.ts'
import {Variations,sprite} from '../sound-asset-pipeline/variations.ts'
import {shoe,skidVoice,tyreVoice,wheelLoop} from '../../sound.ts'
import {roll,type Tyre} from './rolling.ts'
import type {createRolling} from './rolling.ts'
import {random} from '../../geo.ts'
import type {Holds} from './replace.ts'
import type {GroundMaterials} from './thing.ts'
import type {Tyres} from './tyres.ts'
import type {Pool} from './pool.ts'
import type {Rolling} from './spray.ts'
import type {createDust} from './dust.ts'
import {slide} from './roller.ts'
import type {PlayerController} from '../player-controller/controller.ts'

// Marker colours for the test control only. The game never draws them.
const colours:Readonly<Record<Kind,number>>={
  asphalt:0x3b4252,concrete:0xd8dee9,pavers:0xbf616a,gravel:0xffa500,stoneDust:0xe5c07b,dirt:0x7a4a21,mud:0x3e2410,
  grass:0x2ea043,sand:0xffe066,wood:0xa0522d,steel:0x00bcd4,ice:0x9be7ff,snow:0xffffff,turf:0x00ff7f,litter:0x8a7a2a,
  tile:0xc792ea,carpet:0x7e57c2,bed:0x1e66f5
}
type Pose=readonly [number,number,number,number]
type Cue={t:number,forward?:number,right?:number,run?:number|boolean,jump?:number|boolean}
type Traced=Feel&Pick<Step,'landing'|'gait'|'run'|'weight'|'seed'>&{
  // Test seconds since the script began, and the update call the step fell in.
  time:number,frame:number,side:'left'|'right',layer:string,x:number,y:number,z:number
  // When each grain of the ground layer starts, in seconds after contact.
  grains:number[]
  // Audio clock of the voice that started in that same frame.
  sound:number|null
}
type Game={
  go(x:number,z:number,yaw:number,pitch:number):Promise<boolean>
  freeze(value?:boolean):void
  update(dt:number,snap?:boolean):void
  terrain:{loadStart(x:number,z:number,r:number):Promise<void>}
  motors:{group:Object3D}
}
const tick=1/60
// Four tyres on one ground. A named mud is soft mud, as in the spec's table.
type Ride={kind:Kind,pins?:Partial<Condition>,speed?:number,slip?:number,seconds?:number}
function ride({kind,pins,slip=0}:Ride):Tyre[]{
  if(!isKind(kind))throw Error('Unknown ground kind '+kind)
  const feel={kind,...combine(kind,{...dry,...pins},kind==='mud'?{soft:1}:{})}
  return Array.from({length:4},()=>({feel,down:true,slip,skidding:slip>1.2}))
}

export function groundFeel(ctx:Context,ground:Resolver,standing:()=>Feel|null,
  {kinds,refine,replace,onStep,onTyre,rolling,handling}:GroundMaterials,holder:Holds['holder'],footsteps:Pick<Steps,'restart'>,controller:PlayerController,tyres:Tyres,treads:ReturnType<typeof createRolling>,
  {pool,dust,draw,stage,emitting}:{pool:Pool,dust:ReturnType<typeof createDust>,draw():void,stage(list?:readonly Rolling[],q?:number):void,emitting():number}){
  const {player:p,controls,signal,scene,people,sound}=ctx
  const game=()=>(window as unknown as {walk:Game}).walk
  let marks:InstancedMesh<CircleGeometry,MeshBasicMaterial>|undefined
  let camera:PerspectiveCamera|undefined
  let cues:Cue[]=[],steps:Traced[]=[],time=0,frame=0,next=0,generation=0,frozen=false
  const shown=new Map<Object3D,boolean>()
  function unmark(){
    if(!marks)return
    marks.removeFromParent();marks.geometry.dispose();marks.material.dispose();marks.dispose();marks=undefined
  }
  function look(){
    const bridge=graphics.get(ctx.gfx)
    if(bridge&&camera&&bridge.camera===camera)bridge.camera=undefined
    camera=undefined
  }
  function hold(c:Cue){
    for(const k of ['KeyW','KeyS','KeyA','KeyD','ShiftLeft'])controls.keys.delete(k)
    if(c.forward)controls.keys.add(c.forward>0?'KeyW':'KeyS')
    if(c.right)controls.keys.add(c.right>0?'KeyD':'KeyA')
    if(c.run)controls.keys.add('ShiftLeft')
    if(c.jump)controls.input.jump=true
  }
  function clear(){
    generation++
    ground.force();treads.drive();stage()
    pool.clear();dust.detail();draw()
    unmark();look()
    cues=[];steps=[];time=frame=next=0
    for(const [o,value] of shown)o.visible=value
    shown.clear()
    if(!frozen)return
    frozen=false
    controls.clear()
    if(!signal.aborted)game().freeze(false)
  }
  let recorded:Promise<AudioBuffer>|undefined
  const feet=async()=>sound.engine?.steps??await (recorded??=fetch('/assets/sound/feet.mp3').then(r=>r.arrayBuffer())
    .then(b=>new OfflineAudioContext(1,1,48000).decodeAudioData(b)))
  // Plays steps through the game's own footstep code into one mono buffer
  // at the shoe, before distance, walls and the room response.
  async function perform(list:(Pick<Step,'feel'|'seed'|'landing'|'run'|'weight'>&{at:number,side:number})[],seconds:number){
    const buffer=await feet(),c=new OfflineAudioContext(1,Math.ceil(seconds*48000),48000),takes=new Variations()
    for(const [i,s] of list.entries()){
      const rng=random(s.seed),occurrence={owner:'ground-feel',key:String(i)},hit=strike(s),slot=Math.floor(rng()*3)
      const play=shoe(c,buffer,hit,s.run,s.weight,rng)
      const take=takes.select(sprite(hit.soft,true),'player',occurrence,slot,s.side)
      takes.admit(occurrence,i+1)
      play(c.destination,s.at,take!.slot!)
    }
    return Array.from((await c.startRendering()).getChannelData(0))
  }
  const trace=()=>({time,position:[p.x,p.y,p.z],speed:p.speed,steps:steps.map(s=>({...s}))})
  const api={
    kinds,refine,replace,onStep,onTyre,rolling,handling,
    // The grip, drag and slip in use at each wheel right now.
    wheels:tyres.wheels,
    // The live movement owner, so a check can read or outbid a coating.
    controller,
    at(contact?:Contact){return contact?ground.at(contact):standing()},
    force(value?:{kind?:Kind}){
      if(value?.kind!==undefined&&!isKind(value.kind))throw Error('Unknown ground kind '+value.kind)
      ground.force(value?.kind)
    },
    async reset([x,z,yaw,pitch]:Pose,seed=138){
      signal.throwIfAborted()
      clear()
      const token=generation,walk=game()
      walk.freeze();frozen=true
      controls.clear()
      const take=(window as unknown as {__take?:{seed:number}}).__take
      if(take)take.seed=seed>>>0
      if(!await walk.go(x,z,yaw,pitch))throw Error('Arrival rejected')
      await walk.terrain.loadStart(x,z,200)
      signal.throwIfAborted()
      if(token!==generation)throw Error('Cancelled reset')
      for(const o of [people.group,walk.motors.group]){shown.set(o,o.visible);o.visible=false}
      p.elapsed=p.phase=0
      controls.clear()
      walk.update(0,true)
      // Cars that are not drawn throw nothing either.
      stage([])
      // The same seed now gives the same steps, recorded takes included.
      footsteps.restart(seed);sound.assets?.clear()
      return standing()
    },
    script(list:Cue[]){
      if(!list.every(c=>Number.isFinite(c.t)&&c.t>=0))throw Error('Invalid ground script')
      cues=list.map(c=>({...c})).sort((a,b)=>a.t-b.t)
      time=frame=next=0;steps=[]
    },
    advance(seconds:number){
      if(!frozen||!(seconds>=0))throw Error('Reset the ground test first')
      const {update}=game()
      for(let n=Math.round(seconds/tick);n>0;n--){
        while(next<cues.length&&cues[next].t<=time+1e-9)hold(cues[next++])
        const from=steps.length,starts:number[]=[]
        const deaf=onStep('ground-feel-trace',({feel,point,foot,landing,gait,run,weight,seed})=>steps.push({
          ...feel,...point,time:time+tick,frame:frame+1,side:foot,landing,gait,run,weight,seed,
          layer:holder('foot-layer')??ctx.id,grains:plan(feel,seed,landing).sounds.map(s=>s.at),sound:null}))
        const quiet=sound.service?.observe(e=>{if(e.kind==='foot'&&e.phase==='start')starts.push(e.time)})
        try{update(tick)}finally{deaf();quiet?.()}
        time+=tick;frame++
        for(const [i,s] of steps.slice(from).entries())s.sound=starts[i]??null
      }
      return time
    },
    // Slides a bicycle's wheel pair away from where the player stands, along
    // the way they face. Without a kind it crosses whatever the map has.
    // Nothing in it is drawn at random, so one seed is as good as another.
    roller({kind,speed=6.94,locked='rear',seed=138}:{kind?:Kind,speed?:number,locked?:'rear',seed?:number}={}){
      if(locked!=='rear'||!Number.isFinite(seed)||kind!==undefined&&!isKind(kind))throw Error('Invalid roller')
      const {x,z,y,heading}=p
      if(kind)ground.force(kind)
      try{
        return slide((d,time)=>{
          const u=x-Math.sin(heading)*d,v=z-Math.cos(heading)*d
          return ground.at({x:u,z:v,y:d?ctx.physics.height(u,v):y,room:ctx.rooms.active,time,moving:true})
        },speed)
      }finally{if(kind)ground.force()}
    },
    trace,
    // Everything thrown and still about, where it is drawn this frame.
    flying:()=>pool.flying(),
    // Vehicles that threw something in the last frame.
    emitting,
    // Runs four-wheel emitters in rows of three beside the player, without
    // cars, each at 10 m/s on the spot. Reports the fullest the pool became
    // and what each one threw.
    emit({vehicles=1,kind,q=1,seconds=2}:{vehicles?:number,kind:Kind,q?:number,seconds?:number}){
      if(!isKind(kind)||!(vehicles>0&&q>=0&&q<=1))throw Error('Invalid emitters')
      ground.force(kind)
      const list=Array.from({length:vehicles},(_,i):Rolling=>{
        const x=p.x+6*(1+i%3),z=p.z-6*(1+Math.floor(i/3))
        return {key:{},rear:2,tyres:[0,1,2,3].map(n=>{
          const u=x+(n%2?.75:-.75),w=z+(n<2?-1.36:1.36),y=ctx.physics.height(u,w)
          return {feel:ground.at({x:u,y,z:w}),down:true,slipSpeed:0,spot:{x:u,y,z:w,east:0,south:0,u:0,w:-10}}
        })}
      })
      const thrown=list.map(()=>({}) as Record<string,number>),most={specks:0,puffs:0},busy=new Set<number>()
      stage(list,q)
      try{
        for(let n=Math.round(seconds/tick);n>0;n--){
          api.advance(tick)
          busy.add(emitting())
          const all=pool.flying()
          most.specks=Math.max(most.specks,all.filter(f=>!f.puff).length);most.puffs=Math.max(most.puffs,all.filter(f=>f.puff).length)
          for(const f of all)if(f.lane==='tyres'&&f.born===p.elapsed){
            const i=list.findIndex(({tyres:[a]})=>Math.abs(f.x-a.spot.x-.75)<3&&Math.abs(f.z-a.spot.z-1.36)<3)
            if(i>=0)thrown[i][f.from]=(thrown[i][f.from]??0)+1
          }
        }
      }finally{stage(frozen?[]:undefined);ground.force()}
      return {most,busy:[...busy],thrown}
    },
    // The least width a speck is drawn at, in pixels. Zero draws them all.
    detail:dust.detail,
    // The traced walk as 48 kHz samples, from its start to a second after it.
    renderWalk(walked=trace()){
      return perform(walked.steps.map(s=>({...s,feel:s,at:s.time,side:+(s.side==='right')})),walked.time+1)
    },
    // One second of a single step. Without the recorded shoe it is the
    // ground's layer alone, at its own level.
    async renderStep({kind,pins={},seed=138,recording=true,landing=false}:
      {kind:Kind,pins?:Partial<Condition>,seed?:number,recording?:boolean,landing?:boolean}){
      if(!isKind(kind))throw Error('Unknown ground kind '+kind)
      const feel={kind,source:'forced',part:null,ready:true,revision:0,code:null,normal:null,...combine(kind,{...dry,...pins})} as const
      if(recording)return perform([{feel,seed,landing,run:0,weight:+landing,at:0,side:0}],1)
      const out=new Float32Array(48000)
      out.set(strike({feel,seed,landing}).layer?.(48000)??[])
      return Array.from(out)
    },
    // Plays stretches of road one after the other through the game's own tread
    // code into one mono buffer at the car, before its level, distance and room.
    async tyreLayer(rides:Ride|Ride[]){
      const list=[rides].flat(),rate=48000,sounds=treads.sounds
      const ends=list.map((sum=>(r:Ride)=>sum+=r.seconds??1)(0)),total=ends.at(-1)??0
      const c=new OfflineAudioContext(1,Math.ceil(total*rate),rate),loop=wheelLoop(c),out=c.createGain()
      const grains:[number,string][]=[],read:Record<string,number>[][]=list.map(()=>[])
      const voice=tyreVoice(c,loop,sounds,138,(at,name)=>grains.push([at,name]))
      loop.traction.gain.value=0
      loop.volume.connect(out);out.connect(c.destination)
      let slide:ReturnType<typeof skidVoice>|undefined
      for(let i=0,k=0;i*tick<total-1e-9;i++){
        const t=i*tick
        while(t>=ends[k]-1e-9)k++
        const {speed=10}=list[k],now=roll(ride(list[k]),speed)
        voice.set(now,t)
        loop.noise.playbackRate.setTargetAtTime(.617+.847*Math.min(1,speed/14),t,.096)
        if(!now.skid){slide?.end(t);slide=undefined}
        else {slide??=skidVoice(c,out,sounds,now.skid,t);slide.set(now.skid,t)}
      }
      // The settings in use 0.08 s after each change, and at its end.
      for(const [k,end] of ends.entries())for(const at of [end-(list[k].seconds??1)+.085,end-.01])
        void c.suspend(at).then(()=>{read[k].push(voice.read());void c.resume()})
      const samples=Array.from((await c.startRendering()).getChannelData(0))
      return {samples,read,ends,grains}
    },
    // Rolls the player's own car over this ground for the ear alone.
    driveTyres(on?:Ride){treads.drive(on&&ctx.city.drive.car,on&&ride(on),on?.speed??10)},
    // Without a position the player's own camera draws again.
    view(position?:Vec,target?:Vec,fov=55){
      look()
      if(!position||!target)return
      const bridge=graphics.get(ctx.gfx)
      if(!bridge)throw Error('No renderer')
      camera=new PerspectiveCamera(fov,ctx.camera.aspect,ctx.camera.near,ctx.camera.far)
      camera.position.fromArray(position);camera.lookAt(new Vector3().fromArray(target))
      camera.updateMatrixWorld()
      ctx.gfx.sky.position.copy(camera.position)
      bridge.camera=camera
    },
    dots(points:Contact[],radius=.2){
      unmark()
      const feels=points.map(c=>ground.at(c))
      if(!feels.length)return feels
      marks=new InstancedMesh(new CircleGeometry(radius,20).rotateX(-Math.PI/2),new MeshBasicMaterial({toneMapped:false}),feels.length)
      marks.name='Ground kind marks';marks.frustumCulled=false
      const m=new Matrix4(),c=new Color()
      for(const [i,f] of feels.entries()){
        const {x,z,y=ctx.physics.height(x,z)}=points[i]
        marks.setMatrixAt(i,m.makeTranslation(x,y+.04,z))
        marks.setColorAt(i,c.set(colours[f.kind]))
      }
      scene.add(marks)
      return feels
    },
    clear
  }
  return api
}
