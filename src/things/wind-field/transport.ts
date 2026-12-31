import * as T from 'three'
import type {Graphics} from '../../graphics.ts'
import type {Outdoor} from './field.ts'
import {reader} from './motion.ts'
import {attribute} from './water.ts'
import {graphicsDetail} from '../../graphics-quality.ts'

type Frame=Outdoor
type Emitter=T.Mesh<T.InstancedBufferGeometry,T.ShaderMaterial>
export type Step={time:number,frame:Frame,snow:boolean,strength:number,x:number,y:number,z:number}
export const lag=(age:number)=>Math.max(0,age-1.45*(1-Math.exp(-.69*age)))
const wrap=(n:number,lo:number,length:number)=>n-Math.floor((n-lo)/length)*length

// State is per seed, not per view-space pixel. Only the representative
// within a camera's periodic volume changes when that camera moves.
export type Observer={
  step:(frame:Step,offset:Float64Array,data:Float32Array)=>void
  view:(camera:T.Camera)=>void
}
export type RainSink={
  seeds:Float32Array
  packed?:T.InstancedBufferGeometry
  // Slots worth simulating at a reduced quality. The rest are never drawn.
  slots?:()=>number|undefined
  create:(secondary:boolean,slots?:number)=>Observer
  restore:()=>void
}
export const rainSinks=new WeakMap<Graphics,RainSink>()

export function falling(seeds:ArrayLike<number>,observer?:Observer){
  return particles(seeds,observer,true)
}

