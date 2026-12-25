// Node 24 from source. Synthetic outer shells and one open media store.
// No claim of art, physical hand fit, reachable stances or household counts.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {chair,room,pose,box} from '../../../things/furniture-asset-contract/fixture.mjs'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {createInventory,itemId} from '../../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../../src/things/damage-model/model.ts'

const item='storage-and-shelving-home'
console.log('consumers',load().filter(x=>x.deps.includes(item)).map(x=>x.id))
console.log('installed', [item,'furniture-asset-contract','material-library','room-furnishing-generator',
  'bedrooms-generator','living-and-family-rooms-generator','dining-rooms-generator','container-contents',
  'books-media-and-paper','home-electronics'].filter(id=>existsSync('src/things/'+id+'/thing.ts')))
// X,Y,Z in mm. For wall boards use a horizontal test support at local zero.
// Add a conservative working distance in front of both china case sizes.
const rows=[
  ['tall',800,2020,280],['short',800,1060,280],['cube',765,765,390],
  ['low',800,600,400],['study',700,25,220],['display',600,25,250],
  ['console',1440,700,400],['bench',1200,380,400],['wall',2240,2000,400],
  ['china',1200,1980,420,632],['narrow',800,1800,360,432],
  ['shoe',580,170,270],['boot',580,170,360],['tub',560,280,390],
  ['wire',920,940,360],['deep',920,940,460]
]
for(const [model,X,Y,Z,offset=0] of rows){
  const inventory=createInventory(),api=furniture(new AbortController().signal,{inventory,damage:new DamageModel()})
  const {asset:a,data:d}=chair()
  a.item=d.family=item
  a.model=model
  d.kind='functional'
  d.size=[X,Y,Z]
  const [w,h,z]=d.size.map(n=>n/1000)
  for(const l of a.levels)l.bounds=[w,h,z]
  a.parts[0].shapes=[box('outer',[0,(h-.01)/2,0],[w,h-.01,z])]
  a.parts[1].shapes=[box('board',[0,h-.005,0],[w,.01,z])]
  d.dryGrams=32000
  for(let i=0;i<2;i++){a.parts[i].mass=16;d.roles[i].grams=16000}
  const front=z/2+offset/1000
  for(const s of a.sockets){
    if(s.id.startsWith('foot'))s.center=[Math.sign(s.center[0])*w/2,0,Math.sign(s.center[2])*z/2]
    if(s.id==='seat')s.center=[0,h,z/2]
    if(['approach','body'].includes(s.id)){s.center=[0,1,front+.35];s.size=[.7,2,.7]}
  }
  d.points=[{...d.points[0],id:'access',verb:'use',handler:'access',
    targets:{hand:'seat',stance:'approach',facing:'seat'}}]
  if(model==='console'){
    d.points[0].store='bay'
    const inside=[680,260,340]
    d.stores=[{id:'bay',anchor:'left',point:'access',closure:'open',lock:null,
      inside,opening:inside,count:16,grams:12000,volume:680*260*340,rotations:[0],
      types:['media','paperback','hobby']}]
  }
  d.levels=d.levels.map(()=>structuredClone(a.sockets))
  const res=api.define(a,d)
  assert(res.ok,JSON.stringify(res.errors))
  const r={...room(),instance:model,required:['access']}
  const fits=(gap,shift,exit)=>api.fit(res.definition,pose(0,gap,0),{...r,
    route:(_,__,side)=>side==='entry'||exit,
    obstacles:[box('wall',[0,1,front+.75+shift],[3,2,.1])]}).ok
  assert(fits(.001,0,true))
  assert(!fits(.002,0,true))
  assert(!fits(0,-.001,true))
  assert(!fits(0,0,false))
  if(model==='console'){
    let ready=true,contacts=0
    const h=api.bind(res.definition,{provider:item,key:model,revision:1,owner:'H',permitted:['P','R'],
      place:{city:'Kitchener',room:'lounge',level:0,anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}},
      {room:()=>r,ready:()=>ready,perform:()=>{contacts++;return true},dismount:()=>{}})
    const e={profile:'adult',minute:720,reach:true,level:true,stance:true,clear:true}
    const query=(actor,patch={})=>api.points(h.id,actor,'use',{...e,...patch})[0]
    for(const flag of ['level','reach','clear','stance'])assert.equal(query('P',{[flag]:false}).reason,'blocked')
    assert.equal(query('stranger').reason,'inaccessible')
    ready=false
    assert.equal(query('P').reason,'inaccessible')
    ready=true
    const reserve=(actor,operation='1')=>api.reserve({actor,id:h.id,target:'access',expected:query(actor).expected,
      operation,producer:actor},e)
    const {token}=reserve('R')
    assert(token)
    assert.equal(reserve('P').reason,'occupied')
    assert(api.release(token,'cancel').ok)
    assert.equal(query('P').reason,'ready')
    const pane=box('pane',[0,1,.33],[1.5,2,.01])
    const contact={...e,actor:'P',target:'access',confirmed:true}
    const interrupted=reserve('P','2').token
    assert.equal(api.contact(interrupted,{...contact,obstacles:[pane]}).reason,'blocked')
    assert.equal(api.contact(interrupted,contact).reason,'blocked')
    assert.equal(contacts,0)
    const media=['media',[190,15,135],100],book=['paperback',[180,25,110],250]
    const inputs=[media,media,media,media,book,book,['hobby',[220,80,160],600],
      ['paperback',[681,25,110],250]]
    for(const [i,[kind,size,mass]] of inputs.entries()){
      const producer='probe-'+i,id=itemId(producer,'goods')
      inventory.register(producer,1,{units:[{key:'goods',owner:'P',place:{actor:'P',slot:'right'},def:{kind,size,mass}}]})
      const q={producer,serial:1,actor:'P',minute:720,expected:{},
        changes:[{kind:'stow',id,place:{parent:h.id,slot:'bay',position:String(i)}}]}
      const result=api.stow(h.id,'bay',q,e)
      if(i===7){
        assert.equal(result.reason,'size')
        assert.equal(inventory.get(id).holder,'P')
        break
      }
      assert.equal(result.status,'valid')
      const grant=reserve('P','stow-'+i).token
      assert(grant)
      assert.equal(api.stow(h.id,'bay',q,e).reason,'occupied')
      assert.equal(api.contact(grant,contact).reason,'used')
      assert.equal(api.contact(grant,contact).reason,'used')
      assert.equal(contacts,i+1)
      assert.equal(api.stow(h.id,'bay',{...q,expected:result.expected},e,true).status,'committed')
    }
    inventory.register('fabric',1,{units:[{key:'shirt',owner:'R',place:{actor:'R',slot:'left'},
      def:{kind:'garment',size:[300,60,250],mass:350}}]})
    const wrong={producer:'fabric',serial:1,actor:'R',minute:720,expected:{},
      changes:[{kind:'stow',id:itemId('fabric','shirt'),place:{parent:h.id,slot:'bay',position:'8'}}]}
    assert.equal(api.stow(h.id,'bay',wrong,e).reason,'inaccessible')
    assert.equal(api.read(h.id,'P').stores.length,1)
    ready=false
    assert.equal(api.read(h.id,'P').stores.length,0)
    assert.equal(api.read(h.id,'P').grams,33500)
    ready=true
    const saved=createInventory(JSON.parse(JSON.stringify(inventory.save())))
    assert.equal(saved.get(h.id).gross,33500)
    assert.equal(saved.load(h.id).bay.volume,5345000)
    assert.deepEqual(saved.contents(h.id).map(x=>x.owner),Array(7).fill('P'))
    console.log('media after reload',saved.get(h.id).gross,saved.load(h.id).bay)
    h.release()
  }
  api.clear()
}
console.log('outer fits',rows.length,'each with 3 rejections')

