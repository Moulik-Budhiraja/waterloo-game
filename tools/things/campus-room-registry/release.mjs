import assert from 'node:assert/strict'
import {join,resolve,sep} from 'node:path'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
import {hash,json} from '../placement-data/records.mjs'
import {freeze} from '../../../src/things/placement-data/decode.ts'
import {validateIndex} from '../../../src/things/campus-room-registry/index.ts'
import {handle,indexDetail} from '../../../src/things/campus-room-registry/model.ts'
import {parents,reconcile} from './import.mjs'
import {frozen} from './observations.mjs'
import {coverage} from './coverage.mjs'

export function pack(data){
 const report=coverage(data)
 const files=new Map()
 function store(name,value){
  const bytes=json(value),digest=hash(bytes)
  files.set((name??digest)+'.json',bytes)
  return {digest,bytes:Buffer.byteLength(bytes)}
 }
 const index=report.buildings.map(b=>{
  const rows=data.rows.filter(r=>r.parent===b.id)
  return {id:b.id,count:rows.length,numbered:b.numbered,
   ...rows.length?store(null,{parent:b.id,rows}):{digest:null,bytes:0}}
 })
 const manifest={schema:1,parent:report.parent,day:data.day,complete:report.complete,buildings:index.length,
  total:report.total,numbered:report.numbered,index:store('index',index).digest,
  evidence:store('evidence',{sources:data.sources,records:data.evidence}).digest,report:store('coverage',report).digest}
 validateIndex(manifest,index,manifest.parent,true)
 const revision=store('manifest',manifest).digest
 return {files,manifest,revision,report}
}

export function readRooms(revision,root,options={}){
 assert(/^[a-f0-9]{64}$/.test(revision),'Invalid revision')
 const dir=join(root,revision)
 function read(file,digest){
  const raw=fs.readFileSync(join(dir,file+'.json'))
  assert.equal(hash(raw),digest,'Integrity failure '+file)
  return freeze(JSON.parse(raw))
 }
 const m=read('manifest',revision),index=read('index',m.index)
 validateIndex(m,index,options.parent??m.parent,!!options.test)
 const evidence=read('evidence',m.evidence),report=read('coverage',m.report)
 const entries=new Map(index.map(e=>[e.id,e]))
 function page(id){
  const e=entries.get(id)
  assert(e,'Unknown building '+id)
  const detail=e.digest?read(e.digest,e.digest):{parent:id,rows:[]}
  const view=indexDetail(detail,id,e.count,m.day)
  assert.equal(detail.rows.filter(r=>r.number!==null&&!r.retired).length,e.numbered)
  return {view,rows:detail.rows}
 }
 return Object.freeze({revision,manifest:m,evidence,report,
  coverage:()=>freeze({revision,manifest:m,buildings:index}),
  features(id,sheet){
   if(!entries.has(id))throw Error('Unknown building '+id)
   return Object.freeze(report.audit.circulation.filter(f=>f.parent===id&&(sheet===undefined||f.sheet===sheet)))
  },
  open(id){return handle(revision,page(id).view,()=>{},()=>true)},
  rows({history=false}={}){
   return Object.freeze(index.flatMap(e=>page(e.id).rows).filter(r=>history||!r.retired).sort((a,b)=>a.id<b.id?-1:1))
  }})
}

export function install(root,data,{test=false,beforeSwitch=()=>{}}={}){
 const {manifest,revision,files}=pack(data)
 if(!test&&!manifest.complete)throw Error('Incomplete coverage')
 fs.mkdirSync(root,{recursive:true})
 const stage=fs.mkdtempSync(join(root,'.rooms-'))
 try{
  const target=join(root,revision),dir=join(stage,revision)
  fs.mkdirSync(dir)
  for(const [name,bytes] of files)fs.writeFileSync(join(dir,name),bytes)
  const open=base=>readRooms(revision,base,{parent:manifest.parent,test})
  assert.deepEqual(open(stage).rows({history:true}),data.rows)
  const pointer=join(stage,'release.json')
  fs.writeFileSync(pointer,json({revision}))
  beforeSwitch(stage)
  if(!fs.existsSync(target))fs.renameSync(dir,target)
  const result=open(root)
  assert.deepEqual(result.rows({history:true}),data.rows)
  fs.renameSync(pointer,join(root,'release.json'))
  return result
 }finally{fs.rmSync(stage,{recursive:true,force:true})}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const root=resolve(process.argv[2])
 assert(!(root+sep).startsWith(fs.realpathSync('.')+sep),'Use an output directory outside source')
 const inputs=frozen(),data=reconcile(await parents(),inputs)
 assert.deepEqual(data.allocations,inputs.allocations,'Review appended allocations before freezing')
 const {revision,manifest,report}=install(root,data,{test:true})
 console.log(JSON.stringify({revision,manifest,observations:report.observations,unreviewed:report.unreviewed},null,2))
}
