import assert from 'node:assert/strict'
import {join} from 'node:path'
import {writeFileSync} from 'node:fs'
import {rooms,dining,coverage} from './coverage.mjs'
import {stockFor} from '../../../src/things/storage-and-shelving-home/programme.ts'

export async function acceptance(page,out,cases,names,image){
 const save=(key,value)=>writeFileSync(join(out,key+'.json'),JSON.stringify(value,null,2))
 const idle=await page.evaluate(async()=>{
  const w=walk,c=w.chase.camera,saved=c.clone(),visible=w.avatar.model.visible
  function snap(){
   w.render()
   const {calls,triangles,textures}=w.info()
   return {calls,triangles,textures,jpg:w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]}
  }
  function pair(){
   const n=snap()
   c.fov=55;c.updateProjectionMatrix();c.position.set(-382.157532,5.499,81.264962)
   c.lookAt(-378.769394,4.559,80.883438);c.updateMatrixWorld();w.avatar.model.visible=true
   const wide=snap()
   w.avatar.model.visible=visible;c.copy(saved);c.updateMatrixWorld()
   return [n,wide]
  }
  pair()
  const before=pair()
  await storageQA.open()
  return [before,pair()]
 })
 for(const [i,pair] of idle.entries())for(const [j,s] of pair.entries()){
  image('idle-'+i+'-'+j,s.jpg);delete s.jpg
 }
 console.log('idle',idle)
 save('idle',idle);assert.deepEqual(idle[0],idle[1])
 if(cases.includes(6)){
  coverage(out)
  const rows=[...rooms,{...dining,slot:'later',year:1961},{...dining,slot:'vacant',occupied:false}]
  const [a,b]=await page.evaluate(rows=>{
   const a=storageQA.audit(rows)
   storageQA.reset()
   return [a,storageQA.audit(rows.reverse())]
  },rows)
  save('decisions',[a,b])
  assert.deepEqual(a.decisions,b.decisions)
  assert.equal(a.decisions.length,5)
  assert.equal(a.decisions.filter(d=>d.failed).length,0)
  assert.deepEqual(a.decisions.filter(d=>d.model).map(d=>d.model),['china','study','study'])
  assert.equal(new Set(a.decisions.flatMap(d=>d.goods?.map(g=>g.id)??[])).size,16)
  console.log('coverage passed')
 }
 if(cases.includes(7)){
  const grid=await page.evaluate(names=>storageQA.grid(names),names)
  save('grid',grid)
  for(const g of grid){
   console.log('grid',g.largest,g.calls,g.triangles,g.textures)
   assert.equal(g.materials.arrays,2)
   assert(g.materials.bytes<=(g.materials.compressed?6991040:27964160))
   assert.equal(g.items.length,113)
   assert.equal(g.calls,g.ranges.length)
   assert.equal(g.triangles,g.ranges.reduce((s,n)=>s+n,0))
   assert.equal(g.triangles,g.items.reduce((s,n)=>s+n.triangles,0))
   assert(g.calls<=240&&g.triangles<=112000)
  }
 }
 const results=[]
 for(const name of cases.includes(8)?[...names,'china-open','cube-gap']:cases.includes(6)?['tall','short','cube','console','wall','study','china']:[]){
  const model=name.split('-')[0]
  const shots=await page.evaluate(async({model,name,line})=>{
   const q=storageQA
   q.fixture(model,line);await q.prepare();q.advanceTo(100)
   if(model!==name){
    if(!q.command(model==='china'?{action:'front',target:'bay-1'}:{action:'take',target:'game-0'}))throw Error(name)
    q.advanceTo(750)
   }
   return {normal:q.capture('normal'),wide:q.capture('wide'),detail:q.capture('detail')}
  },{model,name,line:stockFor(model)})
  for(const [v,data] of Object.entries(shots))image(name+'-'+v,data)
  if(!cases.includes(8))continue
  for(const direction of ['out','in']){
   const views=[[8,false],[24,false],[60,false],[8,true],[24,true]]
   for(const [z,pane] of direction==='out'?views:views.reverse()){
    const key=[name,direction,z,pane?'pane':'clear'].join('-')
    const {full,selected,...stats}=await page.evaluate(([z,pane])=>storageQA.compare(z,pane),[z,pane])
    for(const [k,data] of Object.entries({full,selected}))writeFileSync(join(out,key+'-'+k+'.png'),Buffer.from(data,'base64'))
    results.push({key,...stats})
    assert(stats.delta<=1,key+' delta '+stats.delta)
   }
  }
  save('pairs',results)
  console.log(name,results.length)
 }
 if(cases.includes(8))for(const level of [1,2])assert(results.some(r=>r.level===level&&r.reduced<r.original))
}
