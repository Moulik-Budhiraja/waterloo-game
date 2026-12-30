import assert from 'node:assert/strict'
import test from 'node:test'
import {Batch,LIGHT,STEEL} from '../src/mesh.ts'
import {anchors} from '../src/things/night-light-rendering/anchors.ts'

function build(m){
  m.frame(21.003,2.04,-17.5,.396,()=>{
    for(let i=0;i<140;i++){
      m.box(i*.11,1,-3,.77,.047,1.21,0xa3b1c5,i%8?STEEL:LIGHT,i*.653)
      m.tube([0,-.03,i],[.7,.81,i+.05],.1,.072,0x2244cc,7,145,!!(i%2))
    }
    m.rail([1,1,0],[2,1,0],.016,.018,0x4499cc,6)
    m.tri([0,0,0],[.7,0,1],[0,1,1],0x786312)
    m.face(0,1,1,2,3,0xffee00,3,1.63,[-0,-1,.55,.73])
  })
  return m
}
function compare(a,b){
  const first=a.geometry(),other=b.geometry()
  assert.deepEqual(first.index.array,other.index.array)
  assert.deepEqual(first.boundingSphere,other.boundingSphere)
  assert.deepEqual(anchors.get(first),anchors.get(other))
  assert.deepEqual(a.emitters,b.emitters)
  for(const name of Object.keys(first.attributes)){
    const x=first.attributes[name],y=other.attributes[name]
    assert.equal(x.itemSize,y.itemSize)
    assert.equal(x.array.constructor,y.array.constructor)
    assert.deepEqual(x.array,y.array)
  }
  for(const key of ['positions','normals','colors','uvs','indices','kinds']){
    assert(Array.isArray(b[key]))
    assert.deepEqual(a[key],b[key])
  }
}

test('buffered room construction keeps double precision, mesh attributes and independent moving parts',()=>{
  const original=build(new Batch()),buffered=build(new Batch(true))
  assert.deepEqual(Object.keys(original),Object.keys(buffered))
  const tail=buffered.coordinates(2047)
  assert.deepEqual(Array.from(tail.positions),original.positions.slice(3*2047))
  assert.deepEqual(Array.from(tail.normals),original.normals.slice(3*2047))
  compare(original,buffered)
  const p=buffered.positions,prior=p[3*2047]
  p[3*2047]+=7
  buffered.add([1,2,3],[0,1,0],0x778899,STEEL,.1,.2)
  assert.equal(p,buffered.positions)
  assert.deepEqual(p.slice(-3),[1,2,3])
  assert.equal(tail.positions[0],prior)
  assert.equal(buffered.geometry().attributes.position.getX(2047),Math.fround(prior+7))
})

test('a failed growth after a partial resize preserves the completed prefix',t=>{
  const resize=ArrayBuffer.prototype.resize
  if(!resize)return t.skip('Resizable buffers unavailable')
  let failAt,calls
  const columns=new Set()
  t.mock.method(ArrayBuffer.prototype,'resize',function(size){
    columns.add(this)
    if(size&&++calls===failAt)throw new RangeError('Growth refused')
    return resize.call(this,size)
  })
  for(failAt of [2,6]){
    columns.clear()
    calls=0
    compare(build(new Batch()),build(new Batch(true)))
    assert.equal(calls,failAt)
    for(const column of columns)assert.equal(column.byteLength,0)
  }
})

test('clipping interpolates each stored component once and keeps the first endpoint material',()=>{
  for(const buffered of [false,true]){
    const m=new Batch(buffered),t=.273
    m.frame(3.117,4.15,-9.72,-.685,()=>{
      m.add([1.47,0,2],[0,0,1],0x334455,STEEL,-.47,.57,.91)
      m.add([.11,.56,-.41],[0,1,0],0x87899a,LIGHT,1.22,-.38,.53)
      assert.equal(m.splitEdge(1,0,t),2)
    })
    const retained=m.coordinates()
    m.coordinates('scan')
    assert.deepEqual(m.kinds,[STEEL,LIGHT,LIGHT])
    for(const key of ['positions','normals','colors','uvs']){
      const a=m[key],n=key==='uvs'?2:3
      for(let j=0;j<n;j++)assert.equal(a[2*n+j],a[n+j]*(1-t)+a[j]*t)
    }
    assert.deepEqual(Array.from(retained.positions),m.positions)
    assert.deepEqual(Array.from(retained.normals),m.normals)
  }
})

test('only a retired builder shrinks its columns and a refused shrink cannot invalidate a mesh',t=>{
  const resize=ArrayBuffer.prototype.resize
  if(!resize)return t.skip('Resizable buffers unavailable')
  const m=build(new Batch(true)),original=build(new Batch()).geometry()
  const mesh=m.geometry(),borrowed=m.coordinates('scan')
  assert.equal(borrowed.positions.length,3*mesh.attributes.position.count)
  let calls=0
  t.mock.method(ArrayBuffer.prototype,'resize',function(size){
    assert.equal(size,0)
    if(++calls===2)throw new RangeError('Shrink refused')
    return resize.call(this,size)
  })
  m.discardVertices()
  m.discardVertices()
  assert.equal(calls,4)
  assert.deepEqual(mesh.index.array,original.index.array)
  assert.deepEqual(anchors.get(mesh),anchors.get(original))
  for(const key of Object.keys(original.attributes))assert.deepEqual(mesh.attributes[key].array,original.attributes[key].array)
})

test('older runtimes and direct edits retain writable, independent arrays',()=>{
  const descriptor=Object.getOwnPropertyDescriptor(ArrayBuffer.prototype,'resize')
  try{
    if(descriptor)Object.defineProperty(ArrayBuffer.prototype,'resize',{...descriptor,value:undefined})
    compare(build(new Batch()),build(new Batch(true)))
  }finally{
    if(descriptor)Object.defineProperty(ArrayBuffer.prototype,'resize',descriptor)
  }
  const m=new Batch(true),replacement=[]
  m.add([0,1,2],[0,1,0],0xffffff,0,0,0)
  m.colors=replacement
  const p=m.positions
  m.add([3,4,5],[0,1,0],0xffffff,0,0,0)
  assert.equal(m.colors,replacement)
  assert.deepEqual(replacement,[1,1,1])
  assert.deepEqual(p,[0,1,2,3,4,5])
})

test('custom emitters can retain arguments across multiple boxes and tubes',()=>{
  const m=new Batch(true),points=[],faces=[]
  const {add,quad}=m
  m.add=function(...args){points.push(args.slice(0,2));add.apply(this,args)}
  m.quad=function(...args){faces.push(args);quad.apply(this,args)}
  m.box(0,1,0,4,3,2,1)
  m.tube([0,1,2],[2,0,1],.1,.2,1)
  const first=structuredClone({points,faces})
  m.box(3,3,3,1,2,1,1)
  m.tube([2,1,3],[7,0,2],.2,.2,2)
  assert.deepEqual(points.slice(0,first.points.length),first.points)
  assert.deepEqual(faces.slice(0,first.faces.length),first.faces)
})
