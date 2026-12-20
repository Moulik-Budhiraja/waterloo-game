import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {entranceLevel,storeys} from '../../../src/levels.ts'
import {frozen,verify} from './survey.mjs'
import {normalize,postings,choose,display,order,owner,result} from '../../../src/things/campus-building-registry/identity.ts'
import {freeze} from '../../../src/things/placement-data/decode.ts'
export {normalize,owner}

const load=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)))
const survey=load('directory.json')
const {blocks}=load('../../../public/assets/campus.json')
export const id=key=>owner+'/places/'+key
const names={
 317:{name:'Pearl Sullivan Engineering Building',short:'Pearl Sullivan Engineering',formerCodes:['E7'],formerNames:['Engineering 7']},
 261:{name:'Health Expansion Building',formerCodes:['HLTH'],aliases:['Expansion']},
 285:{formerNames:["St. Paul's University College","St. Paul's United College"]},
 128:{aliases:['School of Pharmacy']}
}
const evidence={
 pse:'https://uwaterloo.ca/web-resources/news/wcms-3240-release',
 exp:'https://uwaterloo.ca/health/faculty-staff/room-booking-procedures',
 utd:'https://uwaterloo.ca/united-college/news/waterloos-st-pauls-university-college-change-its-name',
 dc:'https://uwaterloo.ca/accessibility/catalogs/building-accessibility/dc-wg-davis-computer-research-centre',
 plans:frozen.plans,buildings:frozen.layer,parking:frozen.parking,
 waterloo:'https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3',
 kitchener:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
}
const excluded=new Set([126,134,176,184,282,286,287,288,289,297,300])
// Candidate sides only. These are not a claim that a pin coincides with a portal.
const approaches=['C2','Ring Road','MC','MC','GSC','GSC']
const decisions={
 317:'Current UW map name and April 2026 PSE update supersede the printed E7 code. Dedication date unknown.',
 261:'Health booking code EXP and map expansion under BMH override the HLTH layout key.',
 285:'United College announcement of June 2022 preserves both earlier names.',
 128:'Facilities heading supplies the alternative School of Pharmacy.'
}
const publication={pse:'2026-04-23',utd:'2022-06-20'}
const fields={pse:'code',exp:'code',utd:'former names',dc:'approaches and automation',plans:'level labels and plan URLs',
 buildings:'name, code, membership, marker',parking:'lot name and access category',waterloo:'roof intersection and fire storeys',kitchener:'outline intersection and stories'}
function references(){
 return Object.fromEntries(Object.entries(evidence).map(([key,url])=>{
  const layer=['buildings','parking'].includes(key)?survey[key]:null
  const date=layer?new Date(layer.edit).toISOString().slice(0,10):publication[key]??survey.retrieved
  return [key,{url,date,meaning:layer?'edit':publication[key]?'publication':'snapshot',retrieved:survey.retrieved,
   publisher:['waterloo','kitchener'].includes(key)?'City of '+(key==='waterloo'?'Waterloo':'Kitchener'):'University of Waterloo',
   fields:fields[key],licence:'No licence assumed',locator:layer?'GlobalID':key==='plans'?'heading and PDF href':key==='dc'?'Entrances':key}]
 }))
}
export function census(){
 verify(survey)
 const directory=[],places=[],entrances=[]
 const observations=new Map(survey.buildings.rows.map(a=>[a.GlobalID,a]))
 const groups=new Map(frozen.rows.filter(r=>r[1]==='L').map(r=>[r[3],id('uw-'+r[5])]))
 for(const [oid,type,number,code,parent,guid,x,z] of frozen.rows){
  const raw=observations.get(guid)
  const record={id:id('uw-'+guid),oid,number,code:code||null,name:raw.buildingName,
   kind:type==='L'?'group':['TEN','WFF'].includes(code)?'outdoor':'building',
   parent:parent?groups.get(parent):null,anchor:[x,z],source:guid,
   city:['IA','PHR','IHB'].includes(code)?'Kitchener':'Waterloo',
   status:excluded.has(oid)?'excluded':raw.buildingName.includes('Under Construction')?'construction':'open',
   aliases:raw.alternateBuildingNames?[raw.alternateBuildingNames]:[],...names[oid]}
  record.originalName=raw.buildingName
  if(decisions[oid])record.decision=decisions[oid]
  if(excluded.has(oid))record.reason=oid===282?'University-wide label':'Outside the specified campuses'
  if(parent)assert(record.parent)
  if(parent===code&&parent)record.sharedWith=record.parent
  directory.push(record)
  if(!['LIB','PSE','MC','DC','PHR','IA','IHB'].includes(code))continue
  const block=blocks.find(b=>b.ref===code)
  const municipal=frozen.footprint[code]?.[0]
  record.municipal=municipal??null
  record.floorCount=municipal?.FIRE_STOREYS??municipal?.STORIES??block?.levels??null
  const links=survey.plans.find(p=>p.heading.startsWith(code+' '))?.links??[]
  if(frozen.floors[code])assert.deepEqual(links.map(l=>l[0]),frozen.floors[code])
  record.levels=links.map(([label,url])=>{
   const n=label==='Basement'?0:parseInt(label,10)
   const key=Number.isFinite(n)?String(n):'ph'
   return {key,label,url,part:'main',use:n===0?'basement':key==='ph'?'penthouse':'numbered',
    belowGrade:n===0,playable:block&&storeys({b:block}).includes(n)?n:null}
  })
  if(!block)continue
  record.block=block.id
  record.entryLevel=entranceLevel({b:block})
  const ring=[...block.p,block.p[0]]
  places.push({id:String(block.id),geometry:{type:'Polygon',coordinates:[ring]},anchor:record.anchor,
   properties:{key:record.id.split('/').pop(),attributes:record,city:record.city,variant:record.kind}})
  for(const [i,coordinates] of block.entries.entries()){
   const approach=code==='DC'?approaches[i]:null
   const attributes={parent:record.id,level:String(record.entryLevel),approach,
    automation:approach&&approach!=='GSC'?true:null,stepFree:null,portal:null,
    evidence:approach?'DC approach inferred from side of plan and neighbouring pins':'campus entry candidate'}
   entrances.push({id:block.id+'-'+i,geometry:{type:'Point',coordinates},
    properties:{key:'entry-'+block.id+'-'+i,attributes,city:record.city,variant:'candidate'}})
  }
 }
 for(const group of directory.filter(r=>r.kind==='group')){
  group.members=directory.filter(r=>r.parent===group.id).map(r=>r.id).sort()
 }
 const audit={evidence:references(),accessibility:{url:survey.accessURL,entries:survey.access},
  lots:survey.parking.rows.map(({OBJECTID,GlobalID,LotName,LotType,LotLabel})=>({OBJECTID,GlobalID,LotName,LotType,LotLabel})),
  excludedInterior:['DC Library entrance','DC Library exit'],
  blocks:blocks.filter(b=>['DC','CIM','MC','LIB','PSE'].includes(b.ref)).map(({id,ref,entries})=>({id,ref,entries})),
  parking:frozen.parkingRows,rows:frozen.rows,retrieved:survey.retrieved}
 return structuredClone({version:1,directory,places,entrances,audit})
}

