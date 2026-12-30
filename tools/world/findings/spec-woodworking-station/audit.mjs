// Run with Node 24 from the repository root. No streamed map or rendered assets required.
import {existsSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {products,materials,fits} from '../../../../src/things/crafting-system/catalogue.ts'
import {markers,risk,quality} from '../../../../src/things/crafting-system/rules.ts'
import {data} from '../../../../src/things/makerspace-equipment/bench.ts'
import {engWorld,engYaw} from '../../../../src/eng-plan.ts'

const family='wood-bench'
const rows=products.flatMap(p=>p.routes.filter(r=>r.families.includes(family)).map(r=>({p,r})))
const countBy=key=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
console.log({
  consumers:load().filter(t=>t.deps.includes('woodworking-station')).map(t=>t.id),
  providers:['home-workshops','garage-and-workshop-interiors','campus-maker-spaces','makerspace-equipment','tools-and-yard-equipment']
    .filter(id=>existsSync('src/things/'+id+'/thing.ts')),
  catalogue:products.length,results:new Set(rows.map(({p})=>p.id)).size,routes:rows.length,
  tools:countBy(({r})=>r.needs.map(n=>n.capability).join('+')),difficulty:countBy(({r})=>r.difficulty),
  ramp:products.filter(p=>p.id.includes('ramp')).map(p=>p.id),
  stores:data.stores.map(({types,...rest})=>({...rest,types:types.length})),
  feet:engWorld(-20.759,60.6),yaw:engYaw+Math.PI,centre:engWorld(-20.759,61.8)
})
for(const {p,r} of rows){
  if(!['wooden-spoon','corner-shelf','picture-frame','pull-along-duck','bench-dog','key-cabinet','folding-stool','axle-spacer','book-end'].includes(p.id))continue
  const stock=r.slots.map(s=>materials.find(m=>fits(s,m,m.def)))
  const d=r.difficulty,beats=markers(d)
  console.log(p.id,r.id,d,r.needs.map(n=>n.capability+n.level).join('+'),stock.map(m=>m?.id).join('+'),
    r.loss,p.def.size.join('x'),p.def.mass,stock.reduce((a,m)=>a+(m?.def.mass??0),0)-p.def.mass,
    risk(d,0,0),quality(d,0,0),beats.at(-2).time.toFixed(2),beats.at(-1).time.toFixed(2))
}
for(const id of ['hardwood-blank','hardwood-rail','softwood-board','plywood-sheet','hardwood-dowel','screw-box']){
  const {def}=materials.find(m=>m.id===id)
  console.log(id,def.mass,def.size.join('x'))
}
for(const city of ['Waterloo','Kitchener']){
  const bands=[0,0,0,0]
  for(const room of ['garage','basement'])for(let rank=0;rank<100;rank++){
    bands[rank<20?0:rank<75?1:rank<97?2:3]++
  }
  console.log(city,'chosen synthetic mix only',bands)
}
const resultSizes=rows.map(({p})=>[...p.def.size].sort((a,b)=>b-a))
const stock=rows.flatMap(({r})=>r.slots.map(slot=>materials.find(m=>fits(slot,m,m.def))))
const anchor=engWorld(-18.2,58.8)
console.log({
  wideXZ:anchor,
  largestSides:[0,1,2].map(axis=>Math.max(...resultSizes.map(s=>s[axis]))),
  heaviest:Math.max(...rows.map(({p})=>p.def.mass)),
  longestStock:Math.max(...stock.map(m=>m.def.size[0])),
  underweight:rows.filter(({p,r})=>r.slots.reduce((sum,s)=>sum+materials.find(m=>fits(s,m,m.def)).def.mass,0)<p.def.mass)
    .map(({p,r})=>p.id+'/'+r.id)
})
