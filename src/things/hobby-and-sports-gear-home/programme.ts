import type {Residents} from '../resident-model/index.ts'
import type {Personalities} from '../personality-traits/index.ts'
import {itemId,type Inventory} from '../inventory-and-ownership/index.ts'
import type {Definition,Vec} from '../furniture-asset-contract/index.ts'
import {freeze} from '../inventory-and-ownership/graph.ts'
import {hash} from '../material-library/catalog.ts'
import {random} from '../../geo.ts'
import {design,item} from './index.ts'

const kits:Record<string,string[]>={
  hockey:['bag','frame','stick','skates'],skating:['skates'],'figure skating':['skates'],
  cycling:['bike'],guitar:['stand','guitar'],keyboard:['keyboard'],painting:['easel'],
  sewing:['machine'],'indoor cycling':['trainer'],yoga:['mat'],fishing:['rod']
}
const aliases=new Map([['shinny','hockey'],['ice hockey','hockey'],['piano','keyboard'],['ice skating','skating']])
const layouts=['chess','tabletop campaigns','board game nights']
type Person={id:string,age:number,hobbies:string[],practice?:string[],supervisedFit?:boolean,instrument?:string}
type Supply={id:string,present:boolean,compatible:boolean,model:string,insert:boolean,common:boolean}
export type Home={city:string,unit:string,household:string,seed:number,people:Person[],stock?:Record<string,Supply>,
  draw?:number,privateGame?:string,preview?:(bundle:Article[])=>Vec[]|'denied'|'unmet'}
