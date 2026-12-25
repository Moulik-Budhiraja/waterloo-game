// From source with Node 24. Pass the file produced by tools/things/furniture-interactions/coverage.mjs.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {load} from '../../wishlist.mjs'
import {createInventory,itemId} from '../../../../src/things/inventory-and-ownership/index.ts'
import {recipes} from '../../../../src/things/food-and-drink-items/catalogue.ts'
import {range} from '../../../../src/things/pick-up-and-hold/geometry.ts'
const read=f=>JSON.parse(readFileSync(f))
const survey=read(process.argv[2])
console.log('interior levels',survey.length-1,'levels with cupboards',survey.filter(r=>r.roles['cupboard-L']||r.roles['cupboard-R']).length)
console.log('stations',survey.reduce((tot,r)=>{
  for(const [k,n] of Object.entries(r.roles))tot[k]=(tot[k]??0)+n
  return tot
},{}))
console.log('RSH',survey.find(r=>r.building===440380006&&r.level===1))
console.log('consumers',load().filter(w=>w.deps.includes('kitchenware-and-pantry')).map(w=>w.id))
console.log('installed', ['room-furnishing-generator','kitchens-generator','container-contents','dining-rooms-generator',
  'furniture-asset-contract','inventory-and-ownership','food-and-drink-items','pick-up-and-hold'].filter(k=>existsSync('src/things/'+k+'/thing.ts')))
const h=read('public/assets/population.json').households
const sum=fn=>h.reduce((n,x)=>n+fn(x.members.length,x.incomeBand),0)
console.log('population, not room placements',h.length,h.filter(x=>x.home!=null).length,sum(n=>n),[1,2,3,4,5,6].map(i=>sum(n=>+(n===i))))
console.log('band counts', [0,1,2,3,4,5].map(i=>sum((n,b)=>+(b===i))))
console.log('requested settings, mugs, tins, dry, cookware',sum(n=>n>6?n:Math.min(6,Math.max(4,2*n))),sum(n=>n+2),sum(n=>2+n),sum(n=>Math.min(n+4,10)),sum((n,b)=>[2,2,3,3,5,5][b]))
const mm=v=>v.toArray().map(n=>Math.round(n*10000)/10)
for(const model of ['sink','fridge','drawer','stove']){
  const data=readFileSync('public/assets/'+(model==='sink'?'':'things/furniture-interactions/')+model+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')
  scene.updateMatrixWorld(true)
  scene.traverse(o=>{
    if(!/^(Stack_|WashPlate|Mug|Sponge|Wall|Dish|Lid|Shelf|Runner|Tray|Pan|Handle|Element|Back|Leaf)/.test(o.name))return
    const box=new Box3().setFromObject(o,true)
    console.log(model,o.name,mm(box.getSize(new Vector3())),mm(box.min),mm(box.max))
  })
}
// Isolated proposals with live Inventory and catalogue. No renderer or reach implied.
const batch=['tin-1','tin-2','tin-3','tin-4'].map(k=>recipes.find(r=>r.key===k))
const cabinet=itemId('test','cabinet'),first=itemId('test','0')
function fixture(width=76,mass=1772,count=4){
  const graph=createInventory()
  const row={inside:[340,160,100],opening:[width,160,100],count,grams:mass,volume:340*160*100,rotations:[0]}
  graph.register('test',1,{units:[
    {key:'cabinet',owner:'home',def:{kind:'store',fixed:true,size:[380,200,140],mass:4000,bins:{row}},
      place:{anchor:'wall',city:'Kitchener',room:'test',level:0,xyz:[0,0,0],q:[0,0,0,1]}},
    ...batch.map((r,i)=>({key:String(i),owner:'home',permitted:['player'],place:{parent:cabinet,slot:'row',position:String(i)},
      def:{kind:'tin',size:r.size,mass:r.tare+r.net}}))
  ]})
  return graph
}
assert.throws(()=>fixture(75),/size/)
assert.throws(()=>fixture(76,1771),/capacity/)
assert.throws(()=>fixture(76,1772,3),/capacity/)
const graph=fixture()
assert.equal(graph.load(cabinet).row.mass,1772)
assert.equal(graph.load(cabinet).row.volume,2587648)
console.log('sealed tin row',graph.load(cabinet).row)
const q={actor:'player',producer:'test',serial:1,expected:{},minute:720,changes:[{id:first,kind:'hold'}]}
const plan=graph.preview(q)
assert.equal(plan.status,'valid')
assert.equal(graph.commit({...q,expected:plan.expected}).status,'committed')
const restored=createInventory(JSON.parse(JSON.stringify(graph.save())))
assert.equal(restored.get(first).owner,'home')
assert.equal(restored.get(first).holder,'player')
assert.equal(restored.load(cabinet).row.mass,1329)
assert.equal(restored.load(cabinet).row.volume,1940736)
console.log('after authorised hold and reload',restored.load(cabinet).row,restored.get(first).place)
console.log('range', [.94,.941,1.6,1.601].map(d=>range(1.058,false,d)))
const {create,advance,condition}=await import('../../../../src/things/food-and-drink-items/state.ts')
const takeout=create('sample',recipes.find(r=>r.key==='takeout-1'),0,'test',1)
const cold=advance(takeout,[{until:240*60000,celsius:4}])
for(const [t,expected] of [[29,'fresh'],[30,'fading'],[60,'spent']]){
  const actual=condition(advance(cold,[{until:(240+t)*60000,celsius:21}]))
  assert.equal(actual,expected)
  console.log('takeout 240 min cold then ambient',t,actual)
}
for(const roles of [['carton','carton','tub','tub','produce','produce','produce','produce','produce','hinge','bottle','bottle','bottle','bottle'],['takeout','carton','tub']]){
  let mass=0,volume=0
  for(const form of roles){
    const r=recipes.find(x=>x.form===form)
    mass+=r.tare+r.net
    volume+=r.size.reduce((a,b)=>a*b)
  }
  console.log('full boxes',roles.length,mass,volume)
}
