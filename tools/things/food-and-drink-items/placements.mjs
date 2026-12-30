// Visit the complete extract without uploading graphics. The headless
// test world normally drops poster quads. Give art the same six indices
// so a shelf can record a span. No other geometry needs a stand-in.
import assert from 'node:assert/strict'
import {interior,labels,venues} from '../../../tests/world.mjs'
import {storeys} from '../../../src/levels.ts'
import {illustrations,supports} from '../../../src/things/food-and-drink-items/placements.ts'
import {recipe} from '../../../src/things/food-and-drink-items/state.ts'
import {municipality} from '../../../src/things/held-props-and-grips/municipality.ts'
labels.poster.sign=(m,name,x,y,z,w,h,a,bg,fg,type)=>{
 if(type==='art')m.face(x,y,z,w,h,fg)
}
const rooms=[]
for(const venue of venues)for(const level of storeys(venue)){
 const r=interior(venue,level),faces=illustrations.get(r)??[],tables=supports.get(r)??[]
 let end=0
 const byRecipe={}
 for(const row of faces){
  assert(row.start>=end&&row.end>=row.start&&row.end<=r.m.indices.length)
  assert([...row.at,row.yaw].every(Number.isFinite))
  assert(recipe(row.key))
  byRecipe[row.key]=(byRecipe[row.key]??0)+1
  end=row.end
 }
 if(!tables.length&&!faces.length)continue
 assert.equal(new Set(tables.map(t=>t.at.map(n=>Math.round(n*1000)).join('/'))).size,tables.length)
 const shelf=faces.filter(f=>f.kind==='shelf').length
 rooms.push({id:r.l.b.id,level,city:municipality(...r.world(0,0)),shelf,table:faces.length-shelf,empty:tables.length,byRecipe})
}
console.log(JSON.stringify(rooms.sort((a,b)=>a.id-b.id||a.level-b.level)))
