// Verified aliases are specific to the cited versions and observation scope.
// Never propagate a building-wide dwelling count to a wing or a relation part.
import assert from 'node:assert/strict'
import {createInterface} from 'node:readline'
import {createReadStream,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createGunzip} from 'node:zlib'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {candidate,estimate} from './candidates.mjs'
import {comparables} from './comparables.mjs'

const owner='https://55wood.com/'
const history='https://www.kitchener.ca/media/5snpcvr2/dsd_ecdev_self_guided_tour_brochure_victoria_park.pdf'
const facility='https://www.kitchener.ca/arts-culture-and-events/facility-rentals/victoria-park-pavilion/'
const scope={
 'way/918074031':{id:'kitchener-2149872',version:2,civic:'55 WOOD ST',address:'55 Wood Street',year:2019,
  original:2019,category:'TOWNHOUSE',storeys:3,levels:'3',units:12,flats:'30',type:'apartment',homes:30,
  source:owner,reason:'The owner identifies 30 self-contained suites, including two-storey upper units and lower-level apartments. The 12-unit townhouse entry cannot describe this whole building.',
  references:[{url:owner,date:'2026-07-30',locator:'Introduction to Wood Street, suite layouts, 2019 construction'}]},
 'way/155500194':{id:'kitchener-2018874',version:7,civic:'80 SCHNEIDER AVE',address:'80 Schneider Avenue',year:1950,
  original:1924,category:'POINT OF INTEREST',storeys:1,levels:'2',units:null,type:'recreation',homes:0,
  source:history,reason:'The city walking tour dates the replacement pavilion to 1924 after the earlier structure burned. The city rental inventory confirms the 1920s generation and use as an event hall.',
  references:[{url:history,date:'2026-12-29',locator:'Victoria Park Pavilion (1924) & Comfort Station (1910)'},
   {url:facility,date:'2026-12-29',locator:'Facility description, meeting and event rooms'}]}
}
export function decide(m,o,link){
 const d=scope[o.id],a=m.attributes,t=o.tags
 assert(d&&m.id===d.id&&o.version===d.version&&a.STATUS==='ACTIVE')
 assert.equal(link.key,o.id)
 assert.equal(link.links.length,1)
 const [[id,x,y]]=link.links
 assert(id===m.id&&Math.min(x,y)>=.8)
 assert.deepEqual([a.LOCATION,a.YEAR_BUILT,a.SUBCATEGORY,a.STORIES,a.UNITS],[d.civic,d.year,d.category,d.storeys,d.units])
 assert.deepEqual([t['addr:housenumber']+' '+t['addr:street'],t.start_date,t['building:levels'],t['building:flats']],
  [d.address,String(d.original),d.levels,d.flats])
 const row=candidate(m,'2026-12-29')
 Object.assign(row,{type:d.type,year:d.original,unitCount:d.homes})
 for(const [field,original] of [['type',d.category],['era',a.YEAR_BUILT],['unitCount',a.UNITS]]){
  row.proof[field]={source:d.source,date:d.references[0].date,meaning:d.source===owner?'publication':'snapshot',
   confidence:field==='type'||d.source!==owner?'interpreted':'observed',reason:d.reason,
   alternatives:[{source:m.id,value:original,scope:'register entry'}]}
 }
 const unresolved=[]
 if(String(a.STORIES)!==d.levels){
  unresolved.push('above-grade storeys require a measured section')
  row.proof.storeys={...row.proof.storeys,confidence:'interpreted',alternatives:[{source:o.id,value:d.levels}],
    reason:'Tentatively keep the municipal count. The two-level tag does not establish two above-grade storeys.'}
 }
 return {id:m.id,alias:o.id,version:o.version,ratios:[x,y],address:d.address,reason:d.reason,references:d.references,
  unresolved,attributes:estimate(row,comparables([]))}
}
async function* lines(path,gzip=false){
 const input=createReadStream(path)
 for await(const line of createInterface({input:gzip?input.pipe(createGunzip()):input,crlfDelay:Infinity}))yield JSON.parse(line)
}
async function run(raw,stage){
 const osm={},city={},matches={},wanted=new Set(Object.values(scope).map(d=>d.id))
 for await(const r of lines(join(stage,'observations.ndjson')))if(wanted.has(r.id))city[r.id]=r
 for await(const r of lines(join(raw,'ontario.ndjson')))if(scope[r.id])osm[r.id]=r
 for await(const r of lines(join(stage,'ontario-decisions.ndjson')))if(scope[r.key])matches[r.key]=r
 const approved=[]
 for await(const {members} of lines(join(stage,'groups.ndjson.gz'),true)){
  for(const k of members)if(scope[k]){
   assert.deepEqual(members.toSorted(),[k,scope[k].id].sort(),'changed review group')
   approved.push(decide(city[scope[k].id],osm[k],matches[k]))
  }
 }
 assert.equal(approved.length,Object.keys(scope).length)
 writeFileSync(join(stage,'owner-decisions.json'),JSON.stringify(approved,null,2))
 console.log(approved.map(r=>[r.id,r.alias,r.attributes.type,r.attributes.unitCount,r.unresolved]))
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))await run(...process.argv.slice(2))
