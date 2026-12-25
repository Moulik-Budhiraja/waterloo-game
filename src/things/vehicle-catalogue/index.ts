import type {Context,Thing} from '../feature-modules/index.ts'
import type {SaveState} from '../save-state/service.ts'
import type {Row,prices} from '../economy/prices.ts'
import {roadRow,immutable} from '../vehicle-framework/models.ts'
import {identity,placements} from '../vehicle-framework/index.ts'
import {build,digestOf,legacy,positive,seller,source,type Model} from './data.ts'
import {currentDigest} from './current.ts'
import {fleet,type Release,type Entry} from './fleet.ts'
import {unit,choose,fraction,scale,add} from './exact.ts'
import {digest} from './digest.ts'

type Pointer={release:number,digest:string}
type Ref={id:string,revision:number,release?:number}
type Filter=Partial<Pick<Entry,'class'|'segment'|'family'|'make'|'grade'|'body'|'fuel'|'duty'|'installed'|'year'>> &
  {release?:number,equipment?:string}
type Market=Pick<ReturnType<typeof prices>,'registerPrices'|'price'>
export type Stage={release:number,rows:Model[],digest:string,expand?:()=>Release}
const fields=['class','segment','family','make','grade','body','fuel','duty','installed','year','release','equipment']
function accepts(value:unknown):value is Pointer{
  const p=value as Pointer
  return !!p&&Object.keys(p).length===2&&positive(p.release)&&typeof p.digest==='string'&&/^[a-f0-9]{64}$/.test(p.digest)
}
function index(bundle:Release,digest:string){
  const models=new Map(bundle.rows.map(r=>[r.id+'/'+r.revision,r]))
  const aliases=new Map<string,Entry>()
  const bindings=new Map<Entry,ReturnType<typeof roadRow>>()
  for(const row of bundle.rows)if(row.installed)bindings.set(row,immutable(roadRow(row.host==='utility'?1:0)))
  for(const p of placements){
    const row=models.get('legacy-'+p.model+(p.body?'-electric':'-worn')+'/1')
    if(!row)throw Error(seller+' missing '+p.source)
    for(const key of [p.alias,p.record,p.source,identity(p.source)])aliases.set(key,row)
  }
  return {bundle,models,bindings,aliases,pointer:immutable({release:bundle.release,digest})}
}
export function descriptor(load:()=>Promise<Stage[]>,publish?:(ctx:Context,api:VehicleCatalogue)=>void):Thing{
  return {id:seller,requires:['save-state','economy'],version:1,scope:'world',accepts,
    async setup(ctx){
      const saved=ctx.get<SaveState>('save-state'),market=ctx.get<Market>('economy')
      const active=()=>ctx.signal.throwIfAborted()
      const releases=new Map<number,ReturnType<typeof index>>()
      const removals=new Set<()=>void>()
      ctx.onCleanup(()=>{for(const remove of removals)remove();releases.clear()})
      let failure=''
      try{
        for(const stage of await load()){
          active()
          const bundle=stage.expand?.()??build(stage.release,stage.rows)
          const hash=await digestOf(bundle)
          active()
          if(bundle.release!==stage.release||hash!==stage.digest||releases.has(stage.release))throw Error(seller+' release '+stage.release+' digest')
          releases.set(stage.release,index(bundle,hash))
        }
      }catch(error){active();failure=String(error)}
      active()
      const initial=saved.snapshot(seller)
      let durability=initial.status
      ctx.onCleanup(saved.watch(seller,s=>{durability=s.status}))
      const current=releases.get(Math.max(...releases.keys()))
      const prior=accepts(ctx.saved)?ctx.saved:undefined
      const match=prior?releases.get(prior.release):current
      const reason=!current?'degraded':prior?match?.pointer.digest===prior.digest?'':'missing-release':
        initial.status==='empty'?'':initial.status
      const selected=reason?undefined:match
      const service=reader(active,releases,selected??current,reason,failure,()=>durability,market,removals)
      publish?.(ctx,service)
      return selected?{service,save:()=>selected.pointer}:{service}
    }}
}
export const bundled=async():Promise<Stage[]>=>[{release:1,rows:legacy(),digest},
  {release:2,rows:[],digest:currentDigest,expand:fleet}]
