// Node 24, from source. Detached geometry probes use millimetres and the real
// Furniture.fit with a clear route stub. No seats or home assignments are issued.
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {load} from '../../wishlist.mjs'
import {furniture} from '../../../../src/things/furniture-asset-contract/index.ts'
import {describe} from '../../../../src/things/furniture-interactions/support.ts'

const item='home-offices-and-study-rooms'
const modules=[item,'room-furnishing-generator','home-electronics','bedrooms-generator',
  'dining-rooms-generator','desks-and-office-chairs-home','tables-and-chairs-home',
  'furniture-asset-contract','furniture-interactions','inventory-and-ownership','smart-object-actions']
const {people,households}=JSON.parse(readFileSync('public/assets/population.json'))
const linked=new Set(households.filter(h=>h.home!=null).map(h=>h.id))
const students=people.filter(p=>p.duty==='student')
console.log({consumers:load().filter(x=>x.deps.includes(item)).map(x=>x.id),
  installed:modules.filter(x=>existsSync('src/things/'+x+'/thing.ts')),
  households:households.length,linked:linked.size,people:people.length,students:students.length,
  studentHomes:new Set(students.map(p=>p.household)).size,
  linkedStudents:students.filter(p=>linked.has(p.household)).length,
  teens:people.filter(p=>p.age>=13&&p.age<18).length,
  teenStudents:students.filter(p=>p.age<18).length})

const glb=readFileSync('public/assets/study-props.glb')
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'')
for(const name of ['Typing','Reading']){
  const bounds=new Box3().setFromObject(scene.getObjectByName(name),true)
  console.log(name,'XYZ mm',bounds.getSize(new Vector3()).toArray().map(n=>+(n*1000).toFixed(3)))
}
const api=furniture(new AbortController().signal)
const legacy=describe(api,'chair'),rotation=[0,0,0,1]
const pose={center:[0,0,0],rotation}
const metres=v=>v.map(n=>n/1000)
const box=(id,center,size)=>({type:'box',kind:'solid',rotation,id,center:metres(center),size:metres(size)})
function fit(def,obstacles){
  const r=api.fit(def,pose,{instance:'trial',required:['left'],connected:true,route:()=>true,
    support:{id:'floor',pose,gap:p=>p[1],ancestors:[]},obstacles})
  return r.ok?r.points[0].entry.join('+'):'blocked'
}
const desks=[
  ['compact',900,550],['full',1200,650],['lift',1200,700],
  ['right',1200,650],['left',1200,650],['gaming',1200,650],['leaf',813,500]]
for(const [name,w,d,h,pull] of [['task',500,500,900,500],['gaming',680,680,1240,500],['kitchen',550,560,850,470]]){
  const offset=d/2,back=pull+offset
  const chair=structuredClone(legacy),point=chair.data.points[0]
  chair.asset.parts[0].shapes=[box('withdrawal',[0,h/2,offset-back/2],[w,h,back])]
  const body=chair.asset.sockets.find(s=>s.id===point.body)
  body.center=[0,.8,0]
  body.size=[.49,1.6,.4]
  point.entry=point.exit=['west','east']
  for(const [j,id] of point.entry.entries())chair.asset.sockets.push({
    ...box(id,[(2*j-1)*(w/2+350),1000,offset-350],[700,2000,700]),part:'frame'})
  const aisle=gap=>box('route',[0,1000,offset-gap-450],[3000,2000,900])
  for(const [desk,width,depth] of desks){
    const parts=[box('board',[desk==='gaming'?-200:0,725,offset+depth/2],[width,30,depth])]
    const hand=desk==='right'?1:desk==='left'?-1:0
    if(hand)parts.push(box('wing',[hand*850,725,offset-100],[500,30,1500]))
    if(desk==='leaf')parts.push(box('case',[0,749.5,offset+663],[813,1499,326]))
    if(desk==='gaming')parts.push(box('headset',[-910,580,offset+490],[220,260,120]))
    const result=[fit(legacy,parts),fit(chair,[...parts,aisle(back)]),fit(chair,[...parts,aisle(back-1)])]
    console.log(name,desk,back,result.join(' / '))
    assert.deepEqual(result,['blocked',hand===1?'west':hand===-1?'east':'west+east','blocked'])
  }
}
api.clear()
