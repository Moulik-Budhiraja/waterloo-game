import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import test from 'node:test'
import {BufferGeometry,Float32BufferAttribute,Vector3} from 'three'
import {WebGLAttributes} from 'three/src/renderers/webgl/WebGLAttributes.js'
import {readBatchAttribute} from '../src/mesh-attributes.ts'
import {Terrain} from '../src/terrain.ts'
import {Faces} from '../src/things/ground-surfaces/faces.ts'
import {Surfaces} from '../src/things/ground-surfaces/index.ts'
import {compatible,edge} from '../src/things/level-of-detail/ground.ts'
import {writeGround} from '../src/things/ground-surfaces/vertices.ts'

test('terrain normals reuse the unrounded survey under a grade, including the tile rim',()=>{
 const height=(x,z)=>312.1234567+x*.000001+z*z*.000002
 let reads=0
 const ground={
  at:(x,z)=>height(x,z)+x*.01,
  raw(x,z){reads++;return height(x,z)}
 }
 const g=new Terrain({tiles:[]},ground,{}).shape(512,512)
 assert.equal(reads,129*129+4*129)
 const expected=new Float32Array(129*129*3),normal=new Vector3()
 for(let j=0;j<=128;j++)for(let i=0;i<=128;i++){
  const k=j*129+i,x=512+i*2,z=512+j*2
  assert.equal(g.attributes.position.getY(k),Math.fround(ground.at(x,z)))
  const dx=Math.fround(height(x-2,z)-height(x+2,z)),dz=Math.fround(height(x,z-2)-height(x,z+2))
  normal.set(dx,4,dz).normalize().toArray(expected,k*3)
 }
 assert.deepEqual(g.attributes.normal.array,expected)
 g.dispose()
})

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
 assert.throws(()=>pack([0,,2]),/Invalid ground vertex/)
})

test('equal short uploads share a vertex and can keep a large tile on 16-bit indices',()=>{
 const n=65538,g=new BufferGeometry(),indices=[],positions=[],normals=[],uv=[]
 for(let i=0;i<n;i++){
  const j=i>>1,d=(i&1)*1e-7
  positions.push(1+j%192,2,1+Math.floor(j/192))
  normals.push(-.125+d,.9,-d)
  uv.push(.25+d,.75-d)
  indices.push(i)
 }
 writeGround(g,0,0,indices,positions,normals,uv,Array(n).fill(3),true)
 assert.equal(g.attributes.position.count,n/2)
 assert.deepEqual(g.index.array,Uint16Array.from({length:n},(_,i)=>i>>1))
 for(const [name,input,scale] of [['normal',normals,32767],['uv',uv,65535]]){
  const {array,itemSize}=g.attributes[name]
  for(let i=0;i<n;i++)for(let j=0;j<itemSize;j++){
   const word=Math.round(Math.fround(input[i*itemSize+j])*scale)|0
   assert.equal(array[g.index.array[i]*itemSize+j],word)
  }
 }
 g.dispose()
})

test('packing respects different codes, distinct short words and per-column float fallback',()=>{
 const positions=Array(7).fill([1,2,1]).flat()
 const normals=[0,1e-7,1/32767,0,0,0,2].flatMap(n=>[n,1,0])
 const uv=[.25,.25+1e-7,.25,.25+1/65535,.25,.25,2].flatMap(u=>[u,.5])
 function tile(indices){
  const g=new BufferGeometry()
  writeGround(g,0,0,indices,positions,normals,uv,[1,1,1,1,3,1,1],true)
  return g
 }
 // The outlier at the final vertex was cut away.
 const packed=tile([0,1,2,3,4,5])
 assert.deepEqual([...packed.index.array],[0,0,1,2,3,0])
 assert(packed.attributes.uv.array instanceof Uint16Array)
 assert(packed.attributes.normal.array instanceof Int16Array)
 // Keep the outlier in one column at a time.
 uv[12]=.25
 const wideNormal=tile([0,1,6])
 assert.deepEqual([...wideNormal.index.array],[0,1,2])
 assert(wideNormal.attributes.uv.array instanceof Uint16Array)
 assert.equal(wideNormal.attributes.normal.getX(1),Math.fround(1e-7))
 normals[18]=0;uv[12]=2
 const wideUV=tile([0,1,6])
 assert.deepEqual([...wideUV.index.array],[0,1,2])
 assert(wideUV.attributes.normal.array instanceof Int16Array)
 assert.equal(wideUV.attributes.uv.getX(1),Math.fround(.25+1e-7))
})

