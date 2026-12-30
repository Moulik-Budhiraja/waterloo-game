// node tools/things/3d-printing/qualification.mjs /absolute/output.json
// Read back real WebGL pixels with only the machine in view. Occlusion by
// the building is tested separately by check.mjs in the normal game.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const bundle=await build({stdin:{resolveDir:process.cwd(),contents:`
import {Scene,WebGLRenderer,HemisphereLight,PerspectiveCamera} from 'three'
import {readAsset,loadLevel} from './src/things/asset-pipeline/index.ts'
import {machine} from './src/things/makerspace-equipment/machines.ts'
import {finish,allocation} from './src/things/makerspace-equipment/finish.ts'
import {display} from './src/things/makerspace-equipment/display.ts'
import {models} from './src/things/3d-printing/view.ts'
import {basic} from './tools/things/3d-printing/bills.mjs'
window.run=async()=>{
  const renderer=new WebGLRenderer({alpha:true,antialias:true})
  renderer.setSize(160,160)
  const scene=new Scene(),camera=new PerspectiveCamera(55,1,.01,2000)
  scene.add(new HemisphereLight(0xffffff,0xaaaaaa,2))
  camera.position.set(-6.892536,3.825,-2.227339)
  camera.lookAt(0,.825,0)
  const gl=renderer.getContext(),rows=[],ac=new AbortController(),view=await models(ac.signal)
  const pixels=()=>{
    renderer.render(scene,camera)
    const data=new Uint8Array(160*160*4)
    gl.readPixels(0,0,160,160,gl.RGBA,gl.UNSIGNED_BYTE,data)
    return data
  }
  for(const variant of ['printer','grey','twin','specialty']){
    const asset=readAsset(machine('printer',variant).asset)
    const levels=await Promise.all([0,1,2].map(i=>loadLevel(asset,variant,i,ac.signal)))
    const [full]=levels,parts=full.parts
    const panel=display('printer',name=>parts.get(name),.75)
    const detach=finish(full.scene)
    for(const m of levels)scene.add(m.scene)
    const show=i=>levels.forEach((m,j)=>m.scene.visible=i===j)
    const clip=basic.find(b=>b.product==='cable-clip')
    const states=basic.map(b=>[b.product+'/'+b.method,b])
    for(const state of ['empty','setup','shelf','failed','damaged','blocked','guard'])states.push([state,clip])
    for(const [state,b] of states){
      const id=b.product,active=!['empty','shelf','failed'].includes(state),failed=state==='failed'
      const time=state==='setup'?.5:state==='blocked'||failed||state==='shelf'?b.seconds:(b.seconds+.6)/2
      const frame=panel(time,b.seconds,active,state==='blocked',true,active,state==='shelf',failed)
      view.motion(frame,parts,{variant,id:variant,active:active?{product:id,total:b.seconds}:undefined,
        result:state==='shelf'?id:undefined,failed,feed:b.stock[0],inserts:b.stock.includes('insert-pack')})
      parts.get('head').visible=state!=='damaged'
      parts.get('guard').visible=state!=='guard'
      for(const px of [16,17,64,65]){
        camera.fov=360/Math.PI*Math.atan(160*1.65/(2*px*Math.hypot(6.892536,3,2.227339)))
        camera.updateProjectionMatrix()
        show(0)
        const a=pixels(),{calls,triangles}=renderer.info.render
        const candidate=px===16?2:px===65?0:1
        show(candidate)
        const b=pixels()
        let coverage=0,mask=0,max=0
        for(let i=0;i<a.length;i++){
          if(i%4===3){if(a[i])coverage++;if(!!a[i]!==!!b[i])mask++}
          else max=Math.max(max,Math.abs(a[i]-b[i]))
        }
        rows.push({variant,state,px,calls,triangles,coverage,mask,max,candidate,
          selected:asset.levels.findLastIndex(l=>l.eligible)})
      }
    }
    view.release(parts);detach()
    for(const m of levels)m.release()
  }
  view.dispose();renderer.dispose()
  return {rows,remaining:allocation()}
}
`},bundle:true,format:'iife',write:false,target:'es2022'})
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-gpu','--disable-dev-shm-usage']})
try{
  const page=await browser.newPage()
  page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
  await page.route('http://127.0.0.1/**',async r=>{
    const path=new URL(r.request().url()).pathname
    if(path==='/')return r.fulfill({body:'<body></body>',contentType:'text/html'})
    if(!/^\/assets\/things\/[a-z0-9/-]+\.glb$/.test(path))return r.abort()
    return r.fulfill({body:await readFile('public'+path)})
  })
  await page.goto('http://127.0.0.1/')
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const result=await page.evaluate(()=>window.run())
  await writeFile(process.argv[2],JSON.stringify(result,null,2)+'\n')
  const {rows}=result
  console.log({comparisons:rows.length,failedReductions:rows.filter(r=>r.candidate&&(r.max>2||r.mask)).length,
    calls:Math.max(...rows.map(r=>r.calls)),triangles:Math.max(...rows.map(r=>r.triangles))})
  assert.equal(result.remaining,0)
  assert.ok(rows.every(r=>r.calls<=8&&r.triangles<=8000&&r.coverage>0&&r.selected===0&&(r.candidate||!r.mask&&!r.max)))
}finally{await browser.close()}
