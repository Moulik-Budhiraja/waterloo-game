import {Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Ephemeris} from '../sun-moon-ephemeris/index.ts'
import type {SurfaceWeather} from '../surface-weather-layer/service.ts'
import type {Position} from '../surface-weather-layer/film.ts'
import {blockers,centre,fixture} from './light.ts'
import {evaluate,minute,season,lifetime,type Conditions,type Morning,type Thermal} from './history.ts'
import {finish,size} from './finish.ts'

const hex=(v:number)=>Math.round(v*255).toString(16).padStart(2,'0')
const index=(x:number,z:number)=>Math.floor((x-32)*2)+size*Math.floor((z-24)*2)
type Value=ReturnType<typeof evaluate>
export function field(ctx:Context,env:EnvironmentState,layer:SurfaceWeather,sky:Ephemeris,thermal:Thermal){
  const display=finish(ctx.gfx.surfaceStage)
  let cast:ReturnType<typeof blockers>|undefined
  const cache=new Map<number,Map<number,number>>()
  let values:Value[]=[],cover:string|undefined
  function invalidate(){
    cast=undefined;cover=undefined;cache.clear()
  }
  function point(id:number){
    const x=33+2*(id%16),z=25+2*Math.floor(id/16)
    return {x,y:ctx.ground.known(x,z)?ctx.ground.at(x,z)+.02:centre.y,z}
  }
  function light(id:number,p:Position,time:number){
    const t=Math.floor(time/minute)*minute
    let row=cache.get(t)
    if(!row)cache.set(t,row=new Map())
    let L=row.get(id)
    if(L===undefined){
      const d=new Vector3().fromArray(sky.at(p,t).sun)
      L=d.y>0?(cast??=blockers(ctx))(p,d):0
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
    if(time<m.rise||!m.rows.length&&(w.solid||w.precipitation!=='none'||w.cloud>=.5||
      Math.hypot(...w.wind)>=5||!w.humidityPct||season(m.month)==='frost'&&w.celsius>=3))return {...w,cover}
    const direct=Array.from({length:256},(_,id)=>hex(light(id,point(id),time))).join('')
    return {...w,cover,direct}
  }
  function publish(m:Morning){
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
      const x=32+i/2,z=24+j/2,k=j*size+i
      const cell=Math.floor(i/4)+16*Math.floor(j/4)
      const id=split?Number(x>=49.5):input?.light!==undefined?k:cell
      let value=samples.get(id)
      if(!value){
        const p=input?.light!==undefined?{x,y:ctx.ground.known(x,z)?ctx.ground.at(x,z)+.02:centre.y,z}:point(cell)
        value=evaluate(m,input?.E??1,thermal,(t,mode)=>mode===undefined?light(cell,p,t):fixture(p,mode),cell)
        samples.set(id,value)
      }
      next[k]=value
      bytes[2*k]=Math.round(255*(cold?value.frost:value.dew))
      bytes[2*k+1]=Math.round(255*value.L)
    }
    display.publish(bytes,cold,sun)
    values=next
  }
  return {publish,observe,invalidate,read:display.read,
    sample(p:Position){return values[index(p.x,p.z)]},
    stop(){values=[];invalidate();display.stop()}}
}
