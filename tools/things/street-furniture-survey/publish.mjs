import fs from 'node:fs'
import {join} from 'node:path'
import {gzipSync,gunzipSync} from 'node:zlib'
import {run,readFamily} from '../placement-data/cli.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {dates,hash,json,key} from '../placement-data/records.mjs'
import {loaded,exclusive} from './cli.mjs'
import {reconcile} from './reconcile.mjs'
import {families as controls,owner} from './controls.mjs'
import {pack} from './selections.mjs'
import {details} from './match.mjs'
import {atomic,directory,read,home} from './snapshots.mjs'
import {metres} from './geography.mjs'
import {observations} from '../placement-data/adapters.mjs'
import {touched} from '../../../src/things/placement-data/spatial.ts'
import {journal,photos} from './work.mjs'
import {candidates,compareSites,attributes} from './candidates.mjs'
import {families} from '../../../src/things/street-furniture-survey/index.ts'

export const order=['light-supports','utility-poles-and-wires','traffic-signals',
  ...families.filter(f=>!['light-supports','utility-poles-and-wires','traffic-signals'].includes(f))]
function base(root,family){
  if(!controls.includes(family))return {config:{version:1,owner,family,sources:{},coverage:[],
    inputs:[],review:[],decisions:{},survey:{ledger:[]}},files:{}}
  const {snapshot,inputs,decisions}=loaded(root,family)
  check(decisions.revision===snapshot.revision,'stale control decisions')
  return reconcile(root,snapshot,inputs,decisions.rows)
}

function inventoryRule(r){
  // Do not turn an entire network or a sign mount into verified surface parts.
  if(r.blocker||r.possible.length)return false
  if(r.source==='k-road-sand-box')return r.details.STATUS==='Installed'
  if(r.source==='k-traffic-calming')return r.details.STATUS==='ACTIVE'
  if(r.source==='w-dog-units')return r.details.LIFECYCLESTATUS==='Active'
  const a=r.details
  if(r.source==='w-water-distribution-hydrants')return a.LIFECYCLESTATUS==='Active'&&/0\.5m$/i.test(a.POSITION)
  if(r.source==='k-garbage-cans')return a.STATUS==='Active'&&a.PUBLIC_ACCESS==='Y'&&
    ['Barrel','Victorian Container','Victor Stanley','Surface Molok'].includes(a.CATEGORY)&&['Garbage','Recycling'].includes(a.SUBCATEGORY)
  if(r.source==='k-bike-racks')return a.STATUS==='Active'&&a.CATEGORY==='Rack'&&/^permanent$/i.test(a.PLACEMENT)
  if(r.source==='w-ecocounters')return a.STATUS==='Installed'
  if(r.source==='w-playgrounds')return a.LIFECYCLESTATUS==='Active'
  if(['k-little-libraries','k-playground-equipment','k-active-transportation-eco-counters','k-traffic-lights'].includes(r.source))
    return /^active$/i.test(a.STATUS)
  if(r.source==='osm')return r.purposes.length===1&&r.geometry.type==='Point'&&
    ['amenity=bench','amenity=waste_basket','amenity=drinking_water','leisure=picnic_table','man_made=flagpole',
      'barrier=bollard','emergency=phone','amenity=post_box','amenity=public_bookcase'].includes(r.purposes[0])&&
    !r.details.indoor&&!r.details.level&&!r.details.disused&&!r.details.demolished&&!r.details.access
  return false
}

