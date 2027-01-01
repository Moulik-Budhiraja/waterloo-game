// Reuse the results of asset-only build stages between checks on this machine.
// Release builds never load this file.
import * as esbuild from 'esbuild'
import {createHash,randomUUID} from 'node:crypto'
import {constants,copyFileSync,existsSync,mkdirSync,readFileSync,readdirSync,renameSync,rmSync,statSync,utimesSync,writeFileSync} from 'node:fs'
import {homedir,tmpdir} from 'node:os'
import {dirname,join} from 'node:path'
import {Worker} from 'node:worker_threads'
import {applies,stages} from './build-stages.mjs'

const home=process.env.BUILD_CACHE_DIR||join(homedir(),'.waterloo-walk','build-cache')
const limit=Number(process.env.BUILD_CACHE_MB||1024)*1e6
if(!(limit>=0))throw Error('BUILD_CACHE_MB must be a number of megabytes, or 0 to turn the cache off')
const installed='node_modules/.package-lock.json'
export const enabled=()=>limit>0&&existsSync(installed)

const sha=data=>createHash('sha256').update(data).digest('hex')
const own=()=>['build-cache','build-stages','build-stage-worker'].map(n=>sha(readFileSync(new URL('./'+n+'.mjs',import.meta.url)))).join()
// Describe the code this process loaded, even if someone edits it later.
const loaded=own()

// Any write, replacement or restored timestamp gives a file a new change time.
function identity(path){
  const s=statSync(path,{bigint:true,throwIfNoEntry:false})
  return s?[s.dev,s.ino,s.size,s.mtimeNs,s.ctimeNs].join():'absent'
}
// Folders are included because adding or removing a file changes them.
function look(root){
  const seen=new Map([['',identity(root)]]),files=[]
  for(const entry of readdirSync(root,{recursive:true,withFileTypes:true})){
    const path=join(entry.parentPath,entry.name),file=path.slice(root.length+1).replaceAll('\\','/')
    seen.set(file,identity(path))
    if(!entry.isDirectory())files.push(file)
  }
  return {seen,files:files.sort()}
}
const same=(a,b)=>a.size===b.size&&[...a].every(([path,id])=>b.get(path)===id)

function treeDigest(root,files){
  const hash=createHash('sha256')
  for(const file of files){
    const bytes=readFileSync(join(root,file))
    hash.update(file+'\0'+bytes.length+'\0').update(bytes)
  }
  return hash.digest('hex')
}

// List each stage's modules and declared data. Follow imports instead of
// naming source folders, so a new import joins the key without anyone's help.
export async function stageInputs(){
  const present=Object.entries(stages).filter(([,stage])=>applies(stage)),inputs={}
  if(!present.length)return inputs
  const {metafile}=await esbuild.build({
    entryPoints:[...new Set(present.flatMap(([,stage])=>stage.entries))],absWorkingDir:process.cwd(),
    bundle:true,write:false,metafile:true,outdir:join(tmpdir(),'stage-graph'),packages:'external',preserveSymlinks:true,
    platform:'node',format:'esm',target:'esnext',logLevel:'silent',
    // Node runs every import that is not marked as a type.
    tsconfigRaw:{compilerOptions:{verbatimModuleSyntax:true}}
  })
  for(const [name,stage] of present){
    const modules=new Set(stage.entries)
    for(const file of modules)for(const next of metafile.inputs[file].imports)if(!next.external)modules.add(next.path)
    inputs[name]=[...new Set([...modules,...stage.data??[]])].sort()
  }
  return inputs
}

function restore(entry,out){
  let manifest
  try{manifest=JSON.parse(readFileSync(join(entry,'manifest.json'),'utf8'))}
  catch(error){if(error.code==='ENOENT')return false}
  try{
    for(const [i,[file,digest]] of manifest.files.entries()){
      const kept=join(entry,'files',String(i)),to=join(out,file)
      if(sha(readFileSync(kept))!==digest)throw Error('changed file '+file)
      mkdirSync(dirname(to),{recursive:true})
      copyFileSync(kept,to,constants.COPYFILE_FICLONE)
    }
    const now=new Date()
    utimesSync(entry,now,now)
    return true
  }catch(error){
    // The stage rewrites every file that a partial restore left behind.
    console.error('Rebuilding a damaged cache entry: '+error.message)
    discard(entry)
    return false
  }
}
function keep(temp,out,files){
  mkdirSync(join(temp,'files'),{recursive:true})
  let bytes=0
  const manifest=files.map((file,i)=>{
    const data=readFileSync(join(out,file))
    copyFileSync(join(out,file),join(temp,'files',String(i)),constants.COPYFILE_FICLONE)
    bytes+=data.length
    return [file,sha(data)]
  })
  writeFileSync(join(temp,'manifest.json'),JSON.stringify({bytes,files:manifest}))
}
// Rename first, so another process sees a whole entry or none at all.
function discard(entry){
  const gone=join(home,'.tmp-'+randomUUID())
  try{renameSync(entry,gone)}catch(error){if(error.code==='ENOENT')return;throw error}
  rmSync(gone,{recursive:true,force:true})
}
function publish(temp,entry){
  try{renameSync(temp,entry)}
  // Another build finished the same stage first.
  catch(error){if(!['ENOTEMPTY','EEXIST','EPERM'].includes(error.code))throw error}
}
function prune(){
  const entries=[]
  for(const name of readdirSync(home)){
    const path=join(home,name),stat=statSync(path,{throwIfNoEntry:false})
    if(!stat)continue
    if(name.startsWith('.tmp-')){
      // A build that was killed cannot remove its own unfinished entry.
      if(Date.now()-stat.mtimeMs>3600000)rmSync(path,{recursive:true,force:true})
      continue
    }
    let bytes=stat.size
    if(stat.isDirectory())try{bytes=JSON.parse(readFileSync(join(path,'manifest.json'),'utf8')).bytes}catch{bytes=Infinity}
    entries.push({path,bytes,used:stat.mtimeMs})
  }
  let total=0
  for(const {path,bytes} of entries.sort((a,b)=>b.used-a.used))if((total+=bytes)>limit)discard(path)
}
// Losing the cache costs time. It must never cost a check its result.
function attempt(what,run){
  try{return run()}catch(error){console.error('Build cache could not '+what+': '+error.message)}
}

