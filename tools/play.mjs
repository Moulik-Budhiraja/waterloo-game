// Play the same temporary build as the FPS diagnostic on loopback.
// Production builds and their certification remain separate.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {tmpdir} from 'node:os'
import {withViewBuild} from './build.mjs'

let server,stopping=false
function stop(){
  stopping=true
  server?.kill()
}
for(const signal of ['SIGINT','SIGTERM','SIGHUP'])process.on(signal,stop)

await withViewBuild(tmpdir(),async root=>{
  if(stopping)return
  server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1'},stdio:'inherit'
  })
  const [code]=await once(server,'exit')
  if(!stopping)process.exitCode=code??1
  // Someone can play for hours. Leave the browser slots to checks.
},{slot:false})
