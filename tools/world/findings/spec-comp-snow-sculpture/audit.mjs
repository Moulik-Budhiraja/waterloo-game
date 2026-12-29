// Inventory only. Run from the source root with Node 24.
import {readdirSync,readFileSync} from 'node:fs'
import {edition} from '../../../../src/things/events-calendar/catalogue.ts'
import {grounds} from '../../../../src/things/sports-rules/grounds.ts'

const items=readdirSync('design/wishlist').filter(x=>x.endsWith('.json')).sort()
  .flatMap(file=>JSON.parse(readFileSync('design/wishlist/'+file,'utf8')))
const users=items.filter(x=>x.deps?.includes('comp-snow-sculpture')).map(x=>x.id).sort()
console.log('items',items.length,'dependents',users.length,users.join(' '))
const fields=grounds.filter(g=>g.sports.includes('soccer'))
console.log('grounds',grounds.length,'soccer',fields.length)
for(const g of fields)if(['village-green','park-soccer-1'].includes(g.id))console.log(g.id,g.place)
const rows=edition(2026).filter(r=>r.series==='event-winter-carnival')
console.log('sessions',rows.length,'heats',rows.flatMap(r=>r.children.filter(c=>c.key==='snow-sculpture')).length)
for(const r of rows)console.log(r.id,r.status,r.start,r.end,r.children.map(c=>c.key).join(' '))

// Independent counts of the inclusive boxes in the three printed studies.
// These are checks on the brief, not runtime geometry or a grading function.
const boxes=[
  [[2,5,3,12,4,15],[14,17,3,12,4,15],[1,18,13,15,3,16],[2,17,16,17,14,15],
    [2,17,16,19,4,5],[6,7,10,12,4,15],[12,13,10,12,4,15]],
  [[3,15,3,9,5,14],[5,14,10,11,6,13],[0,4,7,9,8,11],[13,16,9,15,8,11],
    [11,16,15,18,7,12],[7,10,15,16,9,10]],
  [[2,17,3,5,6,13],[16,19,5,6,8,11],[9,10,6,19,9,10],[2,8,7,9,7,10],
    [4,8,10,12,7,10],[6,8,13,15,7,10],[11,16,8,11,9,12],[11,13,12,16,9,12]]
]
for(const [index,study] of boxes.entries()){
  const cells=new Set(),front=new Set()
  for(const [a,b,c,d,e,f] of [[0,19,0,2,0,19],...study]){
    for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)for(let k=e;k<=f;k++){
      cells.add([i,j,k].join('/'))
      front.add([i,j].join('/'))
    }
  }
  console.log('ABC'[index],'solid',cells.size,'removed',8000-cells.size,'front',front.size)
}
