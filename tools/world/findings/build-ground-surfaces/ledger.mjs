// Compare the installed revision with the full painter input and the original
// inventory, including the source rows deliberately painted by another owner.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {record} from '../../../things/ground-surfaces/record.mjs'
import {Atlas} from '../../../../src/things/ground-surfaces/atlas.ts'
import {Corridor} from '../../../../src/things/ground-surfaces/ring.ts'

const data=JSON.parse(readFileSync('public/assets/campus.json'))
const root='public/assets/things/ground-surfaces/'
const manifest=JSON.parse(readFileSync(root+'manifest.json'))
const {ops,curbs,decks}=record(data)
const runs=new Corridor(data),present=new Set(),ids=new Set(ops.map(o=>o.id))
ops.sort((a,b)=>a.priority-b.priority)
assert.equal(data.date,manifest.date)
assert.deepEqual([...data.tiles].sort(),Object.keys(manifest.pages).sort())
let parts=0
for(const [key,digest] of Object.entries(manifest.pages)){
 const b=readFileSync(root+key+'.bin')
 assert.equal('sha256-'+createHash('sha256').update(b).digest('base64'),digest)
 const page=new Atlas(key,b.buffer.slice(b.byteOffset,b.byteOffset+b.length))
 for(const part of page.parts){
  assert.equal(part.id,ops[part.rank].id)
  assert.equal(part.code,ops[part.rank].code)
  present.add(part.rank)
  parts++
 }
}
const tally=rows=>Object.fromEntries(Object.entries(Object.groupBy(rows,x=>x)).map(([k,a])=>[k,a.length]))
const lines=tally(data.streets.map((l,i)=>{
 if(l.sky)return 'sky'
 if(l.bridge)return 'bridge'
 if(l.cross){
  assert.deepEqual(runs.links.get('crossing-'+i),l.p)
  return 'crossing'
 }
 if(['fence','hedge','retaining_wall'].includes(l.type))return 'barrier'
 if(ids.has('line-'+i))return 'recorded'
 if(i===1888||i===7258){
  const p=i===1888?l.p.slice(0,-1):[...l.p,[-1020.44,751.38]]
  assert.ok(ops.some(o=>o.width===l.w&&JSON.stringify(o.p)===JSON.stringify(p)))
  return 'trimmed or extended'
 }
 throw Error('Unaccounted line '+i)
}))
const areas=tally(data.areas.map((a,i)=>{
 if(ids.has('area-'+i))return 'recorded'
 if(a.type==='district')return 'label'
 if(a.type==='grass'&&a.name&&!/green/i.test(a.name))return 'named turf, underlying garden or lawn'
 throw Error('Unaccounted area '+i)
}))
const rejected=[]
for(const [i,p] of data.streetPlan.patches.entries()){
 if(ids.has('patch-'+i))continue
 assert.ok(!p.p.flat().every(Number.isFinite))
 rejected.push(i)
}
const split=new Set(curbs.map(c=>String(c.id).split('-')[0]))
const replaced=data.streetPlan.curbs.flatMap((_,i)=>split.has(String(i))?[]:[i])
assert.equal(curbs.length,runs.runs.size)
assert.equal(decks.length,lines.bridge)
const floors=data.blocks.filter(b=>b.visit)
assert.ok(floors.every(b=>ids.has('floor-'+b.id)))
console.log(JSON.stringify({
 date:data.date,tiles:data.tiles.length,operations:ops.length,visibleOperations:present.size,
 supersededOrOutside:ops.length-present.size,pageParts:parts,lines,areas,
 patches:data.streetPlan.patches.length,rejected,paintAnnotations:data.streetPlan.paint.length,
 floors:floors.length,curbs:data.streetPlan.curbs.length,replaced,runs:curbs.length
},null,2))
