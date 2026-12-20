import {seed,type Residents} from '../resident-model/index.ts'
import {validate} from '../feature-modules/storage.ts'

export type Band='child'|'teen'|'adult'|'senior'
export type Profile=Readonly<{id:string,age?:number,languages:readonly string[],personality:{resolve:number,interest:number}}>
export type Facts=Readonly<{voiceKey?:string,gender?:string,accentByLanguage?:Readonly<Record<string,string>>,style?:string}>
export type Role=Readonly<{key:string,band:Band,gender?:string,style:string,languages:Readonly<Record<string,string>>}>
export type Assignment=Readonly<{id:string,key?:string,band?:Band,style?:string,accent?:string,
  languages:readonly string[],reason?:string}>
type Save={table:number,pins:[string,string][]}
const valid=(x:unknown):x is string=>typeof x==='string'&&!!x.trim()
export function accepts(value:unknown):value is Save{
  try{
    validate(value)
    const v=value as Save
    return Object.keys(v).sort().join()==='pins,table'&&v.table===1&&Array.isArray(v.pins)&&
      v.pins.every(a=>Array.isArray(a)&&a.length===2&&a.every(valid))&&new Set(v.pins.map(a=>a[0])).size===v.pins.length
  }catch{return false}
}

// Slots describe casting directions, not recordings or accent reviews. Released
// tables are append-only by revision. Missing deliveries never change this set.
const bands:Band[]=['child','teen','adult','senior']
export const table:readonly Role[]=Object.freeze(bands.flatMap(band=>
  ['local','cmn','ar','hi','es','pa','sr','ro','fr'].flatMap(en=>
    ['measured-reserved','measured-engaged','firm-reserved','firm-engaged'].flatMap(style=>
      ['A','B','C','D'].map(letter=>Object.freeze({
        key:band==='adult'&&en==='local'&&style==='measured-engaged'?letter:[band,en,style,letter].join('/'),
        band,style,languages:Object.freeze({en,fr:'local',cmn:'local',ar:'local',hi:'local',es:'local',pa:'local',sr:'local',ro:'local',
          pt:'local',de:'local',ko:'local',yue:'local','pa-Guru':'local','sr-Cyrl':'local','sr-Latn':'local'})
      }))))))
// Legacy walkers, riders and generated roles use the long English label.
// Keep the provider's ordering and exact tags for all other language keys.
export const languageKey=(key:string)=>key==='English'?'en':key
export function select(p:Profile,f:Facts={},roles:readonly Role[]=table,pin?:string):Assignment{
  const {age,id,personality:{resolve,interest}}=p
  const unavailable=(reason:string):Assignment=>Object.freeze({id,key:pin??f.voiceKey,languages:Object.freeze([]),reason})
  if(age===undefined||!Number.isSafeInteger(age)||age<0)return unavailable('invalid age')
  const band=bands[age<13?0:age<18?1:age<65?2:3]
  const style=(resolve<.5?'measured':'firm')+(interest<.5?'-reserved':'-engaged')
  const accent=f.accentByLanguage?.en??'local'
  const pinned=pin??f.voiceKey
  const languages=[...new Set(p.languages.map(languageKey))]
  const matches=(role:Role)=>languages.map(lang=>Object.hasOwn(role.languages,lang)&&
    (f.accentByLanguage?.[lang]===undefined||role.languages[lang]===f.accentByLanguage[lang]))
  let choices=roles.filter(r=>r.band===band&&r.languages.en===accent&&(!r.gender||r.gender===f.gender)&&
    (pinned===undefined||r.key===pinned))
  if(!choices.length)return unavailable(pinned?'unavailable pin':'unavailable profile')
  const ranks=choices.map(r=>matches(r))
  const best=ranks.map(row=>row.filter(Boolean).length).reduce((a,b)=>Math.max(a,b))
  const prefer=(test:(r:Role)=>boolean)=>{
    const yes=choices.filter(test)
    if(yes.length)choices=yes
  }
  choices=choices.filter((_,i)=>ranks[i].filter(Boolean).length===best)
  for(let i=0;i<languages.length;i++)prefer(r=>matches(r)[i])
  if(f.gender)prefer(r=>r.gender===f.gender)
  prefer(r=>r.style===(choices.some(c=>c.style===f.style)?f.style:style))
  const keys=[...new Set(choices.map(c=>c.key))].sort()
  const key=keys[seed(id)%keys.length],chosen=choices.find(c=>c.key===key)!
  const supported=matches(chosen)
  return Object.freeze({id,key,band,accent,style:chosen.style,languages:Object.freeze(languages.filter((_,i)=>supported[i]))})
}
export function casting(residents:Pick<Residents,'get'|'fact'>,saved:unknown,checkpoint:()=>void,roles=table){
  const pins=new Map(accepts(saved)?saved.pins:[])
  const cache=new Map<string,Assignment>()
  function cast(id:string):Assignment{
    const known=cache.get(id)
    if(known)return known
    const person=residents.get(id)
    if(!person)return {id,languages:[],reason:'unknown resident'}
    const raw=residents.fact(id,'population-synthesis','casting')
    const facts:Facts=raw&&typeof raw==='object'?raw:{}
    const choice=select(person,facts,roles,pins.get(id))
    cache.set(id,choice)
    if(raw&&choice.key&&!pins.has(id)){pins.set(id,choice.key);checkpoint()}
    return choice
  }
  return {cast,save:():Save=>({table:1,pins:[...pins]}),size:()=>cache.size,ids:()=>cache.keys(),
    // Keep the original assignment when a mutable casting fact arrives.
    preserve(id:string){
      if(pins.has(id))return
      const key=cache.get(id)?.key
      if(key){pins.set(id,key);checkpoint()}
    }}
}
