import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,BoxGeometry,Vector3,PerspectiveCamera,BufferGeometry,Float32BufferAttribute} from 'three'
import {Street} from './street.ts'
import {Detail,aperture,partKey} from './index.ts'
import {compatible,range,runs} from './ground.ts'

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
  const ctx={rooms,people,camera,player:{x:18,z:67,elapsed:0}}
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
