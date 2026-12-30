// Offline audit from the shared source root. No geometry or placements are written.
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {load} from '../../wishlist.mjs'
import {point} from '../../../elevation.mjs'
import {Corridor} from '../../../../src/things/ground-surfaces/ring.ts'
import {universityDrain} from '../../../../src/streets-data.ts'
import {drivewayCurb} from '../../../../src/streets.ts'
import {insideWorld} from '../../../../src/geo.ts'

const json=p=>JSON.parse(readFileSync(p,'utf8'))
const campus=json('public/assets/campus.json')
const {curbs,posts}=campus.streetPlan
const corridor=new Corridor(campus)
const tally=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).map(([k,v])=>[k,v.length]))
const drains=rows=>rows.filter(r=>r[3]==='drain')
const grates=drains(universityDrain(posts))
const runs=[...corridor.runs.values()]
const length=line=>line.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-line[i][0],z-line[i][1]),0)
const plan={
 date:campus.date,tiles:new Set(campus.tiles).size,curbs:curbs.length,
 segments:curbs.reduce((s,r)=>s+r.length-1,0),metres:curbs.reduce((s,r)=>s+length(r),0),
 loops:curbs.filter(l=>l.length>2&&l[0].every((x,i)=>x===l.at(-1)[i])).length,
 ringSources:new Set(runs.map(r=>r.split('-')[1])).size,ringParts:runs.length,ringLinks:corridor.links.size,
 drivewayCurb:curbs.flatMap((l,i)=>{const cut=drivewayCurb(l);return cut?[{i,metres:length(cut.flush)}]:[]}),
 originalDrains:drains(posts).length,drains:tally(grates,r=>r[4]??'single'),
 compactDrains:json('tools/streets-city.json').drains.length
}
const survey='tools/things/street-furniture-survey'
function packed(dir,prefix){
 const files=readdirSync(dir).filter(f=>f.startsWith(prefix+'-')&&f.endsWith('.json.gz'))
 if(files.length!==1)throw Error('Check the pinned selection for '+prefix)
 return JSON.parse(gunzipSync(readFileSync(dir+'/'+files[0])))
}
const features=(dir,prefix)=>packed(dir,prefix).data.flatMap(p=>p.features)
const family='placements/catch-basins-and-grates'
const dir=survey+'/'+family
const ledger=packed(dir,'ledger')
const w=features(dir,'w-stormwater-catch-basins'),k=features(dir,'k-storm-catchbasins')
const controls=grates.filter(([x,z])=>Math.hypot(x-175.89,z-1229.99)<24||Math.hypot(x-405.7,z+320.32)<26)
const nearby=controls.map(([x,z])=>{
 const [{attributes,at,distance}]=w.map(({attributes,geometry:g})=>{
  const at=point(g.x,g.y)
  return {attributes,at,distance:Math.hypot(at[0]-x,at[1]-z)}
 }).sort((a,b)=>a.distance-b.distance)
 return {game:[x,z],at,asset:attributes.ASSET_ID,distance,status:ledger.find(r=>r[0][0]==='w'&&r[1]===String(attributes.OBJECTID))?.[4]}
})
const basins={
 counts:json(dir+'/family.json').survey.counts,manifest:json('public/assets/things/street-furniture-survey/'+family+'/manifest.json').counts.total,
 waterloo:tally(w,r=>r.attributes.ASSET_TYPE),kitchener:tally(k,r=>r.attributes.CATEGORY),
 byDecision:tally(ledger,r=>r[0]+' / '+r[4]+' / '+r[5]),
 inlets:features(survey+'/placements/storm-outlets-and-headwalls','k-storm-inlet').length,nearby
}
const roads=Object.fromEntries(['w','k'].map(city=>{
 const rows=features(survey,city+'-roads')
 return [city,{rows:rows.length,king:rows.filter(r=>r.attributes.ROADSEGMENTID===6668).map(({attributes,geometry})=>{
  const points=geometry.paths.flat().map(p=>point(...p))
  return {attributes,first:points[0],last:points.at(-1),inside:points.some(p=>insideWorld(...p))}
 })}]
}))
const inventory={}
const patterns={
 direct:/\b(?:curbSections|curb|drivewayCurb|stationCurbs|stationRise|stationFrontage|plazaCurbs|universityDrain|furnish)\s*\(|\.curbs\b|curb-317-|['"]drain['"]/,
 shared:/\b(?:streets|streets-data|ring-station|ground-surfaces\/(?:ring|index|refresh))\.ts|\b(?:stageGround|sweepGround|groundAt|commitContact|groundReady|groundChanged|groundContactChanged)\s*\(/,
 legacy:/\b(?:[Cc]urb\w*|[Kk]erb\w*|[Gg]utter\w*|Stormwater_Catch_Basins)\b/,
 harness:/\bworld\.mjs['"]|walk\.(?:groundQA|render|go|freeze|info)\b|\b(?:campus\.json|streets-city\.json)\b/
}
for(const root of ['src','tools','tests']){
 for(const file of readdirSync(root,{recursive:true}).sort()){
  if(!/\.(ts|mjs|js|py|sh)$/.test(file)||/spec-curbs-and-gutters|claim|secret/i.test(file))continue
  const name=root+'/'+file,code=readFileSync(name,'utf8')
  const tags=Object.keys(patterns).filter(k=>patterns[k].test(code))
  if(tags.length)inventory[name]=tags
 }
}
const consumers=load().filter(r=>r.deps.includes('curbs-and-gutters')).map(r=>r.id)
console.log(JSON.stringify({plan,basins,roads,consumers,inventory},null,2))
