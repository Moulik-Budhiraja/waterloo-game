import {coverage} from './coverage.mjs'
import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdirSync,readFileSync,renameSync,rmSync,writeFileSync,realpathSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {randomUUID} from 'node:crypto'
import {build,inputs} from '../asset-pipeline/asset.mjs'
import {sha} from '../asset-pipeline/measure.mjs'
import {item,prepare} from './prepare.mjs'
import {inspect} from './verify.mjs'
import {entries} from './entries.mjs'
import {compileSet} from './compile.mjs'

const read=p=>JSON.parse(readFileSync(p))
const dest=resolve('public/assets/things',item)
export async function checkedRows(model,rows,folder){
  const asset=read(join(folder,'set/manifest.json'))
  const recipe=resolve(import.meta.dirname,model)
  inputs(asset,recipe)
  assert.equal(read(join(folder,'complete.json')).recipe,sha(readFileSync(join(recipe,'recipe.json'))))
  const results=[]
  for(const face of rows){
    const levels=[]
    for(let i=0;i<3;i++){
      const first=await inspect(join(folder,'first'),asset,face,i)
      const second=await inspect(join(folder,'second'),asset,face,i)
      assert.deepEqual(first,second)
      assert.deepEqual(first,await inspect(join(folder,'set'),asset,face,i))
      levels.push(second)
    }
    const {entry,layout,layoutDigest,fontDigest,sourceDigest,fit}=face
    const summary=layout&&JSON.parse(JSON.stringify(layout,(k,v)=>k==='rings'||k==='layers'?undefined:v))
    results.push({entry,model,layout:summary,layoutDigest,fontDigest,sourceDigest,fit,levels,
      manifestDigest:sha(readFileSync(join(folder,'set/manifest.json')))})
  }
  return results
}
export function external(dir){
  assert.ok(dir,'expected --out DIR')
  mkdirSync(dir,{recursive:true})
  const path=realpathSync(dir)
  assert.ok(!(path+sep).startsWith(realpathSync('.')+sep),'use output outside source')
  return path
}
// Use the pipeline's two clean builds, reimport and cost checks. Commit all
// compatible mount sets and their channel index together, after the last check.
async function run(out,publish){
  const token=randomUUID(),stage=join(out,'catalogue-'+token),old=join(out,'previous-'+token),lock=dest+'.lock'
  const ac=new AbortController()
  for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>ac.abort())
  writeFileSync(lock,token,{flag:'wx'})
  try{
    const {models,faces}=prepare()
    mkdirSync(stage)
    const rows=[]
    for(const [model,specimens] of Object.entries(models)){
      const folder=join(out,model)
      const asset=await build(item+'/'+model,folder,{compare:!publish,signal:ac.signal})
      rows.push(...await checkedRows(model,specimens,folder))
      console.log(model,Object.values(asset.files).map(f=>f.triangles))
      cpSync(join(folder,'set'),join(stage,model),{recursive:true})
    }
    assert.deepEqual(compileSet(entries),faces)
    for(const model of Object.keys(models))inputs(read(join(stage,model,'manifest.json')),join(import.meta.dirname,model))
    const clamp=rows.pop()
    const catalogue={version:1,regionAttribute:'TEXCOORD_1',clamp,faces:rows.sort((a,b)=>a.entry.id.localeCompare(b.entry.id))}
    coverage(out,catalogue.faces)
    writeFileSync(join(stage,'catalogue.json'),JSON.stringify(catalogue,null,2)+'\n')
    if(!publish)assert.deepEqual(read(join(stage,'catalogue.json')),read(join(dest,'catalogue.json')))
    else {
      ac.signal.throwIfAborted()
      assert.equal(readFileSync(lock,'utf8'),token)
      if(existsSync(dest))renameSync(dest,old)
      try{renameSync(stage,dest)}catch(e){if(existsSync(old))renameSync(old,dest);throw e}
      rmSync(old,{recursive:true,force:true})
    }
  }finally{
    rmSync(stage,{recursive:true,force:true})
    if(existsSync(lock)&&readFileSync(lock,'utf8')===token)rmSync(lock)
  }
}
if(process.argv[1]===import.meta.filename){
  const index=process.argv.indexOf('--out')
  assert.ok(index>0)
  await run(external(process.argv[index+1]),process.argv.includes('--publish'))
}
