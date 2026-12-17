// Run in the --test coordinator. A preload would run in each worker instead.
import {writeSync} from 'node:fs'
export {spec as default} from 'node:test/reporters'

function trace(event,code){
 const status=code===undefined?'':' code='+code
 writeSync(2,`[test-runner] pid=${process.pid} elapsed_ms=${Math.round(process.uptime()*1000)} event=${event}${status}\n`)
}

trace('start')
process.on('beforeExit',code=>trace('beforeExit',code))
process.on('exit',code=>trace('exit',code))

// Observe only while Node owns termination. Drop the observer when the
// harness removes its listener so the OS default is restored on teardown.
for(const signal of ['SIGINT','SIGTERM']){
 if(!process.listenerCount(signal))continue
 const observe=()=>trace(signal)
 function removed(name){
  if(name!==signal||process.listenerCount(signal)!==1)return
  process.off('removeListener',removed)
  process.off(signal,observe)
 }
 process.prependListener(signal,observe)
 process.on('removeListener',removed)
}
