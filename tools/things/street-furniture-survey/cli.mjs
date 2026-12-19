import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parse,readFamily,run} from '../placement-data/cli.mjs'
import {hash,json,key,records} from '../placement-data/records.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {collect,families,initialDecisions,lock,owner,requiredSources} from './controls.mjs'
import {surveyObservations} from './observations.mjs'
import {reconcile} from './reconcile.mjs'
import {generations} from './selections.mjs'
import {observations} from '../placement-data/adapters.mjs'

const read=file=>parse(fs.readFileSync(file,'utf8'))
const exists=fs.existsSync
function path(root,...parts){
  let p=fs.realpathSync(root)
  for(const part of parts){
    check(/^[a-z0-9.-]+$/.test(part)&&part!=='.'&&part!=='..','unsafe path '+part)
    p=join(p,part)
    check(!fs.lstatSync(p,{throwIfNoEntry:false})?.isSymbolicLink(),'symlink '+p)
  }
  return p
}
export function dir(root,family){
  check(families.includes(family),'unknown survey family '+family)
  return path(root,'tools','things',owner,'placements',family)
}
function save(file,data){
  const bytes=json(data)
  if(exists(file)&&fs.readFileSync(file,'utf8')===bytes)return
  const pending=file+'.tmp-'+process.pid
  fs.writeFileSync(pending,bytes,{flag:'wx'})
  try{fs.renameSync(pending,file)}finally{fs.rmSync(pending,{force:true})}
}

// Protect the generated placement inputs as well as the placement writer's own switch.
// A killed writer leaves the pre-switch family declaration beside its PID.
function exclusive(root,family,fn){
  const folder=dir(root,family)
  fs.mkdirSync(folder,{recursive:true})
  const journal=path(folder,'.survey-writer'),file=path(folder,'family.json')
  const manifest=path(root,'public','assets','things',owner,'placements',family,'manifest.json')
  const current=()=>exists(manifest)?readFamily(owner,family,{root,audit:true}):null
  function recover(previous){
    if((current()?.revision??null)!==previous.revision)return
    if(previous.config)save(file,previous.config)
    else fs.rmSync(file,{force:true})
  }
  if(exists(journal)){
    const previous=read(journal)
    check(Number.isSafeInteger(previous.pid)&&previous.pid>0,'invalid survey writer')
    try{process.kill(previous.pid,0);throw Error('survey writer busy')}catch(e){if(e.code!=='ESRCH')throw e}
    recover(previous)
    fs.unlinkSync(journal)
  }
  const prior=current()
  const previous={pid:process.pid,revision:prior?.revision??null,config:exists(file)?read(file):null}
  fs.writeFileSync(journal,json(previous),{flag:'wx'})
  try{return fn(prior)}
  catch(e){recover(previous);throw e}
  finally{fs.unlinkSync(journal)}
}

export function stage(root,family,inputs){
  const snapshot=lock(family,inputs)
  const names=Object.keys(inputs).sort()
  check(json(names)===json(requiredSources(family)),'missing required source for '+family)
  for(const name of names){
    try{surveyObservations(family,name,inputs[name])}
    catch(e){throw Error(family+' '+name+' row/field '+e.message,{cause:e})}
  }
  return exclusive(root,family,()=>{
    const folder=dir(root,family)
    for(const name of names)save(path(folder,snapshot.sources[name].file),inputs[name].data)
    // A refreshed lock never automatically re-approves an earlier match.
    const decisions=path(folder,'decisions.json')
    if(!exists(decisions))save(decisions,{revision:snapshot.revision,rows:initialDecisions(family)})
    save(path(folder,'lock.json'),snapshot)
    fs.rmSync(path(folder,'unavailable.json'),{force:true})
    return {family,revision:snapshot.revision}
  })
}

export function loaded(root,family){
  const folder=dir(root,family),snapshot=read(path(folder,'lock.json'))
  const {revision,...body}=snapshot
  check(body.version===1&&body.family===family&&hash(json(body))===revision,'selection lock digest')
  check(json(Object.keys(body.sources).sort())===json(requiredSources(family)),'missing required source')
  const inputs={}
  for(const [name,info] of Object.entries(body.sources)){
    check(key(name)&&info.file===name+'-'+info.digest+'.json','source path '+name)
    const file=path(folder,info.file)
    check(hash(fs.readFileSync(file))===info.digest,'source digest '+name)
    inputs[name]={...info,data:read(file)}
  }
  return {snapshot,inputs,decisions:read(path(folder,'decisions.json'))}
}

function filtered(result,{city,segment,id}){
  const rows=[...result.records,...result.pending].filter(r=>
    (!id||r.id===id||r.id===owner+'/'+result.family+'/'+id)&&
    (!city||r.city===city||r.city==='both'||r.observations?.some(o=>result.cities[o.source]===city))&&
    (!segment||String(r.attributes?.segmentId)===segment||r.observations?.some(o=>String(o.details.ROADSEGMENTID)===segment)))
  const ids=new Set(rows.map(r=>r.id.split('/').at(-1)))
  return {family:result.family,revision:result.revision,inputRevision:result.inputRevision,sources:result.sources,state:result.state,
    stale:result.stale,counts:result.counts,rows,ledger:result.ledger.filter(r=>ids.has(r.id)),
    decisions:Object.fromEntries(Object.entries(result.decisions).filter(([k])=>ids.has(k)))}
}

