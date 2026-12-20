import type {Residents} from '../resident-model/index.ts'
import {languageKey,type Assignment,type Facts} from './cast.ts'
import type {Take} from './library.ts'

function counts(){
  const rows=new Map<string,number>()
  return {add(key:string){rows.set(key,(rows.get(key)??0)+1)},read:()=>Object.fromEntries([...rows].sort())}
}

// Called on demand only. A roster page describes casting possibilities, never
// infers a performance from a language or forces the rest of town into memory.
export function inventory(residents:Residents,cast:(id:string)=>Assignment,ids:Iterable<string>,
  takes:readonly Take[],reference:boolean){
  const sources=counts(),cities=counts(),bands=counts(),keys=counts(),sizes=counts(),memberships=counts()
  const inferred=counts(),supported=counts(),available=counts(),missing=counts(),reasons=counts()
  const pairs=new Set<string>(),performers=new Set<string>(),accents=new Set<string>()
  for(const t of takes){
    if(reference)continue
    performers.add(JSON.stringify([t.rights.performer,t.rights.synthesis]))
    for(const p of t.score.phrases){
      pairs.add(JSON.stringify([t.persona,p.language]))
      accents.add(JSON.stringify([p.language,p.language===t.language?t.accent:t.rights.languages?.[p.language]]))
    }
  }
  const homes=new Map<string,string>()
  let people=0
  for(const id of new Set(ids)){
    const p=residents.get(id)
    if(!p){reasons.add('unknown resident');continue}
    people++
    const a=cast(id),f=residents.fact(id,'population-synthesis','casting') as Facts|undefined
    let source='town'
    if(id.startsWith('['))try{
      const [namespace]=JSON.parse(id)
      if(typeof namespace==='string')source=namespace
    }catch{source='other'}
    sources.add(source)
    if(!homes.has(p.household))homes.set(p.household,residents.household?.(p.household)?.city??'unknown')
    cities.add(homes.get(p.household)!)
    if(a.reason)reasons.add(a.reason)
    if(a.key)keys.add(a.key)
    if(a.band)bands.add(a.band)
    if(!f?.voiceKey)inferred.add('voiceKey')
    if(!f?.gender)inferred.add('gender unspecified')
    if(!f?.accentByLanguage?.en)inferred.add('local English')
    if(!f?.style)inferred.add('style')
    if('fallback' in p&&Array.isArray(p.fallback))for(const field of ['age','languages'])
      if(p.fallback.includes(field))inferred.add(field)
    const languages=new Set(p.languages.map(languageKey))
    sizes.add(String(languages.size))
    for(const language of languages){
      memberships.add(language)
      if(!a.languages.includes(language)){reasons.add('unsupported language');missing.add(language);continue}
      supported.add(language)
      if(pairs.has(JSON.stringify([a.key,language])))available.add(language)
      else {missing.add(language);reasons.add('no cleared take')}
    }
  }
  return {people,sources:sources.read(),cities:cities.read(),bands:bands.read(),byCast:keys.read(),
    sizes:sizes.read(),memberships:memberships.read(),inferred:inferred.read(),supported:supported.read(),
    available:available.read(),missing:missing.read(),reasons:reasons.read(),clearedVoices:performers.size,
    reviewedAccents:accents.size,clearedPairs:pairs.size,clearedTakes:reference?0:takes.length}
}