export function validate(data){
 assert.equal(data.version,1)
 const byId=new Map(data.directory.map(r=>[r.id,r]))
 assert.equal(byId.size,data.directory.length,'duplicate id')
 const codes=new Map()
 for(const r of data.directory){
  if(r.kind==='group')assert.deepEqual(r.members,data.directory.filter(m=>m.parent===r.id).map(m=>m.id).sort(),'group membership')
  if(r.parent)assert(r.parent!==r.id&&byId.get(r.parent)?.kind==='group'&&r.kind!=='group','invalid parent')
  if(r.sharedWith)assert(r.sharedWith===r.parent&&byId.get(r.parent).code===r.code,'invalid scope')
  if(r.code&&!r.sharedWith){
   const key=normalize(r.code)
   assert(!codes.has(key),'duplicate code '+key)
   codes.set(key,r.id)
  }
  if(r.levels){
   const keys=r.levels.map(l=>l.key)
   assert(keys.every(k=>/^(0|[1-9]\d*|ph|mb|mezz|basement|concourse|link)$/.test(k))&&new Set(keys).size===keys.length,'invalid level')
  }
 }
 for(const {properties:p} of data.entrances){
  const r=byId.get(p.attributes.parent)
  if(p.support?.kind==='ground'&&!p.attributes.portal){
   assert(r&&((r.kind==='outdoor'&&p.attributes.level==='ground')||(r.kind==='building'&&p.attributes.level==='unknown')),'invalid ground survey')
   continue
  }
  assert(r?.kind==='building','orphan entrance')
  assert(r.levels.some(l=>l.key===p.attributes.level),'invalid level')
 }
 for(const [rows,expected] of [[data.audit.rows,frozen.rows],[data.audit.parking,frozen.parkingRows]]){
  assert.deepEqual([...rows].sort((a,b)=>a[0]-b[0]),expected,'missing source page')
 }
 for(const [oid,,,,,guid] of frozen.rows)assert.equal(byId.get(id('uw-'+guid))?.oid,oid,'missing identity')
 for(const p of data.places){
  const r=byId.get(id(p.properties.key))
  assert(r&&r.kind!=='group'&&['Polygon','MultiPolygon'].includes(p.geometry.type))
  p.properties.attributes=r
 }
}

export function reader(records){
 freeze(records)
 const byId=new Map(records.map(r=>[r.id,r]))
 const sources=new Map(records.filter(r=>r.source).flatMap(r=>[[r.source,r],[String(r.oid),r]]))
 const index=postings(records)
 const lookup=key=>result(byId.get(key))
 function resolve(text,scope={}){
  if(scope.savedId)return lookup(scope.savedId)
  const key=normalize(text)
  if(!key)throw Error('empty input')
  return choose(index.get(key)??[],scope)
 }
 return {lookup,resolve,bySource:key=>sources.get(String(key)),members:key=>Object.freeze(records.filter(r=>r.parent===key).sort(order)),display}
}
