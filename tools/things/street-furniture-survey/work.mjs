import fs from 'node:fs'
import {join} from 'node:path'
import {requireValue as check,shape,pair} from '../placement-data/geometry.mjs'
import {observations} from '../placement-data/adapters.mjs'
import {dates,hash,json,key,validate} from '../placement-data/records.mjs'
import {filled,touched} from '../../../src/things/placement-data/spatial.ts'
import {atomic,directory,home,read} from './snapshots.mjs'
import {metres,millimetres,streetAreas,cellBox} from './geography.mjs'
import {cities} from './feeds.mjs'

function interval(pair,length){
  check(Array.isArray(pair)&&pair.length===2&&pair.every(Number.isFinite)&&pair[0]>=0&&pair[0]<pair[1]&&pair[1]<=length,
    'negative, inverted or overrun interval')
  return pair
}
export function reverse(length,side,range){
  const [a,b]=interval(range,length)
  check(['left','right','carriageway'].includes(side),'unknown verge')
  return {side:side==='left'?'right':side==='right'?'left':side,range:[millimetres(length-b),millimetres(length-a)]}
}
export function subtract(ranges,closed){
  let remaining=ranges
  for(const [a,b] of closed)remaining=remaining.flatMap(([x,y])=>{
    if(a>=y||b<=x)return [[x,y]]
    return [...(x<a?[[x,a]]:[]),...(y>b?[[b,y]]:[])]
  })
  return remaining
}

export function journal(atlas,family){
  const file=join(directory(atlas.root,family),'work.json')
  const data=fs.existsSync(file)?read(file):{visits:[],decisions:{}}
  return {data,file,revision:hash(json([atlas.revision,family,data]))}
}

export function workAreas(family,roads,cells,options={}){
  const match=v=>!options.city||options.city===v.city||v.city==='both'
  return function*(){
    for(const road of roads){
      if(!match(road)||options.segment&&road.segment!==options.segment&&road.street!==options.segment)continue
      for(const s of streetAreas(road)){
        const key=s.key+'/'+family
        if(!options.id||key===options.id)yield {...s,key}
      }
    }
    if(!options.segment)for(const cell of cells.values()){
      const key=cell.key+'/'+family
      if(match(cell)&&(!options.id||key===options.id))yield {...cell,key}
    }
  }
}

// Candidate cards are independent of survey coverage. Unverified side assignments
// stay in the grid. A foreign key suggests a street but never establishes its side.
export function indexWork(rows,cells,visits){
  const index=new Map()
  const bucket=k=>{
    if(!index.has(k))index.set(k,{rows:[],visits:[],suggestions:[]})
    return index.get(k)
  }
  for(const row of rows){
    const areas=Object.keys(cities).filter(k=>cities[k]===row.city||row.city==='both')
    if(row.workKey)bucket(row.workKey).rows.push(row)
    for(const area of areas){
      if(row.segmentId!=null&&!row.workKey)bucket(area+'/'+row.segmentId).suggestions.push(row.id)
      for(const xy of row.cells){
        const key=area+'/cell/'+xy
        if(!cells.has(key))cells.set(key,{key,cell:xy,area,city:cities[area],outlying:true,
          rect:metres(cellBox(xy)),polygons:[],revision:hash(json(xy))})
        bucket(key).rows.push(row)
      }
    }
  }
  for(const v of visits)bucket(v.key).visits.push(v)
  return index
}

export function workEntry(area,index,checked=[]){
  const cell=!!area.cell,base=area.key.split('/').slice(0,-1).join('/')
  const rows=index.get(cell?base:area.key)?.rows??[]
  const visits=index.get(area.key)?.visits??[]
  const valid=visits.filter(v=>v.extent===area.revision)
  const unresolved=rows.filter(r=>r.disposition==='unresolved').map(r=>r.id)
  const matches=rows.filter(r=>r.disposition==='accepted').map(r=>r.id)
  const historic=visits.flatMap(v=>v.history??[])
  const reasons=new Set(historic)
  const suggestions=index.get(area.area+'/'+area.segment)?.suggestions??[]
  // Same-cell leads are intentionally separate from segment keys. No side,
  // distance, access, visibility or coverage can be concluded from a cell.
  const cellLeads=[...new Set((area.adjacent??[]).flatMap(k=>
    (index.get(k)?.rows??[]).filter(r=>!r.workKey&&r.segmentId==null).map(r=>r.id)))].sort()
  const evidence=rows.length||suggestions.length
  if(!evidence)reasons.add('no-open-source')
  if(!valid.length)reasons.add('not-checked')
  if(unresolved.length||valid.length!==visits.length||area.dispute)reasons.add('conflict')
  if(valid.some(v=>v.occlusions.length))reasons.add('occluded')
  if(valid.some(v=>v.unavailable))reasons.add('unavailable')
  const visible=valid.filter(v=>!v.unavailable)
  let closed=false,extent
  if(cell){
    const polygons=visible.filter(v=>v.exhaustive).flatMap(v=>v.visible.map(poly=>[...poly,...v.occlusions]))
    const [a,b,c,d]=area.rect
    const whole=[[a,b],[c,b],[c,d],[a,d],[a,b]]
    closed=polygons.some(p=>p.length===1&&json(p[0])===json(whole))
    extent={reviewed:polygons,holes:polygons.flatMap(p=>p.slice(1))}
  }else{
    const seen=visible.filter(v=>v.exhaustive).flatMap(v=>subtract(v.visible,v.occlusions))
    const missing=subtract([[0,area.length]],seen)
    closed=missing.length===0
    extent={missing}
  }
  const partial=rows.length||visible.some(v=>v.visible.length)
  const state=closed&&!unresolved.length&&!area.dispute?(matches.length?'surveyed':'empty'):partial?'partial':'unsurveyed'
  if(state==='partial')reasons.add('partial-source')
  return {...area,...extent,state,checked,history:[...reasons].sort(),unresolved,matches,suggestions,cellLeads,
    views:visits.map(v=>v.unavailable??v.source),observations:[],
    next:cell?'Ground pass across uncovered polygons, including courtyards and holes':
      'From '+(area.from??'first vertex')+' toward '+(area.to??'last vertex')+', then reverse to clear occlusions'}
}
export function openAt(entry,point){
  check(entry.cell&&pair(point),'expected cell and point')
  return !!entry.unresolved.length||!entry.reviewed.some(p=>filled(p,point))
}