function particles(seeds:ArrayLike<number>,observer:Observer|undefined,canSnow:boolean){
  const n=seeds.length/4,offset=new Float64Array(2*n),data=new Float32Array(4*n)
  const bands=new Uint8Array(12*12)
  // Factor the fixed seed phases out of the per-step trigonometry.
  const wave=new Float64Array(canSnow?seeds.length:0)
  for(let i=0;i<wave.length;i+=4){
    wave[i]=.57*Math.sin(seeds[i+3]*100);wave[i+1]=.57*Math.cos(seeds[i+3]*100)
    wave[i+2]=.57*Math.cos(seeds[i+1]*50);wave[i+3]=.57*Math.sin(seeds[i+1]*50)
  }
  let previous:Step|undefined,maxStep=0,steps=0
  let region:ReturnType<NonNullable<Frame['walls']>['volume']>|undefined
  function move(i:number,ox:number,oz:number,d2:number){
    data[i]=ox>=-21.5&&ox<21.5?ox:wrap(ox,-21.5,43)
    data[i+1]=oz>=-21.5&&oz<21.5?oz:wrap(oz,-21.5,43)
    // Avoid boxing an unchanged maximum for every drop. Let Math.max propagate NaN.
    if(!(d2<=maxStep))maxStep=Math.max(maxStep,d2)
  }
  // An empty volume between fronts, or a pin, has the same velocity at
  // every height. Preserve the previous velocity on entry to the volume.
  function uniform(dt:number,east:number,south:number,correctX:number,correctZ:number){
    const k=dt*.5
    for(let i=0,j=0;i<data.length;i+=4,j+=2){
      const u=data[i+2],v=data[i+3]
      const dx=k*(u+east),dz=k*(v+south)
      const ox=offset[j]+=dx,oz=offset[j+1]+=dz
      move(i,ox,oz,dx*dx+dz*dz)
      if(!dt){data[i+2]=east;data[i+3]=south}
      else if(u!==east||v!==south){data[i+2]=correctX;data[i+3]=correctZ}
    }
  }
  function advance(next:Step){
    const {time,frame,snow}=next,dt=previous?time-previous.time:0
    const rate=snow?.415:.234
    const loX=next.x-21.5,loY=next.y-8,loZ=next.z-21.5
    const k=dt*.5
    const a=snow?Math.cos(time*1.38):0,b=snow?Math.sin(time*1.38):0
    const c=snow?Math.cos(time*.97):0,d=snow?Math.sin(time*.97):0
    const changing=previous&&(previous.frame.east!==frame.east||previous.frame.south!==frame.south)
    if(frame.still||changing)region=undefined
    else if(!region?.contains(next.x,next.z)||previous?.frame.walls!==frame.walls)
      region=frame.walls?.volume(next.x,next.z,frame.east,frame.south)
    const local=region?.gain??frame.gain
    const {m,headroom,gust,east:ux,south:uz}=frame
    // The gust test and the roof share an origin. Eight half-metre
    // cells fit one gust tile. A front can reach either corrected point.
    const map=region
    const x0=map?.x0??next.x-24,z0=map?.z0??next.z-24
    const steady=frame.steady||frame.quiet(next.x-22,next.z-22,next.x+22,next.z+22)
    if(!steady)for(let j=0;j<12;j++)for(let i=0;i<12;i++){
      const x=x0+4*i,z=z0+4*j
      bands[j*12+i]=+frame.quiet(x-1e-8,z-1e-8,x+4+1e-8,z+4+1e-8)
    }
    // Keep the original predictor's multiplication order before rounding.
    const freeX=Math.fround(map&&frame.steady?ux*rate*m:ux*(rate*m))
    const freeZ=Math.fround(map&&frame.steady?uz*rate*m:uz*(rate*m))
    if(frame.still||steady&&map?.empty)uniform(dt,freeX,freeZ,ux*(rate*m),uz*(rate*m))
    else for(let i=0,j=0;i<seeds.length;i+=4,j+=2){
      const id=seeds[i+3],fall=snow?-.64-id*1.03:-11-id*4
      const x=seeds[i]*43+offset[j]+(snow?wave[i]*a+wave[i+1]*b:0)
      const z=seeds[i+2]*43+offset[j+1]+(snow?wave[i+2]*c-wave[i+3]*d:0)
      // The last corrected velocity is the next predictor's start.
      const u=data[i+2],v=data[i+3]
      const px=wrap(x+u*dt,loX,43),pz=wrap(z+v*dt,loZ,43)
      let east=freeX,south=freeZ
      const col=Math.floor((px-x0)*2),row=Math.floor((pz-z0)*2)
      const cell=map?col+map.size*row:0
      const front=!steady&&!bands[(col>>3)+12*(row>>3)]
      // A front outside this tile cannot change its predictor. Empty
      // columns need no altitude test either. The corrected point below
      // can still cross a cell boundary into shelter or a gust.
      const sample=front||!map||map.active[cell]
      let y=0
      if(sample){
        y=wrap(seeds[i+1]*23+time*fall,loY,23)
        const gain=map?y<map.roof[cell]?map.obstructed(cell,px,y,pz):1:local(px,y,pz)
        const speed=rate*Math.min(25,(front?m+headroom*gust(px,pz):m)*gain)
        east=Math.fround(ux*speed);south=Math.fround(uz*speed)
      }
      const dx=k*(u+east),dz=k*(v+south)
      const ox=offset[j]+=dx,oz=offset[j+1]+=dz
      move(i,ox,oz,dx*dx+dz*dz)
      if(!dt){data[i+2]=east;data[i+3]=south;continue}
      if(u===east&&v===south)continue
      if(!sample)y=wrap(seeds[i+1]*23+time*fall,loY,23)
      const qx=wrap(x+dx,loX,43),qz=wrap(z+dz,loZ,43)
      // A gust can cross into a different half-metre cell. Check
      // its roof before handing the corrected point to the wall query.
      const ix=Math.floor((qx-x0)*2),iz=Math.floor((qz-z0)*2)
      const wind=steady||bands[(ix>>3)+12*(iz>>3)]?m:m+headroom*gust(qx,qz)
      const nextCell=map?ix+map.size*iz:0
      const gain=map?y<map.roof[nextCell]?map.obstructed(nextCell,qx,y,qz):1:local(qx,y,qz)
      const speed=rate*Math.min(25,wind*gain)
      data[i+2]=ux*speed;data[i+3]=uz*speed
    }
    observer?.step(next,offset,data)
    if(dt)steps++
    previous=next
  }
  function receipt(i:number){
    const {time,frame,snow}=previous!
    const rate=snow?.415:.234,id=seeds[4*i+3],seedY=seeds[4*i+1]
    const x=wrap(seeds[4*i]*43+offset[2*i]+(snow?.57*Math.sin(time*1.38+id*100):0),previous!.x-21.5,43)
    const y=wrap(seedY*23+time*(snow?-.64-id*1.03:-11-id*4),previous!.y-8,23)
    const z=wrap(seeds[4*i+2]*43+offset[2*i+1]+(snow?.57*Math.cos(time*.97+seedY*50):0),previous!.z-21.5,43)
    const velocity=[data[4*i+2],data[4*i+3]]
    return {owner:snow?'snowfall-rendering':'rain-rendering',point:{x,y,z},revision:frame.revision,i,
      phase:time,count:n,velocity,wind:velocity.map(v=>v/rate),offset:[offset[2*i],offset[2*i+1]],steps,maxStep:Math.sqrt(maxStep)}
  }
  return {advance,data,receipt,observer}
}

