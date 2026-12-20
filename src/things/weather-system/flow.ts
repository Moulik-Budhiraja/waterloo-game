import {hour,type Phase} from './plan.ts'

export function smooth(x:number){return x<=0?0:x>=1?1:x*x*(3-2*x)}
export function blend(a:number,b:number,w:number){return a+(b-a)*w}

// Each leg is a constant or one hour of smoothstep. Evaluate falling
// ramps backwards to preserve positive rates at the last millisecond.
type Leg=readonly [number,number,number,number]
function legs(p:Phase):Leg[]{
  if(p.midnight===null){
    const r=p.amountMm/3
    return [[0,1,0,r],[1,3,r,r],[3,4,r,0]]
  }
  const m=Math.min(p.firstMm,p.lastMm)/3.5
  const a=(p.firstMm-.5*m)/3,b=(p.lastMm-.5*m)/3
  return [[0,1,0,a],[1,3,a,a],[3,4,a,m],[4,5,m,b],[5,7,b,b],[7,8,b,0]]
}
export function rate(p:Phase,instant:number){
  const t=(instant-p.start)/hour
  for(const [start,end,a,b] of legs(p)){
    if(t>=start&&t<end)return a>b?blend(b,a,smooth(end-t)):blend(a,b,smooth(t-start))
  }
  return 0
}
const primitive=(x:number)=>x*x*x*(1-.5*x)
export function integrate(p:Phase,from:number,through:number){
  const left=(from-p.start)/hour,right=(through-p.start)/hour
  let total=0
  for(const [start,end,a,b] of legs(p)){
    const lo=Math.max(start,left),hi=Math.min(end,right)
    if(hi<=lo)continue
    total+=Math.min(a,b)*(hi-lo)
    if(a<b)total+=(b-a)*(primitive(hi-start)-primitive(lo-start))
    if(a>b)total+=(a-b)*(primitive(end-lo)-primitive(end-hi))
  }
  return total
}
export function envelope(p:Phase,t:number){
  return smooth(Math.min(t-p.start,p.end-t)/hour)
}
export function cloudWeight(p:Phase,t:number){
  return smooth(1+Math.min(t-p.start,p.end-t)/hour)
}
export function stateAt(p:Phase,t:number){
  const shoulder=t<p.start+hour/2||t>=p.end-hour/2
  const peak=t>=p.peakStart&&t<p.peakEnd
  if(p.family==='snow'){
    if(shoulder||p.kind==='flurries')return 'flurries'
    return peak&&p.kind==='blowing snow'?'blowing snow':'steady snow'
  }
  if(p.kind==='freezing rain')return p.kind
  if(shoulder||p.kind==='drizzle')return 'drizzle'
  return peak&&p.kind==='thunderstorm'?'thunderstorm':'rain'
}
