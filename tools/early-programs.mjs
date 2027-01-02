// Record the shader programs a first visit links, for src/program-links.ts.
// The build runs this on the staged game, so the list always matches it.
//   node tools/early-programs.mjs <staged game>
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

// Shaders repeat most of their lines. Keep each run of lines that always
// appears together once, and describe a shader as a list of those runs.
export function pack(programs){
  const text=[...new Set(programs.flatMap(([v,f])=>[v,f]))],ids=new Map(),lines=[]
  const shaders=text.map(t=>t.split('\n').map(line=>{
    if(!ids.has(line)){ids.set(line,lines.length);lines.push(line)}
    return ids.get(line)
  }))
  const after=new Map(),before=new Map()
  const note=(map,k,v)=>map.set(k,map.has(k)&&map.get(k)!==v?-2:v)
  for(const s of shaders)for(let i=0;i<=s.length;i++){
    note(after,s[i-1]??-1,s[i]??-1);note(before,s[i]??-1,s[i-1]??-1)
  }
  const blocks=[],starts=new Map()
  const coded=shaders.map(s=>{
    const out=[]
    for(let i=0;i<s.length;){
      let b=starts.get(s[i])
      if(b===undefined){
        let end=i+1
        while(end<s.length&&after.get(s[end-1])===s[end]&&before.get(s[end])===s[end-1])end++
        b=blocks.length
        starts.set(s[i],b)
        blocks.push(s.slice(i,end))
      }
      out.push(b)
      i+=blocks[b].length
    }
    return out
  })
  const at=new Map(text.map((t,i)=>[t,i]))
  return {blocks:blocks.map(b=>b.map(i=>lines[i]).join('\n')),shaders:coded,
    programs:programs.map(([v,f,...rest])=>[at.get(v),at.get(f),...rest])}
}

// main.js holds every shader, so its version also says which list belongs to it.
export const version=page=>page.match(/main\.js\?v=(\w+)/)[1]

// A clear day links nearly everything that a night, rain or snow does, and the
// reduced graphics qualities only leave programs out. A touch screen differs.
const report={source:'CYKF',time:Date.parse('2026-10-06T13:00:00-04:00'),celsius:19,cloud:0,code:0,wind:9,rate:0,direction:230}
// A new save draws its own weather at random, and the glare on glass is missing
// under rain or full cloud. This seed's first day is sunny with some cloud, and
// cool enough for steam from the stacks.
export const seed=17
const screens=[
  {viewport:{width:1280,height:720}},
  {viewport:{width:844,height:390},isMobile:true,hasTouch:true}
]

function observe({report,seed}){
  const random=crypto.getRandomValues.bind(crypto)
  crypto.getRandomValues=a=>a instanceof Uint32Array&&a.length===1?a.fill(seed):random(a)
  const fetch=window.fetch
  window.fetch=(url,options)=>String(url).endsWith('/conditions')?
    Promise.resolve(Response.json({clock:report.time,stale:false,report})):fetch(url,options)
  const gl=WebGL2RenderingContext.prototype,{shaderSource,attachShader,bindAttribLocation,linkProgram}=gl
  const text=new WeakMap(),parts=new WeakMap(),first=new WeakMap(),seen=window.earlyPrograms=[]
  gl.shaderSource=function(shader,source){text.set(shader,source);return shaderSource.call(this,shader,source)}
  gl.attachShader=function(program,shader){
    const p=parts.get(program)??{}
    p[this.getShaderParameter(shader,this.SHADER_TYPE)===this.VERTEX_SHADER?'vertex':'fragment']=text.get(shader)
    parts.set(program,p)
    return attachShader.call(this,program,shader)
  }
  gl.bindAttribLocation=function(program,index,name){if(!index)first.set(program,name);return bindAttribLocation.call(this,program,index,name)}
  gl.linkProgram=function(program){
    const {vertex,fragment}=parts.get(program)
    seen.push([vertex,fragment,...first.has(program)?[first.get(program)]:[]])
    return linkProgram.call(this,program)
  }
}

export async function record(root){
  const {chromium}=await import('playwright-core'),{chrome}=await import('./things/capture-harness/chrome.mjs')
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(90000)})
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({...chrome(),headless:true,timeout:90000,args:['--mute-audio','--enable-gpu',...process.platform==='darwin'?['--use-angle=metal']:[]]})
    const found=new Map()
    for(const [i,screen] of screens.entries()){
      const context=await browser.newContext({...screen,locale:'en-CA',timezoneId:'America/Toronto'})
      const page=await context.newPage()
      page.setDefaultTimeout(240000)
      await page.addInitScript(observe,{report,seed})
      await page.goto(url)
      await page.waitForFunction(()=>{
        if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
        return document.body.classList.contains('ready')
      })
      // The first frames draw a few more.
      await page.waitForTimeout(3000)
      for(const [v,f,...first] of await page.evaluate(()=>window.earlyPrograms)){
        const id=JSON.stringify([v,f,first])
        found.set(id,[v,f,(found.get(id)?.[2]??0)|1<<i,...first])
      }
      await context.close()
    }
    const build=version(readFileSync(join(root,'index.html'),'utf8'))
    const data=JSON.stringify({build,...pack([...found.values()])}),file=join(root,'assets/programs.json')
    writeFileSync(file,data)
    // The page asks for each file by its version, so list the new one.
    ;(await import('./build.mjs')).seal(root)
    return found.size
  }finally{
    await browser?.close()
    server.kill()
  }
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
  console.log('Recorded',await record(resolve(process.argv[2])),'programs')
