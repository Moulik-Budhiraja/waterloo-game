import {immutable,roadRow,shells} from '../vehicle-framework/models.ts'
import {readCompatibility} from '../asset-pipeline/index.ts'
import {profiles,inputs} from './profiles.ts'

export const seller='vehicle-catalogue'
const base='https://github.com/Moulik-Budhiraja/waterloo-game/blob/main/'
export const source=base+'design/specs/vehicle-catalogue.md'
const date='2026-12-25'
// Pinned subset of the 25 December 2026 book. Ungraded copies use the Rise face.
const book=[
  {make:'neraku',maker:'Neraku',model:'Selki',token:'',segment:'bare',class:'car',body:'sedan'},
  {make:'oritsu',maker:'Oritsu',model:'Orune X',token:'X',segment:'X',class:'multi-purpose',body:'crossover'}
] as const
export const palette=['white','black','grey','silver','blue','red','green','beige','brown','violet'].map((name,i)=>({
  name,tickets:[28,20,16,13,9,7,4,1,1,1][i],
  srgb:['f3f4f1','181b20','797e83','c5c5c7','255180','8c151d','3c4743','cebd9e','995c43','58425e'][i]
}))
export function resolveIdentity(body:0|1,grade:''|'Rise'=''){
  const name=book[body]
  return immutable({...name,grade,face:'Rise',display:[name.maker,name.model,grade].filter(Boolean).join(' ')})
}
export function variant(body:0|1,tag:'normal'|'electric'|'worn',planned=false){
  const electric=tag==='electric',worn=tag==='worn'
  const profile=electric?'ev':body?'suv':worn?'oldsedan':'sedan'
  const grade=planned?'Rise':''
  const host=body?'utility':'sedan'
  return {id:planned?'oritsu-orune-x-2019-rise-petrol':'legacy-'+host+'-'+tag,revision:1,identityRevision:1,
    ...resolveIdentity(body,grade),
    family:planned?'compact-crossovers':'vehicle-framework',duty:'civilian',installed:!planned,
    first:planned?2019:worn?2012:2022,last:planned?2026:worn?2012:2022,year:planned?2026:worn?2012:2022,
    host:planned?null:host,asset:planned?null:{path:shells[body].path,sha256:shells[body].sha256},
    bounds:planned?[1.86,1.69,4.60]:body?[1.930,1.812,4.824]:[1.814,1.493,4.736],
    massKg:planned?1680:body?1980:1480,seats:planned?5:2,equipment:planned?[]:['front-left','front-right'],
    tag,profile,targets:profiles[profile],engineFactor:worn&&body?.8:1,
    fuel:electric?'electric':'petrol',capacity:planned?55000:electric?60000:50000,unit:electric?'Wh':'mL',
    newCents:body?3800000:2900000,usedCents:worn?749900:body?2200000:1500000,retail:planned,
    appeal:body?100:55,palette,share:{numerator:'0',denominator:'1'}}
}
export type Model=ReturnType<typeof variant>
export function legacy(){
  return ([0,1] as const).flatMap(body=>(['normal','electric','worn'] as const).map(tag=>variant(body,tag)))
}
export const positive=(n:unknown)=>Number.isSafeInteger(n)&&Number(n)>0
export function build(release:number,input:Model[]){
  if(!positive(release)||!input.length)throw Error(seller+' release')
  const rows=structuredClone(input).sort((a,b)=>a.id===b.id?a.revision-b.revision:a.id<b.id?-1:1)
  const keys=new Set<string>(),variants=new Set<string>()
  for(const r of rows){
    const check=(ok:unknown,field:string)=>{if(!ok)throw Error(seller+' '+r.id+' invalid '+field)}
    const key=r.id+'/'+r.revision
    check(!keys.has(key),'duplicate');keys.add(key)
    check(positive(r.revision)&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(r.id),'revision')
    check(positive(r.capacity)&&r.unit===(r.fuel==='electric'?'Wh':'mL'),'capacity')
    check(r.bounds.length===3&&r.bounds.every(n=>Number.isFinite(n)&&n>0),'bounds')
    check(Number.isFinite(r.massKg)&&r.massKg>0,'mass')
    check([r.newCents,r.usedCents].every(n=>positive(n)&&n<=1e12),'price')
    check(r.first<=r.year&&r.year<=r.last,'year')
    check(r.palette.length&&new Set(r.palette.map(p=>p.srgb)).size===r.palette.length,'palette')
    const body=r.make==='oritsu'?1:0
    check(['normal','electric','worn'].includes(r.tag),'tag')
    check(r.installed||body===1&&r.tag==='normal','planned')
    const expected=variant(body,r.tag,!r.installed)
    const branch=expected.id+'/'+r.revision
    check(!variants.has(branch),'overlap');variants.add(branch)
    if(r.installed){
      const def=roadRow(body)
      check(r.asset?.sha256===def.sha256&&r.asset.path===def.asset,'digest')
      readCompatibility({version:1,files:shells},def.asset,def.sha256)
      check(r.seats===def.places.length,'seats')
      def.bounds.forEach((n,i)=>check(Math.abs(r.bounds[i]*1000-Math.round(n*1000))<=1,['width','height','length'][i]))
    }
    // The pinned book and mechanical fixtures are exhaustive for this release.
    for(const field of Object.keys(expected) as (keyof Model)[]){
      if(field==='revision'||field==='bounds'&&r.installed)continue
      check(JSON.stringify(r[field])===JSON.stringify(expected[field]),field)
    }
  }
  return immutable({schema:1,release,rows,inputs,date,provenance:{
    identity:{url:base+'design/specs/fictional-vehicle-makes.md',status:'chosen'},
    geometry:{url:base+'src/road-contact.ts',status:'measured',unit:'m WHL',conversion:'double road half extents, roof unchanged',
      halfWidth:[.907,.965],roof:[1.493,1.812],halfLength:[2.368,2.412],
      comparison:{url:base+'tools/vehicles.py',high:[1.473,1.772],basis:'body profile, not the installed envelope'}},
    wornUsed:{url:base+'src/fleet-market.ts',date:'2026-12-17',status:'inferred',unit:'CAD',
      sample:52,middleAsks:[7499,7499],conversion:'median × 100'},
    energy:{url:base+'src/things/vehicle-framework/condition.ts',status:'measured',unit:'mL or Wh'},
    defaults:{url:source,status:'chosen',unit:'CAD × 100, kg, appeal points, paint tickets',year:'inferred'},
    targets:{url:base+'design/specs/vehicle-handling-physics.md',status:'chosen',unit:'reference profiles only'}
  }})
}
export type Bundle=ReturnType<typeof build>
export async function digestOf(bundle:object){
  const bytes=new TextEncoder().encode(JSON.stringify(bundle))
  return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('')
}
