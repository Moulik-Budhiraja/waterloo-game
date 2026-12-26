// Run at the synchronized source root with Node 24 or newer.
import {globSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {interior,data,venues} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {actions} from '../../../../tests/activity.mjs'
import {neighbouringSeats} from '../../../survey/seat-spacing.mjs'

const source=readFileSync('src/things/map-icon-set/campus.ts','utf8')
const icons=new Map([...source.matchAll(/\[(\d+),"(tea|dessert)","([^"]+)"\]/g)].map(m=>[+m[1],m[2]]))
const rows=[]
let floors=0
for(const l of venues)if(l.b.shop)for(const level of storeys(l)){
  floors++
  const r=interior(l,level),a=actions(r),id=l.b.id
  const products=a.filter(q=>q.product).map(q=>q.product).sort()
  const icon=icons.get(id)
  if(!icon&&!products.includes('tea')&&!/O\.Hime|Linden Square/.test(l.b.name))continue
  const seats=a.filter(q=>q.seat!==undefined).length
  rows.push({id,name:l.b.name,level,icon:icon??'review',products,seats,places:neighbouringSeats(r,.5).count})
}
const hooks=/\b(teaMachines|teaLine|teaCup|pastryCase|mithai|dessert|bingsuRoom|machiRoom|D Spot mural|D Spot sprinkles|Candy tiles|Chocolate drips|NOW TEA|Now Tea|O\.Hime|2100280106|2100330009|39606018)\b/i
const matches={}
for(const path of globSync(['src/**/*.ts','tests/**/*.mjs','tools/**/*.mjs']).sort()){
  if(path.includes('/spec-bubble-tea-and-dessert-interiors/'))continue
  const lines=[]
  readFileSync(path,'utf8').split('\n').forEach((line,i)=>{if(hooks.test(line))lines.push(i+1)})
  if(lines.length)matches[path]=lines
}
const sum=fn=>rows.reduce((n,r)=>n+fn(r),0)
console.log(JSON.stringify({blocks:data.blocks.length,shops:data.shops.length,floors,
  icons:Object.fromEntries(['tea','dessert'].map(k=>[k,[...icons.values()].filter(v=>v===k).length])),
  candidates:rows.length,distinct:new Set(rows.map(r=>r.id)).size,places:sum(r=>r.places),
  seats:sum(r=>r.seats),orders:sum(r=>r.products.length),tea:sum(r=>r.products.filter(p=>p==='tea').length),
  fourAll:data.blocks.filter(b=>/four all/i.test(b.name)).length,
  consumers:load().filter(i=>i.deps.includes('bubble-tea-and-dessert-interiors')).map(i=>i.id),rows,matches},null,2))
