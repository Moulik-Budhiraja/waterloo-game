// Limit how many browser checks run at once on this machine, across every
// checkout and task folder. Builds, type checks and unit tests take no slot.
import {AsyncLocalStorage} from 'node:async_hooks'
import {randomUUID} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'

const holding=new AsyncLocalStorage(),held=[]
// A check can start another check while its own browser is open. The child
// finds the name of its parent and the slot its parent holds here, read before
// this process sets its own.
const parent=process.env.BROWSER_SLOT_HELD,me=randomUUID()
const [,owner,shared]=parent?.match(/^([\w-]+):(.+)$/s)??[]

// Every process on the machine must agree on the folder and should agree on
// the size, so neither follows WORLD_HOME, which differs for each agent.
const size=Number(process.env.BROWSER_SLOTS||2)
if(!Number.isInteger(size)||size<1)throw Error('BROWSER_SLOTS must be a positive integer')
const pool=process.env.BROWSER_SLOT_DIR||join(homedir(),'.waterloo-walk','browser-slots')

// The OS drops this lock when the process ends, however it ends. Keep the
// empty database in place so every process locks the same file.
function lock(file){
  const {DatabaseSync}=process.getBuiltinModule('node:sqlite')
  const db=new DatabaseSync(file,{timeout:0})
  try{
    db.exec('BEGIN IMMEDIATE')
    writeFileSync(file+'.holder',me)
    return {file,release:()=>db.close()}
  }catch(error){
    db.close()
    if(error.errcode===5)return // SQLITE_BUSY
    throw error
  }
}
// Return a held slot, or nothing when every slot is busy.
function find(){
  try{
    // Taking the parent's slot succeeds only if the parent has let it go. If a
    // check that is not the parent has it by now, queue like any other.
    if(shared){
      const slot=lock(shared)
      if(slot)return slot
      if(readFileSync(shared+'.holder','utf8')===owner)return {}
    }
    mkdirSync(pool,{recursive:true})
    for(let i=0;i<size;i++){
      const slot=lock(join(pool,i+'.sqlite'))
      if(slot)return slot
    }
  }catch(error){
    // The pool only spreads load. A read-only home must not fail a check.
    console.error('Running without a browser slot: '+error.message)
    return {}
  }
}
async function take(){
  const first=find()
  if(first)return first
  console.error('Waiting for a browser slot, '+size+' shared on this machine')
  // Nothing has started yet, so a signal can end the wait at once, even in a
  // check that handles signals itself. The caller removes its staged build.
  const start=performance.now(),signals=['SIGINT','SIGTERM','SIGHUP']
  let cancelled
  const cancel=signal=>{cancelled=signal}
  for(const signal of signals)process.on(signal,cancel)
  try{
    for(;;){
      await sleep(200+Math.random()*300)
      if(cancelled)throw Error(cancelled+' while waiting for a browser slot')
      const slot=find()
      if(!slot)continue
      if(slot.file)console.error('Got a browser slot after '+Math.round((performance.now()-start)/1000)+' s')
      return slot
    }
  }finally{for(const signal of signals)process.off(signal,cancel)}
}
function mark(){
  if(held.length)process.env.BROWSER_SLOT_HELD=me+':'+held.at(-1).file
  else if(parent)process.env.BROWSER_SLOT_HELD=parent
  else delete process.env.BROWSER_SLOT_HELD
}

export async function withBrowserSlot(run){
  if(holding.getStore())return run()
  const slot=await take()
  if(!slot.file)return holding.run(true,run)
  held.push(slot);mark()
  try{return await holding.run(true,run)}
  finally{
    held.splice(held.indexOf(slot),1);mark()
    slot.release()
  }
}
