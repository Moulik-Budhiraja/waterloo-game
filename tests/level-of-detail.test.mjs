import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,BoxGeometry,InstancedMesh,Matrix4,Mesh,MeshBasicMaterial,PerspectiveCamera,Vector3} from 'three'
import {Detail,partKey} from '../src/things/level-of-detail/index.ts'
import {Street} from '../src/things/level-of-detail/street.ts'

const view=()=>({camera:new PerspectiveCamera(60,1,.1,500),width:844,height:390,pass:'eye',profile:'touch',signature:'walk'})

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
