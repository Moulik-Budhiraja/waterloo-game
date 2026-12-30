import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {catalogue,define,family,design} from '../src/things/tables-and-chairs-home/catalogue.ts'
import {layout,room,crosses} from '../src/things/tables-and-chairs-home/layout.ts'
import {furniture} from '../src/things/furniture-asset-contract/index.ts'
const api=furniture(new AbortController().signal)
function def(m){
 const root='public/assets/things/'+family+'/'+m.model+'/'
 const raw=JSON.parse(readFileSync(root+'parts.json'))
 for(const [file,info] of Object.entries(raw.files))assert.equal(createHash('sha256').update(readFileSync(root+file)).digest('hex'),info.sha256)
 return define(api,m,raw)
}
test('all exported levels, dimensions and mass ledgers',()=>{
 for(const m of catalogue)assert.equal(def(m).data.dryGrams,m.grams)
 assert.equal(def(design('glass-1200')).data.roles.find(r=>r.id==='top').grams,17632)
})
test('side routes clear neighbouring seats in both directions',()=>{
 for(const [kind,n] of Object.entries({default:4,formal:4,study:4,counter:2,six:4,wide:6,access:3})){
  const g=layout({kind})
  assert.equal(g.usable,n)
  for(const p of g.seats){
   const d=def(design(p.name,p.era))
   const f=api.fit(d,{center:[p.x/1000,3.099,p.z/1000],rotation:p.dir>0?[0,0,0,1]:[0,1,0,0]},room(g,p,3.099))
   assert.equal(f.ok,!!p.paths.length,JSON.stringify([kind,p,f.blocking]))
   for(const {path} of p.paths)for(let i=1;i<path.length;i++)for(const b of g.blocks)
    assert(!crosses(path[i],path[i-1],{...b,w:b.w+700,d:b.d+700}))
  }
 }
})
test('boundary and failed requests preserve reservations',()=>{
 for(const [key,values] of Object.entries({knee:[349,350],height:[869,870,910,911],depth:[399,400]}))
  assert.deepEqual(values.map(n=>layout({kind:'counter',[key]:n}).usable),key==='height'?[0,2,2,0]:[0,2])
 assert.equal(layout({kind:'counter',closed:true}).usable,0)
 for(const [key,n] of [['through',900],['withdrawal',750]])assert.deepEqual([n-1,n].map(v=>layout({[key]:v}).usable),[0,4])
 assert.deepEqual(layout({age:2}).missing,['high-chair'])
 assert.equal(layout({age:2}).seats.length,3)
 assert.equal(layout({kind:'access',underside:759}).usable,0)
 assert.deepEqual([449,450].map(gap=>layout({kind:'lounge',gap}).pieces.length),[3,4])
})
test('real adult rigs reserve, sit, plant both soles and return to the side',async t=>{
 const old=globalThis.document
 t.after(()=>{globalThis.document=old})
 const {session}=await import('../src/things/tables-and-chairs-home/seating.ts')
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const {Crowd}=await import('../src/crowd.ts')
 const {createInventory}=await import('../src/things/inventory-and-ownership/index.ts')
 const {DamageModel}=await import('../src/things/damage-model/model.ts')
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
 for(const id of ['player','resident']){
  const bytes=readFileSync('public/assets/'+(id==='player'?'student':'pedestrian')+'.glb')
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const body=Crowd.prototype.createBody.call({},scene,id==='player'?-1:0).identify('furniture-fixture',id)
  for(const kind of ['default','counter','formal','study']){
   const owner=furniture(new AbortController().signal,{inventory:createInventory(),damage:new DamageModel()})
   const g=layout({kind}),defs=new Map(g.seats.map(p=>[p.id,def(design(p.name,p.era))]))
   const group=session(owner,g,defs,3.099,kind==='formal'||kind==='counter'?'Kitchener':'Waterloo','test')
   for(const seat of g.seats){
    const a=group.actor(seat,body,id)
    a.traverse()
    a.advance(100);a.input('E');a.advance(200);a.input('E');a.advance(650)
    const hit=a.inspect()
    assert(hit.occupied,JSON.stringify(hit))
    assert(hit.proof.penetration<.002&&hit.proof.thighs.every(v=>v<=.005),JSON.stringify(hit.proof))
    assert.equal(a.compete(id==='player'?'resident':'player'),'occupied')
    assert.equal(hit.trace.at(-1).time,650)
    a.advance(900);a.input('E',false);a.advance(1200);a.input('E')
    a.advance(1250);a.input('E',false);a.advance(1550)
    const exit=a.inspect()
    assert.equal(exit.phase,'idle',JSON.stringify(exit));assert.deepEqual(exit.original,exit.position)
    a.traverse(true);a.dispose()
   }
   group.dispose();owner.clear()
  }
  body.releaseRig()
 }
})

