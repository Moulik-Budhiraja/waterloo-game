import {slope} from '../surface-weather-layer/winter.ts'
import {evaluate,minute,type Morning,type Thermal,type Light} from './history.ts'
import {clip,inside,type Pane,type Pose,type XY} from './panes.ts'
import {couttsLocal} from '../../coutts-plan.ts'
import {railEnds,railings} from '../../coutts-steps.ts'
import type {Position} from '../surface-weather-layer/film.ts'

export function rail(x:number,z:number){
  const [u,v]=couttsLocal(x,z)
  if(u<railEnds[0]-.001||u>railEnds[1]+.001)return -1
  return railings.findIndex(y=>Math.abs(v-y)<.026)
}
export function raised(m:Morning,E:number,thermal:Thermal,light:Light,up:number){
  return evaluate(m,E,thermal,light,-1,slope(up),false)
}
export function paneSample(m:Morning,p:Pane,thermal:Thermal,sun:(pose:Pose,t:number)=>number,xy?:XY){
  if(p.removed!==undefined||p.born>m.instant)return null
  const times=new Set([...m.rows.map(r=>r.at),...p.poses.map(r=>r.at)])
  const poses=p.poses
  const rows:Morning['rows']=[]
  let i=0,k=0
  for(const at of [...times].sort((a,b)=>a-b)){
    if(at<p.born||at>m.instant||!m.rows.length)continue
    while(m.rows[i+1]?.at<=at)i++
    while(poses[k+1]?.at<=at)k++
    const w=m.rows[i].input
    rows.push({at,input:{...w,E:poses[k].E,light:poses[k].light??w.light}})
  }
  const result=evaluate({...m,rows},1,thermal,(t,mode)=>typeof mode==='number'?mode:sun([...poses].reverse().find(v=>v.at<=t)!,t),-1,1,false)
  if(xy&&m.parts?.cuts.some(c=>c.key===p.key&&c.partRevision===p.partRevision&&inside(xy,clip(c.polygon))))
    return {...result,frost:0,cleared:true,state:'bare'}
  return result
}

// Supply and post-rise losses are independent. Apply slope before subtracting
// either loss, so a partially frosted incline clears sooner than a flat roof.
export function endpoints(m:Morning,thermal:Thermal,daylight:(t:number)=>number){
  const dawn={...m,instant:Math.min(m.rise,m.instant),rows:m.rows.filter(r=>r.at<=m.rise)}
  const sun=evaluate(m,1,thermal,(t,mode)=>typeof mode==='number'?mode:mode==='split'?1:daylight(t))
  const shade=evaluate(m,1,thermal,()=>0)
  const initial=evaluate(dawn,1,thermal,()=>0)
  return [initial.frost+initial.dew,shade.frost+shade.dew,sun.frost+sun.dew,sun.L]
}
export function sunCache(direction:(p:Position,t:number)=>readonly number[]){
  const rays=new Map<number,readonly number[]>()
  return (p:Position,time:number)=>{
    const t=Math.floor(time/minute)*minute
    let d=rays.get(t)
    if(!d){
      if(rays.size>360)rays.clear()
      rays.set(t,d=direction(p,t))
    }
    return d
  }
}