test('discarded cuts leave the original bounds, border order and a narrow index',()=>{
 const n=65540,positions=[]
 for(let i=0;i<n;i++)positions.push(64+i/1024,0,140)
 // Unreferenced seams, height extrema and the farthest point of the sphere.
 positions.push(0,1,128,0,2,128,256,0,128,128,0,0,128,0,256,
  128,-20,128,128,20,128,2,18,2,120,0,120,120,0,121,121,0,120)
 const source=new BufferGeometry(),g=new BufferGeometry(),count=positions.length/3
 source.setAttribute('position',new Float32BufferAttribute(positions,3))
 writeGround(g,0,0,[n+8,n+9,n+10],positions,Array(3*count).fill(1),Array(2*count).fill(0),Array(count).fill(3))
 for(const mesh of [source,g]){mesh.computeBoundingBox();mesh.computeBoundingSphere()}
 assert.deepEqual(g.boundingBox,source.boundingBox)
 assert.deepEqual(g.boundingSphere,source.boundingSphere)
 assert.ok(g.index.array instanceof Uint16Array)
 assert.deepEqual(g.attributes.position.array,new Float32Array(positions.slice(n*3)))
 assert.deepEqual([...g.index.array],[8,9,10])
})

test('ground normals and UVs upload bit for bit after a context restore',()=>{
 const g=new BufferGeometry(),positions=[],normals=[],uv=[],indices=[],codes=[]
 for(let i=0;i<3072;i++){
  positions.push(1+i%128,0,1+(i>>7))
  normals.push(i%2?0:-0,1,0)
  uv.push(i%8/8,i%3/3)
  indices.push(i)
  codes.push(3)
 }
 writeGround(g,0,0,indices,positions,normals,uv,codes)
 const upload=()=>{
  const arrays=[]
  const renderer=WebGLAttributes({
   createBuffer(){return {}},bindBuffer(){},deleteBuffer(){},
   bufferData(_,a){arrays.push(a.slice())}
  })
  for(const a of [g.attributes.normal,g.attributes.uv]){
   renderer.update(a)
   renderer.remove(a)
  }
  return arrays
 }
 const expected=[new Float32Array(normals),new Float32Array(uv)]
 assert.deepEqual(upload(),expected)
 for(const a of [g.attributes.normal,g.attributes.uv])assert.ok(readBatchAttribute(a)?.ids)
 assert.equal(g.attributes.normal.getX(0),-0)
 assert.equal(g.attributes.uv.getY(2),Math.fround(2/3))
 assert.deepEqual(upload(),expected)
})

