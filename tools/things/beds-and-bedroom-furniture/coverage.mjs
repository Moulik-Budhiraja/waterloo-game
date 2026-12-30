import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {variants,cases} from '../../../src/things/beds-and-bedroom-furniture/index.ts'
export async function run(page,n,out){
 const save=(id,data)=>writeFileSync(out+'/'+id+'.json',JSON.stringify(data,null,2))
 const photo=(id,data)=>writeFileSync(out+'/'+id+'.jpg',Buffer.from(data.split(',')[1],'base64'))
 const {log}=JSON.parse(readFileSync(out+'/baseline.json'))
 const normal=log['clear-0-normal'],wide=log['clear-0-wide']
 console.log('Control',normal.info.calls,normal.info.triangles,wide.info.calls,wide.info.triangles)
 assert.deepEqual(normal.eye.map(x=>+x.toFixed(3)),[-380.679,6.186,83.174])
 const gpu=await page.evaluate(()=>{
   const gl=walk.renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info')
   return [gl.getParameter(e.UNMASKED_RENDERER_WEBGL),gl.drawingBufferWidth,gl.drawingBufferHeight]
 })
 console.log(gpu);save('device',gpu)
 assert.deepEqual(gpu.slice(1),[960,540])
 await page.evaluate(async()=>{await bedroomFurnitureQA.fixture('king');bedroomFurnitureQA.advanceTo(100)})
 for(const view of ['close','wide','normal'])photo('king-'+view,await page.evaluate(v=>bedroomFurnitureQA.capture(v).image,view))
 if(n===7){
   const linked=['spec-bedrooms-generator/audit','spec-beds-and-bedroom-furniture/probe']
   for(const name of linked){
     const output=execFileSync(process.execPath,['tools/world/findings/'+name+'.mjs'],{encoding:'utf8'})
     writeFileSync(out+'/'+name.split('/')[1]+'.txt',output)
     console.log(output.slice(0,600))
   }
   const live=await page.evaluate(()=>bedroomFurnitureQA.audit())
   const {audit}=await import('./audit.mjs')
   const result=audit()
   assert.equal(live.placements.length,0)
   save('assignments',{live,...result})
   console.log(live,result.manifest.length,result.choices,result.move)
 }
 if(n===8){
   const keys=['king',...variants.filter(k=>k!=='king'),...cases]
   for(const key of keys.slice(Number(process.env.BED_START??0),Number(process.env.BED_END??keys.length))){
     for(const wear of ['clean','worn']){
       const {images,...data}=await page.evaluate(async([key,wear])=>{
         const qa=bedroomFurnitureQA
         await qa.fixture(key,wear==='clean'?1:0)
         qa.advanceTo(100)
         if(key==='mirror'){
           if(!qa.request('P','left'))throw Error('Hinge refused')
           qa.advanceTo(750)
         }
         return qa.compare(wear)
       },[key,wear])
       const id=key+'-'+wear
       save(id,data)
       for(const [k,img] of Object.entries(images))photo(id+'-'+k,img)
       const peak=Math.max(...data.pairs.map(p=>p.peak))
       console.log(id,data.pairs.length,peak,data.error)
       assert.equal(data.pairs.length,84);assert(peak<=2);assert.equal(data.error,0)
     }
   }
 }
 if(n===9){
   const {images,...result}=await page.evaluate(()=>bedroomFurnitureQA.stress())
   images.forEach((data,i)=>photo('stress-'+i,data))
   console.log(result.gpu,result.released,result.rows.map(r=>r.total))
   save('stress',result)
   assert(result.released&&result.rows.every(r=>r.same&&!r.error&&r.total.calls>0&&r.total.calls<=288&&r.total.triangles>0&&r.total.triangles<=264000))
   const before=await page.evaluate(()=>bedroomFurnitureQA.capture('wide').image)
   let release,requested
   const wait=new Promise(r=>release=r),start=new Promise(r=>requested=r)
   await page.route('**/bunk/standard-l0.glb',async route=>{requested();await wait;await route.continue().catch(()=>{})})
   const pending=page.evaluate(()=>bedroomFurnitureQA.withhold())
   await start
   assert.equal(before,await page.evaluate(()=>bedroomFurnitureQA.capture('wide').image))
   await page.evaluate(()=>bedroomFurnitureQA.cancelLoad())
   release()
   assert.equal(await pending,'AbortError')
   assert.equal(before,await page.evaluate(()=>bedroomFurnitureQA.capture('wide').image))
   console.log('Withheld detail cancelled, king unchanged')
 }
 await page.evaluate(()=>bedroomFurnitureQA.dispose())
 assert.equal(await page.evaluate(()=>bedroomFurnitureQA.stats().tickets),0)
}
