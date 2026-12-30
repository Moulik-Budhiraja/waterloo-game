// Run with Node 24 at the source root. The optional --refresh reads public GIS counts only.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {compile,installed} from '../../../../src/things/junction-control-and-signal-timing/plan.ts'
import {coverage} from '../../../things/junction-control-and-signal-timing/pack.mjs'

const json=path=>JSON.parse(readFileSync(path,'utf8'))
const campus=json('public/assets/campus.json')
const plans=installed.map(id=>compile(campus,id))
const a=coverage(campus,plans)
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const {survey:{w,k}}=json('tools/world/findings/spec-road-network-geometry/observed.json')
const families={}
for(const name of ['regulatory-signs','bus-stop-signs','traffic-signals','traffic-calming']){
 const {counts,cells}=json('public/assets/things/street-furniture-survey/placements/'+name+'/manifest.json')
 families[name]={total:counts.total,cells:cells.length}
}
const readers={}
if(process.argv.includes('--inventory')){
 const groups={
  permission:/\b(?:redAllowed|turnAllowed|stopPassed|stopPermit|junctionQA|trafficLight|trafficSignal|junctionLens|registerGate|pedestrianLimit|holdingLimit|yieldWalk|navigationTraffic|Crossings)\b|junction-control-and-signal-timing/,
  motion:/\b(?:Traffic|Drive|Lane|playerCar|Crossings|trafficDemand|fleetGates)\b|\.stops\b|\.speeds\b|SPEED_ZONE|SPEED_LIMIT_KM/,
  data:/streetPlan|campus\.json|streets-drives|things\/(?:navigation|game-clock|placement-data|road-network-geometry)|(?:tools\/|from .+\/)(?:build|views|server|map)\.mjs/,
  harness:/walk\.(?:freeze|go|update|render|info|navigation|clockQA|traffic)|#(?:scene|loading)\b|legacySignals/,
  lifetime:/localStorage|sessionStorage|pagehide|WeakMap|WeakSet|onCleanup|\b(?:cache|generation|installed|dispose|setup|checkpoint|saved)\b/
 }
 for(const root of ['src','tools','tests']){
  for(const name of readdirSync(root,{recursive:true}).sort()){
   if(!/\.(?:ts|js|mjs|py|sh|html)$/.test(name)||/secret|claim|spec-rules-of-the-road|world\/(?:sign|access|client|api|repository)\.mjs/i.test(name))continue
   const path=root+'/'+name,code=readFileSync(path,'utf8')
   const tags=Object.keys(groups).filter(k=>groups[k].test(code))
   if(tags.some(k=>k!=='lifetime'))readers[path]=tags
  }
 }
}
const gis={}
if(process.argv.includes('--refresh')){
 const city='https://services1.arcgis.com/qAo1OsXi67t7XgmS'
 const region='https://services.arcgis.com/OmHQFOzJVFkeeZs8'
 for(const [base,name,field] of [
  [city,'Traffic_All_Way_Stop','STATUS'],[city,'Traffic_Crossing_Guards','STATUS'],
  [city,'Traffic_Speed_Zones','CATEGORY'],[city,'Traffic_Signs','OTM_CODE'],
  [region,'Turning_Movement_Restrictions','Municipality']
 ]){
  const url=base+'/arcgis/rest/services/'+name+'/FeatureServer/0'
  const get=(suffix='',query={})=>{
   const response=JSON.parse(execFileSync('curl',['-fsSL','--max-time','30',url+suffix+'?'+new URLSearchParams({f:'json',...query})]))
   assert.ok(!response.error)
   return response
  }
  const stamp=get().editingInfo.dataLastEditDate
  const {count}=get('/query',{where:'1=1',returnCountOnly:true})
  const {features,exceededTransferLimit}=get('/query',{where:'1=1',returnGeometry:false,outFields:'OBJECTID,'+field,orderByFields:'OBJECTID ASC'})
  assert.ok(!exceededTransferLimit)
  assert.equal(features.length,count)
  assert.equal(new Set(features.map(r=>r.attributes.OBJECTID)).size,count)
  assert.equal(get().editingInfo.dataLastEditDate,stamp)
  gis[name]={url,edited:new Date(stamp),count,groups:tally(features,r=>r.attributes[field])}
 }
}
const result={
 date:campus.date,drives:campus.drives.length,speedsInGame:tally(campus.drives,d=>d.speed),
 speedsBySource:{Waterloo:w.stats.SPEED_ZONE,Kitchener:k.stats.SPEED_LIMIT_KM},
 installed:plans.length,poles:a.poles.length,heads:a.poles.flatMap(p=>p.heads).length,
 bars:tally(campus.drives.flatMap(d=>d.stops),s=>s[1]),stages:tally(a.stages,s=>s.outcome),
 regional:tally(a.region,r=>r.outcome),families,gis,
 matches:tally(Object.keys(readers),f=>f.split('/')[0]),readers
}
console.log(JSON.stringify(result,null,2))
