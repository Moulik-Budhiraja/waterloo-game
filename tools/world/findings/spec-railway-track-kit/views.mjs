// Run from source with an absolute scratch directory outside the repository.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../../build.mjs'

const out=process.argv[2]
mkdirSync(out,{recursive:true})
const views=[
  [116.246,-285.08,-2.484,.53],[116.246,-285.08,.658,.53],
  [64.46,-357.78,-2.526,.49],[64.46,-357.78,.615,.49],
  [1355.616,636.52,-2.005,.44],[1355.616,636.52,1.137,.44],
  [30.633,-406.391,-2.541,.54],[30.633,-406.391,.601,.54],
  [116.246,-285.08,.658,.53]
]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=String(line).match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({...(process.env.RAIL_BROWSER?{executablePath:process.env.RAIL_BROWSER}:{channel:'chrome'}),headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    const page=await browser.newPage({viewport:{width:1440,height:900}})
    page.setDefaultTimeout(300000)
    page.on('pageerror',e=>console.error(e.message))
    await page.addInitScript(()=>{let n=1435;Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)})
    await page.goto(url,{waitUntil:"domcontentloaded"})
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    const results=[]
    for(const [i,pose] of views.entries()){
      const result=await page.evaluate(async ({pose,i})=>{
        const w=walk
        w.freeze()
        w.controls.clear()
        w.waterloo.set({minute:780,sky:'Clear'})
        w.clockQA.pin(Date.parse("2026-10-06T17:00:00Z"),"Clear")
        if(!await w.go(...pose))return {pose,rejected:true}
        w.chase.distance=4.85
        w.chase.place(...pose.slice(2))
        w.update(0,true)
        const camera=w.chase.camera
        if(i%2||i===8){
          const [x,z,yaw]=pose
          const arm=i===8?96:12
          camera.position.set(x+arm*Math.sin(yaw),w.p.y+arm,z+arm*Math.cos(yaw))
          camera.lookAt(x,w.p.y,z)
          camera.updateMatrixWorld()
        }
        const info=w.renderer.info,auto=info.autoReset
        info.autoReset=false
        try{
          w.render()
          info.reset()
          w.render()
          const {x,y,z,blocked,wet,calls,triangles}=w.info()
          return {pose,instant:w.waterloo.projection(),x,y,z,blocked,wet,calls,triangles,camera:camera.position.toArray()}
        }finally{info.autoReset=auto}
      },{pose,i})
      results.push(result)
      console.log(i,result)
      await page.screenshot({path:out+'/'+i+'.jpg',type:'jpeg',quality:93})
      writeFileSync(out+'/trace.json',JSON.stringify(results,null,2)+'\n')
    }
  }finally{await browser?.close();server.kill()}
})
