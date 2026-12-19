import {chromium} from 'playwright-core'
import {withGame} from '../../world/findings/eit-exit-frame-height/view.mjs'
import {pack} from '../world-streaming/pack.mjs'
import {build} from 'esbuild'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readFileSync} from 'node:fs'
import {resolve,join,sep} from 'node:path'
import assert from 'node:assert/strict'
import {assets,publish,survey} from './import.mjs'
import {exercise} from './exercise.mjs'
import {coverage} from './coverage.mjs'
import {cases} from './cases.mjs'

const out=resolve(process.argv[3])
const third=process.argv[2]==='3'
const second=process.argv[2]==='2'
assert((third||second||process.argv[2]==='1')&&!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
execFileSync(process.execPath,['--test',third?'tools/things/landmark-register/city.test.mjs':'tools/things/landmark-register/register.test.mjs'],{stdio:'inherit'})
const rootAssets=third?assets:join(out,'fixtures',assets)
if(!third)publish(survey(),join(out,'fixtures'),out)
const read=f=>JSON.parse(readFileSync(join(rootAssets,f)))
const catalogue=read(read('placements/sites/manifest.json').revision+'.json')
const bundle=await build({entryPoints:['src/main.ts'],bundle:true,write:false,outdir:out,preserveSymlinks:true,
  external:['/assets/*'],target:'es2022',format:'esm',plugins:[{name:'survey',setup(b){
    b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
      loader:'ts',resolveDir:resolve('src/things/feature-modules'),
      contents:"import probe from '../../../tools/things/landmark-register/driver.mjs'\n"+
        catalogSource().replace('return [','return [probe,')
    }))
  }}]})
const js=bundle.outputFiles.find(f=>f.path.endsWith('main.js')).contents
await withGame(out,async root=>{
  pack(root)
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const n of third?[7,8]:second?[3,4,5,6]:[1,2]){
      const errors=[],page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
      const epoch=Date.parse('2026-12-19T17:00:00Z')
      await page.clock.setFixedTime(new Date(epoch))
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.route('**/main.js*',r=>r.fulfill({body:Buffer.from(js),contentType:'text/javascript'}))
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      await page.addInitScript(()=>{
        window.__take=true
        let s=12345
        Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>raf(t=>{window.walk?.freeze();f(t)})
      })
      if(!third)await page.route('**/assets/things/landmark-register/**',r=>{
        const path=new URL(r.request().url()).pathname.split('/landmark-register/')[1]
        return r.fulfill({path:join(rootAssets,path),contentType:'application/json'})
      })
      await page.goto(url+'?qa')
      await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
      const setup=await page.evaluate(async()=>{
        const w=walk
        w.freeze()
        await document.fonts.ready
        if(!await w.go(1404,415,-2.64,.08))throw Error('Arrival failed')
        await w.terrain.loadStart(1404,415,410)
        w.update(0,true)
        await Promise.all([...w.terrain.pending.values()])
        window.original=w.chase.camera.clone()
        const {sky,minute}=w.waterloo.value
        const b=w.plan.data.blocks.find(b=>b.id===43251385)
        return {sky,minute,vertices:b.p.length,entry:b.entries[0]}
      })
      assert.deepEqual(setup,{sky:'Clear',minute:720,vertices:15,entry:[1418.26,429.28]})
      // First sight of the parking lot uploads additional meshes and a texture.
      await page.evaluate(()=>{survey.capture(false);survey.capture(true);walk.chase.camera.copy(window.original)})
      const before={}
      for(const phase of ['before','after']){
        if(phase==='after')console.log(n,await page.evaluate(third?coverage:second?cases:exercise,{catalogue,n}))
        for(const view of ['player','wide']){
          const info=await page.evaluate(wide=>survey.capture(wide),view==='wide')
          assert(!info.blocked&&!info.wet&&info.x===1404&&info.z===415&&Math.abs(info.y-1.525)<.001)
          const file=join(out,[n,phase,view].join('-'))
          const png=await page.screenshot({path:file+'.png'})
          const cost=[info.calls,info.triangles,info.textures,info.geometries]
          console.log(n,phase,view,cost)
          if(phase==='before'){
            before[view]={png,cost}
            if(n===(third?7:second?3:1))await page.screenshot({path:join(out,view==='player'?'close.jpg':'wide.jpg'),quality:96})
          }else{
            assert.deepEqual(cost,before[view].cost)
            assert(png.equals(before[view].png),view+' pixels changed')
          }
        }
        await page.evaluate(()=>walk.chase.camera.copy(window.original))
      }
      assert.deepEqual(errors,[])
      await page.close()
    }
  }finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
