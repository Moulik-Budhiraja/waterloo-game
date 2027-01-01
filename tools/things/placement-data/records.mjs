import {createHash} from 'node:crypto'
import {requireValue as check} from './geometry.mjs'
export const hash=s=>createHash('sha256').update(s).digest('hex')
export const compare=(a,b)=>a<b?-1:a>b?1:0
export const json=v=>JSON.stringify(v,(_,x)=>{
  if(typeof x==='number')check(Number.isFinite(x),'nonfinite number')
  return x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x
})+'\n'
export const unique=values=>[...new Map(values.map(v=>[json(v),v])).entries()].sort(([a],[b])=>compare(a,b)).map(([,v])=>v)
export const key=s=>typeof s==='string'&&s.length<=60&&/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
const text=s=>typeof s==='string'&&s.trim().length>0
const object=o=>o&&typeof o==='object'&&!Array.isArray(o)
const day=s=>typeof s==='string'&&/^(?!0000)\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s
export function dates(s){
  if(day(s))return [s,s]
  if(Array.isArray(s)&&s.length===2&&s.every(day)&&s[0]<=s[1])return s
  if(object(s)&&text(s.season)&&/^\d{4}$/.test(s.year))return dates(s.year)
  if(typeof s==='string'&&day(s+'-01-01'))return [s+'-01-01',s+'-12-31']
  if(typeof s==='string'&&day(s+'-01')){
    const d=new Date(s+'-01');d.setUTCMonth(d.getUTCMonth()+1,0)
    return [s+'-01',d.toISOString().slice(0,10)]
  }
  throw Error('invalid source date '+s)
}
const cities=['Waterloo','Kitchener','both']
export function validate(config){
  check(config.version===1,'schema version')
  check(object(config.sources)&&Array.isArray(config.inputs)&&Array.isArray(config.coverage),'family fields')
  for(const [id,s] of Object.entries(config.sources)){
    check(key(id)&&[s.publisher,s.credit,s.locator,s.url].every(text)&&new URL(s.url).protocol==='https:',id+' source metadata')
    check(['osm','municipal','aerial','street-photo','owner','survey'].includes(s.kind)&&['capture','observation','publication','edit','snapshot'].includes(s.meaning),id+' kind or meaning')
    if(s.correction)check(Array.isArray(s.correction.offset)&&s.correction.offset.length===2&&s.correction.offset.every(Number.isFinite)&&text(s.correction.reason),'correction')
    check(day(s.retrieved),id+' retrieval date')
    dates(s.date)
  }
  for(const c of config.coverage){
    check(cities.includes(c.city)&&['surveyed','empty','partial','unsurveyed'].includes(c.state)&&Array.isArray(c.gaps)&&Array.isArray(c.sources)&&c.sources.every(k=>Object.hasOwn(config.sources,k)),'coverage')
    dates(c.date)
  }
}
const ranks=['inferred','interpreted','observed']
function resolveField(field,obs,decision,sources){
  const list=obs.filter(o=>Object.hasOwn(o.fields,field))
  check(list.length,'missing '+field)
  const rule=decision.fields?.[field]
  if(rule){
    const matches=list.filter(o=>o.source===rule.source&&(!rule.feature||rule.feature===o.feature)&&(!rule.part||rule.part===o.part))
    const choice=matches.length===1&&matches[0]
    check(choice&&text(rule.reason),'resolution '+field)
    return choice
  }
  check(unique(list.map(o=>field==='geometry'?[o.fields.geometry,o.fields.anchor]:o.fields[field])).length===1,'unresolved '+field+' for '+obs[0].id)
  const direct=list.filter(o=>['observation','capture'].includes(sources[o.source].meaning))
  const pool=direct.length?direct:list
  const newest=pool.filter(o=>!pool.some(q=>dates(sources[q.source].date)[0]>dates(sources[o.source].date)[1]))
  return newest.sort((a,b)=>ranks.indexOf(b.confidence)-ranks.indexOf(a.confidence)||compare(json(a),json(b)))[0]
}
export function index(rows){
  const aliases=new Map()
  for(const row of rows)for(const a of row.aliases){
    const k=json(a)
    check(!aliases.has(k),'duplicate alias '+k)
    aliases.set(k,row.id)
  }
  return {ids:Object.fromEntries(rows.map((r,i)=>[r.id,i])),aliases:Object.fromEntries(aliases)}
}
export const snapshot=(row,{decisions,sources})=>({row,decision:decisions[row.id.split('/')[2]]??{},
  sources:Object.fromEntries(row.evidence.map(o=>[o.source,sources[o.source]]))})
