import {build} from 'esbuild'
import {resolve,join} from 'node:path'
import {catalogSource} from '../feature-modules/catalog.mjs'
import {fixtures} from './fixtures.mjs'
import assert from 'node:assert/strict'

// Only the isolated loopback bundle includes the two fixture owners.
export async function bundle(out){
  const result=await build({entryPoints:['src/main.ts'],bundle:true,write:false,outdir:out,preserveSymlinks:true,
    external:['/assets/*'],target:'es2022',format:'esm',plugins:[{name:'trial',setup(b){
      b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
        loader:'ts',resolveDir:resolve('src/things/feature-modules'),
        contents:catalogSource().replace('function catalogue','function discovered')+
        "\nimport {registerCapture} from '../capture-harness/thing.ts'\n"+
        'const provider='+provider.toString()+'; export function catalogue(){return [...discovered(),provider("probe-a",registerCapture),provider("probe-b",registerCapture)]}'
      }))
    }}]})
  return result.outputFiles.find(f=>f.path.endsWith('main.js')).contents
}
function provider(id,register){
  return {id,requires:['placement-data','capture-harness'],setup(ctx){
    const service=ctx.get('placement-data'),removers=new Map()
    const install=f=>{const remove=service.register(id,f);removers.set(f,remove);ctx.onCleanup(remove)}
    for(const family of window.providers[id])install(family)
    if(id==='probe-a'){
      window.probe={service,replace(){removers.get('bins')();install('bins')}}
      window.epoch=(window.epoch??0)+1
      ctx.onCleanup(register(id,{
        prepare:()=>service.layers(),ready:async()=>{},
        observe:()=>({epoch,cache:service.inspect(),aborts:transport.aborts}),
        dispose:()=>{delete window.probe}
      }))
    }
    return {}
  }}
}

export async function configure(page,root,i,js){
  await fixtures(root,i)
  const requests=[]
  await page.route('**/main.js*',r=>r.fulfill({body:Buffer.from(js),contentType:'text/javascript'}))
  await page.route('**/assets/things/probe-*/placements/**',r=>{
    const url=new URL(r.request().url())
    assert.equal(url.hostname,'127.0.0.1')
    requests.push(url.pathname)
    return r.fulfill({path:join(root,'public',url.pathname)})
  })
  const providers=i<=6?{'probe-a':['bins','racks'],'probe-b':['trees']}:
    {'probe-a':i===7?['shapes','levels','absolute','ground','empty','unsurveyed','waterloo','kitchener']:['stress'],'probe-b':[]}
  await page.addInitScript(data=>{window.providers=data},providers)
  return requests
}

export function instrument(){
  const original=window.fetch
  window.transport={aborts:0,requests:0,fault:null}
  window.fetch=async(url,options)=>{
    if(transport.fault==='version'&&typeof url==='string'&&url.endsWith('/placements/bins/manifest.json')){
      const body=await (await original(url,options)).json()
      body.version=2
      return Response.json(body)
    }
    if(typeof url!=='string'||!url.includes('/placements/bins/')||url.endsWith('manifest.json'))return original(url,options)
    transport.requests++
    const hold=transport.hold
    if(hold){
      delete transport.hold
      options.signal.addEventListener('abort',()=>transport.aborts++,{once:true})
      const response=await original(url)
      hold.started()
      await hold.wait
      return response
    }
    if(transport.fault==='missing')return new Response(null,{status:404})
    if(transport.fault==='server')return new Response(null,{status:500})
    if(transport.fault==='digest')return new Response('bad bytes')
    return original(url,options)
  }
}

