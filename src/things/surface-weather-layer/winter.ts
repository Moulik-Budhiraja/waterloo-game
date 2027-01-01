import type {Environment,GroundAir} from '../environment-state/index.ts'
import {Checkpoints,clamp,incoming} from './film.ts'

export const slope=(up:number)=>clamp((up-.2)/.6)
type Sky=Pick<Environment,'sun'|'altitude'|'precipitation'|'humidityPct'|'cloud'|'wind'|'celsius'>
export function dawn(s:Sky,air:GroundAir=s){
  if(air.sun[0]<=0||s.precipitation!=='none'||s.celsius>0)return 0
  return clamp((air.altitude+12)/6)*clamp((8-air.altitude)/8)*clamp((s.humidityPct-80)/20)*
    (1-s.cloud)*clamp(1-Math.hypot(...air.wind)/5)
}

export type WinterInput={depth:number,measured:boolean,freeze:boolean,thaw:boolean}
export function winter(s:Pick<Environment,'precipitation'|'celsius'|'snowDepthM'|'origins'|'estimates'|'rateMmH'|'snow'>):WinterInput{
  const measured=s.origins.snowDepthM!=='pin'&&!s.estimates.includes('snowDepthM')
  const snow=s.precipitation==='snow'||s.precipitation==='icePellets'
  const depth=s.origins.snowDepthM==='pin'?.05*incoming(s.rateMmH,s.snow,.14):s.snowDepthM
  return {depth:measured||snow?depth:0,measured,freeze:s.precipitation==='freezingRain',thaw:s.celsius>0}
}

export type Solid={snowDepthM:number,ice:number}
export function equilibrium(w:WinterInput,A:number,B:number):Solid{
  return {snowDepthM:w.depth*B,ice:w.freeze?A:0}
}
// The targets, not the rates, scale with shelter. A roof stops supply
// without removing the ice or snow already on a travelling part.
export function settle(current:Solid,w:WinterInput,A:number,B:number,dt:number){
  const target=w.depth*B
  if(w.measured)current.snowDepthM=target
  else if(target>current.snowDepthM)current.snowDepthM=Math.min(target,current.snowDepthM+dt/12000)
  else if(w.thaw)current.snowDepthM=Math.max(target,current.snowDepthM-dt/36000)
  if(w.freeze)current.ice=Math.max(current.ice,Math.min(A,current.ice+dt/120))
  else if(w.thaw)current.ice=Math.max(0,current.ice-dt/600)
}

// Every static face already holds at least `held` times its share of snow.
// An idle row asks for no more than that, and neither thaws nor glazes.
type Row=WinterInput & {from:number,start:number,peak:Solid,held:number,idle:boolean}
export class Winter {
  initial:WinterInput
  instant:number
  rows:Row[]
  private saved?:Checkpoints<Row,Solid>
  constructor(instant:number,value:WinterInput,before=value){
    this.instant=instant
    this.initial=before
    this.rows=[this.first(instant,value)]
  }
  private first(from:number,value:WinterInput):Row{
    return {from,...value,start:-1,peak:equilibrium(this.initial,1,1),held:this.initial.depth,idle:false}
  }
  copy(){
    const h=new Winter(this.instant,this.initial)
    h.rows=this.rows.slice()
    return h
  }
  duration(i:number){return ((this.rows[i+1]?.from??this.instant)-this.rows[i].from)/1000}
  set(time:number,value:WinterInput){
    if(!Number.isFinite(time)||!Number.isFinite(value.depth)||value.depth<0||value.depth>20)throw RangeError('Invalid winter interval')
    this.instant=time
    if(time<this.rows[0].from){
      this.initial=value
      this.rows=[this.first(time,value)]
      return
    }
    while(this.rows.length>1&&this.rows.at(-1)!.from>time)this.rows.pop()
    const last=this.rows.at(-1)!
    if(last.depth===value.depth&&last.measured===value.measured&&last.freeze===value.freeze&&last.thaw===value.thaw)return
    const replace=last.from===time&&(!last.measured||value.measured)
    const start=replace?last.start:this.start(),peak={...last.peak},dt=(time-last.from)/1000
    let held=last.held
    if(replace)this.rows.pop()
    else{
      settle(peak,last,1,1,dt)
      const reached=last.measured||dt>=12000*last.depth?last.depth:0
      held=last.measured||last.thaw?reached:Math.max(held,reached)
    }
    const idle=!value.measured&&!value.thaw&&!value.freeze&&value.depth<=held
    this.rows.push({...value,from:time,start,peak,held,idle})
  }
  // Keep old rows for seeking. Only skip the prefix when BOTH channels
  // have converged for every possible slope and exposure.
  start(){
    const i=this.rows.length-1,r=this.rows[i],dt=this.duration(i)
    // The horizontal open face bounds every other static deposit. For
    // example a 5 cm storm needs 1800 s of thaw, not the 20 m ceiling.
    const snow=r.measured||dt>=12000*r.depth&&(!r.peak.snowDepthM||r.thaw&&dt>=36000*r.peak.snowDepthM)
    const ice=r.freeze?dt>=120:!r.peak.ice||r.thaw&&dt>=600*r.peak.ice
    return snow&&ice?i:r.start
  }
  sample(A:number,B:number){
    // Each row already has the open horizontal deposit at its start.
    // Settle just the active interval. Copies and backward seeks share rows.
    if(A===1&&B===1){
      const i=this.rows.length-1,last=this.rows[i],result={...last.peak}
      settle(result,last,1,1,this.duration(i))
      return result
    }
    const start=this.start(),last=this.rows.length-1
    if(start===last)return equilibrium(this.rows[last],A,B)
    const saved=last-start>32?(this.saved??=new Checkpoints<Row,Solid>()):undefined
    const hit=saved?.get(this.rows,start,A,B)
    const result=hit?{...hit.value}:equilibrium(start<0?this.initial:this.rows[start],A,B)
    for(let i=hit?.end??start+1;i<last;i++)settle(result,this.rows[i],A,B,this.duration(i))
    if(hit?.end!==last)saved?.put(this.rows,start,A,B,{...result})
    settle(result,this.rows[last],A,B,this.duration(last))
    return result
  }
}

export function coefficient(family:string){
  if(['asphalt','brick','concrete','pavers','ground'].includes(family))return .37
  if(['metals','glass','plastics'].includes(family))return .12
  return .28
}
