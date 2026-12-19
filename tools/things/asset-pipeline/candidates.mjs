import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,readFileSync,openSync,closeSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {limits} from '../../../src/things/asset-pipeline/index.ts'
import {unpack,sha} from './measure.mjs'

// Index by the original node number, including for the many duplicate Blender names.
function indexed(b){
  const g=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)))
  for(const [i,n] of g.nodes.entries())if(n.mesh!==undefined)n.extras={...n.extras,catalogueIndex:i}
  const json=Buffer.from(JSON.stringify(g)),length=Math.ceil(json.length/4)*4
  const result=Buffer.concat([b.subarray(0,20),json,Buffer.alloc(length-json.length,32),b.subarray(20+b.readUInt32LE(12))])
  result.writeUInt32LE(length,12)
  result.writeUInt32LE(result.length,8)
  return result
}
export async function candidates(out,inventory,signal){
  const root=resolve(out,'candidates')
  mkdirSync(root)
  const jobs=[]
  for(const f of inventory.files){
    if(f.path.includes('/court-bench'))continue
    const id=f.path.replace(/\.glb$/,'').replaceAll('/','-'),ratios={}
    for(const record of f.records)for(const detail of [record.near,record.far]){
      if(!detail.roots.length)continue
      const assign=i=>{
        const n=f.nodes[i]
        if(n.mesh!==undefined)ratios[i]=[1,2].map(l=>Math.min(1,limits[detail.budget][0][l]/detail.triangles))
        for(const child of n.children??[])assign(child)
      }
      for(const i of detail.roots)assign(i)
    }
    const bytes=readFileSync('public/'+f.path)
    if(sha(bytes)!==f.sha256)throw Error('Changed input '+f.path)
    writeFileSync(join(root,id+'.glb'),indexed(bytes))
    jobs.push({id,path:f.path,sha256:f.sha256,ratios,indices:Object.keys(ratios).map(Number)})
  }
  writeFileSync(join(root,'jobs.json'),JSON.stringify(jobs))
  const log=openSync(join(root,'generate.log'),'w')
  const child=spawn('blender',['-b','--factory-startup','--python-exit-code','1','-P','tools/things/asset-pipeline/compatibility/levels.py','--',root],{stdio:['ignore',log,log]})
  closeSync(log)
  const cancel=()=>child.kill('SIGKILL')
  signal.addEventListener('abort',cancel,{once:true})
  let status
  try{[status]=await once(child,'close')}finally{signal.removeEventListener('abort',cancel)}
  signal.throwIfAborted()
  if(status!==0)throw Error('Candidate generation exited '+status)
  const rows=JSON.parse(readFileSync(join(root,'generated.json')))
  if(rows.length!==jobs.length)throw Error('Partial candidate set')
  for(const [i,row] of rows.entries()){
    const job=jobs[i]
    if(row.id!==job.id)throw Error('Unexpected candidate '+row.id)
    if(row.error)continue
    row.levels=[]
    for(const level of [1,2]){
      try{
        const bytes=readFileSync(join(root,row.id,'l'+level+'.glb'))
        const {g}=unpack(bytes,true)
        const ids=g.nodes.filter(n=>n.mesh!==undefined).map(n=>n.extras?.catalogueIndex).sort((a,b)=>a-b)
        if(JSON.stringify(ids)!==JSON.stringify(job.indices))throw Error('Part loss')
        row.levels.push({level,bytes:bytes.length,sha256:sha(bytes),eligible:false})
      }catch(e){row.error='L'+level+' '+e.message}
    }
  }
  writeFileSync(join(root,'checked.json'),JSON.stringify(rows,null,2))
  return rows
}
