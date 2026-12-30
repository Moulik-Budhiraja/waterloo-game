import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BoxGeometry,MeshLambertMaterial,Vector3,PerspectiveCamera,BufferGeometry,Float32BufferAttribute,Uint16BufferAttribute,Uint32BufferAttribute,Mesh} from 'three'
import {Street} from './street.ts'
import {Detail,aperture,partKey} from './index.ts'
import {compatible,range,runs,eyePlanes,tile} from './ground.ts'

test('opening uses closest point inside a pane, even with distant corners',()=>{
  const service=new Detail(),camera=new PerspectiveCamera()
  let requests=0
  const remove=service.registerOpening({host:'door',floor:1,rooms:['lobby'],transmission:1,open:false,
    polygon:[[-10,-5],[10,-5],[10,5],[-10,5]].map(([x,y])=>new Vector3(x,y,0)),prepare(){requests++}})
  for(const [z,total,visible] of [[74.01,0,false],[74,1,false],[60.01,2,false],[60,3,true],[0,4,true]]){
    camera.position.z=z
    assert.equal(service.visibleRooms({camera}).has(1),visible)
    assert.equal(requests,total)
  }
  remove();remove()
  assert.equal(service.visibleRooms({camera}).size,0)
  assert.equal(aperture(100,true),'required')
  assert.equal(aperture(100,false,true),'prepare')
})
test('edge veto covers positions, normals and map coordinates',()=>{
  const edge=[[0,1,0,0,1,0,0,1],[0,1,2,0,1,0,0,.99]]
  assert(compatible(edge,structuredClone(edge)))
  for(let i=0;i<8;i++){
    const other=structuredClone(edge)
    other[1][i]+=.001
    assert(!compatible(edge,other))
  }
  assert(!compatible([],[]))
})
test('only trim whole clipped runs and reverse on a turn',()=>{
  const g=new BufferGeometry(),camera=new PerspectiveCamera(60,1,.1,100)
  g.setAttribute('position',new Float32BufferAttribute([-1,0,-5,1,0,-5,0,1,-5,-1,0,5,1,0,5,0,1,5],3))
  g.setIndex([...Array(256).fill([0,1,2]).flat(),3,4,5])
  const blocks=runs(g)
  assert.deepEqual(range(blocks,camera),{start:0,count:768})
  camera.rotation.y=Math.PI;camera.updateMatrixWorld()
  assert.deepEqual(range(blocks,camera),{start:768,count:3})
})
test('packed terrain bounds follow every index and respect custom attribute readers',t=>{
  const check=g=>{
    const p=g.attributes.position,index=g.index,expected=[]
    for(let start=0;start<index.count;start+=768){
      const box=new Box3(),end=Math.min(start+768,index.count)
      for(let i=start;i<end;i++)box.expandByPoint(new Vector3().fromBufferAttribute(p,index.getX(i)))
      expected.push({start,end,box:box.expandByScalar(.5)})
    }
    assert.deepEqual(runs(g),expected)
  }
  for(const Index of [Uint16BufferAttribute,Uint32BufferAttribute]){
    const n=Index===Uint32BufferAttribute?66001:41
    const g=new BufferGeometry(),p=new Float32BufferAttribute(Array.from({length:n*3},(_,i)=>Math.sin(i)*1200),3)
    const index=new Index([...Array.from({length:1536},(_,i)=>i%40),n-1,1,n-1],1)
    g.setAttribute('position',p);g.setIndex(index)
    p.setXYZ(n-1,1624.019,-23.98,742.123)
    check(g)
    const read=t.mock.method(Vector3.prototype,'fromBufferAttribute')
    runs(g)
    assert.equal(read.mock.callCount(),0)
    read.mock.restore()
    const xyz=p.array
    p.getX=i=>xyz[3*i]+10000
    check(g)
    delete p.getX
    index.getX=i=>i%4
    check(g)
    delete index.getX
    const source=index.array
    let accesses=0
    Object.defineProperty(index,'array',{get(){accesses++;return source}})
    check(g)
    assert.equal(accesses,2*index.count)
  }
  const g=new BufferGeometry()
  g.setAttribute('position',new Uint16BufferAttribute([0,65535,10,22,111,0],3,true))
  g.setIndex([1,0,1]);check(g)
})
test('shared eye planes clip distant tiles only during the eye pass',()=>{
  const camera=new PerspectiveCamera(60,1,.1,100)
  camera.position.x=1024;camera.updateMatrixWorld()
  const planes=eyePlanes(camera)
  for(const z of [5,25,75]){
    const g=new BufferGeometry(),mesh=new Mesh(g),before=mesh.onBeforeRender
    g.setAttribute('position',new Float32BufferAttribute([1023,0,-z,1025,0,-z,1024,1,-z,1023,0,z,1025,0,z,1024,1,z],3))
    g.setIndex([...Array(256).fill([0,1,2]).flat(),3,4,5])
    const binding=tile(mesh,camera)
    assert.deepEqual(binding.update(planes),{start:0,count:768})
    binding.selected.enabled=true
    mesh.onBeforeRender(null,null,camera)
    assert.equal(g.drawRange.count,768)
    mesh.onAfterRender()
    mesh.onBeforeRender(null,null,new PerspectiveCamera())
    assert.equal(g.drawRange.count,Infinity)
    binding.dispose()
    assert.equal(mesh.onBeforeRender,before)
  }
})
test('different subdivision counts share a facet, a raised extra knot does not',()=>{
  const base=[[0,1,0,0,1,0,0,1],[0,2,2,0,1,0,0,.5]]
  const dense=[base[0],[0,1.5,1,0,1,0,0,.75],base[1]]
  assert(compatible(base,dense)&&compatible(dense,base))
  dense[1][1]+=.001
  assert(!compatible(base,dense))
})

