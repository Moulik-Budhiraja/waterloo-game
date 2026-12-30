// Run OUTSIDE the game process so browser hangs cannot block the deadline.
// From a fresh authorized source: node /absolute/path/bounded-metal.cjs ../fresh-coverage
const {spawn,execFileSync}=require('node:child_process')
const {resolve,sep}=require('node:path')
const {existsSync}=require('node:fs')
function tree(root,ps){
 const children=new Map()
 for(const line of ps.trim().split('\n')){
  const [pid,ppid]=line.trim().split(/\s+/).map(Number)
  if(!Number.isSafeInteger(pid)||pid<2||!Number.isSafeInteger(ppid))continue
  if(!children.has(ppid))children.set(ppid,[])
  children.get(ppid).push(pid)
 }
 const result=new Set([root]);for(const pid of result)for(const child of children.get(pid)||[])result.add(child)
 return [...result]
}
if(process.argv[2]==='--self-test'){
 require('node:assert/strict').deepEqual(tree(21,' 28 22\n 1 0\n 21 4\n 31 4\n 22 21\n 23 21\n 32 31'),[21,22,23,28]);console.log('Mock PID selection passed; no processes started.');return
}
if(process.platform!=='darwin'||process.argv.length!==3)throw Error('Mac only; supply a fresh outside output directory')
const out=resolve(process.argv[2]),script='tools/things/tables-and-chairs-home/check.mjs'
if(!existsSync(script)||existsSync(out)||out.startsWith(process.cwd()+sep))throw Error('Check source and fresh output paths')
const child=spawn(process.execPath,[script,'--case','coverage','--out',out],{detached:true,stdio:'inherit'})
let stopped=false
function stop(reason){
 if(stopped||!child.pid)return
 stopped=true;console.error('Capture invalid:',reason,'root PID',child.pid)
 const signal=(pid,sig)=>{try{process.kill(pid,sig)}catch(e){if(e.code!=='ESRCH')console.error(e.message)}}
 // Chrome may create a separate process group. Follow parent links as well.
 signal(child.pid,'SIGSTOP')
 try{
  const descendants=tree(child.pid,execFileSync('/bin/ps',['-axo','pid=,ppid='],{encoding:'utf8',timeout:3000,maxBuffer:4194304}))
  console.error('Stopping private process tree',descendants)
  for(const pid of descendants.slice(1).reverse())signal(pid,'SIGKILL')
 }catch(e){console.error('PID snapshot failed; inspect private descendants manually:',e.message)}
 finally{signal(-child.pid,'SIGKILL');signal(child.pid,'SIGKILL');process.exit(124)}
}
console.error('Capture PID',child.pid,'deadline 540s; interrupt wrapper to stop')
const timer=setTimeout(()=>stop('540s timeout'),540000)
for(const sig of ['SIGINT','SIGTERM','SIGHUP'])process.on(sig,()=>stop(sig))
child.once('error',error=>{clearTimeout(timer);console.error(error);process.exitCode=1})
child.once('exit',code=>{clearTimeout(timer);process.exitCode=code??1})
