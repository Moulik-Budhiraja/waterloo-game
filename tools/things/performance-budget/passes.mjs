import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {natural} from './account.mjs'

export function percentile(values){
 if(!values.length||!values.every(n=>Number.isFinite(n)&&n>0))throw Error('Invalid intervals')
 return values.toSorted((a,b)=>a-b)[Math.ceil(values.length*.95)-1]
}
export function heapBytes(h){
 return natural(natural(h.usedSize)+natural(h.embedderHeapUsedSize)+natural(h.backingStorageSize))
}
export async function frames({page,c},mode){
 return page.evaluate(async({c,mode})=>{
   const meter=window.budgetMeter
   const entries=[],rows=[],frozen=walk.info().ms
   function input(tick){
     for(const [at,op,code] of c.inputs)if(at===tick)window.dispatchEvent(new KeyboardEvent('key'+op,{code}))
   }
   function draw(tick){
     window.pair?.before(tick)
     if(tick){
       input(tick-1)
       __take.advance(tick)
     }
     const seed=__take.seed
     walk.render()
     __take.seed=seed
     const {calls,triangles}=walk.renderer.info.render
     window.pair?.after(tick)
     rows.push({tick,yaw:walk.chase.yaw,calls,triangles,...(meter?{raw:meter.finish()}:{} )})
   }
   await sampleBoundary({tick:0,views:[]})
   meter?.begin()
   draw(0)
   if(mode==='fixture'){
     meter.inject()
     draw(0)
     return rows
   }
   await new Promise((resolve,reject)=>{
     function frame(){
       const now=realNow()
       try{
         entries.push(now)
         if(document.hidden||!document.hasFocus())throw Error('Lost focus')
         if(entries.length>c.ticks)return resolve()
         draw(entries.length)
         requestAnimationFrame(frame)
       }catch(e){reject(e)}
     }
     requestAnimationFrame(frame)
   })
   if(frozen!==walk.info().ms)throw Error('Frozen average changed')
   if(meter){
     await __take.drain()
     const tail=meter.finish(),last=rows.at(-1).raw
     last.calls+=tail.calls;last.triangles+=tail.triangles
     last.segments.push(...tail.segments);last.extra+=tail.extra
   }
   const gl=walk.renderer.getContext()
   const ext=gl.getExtension('WEBGL_debug_renderer_info')
   const renderer=ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
   if(!renderer||/swiftshader|llvmpipe|software/i.test(renderer))throw Error('Hardware WebGL required')
   return {entries,rows,frozen,renderer,inventory:meter?.inventory?.()}
 },{c,mode})
}
export async function memory({page,cdp,generation,c,gate},lost,stale){
 const samples=[]
 async function sample(tick){
   const {id}=await gate(cdp.send('Runtime.getIsolateId'))
   const data=await gate(cdp.send('Runtime.getHeapUsage'))
   samples.push({tick,id,data,bytes:heapBytes(data)})
 }
 await sample('ready')
 if(stale)await gate(page.evaluate(old=>{
   const s=budgetMeter.storage,before=s.live
   s.put(old,{},'late',123456)
   if(s.live!==before)throw Error('Stale allocation accepted')
 },stale))
 for(let tick=0;tick<=c.ticks;tick++){
   await gate(page.evaluate(async({tick,lost})=>{
     window.pair?.before(tick)
     budgetMeter.storage.tick=tick
     if(lost&&tick===15){
       const gl=walk.renderer.getContext()
       gl.getExtension('WEBGL_lose_context').loseContext()
       await new Promise(resolve=>gl.canvas.addEventListener('webglcontextlost',resolve,{once:true}))
       throw Error('Lost WebGL context')
     }
     if(tick===1||tick===16)window.dispatchEvent(new KeyboardEvent(tick===1?'keydown':'keyup',{code:'ArrowLeft'}))
     await sampleBoundary({tick,views:[]})
     const seed=__take.seed
     walk.render()
     __take.seed=seed
   },{tick,lost}))
   await sample(tick)
 }
 await gate(page.evaluate(async()=>{window.pair?.finish();await __take.drain();walk.controls.clear();__take.close();capture.dispose()}))
 await sample('drain')
 const graphics=await gate(page.evaluate(()=>{
   const {peak,live,events}=budgetMeter.storage
   return {peak,live,events}
 }))
 const heap=Math.max(...samples.map(s=>s.bytes))
 return {generation,samples,heap,graphics,bytes:natural(heap+graphics.peak)}
}

export function comparePixels(a,b,tolerance=0,previous){
 assert.equal(a.length,b.length)
 const residual=new Int16Array(a.length)
 for(let i=0;i<a.length;i++){
   const d=a[i]-b[i]
   if(Math.abs(d)>(i%4===3?0:tolerance)||previous&&Math.abs(d-previous[i])>tolerance)
     throw Error('Pixel mismatch at channel '+i)
   residual[i]=d
 }
 return residual
}
export async function images({page,c,gate},out,rows){
 const [w,h]=c.viewport,ctx=createCanvas(w,h).getContext('2d'),previous={}
 const observations=[]
 await gate(page.evaluate(()=>budgetMeter.begin()))
 for(let tick=0;tick<=c.ticks;tick++){
   const row=await gate(page.evaluate(async arg=>sampleBoundary(arg),{tick,views:c.cameras}))
   if(c.stills.includes(tick))for(const v of c.cameras){
     const camera=row.cameras[v.id],view=v.at?{...v,at:camera.at,angles:camera.angles}:v
     const result=await gate(page.evaluate(arg=>{
       const refs=[]
       walk.scene.traverse(o=>{if(o.isMesh)refs.push([o,o.geometry,o.material])})
       const frame=sampleView(arg)
       if(!refs.length||refs.some(([o,g,m])=>o.geometry!==g||o.material!==m))throw Error('Changed binding')
       return {...frame,meshes:refs.length,raw:budgetMeter.finish()}
     },{view,tick}))
     const expected=rows[tick].cameras[v.id].sample
     assert.equal(result.calls,expected.calls)
     assert.equal(result.triangles,expected.triangles)
     const png=result.png?Buffer.from(result.png,'base64'):await gate(page.screenshot({type:'png'}))
     const path=v.id+'/'+tick+'.png'
     writeFileSync(join(out,v.id+'-'+tick+'.png'),png)
     async function decode(data){
       const im=await loadImage(data)
       assert.equal(im.width,w);assert.equal(im.height,h)
       ctx.drawImage(im,0,0)
       return ctx.getImageData(0,0,w,h).data
     }
     const a=await decode(join(out,'original',path)),b=await decode(png)
     assert.equal(createHash('sha256').update(a).digest('hex'),expected.rgba)
     comparePixels(a,b)
     previous[v.id]=comparePixels(a,b,1,previous[v.id])
     observations.push({tick,view:v.id,meshes:result.meshes,raw:result.raw,pixels:w*h,changed:0})
   }
   for(const [,op,key] of rows[tick].inputs)await gate(page.keyboard[op](key))
 }
 return observations
}