// A reviewed match can join an image to one existing candidate. Choosing the
// position does not implicitly choose capacity, material, or any other attribute.
export function matchesByIdentity(ids,decisions,sources){
  const matches=new Map()
  for(const [id,d] of Object.entries(decisions)){
    if(d.decision!=='same')continue
    const members=d.members
    check(d.reason?.trim()&&d.evidence?.locator?.trim()&&members?.includes(id)&&members.length>1&&
      new Set(members).size===members.length,'incomplete identity evidence '+id)
    dates(d.evidence.date)
    const group=members.map(k=>ids.get(k))
    check(group.every(r=>r?.geometry&&r.role!=='attachment'&&!r.control&&!matches.has(r.id)&&
      (r.id===id||!Object.hasOwn(decisions,r.id))),'missing, repeated or conflicting identity '+id)
    const choice=d.fields?.geometry
    const choices=group.filter(r=>r.source===choice?.source&&(!choice.feature||choice.feature===r.feature))
    check(choice?.reason?.trim()&&choices.length===1,'unresolved geometry '+id)
    const primary=choices[0]
    const direct=r=>['capture','observation'].includes(sources[r.source].meaning)
    for(const r of group){
      if(direct(r)&&json(r.geometry)!==json(primary.geometry))
        check(direct(primary)&&dates(r.date)[0]<=dates(primary.date)[1],'newer direct observation '+id)
      check(['level','side'].every(k=>r[k]==null||primary[k]==null||r[k]===primary[k]),'incompatible floor or side')
    }
    const values=details(group.map(r=>({...r,key:[r.source,r.feature],meaning:sources[r.source].meaning})),d.details)
    for(const r of group)matches.set(r.id,{id,primary:r===primary,values})
  }
  return matches
}

export function disposition(atlas,family,work,control){
  const {rows,sources}=candidates(atlas,family)
  compareSites(atlas,family,rows)
  const photo=photos(work)
  rows.push(...photo.rows)
  Object.assign(sources,photo.sources)
  const ids=new Map(rows.map(r=>[r.id,r]))
  check(ids.size===rows.length,'duplicate observation or photo id')
  for(const id in work.decisions)check(ids.has(id)&&key(id),'unknown decision '+id)
  const hosts=new Map()
  for(const r of rows){
    const previous=control.find(x=>x.source==='inventory'&&x.id===r.id||x.source==='pin'&&x.feature===r.feature)
    if(previous){
      check(previous.feature===r.feature,'upstream identity changed '+r.id)
      check(!work.decisions[r.id],'locked control needs its original decision set')
      r.id=previous.id
      r.disposition=previous.disposition
      r.control=true
      continue
    }
  }
  const matches=matchesByIdentity(ids,work.decisions,sources)
  for(const r of rows){
    if(r.control)continue
    const match=matches.get(r.id)
    if(match){
      r.id=match.id
      r.disposition=match.primary?'accepted':'linked'
      if(match.primary)r.resolved=match.values
      else r.alias=true
      continue
    }
    const d=work.decisions[r.id]
    if(d){
      check(['distinct','unresolved','attached'].includes(d.decision)&&d.reason?.trim(),'decision or reason '+r.id)
      if(d.decision!=='unresolved'){
        check(r.geometry&&!r.blocker&&d.evidence?.locator?.trim(),'missing evidence or geometry '+r.id)
        dates(d.evidence.date)
      }
      if(d.decision==='attached'){
        const [provider,name,id]=d.hostId.split('/')
        check(provider===owner&&['light-supports','utility-poles-and-wires','traffic-signals','sign-supports'].includes(name)&&
          order.indexOf(name)<order.indexOf(family)&&r.role==='attachment','invalid parent '+r.id)
        if(!hosts.has(name))hosts.set(name,readFamily(owner,name,{root:atlas.root}))
        const h=hosts.get(name)
        if(h.revision===d.hostRevision&&h.get(id)?.attributes.role==='support')r.hostId=d.hostId
        else r.reason='Host revision or identity changed'
      }
      if(d.decision==='distinct'){
        check(r.role!=='attachment'&&d.members?.includes(r.id)&&d.members.every(k=>ids.has(k)||r.possible.some(q=>q.id===k))&&
          r.possible.every(q=>d.members.includes(q.id)),'unreviewed pair or mount '+r.id)
        if(d.retired){
          dates(d.retired.date)
          check(d.retired.locator&&d.retired.reason,'positive removal evidence')
        }
      }
      r.disposition=r.hostId?'linked':d.decision==='distinct'?d.retired?'retired':'accepted':'unresolved'
      if(d.decision==='unresolved')r.reason=d.reason
    }else r.disposition=inventoryRule(r)?'accepted':'unresolved'
  }
  return {rows,sources,hosts}
}

