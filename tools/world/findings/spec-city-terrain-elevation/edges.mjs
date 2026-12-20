// Diagnostic complement to groundQA.scan. Keep one live mesh and its open borders.
// Unlike scan, print the actual split locations so the discrepancy can be replayed.
import {readFileSync} from 'node:fs'
import {data,ground} from '../../../../tests/world.mjs'
import {Terrain} from '../../../../src/terrain.ts'
import {Surfaces} from '../../../../src/things/ground-surfaces/index.ts'
import {Atlas} from '../../../../src/things/ground-surfaces/atlas.ts'
import {borders} from '../../../../src/things/ground-surfaces/borders.ts'
import assert from 'node:assert/strict'

const root='public/assets/things/ground-surfaces/'
const manifest=JSON.parse(readFileSync(root+'manifest.json'))
const index=ground.surfaces=new Surfaces(data,ground)
const t=new Terrain(data,ground,{}),open=new Map(),missing=[],different=[]
const merchant=[]
let shared=0,paired=0,badHeight=0,codes=0
for(const key of [...t.all].sort()){
 const [i,j]=key.split('_').map(Number),x=256*i,z=256*j
 const b=readFileSync(root+key+'.bin')
 index.pages.set(key,new Atlas(key,b.buffer.slice(b.byteOffset,b.byteOffset+b.length),manifest.splits?.[key]))
 const g=t.shape(x,z)
 try{
  const faces=index.tiles.get(key),limits=borders(g,x,z)
  if(key==='3_2')for(const [u,v] of [[1005.5,664.2],[1018.442,656.618],[1017.5,672.5]]){
   const hit=index.groundAt(u,v)
   merchant.push({u,v,raw:ground.raw(u,v),at:ground.at(u,v),face:hit?.y,id:hit?.part,code:hit?.code})
  }
  for(const [side,[dx,dz]] of [[0,-1],[1,0],[0,1],[-1,0]].entries()){
   const other=(i+dx)+'_'+(j+dz)
   if(!t.all.has(other))continue
   const name=[key,other].sort().join('/'),prior=open.get(name),edge=new Map()
   for(const n of limits[side]){
    const u=x+(dx?dx>0?256:0:n),v=z+(dz?dz>0?256:0:n)
    const hit=faces.locate(Math.floor(u/2)+256*Math.floor(v/2),u,v)
    const row={u,v,id:hit?.part.id??'void',code:hit?.part.code??8,y:hit?.y??ground.at(u,v)}
    edge.set(n,row)
    if(!prior)continue
    const a=prior.get(n)
    if(!a){missing.push([name,key,row]);continue}
    paired++
    if(Math.abs(a.y-row.y)>.001)badHeight++
    if(a.code!==row.code)codes++
    if(a.code!==row.code||a.id!==row.id)different.push([name,a,row])
    prior.delete(n)
   }
   if(prior){
    shared++
    for(const row of prior.values())missing.push([name,other,row])
    open.delete(name)
   }else open.set(name,edge)
  }
 }finally{g.dispose();index.pages.delete(key)}
}
assert.equal(open.size+index.tiles.size+index.pages.size,0)
console.log(JSON.stringify({shared,paired,badHeight,codes,merchant,missing,different},null,2))
