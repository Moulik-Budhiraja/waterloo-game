import assert from 'node:assert/strict'
import test from 'node:test'
import {random} from '../../geo.ts'
import {Atlas} from '../ground-surfaces/atlas.ts'
import {hash} from '../material-library/catalog.ts'
import {occupied,resolve,survey} from './sites.ts'

// A sidewalk with fractional sections, two corners and a page boundary.
const ring=[[8111.13,8201],[8111.13,8265.44],[8111.13,8265.44],[8184.53,8265.44],
 [8197.8,8265.44],[8266.5,8239.3],[8266.5,8201],[8153.24,8201],[8119,8201]]
const keys=['31_32','32_32']
function sheet(key,polygon){
 const [i,j]=key.split('_').map(Number)
 const bytes=new DataView(new ArrayBuffer(29+8*polygon.length))
 const int=(at,n)=>bytes.setInt32(at,n,true)
 int(0,0x33444e47);int(4,i*256);int(8,j*256);int(12,1)
 bytes.setUint8(16,3);bytes.setUint8(17,1);bytes.setUint16(18,1,true)
 int(20,1);bytes.setUint8(24,97);int(25,polygon.length)
 polygon.forEach(([x,z],k)=>{int(29+8*k,Math.round(x*1e5));int(33+8*k,Math.round(z*1e5))})
 return new Atlas(key,bytes.buffer)
}

function plan(seed){
 return survey({blocks:[],streets:[],props:[],trees:[[8111.13,8208.75],[8111.13,8209.75],[8219.2,8201]],
  areas:[{p:ring,type:'paved'}]},seed)
}
function read(propose,compact,change){
 const pages=new Map(keys.map(k=>[k,sheet(k,ring)])),queries=[]
 const hit={part:'walk',code:3,level:'ground',slope:0,y:4}
 const ground={pages,groundAt(x,z){
  queries.push([x,z])
  if(queries.length===1)change?.(pages)
  return hit
 },supportsAt:()=>[hit]}
 const rows=propose(ground,keys,compact)
 return {rows,queries}
}

test('compact crack runs match the full survey around corners, obstructions and replaced sheets',()=>{
 const propose=plan(17)
 const full=read(propose,false)
 assert(full.rows.length>1)
 assert.deepEqual(read(propose,true),full)
 const retire=pages=>pages.clear()
 const changed=read(propose,false,retire)
 assert(changed.rows.length<full.rows.length)
 assert.deepEqual(read(propose,true,retire),changed)
 assert.deepEqual(read(propose,true),full)
})

test('a custom pavement reader still sees both probes in forward order',()=>{
 const propose=plan(9)
 function calls(compact){
  const log=[],pages=new Map(keys.map(k=>[k,sheet(k,ring)]))
  for(const p of pages.values()){
   const lookup=p.resolve.bind(p)
   Object.defineProperty(p,'resolve',{get(){
    log.push('read')
    return (x,z)=>{log.push([x,z]);return lookup(x,z)}
   }})
  }
  const rows=propose({pages,groundAt:()=>({part:'walk'}),supportsAt:()=>[]},keys,compact)
  return {log,rows}
 }
 const full=calls(false)
 assert(full.log.length>100)
 assert.deepEqual(calls(true),full)
})

test('all growth draws retain their full tuple prefix and explicit overrides',()=>{
 for(const tuple of [[],[''],['crew\0é🚆',-0,'𐀀','\ud800',23],['plot','x'.repeat(340),-9]]){
  const row={tuple,id:'a',x:1,z:2},soil=()=>({part:'turf',code:1,level:'ground',slope:0,y:0})
  const draws=Object.fromEntries(['occupancy','species','form','size','heads','turn'].map(k=>[k,random(hash(...tuple,k))()]))
  assert.deepEqual(resolve([row],soil),resolve([row],soil,{a:draws}))
  assert.equal(resolve([row],soil,{a:{size:0}})[0].size,.85)
 }
})

test('compact refits retain exactly the active one-hop neighbours across a page seam',()=>{
 const curbs=Array.from({length:318},()=>[])
 curbs[317]=[[8170,8201],[8210,8201]]
 const propose=survey({date:'2026-12-01',blocks:[],props:[],trees:[],streetPlan:{curbs,patches:[]},
  streets:[{type:'fence',p:[[8170,8201],[8182.75,8201],[8210,8201]]},
   {type:'fence',p:[[8192,8175],[8192,8220]]}],
  areas:[{type:'vacant',p:[[8189,8199],[8195,8199],[8195,8205],[8189,8205]]}]})
 const ground={groundAt:()=>null,supportsAt:()=>[]}
 for(const active of [keys,keys.slice(1),keys.slice(0,1),keys.toReversed()]){
  const all=propose(ground,active,false)
  const anchors=all.filter(r=>r.run==='317'||occupied(r.habitat,r.regime,random(hash(...r.tuple,'occupancy'))()))
  const expected=all.filter(r=>anchors.some(a=>Math.hypot(a.x-r.x,a.z-r.z)<.5))
  assert(expected.length>anchors.length&&all.length>expected.length)
  assert.deepEqual(propose(ground,active,true),expected)
 }
})

test('retained pavement reads cell edits, new coordinates, page replacements and missing support',()=>{
 const p=structuredClone(ring),pages=new Map(keys.map(k=>[k,sheet(k,p)]))
 const propose=survey({blocks:[],streets:[],props:[],trees:[],areas:[{p,type:'parking'}]})
 const ground={revision:1,pages,groundAt:()=>({part:'walk',code:3}),supportsAt:()=>[]}
 const read=()=>{
  const full=propose(ground,keys)
  assert.deepEqual(propose(ground,keys,true),full)
  return full
 }
 const first=read()
 assert(first.length>1)
 for(const plan of pages.values())plan.parts[0].code=1
 assert.equal(read().length,0)
 for(const plan of pages.values())plan.parts[0].code=3
 assert.deepEqual(read(),first)
 // A page can replace or empty the cells under a path without changing
 // the page identity or advancing the ground revision.
 const buckets=[...pages.values()].flatMap(({regions:{cells}})=>[...cells].map(([k,list])=>({cells,k,list})))
 for(const {cells,k} of buckets)cells.set(k,[])
 assert.equal(read().length,0)
 for(const {cells,k,list} of buckets)cells.set(k,list)
 assert.deepEqual(read(),first)
 for(const {list} of buckets)list.length=0
 assert.equal(read().length,0)
 for(const k of keys)pages.set(k,sheet(k,p))
 assert.deepEqual(read(),first)
 p[0][0]+=4.5
 assert.notDeepEqual(read(),first)
 for(const k of keys)pages.set(k,sheet(k,p))
 assert(read().length>0)
 ground.groundAt=()=>null
 assert.equal(read().length,0)
})

test('successive survey keys reuse only identical fields before the final draw',()=>{
 const tuples=[['',0],['',1],['x\0é🚆',-0,'\ud800',23],['x\0é🚆',0,'\ud800','\udfff'],
  ['x\0é🚆',0,'\ud800',0],['x\0é🚆',1,'\ud800',0],['x\0é🚆',1],[],[''],['x',2]]
 const rows=tuples.map((tuple,i)=>({tuple,x:i,z:0,id:String(i)}))
 const soil=()=>({part:'turf',code:1,level:'ground',slope:0,y:0})
 assert.deepEqual(resolve(rows,soil),resolve(rows,soil,{}))
})
