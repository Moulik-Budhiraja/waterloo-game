// Run from the game root. Count published places separately from furniture meshes.
import {readFileSync,readdirSync} from 'node:fs'
import {groups1229,groups1241} from '../../../../src/psychology-flex.ts'
import {review} from '../../../survey/classroom-audit.mjs'
import {interior,where} from '../../../../tests/world.mjs'
import {surveys,builtDesks} from '../../../survey/desk-lines.mjs'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const consumers=readdirSync('design/wishlist').filter(p=>p.endsWith('.json')).flatMap(p=>read('design/wishlist/'+p)).filter(i=>i.deps.includes('classroom-kit')).map(i=>i.id).sort()
const rooms=[]
for(const [ref,entries] of Object.entries(read('tools/survey/inventory.json'))){
  for(const [id,[n,type]] of Object.entries(entries)){
    if(['STC','SEM','FLEX','ALC','LTA'].includes(type))rooms.push({room:ref+' '+id,n,type})
  }
}
const quantum=[]
for(const survey of surveys.filter(s=>s.ref==='QNC')){
  const r=interior(where('QNC'),survey.level)
  const seats=[...r.items.entries].filter(([key])=>key.startsWith('chair-')).flatMap(([,ms])=>ms)
    .filter(m=>r.chairOwners.get(m)==='QNC '+survey.id)
  const rows=builtDesks(r,survey)
  assert.equal(rows.length,survey.n)
  const places=seats.length/rows.length
  assert(Number.isInteger(places)&&places%2===0)
  const e=seats[0].elements,f=seats[1].elements
  const pitch=Math.hypot(e[12]-f[12],e[14]-f[14])
  if(survey.id==='1501'&&!rooms.some(r=>r.room==='QNC 1501'))rooms.push({room:'QNC 1501',n:seats.length,type:'STC'})
  quantum.push([survey.id,seats.length,seats.length/2,pitch,2*pitch-.012,rows.map(d=>+d.toFixed(3))])
}
const sum=list=>list.reduce((a,b)=>a+b,0)
const types=Object.groupBy(rooms,r=>r.type)
console.log(consumers.length,consumers.join(', '))
console.log(rooms.length,sum(rooms.map(r=>r.n)))
for(const [type,list] of Object.entries(types))console.log(type,list.length,sum(list.map(r=>r.n)),list.map(r=>r.room).join(', '))
for(const [id,groups] of Object.entries({1229:groups1229,1241:groups1241})){
  console.log('PAS',id,groups.length,sum(groups.map(g=>g[3])),sum(groups.map(g=>g[3]===18?9:3)))
}
for(const q of quantum)console.log('QNC',...q)
const audit=review([...new Set(rooms.map(r=>r.room.split(' ')[0]))]).filter(r=>rooms.some(t=>t.room===r.ref+' '+r.id))
console.log('Inventory action counts',audit.length,sum(audit.map(r=>r.actual)),sum(audit.map(r=>r.expected)))
for(const r of audit)if(r.loss||r.terraces>1)console.log(r.ref,r.id,r.levels,r.actual,r.expected,r.terraces)
