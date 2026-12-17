// Run explicitly after building: node --test tests/startup-browser.mjs
// Each case intentionally consumes the real 45s timeout in tests/play.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {createServer,get} from 'node:http'

for(const fault of ['404','stall'])test('first desktop open: '+fault,async t=>{
  const origin=spawn(process.execPath,['tools/server.mjs'],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
  })
  t.after(()=>origin.kill())
  const [line]=await once(origin.stdout,'data')
  const base=line.toString().match(/http:.+\//)[0]
  let injected=false
  const proxy=createServer((req,res)=>{
    if(req.url==='/assets/self-check.glb'){
      injected=true
      if(fault==='404')res.writeHead(404).end()
      else res.writeHead(200,{'Content-Type':'model/gltf-binary'}).write('glTF')
      return
    }
    const upstream=get(new URL(req.url,base),{headers:req.headers},response=>{
      res.writeHead(response.statusCode,response.headers)
      response.pipe(res)
    })
    upstream.on('error',()=>res.destroy())
    res.on('close',()=>upstream.destroy())
  })
  proxy.listen(0,'127.0.0.1')
  t.after(()=>{proxy.close();proxy.closeAllConnections()})
  await once(proxy,'listening')
  const url='http://127.0.0.1:'+proxy.address().port+'/?qa'
  const replay=spawn(process.execPath,['tests/play.mjs'],{
    env:{...process.env,VERIFY_URL:url},stdio:['ignore','ignore','pipe'],timeout:105000
  })
  let log=''
  replay.stderr.on('data',chunk=>log+=chunk)
  const [code,signal]=await once(replay,'close')
  t.diagnostic(log.split('node:internal')[0].slice(0,1500))
  assert.equal(signal,null,log)
  assert.notEqual(code,0,log)
  assert.ok(injected,log)
  assert.match(log,/1440x900 Startup failed after \d+ms/,log)
  assert.match(log,/Timeout 45000ms exceeded/,log)
  if(fault==='404'){
    assert.match(log,/HTTP 404 .*self-check\.glb/,log)
    assert.match(log,/Unable to load campus.*retryVisible=true/,log)
  }else{
    assert.match(log,/Planting trees retryVisible=false/,log)
    assert.match(log,/Outstanding requests \(\d+\)[\s\S]*\d+ms .*self-check\.glb/,log)
  }
  assert.equal(await new Promise(resolve=>proxy.getConnections((_,count)=>resolve(count))),0,log)
})
