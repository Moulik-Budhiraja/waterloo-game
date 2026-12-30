import {build} from 'esbuild'
import assert from 'node:assert/strict'
import {scale} from './scale.mjs'
import {packMusic} from './pages.mjs'

export const cases=['catalogue','capacity','survive','late-success','late-failure','partial','revoke','last','end','fallback']
export async function setup(out,consumers){
  const {pack,report,rows,files}=scale(out,consumers)
  const id='qa-control',route={consumer:'qa',use:'music',cut:'clean'}
  const clip={assetId:'qa-mix',revision:1,scope:'programme:qa',frames:576000,lufs:-23,peak:-12,
    rights:'qa-only',language:'zxx',spoken:[]}
  const layers=Array.from({length:8},(_,i)=>({...clip,assetId:'qa-layer-'+i,frames:384000,stem:'layer-'+i}))
  const variants=[{...route,clips:[clip]},{...route,combination:'duo',clips:layers.slice(0,2)},
    {...route,combination:'eight',clips:layers}]
  const controls=packMusic(pack.sound,[{summary:{id,revision:1,work:id,start:0,end:null,routes:[route],
    assets:[clip,...layers].map(c=>c.assetId)},track:{id,revision:1,variants,sections:[],credits:[],markers:[],grid:[]}}])
  const bundle=await build({entryPoints:['tools/things/original-music-pipeline/browser.mjs'],
    bundle:true,write:false,format:'iife',globalName:'musicQA',target:'es2022'})
  return async(page,scenario,requests)=>{
    await page.route('**/assets/things/original-music-pipeline/qa-*',route=>{
      const path=new URL(route.request().url()).pathname.slice(1)
      assert(files.has(path))
      return route.fulfill({body:files.get(path),contentType:path.endsWith('.ogg')?'audio/ogg':'audio/mpeg'})
    })
    await page.addScriptTag({content:bundle.outputFiles[0].text})
    const trace={}
    if(['catalogue','capacity'].includes(scenario)){
      trace.index=await page.evaluate(async input=>{
        walk.chase.camera.fov=76
        walk.chase.camera.position.set(-10.193976,9.763,52.377853)
        walk.chase.camera.lookAt(-13.771074,7.763,49.693757)
        walk.chase.camera.updateProjectionMatrix();walk.chase.camera.updateMatrixWorld()
        try{return await musicQA.catalogue(input)}
        finally{walk.chase.camera.copy(original);walk.render()}
      },{scenario,pack,report})
      assert.equal(requests.length,0)
    }
    if(scenario!=='catalogue'){
      await page.locator('#audio').click()
      await page.evaluate(()=>walk.sound.engine.ready)
      await page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
      assert.equal(requests.length,5)
      trace.transport=await page.evaluate(input=>musicQA.transport(input),{scenario,pack:controls,rows})
    }
    return trace
  }
}