export async function exercise(i){
  const check=(ok,msg)=>{if(!ok)throw Error(msg)}
  const equal=(a,b)=>check(JSON.stringify(a)===JSON.stringify(b),JSON.stringify({actual:a,expected:b}))
  const observed=()=>capture.observe(0).observations['probe-a']
  const cache=()=>observed().cache.flatMap(l=>l.cells)
  const state=()=>[walk.site.waste.stations.size,Object.keys(localStorage).sort(),
    Object.values(walk.phys).filter(v=>v?.grid?.cells).map(v=>[...v.grid.cells.values()].reduce((n,a)=>n+a.length,0))]
  const initial=state(),station=walk.site.waste.stations.get('physics')
  const local=[0,-256,256,0],tree=[1536,1536,1792,1792]
  const query=(family='bins',box=local,ctrl=new AbortController())=>probe.service.query((family==='trees'?'probe-b/':'probe-a/')+family,box,ctrl.signal)
  const read=async(...args)=>{const h=await query(...args);try{return h.rows}finally{h.release()}}
  const fails=async(fn,pattern)=>{try{await fn()}catch(e){check(pattern.test(String(e)),String(e));return}throw Error('Expected '+pattern)}
  const near=(a,b)=>check(Math.abs(a-b)<.001,'height '+a)
  equal(cache(),[])
  if(i===5){
    const h=await query(),r=await query('racks'),bin=h.get('physics')
    equal([h.rows.length,r.rows.length,bin.evidence.length],[1,2,2])
    equal(bin.anchor,[27.9,-26.8]);equal(bin.source.date,{season:'spring',year:'2026'})
    near(probe.service.supportY(bin,true),3.5205)
    const t=await query('trees',tree)
    equal(t.rows.map(v=>v.id),['probe-b/trees/tree-197199'])
    check(probe.service.supportY(t.rows[0],false)===undefined,'unready terrain')
    h.release();r.release();t.release()
  }else if(i===6){
    const hold=()=>{
      const a=Promise.withResolvers(),b=Promise.withResolvers()
      transport.hold={started:a.resolve,wait:b.promise}
      return {started:a.promise,finish:b.resolve}
    }
    for(const both of [false,true]){
      const gate=hold(),a=new AbortController(),b=new AbortController(),n=transport.requests
      const first=fails(()=>query('bins',local,a),/AbortError/),second=query('bins',local,b)
      await gate.started
      equal(transport.requests,n+1);equal(cache()[0].refs,2)
      a.abort();await first
      equal(transport.aborts,0)
      if(both){
        b.abort();await fails(()=>second,/AbortError/);equal(transport.aborts,1)
        gate.finish()
      }else{
        gate.finish()
        const h=await second;equal(h.rows.length,1);h.release()
      }
    }
    for(const restart of [false,true]){
      const gate=hold(),old=fails(()=>query(),/AbortError/),before=observed()
      await gate.started
      if(restart){walk.things.stop();await walk.things.restart()}
      else probe.replace()
      await old
      const h=await query()
      equal(h.rows.length,1)
      const next=observed()
      check(restart?next.epoch>before.epoch:next.cache.find(l=>l.name.endsWith('/bins')).generation>before.cache[0].generation,'generation')
      gate.finish()
      await new Promise(resolve=>requestAnimationFrame(resolve))
      equal(cache().length,1);equal(h.get('physics').id,'probe-a/bins/physics')
      h.release()
    }
    for(const fault of ['missing','digest','version','server']){
      probe.replace()
      transport.fault=fault
      const n=transport.requests
      await fails(()=>query(),/probe-a\/bins/)
      equal(transport.requests,n+(fault==='version'?0:2));equal(cache(),[])
      equal((await read('trees',tree)).length,1)
      transport.fault=null
      equal((await read()).length,1)
    }
    await fails(()=>probe.service.register('probe-a','bins'),/duplicate/)
    const h=await query();h.release();h.release()
    await fails(()=>h.rows,/AbortError/)
    equal((await read())[0].id,'probe-a/bins/physics')
  }else if(i===7){
    equal((await read('shapes',[-256,-256,512,512])).map(r=>r.id),['probe-a/shapes/line','probe-a/shapes/square'])
    equal(await read('shapes',[11,11,19,19]),[])
    const levels=await read('levels',[0,0,256,256])
    equal(levels.map(r=>r.support.level),[1,2])
    for(const r of levels){equal(r.anchor,[12,12]);check(probe.service.supportY(r,true)===undefined,'parent')}
    near(probe.service.supportY((await read('absolute'))[0],false),4)
    near(probe.service.supportY((await read('ground'))[0],true),4.0205)
    equal(await read('ground',[0,-256,0,0]),[])
    await fails(()=>read('ground',[1,0,0,1]),/rectangle/)
    for(const f of ['empty','unsurveyed']){
      const {coverage}=await probe.service.coverage('probe-a/'+f,new AbortController().signal)
      equal(coverage[0].state,f);equal(await read(f,f==='empty'?local:[512,-256,768,0]),[])
    }
    const all=[]
    for(const f of ['waterloo','kitchener'])all.push(...await read(f,[-6912,-6912,13312,13056]))
    equal([new Set(all.map(r=>r.id)).size,new Set(all.map(r=>String(r.anchor))).size],[8,7])
  }else{
    for(const [x,z] of [[-27,-27],[0,-1],[51,50]]){
      const h=await query('stress',[256*x,256*z,256*x+256,256*z+256])
      equal(cache().length,1);equal(h.rows.length,32)
      for(let k=1;k<=32;k++)equal(h.get('p'+(x+27)+'-'+(z+27)+'-'+k).anchor,[256*x+k,256*z+1])
      h.release();equal(cache(),[])
    }
  }
  equal(cache(),[])
  if(i===5){equal(state(),initial);check(station===walk.site.waste.stations.get('physics'),'station changed')}
  return observed()
}
