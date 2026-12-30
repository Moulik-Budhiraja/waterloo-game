import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {existsSync} from 'node:fs'
import {tap} from '../sound-asset-pipeline/render.mjs'
import {seams} from '../sound-asset-pipeline/master.mjs'

const browser=await chromium.launch({...existsSync(chromium.executablePath())?{}:{channel:'chrome'},args:['--mute-audio']})
try{
  const page=await browser.newPage()
  const bundle=await build({entryPoints:['src/things/material-impact-sounds/bank.ts'],bundle:true,globalName:'bank',write:false})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const render=await tap(page)
  for(const seed of await page.evaluate(()=>bank.takes.flatMap(([,s])=>[s,s+1]))){
    // Adapt the standalone driver to the pipeline's QA-only bed input.
    await page.evaluate(seed=>{
      const buffer=bank.driver(new OfflineAudioContext(1,1,48000),seed)
      window.walk={sound:{engine:{sources:[{buffer,loop:true}]}}}
    },seed)
    const {renders,pcm}=await render(String(seed),{channels:1,decoded:96000,trim:[0,96000],trimmed:96000},true)
    const [join]=seams(pcm,[0,93600])
    console.log(seed,join,renders[0].exact.error,renders[0].other.error)
    assert(join.pass)
  }
}finally{await browser.close()}
