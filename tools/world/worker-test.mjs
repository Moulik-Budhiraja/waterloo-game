import {fork} from 'node:child_process'
import {createHash,randomUUID} from 'node:crypto'
import {realpathSync} from 'node:fs'
import {createConnection} from 'node:net'
import {basename,dirname} from 'node:path'
import {once} from 'node:events'
import {availableParallelism,constants} from 'node:os'

const uuid=/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
const rejected='Stale or mismatched worker test handle'

// Relative Unix socket paths also work under long macOS Application Support paths.
// The socket belongs to the supervisor, outside the synchronized tree.
function socketPath(source,prefix,run){
 return '../.worker-'+createHash('sha256').update(source+'\0'+prefix+'\0'+run).digest('hex')
}

// Several workers can test at once. Left alone, Node uses every core but one.
export const concurrency=(cores=availableParallelism())=>Math.min(3,Math.max(1,cores-1))

async function stop(path,key){
 const socket=createConnection(path)
 socket.setTimeout(2000,()=>socket.destroy(Error(rejected)))
 try{
  await once(socket,'connect')
  socket.end(key)
  let reply=''
  for await(const chunk of socket)reply+=chunk
  if(reply!=='accepted')throw Error(rejected)
 }catch{throw Error(rejected)}
 finally{socket.destroy()}
}

export async function workerTest(output,prefix,op,args){
 if(process.platform==='win32')throw Error('Worker tests require POSIX process groups')
 const source=realpathSync('.')
 if(dirname(source)!==realpathSync(output)||!/^source-[\w-]+$/.test(basename(source)))
  throw Error('Run from the source folder printed by this task')
 if(op==='stop-test'){
  if(args.length!==2||!args.every(value=>uuid.test(value)))throw Error(rejected)
  return stop(socketPath(source,prefix,args[0]),args[1])
 }
 if(!args.length||args.some(file=>!/^tests\/[\w.-]+\.test\.mjs$/.test(file)))
  throw Error('Specify focused tests such as tests/world-sync.test.mjs')
 const run=randomUUID(),key=randomUUID()
 const child=fork(new URL('./worker-test-group.mjs',import.meta.url),['--test-concurrency='+concurrency(),...args],{
  detached:true,stdio:['ignore','inherit','inherit','ipc'],execArgv:[]
 })
 let result,interrupted=false
 function interrupt(){
  interrupted=true
  if(child.connected)child.disconnect()
 }
 const signals=['SIGINT','SIGTERM','SIGHUP']
 for(const signal of signals)process.on(signal,interrupt)
 try{
  child.on('message',status=>{
   if(status.ready)console.error('Stop this test from the same source folder:',prefix,'stop-test',run,key)
   else result=status
  })
  const finished=once(child,'exit')
  child.send({path:socketPath(source,prefix,run),key})
  const [code,signal]=await finished
  if(result?.cancelled||(!result&&interrupted)){
   console.error('Worker test cancelled')
   process.exitCode=130
  }else if(result?.signal){
   console.error('Worker test exited with',result.signal)
   process.exitCode=128+constants.signals[result.signal]
  }else process.exitCode=result?.code??code??(128+constants.signals[signal])
 }finally{
  for(const signal of signals)process.off(signal,interrupt)
 }
}
