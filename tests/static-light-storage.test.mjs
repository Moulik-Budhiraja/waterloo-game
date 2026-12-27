import test from 'node:test'
import assert from 'node:assert/strict'
import {Grid} from '../src/geo.ts'
import {registry} from '../src/things/night-light-rendering/index.ts'
import {resolve,source} from '../src/things/night-light-rendering/photometry.ts'
import {Optics} from '../src/things/night-light-rendering/occlusion.ts'
import {pack,glowStride} from '../src/things/night-light-rendering/field.ts'

const lamp=(id,x,z,props={})=>({id,key:id,position:{x,y:2,z},world:'waterloo',level:0,kind:'point',
  rangeM:6,candela:80,kelvin:3000,evidence:{position:'survey'},...props})

test('fixed probes keep source order across columns, broad lights and edited windows',()=>{
  const host=registry(),service=host.service,owner=service.register('room')
  const panel=lamp('b',-24,-16,{kind:'rectangle',width:40,height:2,axis:{x:0,y:-1,z:0},up:{x:0,y:0,z:1}})
  const far=2**39
  host.project({instant:1,twilight:1})
  owner.replace(1,[lamp('c',-16,-16),panel,lamp('a',-18,-18,{rangeM:300}),lamp('d',0,far)])
  const prior=service.current()
  const check=()=>{
    for(const [x,z] of [[-15,-16],[-17,-16],[-16,-15],[-14,-16],[0,far],[-15,-16]]){
      const p={x,y:0,z}
      assert.deepEqual(service.at(p),resolve(service.current().sources,p))
    }
  }
  check()
  assert.deepEqual(service.at({x:-15,y:0,z:-16}).ids,['room/a','room/b','room/c'])
  owner.patch(2,[{...panel,position:{x:16,y:3,z:0}}],['c'])
  check()
  assert.deepEqual(service.at({x:-15,y:0,z:-16}).ids,['room/a'])
  host.stop()
  assert.deepEqual(resolve(prior.sources,{x:-15,y:0,z:-16}).ids,['room/a','room/b','room/c'])
})

test('a cached light survey keeps duplicate walls separate across grids and sees edits',()=>{
  const optics=new Optics()
  const physics={walls:{grid:new Grid(10)},headers:{grid:new Grid(10)},outdoor:{grid:new Grid(10)}}
  const a={a:[1,-1],b:[1,1],r:.1,base:0,top:4}
  const b={...a,a:[2,-1],b:[2,1]}
  const lights=[source('room',lamp('a',0,0),1)]
  const check=(walls,headers,links)=>{
    physics.walls.grid.cells.set(0,walls)
    physics.headers.grid.cells.set(0,headers)
    const cached=pack(lights,physics,undefined,optics)
    assert.equal(cached.links,links)
    assert.deepEqual(cached,pack(lights,physics,undefined,new Optics()))
  }
  check([a,b,a],[b],3)
  check([a,b],[a,b],4)
  check([b,a],[b,a],4)
  b.top=0
  check([b,a],[b,a],2)
  check([],[a,a],1)
})

test('static halos skip hidden sources and snapshots own validated colours and axes',()=>{
  const axis={x:-0,y:-1,z:0},rgb=[1,.5,.25]
  const input=lamp('a',-8,0,{axis,kind:'spot',inner:10,outer:20,kelvin:undefined,linearRGB:rgb})
  const light=source('room',input,1)
  rgb[0]=0;axis.y=1
  assert.deepEqual(light.axis,{x:-0,y:-1,z:0})
  assert.deepEqual(light.tint,[1,.5,.25])
  assert.ok(Object.isFrozen(light.axis)&&Object.isFrozen(light.tint))
  const list=[light,...[{enabled:false},{world:'elsewhere'},{halo:false},{dimmer:0},{kelvin:6500}]
    .map((extra,i)=>source('room',lamp(String(i),i,0,extra),1))]
  const {glows}=pack(list)
  assert.equal(glows.length,2*glowStride)
  assert.equal(glows.buffer.byteLength,glows.byteLength)
  assert.deepEqual([glows[0],glows[glowStride]],[-8,4])
  assert.throws(()=>source('room',lamp('bad',0,0,{evidence:{source:'ok',detail:''}}),1),RangeError)
})

test('large surveys compare ordered cell membership once and retain fresh geometry and glass',()=>{
  const optics=new Optics(),panes=new Map()
  const physics={walls:{grid:new Grid(10)},headers:{grid:new Grid(10)},outdoor:{grid:new Grid(10)}}
  const a={a:[1,-1],b:[1,1],r:.1,base:0,top:4,owner:{b:{id:8}}}
  const b={a:[2,-1],b:[2,1],r:.1,base:0,top:4}
  const c={a:[3,-1],b:[3,1],r:.1,base:0,top:4}
  const {walls,headers,outdoor}=physics
  const row=[a,b,a]
  walls.grid.cells.set(0,row)
  headers.grid.cells.set(0,[a])
  outdoor.grid.cells.set(0,[c])
  const lights=Array.from({length:144},(_,i)=>source(i<60?'room':'air',
    lamp(String(i),i%2?0:-4,i%3-1,{rangeM:8}),1))
  function check(){
    const build=o=>{
      o.reset(panes,[])
      return pack(lights,physics,undefined,o,undefined,undefined,{x:1,z:0},5)
    }
    const value=build(optics),fresh=build(new Optics())
    assert.deepEqual(value,fresh)
    assert.ok(Buffer.from(value.data.buffer).equals(Buffer.from(fresh.data.buffer)))
    return value
  }
  const before=check(),saved=before.data.slice()
  assert.equal(check().links,4*lights.length)
  row.splice(0,3,b,a,b)
  assert.notDeepEqual(check().data,saved)
  row[1]=c
  check()
  a.base=20
  assert.equal(check().links,3*lights.length)
  a.base=0
  panes.set(8,[{a:[1,-.5],b:[1,.5],base:.5,top:2}])
  const glass=check()
  panes.get(8)[0].top=3
  assert.notDeepEqual(check().data,glass.data)
  walls.grid.cells.set(0,[b])
  headers.grid.cells.set(0,[a,b,c])
  check()
  outdoor.grid.cells.delete(0)
  outdoor.grid.cells.set(16384,[c])
  check()
  headers.grid.size=5
  check()
  headers.grid.size=10
  check()
  assert.deepEqual(before.data,saved)
})

test('a custom wall callback can change a later tile during the same large survey',()=>{
  const physics={walls:{grid:new Grid(10)},headers:{grid:new Grid(10)},outdoor:{grid:new Grid(10)}}
  const optics=new Optics(),cells=physics.walls.grid.cells
  const wall=x=>({a:[x,-1],b:[x,1],r:.1,base:0,top:4})
  const west=wall(1),east=wall(41),replacement=wall(42)
  cells.set(0,[west])
  cells.set(4*16384,[east])
  const lights=Array.from({length:128},(_,i)=>source('room',lamp(String(i),i*40,0),1))
  pack(lights,physics,undefined,optics)
  const visits=[]
  optics.wall=w=>{
    visits.push(w)
    if(w===west)cells.set(4*16384,[replacement])
    return w
  }
  const value=pack(lights,physics,undefined,optics)
  assert.deepEqual(visits,[west,replacement])
  assert.deepEqual(value,pack(lights,physics,undefined,new Optics()))
})