test('sibling terrain loads reuse scratch and release it without changing published tiles',async t=>{
 const release=ArrayBuffer.prototype.transfer&&t.mock.method(ArrayBuffer.prototype,'transfer')
 function tile(height,centre,g=new BufferGeometry()){
  const positions=new Float64Array([1,height,1,1,height,3,3,height,1,3,height,3,2,height,2])
  const normals=new Float64Array(15).fill(height/7),uv=new Float32Array(10).fill(height/8)
  const ids=centre?[0,1,4,1,3,4,3,2,4,2,0,4]:[0,1,2,1,3,2]
  writeGround(g,0,0,ids,positions,normals,uv,Array(5).fill(height))
  return g
 }
 const outer=new BufferGeometry()
 let nested
 outer.setIndex=function(ids){
  nested=tile(4,true)
  return BufferGeometry.prototype.setIndex.call(this,ids)
 }
 const [first,second,third]=await Promise.all([
  Promise.resolve().then(()=>tile(1,true)),
  Promise.resolve().then(()=>tile(2,false)),
  Promise.resolve().then(()=>tile(3,false,outer))
 ])
 // The nested build needs its own storage until the outer copy finishes.
 if(release){
  assert.equal(release.mock.callCount(),2)
  for(const call of release.mock.calls)assert.equal(call.this.byteLength,0)
 }
 for(const [i,g] of [first,second,third,nested].entries()){
  const {position,normal,uv,surface}=g.attributes
  assert.equal(position.count,i===0||i===3?5:4)
  assert.equal(position.getY(0),i+1)
  assert.equal(normal.getX(0),Math.fround((i+1)/7))
  assert.equal(uv.getY(0),(i+1)/8)
  assert.equal(surface.getX(0),i+1)
  assert.equal(g.index.getX(2),position.count===5?4:2)
  g.dispose()
 }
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

test('cell centre contacts keep exact heights, tie order and independence across tiles and key collisions',()=>{
 const index=new Surfaces()
 function tile(dy){
  const geometry=new BufferGeometry(),sheet=new Faces(geometry),raw=new Faces(geometry)
  const pos=[],parts=[]
  function add(k,x,z,y,id,rank){
   const part={id,rank,code:3,ring:[]}
   const n=parts.length
   for(const target of [raw,sheet])target.add(k,n,part)
   parts.push(part)
   pos.push(x-1,y,z-1,x-1,y+.155,z+1,x+1,y+.581,z-1)
  }
  add(0,1,1,dy,'grass',2)
  add(0,1,1,dy,'walk',3)
  add(-257,-1,-1,dy+2,'other',1)
  add(1,1,1,dy+4,'same-centre',1)
  add(0,513,-1,dy+7,'same-key',1)
  add(2,5,1,dy,'separate',1)
  geometry.setAttribute('position',new Float32BufferAttribute(pos,3))
  geometry.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
  sheet.seal()
  return {sheet,raw}
 }
 const {sheet,raw}=tile(0)
 for(let pass=0;pass<3;pass++)for(const p of [[0,1,1],[-257,-1,-1],[0,1,1],[1,1,1],[0,513,-1],[0,1,1],[0,1+1e-6,1],[2,5,1],[0,1,1],[0,0,1],[2,1,1],[0,1,1]]){
  const actual=sheet.locate(...p),expected=raw.locate(...p)
  assert.deepEqual(actual,expected)
  if(actual){
   assert.equal(actual.part,expected.part)
   actual.id=-1;actual.y=99
  }
 }
 index.tiles.set('0_0',sheet)
 const h=index.height(1,1)
 assert.equal(sheet.locate(0,1,1).part.id,'walk')
 index.original=true
 assert.equal(index.height(1,1),undefined)
 index.original=false
 index.revision++
 const next=tile(3)
 index.tiles.set('0_0',next.sheet)
 assert.equal(index.height(1,1),next.raw.locate(0,1,1).y)
 assert.notEqual(index.height(1,1),h)
 index.tiles.delete('0_0')
 assert.equal(index.height(1,1),undefined)
})

test('overlapping vehicle sweeps reuse colliding cell centres without mixing heights',()=>{
 const g=new BufferGeometry(),sheet=new Faces(g),pos=[]
 // All six keys share the same slot in a direct-mapped 512-entry table.
 const cells=[[0,0],[98,2],[61,6],[1,11],[122,12],[85,16]]
 for(const [i,j] of cells){
  const x=i*2,z=j*2,k=i+256*j
  sheet.add(k,pos.length/9,{id:'ground-'+k,code:5,ring:[]})
  pos.push(x,k,z,x,k,z+2,x+2,k,z)
 }
 g.setAttribute('position',new Float32BufferAttribute(pos,3))
 g.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
 sheet.seal()
 let reads=0
 const index=g.index
 Object.defineProperty(g,'index',{get(){reads++;return index}})
 function sweep(n){
  for(const [i,j] of cells.slice(0,n)){
   const k=i+256*j,hit=sheet.locate(k,2*i+1,2*j+1)
   assert.equal(hit.y,k)
   assert.equal(hit.part.id,'ground-'+k)
   hit.y=-1
  }
 }
 sweep(4)
 const first=reads
 sweep(4)
 assert.equal(reads,first)
 // More keys than slots force replacements. The contact stays exact.
 sweep(6);sweep(6)
})

test('editable and precise centre probes see the latest triangle coordinates',()=>{
 for(const precise of [false,true]){
  const g=new BufferGeometry(),sheet=new Faces(g,precise)
  const pos=[[0,0,0],[0,0,2],[2,0,0]]
  g.setAttribute('position',new Float32BufferAttribute(pos.flat(),3))
  g.setIndex([0,1,2])
  sheet.add(0,0,{id:'ground',code:3,ring:[]},pos)
  if(precise)sheet.seal()
  assert.equal(sheet.locate(0,1,1).y,0)
  const height=precise?.5+1e-11:.5
  for(let i=0;i<3;i++){g.attributes.position.setY(i,height);pos[i][1]=height}
  assert.equal(sheet.locate(0,1,1).y,height)
 }
})

test('cell runs preserve scattered IDs, wide keys and the longest contiguous lists',()=>{
 const sheet=new Faces(new BufferGeometry()),part={id:'walk',code:3,ring:[]}
 const run=(first,count)=>Uint32Array.from({length:count},(_,i)=>first+i)
 const cells=new Map([
  [7,run(0,1)],[-65537,run(17,2047)],[1,run(9,2048)],
  [-3,new Uint32Array([7,9,8,10])],[0,new Uint32Array([6,6,8])]
 ])
 for(const [k,list] of cells)for(const id of list)sheet.add(k,id,part)
 sheet.seal()
 assert.equal(sheet.buckets.size,cells.size)
 assert.deepEqual([...sheet.buckets],[...cells])
 assert.deepEqual([...sheet.buckets.values()],[...cells.values()])
 assert.deepEqual([...sheet.buckets.keys()],[...cells.keys()])
 assert.equal(sheet.buckets.has(-65537),true)
 assert.equal(sheet.buckets.has(-1),false)
 assert.equal(sheet.buckets.get(-1),undefined)
})

for(const n of [4,8])test('dense cell lookup retains thin faces and closed rims on negative coordinates ('+n+'x'+n+')',()=>{
 const g=new BufferGeometry(),raw=new Faces(g),packed=new Faces(g),pos=[]
 function add(x,z,y,h,w=h){
  const id=pos.length/9,part={id:'walk-'+id,rank:id,code:3,ring:[]}
  for(const sheet of [raw,packed])sheet.add(-257,id,part)
  pos.push(x,y,z,x,y,z+h,x+w,y,z)
 }
 const step=2/n,wheel=n===4
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=-2+i*step,z=-2+j*step,y=i+n*j
  add(x,z,y,step)
  add(x+step,z+step,y,-step)
 }
 add(-1,-1,70,.25,2**-22)
 g.setIndex(Array.from({length:pos.length/3},(_,i)=>i))
 g.setAttribute('position',new Float32BufferAttribute(pos,3))
 packed.seal()
 assert.equal(packed.locate(-257,-1,-.875,wheel).y,70)
 for(let j=0;j<=32;j++)for(let i=0;i<=32;i++)for(const dx of [0,-1e-8,1e-8]){
  const x=-2+i/16+dx,z=-2+j/16,k=Math.floor(x/2)+256*Math.floor(z/2)
  assert.deepEqual(packed.locate(k,x,z,wheel),raw.locate(k,x,z))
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

test('grass probes use the precise closing edge when a cut has survey coordinates',()=>{
 const g=new BufferGeometry(),sheet=new Faces(g,true),part={id:'cut',code:3,ring:[]}
 g.setIndex([0,1,2])
 g.setAttribute('position',new Float32BufferAttribute([0,0,0,0,0,2,2,0,0],3))
 const z=1e-8
 sheet.add(0,0,part,[[0,0,z],[0,0,2],[2,0,z]])
 sheet.seal()
 assert.equal(sheet.rootClear(0,1,0,z/2),true)
 assert.equal(sheet.rootClear(0,1,z,z/2),false)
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

test('tile shading keeps the index, bounds and both full and rendered seam checks',()=>{
 function tile(x,dx=0,u=.5,compact=true){
  const g=new BufferGeometry(),nx=.121+dx
  writeGround(g,x,0,[0,1,2],[0,1,1,0,1,2,x+128,3,1],
    [nx,.99,.041,nx,.99,.041,0,1,0],[0,u,0,1,.5,.25],[2,2,2],compact)
  g.computeBoundingBox();g.computeBoundingSphere()
  return g
 }
 const west=tile(-256),east=tile(0),wide=tile(-256,0,.5,false)
 assert.deepEqual(west.index.array,wide.index.array)
 assert.deepEqual(west.boundingBox,wide.boundingBox)
 assert.deepEqual(west.boundingSphere,wide.boundingSphere)
 for(const [name,type,scale] of [['normal',Int16Array,32767],['uv',Uint16Array,65535]]){
  const a=west.attributes[name],expected=wide.attributes[name]
  assert(a.normalized&&a.array instanceof type)
  for(let v=0;v<a.count;v++)for(let c=0;c<a.itemSize;c++)
   assert(Math.abs(a.getComponent(v,c)-expected.getComponent(v,c))<=.5/scale)
 }
 assert(compatible(edge(west,0),edge(east,0)))
 const rounded=tile(0,1e-7)
 assert.deepEqual(rounded.attributes.normal.array,east.attributes.normal.array)
 assert(!compatible(edge(west,0),edge(rounded,0)))
 east.attributes.uv.setY(0,.8)
 assert(!compatible(edge(west,0),edge(east,0)))
 assert(tile(0,1).attributes.normal.array instanceof Float32Array)
 assert(tile(0,0,-.0001).attributes.uv.array instanceof Float32Array)
})
