// Node 24 from source. Existing data and Inventory only. All proposed gear is synthetic.
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {createResidents} from '../../../../src/things/resident-model/index.ts'
import {personalities} from '../../../../src/things/personality-traits/index.ts'
import {createInventory,itemId} from '../../../../src/things/inventory-and-ownership/index.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const read=file=>JSON.parse(readFileSync('public/assets/'+file+'.json','utf8'))
const town=read('population'),map=read('campus'),producer='tents-and-camping-gear'
const {service}=personalities(createResidents(1023,town))
const adults=town.people.filter(p=>p.age>=18&&service.has(p.id,'outdoorsy'))
const homes=new Set(adults.map(p=>p.household))
const linked=town.households.filter(h=>h.home!==null)
console.log('population, households, linked, outdoorsy adults, households, linked matches, kit items',
 town.people.length,town.households.length,linked.length,adults.length,homes.size,linked.filter(h=>homes.has(h.id)).length,homes.size*8)
const pattern=/camping|canadian tire|laurel creek conservation|bingemans|outdoor gear|mountain equipment/i
console.log('map date, blocks, shops, matching named records',map.date,map.blocks.length,map.shops.length,
 [...map.blocks,...map.shops].filter(b=>pattern.test(b.name)).map(b=>b.name))
const dir='public/assets/things/building-classification/placements/footprints/'
const cells=JSON.parse(readFileSync(dir+'manifest.json','utf8')).cells,buildings=new Map()
for(const c of cells)for(const row of parse(readFileSync(dir+c.file,'utf8')).rows)buildings.set(row.id,row)
console.log('cells, unique footprints, term hits',cells.length,buildings.size,
 [...buildings.values()].filter(r=>pattern.test(JSON.stringify(r))).map(r=>r.id))
const models=readdirSync('public',{recursive:true}).filter(p=>p.endsWith('.glb')),matches=[]
for(const path of models){
 const bytes=readFileSync('public/'+path)
 const {nodes=[]}=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
 const kit=/(^|[^a-z])(tent|camping|sleeping[-_ ]?bag|camp[-_ ]?(chair|stove|lantern)|ice[-_ ]?chest)([^a-z]|$)/i
 if(kit.test(path)||nodes.some(n=>kit.test(n.name)))matches.push(path)
}
console.log('GLBs, matching paths or nodes',models.length,matches)
console.log('consumers',load().filter(i=>i.deps.includes(producer)).map(i=>i.id))
for(const name of [producer,'laurel-creek-conservation-area','bingemans','hobby-camping','residential-lot-layout',
 'storage-and-shelving-home','hobby-and-sports-gear-home','room-furnishing-generator','shop-stock-and-assortment',
 'shop-merchandise-generator','lie-down-and-sleep','inventory-and-ownership','material-library'])
 console.log(name,existsSync('src/things/'+name+'/thing.ts'))

const place={anchor:'pad',city:'Waterloo',room:'outside',level:0,xyz:[0,0,0],q:[0,0,0,1]}
const inv=createInventory(),id=itemId(producer,'dome')
const packed={kind:'dome',size:[590,165,165],mass:4150,hands:2,use:producer}
inv.register(producer,1,{units:[{key:'dome',owner:'shop',place,def:packed}]})
let charges=0,uses=0
const ledger={source:'fixture',confirm:()=>{charges++;return 'durable'}}
function plan(changes,sale){
 const q={actor:sale?'shop':'P',producer,serial:inv.serial(producer),minute:720,changes,expected:{},...sale&&{sale}}
 const r=inv.preview(q)
 assert.equal(r.status,'valid',JSON.stringify(r))
 return {...q,expected:r.expected}
}
const sale=plan([{kind:'sell',id,place:{actor:'P',slot:'right'}}],{seller:'shop',buyer:'P',cents:15900,currency:'CAD'})
assert.equal(inv.settleSale(sale,{...ledger,confirm:()=> 'refused'}).status,'refused')
assert.equal(inv.get(id).owner,'shop')
assert.equal(inv.settleSale(sale,ledger).status,'committed')
assert.equal(inv.settleSale(sale,ledger).status,'duplicate')
assert.equal(charges,1)
assert.equal(inv.selection('P'),'fists')
assert.equal(inv.commit(plan([{kind:'hold',id}])).status,'committed')
const remove=inv.bindUse(producer,unit=>{assert.equal(unit,id);uses++})
inv.dispatch('P',()=>assert.fail('unexpected punch'))
remove()
assert.equal(uses,1)
const pitch=plan([{kind:'update',id,def:{...packed,fixed:true,size:[2743,1499,2134]},place}])
assert.equal(inv.get(id).grip,2) // A cancelled preview does not consume the item.
assert.equal(inv.commit(pitch).status,'committed')
const persisted=createInventory(inv.save())
assert.equal(persisted.get(id).def.fixed,true)
assert.equal(persisted.selection('P'),'fists')
assert.equal(inv.commit(plan([{kind:'update',id,def:packed},{kind:'hold',id}])).status,'committed')
assert.equal(inv.selection('P'),id)
console.log('sale, use, packed grip, revision',charges,uses,inv.get(id).grip,inv.get(id).revision)
const cooler=itemId(producer,'cooler'),inside=[380,300,240]
for(const mass of [2732,2733,12000,12001]){
 const trial=createInventory()
 const units=[{key:'cooler',owner:'P',place:{actor:'P',slot:'right'},def:{kind:'cooler',mass:2268,size:[457,397,311],
  bins:{main:{inside,opening:inside,volume:27360000,grams:12000,count:6,separate:true}}}},
  {key:'load',owner:'P',place:{parent:cooler,slot:'main',position:'0'},def:{kind:'test',mass,size:[100,200,100]}}]
 if(mass>12000){assert.throws(()=>trial.register(producer,1,{units}),/capacity/);continue}
 trial.register(producer,1,{units})
 const {gross,grip}=trial.get(cooler)
 console.log('payload, gross, hands',mass,gross,grip)
 assert.equal(grip,mass===2732?1:2)
}