import {use,grip,valid} from '../src/things/tables-and-chairs-home/use.ts'
test('a round insert supports every corner and revokes a game once',()=>{
 const u=use(design('glass-round'))
 const q={game:'chess',seats:['N','S'],id:'board',grams:1000,w:500,d:500,x:0,z:0}
 assert(!u.claim({...q,x:10}))
 assert(u.claim(q))
 assert(!u.claim({...q,id:'cards'}))
 u.support(false);u.support(false)
 assert.equal(u.inspect().events.filter(e=>e.name==='revoke').length,1)
 assert(!u.inspect().lift)
})
test('resuming either direction keeps the original interpolation',()=>{
 const m=design('folding'),a=use(m)
 assert(a.invert(true));assert(a.fold());a.advance(1000)
 assert(a.fold());a.advance(1650);a.interrupt()
 assert.equal(a.inspect().angle,45)
 const b=use(m,a.inspect().joint)
 assert(!b.inspect().lift);assert(b.fold());b.advance(649);assert(b.inspect().angle>0)
 b.advance(650);assert.equal(b.inspect().angle,0)
 assert(!valid({...b.inspect().joint,progress:Infinity}))
 assert(!grip(8001,[950]).throwable);assert(!grip(8000,[951]).throwable)
})

import {blocksFold} from '../src/things/tables-and-chairs-home/use.ts'
test('each inverted foot path hits a midpoint cube and clears the centre',()=>{
 const l=705/Math.SQRT2,cube={x:0,y:45+l,z:0,w:10,h:10,d:10}
 assert(!blocksFold(cube))
 for(const [x,z] of [[370-l,-370],[-370,-370+l],[-370+l,370],[370,370-l]])assert(blocksFold({...cube,x,z}))
})

test('the packed envelope survives a fresh binding and release remains exclusive',async()=>{
 const {session}=await import('../src/things/tables-and-chairs-home/seating.ts')
 const {operations}=await import('../src/things/tables-and-chairs-home/operations.ts')
 const {createInventory}=await import('../src/things/inventory-and-ownership/index.ts')
 const {DamageModel}=await import('../src/things/damage-model/model.ts')
 const g=layout({single:'folding'}),defs=new Map([['piece-0',def(design('folding'))]])
 const bind=({saved={},inventory,damage}={})=>{
  const owners={inventory:createInventory(inventory),damage:new DamageModel(damage)}
  const f=furniture(new AbortController().signal,owners)
  const seats=session(f,g,defs,3.099,'Waterloo','test',saved)
  const ops=operations(f,owners,seats,{project(){}},g,'test',3.099,'Waterloo',saved,()=>{})
  return {piece:ops.pieces[0],close(){
   const snapshot=JSON.parse(JSON.stringify({inventory:owners.inventory.save(),damage:owners.damage.save(),saved}))
   ops.dispose();seats.dispose();f.clear()
   return snapshot
  }}
 }
 const a=bind()
 assert(a.piece.invert(true));assert(a.piece.fold());a.piece.advance(849)
 assert.equal(a.piece.inspect().envelope[1],750)
 a.piece.advance(1000)
 assert.equal(a.piece.inspect().envelope[1],57)
 const b=bind(a.close())
 assert.equal(b.piece.inspect().envelope[1],57)
 assert(b.piece.receipt('request',1));assert(!b.piece.fold())
 assert(b.piece.receipt('cancel',2));assert(b.piece.fold());b.piece.advance(1000)
 assert.equal(b.piece.inspect().envelope[1],750)
 b.close()
})

