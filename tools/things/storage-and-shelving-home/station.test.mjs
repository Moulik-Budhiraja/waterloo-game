import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {HomeStorage} from '../../../src/things/storage-and-shelving-home/index.ts'
import {station} from '../../../src/things/storage-and-shelving-home/station.ts'
const api=furniture(new AbortController().signal)
const svc=HomeStorage(api,JSON.parse(readFileSync('public/assets/things/storage-and-shelving-home/catalogue.json')))
const open=(k,line,saved)=>station(svc.get(k),line,svc.get('tub'),saved)
test('each well accepts exact grams but refuses the next gram on the production registration',()=>{
 let n=0
 for(const def of svc.catalogue())for(const s of def.data.stores)for(const delta of [0,1]){
  const inv=createInventory(),provider='weights',place={anchor:'test',room:'test',level:0,city:'Waterloo',xyz:[0,0,0],q:[0,0,0,1]}
  const unit=api.registration(def,{provider,key:'root',owner:'P',place,revision:1})
  inv.register(provider,1,{units:[unit,{key:'weight',owner:'P',place,def:{kind:s.types[0],size:[100,50,100],mass:s.grams+delta}}]})
  const parent=itemId(provider,'root')
  const q={producer:provider,serial:1,actor:'P',minute:720,expected:{},changes:[{kind:'stow',id:itemId(provider,'weight'),place:{parent,slot:s.id,position:'weight'}}]}
  const r=inv.preview(q)
  if(delta)assert.equal(r.reason,'capacity')
  else{
   assert.equal(r.status,'valid');assert.equal(inv.commit({...q,expected:r.expected}).status,'committed')
   assert.equal(inv.load(parent)[s.id].remaining,0);n++
  }
 }
 assert.equal(n,61)
})
test('raw storage rights and stow reject the other tenant, oversized parcel and shirt',()=>{
 const s=open('console','media'),{api,inventory,root}=s
 assert.equal(api.read(root,'R').stores.length,0)
 const e={profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true}
 for(const [kind,size,slot] of [['paperback',[681,25,110],'right'],['garment',[300,60,250],'left']]){
  const inv=open('console','media')
  inv.inventory.register(kind,1,{units:[{key:'parcel',owner:'P',place:{actor:'P',slot},def:{kind,size,mass:350}}]})
  const q={producer:kind,serial:1,minute:720,actor:'P',expected:{},changes:[{kind:'stow',id:itemId(kind,'parcel'),place:{parent:root,slot:'bay-2',position:'extra'}}]}
  assert.equal(inv.api.stow(root,'bay-2',q,e).reason,kind==='garment'?'inaccessible':'size')
  assert.equal(inv.inspect().gross,33500);inv.dispose()
 }
 assert.equal(inventory.contents(root).length,7);s.dispose()
})
test('cover, serial, custody, return and restoration',()=>{
 const s=open('console','media'),take={action:'take',target:'media-3'}
 assert(!s.command({...take,target:'media-1'}));assert(!s.command({...take,actor:'R'}))
 assert(!s.command({...take,serial:2}));assert(s.command(take));s.advanceTo(450)
 assert.equal(s.inspect().gross,33400);s.advanceTo(600)
 assert(s.command({...take,action:'return'}));s.advanceTo(1050)
 assert.equal(s.inspect().gross,33500)
 const r=open('console','media',JSON.parse(JSON.stringify(s.checkpoint())))
 assert.deepEqual(r.inspect().goods,s.inspect().goods);r.dispose();s.dispose()
})
test('competing use, stopped leaf reload and reverse',()=>{
 const s=open('china','dining'),front={action:'front',target:'bay-1'}
 assert(s.command({...front,actor:'R'}));assert(!s.command(front));s.fault('cancel')
 assert(s.command(front));s.advanceTo(650);s.fault('pane');s.advanceTo(660)
 const r=open('china','dining',s.checkpoint())
 assert(r.command(front));r.advanceTo(1310);assert(r.inspect().goods[0].exposed)
 r.advanceTo(1610);assert(r.command(front));r.advanceTo(2460);assert(!r.inspect().goods[0].exposed)
 r.dispose();s.dispose()
})
test('lost bearing, spill and irreversible gap',()=>{
 const s=open('cube','games')
 assert(s.command({action:'reserve',target:'game-0'}))
 s.hit('bay-0',99);s.hit('bay-0',1);s.hit('bay-0',1,true)
 assert.equal(s.inspect().invalidations,1);assert(!s.repair('bay-0'))
 assert(s.spill('game-0'));assert(!s.spill('game-0'))
 const r=open('cube','games',s.checkpoint());assert(r.repair('bay-0'));assert.equal(r.inspect().gross,14000)
 r.dispose();s.dispose()
})
test('physical sweep blocks a hand on close, then stops a moving panel before collision',()=>{
 const s=open('china','dining'),front={action:'front',target:'bay-1'}
 const hand={type:'box',center:[-.39,1.1,.42],rotation:[0,0,0,1],size:[.02,.02,.02]}
 assert(s.command(front));s.advanceTo(1150)
 s.obstruct([hand]);assert(!s.command(front));s.obstruct([]);assert(s.command(front))
 s.advanceTo(1600);s.obstruct([hand]);s.advanceTo(2000)
 const l=s.inspect().leaves['leaf-15']
 assert(l.fraction>.5&&l.fraction<1);assert.equal(l.to,0)
 s.obstruct([]);assert(s.command(front));s.advanceTo(3150)
 assert.equal(s.inspect().leaves['leaf-15'].fraction,0);s.dispose()
})
test('R can reserve a common approach without access to personal stock',()=>{
 const s=open('console','media'),take={action:'take',target:'media-3'}
 assert(s.command({...take,action:'reserve',actor:'R'}))
 assert(!s.command(take));s.fault('cancel')
 assert(!s.command({...take,distance:1.771}));assert(!s.command({...take,vertical:.791}))
 assert(!s.command({...take,queueMs:10000}))
 assert(s.command({...take,distance:.385}));s.advanceTo(450);assert.equal(s.inspect().gross,33500)
 s.advanceTo(451);assert.equal(s.inspect().gross,33400);s.dispose()
})
test('Blender goods occupy their approved boxes and a rotating pull follows its collision part',async t=>{
 const {loadLevel}=await import('../../../src/things/asset-pipeline/index.ts')
 const {display}=await import('../../../src/things/storage-and-shelving-home/display.ts')
 const {Box3,Vector3}=await import('three')
 t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync('public'+url)))
 const signal=new AbortController().signal
 for(const [k,line] of [['china','dining'],['console','media'],['deep','hobby'],['cube','games'],['study','student']]){
  const d=svc.get(k),level=await loadLevel(d.asset,'square',0,signal),s=open(k,line)
  const view=await display(level,svc.recipe(k),s.inspect(),svc.get('tub'),signal)
  try{
   view.update(s.inspect())
   for(const [i,g] of s.inspect().goods.entries()){
    const node=level.scene.children.at(-1).children[i],bounds=new Box3().setFromObject(node,true)
    const dims=bounds.getSize(new Vector3()).toArray().map(n=>1000*n)
    assert(dims.every((n,j)=>n<=g.size[j]+.01),g.key+' '+dims)
    assert(Math.abs(bounds.min.y-g.center[1]+g.size[1]/2000)<.001,g.key+' base '+bounds.min.y)
   }
   if(k==='china'){
    assert(s.command({action:'front',target:'bay-1'}));s.advanceTo(850)
    view.update(s.inspect())
    const box=new Box3().setFromObject(level.scene,true)
    assert(Math.abs(box.max.z-.806)<.001)
   }
  }finally{view.release();level.release();s.dispose()}
 }
})
test('all binding swatches survive Blender export',()=>{
 const bytes=readFileSync('public/assets/things/storage-and-shelving-home/goods.glb')
 const doc=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
 const swatches=new Set(doc.materials.map(m=>m.pbrMetallicRoughness.baseColorFactor.join(',')))
 assert(swatches.size>=8)
 for(const [key,n] of [['book',8],['media',8],['paperback',8],['game',4],['keepsake',4]]){
  for(let i=0;i<n;i++)assert(doc.nodes.some(o=>o.name===key+i))
 }
})
test('every assigned row has a stable original and no inferred vacant stock',()=>{
 for(const [model,line,n] of [['wall','media',7],['bench','media',7],['short','reader',12],['tall','common',6],
  ['cube','common',2],['deep','storage',1],['study','student',6],['console','vacant',0]]){
  const s=open(model,line),rows=s.inspect().goods
  assert.equal(rows.length,n);assert.equal(new Set(rows.map(g=>g.id)).size,n)
  const again=open(model,line,s.checkpoint())
  assert.deepEqual(again.inspect().goods,rows)
  s.dispose();again.dispose()
 }
})
