// Bound the actual runtime, not the wait for the shared heavy-step slot.
const {spawn,spawnSync}=require('node:child_process')
const [seconds,program,...args]=process.argv.slice(2)
const child=spawn(program,args,{stdio:'inherit',windowsHide:true})
let over=false
function stop(){if(child.pid&&child.exitCode===null&&child.signalCode===null){over=true;console.error('hard limit: killing private child tree',child.pid);spawnSync('taskkill.exe',['/PID',String(child.pid),'/T','/F'],{stdio:'inherit',timeout:10000});child.kill()}}
const guard=setTimeout(stop,Number(seconds)*1000)
child.on('exit',code=>{clearTimeout(guard);process.exitCode=over?124:code??1})
process.once('SIGINT',stop);process.once('SIGTERM',stop)
