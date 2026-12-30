import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {Batch} from '../src/mesh.ts'
import {doorBanks,doorReplay} from '../src/things/level-of-detail/entrances.ts'
import {clipSurfaces,rigidSurface} from '../src/things/level-of-detail/clip.ts'

function house(x,z,walls){
  const b=new Batch()
  b.face(x,0,z,.9,2,0x31424a,159)
  b.face(x,.2,z+.01,1,.1,0x212121,4)
  return b.mesh(walls,false)
}
function street(){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,1,.1,200)
  const walls=new T.MeshLambertMaterial({vertexColors:true})
  rigidSurface(walls)
  const models=[],list=[],draws=[],uploads=[]
  const renderer={xr:{isPresenting:false},sortObjects:true,renderBufferDirect(c,s,g,m,o){
    const rows=[]
    for(let k=g.drawRange.start;k<Math.min(g.index.count,g.drawRange.start+g.drawRange.count);k++){
      const vertex=g.index.getX(k),data=[]
      for(const name of ['position','normal','color','surface','uv']){
        const a=g.attributes[name]
        for(let d=0;d<a.itemSize;d++)data.push(a.getComponent(vertex,d))
      }
      rows.push(data)
    }
    draws.push({o,rows})
  }}
  clipSurfaces(renderer)
  function add(x,z){
    const bank=new T.Group(),mesh=house(x,z,walls)
    bank.add(mesh);scene.add(bank)
    models.push({bank})
    const row={id:mesh.id,object:mesh,geometry:mesh.geometry,material:walls,group:null,groupOrder:0}
    list.push(row)
    return row
  }
  for(let i=0;i<7;i++)add(i-3,-16)
  add(34,16)
  scene.updateMatrixWorld()
  doorBanks(renderer,scene,camera,{live:models,gfx:{walls}})
  const prepare=(rows=list,c=camera)=>scene.doorRows(renderer,c,rows,o=>uploads.push(o))
  function run(rows){
    draws.length=0
    for(const {object,material,geometry} of rows)
      renderer.renderBufferDirect(camera,scene,geometry,material,object,null)
    return draws.flatMap(d=>d.rows)
  }
  return {prepare,run,draws,uploads,list,walls,scene,camera,renderer,add}
}

test('closed entrances keep every submitted vertex through turns and individual doors opening',()=>{
  const {run,prepare,scene,camera,list,draws,uploads,add}=street()
  const original=list.slice()
  function check(rows){
    const expected=run(rows)
    const combined=prepare(rows)
    assert.equal(combined.length,1)
    assert.deepEqual(run(combined),expected)
    assert.equal(draws.length,1)
    assert.equal(doorReplay(scene,camera,rows),combined)
    assert.equal(doorReplay(scene,new T.Camera(),rows),rows)
    assert.notEqual(doorReplay(scene,camera,rows.slice()),combined)
    assert.ok(rows.every(row=>row.object.visible&&row.object.geometry===row.geometry))
    return combined[0].geometry
  }
  const first=check(list),v=first.index.version
  assert.equal(check(list),first)
  assert.equal(first.index.version,v)
  assert.equal(check(list.slice(1,6).reverse()),first)
  assert.ok(first.index.version>v)
  assert.equal(check(list),first)
  assert.deepEqual(list,original)
  assert.equal(uploads.filter(o=>o.parent).length,0)
  let disposed=0
  first.addEventListener('dispose',()=>disposed++)
  add(.28,-31)
  const replacement=check(list)
  assert.notEqual(first,replacement)
  assert.equal(disposed,1)
  list[1].geometry.dispose()
  assert.equal(doorReplay(scene,camera,list),list)
  list.splice(1,1)
  assert.notEqual(check(list),replacement)
})

test('edited geometry and custom draws cannot leave stale closed doors in the batch',()=>{
  for(const change of [
    o=>{o.matrixWorld.makeTranslation(1,0,0)},
    o=>{o.material=new T.MeshLambertMaterial()},
    o=>{o.castShadow=true},
    o=>{o.receiveShadow=false},
    o=>{o.onBeforeRender=()=>{}},
    o=>{o.onAfterRender=()=>{}},
    o=>{o.geometry.index.needsUpdate=true},
    o=>{o.geometry.attributes.normal.normalized=true},
    o=>{o.geometry.attributes.uv.itemSize=3},
    o=>{o.geometry.attributes.color.needsUpdate=true},
    o=>{o.geometry.setDrawRange(3,3)},
    o=>{o.renderOrder=9}
  ]){
    const {prepare,list}=street()
    const previous=prepare()[0].geometry,first=list[0]
    change(first.object)
    const next=prepare()
    assert.equal(next[0],first)
    assert.equal(next.length,2)
    assert.notEqual(next[1].geometry,previous)
  }
  for(const name of ['position','uv','normal','color','surface']){
    const {prepare,run,list}=street()
    const g=list[0].geometry,previous=prepare()[0].geometry
    const a=g.attributes[name].clone()
    a.setX(0,a.getX(0)+1)
    g.setAttribute(name,a)
    const next=prepare()
    assert.notEqual(next[0].geometry,previous)
    assert.deepEqual(run(next),run(list))
  }
})

test('a mirror, disabled material, small group or special render order keeps original draws',()=>{
  const {prepare,list,renderer,walls,camera,scene}=street()
  const few=list.slice(0,3)
  assert.equal(prepare(few),few)
  assert.equal(prepare(list,camera.clone()),list)
  for(const [o,k,value]of [
    [scene,'overrideMaterial',new T.MeshBasicMaterial()],[renderer.xr,'isPresenting',true],
    [renderer,'sortObjects',false],[walls,'wireframe',true],[walls,'depthWrite',false],
    [walls,'depthFunc',T.LessDepth],[walls,'polygonOffset',true],[walls,'displacementMap',new T.Texture()],
    [walls,'transparent',true],[walls,'onBeforeRender',()=>{}],[list[1],'groupOrder',2],[list[1],'group',{}]
  ]){
    const old=o[k]
    assert.equal(prepare().length,1)
    o[k]=value
    assert.equal(prepare(),list,k)
    assert.equal(doorReplay(scene,camera,list),list)
    o[k]=old
  }
})

test('entrances never move across an intervening opaque draw on descent',()=>{
  const {prepare,run,list,walls,camera}=street()
  camera.rotation.x=-Math.PI/2
  camera.position.set(0,154,-16);camera.updateMatrixWorld()
  const mesh=house(0,-16,walls)
  const sill={...list[0],id:mesh.id,object:mesh,geometry:mesh.geometry}
  const rows=[...list.slice(0,3),sill,...list.slice(3)]
  const expected=run(rows)
  const batch=prepare(rows)
  assert.deepEqual(batch.slice(0,4),rows.slice(0,4))
  assert.equal(batch.length,5)
  assert.deepEqual(run(batch),expected)
  const split=[...list.slice(0,3),sill,...list.slice(3,6)]
  assert.equal(prepare(split),split)
})
