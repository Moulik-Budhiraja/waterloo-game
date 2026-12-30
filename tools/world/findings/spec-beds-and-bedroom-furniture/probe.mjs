// Run with Node 24 from source. These are synthetic clearance/occupancy
// queries on the contract's test manifest, never production models or poses.
import assert from 'node:assert/strict'
import {load} from '../../wishlist.mjs'
import {chair,room,pose,box} from '../../../things/furniture-asset-contract/fixture.mjs'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {createInventory,itemId} from '../../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../../src/things/damage-model/model.ts'
const item='beds-and-bedroom-furniture'
console.log(load().filter(x=>x.deps.includes(item)).map(x=>x.id))
// Outside width, length, lying centres [x, support height] in metres.
// The crib probes profile gating and occupancy only, never infant animation.
const cases=[
  ['single',1,2,[[0,.461]]],['short',1.01,1.95,[[0,.461]]],
  ['captain',1,2,[[0,.461]]],['floor',.914,1.981,[[0,.152]]],
  ['high',1,2,[[0,.5]]],['child',.9,1.9,[[0,.32]]],
  ['crib',.75,1.4,[[0,.32]]],['day',1,2,[[0,.461]]],
  ['double',1.5,2,[[-.3375,.461],[.3375,.461]]],
  ['wide',1.6,2.1,[[-.3375,.461],[.3375,.461]]],
  ['queen',1.6,2.1,[[-.38,.461],[.38,.461]]],
  ['king',2.01,2.1,[[-.4825,.461],[.4825,.461]]],
  ['bunk',1.05,2.05,[[0,.32],[0,1.52]]],['loft',1.05,2.05,[[0,1.52]]]
]
for(const [model,w,l,places] of cases){
  const api=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
  const {asset:a,data:d}=chair()
  a.item=d.family=item
  a.model=model
  d.kind='functional'
  const top=places.at(-1)[1]
  const dims=[w,top,l]
  d.size=dims.map(m=>Math.round(m*1000))
  a.levels.forEach(level=>level.bounds=dims)
  a.parts[0].shapes=[box('outer',[0,(top-.02)/2,0],[w,top-.02,l])]
  if(model==='bunk'||model==='loft'){
    // Leave the lower berth or void open. The simple test boxes stop at
    // the bearing surfaces and do not model rails, ladder or cloth.
    a.parts[0].shapes=[box('post',[-.50,.75,-1],[.04,1.5,.04]),
      box('upper',[0,1.41,0],[w,.18,l])]
    if(model==='bunk')a.parts[0].shapes.push(box('lower',[0,.16,0],[w,.32,l]))
  }
  a.parts[1].shapes=[box('plane',[0,top-.01,0],[w,.02,l])]
  const profile=model==='crib'?'infant':model==='child'?'child':'adult'
  d.points=places.map(([x,y],i)=>{
    const id=i?'second':'first',sign=x<0||model==='bunk'&&!i?-1:1
    function socket(name,center,size=[.01,.01,.01]){
      const key=id+'-'+name
      a.sockets.push({...pose(),center,size,id:key,part:'seat'})
      return key
    }
    const pelvis=socket('pelvis',[x,y,0]),entry=[socket('entry',[sign*(w/2+.35),1,0],[.7,2,.7])]
    return {...d.points[0],id,verb:'lie',handler:'lie',profiles:[profile],socket:pelvis,entry,exit:entry,
      body:socket('body',[x,y+.28,0],[.55,.56,l]),spaces:[id],
      targets:{pelvis,facing:pelvis,head:socket('head',[x,y,-l*.35]),foot:socket('foot',[x,y,l*.4])}}
  })
  d.levels=d.levels.map(()=>structuredClone(a.sockets))
  const result=api.define(a,d)
  assert(result.ok,JSON.stringify(result.errors))
  const def=result.definition,r={...room(),instance:'probe-'+model,required:d.points.map(p=>p.id)}
  const test=(gap,wall,route)=>api.fit(def,pose(0,gap,0),{...r,route:()=>route,
    obstacles:[box('east',[w/2+.7+wall+.05,1,0],[.1,2,l])]})
  const flush=test(.001,0,true)
  assert(flush.ok,JSON.stringify(flush.reasons))
  assert(!test(.002,0,true).ok)
  assert(!test(0,-.001,true).ok)
  assert(!test(0,0,false).ok)
  let provider=true
  const h=api.bind(def,{provider:item,key:model,revision:1,owner:'H',permitted:['P','R'],
    place:{city:'Waterloo',level:0,room:'probe',anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]}},
    {room:()=>r,ready:()=>provider,dismount:()=>{}})
  const e={profile,minute:720,reach:true,level:true,stance:true,clear:true}
  const points=(evidence=e)=>api.points(h.id,'P','lie',evidence)
  assert.equal(points({...e,profile:'adult'})[0].reason,profile==='adult'?'ready':'inaccessible')
  assert.equal(points({...e,level:false})[0].reason,'blocked')
  provider=false
  assert(points().every(p=>p.reason==='inaccessible'))
  provider=true
  const tokens=[]
  for(const [i,{id:target}] of d.points.entries()){
    const actor=i?'R':'P',expected=points()[i].expected
    const {token}=api.reserve({id:h.id,actor,operation:String(i+1),producer:'probe',target,expected},e)
    assert(token)
    assert.equal(api.contact(token,{...e,actor,target,confirmed:true}).reason,'occupied')
    assert.equal(points()[i].reason,'occupied')
    tokens.push(token)
  }
  assert.equal(api.read(h.id,'H').occupants.length,places.length)
  for(const t of tokens)assert(api.release(t,'exit').ok)
  assert(points().every(p=>p.reason==='ready'))
  console.log(model,'fit and release',tokens.length,profile)
  h.release()
  api.clear()
}

// Check the proposed dresser bin in the real inventory, including reload.
// These records exercise load arithmetic and title, not garment visibility.
const inventory=createInventory(),id=itemId(item,'dresser')
const inside=[800,450,220]
inventory.register(item,1,{units:[{
  key:'dresser',owner:'H',permitted:['P'],place:{city:'Kitchener',level:0,room:'probe',
    anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1]},
  def:{kind:item,mass:50000,size:[900,840,520],hands:2,bins:{top:{
    inside,opening:inside,volume:79200000,count:24,rotations:[0],grams:10000}}}
}]})
for(const n of [0,1,2,3]){
  const provider='probe-'+n
  const size=n===3?[801,250,60]:[300,250,60]
  inventory.register(provider,1,{units:[{key:'shirt',owner:'P',place:{actor:'P',slot:'right'},
    def:{kind:'garment',mass:350,size}}]})
  const q={producer:provider,serial:1,actor:'P',minute:720,expected:{},
    changes:[{kind:'stow',id:itemId(provider,'shirt'),place:{parent:id,slot:'top',position:String(n)}}]}
  const r=inventory.preview(q)
  if(n===3){assert.equal(r.reason,'size');break}
  assert.equal(r.status,'valid')
  assert.equal(inventory.commit({...q,expected:r.expected}).status,'committed')
}
const saved=createInventory(JSON.parse(JSON.stringify(inventory.save())))
assert.equal(saved.get(id).gross,51050)
assert.equal(saved.load(id).top.volume,13500000)
assert.deepEqual(saved.contents(id).map(x=>x.owner),['P','P','P'])
console.log('dresser after reload',saved.get(id).gross,saved.load(id).top)
