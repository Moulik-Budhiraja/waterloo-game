import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {closeSync,lstatSync,openSync,readdirSync,renameSync,readFileSync,existsSync,mkdirSync,mkdtempSync,rmSync,symlinkSync,writeFileSync,writeSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {tmpdir} from 'node:os'

const chunk=384*1024
const sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s)
const options={maxBuffer:512*1024**2,stdio:['pipe','pipe','pipe']}
export function repository(root=process.env.WORLD_SOURCE||process.cwd(),ref='refs/world/shared'){
 const cwd=resolve(root)
 const git=(args,input)=>execFileSync('git',args,{...options,cwd,input})
 const text=(...args)=>git(args).toString().trim()
 const dir=text('rev-parse','--absolute-git-dir')
 const has=id=>{try{return text('cat-file','-t',id)==='commit'}catch{return false}}
 function unpack(pack,base,head){
  if(!sha(base)||!sha(head))throw Error('Invalid commit')
  git(['index-pack','--stdin','--strict'],pack)
  if(text('show','-s','--format=%P',head)!==base)throw Error('Unexpected Git parent')
 }
 async function pull(call,attempt=0){
  const w=await call('revision')
  if(!sha(w.mirror)||!sha(w.head))throw Error('Invalid shared revision')
  if(!has(w.mirror))git(['fetch','--no-tags','origin','main'])
  if(!has(w.mirror))throw Error('GitHub checkpoint unavailable. Check repository access.')
  let parent=w.mirror
  for(const {head,base,count} of w.tail){
   if(!sha(head)||parent!==base)throw Error('Incomplete shared history')
   if(!has(head)){
    const parts=[]
    try{
     for(let part=0;part<count;part++)parts.push(Buffer.from((await call('download',{head,part})).data,'base64'))
    }catch(e){
     if(e.message==='Checkpoint changed'&&attempt<3)return pull(call,attempt+1)
     throw e
    }
    unpack(Buffer.concat(parts),base,head)
   }
   if(text('show','-s','--format=%P',head)!==base)throw Error('Unexpected Git parent')
   parent=head
  }
  if(parent!==w.head)throw Error('Incomplete shared history')
  if(attempt>4)throw Error('Shared revision is behind the local sync ref')
  // A slower parallel fetch must never wind the local ref backwards.
  for(let i=0;i<4;i++){
   let old
   try{old=text('rev-parse','--verify',ref)}catch{old='0'.repeat(40)}
   if(old===parent)break
   if(!/^0+$/.test(old)&&text('merge-base',old,parent)===parent)return pull(call,attempt+1)
   try{git(['update-ref',ref,parent,old]);break}catch(e){if(i===3)throw e}
  }
  return w
 }
 function materialize(head,source){
  if(!sha(head))throw Error('Invalid source')
  mkdirSync(source,{recursive:true})
  // A fresh checkout already exceeds the child process output buffer.
  // Finish writing the archive before extracting any files from it.
  function extract(folder){
   const temp=mkdtempSync(resolve(tmpdir(),'world-archive-'))
   try{
    const archive=join(temp,'source.tar')
    git(['archive','--format=tar','--output='+archive,head])
    execFileSync('tar',['-xf',archive,'-C',folder],options)
   }finally{rmSync(temp,{recursive:true,force:true})}
  }
  const cache=process.env.WORLD_CACHE
  if(cache&&process.platform==='darwin')cachedArchive(resolve(cache),head,source,extract)
  else extract(source)
  const modules=join(cwd,'node_modules')
  if(existsSync(modules))symlinkSync(modules,join(source,'node_modules'),'junction')
 }
 function cachedArchive(cache,head,source,extract){
  // macOS lockf on an inherited descriptor holds the lock until close or
  // process exit. Readers keep it through cp so rotation cannot mix trees.
  const work=cache+'.refresh',previous=join(work,'previous')
  const lock=join(work,'lock'),journal=join(work,'rotation'),stage=join(work,'stage')
  const files=join(cache,'files')
  const stat=path=>lstatSync(path,{bigint:true,throwIfNoEntry:false})
  const identity=info=>info.dev+':'+info.ino+':'+info.birthtimeNs
  function seed(path){
   const info=stat(path)
   if(!info)return null
   if(!info.isDirectory()||!stat(join(path,'files'))?.isDirectory()||
      !stat(join(path,'base'))?.isFile()||readdirSync(path).length!==2)return false
   const base=readFileSync(join(path,'base'),'utf8')
   return sha(base)?{id:identity(info),base}:false
  }
  // Bind the lock to this directory. Never create it in a pre-existing
  // sibling, including a symlink or an unmarked legacy workspace.
  const marker=()=>JSON.stringify(['world-archive-v1',cache,identity(stat(work))])
  if(!stat(work)){
   if(seed(cache)===false)return extract(source)
   mkdirSync(dirname(work),{recursive:true})
   try{mkdirSync(work,{mode:0o700})}catch(error){
    if(error.code!=='EEXIST')throw error
    return extract(source)
   }
   writeFileSync(lock,marker(),{flag:'wx'})
  }
  if(!stat(work).isDirectory()||!stat(lock)?.isFile())return extract(source)
  const fd=openSync(lock,'r+')
  try{
   if(readFileSync(fd,'utf8')!==marker())return extract(source)
   execFileSync('/usr/bin/lockf',['3'],{stdio:['ignore','ignore','pipe',fd]})
   // Record directory identities before extraction. Only the three states
   // reachable by our two renames may be recovered after a killed writer.
   function recover(){
    const current=seed(cache),old=seed(previous),pending=stat(stage)
    if(current===false||old===false||readdirSync(work).some(name=>
     !['lock','rotation','previous','stage'].includes(name)))return false
    if(!stat(journal))return !pending&&!old
    if(!stat(journal).isFile())return false
    let record
    try{record=JSON.parse(readFileSync(journal,'utf8'))}catch{return false}
    if(!record||record.owner!==marker()||!sha(record.head))return false
    if(pending){
     if(!pending.isDirectory()||identity(pending)!==record.next||
        (current&&old)||(current||old)?.id!==record.before)return false
     if(old)renameSync(previous,cache)
     rmSync(stage,{recursive:true})
    }else{
     if(!current||current.id!==record.next||current.base!==record.head||
        (old&&old.id!==record.before))return false
     if(old)rmSync(previous,{recursive:true})
    }
    rmSync(journal)
    return true
   }
   if(!recover())return extract(source)
   const original=seed(cache),base=original?.base
   const clone=target=>execFileSync('cp',['-cRp',files+'/.',target],options)
   if(base!==head){
    const next=join(stage,'files')
    mkdirSync(stage)
    const record={owner:marker(),before:original?.id,next:identity(stat(stage)),head}
    try{
     const handle=openSync(journal,'wx')
     try{
      const bytes=Buffer.from(JSON.stringify(record))
      if(writeSync(handle,bytes)!==bytes.length)throw Error('Incomplete rotation record')
     }
     catch(error){rmSync(journal);throw error}
     finally{closeSync(handle)}
    }catch(error){
     rmSync(stage,{recursive:true})
     throw error
    }
    try{
     mkdirSync(next)
     // A Git patch cannot reproduce export-ignore or export-subst.
     const attributes=id=>git(['ls-tree','-rz','--name-only',id]).toString().split('\0')
      .some(name=>name==='.gitattributes'||name.endsWith('/.gitattributes'))
     if(sha(base)&&has(base)&&!attributes(base)&&!attributes(head)){
      clone(next)
      applyPatch(next,base,head)
     }else extract(next)
     writeFileSync(join(stage,'base'),head)
     if(original)renameSync(cache,previous)
     renameSync(stage,cache)
    }finally{
     // Use the same ownership checks for rollback and normal cleanup.
     if(!recover())throw Error('Archive rotation changed during publication')
    }
   }
   clone(source)
  }finally{closeSync(fd)}
 }
 function stage(job){
  // A private index reads only this task's files. The user's index and
  // working tree, including any uncommitted edits, are never staged.
  // It stays beside the source so the next call hashes only changed files.
  const kept=job.source+'.index',tmp=mkdtempSync(kept+'-'),index=join(tmp,'index')
  const env={...process.env,GIT_DIR:dir,GIT_WORK_TREE:job.source,GIT_INDEX_FILE:index}
  // The task has a complete source tree. Neither the checkout's sparse paths
  // nor its file monitor describe this folder.
  const config=['-c','core.fsmonitor=false','-c','core.sparseCheckout=false','-c','index.skipHash=false']
  const run=(...args)=>execFileSync('git',[...config,...args],{...options,env,cwd:job.source}).toString().trim()
  try{
   // Git locks single commands, not this sequence. Renaming the kept index
   // claims it, so a parallel heartbeat finds none and starts afresh. It also
   // preserves the timestamp Git needs to notice edits from the same second.
   try{
    renameSync(kept,index)
    // Git no longer verifies this checksum when it reads an index.
    const bytes=readFileSync(index),end=bytes.length-20
    if(!createHash('sha1').update(bytes.subarray(0,end)).digest().equals(bytes.subarray(end)))throw Error('Damaged index')
    // Without -i Git refuses files edited again since the last call.
    run('read-tree','-i','-m',job.base)
   }catch{
    // Windows can briefly keep a discarded index open after Git exits.
    rmSync(tmp,{recursive:true,maxRetries:5})
    mkdirSync(tmp,{mode:0o700})
    run('read-tree',job.base)
   }
   // Concurrent Windows writers can race to publish the same loose object.
   // Only retry these idempotent writes, never an update to a shared ref.
   function publish(write){
    try{return write()}
    catch(error){
     if(process.platform!=='win32'||!/unable to write file [^\r\n]*[/\\]objects[/\\][a-f0-9]{2}[/\\][a-f0-9]+: Permission denied/.test(error.stderr))throw error
     return write()
    }
   }
   publish(()=>run('add','-A','--','.'))
   if(run('diff','--cached','--name-only',job.base,'--','node_modules','dist',':(glob)**/.env*',':(glob)**/*.pem',':(glob)**/*.key'))
    throw Error('Move credentials and generated directories outside the source folder')
   const tree=publish(()=>run('write-tree'))
   // Losing the kept index only costs time.
   try{renameSync(index,kept)}catch{}
   return tree===text('rev-parse',job.base+'^{tree}')?job.base:publish(()=>text('commit-tree',tree,'-p',job.base,'-m',job.title))
  }finally{rmSync(tmp,{recursive:true,force:true,maxRetries:5})}
 }
 const diff=(a,b,...args)=>git(['diff','--binary','--no-ext-diff','--no-renames',...args,a,b])
 function applyPatch(source,a,b){
  // With large binary patches the synchronous stdin writer and git apply
  // can both stall waiting for the other end of the pipe on macOS.
  const temp=mkdtempSync(resolve(tmpdir(),'world-diff-'))
  try{
   const patch=join(temp,'changes.patch')
   diff(a,b,'--output='+patch)
   if(lstatSync(patch).size)execFileSync('git',['apply','--whitespace=nowarn',patch],{...options,cwd:source,
    env:{...process.env,GIT_CEILING_DIRECTORIES:dirname(source)}})
  }finally{rmSync(temp,{recursive:true,force:true,maxRetries:5})}
 }
 async function refresh(call,job,save,resolveConflict=false){
  if(!job.source){
   const {head}=await pull(call)
   const output=job.output
   mkdirSync(output,{recursive:true})
   const source=mkdtempSync(join(output,'source-'))
   const ready={...job,source,base:head}
   try{
    materialize(head,source)
    save(ready)
   }catch(e){
    // Only this attempt's private, unpublished directory can be discarded.
    rmSync(source,{recursive:true,force:true})
    throw e
   }
   Object.assign(job,ready)
   return
  }
  if(!existsSync(join(job.source,'package.json')))throw Error('Task source is missing. Restore the folder before submitting.')
  if(job.conflict){
   if(!resolveConflict)throw Error('Resolve the merge in '+job.source+' and run resolve. Incoming changes are in '+job.output+'/incoming.patch')
   const candidate=stage(job)
   if(/^\+(?:<{7}|={7}|>{7})(?: |$)/m.test(diff(job.base,candidate).toString()))throw Error('Conflict markers remain')
   delete job.conflict
   save(job)
  }
  const {head}=await pull(call)
  if(head===job.base)return
  const own=stage(job)
  let tree=head,conflict
  if(own!==job.base){
   try{tree=text('merge-tree','--write-tree',own,head)}
   catch(e){
    if(e.status!==1)throw e
    const [merged,...details]=e.stdout.toString().split('\n')
    if(!sha(merged))throw e
    tree=merged
    conflict=details.join('\n')
    writeFileSync(join(job.output,'incoming.patch'),diff(job.base,head))
   }
  }
  applyPatch(job.source,own,tree)
  job.base=head
  job.conflict=conflict
  save(job)
  if(conflict)throw Error('Merge conflict. Inspect incoming.patch and resolve files in '+job.source+' before running resolve.\n'+conflict)
 }
 async function submit(call,job,save,report){
  const {id,token}=job
  for(let i=0;i<5;i++){
   await refresh(call,job,save)
   const base=job.base,candidate=stage(job)
   const head=candidate===base?undefined:candidate
   try{
    if(head){
     const pack=git(['pack-objects','--stdout','--revs'],head+'\n^'+base+'\n')
     const count=Math.ceil(pack.length/chunk)
     if(count>256)throw Error('Split this change into packs under 96 MiB')
     for(let part=0;part<count;part++){
      const data=pack.subarray(part*chunk,(part+1)*chunk).toString('base64')
      await call('upload',{id,token,base,head,part,count,data})
     }
    }
    return await call('submit',{...report,id,token,base,head})
   }catch(e){if(e.message!=='World changed'||i===4)throw e}
  }
 }
 return {pull,materialize,refresh,submit,stage,git,text,unpack}
}
