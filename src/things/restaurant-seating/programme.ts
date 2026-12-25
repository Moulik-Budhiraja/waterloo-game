import {freeze} from '../inventory-and-ownership/graph.ts'

const cycles={
  quick:['pair','pair','four','extension'],cafe:['pair','pair','four','shared'],
  dessert:['pair','pair','four','shared'],pub:['high','booth','four','high'],
  casual:['four','booth','pair','wall'],formal:['pair','four'],hall:['four'],patio:['patio-pair','patio-four']
}
const capacities:Record<string,number>={pair:2,four:4,shared:8,extension:2,high:4,booth:4,wall:4,round:10,'patio-pair':2,'patio-four':4}
type Bay={key:string,minimum?:number,maximum?:number,accessible?:boolean,mount?:boolean,round?:boolean}
export function programme(use:keyof typeof cycles,bays:readonly Bay[],blocked:(bay:Bay,model:string)=>readonly string[]){
  const cycle=cycles[use]
  return freeze(bays.map((bay,i)=>{
    const first=use==='hall'&&bay.round?'round':cycle[i%cycle.length]
    const choices=use==='patio'?[first,'patio-four','patio-pair']:[first,'four','pair']
    const refused:{model:string,ids:string[]}[]=[]
    for(const model of new Set(choices)){
      const count=capacities[model]-(bay.accessible?1:0)
      const ids:string[]=[]
      if(bay.accessible&&model!=='four')ids.push('roll-under')
      if(model==='extension'&&!bay.mount)ids.push('mount')
      if(count<(bay.minimum??0)||count>(bay.maximum??Infinity))ids.push('capacity')
      const variant=bay.accessible?'accessible':model
      if(!ids.length)ids.push(...blocked(bay,variant))
      if(!ids.length)return {key:bay.key,use,model:variant,count,refused}
      refused.push({model,ids})
    }
    return {key:bay.key,use,count:0,refused}
  }))
}
// Millimetres and local month * 100 + day. Neither policy is a default
// for the University Shops Plaza.
type Permit={path:number,door:number,separate?:boolean}
export function guided(p:Permit&{inset:number,intersection:number}){
  return p.path>=(p.inset>=700?1800:2500)&&p.intersection>=3000&&(p.door>=1800||p.separate===true)
}
export function uptown(p:Permit&{date:number,fenced:boolean,gate:number,accessible:number}){
  return p.date>=401&&p.date<=1031&&p.path>=1800&&p.door>=1800&&(!p.fenced||p.gate>=1200&&p.accessible>=1)
}
