// One private build of the game, served from memory, with a new browser context for each start.
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {pack} from '../world-streaming/pack.mjs'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {basename,dirname,extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

export async function game(out,run){
  const temp=mkdtempSync(resolve(out,'private-'))
  let browser
  try{
    pack(temp)
    const bundle=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,
      outdir:'/view',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'game-files',setup(b){
        b.onResolve({filter:/.*/},({path,importer})=>path.startsWith('/assets/')?{path,external:true}:
          {namespace:'game',path:path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path):fileURLToPath(import.meta.resolve(path))})
        b.onLoad({filter:/.*/,namespace:'game'},({path})=>path.endsWith('feature-modules/catalog.ts')?
          {contents:catalogSource(),loader:'ts',resolveDir:dirname(path)}:
          {contents:readFileSync(path),loader:path.endsWith('.mjs')?'js':extname(path).slice(1)})
      }}]})
    const files=new Map(bundle.outputFiles.map(f=>[basename(f.path),f.text]))
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu','--ignore-gpu-blocklist','--use-angle=metal']})
    console.log('Chrome',browser.version())
    await run(options=>start(browser,temp,files,options))
  }finally{try{await browser?.close()}finally{rmSync(temp,{recursive:true,force:true})}}
}

const epoch=Date.parse('2026-12-19T17:00:00Z')
async function start(browser,temp,files,{width=960,height=540,touch=false,ratio=1}={}){
  const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:ratio,hasTouch:touch,isMobile:touch,locale:'en-CA'})
  const page=await context.newPage(),errors=[],lost=[]
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>{errors.push(String(e));console.error(e)})
  page.on('console',m=>{if(m.text().startsWith('Graphics context')){lost.push(m.text());console.log(new Date().toISOString(),m.text())}
    if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,400))}})
  await page.route('**/*',r=>{
    const url=new URL(r.request().url()),name=url.pathname.slice(1)
    if(url.origin!=='http://127.0.0.1'||name.startsWith('/')||name.includes('..'))return r.abort()
    if(!name)return r.fulfill({path:resolve('index.html')})
    if(name==='conditions')return r.fulfill({json:{clock:epoch,report:null}})
    if(files.has(name))return r.fulfill({body:files.get(name),contentType:name.endsWith('.css')?'text/css':'text/javascript'})
    const f=name.match(/^assets\/(inter|barlow-condensed)-(600|700)\.woff2$/)
    const file=f?'node_modules/@fontsource/'+f[1]+'/files/'+f[1]+'-latin-'+f[2]+'-normal.woff2':
      [resolve(temp,name),resolve('public',name)].find(existsSync)
    return file?r.fulfill({path:file}):r.fulfill({status:404})
  })
  await page.addInitScript(t=>{
    // Start on bare ground, whatever fell in this world's forecast.
    localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'
    for(const type of ['webglcontextlost','webglcontextrestored'])window.addEventListener(type,e=>console.log('Graphics context '+type+' '+
      [e.target.id,e.target.width,e.target.height,e.statusMessage,performance.memory?.usedJSHeapSize,Math.round(performance.now())].join(' ')),true)
    // Chrome runs muted. Listen to each audio context where its levels are made.
    const Native=window.AudioContext
    window.heard=[]
    window.AudioContext=class extends Native{
      constructor(...a){super(...a);this.ears=[];heard.push(this)}
      createGain(){
        const gain=super.createGain()
        if(heard.indexOf(this)>0){const ear=this.createAnalyser();ear.fftSize=32768;gain.connect(ear);this.ears.push(ear)}
        return gain
      }
    }
    let s=12345
    Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
    const Real=Date,began=Real.now()
    window.Date=class extends Real{
      constructor(...a){super(...a.length?a:[t+Real.now()-began])}
      static now(){return t+Real.now()-began}
    }
  },epoch)
  const ready=async()=>{
    await page.waitForFunction(()=>window.walk?.things.ready===true&&document.body.classList.contains('ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:240000})
    await page.evaluate(async()=>{
      await document.fonts.ready
      walk.freeze()
      walk.waterloo.set({sky:'Clear',minute:720})
      if(!await walk.go(57.8,58.1,1.438,.084))throw Error('Arts Quad')
      await walk.streaming.drain()
      walk.update(0,true);walk.render()
    })
  }
  await page.goto('http://127.0.0.1/?qa',{waitUntil:'commit',timeout:90000})
  await ready()
  const {x,y,z}=await page.evaluate(()=>walk.info())
  if(Math.hypot(x-57.8,y-5.207,z-58.1)>.02)throw Error('Start pose '+[x,y,z])
  return {page,context,errors,lost,ready,cdp:await context.newCDPSession(page)}
}
