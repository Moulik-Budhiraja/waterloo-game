import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
export async function survey({page,room,mode,out,report,kit,call,shoot}){
 const save=()=>writeFileSync(join(out,'survey.json'),JSON.stringify(report,null,2))
 assert.deepEqual(await page.evaluate(()=>windowLab.empty()),{records:[],exceptions:[],duplicates:0})
 if(room){
  await shoot('plain')
  for(const type of ['bed','sofa']){
   await kit(type)
   for(const s of type==='bed'?['double']:['cushion-500','folded']){
    await call('stage',s);await shoot(s)
   }
  }
  await call('reset')
  report.stress=await page.evaluate(async()=>{
   const r=walk.renderer,result=await windowLab.stress(r)
   return {...result,after:r.info.memory.geometries}
  })
  console.log(report.stress);save();return
 }
 await (await import('./sweep.mjs')).sweep({page,mode,out,report,save})
}
