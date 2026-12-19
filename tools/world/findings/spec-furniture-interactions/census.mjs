// Count the calls made by actual room builds, including conditional placements.
import {registerHooks} from 'node:module'
import {readFileSync,readdirSync} from 'node:fs'
const fixtures=globalThis.furnitureCensus={coolers:0,doors:0,sinks:0,cupboards:0}
registerHooks({load(url,context,next){
 const use=url.endsWith('/src/takeout.ts')?['beverage','coolers++;globalThis.furnitureCensus.doors+=n']:
   url.endsWith('/src/west-grebel-lobby.ts')?['kitchenette','sinks++;globalThis.furnitureCensus.cupboards+=2*Math.round(w/.535)']:null
 if(!use)return next(url,context)
 const source=readFileSync(new URL(url),'utf8').replace(new RegExp('export function '+use[0]+'\\([^)]*\\)\\{'),'$&\n globalThis.furnitureCensus.'+use[1]+';')
 return {format:'module-typescript',source,shortCircuit:true}
}})
const {venues,interior,site}=await import('../../../../tests/world.mjs')
const {storeys}=await import('../../../../src/levels.ts')
const points=a=>[...new Set([...a.points.cells.values()].flat())]
const exterior=points(site)
const seats=a=>a.filter(p=>p.seat!==undefined).length
let floors=0,inside=0,shop=0,tvs=0,shops=0,max=0
for(const l of venues)for(const n of storeys(l)){
 const r=interior(l,n),ps=points(r.activity),s=seats(ps)
 floors++
 inside+=s
 if(l.b.shop){shops++;shop+=s}
 tvs+=ps.filter(p=>p.label==='Turn on the TV').length
 max=Math.max(max,s)
}
const dependents=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f))).filter(x=>x.deps?.includes('furniture-interactions')).length
console.log({exterior:exterior.length,seats:seats(exterior),floors,inside,shops,shop,tvs,max,dependents})
console.log(fixtures)