type Tables=Map<number,ReturnType<typeof index>>
function reader(active:()=>void,tables:Tables,view:ReturnType<typeof index>|undefined,reason:string,
  failure:string,durability:()=>string,market:Market,removals:Set<()=>void>){
  function table(release?:number){active();return release===undefined?view:tables.get(release)}
  function model(id:string,revision:number,release?:number){
    const t=table(release)
    return positive(revision)?t?.models.get(id+'/'+revision)??null:null
  }
  function priceRow(ref:Ref,city:string,condition:'new'|'used'):Row|'missing'{
    const r=model(ref.id,ref.revision,ref.release)
    if(!r||!['Waterloo','Kitchener'].includes(city)||!['new','used'].includes(condition)||condition==='new'&&!r.retail)return 'missing'
    return immutable<Row>({seller,city,product:r.id,variant:r.revision+'-'+condition,unit:'vehicle',channel:'reference',
      minimum:1,tax:'ordinary',revision:r.revision,observed:'2026-12-25',url:source,basis:'Chosen CAD reference',
      start:0,end:8640000000000000,cents:condition==='new'?r.newCents:r.usedCents})
  }
  function rows(filter:Filter={}){
    const t=table(filter.release)
    for(const key of Object.keys(filter))if(!fields.includes(key))throw Error('Unsupported filter '+key)
    return immutable((t?.bundle.rows??[]).filter(r=>Object.entries(filter).every(([k,v])=>
      k==='release'||(k==='year'?r.first<=Number(v)&&Number(v)<=r.last:k==='equipment'?r.equipment.includes(String(v)):r[k as keyof Entry]===v))))
  }
  return Object.freeze({
    release(){active();return immutable({status:reason||'ready',durability:durability(),pointer:reason?null:view?.pointer})},
    audit(){active();return immutable({failure,reason,inputs:view?.bundle.inputs,provenance:view?.bundle.provenance,fleet:view?.bundle.fleet})},
    model,priceRow,
    rows,
    draw(category:string,u:number,options:Filter & {pool?:'stock'|'new',municipality?:'Waterloo'|'Kitchener',requiredBody?:boolean}={}){
      active();unit(u)
      const {pool='stock',municipality,requiredBody,...filter}=options
      if(reason)return immutable({status:reason})
      if(!['stock','new'].includes(pool)||municipality!==undefined&&!['Waterloo','Kitchener'].includes(municipality))
        throw Error('Unsupported pool')
      const key=pool==='stock'?'stock':municipality??'joint'
      const intervals=rows(filter).flatMap(row=>{
        const matches=category==='light'||(category==='passenger'?row.class==='car':
          category==='convertible'?row.body==='convertible':category===row.class&&row.body!=='convertible')
        if(!matches||!row.shares)return []
        return row.shares[key].bands.filter(b=>filter.year===undefined||filter.year>=b.first&&filter.year<=b.last)
          .map(b=>({row,...b}))
      })
      const pick=choose(intervals,i=>i.mass,u)
      if(!pick)return immutable({status:'empty'})
      const {item:{row,band,last,mass},total}=pick
      const selected=intervals.reduce((s,i)=>i.row===row?add(s,i.mass):s,fraction(0))
      return immutable({status:requiredBody&&!row.installed?'unavailable':'ok',installed:row.installed,
        release:table(filter.release)!.bundle.release,id:row.id,revision:row.revision,band,year:filter.year??last,
        share:row.shares![key].share,intervalShare:mass,filteredShare:scale(selected,total.denominator,total.numerator)})
    },
    paint(ref:Ref,u:number){
      active();unit(u)
      if(reason)return null
      const row=model(ref.id,ref.revision,ref.release)
      return row?choose(row.palette,p=>fraction(p.tickets),u)?.item??null:null
    },
    forLegacy(source:string,record:string){
      active()
      const row=view?.aliases.get(record)
      return row&&(source==='parked'||source===row.host||view?.aliases.get(source)===row)?row:null
    },
    binding(ref:Ref){
      const r=model(ref.id,ref.revision,ref.release)
      const definition=r&&table(ref.release)?.bindings.get(r)
      return definition?immutable({definition,profile:r!.profile,asset:r!.asset}):null
    },
    bridge(requests:{ref:Ref,city:string,condition:'new'|'used'}[]){
      active()
      if(reason)throw Error(reason)
      const rows=requests.map(q=>{
        const row=priceRow(q.ref,q.city,q.condition)
        if(row==='missing')throw Error(row)
        return row
      })
      const off=market.registerPrices(seller,rows)
      const remove=()=>{if(removals.delete(remove))off()}
      removals.add(remove)
      return Object.freeze({remove,read(i:number,time:number){active();return immutable(market.price(rows[i],time))}})
    }
  })
}
export type VehicleCatalogue=ReturnType<typeof reader>
