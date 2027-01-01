import type {Environment} from './index.ts'

// One reading, taken at the middle, stands for the whole of its step.
export type Step=Readonly<{from:number,to:number,sample:Environment}>
const hour=3600000,shortest=15000

function close(a:Environment,b:Environment){
  return Math.abs(a.wetness-b.wetness)<=.05&&Math.abs(a.snowDepthM-b.snowDepthM)<=.0025&&a.celsius>0===b.celsius>0
}
// Walk a gap nobody watched. The caller's edges mark every sudden turn, so
// within a part the weather only drifts. Halve a part until both ends agree:
// the last minutes of a shower decide whether the ground is still wet.
export function createReplay(read:(instant:number)=>Environment|null){
  let key='',parts=new Map<string,Step[]>()
  function halve(from:number,to:number,a:Environment,b:Environment,steps:Step[]):boolean{
    const at=Math.floor((from+to)/2),sample=read(at)
    if(!sample)return false
    if(to-from>shortest&&!close(a,b))return halve(from,at,a,sample,steps)&&halve(at,to,sample,b,steps)
    steps.push({from,to,sample})
    return true
  }
  return (inputs:string,from:number,through:number,edges:readonly number[])=>{
    // Two owners ask for the same gap, a moving preview for a growing one.
    if(key!==inputs||parts.size>4096){key=inputs;parts=new Map()}
    const stops=new Set(edges.filter(t=>t>from&&t<through)).add(through)
    for(let t=(Math.floor(from/hour)+1)*hour;t<through;t+=hour)stops.add(t)
    const all:Step[]=[]
    for(const to of [...stops].sort((a,b)=>a-b)){
      const id=from+'/'+to
      let steps=parts.get(id)
      if(!steps){
        const sample=read(Math.floor((from+to)/2))
        if(!sample)return null
        // Dry weather stays dry between edges, and half an hour moves the
        // air by less than two degrees. Only a thaw can begin or end there.
        if(sample.precipitation==='none'&&Math.abs(sample.celsius)>2)steps=[{from,to,sample}]
        else{
          const a=read(from),b=read(to-1)
          if(!a||!b||!halve(from,to,a,b,steps=[]))return null
        }
        // A moving end would leave another part behind on every frame.
        if(to<through||to%hour===0)parts.set(id,steps)
      }
      all.push(...steps)
      from=to
    }
    return all
  }
}