// Each puff is born at the stack. The shader keeps lift, noise, expansion,
// density and phase. Integrate only its horizontal entrainment term.
export function vapour(seeds:ArrayLike<number>,stack:T.Vector3){
  const offsets=new Float64Array(seeds.length/2),centres=new Float64Array(seeds.length/4*3)
  const winds=new Float64Array(offsets.length)
  let previous:Step|undefined
  function sample(i:number,age:number,time:number,u:number,v:number,f:Frame){
    const a=seeds[i*4+2]*6.28,b=.5+.323*age,k=Math.min(.26*age,2)
    const x=stack.x+u+b*Math.sin(age*.94+a)+k*Math.sin(time*1.2-age*.85)
    const z=stack.z+v+b*Math.cos(age*.76+a)+k*Math.cos(time*1.1-age*.955)
    const y=stack.y+(1-Math.exp(-age*.32))*15.4+age*.48+b*(seeds[i*4+3]-.5)
    centres[i*3]=x;centres[i*3+1]=y;centres[i*3+2]=z
    const speed=f.speed(x,y,z)
    winds[2*i]=speed*f.east;winds[2*i+1]=speed*f.south
  }
  function advance(next:Step){
    const {time,frame,strength}=next,span=3.7+strength*6.2
    const prev=previous??next,old=3.7+prev.strength*6.2
    for(let i=0,j=0;i<seeds.length/4;i++,j+=2){
      const phase=seeds[4*i]
      let a=wrap(phase*old+prev.time,0,old)
      const b=wrap(phase*span+time,0,span)
      if(b<a){
        offsets[j]=offsets[j+1]=0
        a=0
        sample(i,0,time-b,0,0,prev.frame)
      }
      if(previous&&time>prev.time){
        const delta=Math.max(0,lag(b)-lag(a)),u=winds[j],v=winds[j+1]
        sample(i,b,time,offsets[j]+u*delta,offsets[j+1]+v*delta,frame)
        offsets[j]+=(u+winds[j])*.5*delta;offsets[j+1]+=(v+winds[j+1])*.5*delta
      }
      sample(i,b,time,offsets[j],offsets[j+1],frame)
    }
    previous=next
  }
  function receipt(i:number){
    const {time,frame}=previous!
    const [x,y,z]=centres.subarray(i*3,i*3+3)
    return {owner:'steam',i,point:{x,y,z},wind:[winds[2*i],winds[2*i+1]],phase:time,
      offset:[offsets[2*i],offsets[2*i+1]],revision:frame.revision}
  }
  return {offsets,advance,receipt}
}

