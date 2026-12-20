// Reproduce the public directory projections outside the checkout. The
// authenticated drawings are not inputs. Never evaluate downloaded scripts.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import access from '../campus-building-registry/access.json' with {type:'json'}
import directory from '../campus-building-registry/directory.json' with {type:'json'}
import {json} from '../placement-data/records.mjs'
import {sources} from './observations.mjs'

const root='https://services5.arcgis.com/z87D0RdgTttiUQbV/arcgis/rest/services/'
const table=name=>root+name+'/FeatureServer/0'
const uw='https://uwaterloo.ca/'
export const references={
 inclusive:['2026-12-10',table('Gender-Neutral_Washrooms_view'),'UW all-gender washrooms by ObjectId. Stall count is not capacity.'],
 showers:['2026-07-07',table('Campus_Showers_and_Changeroom_Map'),'ShowerChangePoint by OBJECTID. Open alone cannot establish public entry.'],
 engineering:['2025-11-05',uw+'engineering-equity-diversity/washroom-accessibility-0','Engineering washroom table by printed building, floor and label.'],
 equity:['2026-12-20',uw+'equity-diversity-inclusion-anti-racism/initiatives/menstrual-equity-waterloo/washroom-locations','Product locations by campus and building. Only explicit labels.'],
 pharmacy:['2026-12-20',uw+'pharmacy/contacts','Distinct location tokens only. No occupants or personal contact details.'],
 mapwide:['2026-12-20','https://www.openstreetmap.org/copyright','© OpenStreetMap contributors, ODbL. See map-survey.json for query windows, versions and member geometry.']
}

const get=url=>execFileSync('curl',['-fsSL','--max-time','40','--max-filesize','25000000',url],
 {encoding:'utf8',maxBuffer:26e6})
function layer(name,fields){
 const [day,url]=references[name]
 const read=s=>JSON.parse(get(url+s))
 const edit=()=>new Date(read('?f=json').editingInfo.dataLastEditDate).toISOString()
 const date=edit(),where='/query?where=1%3D1&'
 const {count}=read(where+'returnCountOnly=true&f=json')
 const {features,exceededTransferLimit}=read(where+'outFields='+fields+'&returnGeometry=false&f=json')
 assert(!exceededTransferLimit&&features.length===count&&count>0)
 assert.equal(date,edit())
 assert.equal(date.slice(0,10),day,'Review new owner revision')
 const keys=fields.split(',')
 const rows=features.map(f=>keys.map(k=>f.attributes[k])).sort((a,b)=>a[0]-b[0])
 assert.equal(new Set(rows.map(r=>r[0])).size,count)
 return rows
}

function survey(){
 const plans=get(sources.floor[1]).split('<h2>').slice(1).map(section=>({
  heading:section.split('</h2>')[0].trim(),
  links:Array.from(section.matchAll(/<a [^>]*href="([^"]*pdf_drawings[^"]*)"[^>]*>([^<]+)<\/a>/gi),m=>[m[2],m[1]])
 })).filter(p=>p.links.length)
 assert.deepEqual(plans,directory.plans,'Review Facilities headings and links')
 const inclusive=layer('inclusive','ObjectId,bldg_abbr,room_number,room,WashroomType')
 const showers=layer('showers','OBJECTID,RM_NM,USE_TYPE,access_scope')
 const clean=s=>s.replace(/<[^>]+>/g,' ').replace(/&nbsp;|\s/gu,' ').replace(/ +/g,' ').trim()
 const engineering=[...clean(get(references.engineering[1])).matchAll(/\b([A-Z0-9]+) - Floor (\d+) - (\d+[A-Z]?)\b/g)]
  .map(([,code,n,label])=>[code,n,label])
 const pharmacy=[...new Set([...clean(get(references.pharmacy[1])).matchAll(/\bPHR\)? (\d{4}[A-Z]?)\b/g)].map(m=>m[1]))].sort()
 assert(engineering.length>100&&pharmacy.length>40)
 return {inclusive,showers,engineering,pharmacy}
}

// Same nine extents as the building entrance survey plus the east edge of
// the north campus block at the seam. Only retain indoor observations,
// doors and their topology. The small Davis extract already owns its ways.
export const windows=[...access.queries.map(u=>u.split('bbox=')[1]),'-80.544,43.479,-80.541,43.481']
export function mapSurvey(read){
 const zones=[],elements=new Map()
 for(const bbox of windows){
  const url='https://api.openstreetmap.org/api/0.6/map.json?bbox='+bbox
  const {elements:all}=read(url)
  const key=e=>e.type+'/'+e.id
  const candidates=all.filter(({tags:t})=>t&&(t.room||t.door||t.indoor||t.repeat_on||t['level:ref']||t.level&&t.ref))
  const keys=new Set(candidates.map(key))
  for(const r of all)if(r.type==='relation'&&r.tags?.type!=='public_transport'&&
   r.members.some(m=>keys.has(m.type+'/'+m.ref)))keys.add(key(r))
  for(const r of all)if(r.type==='relation'&&keys.has(key(r)))for(const m of r.members)keys.add(m.type+'/'+m.ref)
  for(const w of all)if(w.type==='way'&&keys.has(key(w)))for(const id of w.nodes)keys.add('node/'+id)
  zones.push({url,count:all.length,candidates:candidates.length})
  for(const e of all)if(keys.has(key(e))){
   const {type,id,lat,lon,nodes,members,timestamp,version}=e
   const tags=Object.fromEntries(Object.entries(e.tags??{}).filter(([k])=>
    ['indoor','room','ref','name','level','level:ref','repeat_on','access','capacity','door','type','highway','building','wheelchair'].includes(k)))
   const item={type,id,lat,lon,nodes,members,timestamp,version,tags}
   if(elements.has(key(e)))assert.deepEqual(elements.get(key(e)),item)
   elements.set(key(e),item)
  }
 }
 const frozen=JSON.parse(readFileSync(new URL('indoor.json',import.meta.url)))
 for(const row of [...frozen.nodes,...frozen.ways]){
  const k=row.type+'/'+row.id
  assert.equal(elements.get(k)?.version,row.version,'Davis element drift '+k)
  elements.delete(k)
 }
 return {zones,extra:[...elements.values()].sort((a,b)=>a.type<b.type?-1:a.type>b.type?1:a.id-b.id)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const out=realpathSync(process.argv[2])
 assert(!(out+sep).startsWith(realpathSync('.')+sep))
 const facts=survey()
 writeFileSync(join(out,'directory-rooms.json'),json(facts))
 if(process.argv.includes('--map'))writeFileSync(join(out,'map-survey.json'),json(mapSurvey(url=>JSON.parse(get(url)))))
}
