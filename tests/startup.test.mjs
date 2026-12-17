import test from 'node:test'
import assert from 'node:assert/strict'
import {EventEmitter} from 'node:events'
import {startup} from './startup.mjs'

test('startup evidence survives a dead renderer and detaches after open',()=>{
  const page=new EventEmitter()
  const trace=startup(page)
  const asset=name=>({url:()=>'/assets/'+name})
  const done=asset('complete'),waiting=asset('loading'),failed=asset('missing')
  failed.failure=()=>({errorText:'net::ERR_CONNECTION_RESET'})
  for(const request of [done,waiting,failed])page.emit('request',request)
  page.emit('requestfinished',done)
  page.emit('requestfailed',failed)
  page.emit('response',{...failed,status:()=>503,statusText:()=>'Unavailable'})
  page.emit('pageerror',Error('bad model'))
  page.emit('console',{type:()=>'error',text:()=>'broken texture'})
  page.emit('console',{type:()=>'debug',text:()=>'walk-startup WebGL context lost'})
  page.emit('crash')
  const report=trace.report()
  for(const message of ['ERR_CONNECTION_RESET','HTTP 503 Unavailable /assets/missing','bad model',
    'broken texture','WebGL context lost','Page crashed','Outstanding requests (1)','/assets/loading']){
    assert.ok(report.includes(message),report)
  }
  assert.doesNotMatch(report,/assets\/complete/)
  trace.stop()
  assert.deepEqual(page.eventNames(),[])
})

test('startup report limits repetitive output and preserves loading progress',()=>{
  const page=new EventEmitter()
  const trace=startup(page)
  trace.mark('Loading campus')
  page.emit('pageerror',Error('initial failure'))
  for(let i=0;i<100;i++){
    page.emit('console',{type:()=>'error',text:()=>'x'.repeat(10000)})
    page.emit('request',{url:()=>String(i)+'y'.repeat(10000)})
  }
  const report=trace.report()
  assert.ok(report.length<12000)
  assert.match(report,/Loading campus/)
  assert.match(report,/initial failure/)
  assert.match(report,/Outstanding requests \(100\)/)
  trace.stop()
})
