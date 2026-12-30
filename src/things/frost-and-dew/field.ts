import {Vector3,type Matrix4} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Ephemeris} from '../sun-moon-ephemeris/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import type {Position} from '../surface-weather-layer/film.ts'
import {blockers,fixture} from './light.ts'
import {evaluate,minute,season,lifetime,possible,type Conditions,type Morning,type Thermal} from './history.ts'
import {finish,size} from './finish.ts'

import {endpoints,paneSample,raised,rail,sunCache} from './receivers.ts'
import type {Chart} from './glass.ts'
import type {Pane,Pose,XY} from './panes.ts'
import {plazaYaw} from '../../plaza.ts'
import {byId} from '../vehicle-framework/parking.ts'

const hex=(v:number)=>Math.round(v*255).toString(16).padStart(2,'0')
type Value=ReturnType<typeof evaluate>
export function field(ctx:Context,env:EnvironmentState,layer:SurfaceWeather,sky:Ephemeris,thermal:Thermal){
  const display=finish(ctx.gfx.surfaceStage)
  let origin:[number,number]=[32,24],centre={x:48,y:5.5,z:40}
  const rays=sunCache((p,t)=>sky.at(p,t).sun)
  function locate(){
    const {x,y,z}=ctx.player
    if(Math.abs(x-centre.x)<=8&&Math.abs(z-centre.z)<=8)return false
    centre={x:Math.round(x/8)*8,y,z:Math.round(z/8)*8}
    origin=[centre.x-16,centre.z-16]
    invalidate()
    return true
  }
  let cast:ReturnType<typeof blockers>|undefined
  const cache=new Map<number,Map<number,number>>()
  let values:Value[]=[],cover:string|undefined
  function invalidate(){
    cast=undefined;cover=undefined;cache.clear();vehicleRays.clear()
  }
  function point(id:number){
    const x=origin[0]+1+2*(id%16),z=origin[1]+1+2*Math.floor(id/16)
    return {x,y:ctx.ground.known(x,z)?ctx.ground.at(x,z)+.02:centre.y,z}
  }
  function light(id:number,p:Position,time:number){
    const t=Math.floor(time/minute)*minute
    let row=cache.get(t)
    if(!row)cache.set(t,row=new Map())
    let L=row.get(id)
    if(L===undefined){
      const d=new Vector3().fromArray(rays(p,t))
      L=d.y>0?(cast??=blockers(ctx,centre))(p,d):0
      row.set(id,L)
    }
    return L
  }
  // Record the resident exposure and sun mask with the weather. Historical
  // rays are reconstructed only for minutes with no committed observation.
  function observe(m:Morning,time:number,w:Conditions):Conditions{
    if(!season(m.month)||time<m.rise-60*minute||time>=m.rise+lifetime(m.month)*minute)return w
    if(!ctx.ground.known(centre.x,centre.z)){
      m.inferred=true
      return w
    }
    if(!cover){
      cover=Array.from({length:256},(_,id)=>hex(layer.sample(point(id))?.E??1)).join('')
    }
    if(time<m.rise||!possible(m,w)&&!m.rows.some(r=>r.at<m.rise&&possible(m,r.input)))return {...w,cover,origin}
    const direct=Array.from({length:256},(_,id)=>hex(light(id,point(id),time))).join('')
    return {...w,cover,direct,origin}
  }
  const vehicleRays=new Map<string,number>()
  function vehicleLight(p:Pose,time:number,roof=false){
    const d=rays(p,time)
    if(d[1]<=0||!roof&&-Math.sin(p.yaw)*d[0]-Math.cos(p.yaw)*d[2]+d[1]<=0)return 0
    const point={x:p.x-Math.sin(p.yaw),y:p.y+1.52,z:p.z-Math.cos(p.yaw)}
    if(roof){point.x=p.x;point.y=p.y+1.85;point.z=p.z}
    const key=[point.x,point.y,point.z,Math.floor(time/minute)].join('/')
    const cached=vehicleRays.get(key)
    if(cached!==undefined)return cached
    const value=(cast??=blockers(ctx,centre))(point,new Vector3().fromArray(d))
    if(vehicleRays.size>=65536)vehicleRays.clear()
    vehicleRays.set(key,value)
    return value
  }
  function pane(m:Morning,p:Pane,xy?:XY){
    return paneSample(m,p,thermal,vehicleLight,xy)
  }
  function charts(m:Morning,origins?:Map<string,Matrix4>){
    const entries:Chart[]=[]
    if(!m.parts)return entries
    const seen=new Set<string>()
    for(const p of [...m.parts.panes].reverse()){
      if(seen.has(p.key))continue
      seen.add(p.key)
      const pose=p.poses.at(-1)!
      const matrix=origins?.get(p.key)?.elements
      if(origins&&!matrix&&!byId.has(p.key))continue
      const point=matrix?{x:matrix[12],y:matrix[13],z:matrix[14]}:pose
      if(Math.hypot(point.x-centre.x,point.z-centre.z)>180)continue
      const cuts=m.parts.cuts.filter(c=>c.key===p.key&&c.partRevision===p.partRevision).map(c=>c.polygon)
      const mid=[1.17,1.39,1.22,1.12][byId.get(p.key)?.body??0]
      const amount=pane(m,p)?.frost??0
      const roof=paneSample(m,{...p,removed:undefined},thermal,(v,t)=>vehicleLight(v,t,true))?.frost??0
      entries.push({...point,cuts,mid,amount,roof})
    }
    return entries
  }
  // Use a second height slice for the resident roofline. A roof must not
  // inherit darkness from the sheltered ground immediately below it.
  function tops(m:Morning,ends:number[]){
    const bytes=new Uint8Array(512)
    if(!ends[0]||season(m.month)!=='frost')return bytes
    const dawn={...m,instant:Math.min(m.rise,m.instant),rows:m.rows.filter(r=>r.at<=m.rise)}
    for(let id=0;id<256;id++){
      const p=point(id),b=ctx.plan.at(p.x,p.z)?.b
      p.y=b?b.base+b.h+.14:p.y+1
      const E=m.rows.at(-1)?.input.E??1
      const direct=(t:number,mode?:Conditions['light'])=>mode===undefined?light(256+id,p,t):fixture(p,mode)
      bytes[2*id]=Math.round(255*raised(dawn,E,thermal,direct,1).frost)
      bytes[2*id+1]=Math.round(255*raised(m,E,thermal,direct,1).frost)
    }
    return bytes
  }
  function publish(m:Morning,origins?:Map<string,Matrix4>){
    const bytes=new Uint8Array(size*size*2),next:Value[]=[]
    const cold=season(m.month)==='frost'
    const input=m.rows.at(-1)?.input
    const sun=input?.light!==undefined?[.8,.6,0]:env.skyAt(centre).sun
    if(!input)invalidate()
    // The detached split has an exact half-metre edge. Reuse identical
    // histories on either side, with no geometry changes in the city.
    const split=m.rows.every(({input:w})=>w.E!==undefined&&
      (w.light==='split'||typeof w.light==='number'||w.light===undefined&&m.instant<=m.rise))
    const samples=new Map<number,Value>()
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      const x=origin[0]+i/2,z=origin[1]+j/2,k=j*size+i
      const cell=Math.floor(i/4)+16*Math.floor(j/4)
      const id=split?Number(x>=49.5):input?.light!==undefined?k:cell
      let value=samples.get(id)
      if(!value){
        const p=input?.light!==undefined?{x,y:ctx.ground.known(x,z)?ctx.ground.at(x,z)+.02:centre.y,z}:point(cell)
        value=evaluate(m,input?.E??1,thermal,(t,mode)=>mode===undefined?light(cell,p,t):fixture(p,mode),cell,1,true,origin)
        samples.set(id,value)
      }
      next[k]=value
      bytes[2*k]=Math.round(255*(cold?value.frost:value.dew))
      bytes[2*k+1]=Math.round(255*value.L)
    }
    const ends=endpoints(m,thermal,t=>Number(rays(centre,t)[1]>0))
    display.publish(bytes,cold,sun,origin,ends,[input?.roofX??0,Number(input?.roofX!==undefined)],charts(m,origins),tops(m,ends))
    values=next
  }
  return {publish,observe,invalidate,locate,read:display.read,pane,bytes:display.bytes,enable:display.enable,
    sample(m:Morning,p:Position,E:number,up?:number){
      const i=Math.floor((p.x-origin[0])*2),j=Math.floor((p.z-origin[1])*2)
      if(up===undefined&&i>=0&&i<size&&j>=0&&j<size)return values[i+j*size]
      const bar=rail(p.x,p.z)
      const direct=(t:number,mode?:Conditions['light'])=>{
        const split=m.rows.at(-1)?.input.roofX
        if(split!==undefined)return Number(bar===0||bar<0&&(p.x-262)*Math.cos(plazaYaw)-(p.z+255)*Math.sin(plazaYaw)>=split)
        if(mode!==undefined)return fixture(p,mode)
        const d=rays(p,t)
        return d[1]<=0?0:(cast??=blockers(ctx,centre))(p,new Vector3().fromArray(d))
      }
      const result=up===undefined?evaluate(m,E,thermal,direct):raised(m,E,thermal,direct,up)
      return {...result,inferred:true}
    },
    stop(){values=[];invalidate();display.stop()}}
}