export function processFamily(action,family,options={}){
  const {root=process.cwd(),beforeSwitch,file}=options
  const folder=dir(root,family)
  const manifest=path(root,'public','assets','things',owner,'placements',family,'manifest.json')
  const failed=path(folder,'unavailable.json')
  function perform(prior){
    if(action==='review'&&exists(failed)&&!exists(path(folder,'lock.json')))
      return {family,state:'unavailable',reason:read(failed)}
    const {snapshot,inputs,decisions}=loaded(root,family)
    const proposed=action==='decide'?read(file):decisions
    const stale=exists(failed)?read(failed):null
    const cities=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.city]))
    if(action==='review'&&proposed.revision!==snapshot.revision){
      const pending=Object.entries(inputs).flatMap(([name,entry])=>surveyObservations(family,name,entry).rows.map(row=>({
        id:row.id,observations:[row],reason:'Input changed. Recheck decisions.',status:'unresolved'
      })))
      return filtered({family,revision:prior?.revision,inputRevision:snapshot.revision,state:'awaiting review',
        records:[],pending,cities,ledger:[],counts:{raw:pending.length},stale,
        sources:Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v.source])),decisions:{}},options)
    }
    check(proposed.revision===snapshot.revision,'stale decisions for '+family+' expected '+snapshot.revision)
    check(json(Object.keys(proposed).sort())===json(['revision','rows'])&&proposed.rows&&
      typeof proposed.rows==='object'&&!Array.isArray(proposed.rows),'decision envelope')
    const {config,files}=reconcile(root,snapshot,inputs,proposed.rows,prior?.audit)
    const declaration=path(folder,'family.json')
    const {counts,ledger}=config.survey
    if(action==='decide'||action==='review'){
      const matches=prior&&exists(declaration)&&json(read(declaration))===json(config)
      if(action==='review'&&matches){
        run('check',owner,family,{root})
        return filtered({family,revision:prior.revision,inputRevision:snapshot.revision,records:prior.rows(),
          pending:prior.audit.pending,sources:prior.audit.sources,decisions:prior.audit.decisions,
          cities,ledger,counts,stale,state:'published'},options)
      }
      const observationsForInput=i=>observations(files[i.file]??inputs[i.source].data,i,config.sources[i.source])
      const candidate=records(config,config.inputs.flatMap(observationsForInput),structuredClone(prior?.audit))
      if(action==='decide'){
        for(const pending of config.review)check(proposed.rows[pending.id]?.decision!=='attached','stale or unknown host '+pending.id)
        save(path(folder,'decisions.json'),proposed)
        return {family,inputRevision:snapshot.revision,review:config.review}
      }
      return filtered({family,inputRevision:snapshot.revision,...candidate,cities,ledger,counts,stale,
        state:'staged (coordinates in centimetres)'},options)
    }
    if(action==='build'){
      for(const [name,data] of Object.entries(files))save(path(folder,name),data)
      save(declaration,config)
    }else{
      check(json(read(declaration))===json(config),'family declaration differs. Rebuild '+family)
      for(const [name,data] of Object.entries(files))check(json(read(path(folder,name)))===json(data),'resolved input differs')
    }
    const {revision}=run(action,owner,family,{root,beforeSwitch(){
      beforeSwitch?.()
      const latest=loaded(root,family)
      check(latest.snapshot.revision===snapshot.revision&&json(latest.decisions)===json(decisions),'superseded lock or decisions')
      if(family==='sign-supports'){
        const current=reconcile(root,snapshot,inputs,decisions.rows,prior?.audit)
        check(json(current.config)===json(config),'host revision changed before publication')
      }
    }})
    return {family,revision,counts,stale}
  }
  check(['build','check','review','decide'].includes(action),'survey action')
  if(action==='build'||action==='decide')return exclusive(root,family,perform)
  return perform(exists(manifest)?readFamily(owner,family,{root,audit:true}):null)
}

const running=new Map()
export async function survey(action,family,options={}){
  const {root=process.cwd()}=options
  if(action!=='collect')return processFamily(action,family,options)
  const folder=dir(root,family)
  running.get(folder)?.stop()
  const session=generations()
  running.set(folder,session)
  try{
    return await session.start(async current=>{
      const signal=options.signal?AbortSignal.any([options.signal,current]):current
      try{return await collect(root,family,{...options,signal})}
      catch(error){
        if(!signal.aborted&&options.live)exclusive(root,family,()=>{
          save(path(folder,'unavailable.json'),{date:new Date().toISOString().slice(0,10),reason:error.message})
        })
        throw error
      }
    },inputs=>stage(root,family,inputs))
  }finally{if(running.get(folder)===session)running.delete(folder)}
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const [action,requested,...args]=process.argv.slice(2)
  let family=requested
  try{
    const options={}
    while(args.length){
      const flag=args.shift()
      if(flag==='--live'&&action==='collect')options.live=true
      else{
        check(args.length&&((action==='review'&&['--city','--segment','--id'].includes(flag))||
          (action==='decide'&&flag==='--file'&&requested!=='all')),'invalid option '+flag)
        options[flag.slice(2)]=args.shift()
      }
    }
    for(family of requested==='all'?families:[requested])console.log(json(await survey(action,family,options)).trimEnd())
  }catch(e){console.error(owner+'/'+family+' source row/field '+e.message);process.exitCode=1}
}
