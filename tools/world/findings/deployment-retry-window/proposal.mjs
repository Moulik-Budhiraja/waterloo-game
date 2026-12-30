// Offline replacement for release() only. No service imports this file.
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,existsSync,mkdtempSync,rmSync,renameSync} from 'node:fs'
import {join} from 'node:path'

const delay=600_000

// One serialized release process. An interrupted write leaves the old file intact.
function replace(file,data){
 const tmp=file+'.tmp'
 try{
  rmSync(tmp,{force:true})
  writeFileSync(tmp,data,{flag:'wx'})
  renameSync(tmp,file)
 }finally{rmSync(tmp,{force:true})}
}

function checkRetry(file,head){
 let state
 try{state=JSON.parse(readFileSync(file,'utf8'))}
 catch(error){
  if(error.code!=='ENOENT')console.warn('Ignoring unreadable release failure:',error.message)
  return
 }
 const now=Date.now()
 if(state?.head!==head||!Number.isSafeInteger(state.failedAt)||state.failedAt<0||state.failedAt>now)return
 const retryAt=state.failedAt+delay
 if(now<retryAt)throw Error(`Deployment failed for ${head}. Retry deferred until ${new Date(retryAt).toISOString()}`)
}

export async function release(call,repo,home){
 const {mirror:head}=await call('revision')
 const file=join(home,'served-revision')
 const failure=join(home,'release-failure.json')
 const last=existsSync(file)?readFileSync(file,'utf8').trim():null
 if(last===head)return
 const changed=!last||repo.text('diff','--name-only',last,head,'--','src','public','tools/build.mjs','tools/things/performance-budget','tools/things/capture-harness','tools/things/movement-test-courses','tools/things/player-controller','design/specs/performance-budget.md','tools/server.mjs','tools/conditions.mjs','index.html','REFERENCES.md','package.json','package-lock.json')
 if(changed){
  checkRetry(failure,head)
  try{
   const cwd=mkdtempSync(join(home,'build-'))
   try{
    repo.materialize(head,cwd)
    const {PATH,HOME,TMPDIR,USER}=process.env
    execFileSync('npm',['run','deploy'],{cwd,env:{PATH,HOME,TMPDIR,USER},stdio:'inherit'})
   }finally{rmSync(cwd,{recursive:true,force:true})}
  }catch(error){
   try{replace(failure,JSON.stringify({head,failedAt:Date.now()}))}
   catch(writeError){console.warn('Could not record release failure:',writeError.message)}
   throw error
  }
 }
 replace(file,head+'\n')
 try{rmSync(failure,{force:true})}
 catch(error){console.warn('Could not clear release failure:',error.message)}
}
