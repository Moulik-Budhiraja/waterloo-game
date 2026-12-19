import fs from 'node:fs'
import {join,resolve} from 'node:path'
import {readFamily} from '../placement-data/cli.mjs'
import {json} from '../placement-data/records.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {families,selection} from '../../../src/things/street-furniture-survey/index.ts'
import {owner} from './controls.mjs'
import {exclusive} from './cli.mjs'
import {home,read,atomic,collectAll,openAtlas,directory} from './snapshots.mjs'
import {outlines,grid,roads} from './geography.mjs'
import {journal,indexWork,workAreas,workEntry,record} from './work.mjs'
import {plan,publish,order} from './publish.mjs'
import {audit} from './audit.mjs'

function matches(r,{city,segment,id}){
  return (!city||r.city===city||r.city==='both')&&(!segment||String(r.segmentId??r.attributes?.segmentId)===segment)&&
    (!id||r.id===id||r.id.endsWith('/'+id)||r.feature===id)
}
export function exportRows(root,family,consumer,includeEstimates=false,filters={}){
  check(selection(consumer).includes(family),'family is not in profile '+consumer)
  const published=readFamily(owner,family,{root,audit:true})
  const physical=[],references=[],sources={},decisions={}
  for(const r of published.rows()){
    if(!matches(r,filters)||r.status!=='active'||!includeEstimates&&r.confidence==='inferred')continue
    const target=r.attributes.role==='object'?physical:references
    target.push(r)
    for(const e of r.evidence)sources[e.source]=published.audit.sources[e.source]
    decisions[r.id]=published.audit.decisions[r.id.split('/').at(-1)]
  }
  return {family,consumer,includeEstimates,filters,revision:published.revision,physical,references,sources,decisions}
}
export function validateExport(root,family,input){
  check(typeof input.includeEstimates==='boolean'&&input.family===family,'export envelope')
  const expected=exportRows(root,family,input.consumer,input.includeEstimates,input.filters)
  check(json(expected)===json(input),'export differs from cited revision, evidence or confidence')
  return {family,revision:input.revision,verified:input.physical.length+input.references.length}
}

export function decide(atlas,family,input,test){
  const work=journal(atlas,family)
  check(work.revision===input.revision&&input.rows&&typeof input.rows==='object'&&!Array.isArray(input.rows),'stale or invalid decisions')
  const data={...work.data,decisions:{...work.data.decisions,...input.rows}}
  test(data)
  check(work.revision===journal(atlas,family).revision&&read(join(home(atlas.root),'atlas.json')).revision===atlas.revision,'superseded decision')
  atomic(work.file,data)
  return {revision:journal(atlas,family).revision}
}
export function gaps(areas,index,checked){
  return function*(){
    for(const a of areas()){
      const entry=workEntry(a,index,checked)
      if(entry.state==='unsurveyed'||entry.state==='partial')yield entry
    }
  }
}

function options(args){
  const opts={}
  while(args.length){
    const flag=args.shift()
    if(flag==='--live'||flag==='--include-estimates')opts[flag.slice(2)]=true
    else{
      check(['--cache','--city','--segment','--id','--file','--consumer'].includes(flag)&&args.length,'invalid flag '+flag)
      opts[flag.slice(2)]=args.shift()
    }
  }
  if(opts.city)check(['Waterloo','Kitchener'].includes(opts.city),'unknown city')
  return opts
}

export async function command([action,requested,...args],root=process.cwd()){
  const opts=options(args),all=requested==='all'
  if(['decide','record','validate'].includes(action))check(!all&&opts.file,'supply one family and a file')
  const output=data=>process.stdout.write(JSON.stringify(data)+'\n')
  check(all||families.includes(requested),'unknown family '+requested)
  const selected=all?order:[requested]
  const filters=Object.fromEntries(['city','segment','id'].filter(k=>opts[k]).map(k=>[k,opts[k]]))
  const stale=join(home(root),'stale.json')
  if(action==='collect'&&opts.live){
    check(all&&opts.cache,'live refresh uses collect all --live --cache PATH')
    const controller=new AbortController()
    const stop=()=>controller.abort()
    process.once('SIGINT',stop)
    try{return output(await collectAll(root,resolve(opts.cache),controller.signal))}
    catch(e){
      atomic(stale,{date:new Date().toISOString().slice(0,10),reason:e.message})
      throw e
    }finally{process.off('SIGINT',stop)}
  }
  const atlas=openAtlas(root),polygons=outlines(atlas)
  const failure=fs.existsSync(stale)?read(stale):null
  const visits=action==='record'?read(opts.file):null
  const municipal=opts.segment?/^\d+$/.test(opts.segment):visits?.entries?.every(e=>/^[WK]\//.test(e.key))
  const street=action==='gaps'||action==='record'?roads(atlas,!municipal):null
  const mask=street&&!opts.segment?grid(polygons):null
  for(const family of selected){
    try{
      if(action==='collect'){
        for(const [name,e] of Object.entries(atlas.files))if((!e.family&&family===selected[0])||family===e.family)atlas.get(name)
        output({family,revision:atlas.revision,stale:failure})
      }else if(action==='build'||action==='check'){
        output({...publish(action,atlas,family,polygons),stale:failure})
      }else if(action==='export'){
        if(!all||selection(opts.consumer).includes(family)){
          const survey=read(join(directory(root,family),'family.json')).survey
          check(survey.revision===journal(atlas,family).revision,'rebuild before export')
          output(exportRows(root,family,opts.consumer,!!opts['include-estimates'],filters))
        }
      }else if(action==='validate'){
        output(validateExport(root,family,read(opts.file)))
      }else if(action==='decide'||action==='record'){
        const input=visits??read(opts.file)
        output(exclusive(root,family,()=>{
          if(action==='record'){
            const cells=new Map(mask)
            if(input.entries?.some(e=>e.key?.includes('/cell/'))){
              const work=journal(atlas,family)
              const {rows}=plan(atlas,family,polygons,work)
              indexWork(rows,cells,work.data.visits)
            }
            return record(atlas,family,input,workAreas(family,street,cells,opts))
          }
          return decide(atlas,family,input,data=>plan(atlas,family,polygons,{data}))
        }))
      }else if(action==='review'||action==='gaps'){
        const work=journal(atlas,family)
        const {rows,config}=plan(atlas,family,polygons,work)
        const report={family,revision:work.revision,stale:failure,search:config.survey.search,
          counts:config.survey.counts,breakdown:config.survey.breakdown,sources:config.sources}
        if(action==='review'){
          const review=rows.filter(r=>matches(r,opts))
          output({...report,rows:review,decisions:work.data.decisions,
            controlDecisions:Object.fromEntries(review.filter(r=>config.decisions[r.id]).map(r=>[r.id,config.decisions[r.id]]))})
        }else{
          const cells=new Map(mask)
          const index=indexWork(rows,cells,work.data.visits)
          const areas=workAreas(family,street,cells,opts)
          const checked=Object.keys(config.sources).map(k=>[k,config.sources[k].date])
          // Stream one family at a time. Do not allocate a city × street × family array.
          fs.writeSync(1,JSON.stringify(report).slice(0,-1)+',"entries":[')
          let first=true
          for(const entry of gaps(areas,index,checked)()){
            fs.writeSync(1,(first?'':',')+JSON.stringify(entry))
            first=false
          }
          fs.writeSync(1,']}\n')
        }
      }else throw Error('unknown action '+action)
    }catch(e){throw Error(family+' source row/field '+e.message,{cause:e})}
  }
  if(all&&action==='check')output(audit(atlas,polygons))
}
