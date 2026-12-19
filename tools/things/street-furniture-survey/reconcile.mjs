import {readFamily} from '../placement-data/cli.mjs'
import {compare,dates,hash,json,key,unique} from '../placement-data/records.mjs'
import {requireValue as check} from '../placement-data/geometry.mjs'
import {side,touched} from '../../../src/things/placement-data/spatial.ts'
import {details,gap,proximity} from './match.mjs'
import {surveyObservations} from './observations.mjs'
import {owner} from './controls.mjs'
import {pack} from './selections.mjs'

function hostIndex(root){
  const {audit,revision}=readFamily(owner,'light-supports',{root,audit:true})
  const hosts=audit.records.filter(r=>r.status==='active'&&r.attributes.role==='support')
    .map(({id,geometry,attributes:{level,side}})=>({id,geometry,level,side}))
  return {revision,hosts,near:proximity(hosts)}
}
function mounting(row,hosts,decision){
  const light=row.details.MOUNTING_TYPE==='LIGHT POLE'
  const possible=light?hosts.near(row):[]
  const reason=light?'No confirmed light support':'Mount type or host needs ground evidence'
  if(!decision||decision.decision==='unresolved')return {possible,reason,hostRevision:hosts.revision}
  check(light&&decision.decision==='attached'&&decision.reason?.trim()&&decision.evidence?.locator?.trim(),
    'attachment requires mounting evidence '+row.id)
  dates(decision.evidence.date)
  const host=hosts.hosts.find(h=>h.id===decision.hostId)
  if(!host||decision.hostRevision!==hosts.revision)
    return {possible,hostRevision:hosts.revision,reason:'Host or revision changed. Recheck mounting evidence.'}
  return {hostId:host.id}
}

function attributes(group,primary,decision,hostId){
  const {role,level,side}=primary
  const {details:values,detailEvidence}=details(group,decision.details)
  const accuracy=values.POSITION?.match(/\+\/-\s*([\d.]+)m/i)
  return {role,level,side,hostId,siteId:null,segmentId:values.ROADSEGMENTID??null,
    season:values.ROADSANDBOXID!=null?'winter':null,accuracyM:accuracy?Number(accuracy[1]):null,
    details:values,detailEvidence}
}

function coverage(row,city,source){
  return touched(row.geometry).map(([i,j])=>{
    const x=i*side/100,z=j*side/100
    return {city,sources:[row.source],date:source.date,state:'partial',
      gaps:['Selected controls only. Remaining ground and other objects unchecked.'],
      geometry:{type:'Polygon',coordinates:[[[x,z],[x+256,z],[x+256,z+256],[x,z+256],[x,z]]]}}
  })
}
const label=r=>r.source+'/'+r.feature+(r.part?'/'+r.part:'')
function resolve(group,decision){
  const row=group[0]
  if(decision.retired){
    dates(decision.retired.date)
    check(decision.retired.reason?.trim()&&decision.retired.locator?.trim(),'missing removal evidence '+row.id)
  }
  if(group.length===1){
    check(!decision.decision||['distinct','unresolved'].includes(decision.decision)||
      decision.decision==='attached'&&row.role==='attachment','incompatible decision '+row.id)
    return row
  }
  check(decision.decision==='same'&&decision.reason?.trim()&&
    json(unique(decision.members))===json(unique(group.map(label))),'unreviewed identity '+group[0].id)
  const rule=decision.fields?.geometry
  check(rule?.reason?.trim(),'unresolved geometry '+group[0].id)
  const selected=group.filter(r=>r.source===rule.source&&(!rule.feature||r.feature===rule.feature))
  check(selected.length===1,'ambiguous geometry decision')
  const winner=selected[0]
  if(group.some(r=>r.yaw!=null)){
    const yaw=decision.fields.yaw
    check(yaw?.confidence==='inferred'&&yaw.reason?.trim()&&group.some(r=>r.source===yaw.source&&r.yaw!=null),
      'missing inferred yaw decision '+row.id)
  }
  for(const r of group)if(json(r.geometry)!==json(winner.geometry)){
    // A later map edit is not a later view of the footing.
    if(['capture','observation'].includes(r.meaning)){
      check(['capture','observation'].includes(winner.meaning)&&dates(winner.date)[1]>=dates(r.date)[0],
        'older or indirect geometry cannot supersede direct evidence')
    }
  }
  return winner
}

