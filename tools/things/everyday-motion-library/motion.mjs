import fs from 'node:fs'
import {execFileSync,spawn} from 'node:child_process'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {resolve,dirname,sep} from 'node:path'
import {platform,release,arch} from 'node:os'
import {parseArgs} from 'node:util'
import assert from 'node:assert/strict'
import {manifest,checked,sha,base,read,write} from './manifest.mjs'
import {reference} from '../asset-pipeline/review.mjs'
import {matrix} from './matrix.mjs'
import {compare} from './compare.mjs'

const {positionals:[verb],values}=parseArgs({allowPositionals:true,options:Object.fromEntries(['family','out','from','clip','against','publish'].map(k=>[k,{type:k==='publish'?'boolean':'string'}]))})
const token=randomUUID()
const remove=p=>fs.rmSync(p,{recursive:true,force:true})
function identity(pid){
  try{return execFileSync('ps',['-p',String(pid),'-o','lstart='],{encoding:'utf8'}).trim()}catch{return null}
}
function lock(path){
  const file=path+'.lock'
  if(fs.existsSync(file)){
    const prev=read(file)
    assert(!identity(prev.pid)||identity(prev.pid)!==prev.start,'writer active')
    remove(file)
  }
  fs.writeFileSync(file,JSON.stringify({token,pid:process.pid,start:identity(process.pid)}),{flag:'wx'})
  return ()=>{if(read(file).token===token)remove(file)}
}
let child,aborted=false
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>{aborted=true;child?.kill()})
async function run(script,args){
  assert(!aborted)
  child=spawn('blender',['-b','-t','4','--factory-startup','--offline-mode','--python-exit-code','1','-P',resolve(script),'--',...args],{stdio:'inherit'})
  const [code]=await once(child,'exit')
  child=undefined
  assert.equal(code,0,script)
}
function publish(dir,asset){
  const dest=resolve('public/assets/things',asset.item,asset.model)
  fs.mkdirSync(dirname(dest),{recursive:true})
  const unlock=lock(dest),next=dest+'.stage-'+token,old=dest+'.old-'+token
  try{
    if(fs.existsSync(dest)){
      const current=read(dest+'/manifest.json')
      if(JSON.stringify(current)===JSON.stringify(asset)&&Object.entries(asset.files).every(([f,v])=>sha(fs.readFileSync(dest+'/'+f))===v.sha256))return
      assert(current.motion.recipe.revision<asset.motion.recipe.revision,'increase revision')
    }
    fs.cpSync(dir,next,{recursive:true})
    write(next+'/manifest.json',asset)
    assert(read(dest+'.lock').token===token&&!aborted)
    if(fs.existsSync(dest))fs.renameSync(dest,old)
    try{fs.renameSync(next,dest)}catch(e){if(fs.existsSync(old))fs.renameSync(old,dest);throw e}
    remove(old)
  }finally{remove(next);unlock()}
}
function registrations(){
  const families=new Map()
  for(const path of fs.readdirSync('tools/things',{recursive:true}).sort()){
    if(!/^[^/]+\/[^/]+\/recipe.json$/.test(path))continue
    const r=read('tools/things/'+path)
    if(!r.family||!r.bind)continue
    assert.equal(path,r.owner+'/'+r.family+'/recipe.json')
    assert(!families.has(r.family),'duplicate family')
    families.set(r.family,dirname('tools/things/'+path))
  }
  return families
}
async function main(){
  const previous=verb==='replay'?read(values.from):null
  const command=previous?.command??verb
  assert(['build','check','compare','audit','review','publish'].includes(command))
  const registry='tools/things/art-reference-set/references.json'
  const approval=command==='review'?reference(fs.existsSync(registry)?read(registry).entries:[],'person'):null
  const options=previous?.options??{family:values.family??values.clip?.split('/')[1]??'all',clip:values.clip,against:values.against}
  const out=resolve(values.out),stage=out+'.stage-'+token
  assert(!fs.existsSync(out)&&!fs.realpathSync(dirname(out)).startsWith(process.cwd()+sep)&&fs.realpathSync(dirname(out))!==process.cwd())
  const unlock=lock(out)
  try{
    fs.mkdirSync(stage,{mode:0o700})
    const blender=execFileSync('blender',['--version'],{encoding:'utf8'}).split('\n').slice(0,8)
    assert.equal(blender[0],'Blender 5.3.1')
    const sources={}
    for(const path of [base,'src/things/everyday-motion-library','src/things/character-animation','src/things/asset-pipeline']){
      for(const f of fs.readdirSync(path,{recursive:true}).sort())if(/\.(ts|mjs|py|json)$/.test(f))sources[path+'/'+f]=sha(fs.readFileSync(path+'/'+f))
    }
    for(const f of ['public/assets/student.glb','tools/things/asset-pipeline/rig.py','package-lock.json'])sources[f]=sha(fs.readFileSync(f))
    const record={command,options,blender,platform:platform(),release:release(),arch:arch(),node:process.version,sources,results:{}}
    if(previous)assert.deepEqual(previous.sources,sources)
    const families=registrations()
    assert(options.family==='all'||families.has(options.family),'unknown family')
    for(const id of [...families.keys()].sort()){
      if(options.family!=='all'&&options.family!==id)continue
      const path=families.get(id),dir=stage+'/'+id
      const build=async target=>{
        fs.mkdirSync(target)
        await run(path+'/build.py',[resolve(path,'recipe.json'),target])
        return manifest(path,target)
      }
      const asset=await build(dir)
      if(command!=='build'){
        const other=await build(dir+'-second')
        assert.deepEqual(asset,other)
        remove(dir+'-second')
      }
      const entries=await checked(asset,dir)
      const result=record.results[id]={keys:entries.length,digest:sha(JSON.stringify(asset))}
      if(id==='typing')assert.equal(entries.length,36)
      if(command!=='build'){
        const report=await matrix(entries)
        write(stage+'/'+id+'-matrix.json',report)
        result.matrix=sha(JSON.stringify(report))
        for(const [i,row] of asset.motion.index.entries()){
          row.review.digest=sha(JSON.stringify(report.table[i]))
          row.review.bodies=report.table[i].rows.map(({name,bounds,digest})=>({name,bounds,digest}))
        }
      }
      if(command==='compare'||approval){
        const clip=options.clip??entries[0].row.key
        result.frames=await compare(entries,{...options,clip},stage,run)
        if(approval){
          result.reference=approval
          result.approved=false
          fs.copyFileSync(approval.photo.path,stage+'/reference-photo')
          await run('tools/things/asset-pipeline/rig.py',[studio('student','public/assets/student.glb',{} )])
          await run('tools/things/asset-pipeline/rig.py',[studio('reference',approval.glb.path,approval.tint)])
        }
        function studio(name,file,tint){
          const path=stage+'/'+name+'.json'
          write(path,{out:stage+'/'+name,file:resolve(file),tint,radius:2})
          return path
        }
      }
      if(command==='audit'){
        const installed='public/assets/things/'+asset.item+'/'+id
        assert.deepEqual(read(installed+'/manifest.json'),JSON.parse(JSON.stringify(asset)))
        await checked(asset,installed)
        assert.deepEqual(fs.readdirSync(installed).sort(),[...Object.keys(asset.files),'manifest.json'].sort())
        result.pending=fs.readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>{
          const a=read('design/wishlist/'+f)
          return Array.isArray(a)?a.filter(x=>x.deps?.includes('everyday-motion-library')&&![...families.values()].includes('tools/things/'+x.id+'/'+id)).map(x=>x.id):[]
        }).sort()
      }
      write(stage+'/'+id+'.json',asset)
      if(!previous&&(values.publish||command==='publish')){
        assert(command!=='build','publish requires check')
        publish(dir,asset)
      }
    }
    if(previous)assert.deepEqual(JSON.parse(JSON.stringify(record)),previous)
    assert(!aborted&&read(out+'.lock').token===token)
    write(stage+'/record.json',record)
    fs.renameSync(stage,out)
    console.log(record.results)
  }finally{remove(stage);unlock()}
}
main().catch(e=>{console.error(e);process.exitCode=aborted?130:e.code==='ENOENT'?2:1})
