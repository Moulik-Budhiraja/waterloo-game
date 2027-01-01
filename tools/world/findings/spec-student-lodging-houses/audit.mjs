// Run from source with Node 24. --live repeats aggregate municipal queries.
// Do not publish address strings, names or licence identifiers.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {project} from '../../../things/placement-data/geometry.mjs'
import {inRing,insideWorld,distSq} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {plan,data,phys,ground} from '../../../../tests/world.mjs'
import {homeEntries} from '../../../../src/city-homes.ts'
import {parse} from '../../../things/building-classification/pages.mjs'

const root='public/assets/things/building-classification/placements/footprints/'
const read=file=>parse(readFileSync(root+file))
const manifest=read('manifest.json'),all=new Map()
for(const cell of manifest.cells)for(const r of read(cell.file).rows)all.set(r.id,r)
const byId=new Map([...all.values()].map(r=>[r.attributes.legacy,r]))
const eligible=a=>['detached','semi','row'].includes(a.type)&&a.storeys>=1&&a.storeys<=3&&
  a.unitCount===1&&!a.collective&&a.condition==='standing'
const pool=[...all.values()].filter(r=>eligible(r.attributes))
const counts=(a,f)=>Object.fromEntries(Object.entries(Object.groupBy(a,f)).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>[k,v.length]))
console.log(manifest.revision,all.size,counts(pool,r=>r.city+'/'+r.attributes.type))
const control=plan.layouts.find(l=>l.b.id===220798626)
const b=control.b
console.log(data.date,data.blocks.length,data.blocks.filter(b=>b.city?.style==='home').length,
  b.id,b.city.front,b.h,b.levels,byId.get(b.id).attributes.area,byId.get(b.id).attributes.style,
  control.doors.length,control.edges.flatMap(e=>homeEntries(b,e)))
const [x,z]=[1149.97,-104.63],y=ground.at(x,z)
const closest=s=>Math.sqrt(Math.min(...s.p.slice(1).map((p,i)=>distSq(x,z,s.p[i],p))))
console.log('Start',insideWorld(x,z),y,phys.blocked(x,y+.14,z,.30,1.56))
console.log('Street',data.streets.filter(s=>closest(s)<12).map(s=>[s.type,s.name,closest(s),s.w]))
console.log('Outside',insideWorld(1312.10,-199.42),
  data.streets.filter(s=>s.type==='driveway'&&s.p.some(([x,z])=>Math.hypot(x-1312,z+199)<19)).length)
console.log('Consumers',load().filter(i=>i.deps.includes('student-lodging-houses')).map(i=>i.id))
if(process.argv.includes('--live'))survey()

function survey(){
  const get=url=>JSON.parse(execFileSync('curl',['-fsSL','--max-time','45',url],{encoding:'utf8',maxBuffer:4000000}))
  const base='https://gis.waterloo.ca/maps/rest/services/Public/Public_Amanda/MapServer/3/query?where=1%3D1&'
  const {count}=get(base+'returnCountOnly=true&f=json'),rows=[]
  assert.ok(Number.isSafeInteger(count)&&count>0)
  for(let n=0;n<count;n+=1000){
    const page=get(base+'outFields=ESRI_OID%2CSUBTYPE%2CSTATUSDESC%2CFOLDERNAME%2CLICNO&outSR=26917&orderByFields=ESRI_OID&resultOffset='+n+'&resultRecordCount=1000&f=json')
    assert.equal(page.spatialReference.wkid,26917)
    rows.push(...page.features)
  }
  assert.equal(rows.length,count)
  assert.equal(new Set(rows.map(x=>x.attributes.LICNO)).size,count)
  assert.ok(rows.every(x=>x.attributes.STATUSDESC==='Issued'))
  console.log('Issued',count)
  const join=new Map()
  for(const {attributes:r,geometry:g} of rows){
    if(!g)continue
    const [x,z]=project([g.x,g.y],'EPSG:26917').map(k=>k/100)
    const matches=data.blocks.filter(b=>inRing(x,z,b.p)&&!b.holes?.some(h=>inRing(x,z,h)))
    if(matches.length!==1)continue
    const id=matches[0].id
    if(!eligible(byId.get(id).attributes))continue
    if(!join.has(id))join.set(id,[])
    join.get(id).push(r.SUBTYPE)
  }
  const single=[...join].filter(([,l])=>l.length===1)
  const known=single.filter(([,l])=>/^Class [AB] - [456] Bedrooms$/.test(l[0]))
  console.log('Hits',join.size,'single',single.length,counts(single,([,l])=>l[0]))
  console.log('Screen',known.length,counts(known,([id])=>byId.get(id).attributes.type),counts(known,([id])=>byId.get(id).attributes.era))
  console.log('Control and outside',join.get(b.id),join.get(220798617))
  for(const key of ['FALLINGBROOK','HAVELOCK','GLEN FORREST','EZRA AV','BRICKER AV','LESTER ST']){
    const group=rows.filter(r=>r.attributes.FOLDERNAME.includes(key))
    console.log(key,group.length,group.filter(r=>/4 Bedrooms|5 Bedrooms/.test(r.attributes.SUBTYPE)).length)
  }
  const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Business_Licenses_Non_Temporary/FeatureServer/0'
  const types=get(k+'/query?where=1%3D1&outFields=LICENSE_TYPE&returnDistinctValues=true&returnGeometry=false&f=json')
  assert.ok(!types.exceededTransferLimit)
  console.log('Kitchener types, matching types',types.features.length,
    types.features.filter(r=>/lodg|hous|rental|room/i.test(r.attributes.LICENSE_TYPE)).length)
  const query=new URLSearchParams({where:"UPPER(LOCATION) LIKE '%DOON VALLEY%'",
    outFields:'CATEGORY,SUBCATEGORY,STORIES,SOURCE_DATE,STATUS,UNITS,YEAR_BUILT',returnGeometry:'false',f:'json'})
  const outlines=get('https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0/query?'+query)
  assert.ok(!outlines.exceededTransferLimit)
  const houses=outlines.features.map(f=>f.attributes).filter(r=>r.STATUS==='ACTIVE'&&
    r.CATEGORY==='RESIDENTIAL'&&r.SUBCATEGORY==='SINGLE/SEMI/DUPLEX')
  console.log('Doon Valley',outlines.features.length,houses.length,counts(houses,r=>r.STORIES),
    counts(houses,r=>r.UNITS),counts(houses,r=>r.SOURCE_DATE==null?'unknown':new Date(r.SOURCE_DATE).toISOString().slice(0,10)))
}
