// Read just the published survey's local cells from the candidate register.
// Geometry-only links are diagnostic and never override an approved alias.
import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {base} from './pages.mjs'
import {hash} from '../placement-data/records.mjs'
import {overlap} from './reconcile.mjs'
const dir=join(process.argv[2],base)
const read=(d,c)=>{
 const bytes=fs.readFileSync(join(d,c?.file??'manifest.json'))
 if(c)assert.equal(hash(bytes),c.digest)
 return JSON.parse(bytes)
}
const key=c=>c.x+'_'+c.z
const index=new Map(read(dir).cells.map(c=>[key(c),c]))
const metres=p=>typeof p[0]==='number'?p.map(n=>n/100):p.map(metres)
const box=g=>{
 const points=g.coordinates.flat(g.type==='Polygon'?1:2)
 return [Math.min,Math.max].flatMap(f=>[0,1].map(i=>f(...points.map(p=>p[i]))))
}
function local(d,c){
 return read(d,c).rows.map(({id,geometry:g})=>({id,b:box(g),g:{type:g.type,coordinates:metres(g.coordinates)}}))
}
const links=new Map(),inverse=new Map(),multi=new Set()
for(const c of read(base).cells){
 const other=index.get(key(c)),targets=other?local(dir,other):[]
 for(const {id,b:[x,y,X,Y],g} of local(base,c)){
  if(!links.has(id))links.set(id,new Map())
  for(const {id:t,b,g:h} of targets){
   if(b[0]>=X||b[1]>=Y||b[2]<=x||b[3]<=y||links.get(id).has(t))continue
   if(h.type!=='Polygon'||g.type!=='Polygon')multi.add(id)
   const ratios=overlap(g,h)
   if(Math.min(...ratios)<1e-9)continue
   links.get(id).set(t,ratios)
   inverse.set(t,1+(inverse.get(t)??0))
  }
 }
}
let matched=0,unique=0
const out=fs.openSync(join(process.argv[2],'campus-links.ndjson'),'w')
for(const [id,list] of links){
 const pairs=[...list]
 if(pairs.length)matched++
 if(pairs.length===1&&inverse.get(pairs[0][0])===1&&Math.min(...pairs[0][1])>=.8)unique++
 if(id.includes('waterloo-0297')||id.endsWith('kitchener-2166381'))console.log(id,pairs)
 fs.writeSync(out,JSON.stringify({id,pairs,multipart:multi.has(id)})+'\n')
}
fs.closeSync(out)
console.log({survey:links.size,matched,unique,multipart:multi.size})
