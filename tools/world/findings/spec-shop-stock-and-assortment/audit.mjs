// Run from source with Node. Only count distinct physical action points per room.
import {data,plan,venues,interior,site} from '../../../../tests/world.mjs'
import {actions} from '../../../../tests/activity.mjs'
import {storeys} from '../../../../src/levels.ts'
import {load} from '../../wishlist.mjs'
const shops=plan.layouts.filter(l=>l.b.shop)
const outside=[...new Set([...site.points.cells.values()].flat())].filter(q=>q.product)
const points=[]
let levels=0
for(const l of venues)for(const n of storeys(l)){
  const r=interior(l,n)
  levels++
  for(const q of actions(r))if(q.product)points.push({id:l.b.id,name:l.b.shop??l.b.ref,marked:!!l.b.shop,level:n,product:q.product,label:q.label})
}
const count=rows=>new Set(rows.map(p=>p.id)).size
const marked=points.filter(p=>p.marked)
const consumers=load().filter(i=>i.deps.includes('shop-stock-and-assortment')).map(i=>i.id).sort()
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
console.log(JSON.stringify({date:data.date,shopRows:data.shops.length,marked:shops.length,unique:count(data.shops),visited:shops.filter(l=>l.b.visit).length,
  exterior:tally(outside,p=>p.product),venues:venues.length,levels,indoorPoints:points.length,indoorBuildings:count(points),inShops:marked.length,shopsWithProduct:count(marked),
  remaining:shops.filter(l=>!marked.some(q=>q.id===l.b.id)).map(l=>l.b.shop),products:tally(points,p=>p.product),other:tally(points.filter(p=>!p.marked),p=>p.name),
  witness:marked.filter(p=>p.id===39606058),direct:consumers.length,consumers},null,2))