// Check adjacent providers' envelope arithmetic without assuming a room exists.
const fitsWithGap=(space,load)=>space.every((n,i)=>load[i]+(i===1?5:10)<=n)
assert(!fitsWithGap([260,150,260],[300,130,310]))
assert(fitsWithGap([330,310,330],[300,290,310]))
assert(fitsWithGap([335,335,370],[280,65,270]))
assert.deepEqual([320,420].map(d=>fitsWithGap([840,360,d],[560,280,390])),[false,true])
assert.deepEqual([(1440-1230)/2,1660-(1200+705/2),1200-705/2-700],[105,107.5,147.5])
assert.equal(2*160-240,80)
const stock=createInventory(),rack=itemId('house','deep'),tub=itemId('house','tub')
const bin=(inside,grams)=>({inside,opening:inside,volume:inside.reduce((a,b)=>a*b),count:16,rotations:[0],grams})
stock.register('house',1,{units:[
  {key:'deep',owner:'H',place:{city:'Waterloo',level:0,room:'storage',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]},
    def:{kind:'rack',size:[920,940,460],mass:10500,bins:{bottom:bin([840,360,420],20000)}}},
  {key:'tub',owner:'H',place:{parent:rack,slot:'bottom',position:'left'},
    def:{kind:'tub',size:[560,280,390],hands:2,mass:1400,bins:{inside:bin([500,240,330],12000)}}},
  {key:'kit',owner:'P',place:{parent:tub,slot:'inside',position:'first'},
    def:{kind:'hobby',size:[220,80,160],mass:600}}
]})
const after=createInventory(JSON.parse(JSON.stringify(stock.save())))
assert.equal(after.get(rack).gross,12500)
assert.equal(after.get(tub).gross,2000)
assert.equal(after.load(rack).bottom.volume,61152000)
assert.equal(after.contents(tub)[0].owner,'P')
console.log('nested after reload',after.get(rack).gross,after.get(tub).gross,after.load(rack).bottom.volume)