// Open the cache before copying public. Every look below compares the checkout
// with this moment, so a hash always describes what was copied and read.
export async function openCache(){
  const begun=BigInt(Date.now())*1000000n,graph=stageInputs()
  graph.catch(()=>{})
  const assets=look('public'),digest=treeDigest('public',assets.files),inputs=await graph
  const code=new Map(),digests=new Map()
  for(const file of [installed,...Object.values(inputs).flat()])if(!code.has(file)){
    code.set(file,identity(file))
    digests.set(file,existsSync(file)?sha(readFileSync(file)):'absent')
  }
  const {locale,timeZone}=Intl.DateTimeFormat().resolvedOptions()
  const shared=[loaded,process.version,process.platform,process.arch,locale,timeZone,process.env.ESBUILD_BINARY_PATH??null,digests.get(installed)]
  const keys={}
  for(const name of Object.keys(stages))if(inputs[name]){
    const {memo,after}=stages[name]
    keys[name]=sha(JSON.stringify([name,shared,memo?null:digest,keys[after]??null,inputs[name].map(file=>[file,digests.get(file)])]))
  }
  // A module saved while its imports were being listed may have gained one.
  const settled=[...code.values()].every(id=>id==='absent'||BigInt(id.split(',').at(-1))<begun)
  const unchanged=()=>settled&&own()===loaded&&same(assets.seen,look('public').seen)&&[...code].every(([file,id])=>identity(file)===id)

  const pending=[]
  let worker,current
  function work(job){
    if(!worker){
      worker=new Worker(new URL('./build-stage-worker.mjs',import.meta.url),{execArgv:[]})
      worker.on('message',({error})=>error?current.reject(error):current.resolve())
      worker.on('error',error=>current.reject(error))
      worker.on('exit',code=>current.reject(Error('Build stages exited with '+code)))
    }
    current=Promise.withResolvers()
    worker.postMessage(job)
    return current.promise
  }
  attempt('open its folder',()=>mkdirSync(home,{recursive:true}))
  return {
    unchanged,
    // Resolve to true when a stage's files came from the cache.
    async run(name,{out,scratch}){
      if(!keys[name])return false
      const entry=join(home,name+'-'+keys[name]),temp=join(home,'.tmp-'+randomUUID())
      if(stages[name].memo){
        pending.push({temp,entry:entry+'.json'})
        // Without a cache folder the stage still runs and only its rows are lost.
        await work({name,rows:{from:entry+'.json',to:existsSync(home)?temp:join(scratch,'rows.json')}})
        return false
      }
      if(attempt('read '+name,()=>restore(entry,out)))return true
      const before=look(out).seen
      await work({name,out,scratch})
      const {seen,files}=look(out)
      if([...before.keys()].some(file=>!seen.has(file)))throw Error(name+' removed a staged file, which the cache cannot repeat')
      pending.push({temp,entry})
      attempt('keep '+name,()=>keep(temp,out,files.filter(file=>before.get(file)!==seen.get(file))))
      return false
    },
    // Publish only when nothing moved while the stages were reading.
    commit(){
      attempt('save its results',()=>{
        const ready=pending.filter(({temp,entry})=>existsSync(entry.endsWith('.json')?temp:join(temp,'manifest.json')))
        if(!ready.length||!unchanged())return
        for(const {temp,entry} of ready)publish(temp,entry)
        prune()
      })
    },
    close(){
      worker?.terminate()
      for(const {temp} of pending)attempt('clean up',()=>rmSync(temp,{recursive:true,force:true}))
    }
  }
}
