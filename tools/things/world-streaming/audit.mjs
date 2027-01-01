import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {insideWorld} from '../../../src/geo.ts'
import {start,settle,pair} from './scale.mjs'
import {adopted} from '../street-prop-instancing/rows.mjs'
const read=path=>JSON.parse(readFileSync(path))
// A hydrant or drain is stored as the fixture that its page publishes.
const post=({family,p:[x,,z],a,code})=>family==='hydrant'?[x,z,a,family,code]:[x,z,a,'drain',family==='drain-double'?'double':null]
const order=(a,b)=>{const [x,z]=a.split('_').map(Number),[u,v]=b.split('_').map(Number);return x-u||z-v}
export function coverage(root){
  const dir=join(root,'assets/things/world-streaming'),file=name=>read(join(dir,name))
  const c=read('public/assets/campus.json'),a=read('public/assets/assembly.json'),p=read('public/assets/population.json')
  const rows=new Map(),outside=new Set(),live=new Set(),keys=[]
  const add=(r,set)=>{
    const list=rows.get(r.id)??[]
    rows.set(r.id,list);list.push(r.value);set.add(r.id)
  }
  for(const r of file(file('start.json').owners.url))add(r,outside)
  for(const f of readdirSync(dir).filter(f=>/^-?\d+_-?\d+\.json$/.test(f))){
    const page=file(f),[x,z]=page.bounds
    if(page.covered)keys.push(page.key)
    const ids=new Set()
    for(const r of page.records?file(page.records.url):[]){
      assert(!ids.has(r.id));ids.add(r.id)
      add(r,page.covered&&insideWorld(x+128,z+128)?live:outside)
    }
  }
  assert.deepEqual(keys.sort(order),c.tiles.sort(order))
  const counts={}
  for(const [layer,list] of Object.entries({...c,...c.streetPlan,...p,assembly:a})){
    if(layer!=='assembly'&&(!Array.isArray(list)||['tiles','center'].includes(layer)))continue
    counts[layer]=Object.keys(list).length
    for(const [i,value] of Object.entries(list)){
      const id=layer+':'+i,parts=rows.get(id)
      // This hydrant stands inside a building, so the game leaves it out.
      if(id==='posts:873'){assert(!parts,id);continue}
      assert(parts?.length,id)
      if(layer==='posts'&&adopted(value)){for(const item of parts)assert.deepEqual(post(item),value,id);continue}
      if(parts[0].parent!==id){for(const item of parts)assert.deepEqual(item,value,id);continue}
      // Recover original survey vertices in their original order, dropping
      // only synthetic boundary intersections introduced by clipping.
      const vertices=new Map()
      for(const piece of parts){
        assert.equal(piece.parent,id)
        for(const ring of [...piece.parts,...piece.holes??[]])for(const v of ring)vertices.set(String(v),v)
      }
      const recover=ring=>ring.map(v=>vertices.get(String(v)))
      const {parent,parts:cuts,holes,ends,...meta}=parts[0]
      const restored=Array.isArray(value)?recover(value):{...meta,p:recover(value.p)}
      if(value.holes)restored.holes=value.holes.map(recover)
      assert.deepEqual(restored,value,id)
    }
  }
  const people=new Map(p.people.map(q=>[q.id,q.household])),cars=new Map(p.fleet.map(v=>[v.id,v.household]))
  assert.equal(people.size,p.people.length);assert.equal(cars.size,p.fleet.length)
  for(const h of p.households){
    for(const id of h.members)assert.equal(people.get(id),h.id)
    for(const id of h.vehicles)assert.equal(cars.get(id),h.id)
  }
  for(const [a,,b] of p.edges)assert(people.has(a)&&people.has(b))
  for(const v of p.fleet)for(const id of v.permitted)assert(people.has(id))
  return {counts,keys,outside:[...outside].filter(k=>!live.has(k)),unmatchedHomes:p.households.filter(h=>!c.blocks.some(b=>b.id===h.home)).length}
}
export async function audit(browser,url,root,out){
  const evidence=coverage(root)
  writeFileSync(join(out,'coverage.json'),JSON.stringify(evidence))
  const {page,errors}=await start(browser,url)
  try{
    const before=await settle(page,'A')
    await pair(page,out,'A','before')
    for(const reverse of [false,true]){
      const pages=await page.evaluate(async keys=>{
        const rows={}
        for(const k of keys)rows[k]=await walk.streaming.inspect(k)
        return rows
      },reverse?[...evidence.keys].reverse():evidence.keys)
      if(reverse)assert.deepEqual(pages,evidence.pages)
      else evidence.pages=pages
    }
    await pair(page,out,'A','after')
    for(const i of [0,1])assert(readFileSync(join(out,'before-A'+i+'.png')).equals(readFileSync(join(out,'after-A'+i+'.png'))))
    assert.deepEqual(await page.evaluate(()=>walk.streaming.stats().keys),before.keys)
    assert.deepEqual(errors,[])
    console.log('audit',evidence.keys.length,evidence.counts,evidence.outside.length,evidence.unmatchedHomes)
  }finally{await page.close()}
}
