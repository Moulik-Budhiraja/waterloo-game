import type {Profile} from './profiles.ts'

export type Identity={city?:string,id?:string,latin?:string|null,common?:string|null,type?:0|1|2}
const normalize=(s?:string|null)=>(s??'').trim().replace(/\s+/g,' ').toLowerCase().replace(/\bgingko\b/g,'ginkgo')
const uncertain=(s:string)=>!s.includes(' ')||/\b(cf|var|species|unknown)\.?$|\bcf\./.test(s)

export function identities(profiles:ReadonlyMap<string,Profile>){
  const aliases=new Map<string,string|null>()
  for(const {key,name,aliases:names} of profiles.values()){
    for(const alias of [name,...names]){
      const id=normalize(alias)
      aliases.set(id,aliases.has(id)&&aliases.get(id)!==key?null:key)
    }
  }
  return ({id,latin,common,type}:Identity)=>{
    const scientific=normalize(latin),vernacular=normalize(common)
    const normalized=id&&profiles.has(id)?id:undefined
    const taxon=aliases.get(scientific),label=aliases.get(vernacular)
    const key=normalized||taxon||label
    const evidence=normalized?'inventory':taxon?'latin':label?'common':type!==undefined?'type':'default'
    const conflict=!!(taxon&&label&&taxon!==label)
    const reason=!key?'unidentified':!normalized&&scientific&&uncertain(scientific)?'uncertain taxon':null
    return Object.freeze({key:key||(type===2?'evergreen':'deciduous'),evidence,conflict,reason,inferred:!!reason})
  }
}
