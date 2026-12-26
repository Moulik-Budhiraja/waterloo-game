import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import test from 'node:test'
import {BufferGeometry,Float32BufferAttribute} from 'three'
import {Faces} from '../src/things/ground-surfaces/faces.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {writeGround} from '../src/things/ground-surfaces/vertices.ts'

test('packing keeps every indexed attribute, including seams and hard edges',()=>{
 const rows=[
  [1,2,1, 0,1,0, .5,.5, 3],
  [1,2,1, 0,1,0, .5,.5, 3],
  [1,2,1, 0,1,0, .5,.5, 5],
  [1,2,1, 0,0,1, .5,.5, 3],
  [1,2,1, 0,1,0, .5,.6, 3],
  [1,2,1, -0,1,0, .5,.5, 3],
  [0,2,1, 0,1,0, .5,.5, 3],
  [0,2,1, 0,1,0, .5,.5, 3],
  [1,2,1, 0,1,0, .5,.5, 3]
 ]
 const order=[6,0,5,7,1,3,2,4,8]
 const mesh=new BufferGeometry()
 const columns=(i,n)=>rows.flatMap(row=>row.slice(i,i+n))
 const pack=ids=>writeGround(mesh,0,0,ids,columns(0,3),columns(3,3),columns(6,2),columns(8,1))
 pack(order.slice())
 const {position,normal,uv,surface}=mesh.attributes
 assert.equal(position.count,7)
 assert.equal(position.array.buffer.byteLength,7*3*4)
 assert.notEqual(mesh.index.getX(0),mesh.index.getX(3))
 for(const [i,id] of order.entries()){
  const j=mesh.index.getX(i)
  assert.deepEqual([position.getX(j),position.getY(j),position.getZ(j),normal.getX(j),normal.getY(j),
   normal.getZ(j),uv.getX(j),uv.getY(j),surface.getX(j)],rows[id].map(Math.fround))
 }
 assert.throws(()=>pack([0,1,rows.length]),/Invalid ground vertex/)
})

test('packed contacts keep insertion order, holes, adjacent support and exact tie breaks',()=>{
 const g=new BufferGeometry(),sheet=new Faces(g),pos=[],parts=[]
 function add(cell,id,rank,y,vertical=false){
  const part={id,rank,code:3,ring:[]}
  sheet.add(cell,parts.length,part)
  parts.push(part)
  pos.push(0,y,0,0,y,1,vertical?0:1,vertical?y+1:y,0)
 }
 add(0,'grass',1,0)
 add(0,'walk',2,0)
 add(-1,'stone',3,0)
 add(-256,'curb-b',1,0)
 add(-257,'curb-a',1,0)
 add(-257,'wall',1,3,true)
 add(8,'walk',2,.5)
 add(8,'walk',2,1)
 sheet.add(7,6,parts[6])
 g.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
 g.setAttribute('position',new Float32BufferAttribute(pos,3))
 const snapshot=()=>({
  cells:[...sheet.buckets.keys()].map(k=>[k,...sheet.buckets.get(k)]),
  groups:[...sheet.values()].map(faces=>faces.map(f=>f.id)),
  hits:[[0,0,0],[0,0,.5],[0,.25,.25],[8,.1,.1],[7,.1,.1],[9,.1,.1]].map(p=>sheet.locate(...p))
 })
 const expected=snapshot()
 assert.deepEqual(expected.hits.map(q=>q?.id),[4,2,1,7,6,undefined])
 sheet.seal()
 assert.deepEqual(snapshot(),expected)
 assert.equal(sheet.face(6).part,parts[6])
 assert.equal(sheet.face(7).part,parts[7])
 const result=sheet.locate(0,0,0)
 result.id=-1;result.y=9
 assert.deepEqual(sheet.locate(0,0,0),expected.hits[0])
 assert.equal(sheet.locate(8,.1,.1).y,1)
 assert.equal(sheet.locate(7,.1,.1).y,.5)
 assert.throws(()=>sheet.add(0,0,parts[0]),/published tile/)
 assert.throws(()=>sheet.remap(new Int32Array()),/published tile/)
})

