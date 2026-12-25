// Run with Node 24 in the source root. These are demand counts and synthetic
// compatibility probes. No rooms, posed hands or production items are created.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {createInventory,itemId} from '../../../../src/things/inventory-and-ownership/index.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
const id='toys-and-kids-items'
const {people,households}=JSON.parse(readFileSync('public/assets/population.json'))
const groups=Object.groupBy(people,p=>p.household)
const count=(lo,hi)=>people.filter(p=>lo<=p.age&&p.age<=hi).length
const homes=n=>households.filter(h=>groups[h.id].some(p=>p.age<n))
const ages=[[0,2],[3,12],[13,17],[4,7],[8,12],[13,13],[14,17],[4,17],[3,7],[8,13]]
const base=homes(13).length+homes(3).length+2*count(0,2)+10*count(3,12)+count(4,17)
console.log({noOptional:base,allOptional:base+count(3,17)+count(4,17)})
console.log({people:people.length,households:households.length,
  under18:homes(18).length,under13:homes(13).length,linked:homes(18).filter(h=>h.home!=null).length,
  ages:ages.map(([lo,hi])=>[lo,hi,count(lo,hi)]),maxChildren:Math.max(...homes(18).map(h=>groups[h.id].filter(p=>p.age<18).length)),
  consumers:load().filter(i=>i.deps.includes(id)).map(i=>i.id),
  installed:[id,'room-furnishing-generator','bedrooms-generator','storage-and-shelving-home','furniture-asset-contract',
    'inventory-and-ownership','held-props-and-grips','container-contents'].filter(x=>existsSync('src/things/'+x+'/thing.ts'))})
for(const [file,name] of [['loads-qa','Stroller'],['pack-student','']]){
  const bytes=readFileSync('public/assets/things/held-props-and-grips/'+file+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
  const root=name?scene.getObjectByName(name):scene
  assert(root)
  console.log(file,name,new Box3().setFromObject(root,true).getSize(new Vector3()).toArray())
}
const store=(inside,count,grams)=>({inside,opening:inside,volume:inside.reduce((a,b)=>a*b),count,grams,rotations:[0],separate:true})
const floor=x=>({city:'Waterloo',level:0,room:'home',anchor:'floor',support:'floor',xyz:[x,0,0],q:[0,0,0,1]})
const shelf=itemId(id,'case'),bag=itemId(id,'bag')
const low=store([760,240,360],12,5000)
const inv=createInventory()
const unit=(key,kind,size,mass,place,extra={})=>({key,owner:'C',permitted:['P'],place,def:{kind,size,mass,...extra}})
const on=(slot,i)=>({parent:shelf,slot,position:String(i)})
inv.register(id,1,{units:[
  unit('case','case',[800,600,400],18000,floor(0),{bins:{bottom:low,top:low}}),
  ...[0,1,2].map(i=>unit('car'+i,'train',[150,90,80],130,on('bottom',i))),
  unit('fox','animal',[220,210,160],200,on('bottom',3)),
  ...Array.from({length:6},(_,i)=>unit('cube'+i,'block',[60,60,60],100,on('top',i))),
  unit('bag','pack',[250,330,140],350,floor(2),{socket:'back',hands:2,bins:{main:{...store([210,280,100],6,3000),rotations:[0,1,2,3,4,5]}}})
]})
const restored=createInventory(JSON.parse(JSON.stringify(inv.save())))
assert.equal(restored.get(shelf).gross,19190)
assert.equal(restored.load(shelf).bottom.volume,10632000)
assert.equal(restored.load(shelf).top.volume,1296000)
console.log('case',restored.get(shelf).gross,restored.load(shelf))
const cube=itemId(id,'cube0')
const req=(serial,changes)=>({actor:'P',minute:720,producer:id,serial,changes,expected:{}})
const move=q=>{
  const plan=restored.preview(q)
  assert.equal(plan.status,'valid',JSON.stringify(plan))
  const input={...q,expected:plan.expected}
  assert.equal(restored.commit(input).status,'committed')
  assert.equal(restored.commit(input).status,'duplicate')
}
move(req(1,[{id:cube,kind:'hold',holder:null}]))
move(req(2,[{id:cube,kind:'stow',place:{parent:bag,slot:'main',position:'first'}}]))
const again=createInventory(JSON.parse(JSON.stringify(restored.save())))
assert.equal(again.get(bag).gross,450)
assert.equal(again.get(shelf).gross,19090)
assert.equal(again.contents(shelf).length,9)
assert.equal(again.contents(bag)[0].id,cube)
console.log('after transfer and reload',again.get(bag).gross,again.get(shelf).gross,again.load(bag))
// The authority for a hold on another owner's shelf has to be the provider.
// Confirm a refusal and verify that taking the loaded pack keeps both titles.
const foreign={...req(1,[{id:itemId(id,'cube1'),kind:'hold',holder:null}]),producer:'outsider'}
assert.equal(again.preview(foreign).reason,'authority')
const take={...req(3,[{id:bag,kind:'take',holder:null,case:'lost-pack',location:'entry',
  place:{actor:'R',slot:'right'}}]),actor:'R'}
const plan=again.preview(take)
assert.equal(plan.status,'valid',JSON.stringify(plan))
assert.equal(again.commit({...take,expected:plan.expected}).status,'committed')
const end=createInventory(JSON.parse(JSON.stringify(again.save())))
assert.equal(end.get(bag).grip,2)
for(const key of [bag,cube]){
  const row=end.get(key)
  assert.equal(row.owner,'C')
  assert.equal(row.holder,'R')
  assert.deepEqual(row.thefts,['lost-pack'])
}
console.log('taking after reload',end.get(bag).grip,'hands, both titles preserved')
