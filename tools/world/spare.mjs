import {createHash} from 'node:crypto'
import {spawn} from 'node:child_process'
import {lstatSync,mkdirSync,mkdtempSync,readdirSync,readFileSync,renameSync,rmdirSync,rmSync,writeFileSync} from 'node:fs'
import {createServer} from 'node:net'
import {constants,setPriority,tmpdir} from 'node:os'
import {basename,dirname,join} from 'node:path'
import {fileURLToPath} from 'node:url'

// Windows has no copy-on-write clone, and writing the tree again takes minutes.
// One finished tree waits here and a claim takes it by renaming it.
const sha=s=>typeof s==='string'&&/^[a-f0-9]{40}$/.test(s)
const stat=path=>lstatSync(path,{bigint:true,throwIfNoEntry:false})
const zero='0'.repeat(40)
const busy=new Set(['EPERM','EACCES','EBUSY'])
function move(from,to){
 // Scanners briefly hold new files open, which blocks a directory rename.
 for(let i=0;;i++){
  try{return renameSync(from,to)}
  catch(error){
   if(!busy.has(error.code)||i===20)throw error
   Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,100)
  }
 }
}
// The marker names this directory, so a copied or unrelated folder is never used.
const marker=cache=>{const info=stat(cache);return JSON.stringify(['world-spare-v1',info.dev+':'+info.ino])}
function owned(cache){
 try{return stat(cache).isDirectory()&&readFileSync(join(cache,'owner'),'utf8')===marker(cache)}
 catch{return false}
}
function own(cache){
 if(!stat(cache)){
  mkdirSync(dirname(cache),{recursive:true})
  try{mkdirSync(cache)}catch(error){
   if(error.code!=='EEXIST')throw error
  }
 }
 // An empty folder is ours to mark, including after a crash at this point.
 if(stat(cache).isDirectory()&&!readdirSync(cache).length)writeFileSync(join(cache,'owner'),marker(cache),{flag:'wx'})
 return owned(cache)
}
export function spares({git,extract,cwd,cache}){
 const spare=join(cache,'spare')
 // The same commit extracts to different bytes under other Git settings.
 const settings=()=>['core.autocrlf','core.eol','core.symlinks'].map(name=>git(['config','--default','','--get',name]).toString().trim()).join(' ')
 // Export rules can change a file whose blob stayed the same.
 const attributes=id=>git(['ls-tree','-rz',id]).toString().split('\0').filter(line=>/[\t/]\.gitattributes$/.test(line))
 function update(files,base,head){
  const rules=attributes(head)
  if(rules.join('\0')!==attributes(base).join('\0')||
     rules.some(line=>/\bexport-/.test(git(['cat-file','blob',line.split(/[ \t]/)[2]]).toString())))return false
  const fields=git(['diff-tree','-r','-z','--no-renames',base,head]).toString().split('\0')
  const entries=[]
  for(let i=0;i+1<fields.length;i+=2){
   const [,mode,,id]=fields[i].split(' '),name=fields[i+1],path=join(files,name)
   if(id!==zero)entries.push(mode+' '+id+'\t'+name)
   rmSync(path,{force:true})
   if(id===zero)for(let folder=dirname(path);folder!==files;folder=dirname(folder)){
    try{rmdirSync(folder)}catch{break}
   }
  }
  if(!entries.length)return true
  // Archive only the changed files, so line endings match a full extraction.
  const temp=mkdtempSync(join(tmpdir(),'world-index-'))
  try{
   const env={GIT_INDEX_FILE:join(temp,'index')}
   git(['update-index','-z','--index-info'],[...entries,...rules.map(line=>line.replace(' blob ',' '))].join('\0')+'\0',env)
   extract(files,git(['write-tree'],undefined,env).toString().trim())
  }finally{rmSync(temp,{recursive:true,force:true})}
  return true
 }
 function take(head,source){
  if(!owned(cache)||stat(cache).dev!==stat(source).dev)return false
  const taken=join(cache,'taken-'+process.pid+'-'+basename(source))
  try{move(spare,taken)}catch{return false}
  try{
   const [base,...rest]=readFileSync(join(taken,'base'),'utf8').split('\n'),files=join(taken,'files')
   if(!sha(base)||rest.join('\n')!==settings()||(base!==head&&!update(files,base,head)))return false
   rmdirSync(source)
   try{move(files,source)}catch(error){
    mkdirSync(source,{recursive:true})
    throw error
   }
   return true
  }catch{return false}
  finally{
   // Deleting a rejected tree is slow, so leave it for the next refill.
   try{move(taken,join(cache,'dead-'+basename(taken)))}catch{}
  }
 }
 function refill(head){
  // Agent shells wait for inherited pipes to close, so share none of them.
  const child=spawn(process.execPath,[fileURLToPath(new URL('./refill.mjs',import.meta.url)),cwd,cache,head],
   {cwd,detached:true,stdio:'ignore',windowsHide:true})
  child.on('error',()=>{})
  child.unref()
 }
 async function build(head){
  if(!sha(head)||!own(cache))return false
  // Windows frees the pipe name when its process ends, even if it is killed.
  const server=createServer(),name='waterloo-spare-'+createHash('sha256').update(marker(cache)).digest('hex').slice(0,32)
  try{
   await new Promise((done,fail)=>server.once('error',fail).listen('\\\\.\\pipe\\'+name,done))
  }catch(error){
   if(error.code==='EADDRINUSE')return false
   throw error
  }
  try{
   try{setPriority(constants.priority.PRIORITY_BELOW_NORMAL)}catch{}
   for(const entry of readdirSync(cache)){
    const pid=Number(/^taken-(\d+)-/.exec(entry)?.[1])
    if(pid)try{process.kill(pid,0);continue}catch(error){if(error.code!=='ESRCH')continue}
    if(pid||/^(dead|building)-/.test(entry))rmSync(join(cache,entry),{recursive:true,force:true,maxRetries:3})
   }
   if(stat(spare))return false
   const next=mkdtempSync(join(cache,'building-'))
   mkdirSync(join(next,'files'))
   extract(join(next,'files'),head)
   writeFileSync(join(next,'base'),head+'\n'+settings())
   move(next,spare)
   return true
  }finally{await new Promise(done=>server.close(done))}
 }
 return {take,refill,build}
}