type Article={key:string,role:string,owner:string,evidence:string,slot:number,style:ReturnType<typeof design>,definition:Definition}
const order=(a:{id:string},b:{id:string})=>a.id.localeCompare(b.id)
export function programme(home:Home,defs:Definition[]){
  const {household,seed,stock={},preview}=home
  const games=new Set<number>(),seen=new Set<string>()
  function group(owner:string,evidence:string,roles:string[],variants:string[]=[]){
    const articles=roles.map((role,slot)=>{
      const variant=variants[slot]
      const key=JSON.stringify([household,owner,role,role==='game'?slot:variant||''])
      const options=defs.filter(d=>d.data.family===role&&(!variant||role==='game'&&stock[key]||d.data.variant.startsWith(variant)))
      const style=design([seed,1,household,owner,role,String(slot)],options.map(d=>d.asset.model))
      const definition=options.find(d=>d.asset.model===(stock[key]?.model??style.model))
      return {key,role,owner,evidence,slot,style,definition}
    })
    const missing=articles.filter(a=>!stock[a.key])
    const failed=articles.some(a=>!a.definition||stock[a.key]&&!stock[a.key].compatible)
    const poses=failed?'unmet':!missing.length?[]:!preview?'missing provider':preview(missing as Article[])
    const valid=Array.isArray(poses)&&poses.length===missing.length&&poses.every(p=>p.length===3&&p.every(Number.isFinite))
    return articles.map(a=>{
      const prior=stock[a.key]
      const status=prior?prior.compatible&&a.definition?'existing':'incompatible':valid?'proposed':typeof poses==='string'?poses:'unmet'
      return {key:a.key,owner,role:a.role,evidence,status,model:a.definition?.asset.model,
        style:prior?undefined:a.style,id:prior?.id,present:prior?.present??false,
        removable:!!prior?.insert&&prior.common&&prior.present&&status==='existing',
        pose:!prior&&valid?poses[missing.indexOf(a)]:undefined}
    })
  }
  const rows:ReturnType<typeof group>=[]
  for(const p of [...home.people].sort(order)){
    if(seen.has(p.id))continue
    seen.add(p.id)
    if(!(p.age>=13||p.supervisedFit))continue
    const hobbies=new Set([...(p.practice??[]),...(p.age>=13?p.hobbies:[])].map(h=>aliases.get(h)??h))
    if(hobbies.has('hockey'))hobbies.delete('skating')
    if(hobbies.has('garage band')&&!hobbies.has('guitar')&&!hobbies.has('keyboard')){
      if(p.instrument)hobbies.add(aliases.get(p.instrument)??p.instrument)
      else{
        const instrument=(home.draw??random(hash(seed,1,household,p.id,'band'))())<.5?'guitar':'keyboard'
        let band=group(p.id,'inferred',kits[instrument])
        if(band.every(a=>!a.id&&a.status==='unmet'))band=group(p.id,'inferred',kits[instrument==='guitar'?'keyboard':'guitar'])
        rows.push(...band)
      }
    }
    for(const h of [...hobbies].sort()){
      if(layouts.includes(h)){games.add(layouts.indexOf(h));continue}
      if(Object.hasOwn(kits,h))rows.push(...group(p.id,h,kits[h],h==='figure skating'?['figure']:h==='skating'?['hockey']:h==='hockey'?['','','','hockey']:[]))
      else if(h===p.instrument)rows.push(...group(p.id,h,['external']))
    }
  }
  if(games.size){
    const choices=[...new Set([...Array.from(games).sort().map(i=>['chess','trading','party'][i]),'chess','trading'])]
    const personal=home.privateGame&&seen.has(home.privateGame)
    rows.push(...group(personal?home.privateGame!:household,'games',personal?['game']:['game','game'],choices))
  }
  return freeze(rows.sort((a,b)=>a.key.localeCompare(b.key)))
}
export function coverage(residents:Residents,traits:Personalities,inventory:Inventory,definitions:()=>Definition[]){
  function homes(cities:Record<number,string>={}){
    const ids=new Set(residents.walletOwners().map(id=>residents.get(id)!.household))
    const result:Home[]=[]
    for(const id of [...ids].sort()){
      const h=residents.household(id)
      if(h?.home==null||!h.members.length)continue
      const people=h.members.flatMap(key=>{
        const p=residents.get(key)
        return p&&!p.death?[{id:key,age:p.age??0,hobbies:traits.hobbies(key).map(t=>t.hobby)}]:[]
      })
      if(people.length)result.push({unit:h.unit,city:h.city??cities[h.home]??'unknown',household:id,people,seed:hash(h.unit)})
    }
    return result
  }
  function reconcile(home:Home){
    const defs=definitions()
    const stock={...home.stock}
    // An original survives removal from its bay. Never use a matching kind
    // alone as evidence of issue, especially for rentals and generic bags.
    for(const a of programme({...home,preview:undefined},defs)){
      if(stock[a.key])continue
      const v=inventory.get(itemId(item,a.key))
      if(!v)continue
      const def=defs.find(d=>d.asset.model===a.model)
      const compatible=!!def&&v.owner===a.owner&&v.def.kind===a.role&&v.def.mass===def.data.dryGrams&&
        v.def.size.every((n,i)=>n===def.data.size[i])
      stock[a.key]={id:v.id,model:a.model??'',compatible,present:'room' in v.root&&v.root.room===home.unit,
        insert:false,common:false}
    }
    return programme({...home,stock},defs)
  }
  function audit(city:string,units=homes()){
    const seen=new Set<string>(),rows=[],totals:Record<string,Record<string,number>>={}
    for(const home of units.filter(h=>h.city===city).sort((a,b)=>a.unit.localeCompare(b.unit))){
      for(const row of reconcile(home)){
        if(seen.has(row.key))continue
        seen.add(row.key)
        const count=totals[row.role]??={demand:0,existing:0,proposed:0,issued:0,'missing provider':0,denied:0,unmet:0,incompatible:0}
        count.demand++;count[row.status]++
        if(row.id&&inventory.get(row.id))count.issued++
        rows.push({...row,unit:home.unit})
      }
    }
    return freeze({city,totals,rows})
  }
  return {homes,programme:reconcile,audit}
}
