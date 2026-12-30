import type {Profile} from './profiles.ts'

export type Identity={
  city?:string,id?:string,speciesKey?:string,cultivarKey?:string,latin?:string|null,common?:string|null,type?:0|1|2
}
const normalize=(s?:string|null)=>(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()
  .replace(/\bgingko\b/g,'ginkgo').replace(/[’‘]/g,"'").replace(/ × /g,' x ')
const slug=(s:string)=>normalize(s).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')
const incomplete=(s:string)=>!s.includes(' ')||/\b(cf\.|species\b|unknown\b)|^(\S+ var\.?$|broadleaf deciduous|conifer evergreen)/.test(s)
const groups=new Set(['maple','buckthorn','ash','birch','elm','oak','willow','beech','hickory','larch','spruce','pine',
  'fir','cedar','juniper','yew','hemlock','false-cypress','serviceberry','dogwood','magnolia','crabapple',
  'cherry','plum','poplar','hawthorn','mountain-ash','lilac','soft-maple','unspecified-pear','deciduous','evergreen'])

// Some survey columns agree at the less specific rank. Do not report a
// contradiction for a species paired with its genus or a named cultivar.
const compatible=new Set([
  'hedge-maple/maple','canada-serviceberry/serviceberry','white-ash/autumn-purple',
  'unspecified-pear/ornamental-pear','fastigiata-mountain-ash/oakleaf-mountain-ash',
  'tree-lilac/ivory-silk','american-elm/elm','katsura/hannas-heart','poplar/cottonwood',
  'japanese-cherry/kwanzan','common-buckthorn/buckthorn'
])

export function identities(profiles:ReadonlyMap<string,Profile>){
  const aliases=new Map<string,string|null>(),ids=new Map<string,string|null>()
  function index(table:Map<string,string|null>,name:string,key:string){
    table.set(name,table.has(name)&&table.get(name)!==key?null:key)
  }
  for(const {key,name,aliases:names} of profiles.values()){
    for(const alias of [name,...names]){
      index(aliases,normalize(alias),key)
      index(ids,slug(alias),key)
    }
  }
  // City-tree-inventory keeps a normalized species and a separate cultivar.
  // The soft maple group has no known binomial.
  ids.set('acer-soft-maple','soft-maple')
  return ({id,speciesKey,cultivarKey,latin,common,type}:Identity)=>{
    const scientific=normalize(latin),vernacular=normalize(common)
    const supplied=id||speciesKey
    const species=supplied&&(profiles.has(supplied)?supplied:ids.get(slug(supplied)))
    const cultivar=supplied&&cultivarKey&&ids.get(slug(supplied+'-'+cultivarKey))
    const normalized=cultivar||species
    const taxon=aliases.get(scientific),label=aliases.get(vernacular)
    // A genus or a qualified guess cannot outrank a precise common name.
    // Still keep its growth pattern (notably Larix) ahead of a coarse type.
    const uncertain=!!scientific&&incomplete(scientific)
    const primary=taxon&&!uncertain?taxon:undefined
    const key=normalized||primary||label||taxon
    const evidence=normalized?'inventory':primary?'latin':label?'common':taxon?'latin':type!==undefined?'type':'default'
    const agreement=taxon&&label&&(compatible.has(taxon+'/'+label)||scientific==='tilia species'&&label==='basswood')
    const conflict=!!(taxon&&label&&taxon!==label&&!agreement||
      normalized&&(taxon&&taxon!==normalized&&taxon!==species||label&&label!==normalized&&label!==species))
    let reason:string|null=null
    if(!key)reason='unidentified'
    else if(normalized){
      if(groups.has(normalized))reason='group only'
      else if(cultivarKey&&!cultivar)reason='unknown cultivar'
    }else if(uncertain)reason='uncertain taxon'
    else if(!primary&&(groups.has(key)||/\b(var|species|unknown)\b/.test(vernacular)))reason='group only'
    return Object.freeze({key:key||(type===2?'evergreen':'deciduous'),evidence,conflict,reason,inferred:!!reason})
  }
}
