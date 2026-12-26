import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {data,plan,phys} from '../../../tests/world.mjs'
import {cleared} from '../../../src/edge-stones.ts'
import {Atlas} from '../../../src/things/ground-surfaces/atlas.ts'
import {profile} from '../../../src/things/rain-rendering/profile.ts'

const output=resolve(process.argv[2])
assert(!output.startsWith(process.cwd()+sep))
const base='public/assets/things/ground-surfaces/'
const manifest=JSON.parse(readFileSync(base+'manifest.json'))
const keys=Object.keys(manifest.pages).sort()
assert.deepEqual(keys,[...new Set(data.tiles)].sort())
const water=new Set()
for(const key of keys){
  const b=readFileSync(base+key+'.bin')
  const atlas=new Atlas(key,b.buffer.slice(b.byteOffset,b.byteOffset+b.length),manifest.splits?.[key])
  for(const part of atlas.parts)if(part.code===6)water.add(part.id)
}
const shelters=data.streetPlan.posts.flatMap(([x,z,,kind,label],i)=>kind==='shelter'?
  [{i,x,z,label,reason:plan.at(x,z)?'building':plan.nearEntrance(x,z,.65)?'entrance':phys.wet(x,z)?'wet':'shelter'}]:[])
const trees=data.trees.map(([x,z],i)=>({i,reason:plan.nearEntrance(x,z,.55)?'entrance':cleared(x,z)?'cleared':'crown'}))
const areas=data.areas.flatMap((a,i)=>a.type==='water'?[{i,name:a.name,reason:a.name==='Silver Lake'?'mirror':
  water.has('area-'+i)?'code6':'no separate area face'}]:[])
const streams=data.streets.flatMap((a,i)=>a.type==='stream'?[{i,name:a.name,reason:water.has('line-'+i)?'code6':'no separate stream face'}]:[])
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>
  JSON.parse(readFileSync('design/wishlist/'+f)).filter(i=>i.deps?.includes('rain-rendering')).map(i=>i.id)).sort()
const open=key=>{
  const [i,j]=key.split('_').map(Number)
  return {key,x:256*i+128,y:100,z:256*j+128,exposure:'open',...profile('rain',12,1)}
}
const forward=keys.map(open),back=[...keys].reverse().map(open)
assert.deepEqual(forward,[...back].reverse())
assert(forward.every(p=>p.D===1))
const counts=rows=>Object.fromEntries(Object.entries(Object.groupBy(rows,r=>r.reason)).map(([k,v])=>[k,v.length]))
console.log(keys.length,data.blocks.length,counts(trees),counts(shelters),counts(areas),counts(streams),consumers)
writeFileSync(output,JSON.stringify({forward,back,trees,shelters,areas,streams,consumers,water:[...water]}))
