import fs from 'node:fs'
import {join,resolve,dirname,isAbsolute} from 'node:path'
import {Readable} from 'node:stream'
import {pipeline} from 'node:stream/promises'
import {fileURLToPath} from 'node:url'
import {gunzipSync} from 'node:zlib'
import {observations} from './adapters.mjs'
import {requireValue as check,shape} from './geometry.mjs'
import {validate,resolve as reconcile,key,json,hash,unique,compare} from './records.mjs'
import {pack,reader,partFile,pieces,limit} from './audit.mjs'
import {touched,bounds,intersects} from '../../../src/things/placement-data/spatial.ts'
import {pack as shrink,unpack} from '../../../src/things/placement-data/packed.ts'

// JSON.parse validates the syntax. Check decoded member names before accepting its last-key wins result.
export function parse(raw){
  const value=JSON.parse(raw,(_,v)=>{
    check(typeof v!=='number'||Number.isFinite(v),'nonfinite number')
    return v
  })
  const stack=[]
  for(const [token] of raw.matchAll(/"(?:[^"\\]|\\.)*"\s*:?|[{}]/gs)){
    if(token==='{')stack.push(new Set())
    else if(token==='}')stack.pop()
    else if(token.endsWith(':')){
      const k=JSON.parse(token.slice(0,-1))
      check(!stack.at(-1).has(k),'duplicate key '+k)
      stack.at(-1).add(k)
    }
  }
  return value
}
function safe(root,path){
  check(typeof path==='string'&&!isAbsolute(path)&&path.split('/').every(x=>x&&x!=='.'&&x!=='..'),'path escape '+path)
  for(const part of path.split('/')){
    root=join(root,part)
    check(!fs.lstatSync(root,{throwIfNoEntry:false})?.isSymbolicLink(),'symlink '+root)
  }
  return root
}
function getPaths(root,owner,family){
  check(key(owner)&&key(family),'invalid family path')
  root=fs.realpathSync(root)
  const t=safe(root,'tools/things/'+owner+'/placements/'+family)
  const p=safe(root,'public/assets/things/'+owner+'/placements/'+family)
  const stage=safe(dirname(root),'.placement-'+hash(t))
  return {root,t,p,stage,manifest:safe(p,'manifest.json'),audit:safe(t,'audit'),lock:safe(t,'.writer')}
}
function read(file,digest){
  const bytes=fs.readFileSync(file)
  if(digest)check(hash(bytes)===digest,'digest '+file)
  const value=parse((file.endsWith('.gz')?gunzipSync(bytes):bytes).toString())
  return value?.packed===1?unpack(value):value
}
function current(paths,owner,family){
  if(!fs.existsSync(paths.manifest))return
  const {revision,...m}=read(paths.manifest)
  check(m.owner===owner&&m.family===family&&m.version===1&&hash(json(m))===revision,'invalid manifest')
  for(const c of m.cells){
    check(c.file===c.x+'_'+c.z+'_'+c.digest+'.json'&&/^[a-f0-9]{64}$/.test(c.digest)&&Number.isInteger(c.x)&&Number.isInteger(c.z),'cell path')
    check(hash(fs.readFileSync(safe(paths.p,c.file)))===c.digest,'cell digest '+c.file)
  }
  const index=read(safe(paths.audit,revision+'.json'),m.auditDigest)
  const audit=reader(index,p=>read(safe(paths.audit,partFile(p)),p.digest),function*(){for(const c of m.cells)yield read(safe(paths.p,c.file),c.digest).rows})
  return {revision,...m,audit,auditFiles:[revision+'.json',...(index.parts??[]).map(partFile)]}
}
// A family may store bare evidence and name the module beside its tools that turns
// it into placements. The code always comes from this checkout, never from the data.
export async function deriver(owner,family,{root=process.cwd()}={}){
  let config
  // run() reports an unreadable family in full.
  try{config=read(safe(getPaths(root,owner,family).t,'family.json'))}catch{}
  const derive=config?.derive
  if(!derive)return
  check(/^[a-z0-9-]+\.mjs$/.test(derive),'derive module')
  return (await import('../'+owner+'/'+derive)).derive
}
function compile(paths,owner,family,previous,max,derive){
  const config=read(safe(paths.t,'family.json'))
  check(config.owner===owner&&config.family===family,'family mismatch')
  validate(config)
  const coverage=unique(config.coverage.map(c=>{
    check(['Polygon','MultiPolygon'].includes(c.geometry.type),'coverage footprint')
    return {...c,geometry:shape(c.geometry,'game',null,c.geometry.type==='Polygon'?c.geometry.coordinates[0][0]:c.geometry.coordinates[0][0][0]).geometry}
  }))
  check(!config.derive||derive,'pass the derive function of '+config.derive)
  const counts={total:0,city:{},variant:{},confidence:{},status:{},sources:{}}
  const all=[],derived=config.derive&&derive(config,file=>read(safe(paths.t,file)))
  for(const input of config.inputs){
    try{
      check(Object.hasOwn(config.sources,input.source)&&input.map&&Number.isInteger(input.count)&&input.count>=0,'input declaration')
      check(input.file.split('/')[0]!=='audit','audit input')
      const data=derived&&derived(input)||read(safe(paths.t,input.file))
      for(const observation of observations(data,input,config.sources[input.source]))all.push(observation)
      counts.sources[input.source]=(counts.sources[input.source]??0)+input.count
    }catch(e){throw Error(input.file+' row/input '+e.message)}
  }
  // A crosswalk names other registers' features for a footprint without a second
  // copy of its outline: [source, feature, disposition, [[id, part], ...]].
  if(config.links){
    config.aliases=new Map()
    for(const [source,feature,,homes] of read(safe(paths.t,config.links)))for(const [id,part] of homes??[]){
      if(!config.aliases.has(id))config.aliases.set(id,[])
      config.aliases.get(id).push({source,feature,part})
    }
  }
  const audit=reconcile(config,all,previous?.audit)
  const cells=new Map()
  for(const row of audit.records){
    for(const f of ['city','variant','confidence','status']){
      for(const v of f==='city'&&row.city==='both'?['Waterloo','Kitchener']:[row[f]])
        Object.defineProperty(counts[f],v,{value:(Object.hasOwn(counts[f],v)?counts[f][v]:0)+1,enumerable:true,configurable:true})
    }
    if(row.status!=='active')continue
    counts.total++
    for(const [x,z] of touched(row.geometry)){
      const k=x+','+z
      if(!cells.has(k))cells.set(k,{version:1,owner,family,x,z,rows:[],sources:{}})
      const c=cells.get(k)
      c.rows.push(row)
      for(const o of row.evidence)c.sources[o.source]=config.sources[o.source]
    }
  }
  // Keep digests here and write each file's text when it is staged. A city
  // family's files do not fit in memory together.
  // A packed family writes each repeated value once and is small enough to keep.
  const files=new Map(),encode=config.packed&&(v=>JSON.stringify(shrink(v,owner+'/'+family))+'\n')
  const {index,parts,full}=pack(audit,previous?.audit,max,encode),auditText=json(index)
  const m={version:1,owner,family,counts,coverage,auditDigest:hash(auditText),...encode&&{packed:true},cells:[]}
  for(const c of [...cells.values()].sort((a,b)=>a.x-b.x||a.z-b.z)){
    const {x,z}=c,bytes=encode&&encode(c),text=()=>bytes||json(c),digest=hash(text()),file=x+'_'+z+'_'+digest+'.json'
    files.set(file,{digest,text})
    m.cells.push({x,z,file,digest})
  }
  const revision=hash(json(m)),manifest=json({...m,revision})
  for(const p of parts)files.set(partFile(p),{audit:true,digest:p.digest,text:p.text})
  files.set(revision+'.json',{audit:true,digest:m.auditDigest,text:()=>auditText})
  files.set('manifest.json',{digest:hash(manifest),text:()=>manifest})
  return {files,revision,full,counts}
}
const mkdir=p=>fs.mkdirSync(p,{recursive:true})
const remove=p=>fs.rmSync(p,{force:true,recursive:true})
function publish(paths,result,previous,beforeSwitch){
  const {stage,p,audit,manifest}=paths
  fs.mkdirSync(stage)
  const added=[]
  let switched=false
  try{
    mkdir(p);mkdir(audit)
    const moves=[]
    for(const [file,f] of result.files){
      const dest=safe(f.audit?audit:p,file)
      if(file!=='manifest.json'&&fs.existsSync(dest)){
        check(hash(fs.readFileSync(dest))===f.digest,'existing digest '+dest)
        continue
      }
      const temp=join(stage,file)
      fs.writeFileSync(temp,f.text())
      check(hash(fs.readFileSync(temp))===f.digest,'stage verify '+file)
      if(file!=='manifest.json')moves.push([temp,dest])
    }
    // Persist both file sets before moving anything. A killed writer may leave
    // either manifest live, so recovery subtracts whichever one actually won.
    const candidates=[...result.files].map(([file,{digest}])=>({file,digest}))
    for(const {file,digest} of previous?.cells??[])candidates.push({file,digest})
    // The index is named by revision. Everything else is named by its digest.
    for(const file of previous?.auditFiles??[])candidates.push({file,digest:file===previous.revision+'.json'?previous.auditDigest:file.slice(-69,-5)})
    fs.writeFileSync(join(stage,'switch.tmp'),json(candidates))
    fs.renameSync(join(stage,'switch.tmp'),join(stage,'switch.json'))
    for(const [temp,dest] of moves){fs.renameSync(temp,dest);added.push(dest)}
    beforeSwitch?.()
    fs.renameSync(join(stage,'manifest.json'),manifest)
    switched=true
    for(const c of previous?.cells??[])if(!result.files.has(c.file))remove(safe(p,c.file))
    for(const file of previous?.auditFiles??[])if(!result.files.has(file))remove(safe(audit,file))
  }finally{
    if(!switched)for(const f of added)remove(f)
    remove(stage)
  }
}
function recover(paths,live){
  const {stage,audit,p}=paths
  if(!fs.existsSync(stage))return
  const journal=safe(stage,'switch.json')
  const keep=new Set(live?[...live.cells.map(c=>c.file),...live.auditFiles]:[])
  if(fs.existsSync(journal))for(const entry of read(journal)){
    // A writer from before the split journalled names alone.
    const {file,digest}=typeof entry==='string'?{file:entry,digest:entry.slice(-69,-5)}:entry
    if(file==='manifest.json'||keep.has(file))continue
    const isAudit=/^([a-f0-9]{2}_|history_)?[a-f0-9]{64}\.json$/.test(file)
    check(isAudit||/^-?\d+_-?\d+_[a-f0-9]{64}\.json$/.test(file),'invalid recovery file')
    const dest=safe(isAudit?audit:p,file)
    if(fs.existsSync(dest)&&hash(fs.readFileSync(dest))===digest)fs.unlinkSync(dest)
  }
  remove(stage)
}
export function run(action,owner,family,{root=process.cwd(),beforeSwitch,max=limit,derive}={}){
  const paths=getPaths(root,owner,family)
  let locked=false
  try{
    check(['inspect','check','build'].includes(action),'action')
    if(action==='build'){
      if(fs.existsSync(paths.lock)){
        const pid=Number(fs.readFileSync(paths.lock,'utf8'))
        check(Number.isSafeInteger(pid)&&pid>0,'writer lock')
        try{process.kill(pid,0);throw Error('writer busy')}catch(e){if(e.code!=='ESRCH')throw e}
        recover(paths,current(paths,owner,family))
        fs.unlinkSync(paths.lock)
      }
      const claim=safe(paths.t,'.claim-'+process.pid)
      fs.writeFileSync(claim,String(process.pid),{flag:'wx'})
      try{fs.linkSync(claim,paths.lock);locked=true}finally{fs.unlinkSync(claim)}
    }
    const previous=current(paths,owner,family)
    const result=compile(paths,owner,family,previous,max,derive)
    if(action==='check')check(result.revision===previous?.revision,'output differs')
    if(action==='build'&&result.revision!==previous?.revision)publish(paths,result,previous,beforeSwitch)
    return action==='inspect'?{counts:result.counts,...result.full()}:{revision:result.revision,counts:result.counts}
  }catch(e){throw Error(owner+'/'+family+' '+paths.t+'/family.json row/field '+e.message,{cause:e})}
  finally{if(locked)fs.unlinkSync(paths.lock)}
}
export function readFamily(owner,family,{root=process.cwd(),audit=false}={}){
  const paths=getPaths(root,owner,family)
  const m=current(paths,owner,family)
  check(m,'missing manifest')
  const full=audit?m.audit.whole():undefined,records=[]
  const convert=p=>typeof p[0]==='number'?p.map(x=>x/100):p.map(convert)
  for(const p of full?[full]:m.audit.each())for(const r of p.records)if(audit||r.status==='active')records.push(r)
  const rows=records.sort((a,b)=>compare(a.id,b.id)).map(r=>({...r,
    anchor:convert(r.anchor),geometry:{...r.geometry,coordinates:convert(r.geometry.coordinates)},
    source:m.audit.sources[r.positionSource]}))
  const ids=new Map(rows.map(r=>[r.id,r])),aliases=new Map(rows.flatMap(r=>r.aliases.map(a=>[json(a),r])))
  const index=new Map()
  // current() has verified every cell. Decode one when a query first needs it.
  const list=c=>{
    if(!index.has(c))index.set(c,read(safe(paths.p,c.file),c.digest).rows.map(({id,geometry})=>({id,geometry})))
    return index.get(c)
  }
  if(!m.packed)m.cells.forEach(list)
  return {revision:m.revision,coverage:m.coverage,audit:full,
    rows:()=>rows,get:id=>ids.get(id)??ids.get(owner+'/'+family+'/'+id),
    byAlias:(source,feature,part='')=>aliases.get(json({source,feature:String(feature),part})),
    query(rect){
      const r=bounds(rect),found=new Set()
      for(const c of m.cells){
        if(c.x*25600>=r[2]||c.z*25600>=r[3]||(c.x+1)*25600<=r[0]||(c.z+1)*25600<=r[1])continue
        for(const row of list(c))if(intersects(row.geometry,r))found.add(row.id)
      }
      return [...found].sort().map(id=>ids.get(id))
    }}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const [action,owner,family]=process.argv.slice(2),derive=await deriver(owner,family)
    await pipeline(Readable.from(pieces(run(action,owner,family,{derive}))),process.stdout,{end:false});console.log()
  }
  catch(error){console.error(error.message);process.exitCode=1}
}
