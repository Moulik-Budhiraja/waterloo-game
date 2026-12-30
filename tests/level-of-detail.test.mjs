import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BoxGeometry,BufferGeometry,Group,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PerspectiveCamera,Vector3} from 'three'
import {Batch} from '../src/mesh.ts'
import {Detail,partKey} from '../src/things/level-of-detail/index.ts'
import {Street} from '../src/things/level-of-detail/street.ts'
import {writeGround} from '../src/things/ground-surfaces/vertices.ts'

const view=()=>({camera:new PerspectiveCamera(60,1,.1,500),width:844,height:390,pass:'eye',profile:'touch',signature:'walk'})

test('a ground refresh replaces the seam proof, bounds and clipped ranges on the same mesh',()=>{
  function sheet(x,width,dx=0){
    const g=new BufferGeometry(),indices=width>2?[0,1,2,0,2,1]:[0,1,2]
    writeGround(g,x,0,indices,[0,1,1,0,1,2,width,1,1],[dx,1,0,0,1,0,0,1,0],[0,.5,0,1,.5,.25],[2,2,2],true)
    return g
  }
  const detail=new Detail(),eye=view()
  eye.camera.position.z=12;eye.camera.updateMatrixWorld()
  const material=new MeshBasicMaterial(),west=new Mesh(sheet(-256,-2),material),east=new Mesh(sheet(0,2),material)
  const before=east.onBeforeRender,after=east.onAfterRender
  const street=new Street(detail,{camera:eye.camera,player:{x:0,z:12,elapsed:0},rooms:{live:new Map()},people:{selected:[]}})
  const sources={arch:{live:new Map()},site:{cells:new Map()},woods:{layers:[[]]},grass:{mesh:new Mesh(new BoxGeometry(),material)},
    terrain:{tiles:new Map([['-1_0',{mesh:west}],['0_0',{mesh:east}]])}}
  function present(){
    street.present(sources,eye)
    const part=street.records.get('ground/0_0/body').part
    assert.equal(part.levels[1].proof(eye),street.edges().valid)
    return part
  }
  const first=present()
  assert(street.edges().valid)
  assert.equal(present(),first)
  east.geometry=sheet(0,4,1e-7)
  const next=present()
  assert(!street.edges().valid)
  assert.equal(next.bounds.max.x,4)
  assert.equal(next.levels[1].triangles,2)
  east.geometry=sheet(0,4)
  present()
  assert(street.edges().valid)
  street.dispose()
  assert.equal(east.onBeforeRender,before)
  assert.equal(east.onAfterRender,after)
  assert.deepEqual(detail.snapshot(),[])
})

test('batch changes preserve registration order, pass proofs and earlier snapshots',()=>{
  const detail=new Detail(),eye=view(),calls=[]
  detail.observe(e=>{if(e.event==='selected')calls.push('selected '+JSON.parse(e.key)[2])})
  function part(instance,batch,enabled=true){
    return {instance,batch,owner:'seat',part:'wood',area:'0_0',revision:0,variant:'oak',
      bounds:new Box3(new Vector3(-1,0,-12),new Vector3(1,1,-10)),passes:['eye','shadow'],
      levels:[0,1].map(level=>({level,limit:512,bytes:10-level,missing:0,draws:1,triangles:20-level,
        proof:v=>enabled&&v.pass==='eye'})),apply:level=>calls.push(instance+level)}
  }
  const a=part('a','first'),b=part('b','other'),c=part('c','first',false)
  const remove=[a,b,c].map(p=>detail.registerPart(p))
  detail.select(eye)
  assert.deepEqual(calls.splice(0),['a0','c0','b1','selected a','selected c','selected b'])
  const prior=detail.snapshot(),saved=structuredClone(prior)
  assert.equal(detail.selection(partKey(a)).reason,'group fallback')
  detail.select(eye)
  assert.deepEqual(calls.splice(0),['a0','c0','b1'])
  c.batch='single'
  detail.select(eye)
  assert.deepEqual(calls.splice(0),['a1','b1','c0','selected a'])
  detail.changePart(partKey(c),{batch:'other'})
  detail.select(eye)
  assert.deepEqual(calls.splice(0),['a1','b0','c0','selected b','selected c'])
  detail.select(eye,[{...eye,pass:'shadow'}])
  assert.deepEqual(calls.splice(0),['a0','b0','c0','selected a'])
  assert.deepEqual(prior,saved)
  remove.forEach(off=>off())
  assert.deepEqual(detail.snapshot(),[])
})

test('a turn updates distant panes while the closest point still prepares rooms behind the camera',()=>{
  const detail=new Detail(),eye=view(),loaded=[]
  function pane(floor,z,transmission=1){
    const polygon=[[-2,-1],[2,-1],[2,1],[-2,1]].map(([x,y])=>new Vector3(x,y,z))
    return detail.registerOpening({host:String(floor),floor,polygon,bounds:new Box3().setFromPoints(polygon),
      open:false,transmission,rooms:[],prepare:()=>loaded.push(floor)})
  }
  pane(1,-130);const off=pane(2,130);pane(3,74);pane(4,60);pane(5,-120,0)
  assert.deepEqual([...detail.visibleRooms(eye)],[1,4])
  assert.deepEqual(loaded.splice(0),[1,3,4])
  eye.camera.rotation.y=Math.PI
  assert.deepEqual([...detail.visibleRooms(eye)],[2,3,4])
  assert.deepEqual(loaded.splice(0),[2,3,4])
  off();eye.camera.rotation.y=0;eye.camera.position.z=-15
  assert.deepEqual([...detail.visibleRooms(eye)],[1])
  assert.deepEqual(loaded,[1])
})

