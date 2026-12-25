// Run from source. Optional --live rechecks public metadata and counts. --inventory lists all migration candidates.
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const read=p=>JSON.parse(readFileSync(p))
const count=(rows,key)=>Object.fromEntries(Object.entries(Object.groupBy(rows,key)).sort().map(([k,a])=>[k,a.length]))
const c=read('public/assets/campus.json'),areas=c.areas.filter(a=>a.type==='parking'),banks=c.parking
const ids=new Set(banks.map(r=>r.lot))
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>read('design/wishlist/'+f)).filter(x=>x.deps?.includes('surface-parking-lots')).map(x=>x.id).sort()
const tags={
  direct:/stalls\.ts|\bpopulate\(|\.parking\b|\bParkingBank\b|tatham-lot|lotFixture|streets-lot|clinicRows|\.cars\b|\.parked\b|\.moved\b|type===['"]parking/,
  map:/campus\.json|streetPlan|ground\.bin|cover\.bin|streets-paint|\.areas\b|\.lot\b|parking_aisle|world-streaming/,
  shared:/world\.mjs|motors\.ts|driving\.ts|streets\.ts|traffic\.ts|site\.ts|aerial\.ts|physics\.ts|terrain\.ts|localStorage|sessionStorage/,
  qa:/[?]qa\b|walk\.(?:go|update|render|info|chase|groundQA|freeze)|#scene|#loading/
}
const inventory={}
for(const dir of ['src','tests','tools'])for(const f of readdirSync(dir,{recursive:true}).sort()){
 if(!/\.(?:[cm]?js|ts|py|sh)$/.test(f)||/claim|secret|spec-surface-parking-lots/.test(f))continue
 const path=dir+'/'+f,s=readFileSync(path,'utf8')
 const kinds=Object.keys(tags).filter(k=>tags[k].test(s))
 if(kinds.length)inventory[path]=kinds
}
const result={date:c.date,areas:areas.length,surface:count(areas,a=>a.surface),holes:areas.filter(a=>a.holes?.length).length,
 aisles:c.streets.filter(s=>s.type==='aisle').length,banks:banks.length,lotKeys:ids.size,unmatched:areas.filter(a=>!ids.has(a.lot)).length,
 rows:count(banks,b=>b.parallel?'parallel':b.skew?'skew':'square'),colours:count(banks,b=>b.color??'default'),paired:banks.filter(b=>b.paired).length,
 slots:banks.reduce((n,b)=>n+b.n*(b.paired?2:1),0),...Object.fromEntries(['skip','hatch','access'].map(k=>[k,banks.reduce((n,b)=>n+(b[k]?.length??0),0)])),
 files:count(Object.keys(inventory),k=>k.split('/')[0]),consumers:consumers.length,ids:consumers}
if(process.argv.includes('--inventory'))result.inventory=inventory
const query='[out:json][timeout:55];area(3602062154)->.w;area(3602062153)->.k;.w out ids;nwr[amenity=parking](area.w);out count;out tags center;.k out ids;nwr[amenity=parking](area.k);out count;out tags center;'
const get=(url,args)=>JSON.parse(execFileSync('curl',['-fsSG','--max-time','75',url,...Object.entries(args).flatMap(([k,v])=>['--data-urlencode',k+'='+v])],{maxBuffer:16000000}))
if(process.argv.includes('--live')||process.argv[2]==='--snapshot'){
 const fromDisk=process.argv[2]==='--snapshot'
 const osm=fromDisk?read(process.argv[3]+'/osm.json'):get('https://overpass.openstreetmap.fr/api/interpreter',{data:query})
 assert(!osm.remark)
 const groups={},seen=new Set(),duplicates=[],unique=new Set()
 let group
 for(const e of osm.elements){
  if(e.type==='area')group=groups[e.id]={rows:[]}
  else if(e.type==='count')group.totals=e.tags
  else {
   group.rows.push(e)
   const key=e.type+'/'+e.id
   if(e.type!=='node'&&(!e.tags.parking||e.tags.parking==='surface'))unique.add(key)
   if(seen.has(key))duplicates.push(key)
   seen.add(key)
  }
 }
 result.osm={...osm.osm3s,duplicates,unique:unique.size}
 for(const id of [3602062154,3602062153]){
  const {rows,totals}=groups[id]
  assert.equal(rows.length,+totals.total)
  const poly=rows.filter(e=>e.type!=='node'),lots=poly.filter(e=>!e.tags.parking||e.tags.parking==='surface')
  result.osm[id]={totals,parking:count(poly,e=>e.tags.parking),candidates:lots.length,surface:count(lots,e=>e.tags.surface),
   access:count(lots,e=>e.tags.access),fee:count(lots,e=>e.tags.fee),disabled:lots.filter(e=>e.tags['capacity:disabled']).length}
 }
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS',w='https://services.arcgis.com/ZpeBVw5o1kjit7LT'
 for(const name of ['ParkingLots','Parking_Public_Lots','Parking_Features']){
  const url=(name==='ParkingLots'?w:k)+'/arcgis/rest/services/'+name+'/FeatureServer/0'
  const meta=fromDisk?read(process.argv[3]+'/'+name+'.meta'):get(url,{f:'json'})
  const data=fromDisk?read(process.argv[3]+'/'+name+'.json'):get(url+'/query',{where:'1=1',outFields:'*',returnGeometry:false,f:'json'})
  assert(!data.error&&!data.exceededTransferLimit)
  const rows=data.features.map(f=>f.attributes),active=rows.filter(r=>r.STATUS==='ACTIVE')
  result[name]={url,edit:new Date(meta.editingInfo.dataLastEditDate),total:rows.length,
   status:count(rows,r=>r.STATUS??r.CLASS),active:count(active,r=>name==='Parking_Features'?r.CATEGORY:r.SUBCATEGORY)}
  if(name==='Parking_Public_Lots'){
   const lots=active.filter(r=>r.SUBCATEGORY==='SURFACE LOT')
   result[name].surface={cost:count(lots,r=>r.PARKING_COST),numbers:lots.map(r=>r.LOT_NUMBER).filter(n=>n?.startsWith('LOT')).sort(),
    centres:lots.filter(r=>/COMMUNITY CENTRE|CC AND LIBRARY/.test(r.PARKING_FACILITY)).length}
  }
 }
}
console.log(JSON.stringify(result,null,2))
