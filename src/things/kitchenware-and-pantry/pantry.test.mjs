import {assembly} from './assembly.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogue,fit,unit,drawer,stock,board,extractJar} from './index.ts'
import {capacity,register} from './storage.ts'
import {furniture} from '../furniture-asset-contract/index.ts'
import {readAsset} from '../asset-pipeline/index.ts'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Box3,Vector3} from 'three'
const glb=async path=>{
 const data=readFileSync(path)
 return (await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.length),'')).scene
}
test('authored kitchen remains scenic',async()=>{
 const sink=await glb('public/assets/sink.glb')
 sink.updateMatrixWorld(true)
 const stack=new Box3()
 for(const name of ['WashPlate','Mug','Stack_0','Stack_1','Stack_2']){
  const b=new Box3().setFromObject(sink.getObjectByName(name),true)
  if(name.startsWith('Stack'))stack.union(b)
  const size=b.getSize(new Vector3()).toArray().map(x=>Math.round(x*1000))
  assert.deepEqual(size,name==='Mug'?[86,99,119]:[238,24,238])
 }
 assert.equal(Math.round(stack.getSize(new Vector3()).y*1000),42)
})
test('decoded bounds and support contacts',async()=>{
 const service=furniture(new AbortController().signal)
 assert.equal(catalogue().length,127)
 for(const r of catalogue()){
  assert.equal(fit(r,board).ok,r.form!=='wok',r.key)
  if(r.food)continue
  const path='public/assets/things/kitchenware-and-pantry/'+r.key+'/'
  const a=readAsset(JSON.parse(readFileSync(path+'manifest.json')))
  if(['tray','rack'].includes(r.form))register(service,a,r)
  const mesh=(await glb(path+r.key+'-l0.glb')).children[0]
  const {parts,support}=assembly(r,mesh.geometry).layout
  assert.ok(support.length>=3,r.key)
  assert.equal(parts.reduce((n,p)=>n+p.mass,0),r.mass)
  if(r.lid)assert.equal(parts.filter(p=>p.lid).reduce((n,p)=>n+p.mass,0),200)
  const box=new Box3().setFromObject(mesh,true)
  assert.ok(Math.abs(box.min.y)<.00001,r.key)
  assert.ok(box.max.y<=r.size[1]/1000+.00004,r.key)
  assert.ok(box.min.x>=(r.centre-r.size[0]/2)/1000-.000001&&box.max.x<=(r.centre+r.size[0]/2)/1000+.000001,r.key)
  assert.ok(Math.max(-box.min.z,box.max.z)<=r.size[2]/2000+.000001,r.key)
 }
 service.clear()
})
test('clearances and nested projection',()=>{
 const r=unit('side-1')
 assert.equal(fit(r,{...board,drain:220}).radial,10)
 assert.equal(r.mass*4,1280)
 assert.equal(fit(unit('skillet-1'),{width:600,depth:600,height:500,ring:290}).ok,true)
 for(const gap of [-1,0,1,2])assert.equal(fit(unit('wok-1'),{...board,width:500,gap}).ok,[0,1].includes(gap))
 const a=drawer(6)
 assert.equal(a.mass,1440);assert.equal(new Set(a.pieces.map(x=>x.id)).size,24)
 assert.equal(a.pieces.filter(x=>x.top).length,4)
 assert.equal(drawer(7).short,1);assert.equal(drawer(6,349).placed,0)
 assert.equal(drawer(6,350,269).placed,0);assert.equal(drawer(6,350,270).placed,1)
 assert.equal(extractJar(122),false);assert.equal(extractJar(123),true)
})
test('initial stock and hard limits',()=>{
 const row=capacity()
 assert.equal(row.load.mass,1772);assert.equal(row.load.volume,2587648)
 for(const a of [capacity(75),capacity(76,1771),capacity(76,1772,3)])assert.equal(a.ok,false)
 assert.equal(stock(2215).length,4);assert.equal(stock(2214).length,3)
})
