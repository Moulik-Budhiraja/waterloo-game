import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {join,resolve} from 'node:path'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {survey} from './cli.mjs'
import {owner} from './controls.mjs'

function instrument(ctx,service,register){
  window.surveyService=service
  window.epoch=(window.epoch??0)+1
  ctx.onCleanup(register(ctx.id,{
    prepare:()=>service.layers(),ready:async()=>{},
    observe:()=>({epoch:window.epoch,layers:service.layers(),cache:service.inspect()}),
    dispose(){if(window.surveyService===service)delete window.surveyService}
  }))
}

// The production provider is discovered and runs unchanged. Add observation to the
// isolated loopback bundle only. No debug global exists in the normal player build.
async function bundle(out){
  const result=await build({entryPoints:['src/main.ts'],bundle:true,write:false,outdir:out,preserveSymlinks:true,
    external:['/assets/*'],target:'es2022',format:'esm',plugins:[{name:'survey-trial',setup(b){
      b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
        loader:'ts',resolveDir:resolve('src/things/feature-modules'),contents:catalogSource()
      }))
      b.onLoad({filter:/street-furniture-survey\/thing\.ts$/},({path})=>({
        loader:'ts',resolveDir:resolve('src/things/street-furniture-survey'),
        contents:"import {registerCapture} from '../capture-harness/thing.ts'\n"+
          fs.readFileSync(path,'utf8').replace('export default {','const survey = {')+
          "\nexport default {...survey,setup(ctx){const result=survey.setup(ctx);("+instrument.toString()+
          ")(ctx,ctx.get('placement-data'),registerCapture);return result}}"
      }))
    }}]})
  return result.outputFiles.find(f=>f.path.endsWith('main.js')).contents
}

export async function configure(page,root){
  fs.mkdirSync(root,{recursive:true})
  for(const family of ['waste-bins','sand-boxes']){
    await survey('collect',family,{root})
    await survey('build',family,{root})
  }
  const script=await bundle(root),requests=[]
  await page.route('**/main.js*',r=>r.fulfill({body:Buffer.from(script),contentType:'text/javascript'}))
  await page.route('**/assets/things/'+owner+'/placements/**',r=>{
    const url=new URL(r.request().url())
    assert.equal(url.hostname,'127.0.0.1')
    requests.push(url.pathname)
    if(!/\/(waste-bins|sand-boxes)\//.test(url.pathname))return r.continue()
    return r.fulfill({path:join(root,'public',url.pathname)})
  })
  return requests
}

export async function runtime(page,requests,compare){
  assert.equal(requests.length,0)
  const pair=await page.evaluate(async()=>{
    const owner='street-furniture-survey'
    const observed=()=>capture.observe(0).observations[owner]
    const layers=()=>observed().layers.filter(l=>l.startsWith(owner+'/'))
    const cells=()=>observed().cache.flatMap(l=>l.cells)
    const read=(family,box)=>surveyService.query(owner+'/'+family,box,new AbortController().signal)
    const local=[0,-256,256,0],far=[7168,8192,7424,8448]
    function expect(ok,reason){if(!ok)throw Error(reason)}
    expect(layers().length===58&&new Set(layers()).size===58,'missing or duplicate survey registration')
    window.surveyTrial={observed,layers,cells,read,local,far,expect}
    const result=[]
    for(const [family,box,id] of [['waste-bins',local,'physics'],['sand-boxes',far,'60158']]){
      const handle=await read(family,box)
      try{
        expect(handle.rows.length===1&&handle.get(id)&&cells().length===1,'cell membership '+family)
        const row=handle.get(id)
        if(id==='60158')expect(surveyService.supportY(row,false)===undefined,'remote ground')
        else expect(row.evidence.length===2&&Math.abs(surveyService.supportY(row,true)-3.5205)<.001,'station evidence')
        result.push({id:row.id,anchor:row.anchor,held:cells().length})
      }finally{handle.release()}
      expect(!cells().length,'leaked handle')
    }
    return result
  })
  assert.equal(requests.length,4)
  assert.equal(requests.filter(f=>f.endsWith('manifest.json')).length,2)
  assert.equal(new Set(requests).size,4)
  const initial=requests.slice()
  await compare()
  const restart=await page.evaluate(async()=>{
    const {observed,layers,cells,read,local,expect}=surveyTrial
    const before=observed().epoch,started=Promise.withResolvers(),gate=Promise.withResolvers(),late=Promise.withResolvers()
    const original=window.fetch
    let held=false,aborts=0
    window.fetch=async(url,options)=>{
      if(held||typeof url!=='string'||!url.includes('/placements/waste-bins/')||url.endsWith('manifest.json'))return original(url,options)
      held=true
      options.signal.addEventListener('abort',()=>aborts++,{once:true})
      const response=await original(url)
      started.resolve()
      await gate.promise
      late.resolve()
      return response
    }
    try{
      const old=read('waste-bins',local).then(h=>{h.release();return 'stale'},e=>e.name)
      await started.promise
      walk.things.stop()
      await walk.things.restart()
      expect(await old==='AbortError'&&aborts===1,'pending reader cancellation')
      const next=await read('waste-bins',local)
      try{
        expect(next.get('physics')&&next.rows.length===1,'restart read')
        gate.resolve()
        await late.promise
        await new Promise(resolve=>requestAnimationFrame(resolve))
        expect(cells().length===1&&next.get('physics')&&layers().length===58&&observed().epoch>before,'stale completion')
      }finally{next.release()}
    }finally{gate.resolve();window.fetch=original}
    expect(cells().length===0,'restored old cells')
    // Extra real (unrouted) city layer. Both outlines must survive manifest decoding.
    const coverage=await surveyService.coverage('street-furniture-survey/benches',new AbortController().signal)
    expect(coverage.coverage.length===2&&coverage.counts.total>0,'published bench coverage')
    const h=await read('benches',local)
    let localBenches
    try{localBenches=h.rows.length}finally{h.release()}
    expect(cells().length===0,'extra read retained a cell')
    return {aborts,registrations:layers().length,held:cells().length,localBenches,total:coverage.counts.total}
  })
  return {pair,initial,restart}
}
