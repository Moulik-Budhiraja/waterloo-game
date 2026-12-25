import assert from 'node:assert/strict'
import {venues,interior,site,data} from '../../../tests/world.mjs'
import {actions} from '../../../tests/activity.mjs'
import {storeys} from '../../../src/levels.ts'
import {groups} from '../../../src/things/restaurant-seating/groups.ts'
import {neighbouringSeats} from '../../survey/seat-spacing.mjs'
const floors=venues.flatMap(l=>storeys(l).map(level=>({l,level})))
function census(order){
  const rows=[]
  for(const {l,level} of order){
    const r=interior(l,level),tables=groups(r),places=tables.flatMap(t=>t.places)
    const points=actions(r),orders=points.filter(p=>p.product).length
    const count=neighbouringSeats(r,.5).count
    const other=count-places.filter(p=>p.available||p.occupied).length
    if(l.b.shop&&orders&&other)console.error(l.b.shop,level,other)
    rows.push({key:l.b.id+'/'+level,name:l.b.shop??l.b.ref,shop:!!l.b.shop,orders,count,other,tables})
  }
  rows.push({key:'outside',tables:groups(site)})
  return rows.sort((a,b)=>a.key.localeCompare(b.key))
}
const rows=census(floors)
const all=rows.flatMap(r=>r.tables)
const shop=rows.filter(r=>r.shop).flatMap(r=>r.tables)
const sum=a=>a.reduce((n,t)=>n+t.places.length,0)
console.log({date:data.date,floors:rows.length-1,all:sum(all),shop:sum(shop),patio:sum(groups(site)),groups:all.length,
  variants:Object.fromEntries(Object.entries(Object.groupBy(all,t=>t.kind)).map(([k,v])=>[k,[v.length,sum(v)]]))})
assert.deepEqual(census(floors.toReversed()),rows)
// Current campus pack is Waterloo. No independent Kitchener layout feed.
for(const items of [rows,all,all.flatMap(t=>t.places)])assert.equal(new Set(items.map(x=>x.key)).size,items.length)
const disposition=data.shops.map(s=>{
  const matches=rows.filter(r=>r.key.startsWith(s.id+'/'))
  return {id:s.id,name:s.name,reason:matches.length?'see floors':'no visitable floor',floors:matches.map(r=>r.key)}
})
assert.equal(new Set(disposition.map(x=>x.id)).size,data.shops.length)
for(const r of rows.filter(r=>r.shop)){
  assert.ok(r.other>=0)
  if(r.other)r.preserved=!r.orders?'non-service owner':r.name==='Shinwa Asian Cuisine'?'waiting chairs':
    r.name==='Linden Square'&&r.key.endsWith('/2')?'hair studio and dental reception':undefined
  assert.ok(!r.other||r.preserved,r.name)
}
for(const [name,tables] of Object.entries({shops:shop,Waterloo:all,Kitchener:[]})){
  const places=tables.flatMap(t=>t.places)
  console.log(name,{groups:tables.length,occupied:places.filter(p=>p.occupied).length,available:places.filter(p=>p.available).length,
    decor:places.filter(p=>!p.available&&!p.occupied).length,serviceBindings:places.filter(p=>p.surface?.use!==undefined).length})
}
assert.equal(sum(shop),2771)
assert.equal(sum(groups(site)),116)
assert.equal(rows.filter(r=>r.shop).reduce((n,r)=>n+r.other,0),174)
if(process.argv.includes('--out')){
  const {writeFileSync,mkdirSync,realpathSync}=await import('node:fs')
  const {resolve,sep}=await import('node:path')
  const out=resolve(process.argv[process.argv.indexOf('--out')+1])
  mkdirSync(out,{recursive:true})
  assert.ok(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
  writeFileSync(resolve(out,'coverage.json'),JSON.stringify({date:data.date,Waterloo:{disposition,rows},
    Kitchener:{rows:[],missing:'no supplied floors'},missing:['staff','stock','verified access designations']}))
}
