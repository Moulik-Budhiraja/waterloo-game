import assert from 'node:assert/strict'
import {BoxGeometry} from 'three'
import {readFileSync,readdirSync,existsSync,watch} from 'node:fs'
import {validateRecipe,readAsset,costFor,partsFor,socketsFor,shapesFor} from '../../../src/things/asset-pipeline/index.ts'
import {unpack,socket,budget,shells,texture,mipBytes} from './measure.mjs'
import {inputs,build} from './asset.mjs'

export const key='asset-pipeline/court-bench'
export const bench=()=>readAsset(JSON.parse(readFileSync('public/assets/things/'+key+'/manifest.json')))
export function fixtures(){
  const a=bench(),state={instance:'court-0'},tested=[]
  function reject(name,fn,pattern){
    assert.throws(fn,pattern)
    tested.push(name)
  }
  const {g}=unpack(readFileSync('public/assets/things/'+key+'/yellow-l0.glb'))
  const exported=g.nodes.find(n=>n.name==='socket__seat-0').translation
  const copy=structuredClone(a)
  const moved=d=>{
    copy.sockets[0].center=[exported[0]+d,...exported.slice(1)]
    socket(exported,copy.sockets[0].center)
  }
  moved(.001)
  reject('socket +1.1mm',()=>moved(.0011),/socket axis 0/)
  reject('missing texture',()=>inputs({inputs:[{path:'missing.png'}]},'tools/things/'+key),/ENOENT/)
  const invalid=(name,mutate,re)=>reject(name,()=>{const copy=structuredClone(a);mutate(copy);validateRecipe(copy)},re)
  invalid('duplicate part',r=>r.parts.push(r.parts[0]),/part frame/)
  invalid('65 vertex hull',r=>Object.assign(r.parts[0].shapes[0],{type:'hull',vertices:Array(65).fill([0,0,0])}),/hull vertices/)
  invalid('unbound bone',r=>r.clips.push({id:'turn',joint:'missing'}),/unbound bone/)
  invalid('parent cycle',r=>r.parts[0].parent='timber',/cycle/)
  invalid('zero seed underflow',r=>r.seed=-1,/seed/)
  const box=new BoxGeometry()
  shells(box)
  box.index.array.reverse()
  reject('reversed closed shell',()=>shells(box),/inward shell/)
  reject('1025 pixel prop',()=>texture(1025,1024,1024),/texture side/)
  for(const [n,b,c] of [[1,4,16],[4,84,48],[8,340,112]]){assert.equal(mipBytes(n,n),b);assert.equal(mipBytes(n,n,true),c)}
  const indices=new Uint16Array(24003).map((_,i)=>i%3)
  budget(indices.subarray(0,24000).length,1,'prop',0)
  reject('8001 triangles',()=>budget(indices.length,1,'prop',0),/triangles/)
  assert.equal(costFor(a,'yellow',0,state,4).triangles,10232)
  assert.equal(costFor(a,'yellow',0,state,0).downloadBytes,0)
  reject('fractional count',()=>costFor(a,'yellow',0,state,.5),/count/)
  assert.equal(partsFor(a,{...state,removed:['frame']}).length,0)
  assert.equal(socketsFor(a,{...state,timber:false}).length,0)
  assert.equal(shapesFor(a,{...state,present:false}).length,0)
  return tested
}
export async function interrupt(out,signal){
  const controller=new AbortController()
  let watcher,late
  try{
    await assert.rejects(build(key,out,{signal:controller.signal,onStage(dir,complete){
      late=complete
      watcher=watch(dir,()=>{
        const name=dir+'/yellow-l0.glb'
        if(!existsSync(name))return
        const b=readFileSync(name)
        if(b.length>=20&&b.readUInt32LE(8)===b.length)controller.abort()
      })
    }}),{name:'AbortError'})
  }finally{watcher?.close()}
  assert(!existsSync(out)&&!existsSync(out+'.lock'))
  await build(key,out,{compare:true,signal})
  const before=readFileSync(out+'/complete.json')
  assert.equal(late(),false)
  assert.deepEqual(readFileSync(out+'/complete.json'),before)
  assert.deepEqual(readdirSync(out+'/set').sort(),['manifest.json',...bench().variants[0].outputs])
}
