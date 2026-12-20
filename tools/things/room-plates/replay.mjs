// Serial CPU replay, independent of the Metal image comparisons. Use the
// actual Three scene, asset readers, resolver, bindings and disposal. No GL.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas,Path2D} from '@napi-rs/canvas'
import {MeshBasicMaterial,Group,PerspectiveCamera} from 'three'
import {venues,labels,interior} from '../../../tests/world.mjs'
import {storeys} from '../../../src/room.ts'
import {readRooms} from '../campus-room-registry/release.mjs'
import {createPlates} from '../../../src/things/room-plates/index.ts'
import {sheets,pins,keyFor,signId} from '../../../src/things/room-plates/campus.ts'
import {surveyed,fallback,separate} from '../../../src/things/room-plates/inventory.ts'
import * as library from '../../../src/things/material-library/index.ts'
import {recordCosts} from '../../../src/things/performance-budget/index.ts'
import {faultTests} from './reconcile.mjs'

const draft=process.argv[2],data=JSON.parse(readFileSync(process.argv[3]))
const book=JSON.parse(readFileSync('public/assets/things/room-plates/sites.json'))
const reader=readRooms(book.revision,draft,{test:true})
const signal=new AbortController(),cleanup=[]
globalThis.fetch=async(url,{signal})=>{
  signal.throwIfAborted()
  assert(/^\/assets\/things\/room-plates\/[a-z0-9./-]+$/.test(url)&&!url.includes('..'))
  return new Response(readFileSync('public'+url))
}
globalThis.document={createElement:tag=>{assert.equal(tag,'canvas');return createCanvas(1,1)}}
globalThis.Path2D=Path2D
globalThis.requestAnimationFrame=fn=>setImmediate(fn)
globalThis.matchMedia=()=>({matches:false})
const ctx={rooms:{live:new Map(),rendered:new Set()},gfx:labels,signal:signal.signal,
  camera:new PerspectiveCamera(),scene:new Group(),onCleanup:fn=>cleanup.push(fn)}
const renderer={domElement:Object.assign(new EventTarget(),{width:1440,height:900}),
  initTexture(){},compile:()=>new Set(),getContext:()=>({})}
const rooms={status:'ready',coverage:reader.coverage,open:async parent=>reader.open(parent)}
const materials={...library,openMaterials:()=>({ready:Promise.resolve({event:'materialsReady'}),
  pack:{arrays:[]},attach:()=>()=>{},release(){}})}
const lookup=new Map(book.floors.map(f=>[f.block+'/'+f.level,f]))
sheets.set(labels,lookup)
pins.set(labels,book.pins)
const run=createPlates({ctx,renderer,qa:true,library:materials},rooms)
const costs=recordCosts(()=>{throw Error('No device timing in CPU replay')})
const original=new MeshBasicMaterial()
const expected=new Map(),observed=new Map(),snapshots=new Map()
const locations=data.survey.flatMap(b=>b.parts)
const targets=venues.filter(l=>locations.some(m=>m.id.startsWith(l.b.id+'/')))
let counts=0,empty=0
try{
  const cold=new Map()
  for(const pin of book.pins){
    const h=reader.open(pin.parent)
    try{
      const hit=h.find(pin.number,pin.level)
      assert.equal(hit.status,'found')
      const found=await run.service.lookup(pin.parent,hit.record.id)
      assert(found&&found.number===pin.number&&found.code===pin.header)
      const door=found.entrances.find(e=>e.id===pin.id)
      assert(door&&!door.resident&&door.active&&Object.isFrozen(door.position))
      cold.set(door.id,door)
    }finally{h.release()}
  }
  assert.equal(cold.size,book.pins.length)
  assert.equal([...cold.values()].filter(p=>p.header==='DC'&&p.number==='1350').length,4)
  console.log({cold:cold.size})
  for(const reverse of [false,true]){
    for(const l of reverse?targets.toReversed():targets)for(const n of reverse?storeys(l).toReversed():storeys(l)){
      const r=interior(l,n),id=keyFor(r),sheet=lookup.get(id)
      const row=locations.find(m=>m.id===id)
      const owner=data.survey.find(b=>b.parts.includes(row))
      if(!reverse)expected.set(id,row.record.map(p=>p.id))
      if(!sheet&&!surveyed(r)){
        assert.equal(run.service.attachFloor(r),undefined)
        assert(!row.record.length)
        observed.set(id,[]);empty++;continue
      }
      separate(r,original)
      r.body=r.m.geometry()
      if(r.glass.indices.length)r.glazing=r.glass.geometry()
      r.ready=Promise.resolve()
      const handle=run.service.attachFloor(r)
      assert.equal(run.service.attachFloor(r),handle)
      await handle.ready
      const s=handle.stats()
      assert.equal(s.stage,'ready',id+' '+s.reason)
      assert.equal(s.sets,1)
      assert(!s.old&&s.handles&&s.bytes)
      assert.equal(costs.owner(handle.kit.rows,'catalogue'),'room-plates')
      assert.equal(s.rows.length,row.record.length)
      const draw=s.rows.map(q=>[q.id,q.mount.position,q.mount.yaw,q.number])
      if(reverse)assert.deepEqual(draw,snapshots.get(id))
      else snapshots.set(id,draw)
      if(sheet)assert.deepEqual(s.ids.toSorted(),sheet.faces.map(f=>signId(sheet,f)).sort())
      const ids=s.rows.map(q=>{
        const hit=row.record.find(p=>p.id===id+'/'+q.opening+'/corridor')
        assert(hit&&hit.text===q.number,id+' '+q.opening)
        assert.equal(q.parent,owner.id)
        const pin=cold.get(q.id)
        if(pin){
          assert.equal(q.room,pin.room)
          assert.deepEqual(q.mount.position,pin.position)
          assert.deepEqual(q.mount.reader,pin.reader)
          assert.equal(q.mount.yaw,pin.yaw)
        }
        assert.deepEqual(q.mount.reader,hit.reader)
        assert(q.mount.hits.every(d=>Math.abs(d)<=.001))
        return hit.id
      })
      observed.set(id,ids)
      const mesh=handle.kit.group
      r.group.visible=false;assert.equal(mesh.parent,r.group)
      r.group.visible=true;assert(mesh.visible)
      handle.release();handle.release()
      assert(!handle.stats().handles&&!handle.stats().sets&&!handle.stats().bytes&&fallback.get(r).visible)
      for(const free of r.cleanup.splice(0))free()
      assert.equal(run.live.size,0)
      assert(!mesh.parent)
      r.body.dispose();r.glazing?.dispose();fallback.get(r)?.geometry.dispose()
      counts++
      if(counts%40===0)console.log({counts,id,reverse})
    }
  }
  for(const pin of cold.values()){
    const result=await run.service.lookup(pin.parent,pin.room)
    const same=result?.entrances.find(e=>e.id===pin.id)
    assert(same&&!same.resident&&same.active,pin.id)
    assert.deepEqual(same.position,pin.position)
  }
  console.log({counts,empty,faults:faultTests(expected,observed)})
}finally{
  costs.disconnect()
  for(const fn of cleanup.reverse())fn()
  original.dispose()
}