export function ledger(rows){
  const counts={raw:rows.length,accepted:0,linked:0,unresolved:0,retired:0,excluded:0,objects:0,matches:0}
  const breakdown={city:{},role:{},confidence:{},variant:{},status:{}}
  const seen=new Set(),entries=[]
  for(const r of rows){
    const k=r.source+'/'+r.feature
    check(!seen.has(k)&&Object.hasOwn(counts,r.disposition),'missing or repeated disposition '+k)
    seen.add(k)
    counts[r.disposition]++
    counts.matches+=r.purposes?.length??0
    if(r.disposition==='accepted'&&['support','object'].includes(r.role))counts.objects++
    for(const field in breakdown){
      const values=field==='city'&&r.city==='both'?['Waterloo','Kitchener']:[field==='status'?r.disposition:r[field]??'unknown']
      for(const v of values){
        const group=breakdown[field]
        Object.defineProperty(group,v,{value:(Object.hasOwn(group,v)?group[v]:0)+1,enumerable:true,configurable:true})
      }
    }
    // Original attributes and shapes live once in the immutable input. Include their
    // digest in the row comparison to expose upstream changes even at a fixed ID.
    entries.push([r.source,r.feature,r.id,r.part,r.disposition,r.reason,r.possible,r.cells,r.purposes,
      hash(json([r.original,r.details,r.revision]))])
  }
  return {counts,breakdown,entries}
}
export function changeSet(old,next){
  const previous=new Map(old.map(x=>[x[0]+'/'+x[1],x]))
  const result={added:[],modified:[],removed:[],unresolved:[]}
  for(const row of next){
    const k=row[0]+'/'+row[1],was=previous.get(k)
    if(!was)result.added.push(k)
    else if(json(row)!==json(was))result.modified.push(k)
    if(row[4]==='unresolved')result.unresolved.push(k)
    previous.delete(k)
  }
  result.removed=[...previous.keys()]
  return result
}
function active(config,files,rows,work){
  const selected=rows.filter(r=>!r.control&&r.disposition!=='unresolved')
  for(const [source,batch] of Map.groupBy(selected,r=>r.source)){
    const src=config.sources[source]
    const input={source,map:{},count:batch.length,objects:{}}
    let data
    if(src.kind==='municipal'){
      Object.assign(input,{adapter:'arcgis',crs:'EPSG:4326',idField:'OBJECTID'})
      data=pack(batch.map(r=>({attributes:r.details,geometry:r.original})),1000)
    }else if(src.kind==='osm'){
      Object.assign(input,{adapter:'osm',select:batch.map(r=>r.feature)})
      const elements=new Map()
      for(const r of batch){
        const e=r.original
        elements.set(r.feature,e)
        if(e.type==='way')e.nodes.forEach((id,i)=>{
          if(!elements.has('node/'+id))elements.set('node/'+id,{type:'node',id,...e.geometry[i]})
        })
        check(e.type!=='relation','relation needs a reviewed part before publication')
      }
      data={elements:[...elements.values()]}
    }else{
      Object.assign(input,{adapter:src.kind,crs:batch[0].original.crs})
      data=batch.map(r=>r.original)
    }
    input.file='approved-'+hash(json(data))+'.json'
    files[input.file]=data
    config.inputs.push(input)
    for(const r of batch){
      const {id,city,feature,confidence,variant}=r
      const rule=work.decisions[id]??{}
      const first=r.original.geometry?.[0]
      const anchor=r.original.paths?.[0]?.[0]??r.original.rings?.[0]?.[0]??(first&&[first.lon,first.lat])
      input.objects[feature]={id,confidence,part:r.part,reason:r.method,anchor}
      if(r.alias)continue
      Object.assign(input.objects[feature],{city,variant,support:{kind:'ground',offset:0},
        attributes:{...attributes(r,r.hostId),...r.resolved}})
      config.decisions[id]={...rule,...(rule.decision==='distinct'&&{distinct:rule.reason}),
        ...(rule.decision==='same'&&{merged:rule.reason}),
        fields:{...rule.fields,support:{source,confidence:'inferred',reason:'Assumed local grade, no measured elevation'}}}
    }
  }
}

