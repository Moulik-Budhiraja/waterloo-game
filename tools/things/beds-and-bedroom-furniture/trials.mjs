import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {variants} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
export async function run(page,n,out){
 await page.evaluate(async()=>{
   const w=walk
   await w.go(-392,73,0,.3)
   const r=w.rooms.load(w.plan.layouts.find(l=>l.b.ref==='RSH'),1)
   await r.ready;w.rooms.enter(r);w.p.teleport(-392.5,r.y,73,.73463);w.update(0,true)
 })
 await page.waitForFunction(()=>walk.scene.getObjectByName('WashPlate'))
 await page.evaluate(async()=>{
   const w=walk,f=w.furnitureQA
   f.reset();w.p.teleport(-379.511470,w.rooms.active.y,81.553753,-.836163)
   w.chase.place(-.836163,.23);w.update(0,true);await f.stage('bed');f.record()
 })
 const call=(method,...args)=>page.evaluate(([method,...args])=>window.bedroomFurnitureQA[method](...args),[method,...args])
 const records={}
 let key
 async function capture(ms,views=['normal','wide']){
   await call('advanceTo',ms)
   for(const view of views){
     const {image,...cam}=await call('capture',view),name=key+'-'+ms+'-'+view
     writeFileSync(out+'/'+name+'.jpg',Buffer.from(image.split(',')[1],'base64'))
     records[name]=cam
   }
   records[key+'-'+ms]=await call('inspect')
 }
 async function setup(model,id=model,tidy=1){
   key=id
   const m=await call('fixture',model,tidy)
   records[key]=m
   console.log(key,m.dims,m.cost.triangles)
   assert(m.dims.every((x,i)=>Math.abs(x*1000-m.size[i])<1))
   await capture(0)
   return m
 }
 try{
   if(n===1){
     await setup('single')
     await capture(0,['close'])
   }
   if(n===2)for(const model of variants){
     const m=await setup(model)
     for(const p of m.points)for(const e of p.entry){
       const sign=e.endsWith('west')?-1:1
       for(const [t,opts,expected] of [[100,{wall:0},true],[200,{wall:-.001},false],[300,{},true],[400,{gap:.001},true],[500,{gap:.002},false],[600,{returning:false},false]]){
         assert.equal(await call('force',p.id,{...opts,sign}),expected)
         records[key+'-'+e+'-'+t]={...opts,sign,expected}
       }
       if(p.id==='upper'){
         assert(await call('force',p.id,{ceiling:2520}))
         assert(!await call('force',p.id,{ceiling:2519}))
         assert(!await call('force',p.id,{ladder:false}))
       }
       if(p.profiles[0]!=='adult')assert(!await call('request','P',p.id))
     }
   }
   if(n===3)await (await import('./occupancy.mjs')).trials({call,capture,setup})
 }finally{
   writeFileSync(out+'/observations.json',JSON.stringify(records))
   await call('dispose')
 }
}
