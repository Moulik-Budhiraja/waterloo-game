// Redirect stdout outside source, then replace trim.ts after a successful render.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {measure} from '../sound-asset-pipeline/meter.mjs'
import {cues} from '../../../src/things/interface-sound-set/bank.ts'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||chromium.executablePath(),args:['--mute-audio']})
try{
  const page=await browser.newPage()
  await page.addScriptTag({content:(await build({entryPoints:['tools/things/interface-sound-set/dry.mjs'],bundle:true,write:false})).outputFiles[0].text})
  console.log('export const trim={')
  for(const id of cues){
    const values=[]
    for(let slot=0;slot<4;slot++){
      const pcm=await page.evaluate(([id,n])=>window.dry(id,n,48000,true),[id,slot])
      values.push(Number((10**((-28-measure([pcm]).lufs)/20)).toFixed(8)))
    }
    console.log("  '"+id+"':"+JSON.stringify(values)+",")
  }
  console.log('} as const')
}finally{await browser.close()}