test('street bindings follow remapped tree slots, replacement meshes and area crossings',()=>{
  const detail=new Detail(),eye=view(),geometry=new BoxGeometry(),material=new MeshBasicMaterial()
  const mesh=()=>new Mesh(geometry,material),tree=()=>new InstancedMesh(geometry,material,2)
  const stand={bark:tree(),crown:tree(),index:2,rows:[7,8]}
  const place=(slot,x)=>{
    for(const m of [stand.bark,stand.crown]){
      m.setMatrixAt(slot,new Matrix4().makeTranslation(x,0,67))
      m.instanceMatrix.needsUpdate=true
    }
  }
  place(0,14);place(1,18)
  const layout={b:{id:5},origin:[0,67]},room={group:mesh(),level:1}
  const rooms={live:new Map([[layout,room]]),detailRooms:new Set([layout])}
  const street=new Street(detail,{camera:eye.camera,player:{x:0,z:67,elapsed:0},rooms,people:{selected:[]},gfx:{lights:{maps:new Map()}}})
  const prop={obj:mesh(),x:3,z:67},cells=new Map([[2,prop]])
  const sources={arch:{live:new Map()},site:{cells},woods:{layers:[[stand]]},grass:{mesh:mesh()},terrain:{tiles:new Map()}}
  const present=()=>{street.present(sources,eye);detail.select(eye)}
  const get=key=>street.records.get(key).part
  present()
  const original=get('prop/2/body'),bark=get('tree/7/bark')
  assert.deepEqual(get('room/5/1').bounds,get('lighting/5/1').bounds)
  assert.notEqual(get('room/5/1').bounds,get('lighting/5/1').bounds)
  present()
  assert.equal(get('prop/2/body'),original)
  prop.x=-3;stand.rows.reverse();place(0,18);place(1,15)
  present()
  assert.equal(get('prop/2/body').area,'-1_0')
  assert.equal(detail.selection(partKey(original)),undefined)
  assert.equal(get('tree/7/bark'),bark)
  assert.equal(bark.bindings.slot,1)
  assert.equal(bark.transform.elements[12],15)
  const replacement=prop.obj=mesh()
  room.level=2
  present()
  assert.equal(get('prop/2/body').bindings,replacement)
  assert(!street.records.has('room/5/1'))
  assert(street.records.has('lighting/5/2'))
  cells.clear();stand.index=0;rooms.detailRooms.clear()
  present()
  assert.deepEqual([...street.records.keys()],['grass/meadow/body'])
  street.dispose()
  assert.deepEqual(detail.snapshot(),[])
})

test('room registration sees edited and unindexed shell vertices without a second Three attribute walk',t=>{
  const detail=new Detail(),eye=view(),group=new Group(),layout={b:{id:8},origin:[3,67]}
  const rooms={live:new Map([[layout,{group,level:1}]]),detailRooms:new Set([layout])}
  const street=new Street(detail,{camera:eye.camera,player:{x:3,z:67,elapsed:0},rooms,people:{selected:[]},gfx:{lights:{maps:new Map()}}})
  const sources={arch:{live:new Map()},site:{cells:new Map()},woods:{layers:[[]]},grass:{mesh:new Mesh(new BoxGeometry())},terrain:{tiles:new Map()}}
  const batch=new Batch()
  batch.positions=Array(3*1025).fill(-0)
  batch.indices=[0,1,2]
  const g=batch.geometry(),p=g.attributes.position,other=batch.geometry()
  p.array.set([-.123456789,0,42.17],3*1024)
  const target=other.attributes.position.clone().setXYZ(2,0,6,0)
  other.morphAttributes.position=[target]
  group.position.set(3,1,67);group.rotation.y=.71
  group.add(new Mesh(g),new Mesh(other))
  const expected=new Box3().setFromObject(group),local=g.boundingBox
  g.boundingBox=other.boundingBox=null
  const scan=t.mock.method(Box3.prototype,'setFromBufferAttribute')
  street.present(sources,eye)
  assert.deepEqual(g.boundingBox,local)
  assert.deepEqual(street.records.get('room/8/1').part.bounds,expected)
  assert.deepEqual(street.records.get('lighting/8/1').part.bounds,expected)
  assert(!scan.mock.calls.some(c=>c.arguments[0]===p))
  assert(scan.mock.calls.some(c=>c.arguments[0]===target))
  rooms.detailRooms.clear();street.present(sources,eye)
  p.setXYZ(5,-89,4,13);p.needsUpdate=true;g.boundingBox=null
  rooms.detailRooms.add(layout);street.present(sources,eye)
  assert.equal(g.boundingBox.min.x,-89)
  assert.equal(local.min.x,Math.fround(-.123456789))
  street.dispose()
})
