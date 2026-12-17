import {EventEmitter} from 'node:events'
import test from 'node:test'
import assert from 'node:assert/strict'
import {plazaShortcut} from './plaza-shortcut.mjs'

test('a hung renderer cannot swallow the shortcut timeout or overflow the trace',{timeout:2000},async()=>{
  const page=new EventEmitter()
  let installed=false
  page.evaluate=async()=>{
    if(installed)return new Promise(()=>{})
    installed=true
  }
  page.setViewportSize=async()=>{}
  const timeout=Error('overlay still visible')
  page.tap=async()=>{
    const log=text=>page.emit('console',{type:()=>'debug',text:()=>'phone-travel '+text})
    log('touchstart 1')
    page.emit('pageerror',Error('bad tile'))
    page.emit('requestfailed',{url:()=>'/tile',failure:()=>({errorText:'connection lost'})})
    for(let i=0;i<100;i++){
      log('frames='+i+' '+'x'.repeat(1000))
      page.emit('response',{status:()=>503,url:()=>'y'.repeat(1000)})
    }
  }
  page.waitForSelector=async()=>{throw timeout}
  await assert.rejects(plazaShortcut(page,{width:390,height:844}),error=>{
    assert.equal(error.cause,timeout)
    assert.match(error.message,/touchstart 1.*frames=99.*bad tile.*connection lost.*503/)
    assert.ok(error.message.length<10000)
    return true
  })
  assert.deepEqual(page.eventNames(),[])
})
