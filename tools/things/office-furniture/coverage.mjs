import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sites} from '../../../src/things/banking-and-cards/coverage.ts'
import {layout} from '../../../src/things/office-furniture/index.ts'
const read=file=>JSON.parse(readFileSync('public/assets/things/building-classification/placements/footprints/'+file))
const {revision,cells}=read('manifest.json')
const pages=cells.map(c=>read(c.file).rows)
const clinics=[...readFileSync('src/things/map-icon-set/campus.ts','utf8').matchAll(/\[(\d+),"(clinic|dental)",/g)]
function audit(pages,bank){
 const rows=new Map()
 for(const page of pages)for(const row of page){
  if(rows.has(row.id))assert.deepEqual(rows.get(row.id),row)
  rows.set(row.id,row)
 }
 const excluded=[],placements=[]
 for(const {id,city,attributes:a} of rows.values()){
  if(a.type!=='office'||a.condition!=='standing')continue
  if(a.legacy===67691661){
   for(const [i,p] of layout({west:true}).entries())placements.push({city,id:'westmount/67691661/chair-'+i,finish:4,...p})
  }else excluded.push({city,id,reason:'no delegated office room',basis:a.basis.type.confidence})
 }
 for(const s of bank)if(s.counter)excluded.push({city:s.city,id:s.id,reason:'counter without room plan'})
 for(const [,id] of clinics)excluded.push({city:'Waterloo',id,reason:'host reception retained'})
 const sort=(a,b)=>String(a.id).localeCompare(String(b.id))
 return {revision,unique:rows.size,placements:placements.sort(sort),excluded:excluded.sort(sort)}
}
const result=audit(pages,sites)
assert.deepEqual(result,audit([...pages,pages[0]].reverse(),[...sites].reverse()))
console.log(JSON.stringify(result,null,2))
assert.equal(result.placements.length,2)
