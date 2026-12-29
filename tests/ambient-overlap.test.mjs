import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,BufferGeometry,Float32BufferAttribute,Mesh,MeshLambertMaterial,PlaneGeometry,Vector3} from 'three'
import {bake,bakeSteps} from '../src/things/ambient-light-and-occlusion/atlas.ts'
import {directions} from '../src/things/ambient-light-and-occlusion/index.ts'
import {overlap} from '../src/things/ambient-light-and-occlusion/overlap.ts'
import {snapshot} from '../src/things/ambient-light-and-occlusion/scene.ts'
import {pageBuilder} from '../src/things/ambient-light-and-occlusion/triangles.ts'
import {transport} from '../src/things/ambient-light-and-occlusion/request.ts'

import {names} from '../src/things/ambient-light-and-occlusion/source.ts'

const source=names()
const here={x:0,y:0,z:0},next={x:16,y:-.001159,z:0}
function stage(objects,centre,saved){
  const history=overlap(centre,saved)
  const builder=pageBuilder(centre,80,undefined,history),batch=transport(objects,source)
  let recycle,masks
  for(;;){
    const message=batch(recycle)
    const transfer=structuredClone(message,{transfer:[message.buffer]})
    masks??=transfer.masks
    builder.add(transfer.objects.map(p=>({...p,mask:p.mask===undefined?undefined:masks[p.mask]})))
    recycle=transfer.buffer
    if(!transfer.more)break
  }
  const faces=builder.finish()
  history.finish(faces)
  return {history,faces}
}
function compare(objects,centre,saved){
  const {history,faces}=stage(objects,centre,saved)
  const steps=bakeSteps(faces,centre,()=>{},history)
  let result
  do result=steps.next();while(!result.done)
  const expected=bake(objects,centre)
  assert.equal(Buffer.compare(Buffer.from(result.value.data.buffer),Buffer.from(expected.data.buffer)),0)
  assert.deepEqual(result.value.inferred,expected.inferred)
  assert.equal(result.value.faces,expected.faces)
  return history.saved
}
function scene(){
  const material=()=>new MeshLambertMaterial({color:0x476699})
  const ground=new Mesh(new PlaneGeometry(80,48).rotateX(-Math.PI/2),material())
  const roof=new Mesh(new BoxGeometry(6,.25,4),material())
  roof.position.set(7,2,0)
  const car=new Mesh(new BoxGeometry(2,1.75,4),material())
  car.position.set(2,.9,-3)
  const glass=new Mesh(new BoxGeometry(2.1,.6,3),new MeshLambertMaterial({transparent:true,opacity:.245}))
  glass.position.set(2,1.5,-3)
  // This triangle enters the 30 m fine detail region on a 16 m step.
  const edge=new Mesh(new BufferGeometry().setAttribute('position',new Float32BufferAttribute([
    30.4,.12,.42,30.6,.12,.42,30.5,.12,.6
  ],3)),material())
  function capture(centre,parked=true){
    const objects=snapshot(parked?[ground,roof,edge,car,glass]:[ground,roof,edge],centre,80,undefined,undefined,undefined,true)
    objects[0].ground=true
    return objects
  }
  return {capture,roof,edge,car}
}

test('adjacent and same-centre bakes preserve every word through fine detail, glass, transforms and changed vertices',()=>{
  const {capture,roof,edge,car}=scene()
  const start=compare(capture(here),here)
  assert.equal(start.values.byteLength,96*96*8)
  let saved=compare(capture(next),next,start)
  assert.notEqual(start.parts.size,0)
  const up=new Vector3(0,1,0),data=new Uint16Array(4)
  const {history}=stage(capture(next,false),next,saved)
  const read=history.reader(saved.anchors,directions(up))
  const use=(x,z)=>read(new Vector3(x+.5,0,z+.5),up,data,0,4*((z+48)*96+x+32))
  assert.equal(use(2,-3),false)
  assert.equal(use(25,12),true)
  saved=compare(capture(next,false),next,saved)
  saved=compare(capture(next),next,saved)
  roof.geometry.attributes.position.setY(0,1.5)
  roof.geometry.attributes.position.needsUpdate=true
  edge.position.y=.49
  car.material.color.set(0x00ff20)
  saved=compare(capture(next),next,saved)
  roof.rotation.y=.4
  compare(capture(here),here,saved)
})

test('unknown input, duplicate identifiers, off-grid centres and changed anchors decline reuse',()=>{
  const {capture}=scene()
  const objects=capture(here),saved=compare(objects,here)
  assert.equal(stage(structuredClone(objects),here,saved).history.reader(saved.anchors,[]),undefined)
  assert.equal(stage([...objects,objects[0]],here,saved).history.reader(saved.anchors,[]),undefined)
  assert.equal(stage(objects,{...here,x:.25},saved).history.reader(saved.anchors,[]),undefined)
  const {history}=stage(objects,here,saved),anchors=saved.anchors.slice()
  const up=new Vector3(0,1,0),point=new Vector3(.5,0,.5),data=new Uint16Array(4)
  const read=history.reader(anchors,directions(up)),index=4*(48*96+48)
  assert.equal(read(point,up,data,0,index),true)
  anchors[index+2]=.99
  assert.equal(read(point,up,data,0,index),false)
})

test('a replacement ignores cancelled overlaps and sends an independent page',async t=>{
  const original=globalThis.self
  t.after(()=>{if(original)globalThis.self=original;else delete globalThis.self})
  const {capture,car}=scene()
  const done=Promise.withResolvers(),pages=[]
  const first=capture(here),cancelled=capture(next,false)
  car.position.x=13
  const last=capture(next)
  globalThis.self={postMessage(message,options){
    const data=structuredClone(message,options)
    if(data.stage==='near'&&data.job===2)queueMicrotask(()=>send(3,last,next))
    if(!data.page)return
    pages.push(data.job)
    if(data.job===1)queueMicrotask(()=>send(2,cancelled,next))
    else done.resolve(data.page)
  }}
  await import('../src/things/ambient-light-and-occlusion/worker.ts?overlap')
  function send(job,objects,centre){
    const batch=transport(objects,source)()
    assert.equal(batch.more,false)
    self.onmessage({data:structuredClone({...batch,job,centre,reuse:true},{transfer:[batch.buffer]})})
  }
  send(1,first,here)
  const page=await done.promise
  assert.deepEqual(pages,[1,3])
  assert.equal(Buffer.compare(Buffer.from(page.data.buffer),Buffer.from(bake(last,next).data.buffer)),0)
})
