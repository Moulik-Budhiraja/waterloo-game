import type {Specialist} from "./specialist.ts"
import type {Legacy} from "./global.ts"
import {immutable} from '../vehicle-framework/models.ts'
import {build,legacy,positive,type Bundle,type Model} from './data.ts'
import {production,type Planned} from './production.ts'
import {published} from './manifest.ts'
import {empty,type Distribution} from './distribution.ts'
import {matrices,evidence} from './registrations.ts'

export type Entry=(Model|Planned|Specialist|Legacy)&{fleetShare?:Model["share"],shares?:Distribution,share:Model["share"]}
export type Release=Omit<Bundle,'rows'>&{rows:Entry[],report?:Record<string,unknown>,fleet?:typeof evidence & {matrices:typeof matrices,planned:number,bound:number,retired:number}}
export function fleet(rows=[...production()],weights=published):Release{
  const prior=build(2,legacy())
  const all:Entry[]=prior.rows.map(r=>({...r,shares:empty()}))
  const seen=new Set<string>()
  for(const r of rows){
    const check=(ok:unknown,field:string)=>{if(!ok)throw Error('vehicle-catalogue '+r.id+' invalid '+field)}
    const shares=weights.get(r.id)
    if(!shares||seen.has(r.id))throw Error('vehicle-catalogue '+r.id+' manifest')
    seen.add(r.id)
    check(positive(r.revision)&&positive(r.identityRevision)&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id),'identity')
    check(r.first<=r.year&&r.year<=r.last,'year')
    check(r.bounds.length===3&&r.bounds.every(n=>Number.isFinite(n)&&n>0),'bounds')
    check(positive(r.massKg)&&positive(r.seats),'mass or seats')
    check(r.stores.length&&r.stores.every(s=>positive(s.capacity)&&s.unit===(s.kind==='electric'?'Wh':'mL')),'capacity')
    check([r.newCents,r.usedCents].every(n=>positive(n)&&n<=1e12),'price')
    check(r.targets&&Object.keys(r.targets).length===44,'handling')
    check(r.palette.length&&new Set(r.palette.map(p=>p.srgb)).size===r.palette.length,'palette')
    all.push({...r,shares,share:shares.stock.share})
  }
  if(weights.size!==rows.length)throw Error('vehicle-catalogue incomplete manifest')
  all.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:a.revision-b.revision)
  return immutable({...prior,rows:all,fleet:{...evidence,matrices,planned:rows.length,bound:prior.rows.length,retired:0}})
}