// known() gives the status and aliases of every earlier record by ID, and
// rows(ids) the full records that disappeared.
export function resolve(config,observations,prior){
  const {sources,owner,family,decisions={},aliases}=config
  const old=prior?.known()??new Map()
  const rows=[],groups=new Map(),sites=new Map()
  const name=id=>owner+'/'+family+'/'+id
  const pending=unique((config.review??[]).map(r=>({...r,status:'unresolved'})))
  for(const r of pending)check(key(r.id)&&text(r.reason)&&r.sources?.length&&r.sources.every(k=>Object.hasOwn(sources,k)),'review candidate')
  const parts=new Map()
  for(const o of observations){
    const featureKey=json([o.source,o.feature])
    if(parts.has(featureKey))check(o.part&&parts.get(featureKey),'missing part '+o.feature)
    parts.set(featureKey,o.part)
    check(key(o.id)&&(!o.part||key(o.part))&&ranks.includes(o.confidence),'id or confidence '+o.id)
    const id=name(o.id)
    if(!groups.has(id))groups.set(id,[])
    const group=groups.get(id)
    const repeated=group.filter(q=>q.source===o.source)
    if(repeated.length)check(decisions[o.id]?.merged?.trim()&&!repeated.some(q=>q.feature===o.feature&&q.part===o.part),'duplicate id '+id)
    group.push(o)
  }
  for(const [id,list] of aliases??[])check(groups.has(name(id))&&list.every(a=>Object.hasOwn(sources,a.source)),'link to '+id)
  for(const [id,group] of [...groups].sort(([a],[b])=>compare(a,b))){
    const previous=old.get(id),decision=decisions[group[0].id]??{}
    old.delete(id)
    const status=decision.retired?'retired':'active'
    check(previous?.status!=='retired'||status==='retired','retired id reuse '+id)
    if(decision.retired){dates(decision.retired.date);check(text(decision.retired.reason),'removal reason')}
    const evidence=group.length>1?unique(group):group
    const pick=f=>resolveField(f,evidence,decision,sources)
    const position=pick('geometry')
    if(group.length>1)check(decision.merged?.trim()||decision.fields?.geometry?.reason?.trim(),'duplicate id '+id+' requires a merge decision')
    const row={id,status,evidence,positionSource:position.source,confidence:position.confidence,geometry:position.fields.geometry,
      anchor:position.fields.anchor,aliases:unique([...(previous?.aliases??[]),...group.map(({source,feature,part})=>({source,feature,part})),...aliases?.get(group[0].id)??[]]),
      attributes:{},yaw:null,fieldEvidence:{}}
    for(const f of ['city','variant','support','attributes','yaw']){
      if(['attributes','yaw'].includes(f)&&!group.some(o=>Object.hasOwn(o.fields,f)))continue
      const o=pick(f),rule=decision.fields?.[f]
      row[f]=o.fields[f]
      const confidence=rule?.confidence??o.confidence,reason=rule?.reason??o.reason
      check(ranks.includes(confidence)&&(ranks.indexOf(confidence)>=ranks.indexOf(row.confidence)||text(reason)),f+' weaker evidence reason')
      row.fieldEvidence[f]={source:o.source,confidence,reason}
    }
    if(decision.generated){
      const g=decision.generated
      check(text(g.rule)&&g.seed!=null&&g.fields?.length&&g.fields.every(f=>(f==='geometry'?row:row.fieldEvidence[f])?.confidence==='inferred'),'generated evidence')
      row.generated=g
    }
    if(decision.replaces){
      check(key(decision.replaces)&&decision.replaces!==group[0].id,'replacement')
      row.replaces=name(decision.replaces)
    }
    const {support:s,yaw}=row
    check(cities.includes(row.city)&&text(row.variant)&&object(row.attributes),'record fields '+id)
    check(s&&(s.kind==='absolute'?Number.isFinite(s.y):Number.isFinite(s.offset)&&(s.kind==='ground'||s.kind==='parent'&&text(s.parent)&&Number.isInteger(s.level))),'support '+id)
    check(yaw===null||Number.isFinite(yaw)&&Math.abs(yaw)<=Math.PI,'yaw '+id)
    if(yaw===Math.PI)row.yaw=-Math.PI
    if(status==='active'){
      const site=json([row.anchor,s])
      check(!sites.has(site)||decision.distinct?.trim()||decisions[sites.get(site)]?.distinct?.trim(),'coincident anchors '+id)
      sites.set(site,group[0].id)
    }
    rows.push(row)
  }
  for(const row of old.size?prior.rows(old):[]){
    const removal=decisions[row.id.split('/')[2]]?.retired
    if(row.status!=='retired'){
      check(removal&&text(removal.reason),'unexplained disappearance '+row.id)
      dates(removal.date)
    }
    rows.push({...row,status:'retired'})
  }
  rows.sort((a,b)=>compare(a.id,b.id))
  for(const row of rows)if(row.replaces)check(rows.some(r=>r.id===row.replaces&&r.status==='retired'),'replacement target')
  // A split audit is written without an index, so check the aliases here.
  index(rows)
  return {records:rows,sources:{...prior?.sources,...sources},pending,decisions}
}
export function records(config,observations,prior){
  const audit=resolve(config,observations,prior&&{sources:prior.sources,
    known:()=>new Map(prior.records.map(r=>[r.id,r])),rows:ids=>prior.records.filter(r=>ids.has(r.id))})
  const history=prior?.history??{}
  for(const r of audit.records)history[r.id]=unique([...(history[r.id]??[]),snapshot(r,audit)])
  return {version:1,...audit,history,...index(audit.records)}
}