test('inverted bar contact fits the student palm',async t=>{
 const old=globalThis.document
 t.after(()=>{globalThis.document=old})
 const {kneel}=await import('../src/things/tables-and-chairs-home/seating.ts')
 const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
 const {Crowd}=await import('../src/crowd.ts')
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
 const bytes=readFileSync('public/assets/student.glb')
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
 const body=Crowd.prototype.createBody.call({},scene,-1).identify('fold','player')
 const miss=kneel(body,3.099,1)
 assert(miss<.005,String(miss))
 body.releaseRig()
})

import {selection,plan,generations} from '../src/things/tables-and-chairs-home/coverage.ts'
test('compatible draws advance on equality, survive filtering and exhaust backs',()=>{
 assert.deepEqual([0,.3,.7,.9,.999].map(x=>selection(2,()=>x,{era:'recent'}).table),['wood-800','laminate-800','glass-800','folding','folding'])
 assert.equal(selection(4,()=>1/3,{era:'recent'}).table,'laminate-1200')
 assert.equal(selection(4,()=>.999,{year:1969}).era,'early')
 assert.equal(selection(4,()=>.999,{year:1999}).era,'middle')
 assert.equal(new Set(selection(4,()=>0,{study:true}).chairs).size,4)
 assert.equal(new Set(selection(4,()=>.9,{study:true,formal:true}).chairs).size,1)
 assert.throws(()=>selection(4,()=>0,{compatible:['folding']}))
 assert.throws(()=>selection(2,()=>1))
})
test('one authority per communal room and no original on denial',()=>{
 const r={id:'campus',manager:'resident',city:'Waterloo',era:'recent',permitted:true,models:['wood-1200',...Array(4).fill('ladder'),'wood-coffee','wood-end','wood-end']}
 assert.equal(new Set(plan([r])[0].pieces.map(p=>p.key)).size,8)
 assert.throws(()=>plan([r,r]))
 assert.equal(plan([{...r,permitted:false}])[0].pieces.length,0)
 assert.equal(plan([{...r,manager:undefined}])[0].status,'missing-provider')
})
test('late decode, refused replacement and stopped active clock preserve the current generation',async()=>{
 const gate=generations(),events=[]
 const resource=name=>({dispose:()=>events.push(name)})
 const late=Promise.withResolvers()
 const old=assert.rejects(gate.publish('a',()=>late.promise))
 gate.advance(1000);gate.dispose()
 const next=await gate.publish('a',async()=>resource('new'))
 gate.advance(1000);late.resolve(resource('old'));await old
 assert.deepEqual(events,['old'])
 await assert.rejects(gate.publish('a',async()=>{throw Error('denied')}))
 assert.equal(gate.active.get('a'),next)
 const stalled=assert.rejects(gate.publish('a',()=>new Promise(()=>{})))
 gate.advance(1000);gate.advance(0);gate.advance(43999)
 assert.equal(gate.pending.size,1)
 gate.advance(1);await stalled
 assert.equal(gate.pending.size,0)
 await gate.publish('a',async()=>resource('retry'))
 gate.dispose();gate.dispose()
 assert.deepEqual(events,['old','new','retry'])
 assert.equal(gate.active.size,0)
})
import {occasional} from '../src/things/tables-and-chairs-home/coverage.ts'
test('optional furniture respects fit and eligible quantity boundaries',()=>{
 const draw=key=>({coffee:.8,ends:.7,console:.349}[key]??0)
 assert.deepEqual(occasional(draw,(name,slot)=>slot!=='end-0'&&name.startsWith('wood')).map(x=>x.slot),['end-1','console'])
 assert.deepEqual(occasional(()=>0,()=>false),[])
 for(const d of [0,.3,.7,.9,.999])assert.equal(layout({kind:'pair',selection:selection(2,()=>d,{era:'recent'})}).usable,2)
 assert.throws(()=>layout({kind:'pair',selection:selection(6,()=>0)}))
})
