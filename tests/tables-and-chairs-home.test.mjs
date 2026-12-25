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
