import {directory} from './directory.ts'
import {freeze,check} from '../inventory-and-ownership/index.ts'
import {municipality} from '../held-props-and-grips/municipality.ts'
import {hash} from '../material-library/catalog.ts'
import {catalogue,validRow,type Row} from '../economy/prices.ts'
import {legacy,pointId,recipes,type VenuePoint} from './catalogue.ts'

// Cold rooms and exterior kiosks are present in the first audit. A live
// room replaces its entire snapshot on import, including an empty one.
export function sources(){
 const groups=new Map<string,VenuePoint[]>()
 for(const stable of directory){
  const [building,floor,x,z,code]=stable.split('/')
  const id=Number(building),level=Number(floor),group=JSON.stringify([id,level])
  const rows=groups.get(group)??[]
  rows.push({id,level,xyz:[Number(x)/1000,0,Number(z)/1000],product:code as VenuePoint['product']})
  groups.set(group,rows)
 }
 return groups
}

export const consumers=[
 'activity-kitchener-market','cafe-and-bakery-interiors','community-meals-and-food-banks',
 'cooking-in-kitchens','eat-and-drink','event-kw-multicultural-festival','food-service-orders',
 'job-farmers-market-vendor','kitchenware-and-pantry','quick-service-restaurant-interiors','sit-down-restaurant-interiors'
] as const
export const candidates=Array.from({length:52},(_,i)=>{
 const profile=i+1
 const choices:Record<number,number[]>={2:[1,2,4],8:[3],45:[1,2,3],50:[1,2,4],52:[1]}
 return ([1,4,5,7].includes(profile)||profile>=13&&profile<=32?[1,2,3,4]:choices[profile]??[])
  .map(line=>'stock/'+profile+'/'+line)
}).flat().concat('merchandise/pop','merchandise/cabbage','merchandise/cassava')
const fits=new Map<string,string>()
for(const r of recipes)if(r.reference.profile)fits.set('stock/'+r.reference.profile+'/'+r.reference.line,r.key)
for(const [id,key] of Object.entries({
 'stock/45/1':'bottle-2','stock/45/2':'coffee-1','stock/50/1':'bar-4','stock/50/4':'bottle-4',
 'stock/52/1':'tin-1','stock/31/4':'coffee-1','stock/32/2':'short-4','stock/20/4':'bottle-1',
 'merchandise/pop':'bottle-1','merchandise/cassava':'frozen-1'
}))fits.set(id,key)
const menu=new Map(Object.entries({
 'cafe-o/tea':'coffee-3','cafe-o/beef-chili':'bowl-4','cafe-o/pesto-chicken-panini':'pressed-2',
 'cafe-o/caesar-salad':'dome-1','cafe-o/goat-cheese-salad':'dome-2','uw/coffee':'coffee-1','uw/tea':'coffee-3'
}))
export function equivalent(source:string,lot:string,id:string,approved:readonly string[]){
 check(source&&lot&&id&&approved.length===4&&new Set(approved).size===4,'explicit equivalence required')
 const rows=recipes.filter(r=>approved.includes(r.key))
 check(rows.length===4&&rows.every(r=>r.form===rows[0].form&&r.effect!=='alcohol'&&!r.raw))
 return rows[hash(source,lot,id)%4].key
}
export function census(points:VenuePoint[],rows:Row[]=catalogue,profiles=candidates){
 const offers=points.map(p=>{
  const id=pointId(p),city=municipality(p.xyz[0],p.xyz[2])
  return {id,city,...legacy(p.product,p),channel:'counter',source:'city-state',currency:'CAD'}
 })
 const economy=rows.filter(r=>['pickup','catering'].includes(r.channel)).map(r=>{
  validRow(r)
  const key=r.variant==='standard'&&menu.get(r.seller+'/'+r.product)
  return {...r,id:JSON.stringify([r.seller,r.city,r.channel,r.product,r.variant,r.unit,r.revision,r.start]),
   key:key||null,inferred:true,reason:key?'no batch':'unfitted pack or recipe',trade:false}
 })
 const stock=profiles.map(id=>({id,key:fits.get(id)??null,trade:false,inferred:true,
  source:id.split('/')[0],city:null,date:'2026-12-19',
  reason:id==='stock/8/3'?'restricted edible, no verified provider':fits.has(id)?'no branch lot':'unfitted pack or recipe'}))
 for(const a of [offers,economy,stock]){
  a.sort((x,y)=>x.id<y.id?-1:x.id>y.id?1:0)
  check(new Set(a.map(v=>v.id)).size===a.length,'duplicate source')
 }
 return freeze({offers,economy,stock,consumers})
}
