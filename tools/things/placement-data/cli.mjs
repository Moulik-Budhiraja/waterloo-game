import fs from 'node:fs'
import {join,resolve,dirname,isAbsolute} from 'node:path'
import {fileURLToPath} from 'node:url'
import {observations} from './adapters.mjs'
import {requireValue as check,shape} from './geometry.mjs'
import {validate,records,key,json,hash,unique} from './records.mjs'
import {touched,bounds,intersects} from '../../../src/things/placement-data/spatial.ts'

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
  return parse(bytes.toString())
}
function current(paths,owner,family){
  if(!fs.existsSync(paths.manifest))return
  const {revision,...m}=read(paths.manifest)
  check(m.owner===owner&&m.family===family&&m.version===1&&hash(json(m))===revision,'invalid manifest')
  for(const c of m.cells){
    check(c.file===c.x+'_'+c.z+'_'+c.digest+'.json'&&/^[a-f0-9]{64}$/.test(c.digest)&&Number.isInteger(c.x)&&Number.isInteger(c.z),'cell path')
    check(hash(fs.readFileSync(safe(paths.p,c.file)))===c.digest,'cell digest '+c.file)
  }
  const audit=read(safe(paths.audit,revision+'.json'),m.auditDigest)
  return {revision,...m,audit}
}
function compile(paths,owner,family,previous){
  const config=read(safe(paths.t,'family.json'))
  check(config.owner===owner&&config.family===family,'family mismatch')
  validate(config)
  const coverage=unique(config.coverage.map(c=>{
    check(['Polygon','MultiPolygon'].includes(c.geometry.type),'coverage footprint')
    return {...c,geometry:shape(c.geometry,'game',null,c.geometry.type==='Polygon'?c.geometry.coordinates[0][0]:c.geometry.coordinates[0][0][0]).geometry}
  }))
  const counts={total:0,city:{},variant:{},confidence:{},status:{},sources:{}}
  const all=[]
  for(const input of config.inputs){
    try{
      check(Object.hasOwn(config.sources,input.source)&&input.map&&Number.isInteger(input.count)&&input.count>=0,'input declaration')
      check(input.file.split('/')[0]!=='audit','audit input')
      const data=read(safe(paths.t,input.file))
      for(const observation of observations(data,input,config.sources[input.source]))all.push(observation)
      counts.sources[input.source]=(counts.sources[input.source]??0)+input.count
    }catch(e){throw Error(input.file+' row/input '+e.message)}
  }
  const audit=records(config,all,previous?.audit)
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
  const files=new Map(),auditBytes=json(audit)
  const m={version:1,owner,family,counts,coverage,auditDigest:hash(auditBytes),cells:[]}
  for(const c of [...cells.values()].sort((a,b)=>a.x-b.x||a.z-b.z)){
    const {x,z}=c,bytes=json(c),digest=hash(bytes),file=x+'_'+z+'_'+digest+'.json'
    files.set(file,bytes)
    m.cells.push({x,z,file,digest})
  }
  const revision=hash(json(m))
  files.set(revision+'.json',auditBytes)
  files.set('manifest.json',json({...m,revision}))
  return {files,revision,audit,counts}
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
    for(const [file,bytes] of result.files){
      const temp=join(stage,file)
      fs.writeFileSync(temp,bytes)
      check(fs.readFileSync(temp,'utf8')===bytes,'stage verify '+file)
    }
    // Persist both file sets before moving anything. A killed writer may leave
    // either manifest live, so recovery subtracts whichever one actually won.
    const candidates=[...result.files.keys(),...(previous?.cells??[]).map(c=>c.file)]
    if(previous)candidates.push(previous.revision+'.json')
    fs.writeFileSync(join(stage,'switch.tmp'),json(candidates))
    fs.renameSync(join(stage,'switch.tmp'),join(stage,'switch.json'))
    for(const [file,bytes] of result.files){
      if(file==='manifest.json')continue
      const dest=safe(file===result.revision+'.json'?audit:p,file)
      if(fs.existsSync(dest))check(fs.readFileSync(dest,'utf8')===bytes,'existing digest '+dest)
      else {fs.renameSync(join(stage,file),dest);added.push(dest)}
    }
    beforeSwitch?.()
    fs.renameSync(join(stage,'manifest.json'),manifest)
    switched=true
    for(const c of previous?.cells??[])if(!result.files.has(c.file))remove(safe(p,c.file))
    if(previous)remove(safe(audit,previous.revision+'.json'))
  }finally{
    if(!switched)for(const f of added)remove(f)
    remove(stage)
  }
}
function recover(paths,live){
  const {stage,audit,p}=paths
  if(!fs.existsSync(stage))return
  const journal=safe(stage,'switch.json')
  const keep=new Set(live?[...live.cells.map(c=>c.file),live.revision+'.json']:[])
  if(fs.existsSync(journal))for(const file of read(journal)){
    if(file==='manifest.json'||keep.has(file))continue
    const isAudit=/^[a-f0-9]{64}\.json$/.test(file)
    check(isAudit||/^-?\d+_-?\d+_[a-f0-9]{64}\.json$/.test(file),'invalid recovery file')
    const dest=safe(isAudit?audit:p,file)
    if(fs.existsSync(dest)&&hash(fs.readFileSync(dest))===file.slice(-69,-5))fs.unlinkSync(dest)
  }
  remove(stage)
}
export function run(action,owner,family,{root=process.cwd(),beforeSwitch}={}){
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
    const result=compile(paths,owner,family,previous)
    if(action==='check')check(result.revision===previous?.revision,'output differs')
    if(action==='build'&&result.revision!==previous?.revision)publish(paths,result,previous,beforeSwitch)
    return action==='inspect'?{counts:result.counts,...result.audit}:{revision:result.revision,counts:result.counts}
  }catch(e){throw Error(owner+'/'+family+' '+paths.t+'/family.json row/field '+e.message,{cause:e})}
  finally{if(locked)fs.unlinkSync(paths.lock)}
}
export function readFamily(owner,family,{root=process.cwd(),audit=false}={}){
  const paths=getPaths(root,owner,family)
  const m=current(paths,owner,family)
  check(m,'missing manifest')
  const convert=p=>typeof p[0]==='number'?p.map(x=>x/100):p.map(convert)
  const rows=m.audit.records.filter(r=>audit||r.status==='active').map(r=>({...r,
    anchor:convert(r.anchor),geometry:{...r.geometry,coordinates:convert(r.geometry.coordinates)},
    source:m.audit.sources[r.positionSource]}))
  const ids=new Map(rows.map(r=>[r.id,r]))
  const index=new Map()
  for(const c of m.cells){
    const data=read(safe(paths.p,c.file),c.digest)
    index.set(c,data.rows)
  }
  return {revision:m.revision,coverage:m.coverage,audit:audit?m.audit:undefined,
    rows:()=>rows,get:id=>ids.get(id)??ids.get(owner+'/'+family+'/'+id),
    byAlias:(source,feature,part='')=>ids.get(m.audit.aliases[json({source,feature:String(feature),part})]),
    query(rect){
      const r=bounds(rect),found=new Set()
      for(const [c,list] of index){
        if(c.x*25600>=r[2]||c.z*25600>=r[3]||(c.x+1)*25600<=r[0]||(c.z+1)*25600<=r[1])continue
        for(const row of list)if(intersects(row.geometry,r))found.add(row.id)
      }
      return [...found].sort().map(id=>ids.get(id))
    }}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{console.log(json(run(...process.argv.slice(2,5))).trimEnd())}
  catch(error){console.error(error.message);process.exitCode=1}
}
