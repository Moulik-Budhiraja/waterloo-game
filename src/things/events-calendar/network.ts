import type {Session} from './catalogue.ts'
export type Link={id:string,from:string,to:string,minutes?:number,start?:number,end?:number,rail?:boolean,stops?:string[]}
export type Trip={from:string,to:string,rail?:boolean,emergency?:boolean,draining?:boolean}
export const streets:Link[]=[
  {id:'king-frederick-water',from:'Frederick',to:'Water',stops:['King']},
  {id:'king-water-frederick',from:'Water',to:'Frederick',stops:['King']},
  {id:'frederick-duke-edna',from:'Duke',to:'Edna'},
  {id:'weber-scott-noecker',from:'Scott',to:'Noecker'},
  {id:'weber-frederick-erb',from:'Frederick',to:'Erb'},
  {id:'willis-east',from:'Caroline',to:'King South'},
  {id:'willis-west',from:'King South',to:'Caroline'},
  {id:'westmount-general-vehicles',from:'Westmount',to:'Hilltop'}
]
export function groups(peak:number,street:boolean,closure:boolean){
  if(!Number.isSafeInteger(peak)||peak<0)throw RangeError('Invalid peak')
  return Math.max(Number(closure),street||closure||peak>=1000?Math.ceil(peak/1000):0)
}
export function route(graph:Link[],trip:Trip,t:number,blocked:(link:string)=>boolean){
  const queue=[{node:trip.from,minutes:0,links:[] as string[]}],seen=new Set<string>()
  while(queue.length){
    queue.sort((a,b)=>a.minutes-b.minutes||(a.links.join('\0')<b.links.join('\0')?-1:1))
    const path=queue.shift()!
    if(path.node===trip.to)return {...path,hold:false,transfer:false}
    if(seen.has(path.node))continue
    seen.add(path.node)
    for(const e of graph){
      if(e.from!==path.node||!!e.rail!==!!trip.rail||t<(e.start??0)||t>=(e.end??Infinity)||
        blocked(e.id)&&!trip.emergency&&!trip.draining)continue
      const minutes=e.minutes??10
      if(!Number.isFinite(minutes)||minutes<=0)throw RangeError('Invalid journey')
      queue.push({node:e.to,minutes:path.minutes+minutes,links:[...path.links,e.id]})
    }
  }
  return {node:trip.from,minutes:null,links:[],hold:true,transfer:true}
}
export function orders(r:Session,graph:Link[]){
  const links=r.links.filter(id=>graph.some(e=>e.id===id))
  const entries=[...new Set(links.map(id=>graph.find(e=>e.id===id)!.from))]
  if(r.site==='king'&&links.length&&!entries.includes('Water'))entries.push('Water')
  const n=groups(r.peak,r.category==='street',!!links.length)
  const posts=Array.from({length:n*2},(_,i)=>entries[i%entries.length]??r.entrance)
  return {links,entries,posts,inbound:n,outbound:n,arrival:r.open-1800000,departure:r.close+900000}
}
