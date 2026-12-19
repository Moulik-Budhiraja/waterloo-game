import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,renameSync,rmSync,existsSync,realpathSync,copyFileSync,readdirSync} from 'node:fs'
import {resolve,dirname,join,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import {release,arch,platform} from 'node:os'
import {validateRecipe,readAsset,peakCost} from '../../../src/things/asset-pipeline/index.ts'
import {check,measure,sha,unpack} from './measure.mjs'

const read=p=>JSON.parse(readFileSync(p,'utf8'))
const write=(p,o)=>writeFileSync(p,JSON.stringify(o,null,2)+'\n')
const remove=p=>rmSync(p,{recursive:true,force:true})
const identity=pid=>{
  try{return execFileSync('ps',['-p',String(pid),'-o','lstart='],{encoding:'utf8'}).trim()}
  catch{return null}
}
function lock(path,token){
  const file=path+'.lock'
  mkdirSync(dirname(file),{recursive:true})
  const owner={token,pid:process.pid,start:identity(process.pid)}
  if(existsSync(file)){
    const prev=read(file)
    if(identity(prev.pid)===prev.start)throw Error('Writer active '+file)
    remove(file)
  }
  writeFileSync(file,JSON.stringify(owner),{flag:'wx'})
  return ()=>{if(read(file).token===token)remove(file)}
}
// A queued completion can outlive cancellation or arrive during a retry.
function replace(stage,dest,token){
  if(!existsSync(dest+'.lock')||read(dest+'.lock').token!==token)return false
  const old=dest+'.old-'+token
  if(existsSync(dest))renameSync(dest,old)
  try{renameSync(stage,dest)}catch(e){if(existsSync(old))renameSync(old,dest);throw e}
  remove(old)
  return true
}
export function inputs(a,base){
  for(const i of [...a.inputs].sort((x,y)=>x.path.localeCompare(y.path))){
    const path=resolve(base,i.path)
    check(realpathSync(path).startsWith(realpathSync('.')+sep),'input path',path,'inside source')
    const actual=sha(readFileSync(path))
    check(actual===i.sha256,i.path+' digest',actual,i.sha256)
  }
}
export async function build(key,out,{publish=false,compare=false,variant,signal=new AbortController().signal,onStage}={}){
  check(/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*$/.test(key),'item/model',key,'lower-case IDs')
  const base=resolve('tools/things',key),recipe=join(base,'recipe.json'),script=join(base,'build.py')
  const a=validateRecipe(read(recipe)),publicDir=resolve('public/assets/things',key)
  check(key===a.item+'/'+a.model,'recipe',key,a.item+'/'+a.model)
  inputs(a,base)
  if(variant){
    check(!publish||a.variants.length===1,'publish',variant,'complete set')
    a.variants=a.variants.filter(v=>v.id===variant)
    check(a.variants.length,'variant',variant,'declared')
  }
  a.variants.sort((x,y)=>x.id.localeCompare(y.id))
  const token=randomUUID(),unlock=lock(out,token),stage=out+'.stage-'+token
  let unpublish
  try{
    if(publish)unpublish=lock(publicDir,token)
    const blender=execFileSync('blender',['--version'],{encoding:'utf8'}).split('\n').slice(0,8)
    check(blender[0]==='Blender 5.3.1','Blender',blender[0],'5.3.1')
    const records=[],scriptHash=sha(readFileSync(script)),recipeHash=sha(readFileSync(recipe))
    for(const attempt of ['first','second']){
      signal.throwIfAborted()
      const dir=join(stage,attempt)
      mkdirSync(dir,{recursive:true})
      const proc=spawn('blender',['--background','--factory-startup','--python-exit-code','1','--python',script,'--',recipe,dir],{stdio:['ignore','ignore','inherit']})
      const stop=()=>proc.kill('SIGKILL')
      signal.addEventListener('abort',stop,{once:true})
      onStage?.(dir,()=>replace(stage,out,token))
      const [status]=await once(proc,'close')
      signal.removeEventListener('abort',stop)
      signal.throwIfAborted()
      check(status===0,'Blender exit',status,0)
      const files={}
      for(const v of a.variants)for(const [level,name] of v.outputs.entries()){
        try{files[name]=await measure(a,dir,name,level)}catch(e){throw Error(key+' '+name+' '+e.message)}
      }
      records.push({files,exporter:readFileSync(join(dir,'exporter.txt'),'utf8'),original:existsSync(join(dir,'original.glb'))?unpack(readFileSync(join(dir,'original.glb'))).canonical:undefined})
    }
    inputs(a,base)
    check(sha(readFileSync(script))===scriptHash&&sha(readFileSync(recipe))===recipeHash,'recipe or script',key,'unchanged')
    check(records[0].exporter===records[1].exporter,'exporter',records[0].exporter,records[1].exporter)
    function canonical(record){
      const copy=structuredClone(record)
      for(const f of Object.values(copy.files)){
        delete f.sha256
        delete f.bytes
      }
      return JSON.stringify(copy,(_,value)=>value&&typeof value==='object'&&!Array.isArray(value)
        ?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a.localeCompare(b))):value)
    }
    check(canonical(records[0])===canonical(records[1]),'clean builds',sha(canonical(records[1])),sha(canonical(records[0])))
    const checked=readAsset({...a,files:records[1].files})
    const manifest={...checked,peak:Object.fromEntries(a.variants.map(v=>[v.id,peakCost(checked,v.id)]))}
    const set=join(stage,'set')
    mkdirSync(set)
    for(const name of Object.keys(manifest.files))copyFileSync(join(stage,'second',name),join(set,name))
    write(join(set,'manifest.json'),manifest)
    function verify(dir){
      let m=readAsset(read(join(dir,'manifest.json')))
      if(variant)m={...m,variants:m.variants.filter(v=>v.id===variant),files:Object.fromEntries(a.variants[0].outputs.map(n=>[n,m.files[n]])),peak:{[variant]:m.peak[variant]}}
      check(canonical(m)===canonical(manifest),'manifest',dir,'matching recipe and exports')
      for(const [name,f] of Object.entries(m.files)){
        const b=readFileSync(join(dir,name))
        check(b.length===f.bytes&&sha(b)===f.sha256&&unpack(b).canonical===manifest.files[name].canonical,name,sha(b),f.sha256)
      }
    }
    verify(set)
    if(compare)verify(publicDir)
    signal.throwIfAborted()
    if(publish){
      const tmp=publicDir+'.stage-'+token
      try{
        mkdirSync(tmp)
        for(const n of readdirSync(set))copyFileSync(join(set,n),join(tmp,n))
        verify(tmp)
        check(replace(tmp,publicDir,token),'publication',token,'current')
      }finally{remove(tmp)}
    }
    write(join(stage,'complete.json'),{token,blender,platform:platform(),os:release(),architecture:arch(),script:scriptHash,recipe:recipeHash,inputs:a.inputs,records})
    check(replace(stage,out,token),'generation',token,'current')
    return manifest
  }finally{remove(stage);unpublish?.();unlock()}
}
async function main(){
  const [job,...args]=process.argv.slice(2)
  function option(k){
    if(!args.includes(k))return
    const value=args[args.indexOf(k)+1]
    if(!value||value.startsWith('--'))throw Error('Missing value for '+k)
    return value
  }
  if(!option('--out'))throw Error('Expected --out DIR')
  const out=resolve(option('--out'))
  let parent=out
  while(!existsSync(parent))parent=dirname(parent)
  const source=realpathSync('.')
  if((realpathSync(parent)+sep).startsWith(source+sep)||(source+sep).startsWith(out+sep))throw Error('Use a dedicated output directory outside source')
  if(existsSync(out)&&readdirSync(out).length&&(!existsSync(join(out,'complete.json'))||job==='court'))throw Error('Expected empty output directory')
  const controller=new AbortController()
  for(const sig of ['SIGTERM','SIGINT'])process.once(sig,()=>controller.abort())
  if(['catalogue','court','review','replay'].includes(job)){
    const token=randomUUID(),unlock=lock(out,token),stage=out+'.stage-'+token
    try{
      mkdirSync(stage)
      if(job==='catalogue'){
        const failed=await (await import('./catalogue.mjs')).audit(stage,controller.signal)
        if(args.includes('--calibration'))await (await import('./compatibility/turns.mjs')).turns(stage,join(stage,'turns'),controller.signal)
        if(failed.length){
          console.error('Unverified exports:',failed)
          process.exitCode=1
        }else write(join(stage,'complete.json'),{catalogue:true})
      }else if(job!=='court'){
        if(job==='replay'&&!option('--from'))throw Error('Expected --from RECORD')
        await (await import('./review.mjs')).review(args[0],stage,{signal:controller.signal,variant:option('--variant'),
          calibration:args.includes('--calibration'),from:job==='replay'?resolve(option('--from')):undefined})
      }else await (await import('./court.mjs')).court(stage,Number(option('--case')),controller.signal)
      controller.signal.throwIfAborted()
      check(replace(stage,out,token),'court generation',token,'current')
    }finally{remove(stage);unlock()}
  }else{
    check(['build','check'].includes(job)&&(!args.includes('--publish')||job==='build'),'command',job,'build or check')
    const m=await build(args[0],out,{compare:job==='check',publish:args.includes('--publish'),variant:option('--variant'),signal:controller.signal})
    console.log(m.files)
  }
}
if(import.meta.url===pathToFileURL(process.argv[1]??'').href)main().catch(e=>{
  console.error(e)
  process.exitCode=e.name==='AbortError'?130:e.code==='ENOENT'?2:1
})
