import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {game} from './game.mjs'

export async function district(n,browser,url,out){
 if(n===7)return game(n,browser,url,out,async env=>insert(env,out))
 for(const market of [false,true])await game(n,browser,url,out,async env=>{
  const {survey}=await import('./survey.mjs')
  await survey(env,out,n)
 },market)
}

async function insert({page,rows,place,tick,C,frames},out){
 const log=async stage=>{
  const row=await page.evaluate(()=>({...foodLab.branch.current.read(),city:walk.city.state.data.cash}))
  rows.push({stage,...row})
  console.log(stage,row.displayed,row.grams,row.holder,row.owner,row.bank,row.merchant)
  assert.equal(row.city,45)
  return row
 }
 const render=async(name,frame)=>{
  const url=await page.evaluate(frame=>{
   const w=walk,c=w.chase.camera,r=w.rooms.active,save=c.clone()
   const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
   try{
    c.position.set(...at(...frame));c.lookAt(...at(...frame.slice(3)))
    c.fov=frame[6];c.near=.04;c.updateProjectionMatrix();c.updateMatrixWorld(true)
    w.render()
    return w.renderer.domElement.toDataURL('image/jpeg',.97)
   }finally{c.copy(save);c.updateMatrixWorld(true)}
  },frame)
  writeFileSync(join(out,name+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
 }
 const press=async()=>{await page.keyboard.down('e');await tick(2);await page.keyboard.up('e');await tick(1)}
 const before=await page.evaluate(async()=>{
  const b=foodLab.branch.start()
  await foodLab.insert(b.positions)
  return foodLab.displays()
 })
 console.log('displays',before)
 assert(before.some(d=>d.id===39606058&&d.ready))
 await tick(1)
 await press()
 const shut=await log('closed')
 assert.deepEqual([shut.grams,shut.displayed,shut.holder,shut.bank],[7420,14,null,4500])
 await frames('closed')
 await render('close',[4.56,1.105,7.885,5.118,1.06,7.911,37])
 await render('context',[2.64,2.32,9.2,5.398,1.1,7.148,64])
 await page.evaluate(()=>foodLab.branch.current.glass(true))
 await press()
 const open=await log('open')
 assert.deepEqual([open.grams,open.displayed,open.back,open.owner,open.holder,open.bank],
  [6890,13,7,'fixture-merchant','player',4500])
 await page.evaluate(()=>foodLab.insert(foodLab.branch.current.read().positions))
 await render('picked',[4.56,1.105,7.885,5.118,1.06,7.911,37])
 async function held(name){
  const {url,...sample}=await page.evaluate(async()=>{
   const stock=foodLab.branch.current.held()
   if(!stock)throw Error('missing hold')
   await foodLab.stage('bottle-1')
   const pose=await foodLab.pose(3,stock)
   foodLab.draw('close')
   return {...pose,url:walk.renderer.domElement.toDataURL()}
  })
  assert.equal(sample.unit,shut.id)
  assert.equal(sample.grams,530)
  assert(sample.fit.position<=.005&&sample.fit.angle<=.05236)
  rows.push({stage:name,...sample})
  writeFileSync(join(out,name+'.png'),Buffer.from(url.split(',')[1],'base64'))
 }
 await held('unpaid')
 await frames('picked')
 await page.evaluate(()=>foodLab.release())
 await place(C);await tick(1)
 const timeline=await page.evaluate(()=>{
  const b=foodLab.branch.current
  return [b.scan(69),b.scan(70),b.scan(71),b.pay(189),b.read().bank,b.pay(190),b.replay()]
 })
 console.log(timeline)
 assert.deepEqual(timeline,[0,1,1,'interrupted',4500,'committed','duplicate'])
 const paid=await log('lane-2')
 assert.deepEqual([paid.id,paid.owner,paid.displayed,paid.bank,paid.cash,paid.merchant,paid.drawer,paid.history],
  [shut.id,'player',13,4300,0,200,0,2])
 await held('paid')
 await frames('settled')
 await page.evaluate(()=>foodLab.release())
 const trials=await page.evaluate(()=>{
  const trials={}
  for(const mode of ['decline','race','recall','cancel','authority']){
   foodLab.branch.start()
   const b=foodLab.branch.current
   b.glass(true)
   const first=b.pick()
   if(mode==='race')trials.winners=Number(first)+Number(b.pick('second'))
   b.scan(70)
   b.recall(mode==='recall');b.ack(mode!=='authority')
   const outcome=mode==='race'?'race':b.pay(190,mode==='decline',mode!=='cancel')
   trials[mode]={outcome,...b.read()}
   foodLab.branch.stop()
  }
  return trials
 })
 assert.equal(trials.winners,1)
 for(const [name,t] of Object.entries(trials))if(name!=='winners')
  assert.deepEqual([t.bank,t.merchant,t.owner,t.displayed],[4500,0,'fixture-merchant',13])
 rows.push({trials,timeline})
 console.log('case 7 passed')
}