function checkPolygon(poly,rect){
  shape({type:'Polygon',coordinates:poly},'game',null,poly[0][0])
  const [a,b,c,d]=rect
  check(poly.flat().every(([x,z])=>a<=x&&x<=c&&b<=z&&z<=d),'outside cell')
}
function validateVisit(area,v){
  check(Array.isArray(v.observations)&&Array.isArray(v.visible)&&Array.isArray(v.occlusions),'visit array fields')
  if(v.unavailable){
    check(!v.observations.length&&!v.visible.length&&v.unavailable.reason?.trim()&&
      /^\d{4}-\d\d-\d\d$/.test(v.unavailable.checked),'unavailable view')
    dates(v.unavailable.checked)
    return
  }
  check(typeof v.exhaustive==='boolean'&&['aerial','street-photo'].includes(v.source.kind)&&v.source.meaning==='capture','dated image')
  validate({version:1,sources:{photo:v.source},inputs:[],coverage:[]})
  check(v.visible.length||v.occlusions.length,'visibility scope')
  if(area.cell){
    for(const p of v.visible)checkPolygon(p,area.rect)
    for(const ring of v.occlusions)checkPolygon([ring],area.rect)
  }else for(const range of [...v.visible,...v.occlusions])interval(range,area.length)
  for(const o of v.observations){
    check(key(o.id)&&o.variant?.trim()&&['interpreted','inferred','observed'].includes(o.confidence)&&
      o.reason?.trim()&&o.values&&Array.isArray(o.matches)&&o.matches.every(key),'photo observation fields')
    if(v.source.kind==='street-photo'){
      check(o.frame&&o.method&&o.level&&o.scale==='metres'&&Number.isFinite(o.planYaw)&&
        Array.isArray(o.residualsM)&&o.residualsM.length>=2&&o.residualsM.every(Number.isFinite)&&
        new Set(o.controls).size>=2,'photo depth, controls, scale and level')
    }
    fromPhoto(v,o)
  }
}
function fromPhoto(v,o){
  const name='frame-'+hash(json(v.source)).slice(0,24)
  const [p]=observations([o],{adapter:v.source.kind,crs:o.crs,map:{},source:name,count:1},v.source)
  const {geometry,anchor}=p.fields
  return {source:name,feature:o.id,part:o.part??'',id:o.id,city:v.city,workKey:v.key,role:'object',
    segmentId:v.segment??null,side:v.side??null,level:o.level??null,details:o.values,possible:o.matches.map(id=>({id,field:'proposed'})),
    date:v.source.date,method:o.reason,confidence:o.confidence,variant:o.variant,original:o,
    geometry,anchor,cells:touched(geometry),reason:'Awaiting identity decision'}
}
export function photos(data){
  const rows=[],sources={}
  for(const v of data.visits)for(const o of v.observations){
    const r=fromPhoto(v,o)
    sources[r.source]=v.source
    rows.push(r)
  }
  return {rows,sources}
}

export function record(atlas,family,input,areas,beforeWrite){
  const {data,revision,file}=journal(atlas,family)
  check(input.revision===revision&&input.entries?.length,'stale revision or missing views')
  const keys=new Map(input.entries.map(e=>[e.key,e]))
  check(keys.size===input.entries.length,'repeated work key')
  const ids=new Set(photos(data).rows.map(r=>r.id))
  for(const area of areas()){
    const v=keys.get(area.key)
    if(!v)continue
    validateVisit(area,v)
    for(const o of v.observations){
      check(!ids.has(o.id),'duplicate photo ID')
      ids.add(o.id)
    }
    data.visits.push({key:area.key,extent:area.revision,city:area.city,side:area.side,segment:area.segment,
      source:v.source,visible:v.visible,occlusions:v.occlusions,exhaustive:v.exhaustive,observations:v.observations,
      unavailable:v.unavailable,history:v.history??[]})
    keys.delete(area.key)
    if(!keys.size)break
  }
  check(!keys.size,'unknown work key '+keys.keys().next().value)
  beforeWrite?.()
  check(journal(atlas,family).revision===revision&&read(join(home(atlas.root),'atlas.json')).revision===atlas.revision,'superseded review')
  atomic(file,data)
  return {revision:journal(atlas,family).revision,visits:data.visits.length}
}
