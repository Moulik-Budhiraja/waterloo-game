// Run from source with node tools/world/findings/spec-enterable-interior-runtime/audit.mjs
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const read=p=>readFileSync(p,'utf8')
const {blocks,date,shops}=JSON.parse(read('public/assets/campus.json'))
const {households}=JSON.parse(read('public/assets/population.json'))
const categories=['house','residential','apartments','terrace','detached','semidetached_house','dormitory']
const styles=['home','apartments','midrise','terrace','old','courtyard','albert']
function category(b){
 if(b.shop)return 'namedShop'
 if(b.kind==='retail')return 'retail'
 if(b.city?.style==='home')return 'home'
 if(categories.includes(b.kind))return b.kind
 if(b.kind==='yes'&&styles.includes(b.city?.style))return 'inspect'
 return 'other'
}
const groups=Object.groupBy(blocks,category)
const parts=Object.entries(groups).map(([key,a])=>[key,a.length,a.filter(b=>b.visit).length])
const all=blocks.filter(b=>category(b)!=='other')
const consumers=load().filter(i=>i.deps.includes('enterable-interior-runtime')).map(i=>i.id)
const paths=['src','tools','tests'].flatMap(dir=>readdirSync(dir,{recursive:true}).map(p=>dir+'/'+p))
 .filter(p=>/\.(mjs|ts|js|py)$/.test(p)&&!p.includes('/spec-enterable-interior-runtime/')).sort()
const patterns={
 rooms:/\b(?:Interiors|buildInterior|fullStack|(?:rooms|interiors)\.(?:live|active|load|unload|scan|enter|choose|reset|group|animate|crossing|liftAt|title))\b|\/interiors\.ts/,
 exterior:/\b(?:homeFacade|homeEntries|clearSpans|shopInterior|planEntries|currentTenant|LightPool|clearGroup)\b|\/(city-homes|city-facades|city-windows|shops|lighting|layout|physics|room|buildings)\.ts/,
 qa:/\bwalk\.(?:go|rooms|render|update|travel|freeze)\b|(?:campus|population|assembly)\.json|\/assets\/lights\//,
 state:/waterloo\.(?:city|households|atmosphere|thing)\.|oak\.care\.1|\b(?:installed|fitted|nextScan)\b/
}
const callers=Object.fromEntries(Object.keys(patterns).map(k=>[k,[]]))
for(const p of paths){const text=read(p);for(const [k,re] of Object.entries(patterns))if(re.test(text))callers[k].push(p)}
console.log(JSON.stringify({date,blocks:blocks.length,shops:shops.length,parts,candidates:all.length,unique:new Set(all.map(b=>b.id)).size,assigned:households.filter(h=>h.home!=null).length,households:households.length,consumers,callers},null,2))
