// Independent, isolated WebGL smoke check. This does not replace the paired
// whole-game benchmark: no city, player, shadows or gameplay state are loaded.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {files} from '../../../src/things/level-of-detail/cold-files.ts'

const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
  import * as T from 'three'
  import {loadCold} from './src/things/level-of-detail/cold.ts'
  window.capture=async urls=>{
    const renderer=new T.WebGLRenderer({alpha:true})
    renderer.setSize(512,512)
    const gl=renderer.getContext(),pixels=new Uint8Array(512*512*4)
    const results=[]
    for(const url of urls){
      const {scene:model}=await loadCold(url)
      const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,10)
      scene.add(model,new T.HemisphereLight(0xffffff,0xb1c2d3,2))
      const bounds=new T.Box3().setFromObject(model,true)
      model.position.sub(bounds.getCenter(new T.Vector3()))
      const radius=bounds.getSize(new T.Vector3()).length()/2
      camera.zoom=.95/radius;camera.far=radius*10;camera.updateProjectionMatrix()
      const views=[]
      for(const side of [-1,1]){
        camera.position.set(side,.8,side*2).multiplyScalar(radius);camera.lookAt(0,0,0)
        renderer.render(scene,camera)
        gl.readPixels(0,0,512,512,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        if(gl.getError()||!pixels.some((x,i)=>i%4===3&&x))throw Error('Empty or failed view '+url)
        views.push([...new Uint8Array(await crypto.subtle.digest('SHA-256',pixels))])
      }
      results.push({url,views})
    }
    renderer.dispose()
    return results
  }`},bundle:true,write:false,format:'iife',target:'es2022'})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const capture=async source=>{
    const page=await browser.newPage(),requests=[]
    try{
      await page.route('http://127.0.0.1/**',route=>{
        const {pathname}=new URL(route.request().url())
        if(pathname==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html>'})
        if(!pathname.startsWith('/assets/'))return route.abort()
        requests.push(pathname)
        return route.fulfill({contentType:'application/octet-stream',body:readFileSync('public'+pathname)})
      })
      await page.goto('http://127.0.0.1/'+(source?'?detail=source':''))
      await page.addScriptTag({content:outputFiles[0].text})
      const urls=Object.keys(files),result=await page.evaluate(urls=>window.capture(urls),urls)
      assert.deepEqual(requests,source?urls:urls.map(u=>u.replace('/assets/','/assets/things/level-of-detail/').replace('.glb','.bin')))
      return result
    }finally{await page.close()}
  }
  const source=await capture(true),automatic=await capture(false)
  assert.deepEqual(automatic,source)
  console.log(source.length,'models,',source.length*2,'identical framebuffer pairs, no fallback')
}finally{await browser.close()}
