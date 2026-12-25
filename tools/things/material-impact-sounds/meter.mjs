import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {existsSync,writeFileSync} from 'node:fs'
import {levels,measure} from '../sound-asset-pipeline/meter.mjs'
const dir='src/things/material-impact-sounds/'
const browser=await chromium.launch({...existsSync(chromium.executablePath())?{}:{channel:'chrome'},args:['--mute-audio']})
try{
  const page=await browser.newPage()
  const bundle=await build({entryPoints:[dir+'bank.ts'],bundle:true,globalName:'bank',write:false})
  await page.addScriptTag({content:bundle.outputFiles[0].text})
  const gains={},report={owner:'material-impact-sounds',revision:1,bus:'effects',source:'Original Web Audio synthesis only',
    node:process.version,chrome:browser.version(),meter:'sound-asset-pipeline/meter.mjs BS.1770-5',rate:48000,
    takes:await page.evaluate(()=>bank.takes),sets:{}}
  let failed=0
  for(const face of await page.evaluate(()=>Object.keys(bank.rows)))for(const firm of [0,1]){
    const key=face+firm
    const renders=await page.evaluate(async({face,firm})=>{
      const length=bank.rows[face][2]*48
      const out=[]
      for(const pitch of [1,2**(-.5),2**(1/6)]){
        const c=new OfflineAudioContext(1,length*4,48000)
        for(let i=0;i<4;i++)bank.play(c,c.destination,i*length/48000,{pair:[face,face],firm,pitch},i,true)
        const pcm=(await c.startRendering()).getChannelData(0)
        out.push(
          Array.from({length:Math.ceil(pcm.byteLength/24000)},(_,i)=>btoa(String.fromCharCode(...new Uint8Array(pcm.buffer).slice(i*24000,i*24000+24000)))).join(''))
      }
      return out
    },{face,firm})
    const events=renders.map(s=>{
      const b=Buffer.from(s,'base64'),x=new Float32Array(b.buffer,b.byteOffset,b.length/4)
      return Array.from({length:4},(_,i)=>({id:String(i),pcm:[x.slice(i*x.length/4,(i+1)*x.length/4)]}))
    })
    const trim=levels('effects',events[0]).takes.map(t=>10**((-24-t.lufs)/20))
    function apply(scale){
      return events.map(set=>set.map(({id,pcm})=>({id,pcm:[pcm[0].map(x=>x*scale[id])]})))
    }
    const correction=levels('effects',apply(trim)[0]).correction
    gains[key]=trim.map(x=>+(x*10**(correction/20)).toFixed(7))
    const [normal,...limits]=apply(gains[key])
    const result=levels('effects',normal),peaks=limits.map(set=>set.map(e=>measure(e.pcm).dbtp))
    report.sets[key]={...result,peaks}
    if(!result.pass||Math.max(...peaks.flat())>-2){console.log(key,result.set,Math.max(...peaks.flat()));failed++}
  }
  if(failed)throw Error(failed+' sets failed')
  writeFileSync(dir+'levels.json',JSON.stringify(gains,null,2)+'\n')
  writeFileSync('tools/things/material-impact-sounds/report.json',JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(5):v,2)+'\n')
}finally{await browser.close()}