export function plan(atlas,family,outlines,work){
  const {config,files}=base(atlas.root,family)
  const control=config.survey.ledger
  const {rows,sources,hosts}=disposition(atlas,family,work.data,control)
  Object.assign(config.sources,sources)
  active(config,files,rows,work.data)
  // The original controls and the corresponding city rows have one disposition.
  // The fitted image and the two photos are independent of the municipal and OSM counts.
  for(const r of control.filter(r=>!['inventory','pin'].includes(r.source))){
    const input=config.inputs.find(i=>i.source===r.source)
    const props=input.objects[r.feature].attributes
    const data=read(join(directory(atlas.root,family),input.file))
    const [{fields:{geometry,anchor},original}]=observations(data,input,config.sources[r.source])
    rows.push({id:r.id,source:r.source,feature:r.feature,part:r.part,city:'Waterloo',role:'object',
      details:props.details,variant:input.defaults.variant,confidence:'interpreted',disposition:r.disposition,
      cells:touched(geometry),geometry,anchor,original,revision:config.sources[r.source].date})
  }
  const {entries,counts,breakdown}=ledger(rows)
  const content=gzipSync(json(entries),{level:9}),digest=hash(content)
  const file='ledger-'+digest+'.json.gz'
  files[file]=content
  config.survey={atlas:atlas.revision,revision:work.revision,counts,breakdown,search:atlas.search(family),file,digest,
    columns:['source','feature','id','part','disposition','reason','possible','cells','purposes','observationDigest']}
  // Group pending keys by source and cause in the placement audit. The offline ledger
  // resolves every key individually, including conflicting sources and possible hosts.
  const pending=rows.filter(r=>!r.control&&r.disposition==='unresolved')
  for(const group of Map.groupBy(pending,r=>json([r.source,r.reason])).values()){
    const {source,reason}=group[0]
    config.review.push({id:'issue-'+hash(json([source,reason])).slice(0,20),sources:[source],reason,
      ids:group.map(r=>r.id)})
  }
  config.sources.boundary=outlines[0].source
  config.coverage=outlines.map(({city,area,geometry})=>{
    const local=rows.filter(r=>r.city===city||r.city==='both')
    return {city,date:atlas.retrieved,geometry:{type:geometry.type,coordinates:metres(geometry.coordinates)},
      sources:['boundary',...new Set(local.map(r=>r.source))].sort(),
      state:local.some(r=>r.geometry||r.control||r.cells.length)?'partial':'unsurveyed',
      gaps:[area+'/streets/'+family,area+'/cells/'+family,...(!local.length?['no-open-source']:[])]}
  })
  return {config,files,hosts,rows}
}

export function publish(action,atlas,family,outlines,beforeSwitch){
  const {root}=atlas,folder=directory(root,family),file=join(folder,'family.json')
  function apply(){
    const work=journal(atlas,family)
    const {config,files,hosts}=plan(atlas,family,outlines,work)
    const old=fs.existsSync(file)?read(file).survey:null
    const summary=config.survey
    if(action==='build'){
      if(old?.file&&old.file!==summary.file){
        const prior=JSON.parse(gunzipSync(fs.readFileSync(join(folder,old.file))))
        const changes=changeSet(prior,JSON.parse(gunzipSync(files[summary.file])))
        console.error(family,JSON.stringify(Object.fromEntries(Object.entries(changes).map(([k,v])=>[k,v.length]))))
      }
      for(const [name,data] of Object.entries(files))atomic(join(folder,name),data)
      if(!fs.existsSync(work.file))atomic(work.file,work.data)
      atomic(file,config)
    }else{
      check(fs.readFileSync(file,'utf8')===json(config),'declaration or decisions differ')
      for(const [name,data] of Object.entries(files))
        check(fs.readFileSync(join(folder,name)).equals(Buffer.isBuffer(data)?data:Buffer.from(json(data))),'resolved input differs '+name)
    }
    const {revision,counts}=run(action,owner,family,{root,beforeSwitch(){
      beforeSwitch?.()
      check(journal(atlas,family).revision===work.revision&&read(join(home(root),'atlas.json')).revision===atlas.revision,'superseded survey')
      for(const [name,h] of hosts)check(readFamily(owner,name,{root}).revision===h.revision,'superseded host')
    }})
    return {family,revision,counts:summary.counts,active:counts.total}
  }
  return action==='build'?exclusive(root,family,apply):apply()
}
