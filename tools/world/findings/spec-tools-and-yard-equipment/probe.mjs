// Node 24 from the shared source. No private household inventory is inferred.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
import {data,plan,ground,phys} from '../../../../tests/world.mjs'
import {homes,homeEntries} from '../../../../src/city-homes.ts'
import {yards,choreTime,pass} from '../../../../src/yard-life.ts'
import {waterlooSun,outlook} from '../../../../src/weather.ts'
import {createInventory,itemId,bin} from '../../../../src/things/inventory-and-ownership/index.ts'
import {load} from '../../wishlist.mjs'

console.log('consumers',load().filter(x=>x.deps.includes('tools-and-yard-equipment')).map(x=>x.id))
console.log('missing', ['residential-lot-layout','room-furnishing-generator','garage-and-workshop-interiors',
  'garden-sheds-and-outbuildings','storage-and-shelving-home','home-workshops','yard-and-driveway-work']
  .filter(x=>!existsSync('src/things/'+x+'/thing.ts')))
const rows=plan.layouts.filter(l=>homes.has(l.b.city?.style)).map(({b,edges})=>
  [b.id,edges.flatMap(e=>homeEntries(b,e)).filter(d=>d.garage).length])
console.log('home style, residential layouts, with garage, garage entries',
  data.blocks.filter(b=>b.city?.style==='home').length,rows.length,rows.filter(x=>x[1]).length,rows.reduce((s,x)=>s+x[1],0))
const c=outlook(waterlooSun(Date.UTC(2026,6,4,21,30),1050),null,'Clear')
for(const y of yards){
  const m=Array.from({length:1440},(_,minute)=>minute).filter(minute=>choreTime(y,{...c,minute}))
  console.log(y.home,y.wash?'wash':'mow',rows.find(([id])=>id===y.home)?.[1],ground.surface(y.x,y.z),
    phys.wet(y.x,y.z),m.length?[m[0],m.at(-1)+1]:[])
}
console.log('deck and hands path',pass(yards[0],yards[0].home%17))
const model=await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync('public/assets/mower.glb')).buffer,'')
const bounds=new Box3().setFromObject(model.scene,true)
console.log('legacy glb metres',bounds.min.toArray(),bounds.max.toArray(),bounds.getSize(new Vector3()).toArray())

// Same rack+tub as storage-and-shelving-home, substituting a two-grip drill.
const source='tools-probe',id=k=>itemId(source,k),rack=id('rack'),tub=id('tub'),drill=id('drill')
const floor={city:'Kitchener',level:0,room:'garage',anchor:'slab',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}
const place=(parent,slot)=>({parent,slot,position:'0'})
let inv=createInventory()
inv.register(source,1,{units:[
  {key:'rack',owner:'H',place:floor,def:{kind:'rack',size:[920,940,460],mass:10500,bins:{low:bin([840,360,420],20000,16)}}},
  {key:'tub',owner:'H',place:place(rack,'low'),def:{kind:'tub',size:[560,280,390],mass:1400,hands:2,bins:{main:bin([500,240,330],12000,16)}}},
  {key:'drill',owner:'R',place:place(tub,'main'),def:{kind:'drill',size:[240,220,85],mass:1800,hands:2}},
  {key:'push',owner:'H',place:{...floor,xyz:[3,0,0]},def:{kind:'push',size:[684,1001,1394],mass:28000,hands:2}}
]})
const reload=()=>{inv=createInventory(JSON.parse(JSON.stringify(inv.save())))}
reload()
assert.equal(inv.get(rack).gross,13700)
assert.equal(inv.load(rack).low.volume,61152000)
assert.equal(inv.load(tub).main.volume,4488000)
function attempt(actor,change,reason){
  const q={actor,producer:source,serial:inv.serial(source),minute:1050,changes:[change],expected:{}}
  const p=inv.preview(q)
  if(reason){assert.equal(p.reason,reason);return}
  assert.equal(p.status,'valid',JSON.stringify(p))
  const receipt=inv.commit({...q,expected:p.expected})
  assert.equal(receipt.status,'committed')
}
attempt('H',{kind:'hold',id:id('push')},'carried')
attempt('H',{kind:'hold',id:tub})
assert.equal(inv.get(tub).grip,2)
assert.equal(inv.get(tub).gross,3200)
attempt('H',{kind:'drop',id:tub,place:{...floor,xyz:[1,0,0]}})
attempt('P',{kind:'take',case:'tool',location:'garage',id:drill,place:{actor:'P',slot:'right'}})
reload()
assert.equal(inv.get(drill).holder,'P')
assert.equal(inv.get(drill).owner,'R')
assert.equal(inv.get(drill).thefts.length,1)
assert.equal(inv.get(tub).gross,1400)
assert.equal(inv.get(rack).gross,10500)
console.log('nested drill, lift refusal, withdrawal, drop, theft and reload passed')

for(const tag of ['shed','garage','garages'])console.log(tag,data.blocks.filter(b=>b.kind===tag).length)
const table=readFileSync('design/specs/tools-and-yard-equipment.md','utf8').split('\n')
  .filter(line=>/^\| [A-Za-z].*\| \d+ \|$/.test(line)).map(line=>line.split('|').map(s=>s.trim()))
assert.equal(table.length,18)
assert.deepEqual(table.find(r=>r[1]==='Push mower')[2].split(' × ').map(Number),[684,1001,1394])
const optional=table.filter(r=>Number(r[6])<100)
assert.equal(optional.length,16)
console.log('models, inferred per fully eligible site at low and high draws, finishes',
  table.length,table.length-1,table.length-optional.length,table.length*4*3)
console.log('straight sample cells', [500,1067,300,530].map(width=>
  Array.from({length:40},(_,j)=>(j-20)*50+25).filter(x=>x>=-width/2&&x<width/2).length))
