import {immutable,roadRow} from '../vehicle-framework/models.ts'
import {inventory,pairs,visitors} from './inventory.ts'
import {fleet,type Entry,type Release} from './fleet.ts'
import {fraction} from './exact.ts'
import {identity} from './production.ts'
import {variant,source} from './data.ts'
import {profiles} from './profiles.ts'
import {specialists,grt} from './specialist.ts'
import {empty} from './distribution.ts'

const asset=(name:string)=>inventory.assets.find(f=>f.path==='assets/'+name+'.glb')!
function* legacyRows(){
 for(const body of [2,3])for(const tag of ['normal','electric',body===2?'worn':'rare']){
  const host=body===2?'hatch':'sport',token=body===2?'H':'P'
  const name=identity(body===2?5:4,token,'')
  const base=variant(0,tag==='rare'?'normal':tag as 'normal'|'electric'|'worn')
  const profile=tag==='electric'?'ev':tag==='worn'?'hatch06':tag==='rare'?'exotic':body===2?'sedan':'coupe'
  const def=roadRow(body)
  yield {...base,...name,face:'Rise',display:name.display.trim(),host,tag,profile,targets:profiles[profile],segment:token,
   body:body===2?'five-door':'coupe',asset:asset(host),bounds:def.bounds,massKg:def.parts[0].mass,seats:def.places.length,
   appeal:body===2?15:60,newCents:body===2?2200000:6100000,usedCents:body===2?750000:3200000,id:'legacy-'+host+'-'+tag}
 }
 yield {...variant(0,'normal'),...identity(1,'','Rise'),host:'exchange',asset:asset('fleet'),id:'legacy-exchange',
  capacity:46900,usedCents:1800000,equipment:['SIM-CIVIC-01']}
 for(const [index,evidence] of visitors.entries()){
  const [no,token]=pairs[index],name=identity(no,token,'')
  const shape=['utility','hatch'].includes(evidence.shapeEstimate)?evidence.shapeEstimate:'sedan'
  const base=variant(shape==='utility'?1:0,'normal')
  yield {...base,...name,face:'Rise',display:name.display.trim(),segment:token||'bare',family:'visitor',host:'visitor-'+shape,
   id:'visitor-'+index,asset:asset('visitor-'+shape),first:evidence.year,last:evidence.year,year:evidence.year,
   bounds:roadRow(['sedan','utility','hatch'].indexOf(shape)).bounds,body:shape,equipment:[],
   usedCents:evidence.askCAD*100,evidence,frequency:fraction(1,52)}
 }
}
export type Legacy=ReturnType<typeof legacyRows> extends Generator<infer T>?T:never
export function evidenceKey(v:typeof visitors[number]){
 return JSON.stringify([v.year,v.make,v.model,v.generationEstimate,v.shapeEstimate,v.drive,v.askCAD,v.km])
}
export function roster(units:{unit:string,id:string}[]){
 const distinct=new Map<string,string>(),counts=new Map<string,number>()
 for(const {unit,id} of units){
  if(!unit||!id||distinct.has(unit)&&distinct.get(unit)!==id)throw Error('vehicle-catalogue conflicting unit '+unit)
  distinct.set(unit,id)
 }
 for(const id of distinct.values())counts.set(id,(counts.get(id)??0)+1)
 return Object.fromEntries([...counts].sort().map(([id,n])=>[id,fraction(n,distinct.size)]))
}
export function owners(expected:string[],bindings:string[]){
 return {missing:expected.filter(k=>!bindings.includes(k)),ambiguous:expected.filter(k=>bindings.filter(x=>x===k).length>1)}
}
export const required=[...inventory.layouts,'exchange','catering','assisted','express','mower','visitor-sedan','visitor-hatch','visitor-utility']
export function complete():Release{
 const prior=fleet(),extra=[...specialists()],rows:Entry[]=[...prior.rows]
 for(const r of extra){
  const peers=extra.filter(p=>p.pool===r.pool)
  const mass=r.pool==='grt-bus-fleet'?fraction(grt[r.body],259):r.pool?fraction(1,new Set(peers.map(p=>p.body)).size*peers.filter(p=>p.body===r.body).length):fraction(0)
  rows.push({...r,shares:empty(),fleetShare:mass})
 }
 for(const r of legacyRows())rows.push({...r,shares:empty()})
 rows.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
 const hosts=new Map<string,string>(),lines=new Set<string>(),tokens=new Set<string>()
 for(const [i,r] of rows.entries()){
  const check=(ok:unknown,key:string)=>{if(!ok)throw Error('vehicle-catalogue '+r.id+' invalid '+key)}
  check(i===0||rows[i-1].id!==r.id,'duplicate')
  check(r.massKg>0&&r.bounds.every(n=>Number.isFinite(n)&&n>0)&&Number.isSafeInteger(r.seats)&&r.seats>=0,'geometry')
  check([r.newCents,r.usedCents].every(n=>Number.isSafeInteger(n)&&n>0&&n<=1e12),'price')
  check(r.targets&&Object.keys(r.targets).length===44||'motion' in r&&r.motion.limit>0,'handling')
  if('stores' in r)check(r.stores.every(s=>Number.isSafeInteger(s.capacity)&&s.capacity>0&&s.unit===(s.kind==='electric'?'Wh':'mL')),'store')
  if(r.host){
   const owner=r.family==='visitor'?'visitor':r.family
   check(!hosts.has(r.host)||hosts.get(r.host)===owner,'duplicate owner')
   hosts.set(r.host,owner)
  }
  if(!r.installed||'pool' in r){lines.add(r.make+'/'+r.token);tokens.add(r.token)}
 }
 const bindings=owners(required,[...hosts.keys()])
 if(bindings.missing.length||bindings.ambiguous.length||lines.size!==152||tokens.size!==41)throw Error(JSON.stringify({bindings,lines:lines.size,tokens:tokens.size}))
 const paths=new Set(rows.map(r=>r.asset?.path).filter(Boolean))
 for(const asset of inventory.assets){
  if(!paths.has(asset.path))throw Error('Unbound vehicle asset '+asset.path)
  for(const row of rows)if(row.asset?.path===asset.path&&row.asset.sha256!==asset.sha256)throw Error('Digest '+row.id)
 }
 const planned=rows.filter(r=>!r.installed).map(r=>r.id)
 const report={...inventory,bindings,hosts:Object.fromEntries(hosts),lines:lines.size,tokens:tokens.size,planned,
  visitorPairs:new Set(pairs.map(String)).size,visitors:visitors.length,observed:inventory.counts.bodies.map(n=>fraction(n,inventory.counts.unique)),wash:'parked:6258',
  grt:{counts:grt,source:source.replace('vehicle-catalogue','grt-bus-fleet'),status:'chosen simulation roster, 259 active plus heritage',
    pilot:'https://www.grt.ca/alerts-and-detours/posts/grt-unveils-first-electric-bus/',date:'2024-01-30',
    electricRoofM:[3.30,3.2512],selected:'metric',xdBumperLengthM:12.50},
  source,date:'2026-12-25',shares:'Inferred local stock and separate fleets. Equal subtypes then lines. Visitors are observed listing frequencies.',
  estimates:'Specialist defaults in WHL m, kg, cents, mL or Wh. Legacy visitor dimensions use presentation shell. No solver authority.',
  excluded:['student-design-team-vehicles: requires custom owner ID, donor and measured design'],
  countyScale:{passenger:369452,commercial:64041,motorcycle:11086,moped:9,bus:551}}
 return immutable({...prior,release:3,rows,report,fleet:{...prior.fleet!,planned:planned.length,bound:rows.length-planned.length}})
}
