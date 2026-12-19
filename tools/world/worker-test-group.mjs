import {spawn} from 'node:child_process'
import {createServer} from 'node:net'

// fork(detached:true) makes this supervisor the session and group leader.
// Only the leader ever signals the group, while its own identity is live.
if(!process.send||!process.connected)throw Error('Expected worker test launcher')
let server,finished=false
function finish(status){
 if(finished)return false
 finished=true
 server?.close()
 if(process.connected)process.send(status,()=>{})
 // The runner may have left children behind even on success. Keep the leader
 // alive through escalation so the group number can never be recycled.
 process.kill(-process.pid,'SIGTERM')
 setTimeout(()=>process.kill(-process.pid,'SIGKILL'),500)
 return true
}
const cancel=()=>finish({cancelled:true})
for(const event of ['disconnect','SIGTERM','SIGINT','SIGHUP'])process.on(event,cancel)

process.once('message',({path,key})=>{
 if(finished)return
 server=createServer({allowHalfOpen:true},socket=>{
  socket.on('error',()=>{}).setTimeout(2000,()=>socket.destroy())
  let request=''
  socket.on('data',chunk=>{
   request+=chunk
   if(request.length>key.length)socket.destroy()
  })
  socket.on('end',()=>socket.end(request===key&&cancel()?'accepted':'rejected'))
 })
 server.on('error',error=>{
  console.error(error.message)
  finish({code:1})
 })
 server.listen(path,()=>{
  if(finished||!process.connected)return
  const runner=spawn(process.execPath,['--test',...process.argv.slice(2)],{stdio:'inherit'})
  runner.on('error',error=>console.error(error.message))
  runner.once('close',(code,signal)=>finish({code:code<0?1:code,signal}))
  process.send({ready:true},error=>{if(error)cancel()})
 })
})
