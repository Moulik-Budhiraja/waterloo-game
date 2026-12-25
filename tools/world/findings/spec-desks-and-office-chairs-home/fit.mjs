// Run from the shared source under Node 24. Detached boxes only.
// Keep the production chair, inventory and all existing placements untouched.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {describe} from '../../../../src/things/furniture-interactions/support.ts'
const item='desks-and-office-chairs-home'
const {households,people}=JSON.parse(readFileSync('public/assets/population.json'))
const linked=new Set(households.filter(h=>h.home!=null).map(h=>h.id))
const students=people.filter(p=>p.duty==='student')
const providers=[item,'room-furnishing-generator','bedrooms-generator','home-electronics',
  'office-chair-riding','study-and-desk-work-actions','tables-and-chairs-home',
  'daily-routine-planner','smart-object-actions','furniture-asset-contract','furniture-interactions']
console.log({consumers:load().filter(x=>x.deps.includes(item)).map(x=>x.id),
  households:households.length,linked:linked.size,people:people.length,students:students.length,
  linkedStudents:students.filter(p=>linked.has(p.household)).length,
  installed:providers.filter(x=>existsSync('src/things/'+x+'/thing.ts'))})
const api=furniture(new AbortController().signal)
const legacy=describe(api,'chair')
const rotation=[0,0,0,1],pose={center:[0,0,0],rotation}
const metres=a=>a.map(mm=>mm/1000)
const box=(id,center,size)=>({id,center:metres(center),size:metres(size),rotation,type:'box',kind:'solid'})
function query(def,obstacles,route=true){
  const r=api.fit(def,pose,{instance:'seat',required:['left'],connected:true,route:()=>route,
    support:{id:'floor',pose,gap:p=>p[1],ancestors:[]},obstacles})
  return r.ok?r.points[0].entry.join('+'):'blocked'
}
for(const [model,w,d,h,pull] of [['task',500,500,900,500],['gaming',680,680,1240,500],['kitchen',550,560,850,470]]){
  const chair=structuredClone(legacy),point=chair.data.points[0],offset=d/2,limit=pull+offset
  const top=box('top',[0,725,offset+275],[1200,30,550])
  chair.asset.parts[0].shapes=[box('sweep',[0,h/2,(offset-pull)/2],[w,h,limit])]
  const body=chair.asset.sockets.find(s=>s.id===point.body)
  body.center=[0,.8,0]
  body.size=[.49,1.6,.4]
  point.entry=point.exit=['west','east']
  for(const [i,id] of point.entry.entries())chair.asset.sockets.push({
    ...box(id,[(2*i-1)*(w/2+350),1000,offset-350],[700,2000,700]),part:'frame'})
  const wall=(side,gap)=>box('side'+side,[side*(w/2+gap+50),1000,offset-350],[100,2000,700])
  const aisle=gap=>box('aisle',[0,1000,offset-gap-450],[2400,2000,900])
  const results=[query(legacy,[top]),query(chair,[top,wall(1,700),wall(-1,700)]),
    query(chair,[top,wall(1,699)]),query(chair,[top,wall(1,699),wall(-1,699)]),
    query(chair,[top,aisle(limit)]),query(chair,[top,aisle(limit-1)]),query(chair,[top],false)]
  console.log(model,limit,results)
  assert.deepEqual(results,['blocked','west+east','west','blocked','west+east','blocked','blocked'])
}
api.clear()
