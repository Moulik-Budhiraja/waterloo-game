import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {existsSync,writeFileSync} from 'node:fs'
const dir='src/things/material-impact-sounds/'
const browser=await chromium.launch({...existsSync(chromium.executablePath())?{}:{channel:'chrome'},args:['--mute-audio']})
try{
  const page=await browser.newPage()
  for(const [globalName,file] of Object.entries({bank:dir+'bank.ts',motion:dir+'motion.ts',meter:'tools/things/sound-asset-pipeline/meter.mjs'})){
    const bundle=await build({entryPoints:[file],bundle:true,globalName,write:false})
    await page.addScriptTag({content:bundle.outputFiles[0].text})
  }
  const gains={},report={owner:'material-impact-sounds',revision:1,bus:'effects',source:'Original Web Audio synthesis',
    node:process.version,chrome:browser.version(),meter:'sound-asset-pipeline/meter.mjs BS.1770-5',rate:48000,
    takes:await page.evaluate(()=>bank.takes.map((t,i)=>[...t,motion.rates[i]])),sets:{}}
  for(const face of await page.evaluate(()=>Object.keys(bank.rows)))for(const family of ['scrape','roll']){
    const key=face+family
    const {trim,result}=await page.evaluate(async({face,family})=>{
      async function render(pitch,q,i){
        const c=new OfflineAudioContext(1,16*48000,48000)
        motion.sustain(c,c.destination,0,{pair:[face,face],family,pitch,q},i,0,0,false,true)
        return (await c.startRendering()).getChannelData(0)
      }
      const trim=[],events=[],peaks=[]
      for(let i=0;i<4;i++){
        const x=await render(1,1,i)
        trim[i]=+(10**((-24-meter.measure([x]).lufs)/20)).toFixed(7)
        const scale=y=>y.map(v=>v*trim[i])
        events.push({id:String(i),pcm:[scale(x)]})
        peaks[i]=[]
        for(const p of [2**(-.5),2**(1/6)])for(const q of [.5,2])
          peaks[i].push(meter.measure([scale(await render(p,q,i))]).dbtp)
      }
      return {trim,result:{...meter.levels('effects',events),peaks}}
    },{face,family})
    gains[key]=trim;report.sets[key]=result
    console.log(key,result.pass,Math.max(...result.peaks.flat()))
  }
  if(Object.values(report.sets).some(s=>!s.pass||Math.max(...s.peaks.flat())>-2))throw Error('Calibration failed')
  writeFileSync(dir+'motion-levels.json',JSON.stringify(gains,null,2)+'\n')
  writeFileSync('tools/things/material-impact-sounds/motion-report.json',JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(5):v,2)+'\n')
}finally{await browser.close()}
