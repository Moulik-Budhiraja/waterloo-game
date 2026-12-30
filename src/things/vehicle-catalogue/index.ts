import {layouts} from '../vehicle-framework/carrier.ts'
import {parking,names} from '../vehicle-framework/parking.ts'
import {complete,evidenceKey} from './global.ts'
import {inventory,visitors} from './inventory.ts'
import {latest} from './latest.ts'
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
  for(const row of bundle.rows)if(row.host&&names.includes(row.host))bindings.set(row,immutable(roadRow(names.indexOf(row.host))))
  for(const p of placements){
    const row=models.get('legacy-'+p.model+(p.body?'-electric':'-worn')+'/1')
    if(!row)throw Error(seller+' missing '+p.source)
    for(const key of [p.alias,p.record,p.source,identity(p.source)])aliases.set(key,row)
  }
  const carriers=new Map(layouts.map(l=>[l.model,l]))
  for(const [host,base] of [['assisted','bicycle'],['exchange','sedan'],['catering','utility'],['express','grt']]){
    carriers.set(host,immutable({...carriers.get(base)!,model:host,power:host==='assisted'?'assisted':host==='express'?'diesel':'petrol'}))
  }
  const hosts=new Map<string,Entry>(),market=new Map<string,Entry>()
  if(bundle.release===3){
    for(const row of bundle.rows){
      if(row.host&&row.tag==='normal'&&row.family!=='visitor')hosts.set(row.host,row)
      if('evidence' in row)market.set(evidenceKey(row.evidence),row)
    }
    for(const [i,p] of parking.entries()){
      const tag=['normal','electric','worn','rare'][Number(inventory.tags[i])]
      const row=models.get('legacy-'+p.model+'-'+tag+'/1')
      if(!row)throw Error(seller+' missing '+p.record)
      for(const key of [p.alias,p.record,p.source,identity(p.source)])if(key)aliases.set(key,row)
    }
    hosts.set('wash',aliases.get('parked:6258')!)
    hosts.set('SIM-CIVIC-01',hosts.get('exchange')!)
    for(const [stop] of inventory.counts.terminal)hosts.set(String(stop),hosts.get(stop===102800?'coach':stop===1260?'express':'grt')!)
  }
  for(const [alias,host] of Object.entries({'route13':'grt','duty-30':'grt','21002':'express','2706':'grt','2207':'grt','8373':'coach','rack':'bicycle','lrv':'ion','cycle-0':'assisted','cycle-1':'motorcycle','fleet':'exchange'})){
    const row=hosts.get(host)
    if(row)hosts.set(alias,row)
  }
  return {bundle,models,bindings,aliases,hosts,market,carriers,pointer:immutable({release:bundle.release,digest})}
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
      let prior=accepts(ctx.saved)?ctx.saved:undefined
      // Release 3 only changed the rebuilt cycles mesh digest and provenance.
      // Migrate this exact pair of verified catalogues, not arbitrary stale saves.
      if(prior?.release===3&&prior.digest==='fa1e618fff02be72b4bf5480ab90d1d8e317e02b6ff0d5043bb2f74905e90f59'&&
        releases.get(3)?.pointer.digest==='2bbf98a5c7e2a85124810562da460f297634574e26be49adc36179239fcb3d2f')prior=releases.get(3)!.pointer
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
  {release:2,rows:[],digest:currentDigest,expand:fleet},{release:3,rows:[],digest:latest,expand:complete}]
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
      k==='release'||(k==='year'?r.first<=Number(v)&&Number(v)<=r.last:k==='equipment'?(r.equipment as string[]).includes(String(v)):r[k as keyof Entry]===v))))
  }
  return Object.freeze({
    release(){active();return immutable({status:reason||'ready',durability:durability(),pointer:reason?null:view?.pointer})},
    audit(){active();return immutable({report:view?.bundle.report,failure,reason,inputs:view?.bundle.inputs,provenance:view?.bundle.provenance,fleet:view?.bundle.fleet})},
    model,priceRow,
    rows,
    draw(category:string,u:number,options:Filter & {pool?:'stock'|'new',municipality?:'Waterloo'|'Kitchener',requiredBody?:boolean}={}){
      active();unit(u)
      const {pool='stock',municipality,requiredBody,...filter}=options
      if(reason)return immutable({status:reason})
      if(!['stock','new'].includes(pool)||municipality!==undefined&&!['Waterloo','Kitchener'].includes(municipality))
        throw Error('Unsupported pool')
      const key=pool==='stock'?'stock':municipality??'joint'
      if(!['light','passenger','convertible','car','multi-purpose','pickup','van'].includes(category)){
        const group=rows(filter).filter(r=>'pool' in r&&r.pool===category&&(pool==='stock'||r.retail))
        const pick=choose(group,r=>r.fleetShare!,u)
        if(!pick)return immutable({status:'empty'})
        const {item:r,total}=pick
        return immutable({status:requiredBody&&!r.installed?'unavailable':'ok',installed:r.installed,
          release:table(filter.release)!.bundle.release,id:r.id,revision:r.revision,year:r.year,band:r.year,
          share:r.fleetShare!,filteredShare:scale(r.fleetShare!,total.denominator,total.numerator)})
      }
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
    visitor(evidence:typeof visitors[number]){active();return view?.market.get(evidenceKey(evidence))??null},
    project(consumer:string,ref:Ref){
      const r=model(ref.id,ref.revision,ref.release)
      if(!r||!inventory.consumers.includes(consumer))return null
      const definition=table(ref.release)?.bindings.get(r)
      const layout=r.host?table(ref.release)?.carriers.get(r.host):null
      const road=['car','pickup','van','multi-purpose','truck'].includes(r.class)||['Y','CB','SB','T','X','A','F','V','M','N'].includes(r.token)
      const radio=road&&r.body!=='convertible'
      return immutable({consumer,row:r,era:r.year<2008?'early':r.year<2019?'middle':'modern',
        radio:radio?{speaker:[0,.9,0],presets:['public-891','hits-915']}:null,
        lock:road?r.year<=2007?'mechanical':'remote':null,converter:road&&['petrol','hybrid','plug-in','diesel'].includes(r.fuel),
        bus:['CB','SB'].includes(r.token),emergency:['police-vehicle-fleet','paramedic-vehicles','fire-apparatus'].includes(r.family),
        dualControl:r.equipment.includes('dual-control'),convertible:r.body==='convertible',plateMount:null,
        sockets:definition?.sockets??[],parts:definition?.parts??[],places:definition?.places??layout?.places??[],layout,
        wheels:definition?.wheels??layout?.wheels??[],entries:definition?.passages??layout?.passages??[],
        glazing:definition?.parts.filter(p=>p.key.startsWith('glass')||p.key==='windscreen')??[],
        restraints:null,loadSockets:[],factoryCoat:r.palette,handling:r.targets,
        vintage:r.last<1990,donor:'donor' in r?r.donor:null,security:r.equipment,repairSlots:definition?.parts.map(p=>p.key)??[],
        vacancy:null,accessible:null,standing:null,cargo:null,authority:'live framework required'})
    },
    forLegacy(source:string,record:string){
      active()
      if(source==='visitor')return /^(0|[1-9]\d*)$/.test(record)?model('visitor-'+record,1):null
      if(source==='cycles'&&/^[01]$/.test(record))return view?.hosts.get('cycle-'+record)??null
      if(source==='host'&&record.startsWith('train-'))return view?.hosts.get('ion')??null
      if(source!=='parked'){
        const alias=view?.aliases.get(record)
        if(alias&&(source===alias.host||view?.aliases.get(source)===alias))return alias
        return ['host','terminal','fleet','cycles','traffic','transit'].includes(source)?view?.hosts.get(record)??null:null
      }
      return view?.aliases.get(record)??null
    },
    binding(ref:Ref){
      const r=model(ref.id,ref.revision,ref.release)
      const definition=r&&table(ref.release)?.bindings.get(r)
      if(!r?.host)return null
      const layout=table(ref.release)?.carriers.get(r.host)
      return immutable({definition,layout,profile:r.profile,asset:r.asset,host:r.host,
        requirements:definition?'framework definition':layout?'owner layout':'presentation only'})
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
