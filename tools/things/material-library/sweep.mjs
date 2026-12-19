import {catalogue} from '../../../src/things/material-library/catalog.ts'
import assert from 'node:assert/strict'
export async function sweep(page,shot,seed){
 const prefix=seed?'':'decoded-'
 await page.evaluate(async seed=>{await qa.mode({decoded:seed===0});await qa.override({seed});await qa.settled()},seed)
 await shot(page,prefix+'close')
 for(const {family} of catalogue)for(const wear of ['clean','used','worn']){
  const result=await page.evaluate(async input=>{
   await qa.override(input);await qa.settled()
   const {x,y,z,blocked}=walk.info()
   const changes=[]
   for(let channel=0;channel<=3;channel++){
    const frame={position:[57.8,58.1]},data=qa.sample({disabled:channel},frame,.001,32,2)
    changes.push(Array.from(data))
   }
   return {x,y,z,blocked,n:qa.stats().bindings,tiles:walk.terrain.tiles.size,sample:qa.sample(),changed:changes.slice(1).map((v,k)=>v.some((x,i)=>i%4===[0,1,3][k]&&x!==changes[0][i]))}
  },{family,wear,seed})
  console.log('sweep',seed,family,wear,result.changed,result.sample.colour)
  assert.equal(result.n,result.tiles);assert.ok(result.n>0&&!result.blocked&&result.x===57.8&&result.z===58.1&&Math.abs(result.y-5.207)<.001)
  assert.ok(result.changed.every(Boolean))
  if(family==='glass')assert.equal(result.sample.opacity,.18)
  await shot(page,prefix+family+'-'+wear)
  for(let disabled=1;disabled<=3;disabled++){
   await page.evaluate(disabled=>qa.mode({disabled}),disabled)
   await shot(page,prefix+family+'-'+wear+'-'+disabled)
  }
 }
 await page.evaluate(()=>qa.override(null))
}
export async function wide(page,shot,seed){
 const prefix=seed?'':'decoded-'
 await page.evaluate(async seed=>{await qa.mode({decoded:seed===0});qa.pose('wide')},seed)
 for(const {family} of catalogue){
  await page.evaluate(async d=>{await qa.override(d);await qa.settled()}, {family,seed})
  await shot(page,prefix+'wide-'+family)
  await page.evaluate(()=>qa.mode({fine:2}))
  await shot(page,prefix+'fine-'+family)
 }
 await page.evaluate(async seed=>{await qa.override({seed});qa.pose('flight')},seed)
 await shot(page,prefix+'flight')
 await page.evaluate(()=>qa.pose('near'));await shot(page,prefix+'return')
}