test('dense cell lookup retains thin faces and closed rims on negative coordinates',()=>{
 const g=new BufferGeometry(),raw=new Faces(g),packed=new Faces(g),pos=[]
 function add(x,z,y,h,w=h){
  const id=pos.length/9,part={id:'walk-'+id,rank:id,code:3,ring:[]}
  for(const sheet of [raw,packed])sheet.add(-257,id,part)
  pos.push(x,y,z,x,y,z+h,x+w,y,z)
 }
 for(let j=0;j<8;j++)for(let i=0;i<8;i++){
  const x=-2+i*.25,z=-2+j*.25,y=i+8*j
  add(x,z,y,.25)
  add(x+.25,z+.25,y,-.25)
 }
 add(-1,-1,70,.25,2**-22)
 g.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
 g.setAttribute('position',new Float32BufferAttribute(pos,3))
 packed.seal()
 assert.equal(packed.locate(-257,-1,-.875).y,70)
 for(let j=0;j<=32;j++)for(let i=0;i<=32;i++)for(const dx of [0,-1e-8,1e-8]){
  const x=-2+i/16+dx,z=-2+j/16,k=Math.floor(x/2)+256*Math.floor(z/2)
  assert.deepEqual(packed.locate(k,x,z),raw.locate(k,x,z))
 }
})

test('grass checks include the neighbouring edge and follow stream replacement',()=>{
 const index=new Surfaces()
 index.ring={}
 function tile(i,code){
  const g=new BufferGeometry(),sheet=new Faces(g)
  g.setIndex([0,1,2])
  g.setAttribute('position',new Float32BufferAttribute([0,0,0,0,0,2,i<0?-2:2,0,0],3))
  sheet.add(i,0,{code,id:'patch',ring:[]})
  sheet.seal()
  index.tiles.set(i+'_0',sheet)
 }
 tile(0,1)
 assert.equal(index.rootClear(.2,.5),true)
 assert.equal(index.rootClear(.1,.5),false)
 tile(-1,1)
 assert.equal(index.rootClear(.1,.5),true)
 tile(-1,3)
 assert.equal(index.rootClear(.1,.5),false)
 assert.equal(index.rootClear(-.2,.5),false)
 tile(0,3)
 assert.equal(index.rootClear(.2,.5),false)
})

test('live terrain releases compiler inputs before the tile retires',()=>{
 // An isolated heap makes an explicit collection possible without changing
 // the process that runs the rest of the suite.
 execFileSync(process.execPath,['--expose-gc','--input-type=module','--eval',`
  import assert from 'node:assert/strict'
  import {BufferGeometry,Float32BufferAttribute} from 'three'
  import {Surfaces} from './src/things/ground-surfaces/index.ts'
  const sheet=new Surfaces()
  function build(){
   const g=new BufferGeometry()
   g.setIndex([0,1,2])
   g.setAttribute('position',new Float32BufferAttribute([50,4,50,50,4,52,52,4,50],3))
   g.setAttribute('normal',new Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3))
   g.setAttribute('uv',new Float32BufferAttribute([0,0,0,1,1,0],2))
   const input=new WeakRef(g.attributes.position)
   sheet.compile(g,0,0)
   return {input,g}
  }
  const {input,g}=build()
  await new Promise(resolve=>setImmediate(resolve))
  global.gc()
  assert.equal(input.deref(),undefined)
  assert.equal(sheet.height(50.5,50.5),4)
  const next=build()
  g.dispose()
  assert.equal(sheet.height(50.5,50.5),4)
  next.g.dispose()
  assert.equal(sheet.tiles.size,0)
 `],{cwd:new URL('../',import.meta.url)})
})