test('streamed detail retains stable bindings and releases replaced or absent objects once',()=>{
  const service=new Detail(),camera=new PerspectiveCamera(),released=[]
  const rooms={live:new Map(),detailRooms:new Set()},people={selected:[]}
  const ctx={rooms,people,camera,gfx:{walls:new MeshLambertMaterial()},player:{x:18,z:67,elapsed:0}}
  const street=new Street(service,ctx)
  const sources={arch:{live:new Map()},woods:{layers:[[]]},site:{cells:new Map()},
    terrain:{tiles:new Map()},grass:{mesh:new Mesh(new BoxGeometry(1,1,1))}}
  const draw=()=>street.present(sources,{camera})
  const cell={x:20,z:60,obj:new Mesh(new BoxGeometry(1,2,1))}
  sources.site.cells.set(7,cell)
  service.observe(e=>{if(e.event==='released')released.push(e.key)})
  draw()
  const id='prop/7/body',initial=street.records.get(id).part
  draw()
  assert.equal(street.records.get(id).part,initial)
  assert.deepEqual(released,[])
  cell.obj=new Mesh(new BoxGeometry(1,3,1))
  draw()
  assert.notEqual(street.records.get(id).part,initial)
  assert.equal(street.records.get(id).node,cell.obj)
  assert.deepEqual(released,[partKey(initial)])
  sources.site.cells.clear()
  draw();draw()
  assert.equal(street.records.has(id),false)
  assert.deepEqual(released,[partKey(initial),partKey(initial)])
  sources.site.cells.set(7,cell)
  draw()
  assert.equal(street.records.get(id).node,cell.obj)
  street.dispose()
  assert.equal(street.records.size,0)
  assert.equal(service.snapshot().length,0)
})

import {footprint} from './area.ts'
test('full-detail footprint follows an arrival without retaining the old area',()=>{
  const player={x:1219.8,z:505.07},inside=footprint(player)
  assert(inside(player.x+76,player.z))
  assert(!inside(player.x+76.01,player.z))
  player.x=-1200
  assert(!inside(1219.8,505.07))
  assert(inside(-1200,505.07))
  assert(inside(18,67)&&inside(165,-352))
})

import {staticRanges} from './static.ts'
test('wall clipping leaves shadow geometry intact and revokes on transform or vertex change',()=>{
  const camera=new PerspectiveCamera(60,1,.1,100),g=new BufferGeometry(),mesh=new Mesh(g)
  g.setAttribute('position',new Float32BufferAttribute([-1,0,-5,1,0,-5,0,1,-5,-1,0,5,1,0,5,0,1,5],3))
  g.setIndex([...Array(256).fill([0,1,2]).flat(),3,4,5])
  const part={levels:[{level:0,triangles:257}]},original=mesh.onBeforeRender
  const b=staticRanges(mesh,mesh.material,camera,part)
  b.update(eyePlanes(camera))
  assert.equal(part.levels[1].triangles,256)
  part.apply(1)
  mesh.onBeforeRender(null,null,camera)
  assert.equal(g.drawRange.count,768)
  mesh.onAfterRender()
  mesh.onBeforeRender(null,null,new PerspectiveCamera())
  assert.equal(g.drawRange.count,Infinity)
  mesh.position.x=2;b.update(eyePlanes(camera))
  assert.equal(part.levels[1].triangles,257)
  mesh.position.x=0;g.attributes.position.needsUpdate=true;b.update(eyePlanes(camera))
  assert.equal(part.levels[1].triangles,257)
  b.dispose()
  assert.equal(mesh.onBeforeRender,original)
})

test('a distant glazed opening retains the floor only from its first visible view',()=>{
  const layout={b:{id:1,base:6,ref:'PSE'}}
  let pane,retained=0,released=0,shown=0,removed=0
  const service={registerOpening(spec){pane=spec;return ()=>removed++}}
  const rooms={phys:{},detailRooms:new Set(),
    retainOpening(l,level){
      assert.equal(l,layout)
      assert.equal(level,1)
      retained++
      return ()=>released++
    },
    load(){return {setVisible(v){assert.equal(v,true);shown++}}}
  }
  const street=new Street(service,{rooms,people:{selected:[]},player:{x:18,z:67,elapsed:0}})
  street.opening(layout)
  assert.equal(retained,0)
  rooms.phys.passage={}
  pane.prepare()
  assert.equal(retained,0)
  rooms.phys.passage=undefined
  pane.prepare();pane.prepare()
  assert.equal(retained,1)
  assert.equal(shown,2)
  assert(rooms.detailRooms.has(layout))
  street.dispose()
  assert.deepEqual([removed,released,rooms.detailRooms.size],[1,1,0])
})