export function transport(gfx:Graphics,drops:Emitter,plume:Emitter){
  reader(gfx,(field,_,camera)=>{
    const seeds=drops.geometry.attributes.seeds.array,puffs=plume.geometry.attributes.seeds.array
    const flow=new T.InstancedBufferAttribute(new Float32Array(seeds.length),4).setUsage(T.DynamicDrawUsage)
    const drift=new T.InstancedBufferAttribute(new Float32Array(puffs.length/2),2).setUsage(T.DynamicDrawUsage)
    const disposeRain=attribute(drops,drops.material,'fallingWind',flow)
    const disposeSteam=attribute(plume,plume.material,'plumeWind',drift)
    const roof=plume.geometry.boundingSphere
    plume.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,9,0),25*lag(9.9)+42)
    const rain=drops.material.uniforms,cloud=plume.material.uniforms
    const oldRain=rain.time,oldSteam=cloud.time
    const phase=rain.time=cloud.time={value:gfx.time.value}
    const history:Step[]=[]
    let last:Step|undefined,primary:ReturnType<typeof falling>|undefined,steam:ReturnType<typeof vapour>|undefined
    let secondary:typeof primary,shown:typeof primary,cursor=0
    const eye=new T.Vector3(),other=new T.Vector3()
    let sink:RainSink|undefined,slots:number|undefined,thin=1
    function resetRain(){
      sink?.restore()
      history.length=cursor=0
      secondary=primary=shown=undefined
    }
    function reset(){
      resetRain()
      steam=last=undefined
    }
    function display(state:ReturnType<typeof falling>){
      flow.array.set(state.data.subarray(0,flow.array.length))
      // The line renderer reads the full array on the CPU and sends
      // its own packed motion. Restore uploads when changing back.
      if(drops.geometry!==sink?.packed)flow.needsUpdate=true
      shown=state
    }
    function start(other:boolean){
      // Entering snow unbinds the rain sink and clears both trajectories
      // and their history before advancing. A liquid-only view, including
      // each new camera position in flight, never samples the snow waves.
      if(sink)return slots===undefined?particles(sink.seeds,sink.create(other),false):
        particles(sink.seeds.subarray(0,4*slots),sink.create(other,slots),false)
      return falling(thin<1?seeds.subarray(0,4*Math.ceil(seeds.length/4*thin)):seeds)
    }
    function step(next:Step){
      if(drops.visible){
        primary??=start(false)
        primary.advance(next)
        if(typeof window!=='undefined'&&'__take' in window)history.push(next)
      }else{
        primary=secondary=shown=undefined
        history.length=cursor=0
      }
      if(plume.visible){
        steam??=vapour(puffs,plume.position)
        steam.advance(next)
      }else steam=undefined
      last=next
    }
    return {
      name:'transport',buffers:()=>2,
      reset,
      update(time){
        const frame=field.current(),snow=rain.snowpack.value>0,strength=cloud.strength.value
        const current=snow||!drops.visible?undefined:rainSinks.get(gfx)
        const changed=current!==sink
        if(changed){resetRain();sink=current}
        // A new share of the shower starts new trajectories. Slots come in
        // blocks, so an ordinary change in the rate of rain keeps them.
        const share=sink?.slots?.(),flakes=graphicsDetail().snow
        const resized=share!==slots||flakes!==thin
        if(resized){resetRain();slots=share;thin=flakes}
        const {x,y,z}=eye.copy(camera?.position??eye)
        phase.value=time
        if(last&&(time<last.time||Math.abs(frame.instant-last.frame.instant)>1000*(time-last.time)+2))reset()
        const before=last,dt=before?time-before.time:0
        const moved=before&&sink&&Math.hypot(before.x-x,before.y-y,before.z-z)>12
        if(moved)resetRain()
        if(!changed&&!resized&&!moved&&before&&!dt&&before.frame===frame&&before.x===x&&before.y===y&&before.z===z&&before.strength===strength&&before.snow===snow)return
        const count=Math.max(1,Math.ceil(dt*graphicsDetail().drift-1e-8))
        if(before&&!moved)for(let i=1;i<count;i++){
          const t=i/count
          step({time:before.time+dt*t,frame:frame.at(Math.round(before.frame.instant+(frame.instant-before.frame.instant)*t)),
            snow,strength:before.strength+(strength-before.strength)*t,
            x:before.x+(x-before.x)*t,y:before.y+(y-before.y)*t,z:before.z+(z-before.z)*t})
        }
        step({time,frame,snow,strength,x,y,z})
        if(primary)display(primary)
        if(steam){drift.array.set(steam.offsets);drift.needsUpdate=true}
      },
      view(cam){
        if(!primary)return
        if(!history.length){
          if(!primary.observer||!last)return
          if(cam.position.distanceToSquared(eye)<16){primary.observer.view(cam);return}
          // A flight can move the eye without advancing simulation time.
          if(!secondary||!other.equals(cam.position)){
            other.copy(cam.position)
            secondary=start(true)
            secondary.advance({...last,x:other.x,y:other.y,z:other.z})
          }
          secondary.observer?.view(cam)
          return
        }
        if(eye.equals(cam.position)){
          if(shown!==primary)display(primary)
          primary.observer?.view(cam)
          return
        }
        // A second fixed camera replays the same accepted intervals into
        // private offsets. Redraws at either pose do not consume a step.
        if(!secondary||!other.equals(cam.position)){
          secondary=start(true);cursor=0
          other.copy(cam.position)
        }
        const changed=cursor<history.length
        while(cursor<history.length){
          const item=history[cursor++]
          secondary.advance({...item,x:other.x,y:other.y,z:other.z})
        }
        if(changed||shown!==secondary)display(secondary)
        secondary.observer?.view(cam)
      },
      receipts(){
        return [...primary?[primary.receipt(0),primary.receipt(37)]:[],...steam?[steam.receipt(0),steam.receipt(21)]:[]]
      },
      release(){
        reset()
        disposeRain();disposeSteam()
        plume.geometry.boundingSphere=roof
        rain.time=oldRain;cloud.time=oldSteam
      }
    }
  })
}
