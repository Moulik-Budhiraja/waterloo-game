// Inspect the physical inserts beside the original equipment in Workbench's rig.
import {resolve,sep} from 'node:path'
import {mkdirSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const out=resolve(process.argv[2]??'.')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out)
const script=await build({stdin:{contents:`
  import {WebGLRenderer} from 'three'
  import {stage,load} from './src/things/crafting-interface/model.ts'
  window.review=async()=>{
    const renderer=new WebGLRenderer(),results=[]
    for(const [file,parts] of [
      ['electronics-bench/instruments',['case','light','switchcap']],
      ['recipe-discovery/study',['shell','lens','button']],
      ['recipe-discovery/study',['carrier','scanner','plug']],
      ...['fan','clock','radio','robot','bell'].map(n=>['recipe-discovery/study',[n+'Base',n+'Cover',n+'Insert']]),
      ['recipe-discovery/study',['volume','leaf']],
      ...['wood','textiles','metal','digital','printing','electronics','cooking','aerial','autonomy'].map(n=>
        ['recipe-discovery/study',[n+'Fixture',n+'Piece']])
    ]){
      const item=await load({file,parts},new AbortController().signal)
      const lease=stage(renderer,item)
      for(const angle of [0,90,270]){
        lease.draw(angle)
        const img=document.createElement('img')
        img.src=lease.canvas.toDataURL()
        await img.decode()
        document.body.append(img)
      }
      results.push({parts,...lease.stats()})
      lease.dispose()
    }
    renderer.dispose()
    return results
  }
`,resolveDir:process.cwd()},bundle:true,write:false})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
  const page=await browser.newPage({viewport:{width:960,height:5760}})
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<style>body{margin:0;line-height:0}</style><body></body>'})
    if(!['/assets/things/recipe-discovery/study.glb','/assets/things/electronics-bench/instruments.glb'].includes(path))return route.abort()
    return route.fulfill({path:resolve('public',path.slice(1))})
  })
  await page.goto('http://127.0.0.1/')
  await page.addScriptTag({content:script.outputFiles[0].text})
  const results=await page.evaluate(()=>window.review())
  writeFileSync(resolve(out,'measurements.json'),JSON.stringify(results,null,2)+'\n')
  await page.screenshot({path:resolve(out,'comparison.png')})
  for(const [i,n] of results[1].size.entries())assert(Math.abs(n-results[0].size[i])<.000001)
  console.log(results)
}finally{await browser.close()}