export function reconcile(root,lock,inputs,decisions,prior){
  const {family}=lock
  const config={version:1,owner,family,inputs:[],sources:{},coverage:[],decisions:{},review:[]}
  const groups=new Map(),files={},ledger=[]
  for(const name of Object.keys(inputs).sort()){
    const entry=inputs[name]
    config.sources[name]=entry.source
    try{
      const {rows,input}=surveyObservations(family,name,entry)
      config.inputs.push(input)
      for(const row of rows){
        if(!groups.has(row.id))groups.set(row.id,[])
        groups.get(row.id).push(row)
      }
    }catch(e){throw Error(name+' row/field '+e.message,{cause:e})}
  }
  const hosts=family==='sign-supports'?hostIndex(root):null
  const active=new Set(),linked=new Set()
  const near=proximity([...groups.values()].flat().filter(r=>r.role!=='attachment'))
  const known=new Set(prior?.records.filter(r=>r.status==='active').map(r=>r.id.split('/').at(-1)))
  const allowed=['decision','reason','members','fields','details','hostId','hostRevision','evidence','retired','replaces']
  for(const [id,d] of Object.entries(decisions)){
    check(key(id)&&(groups.has(id)||d.retired&&prior?.records.some(r=>r.id===owner+'/'+family+'/'+id)),'unknown decision '+id)
    check(Object.keys(d).every(k=>allowed.includes(k))&&Object.keys(d.fields??{}).every(k=>['geometry','yaw'].includes(k)),
      'unknown decision field '+id)
    if(d.decision==='distinct')check(d.reason?.trim()&&d.members?.length>=2&&d.members.includes(id)&&
      d.members.every(k=>groups.has(k)),'unknown distinct pair '+id)
    if(d.retired)check(d.retired.locator?.trim(),'removal evidence '+id)
    if(!groups.has(id))config.decisions[id]=decisions[id]
  }
  for(const [id,group] of [...groups].sort(([a],[b])=>compare(a,b))){
    const decision=decisions[id]??{}
    const primary=resolve(group,decision)
    const candidates=near(primary)
    let pending,hostId=null
    if(primary.role==='attachment'){
      const result=mounting(primary,hosts,decisions[id])
      if(result.hostId)hostId=result.hostId
      else pending=result
    }else if(decision.decision==='unresolved'){
      check(decision.reason?.trim(),'review reason '+id)
      pending={possible:candidates,reason:decision.reason}
    }else if(candidates.length){
      const unclear=candidates.filter(c=>![decision,decisions[c.id]].some(d=>
        d?.decision==='distinct'&&d.reason?.trim()&&d.members?.includes(id)&&d.members.includes(c.id)))
      if(unclear.length&&!known.has(id))pending={possible:unclear,reason:'Nearby footings require a reviewed identity'}
    }
    const sources=unique(group.map(r=>r.source))
    const keys=group.map(r=>r.key)
    if(pending){
      config.review.push({id,sources,...pending,observations:group,decision:'unresolved'})
    }
    // An already catalogued attachment may lose its verified host. Clear the association,
    // keep the mounting record and history, and never manufacture a replacement support.
    if(!pending||known.has(id)&&primary.role==='attachment'){
      const attributesForRow=attributes(group,primary,decision,hostId)
      const rule={...(pending?{decision:'unresolved',reason:pending.reason}:decision),keys,fields:{...decision.fields,
        support:{source:primary.source,confidence:'inferred',reason:'Assume local grade for this survey anchor only. No measured elevation.'}}}
      if(primary.source==='inventory')rule.fields.variant={source:primary.source,confidence:'observed',
        reason:'Inventory layer and recorded category or mounting type'}
      if(decision.decision==='distinct')rule.distinct=decision.reason
      if(group.length>1)rule.merged=decision.reason
      config.decisions[id]=rule
      for(const row of group){
        const input=config.inputs.find(i=>i.source===row.source)
        const object=input.objects[row.feature]??={}
        if(row===primary)object.attributes=attributesForRow
        if(row!==primary||hostId)linked.add(label(row))
        config.coverage.push(...coverage(row,input.defaults.city,config.sources[row.source]))
      }
      if(!decision.retired&&['support','object'].includes(primary.role))active.add(id)
    }
    for(const row of group){
      const disposition=pending?'unresolved':decision.retired?'retired':linked.has(label(row))?'linked':'accepted'
      ledger.push({key:row.key,id,source:row.source,feature:row.feature,part:row.part,disposition,
        purposes:row.purposes,offsetCm:gap(primary.geometry,row.geometry)})
    }
  }
  // The raw lock retains every feature. Give the placement adapter only resolved rows,
  // with a fresh terminal flag for the active subset, and preserve the rest in review.
  for(const input of config.inputs){
    const entry=inputs[input.source]
    if(input.adapter==='arcgis'){
      const rows=entry.data.flatMap(p=>p.features).filter(r=>{
        const k=r.attributes.OBJECTID
        if(config.decisions[input.objects[k].id])return true
        delete input.objects[k]
        return false
      })
      if(rows.length!==input.count){
        const data=pack(rows,entry.selection.limit)
        input.file='resolved-'+hash(json(data))+'.json'
        input.count=rows.length
        files[input.file]=data
      }
    }else if(!config.decisions[input.defaults.id])input.count=0
  }
  config.inputs=config.inputs.filter(i=>i.count)
  config.coverage=unique(config.coverage)
  const raw=Object.values(inputs).reduce((n,i)=>n+i.selection.count,0)
  check(ledger.length===raw&&unique(ledger.map(r=>r.key)).length===raw,'missing or repeated observation')
  const counts={raw,objects:active.size,matches:ledger.reduce((n,r)=>n+r.purposes.length,0)}
  for(const k of ['accepted','linked','unresolved','retired','excluded'])counts[k]=ledger.filter(r=>r.disposition===k).length
  config.survey={revision:lock.revision,counts,ledger}
  return {config,files}
}
