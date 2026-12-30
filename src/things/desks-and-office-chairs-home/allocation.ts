import {freeze} from '../inventory-and-ownership/graph.ts'
import {candidate,depth,type Chair,type Desk,type RoomFit} from './fit.ts'

export const cuts={desk:[.4,.65,.8,.9],chair:[.65,.85],wing:[.5],starter:[.4],finish:[.25,.5,.75],wear:[.5,.85]}
type Purpose=keyof typeof cuts
export type Request={
  city:'Waterloo'|'Kitchener', beneficiary:string,room:string,space:RoomFit,width:number,depth:number,
  student?:boolean,teen?:boolean,gamer?:boolean,worker?:boolean,child?:boolean,
  supplied?:{desk:Desk,chair:Chair,title:string},dining?:{id:string,granted:boolean,meal:boolean},
  draw?:(key:string,purpose:Purpose)=>number
}
export function bin(p:Purpose,n:number){
  if(!(n>=0&&n<1))throw RangeError('Invalid furnishing draw')
  return cuts[p].filter(x=>n>=x).length
}
function draw(id:string,p:Purpose){
  let n=2166136261
  for(const c of id+'/'+p)n=Math.imul(n^c.charCodeAt(0),16777619)
  return (n>>>0)/4294967296
}
export const bundle={
  writing:[-580,20,20,420],keyboard:[20,30,380,170],controller:[400,30,560,140],
  monitor:[-70,450,470,640],computer:[-290,455,-110,635],lamp:[-530,475,-390,615]
}
function choose(r:Request){
  const id=r.city+'/'+encodeURIComponent(r.beneficiary),pick=(p:Purpose)=>bin(p,(r.draw??draw)(id,p))
  const wing=pick('wing')?'left':'right'
  const desks:Desk[]=['full','lift',wing,'gaming','secretary'],chairs:Chair[]=['task','racer','kitchen']
  const gaming=r.teen&&(r.gamer??!pick('starter'))
  const options:Desk[]=r.supplied?[r.supplied.desk]:gaming?['gaming','compact']:
    r.student||r.teen?['full','compact']:[...new Set([desks[pick('desk')],...desks]),'compact']
  const seats:Chair[]=r.supplied?[r.supplied.chair]:r.student&&!gaming?['task']:gaming?['racer','task']:
    [...new Set([chairs[pick('chair')],...chairs])]
  const reasons:string[]=[]
  const common={id,city:r.city,beneficiary:r.beneficiary,room:r.room,reasons}
  for(const desk of options)for(const chair of seats){
    const width={full:1200,compact:900,lift:1200,left:1700,right:1700,secretary:813,gaming:1420}[desk]
    const fit=candidate(desk,chair,r.space)
    if(!(r.width>=width+40&&r.depth>=depth[desk]+(desk==='secretary'?0:20))||!fit.ok){
      reasons.push(desk+'/'+chair+'/'+(fit.reasons.join('+')||'span'));continue
    }
    return {...common,status:'dedicated' as const,desk,chair,title:r.supplied?.title??r.beneficiary,
      bundle:desk==='gaming'&&gaming?structuredClone(bundle):undefined,
      finish:['#C69A65','#49372E','#536477','#DEDAD0'][pick('finish')],wear:(['clean','used','worn'] as const)[pick('wear')]}
  }
  if(r.dining?.granted&&!r.dining.meal)return {...common,status:'shared' as const,table:r.dining.id}
  return {...common,status:'unmet' as const}
}
export function allocate(r:Request){return freeze(choose(r))}
export function audit(requests:readonly Request[],city?:Request['city']){
  const seen=new Set<string>()
  const rank=['dedicated','shared','unmet']
  return freeze(requests.filter(r=>(!city||r.city===city)&&(r.student||r.worker||r.teen||r.child))
    .map(allocate).sort((a,b)=>a.id.localeCompare(b.id)||rank.indexOf(a.status)-rank.indexOf(b.status)||a.room.localeCompare(b.room))
    .filter(r=>{if(seen.has(r.id))return false;seen.add(r.id);return true}))
}
