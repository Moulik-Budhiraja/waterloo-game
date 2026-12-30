// Node 24 from source. Optional existing external cache directory for both city queries.
import {existsSync,readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import proj4 from 'proj4'
import {data,plan,phys} from '../../../../tests/world.mjs'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {edgeFrame} from '../../../../src/layout.ts'
import {homeEntries} from '../../../../src/city-homes.ts'
import {local,inRing,insideWorld,winding,distSq} from '../../../../src/geo.ts'
const rows=[...readBuildings('.',true).rows()]
const counts=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
const detached=rows.filter(r=>r.attributes.type==='detached')
const two=detached.filter(r=>r.attributes.storeys===2)
const legacy=new Map(rows.map(r=>[r.attributes.legacy,r.attributes]))
// Diagnostic screen only. Include every intersecting era even if its bounds extend outside the brief.
const candidate=two.filter(({attributes:a})=>{
 if(a.year!=null)return a.year>=1960&&a.year<=1989
 const span=a.era.match(/^(\d{4})-(\d{4})$/)
 return !span||+span[1]<=1989&&+span[2]>=1960
})
console.log(data.date,data.blocks.length,rows.length,counts(rows,r=>r.city),detached.length,two.length,counts(two,r=>r.attributes.era),
 rows.filter(r=>/colonial|gambrel/i.test(r.attributes.style)).length,load().filter(i=>i.deps.includes('house-colonial-revival')).map(i=>i.id))
console.log('screen',candidate.length,counts(candidate,r=>r.attributes.year),counts(candidate,r=>r.attributes.roof),counts(candidate,r=>r.attributes.cladding))
const screenIds=new Set(candidate.map(r=>r.attributes.legacy))
const screened=plan.layouts.filter(l=>screenIds.has(l.b.id))
console.log('Anchor inside',candidate.filter(r=>insideWorld(...r.anchor)).length)
console.log('Layout screen, fitted front, garage field, wing, portal, form',screened.length,
 screened.filter(l=>l.b.city?.front).length,screened.filter(l=>l.b.city?.garage).length,
 screened.filter(l=>l.b.city?.wing).length,screened.filter(l=>l.doors.length).length,
 counts(screened,l=>!l.b.city?.form?'other':l.b.city.form.hip?'hip':'gable'))
const round=n=>+n.toFixed(3)
const probe=([x,z])=>{
 const y=phys.height(x,z)
 return [x,z,round(y),phys.blocked(x,y+.2,z),phys.wet(x,z)]
}
const l=plan.layouts.find(l=>l.b.id===220675428),b=l.b
console.log('control',b,l.doors.length,round(Math.abs(winding(b.p))),probe([-631.05,713.28]))
for(const ring of [b.city.wing.main,b.city.wing.p]){
 for(const e of edgeFrame(ring))for(const d of homeEntries(b,e)){
  console.log('entry',e.length,e.yaw,d,probe(local(e.x,e.z,e.yaw,d.x,0)))
 }
}
for(const [i,s] of data.streets.entries())if(i===5350||s.type==='approach'&&s.p.some(([x,z])=>Math.hypot(x+625.5,z-704.96)<3)){
 console.log(i,s.w,s.surface,s.p.map(probe),round(s.p.slice(1).reduce((t,[x,z],i)=>t+Math.hypot(s.p[i][0]-x,s.p[i][1]-z),0)))
}
console.log('walk',data.streets[2234].w,data.streets[2234].p.slice(11,13))
if(!process.argv[2])process.exit(0)
const dir=realpathSync(process.argv[2])
if((dir+sep).startsWith(realpathSync('.')+sep))throw Error('Pass an external directory')
const base='https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/'
const k=s=>'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'+s+'/FeatureServer/0'
for(const [name,url,where,outFields,outSR] of [
 ['civic',base+5,"CIVIC_ADDR LIKE '% SHAKESPEARE DR' OR CIVIC_ADDR LIKE '% CRAIGLEITH DR' OR CIVIC_ADDR IN ('552 LEE AVE','552 LEE DR','498 COLONIAL DR','106 THORNDALE PL','110 JOHN ST W','222 STANLEY DR','29 SPRING ST W','500 COLONIAL DR')",'CIVIC_ADDR,OBJECTID',4326],
 ['kh',k('Building_Outlines'),"LOCATION LIKE '% WESTHEIGHTS DR' OR LOCATION LIKE '% COUNTRY HILL DR' OR LOCATION LIKE '% FOREST HEIGHTS%' OR LOCATION LIKE '% RITTENHOUSE RD'",'BUILDINGID,LOCATION,STATUS,SUBCATEGORY,YEAR_BUILT,YEAR_BUILT_DESC,STORIES,MAIN_PROPERTYUNITID',26917],
 ['sw',k('Sidewalks'),"STREET IN ('WESTHEIGHTS DR','COUNTRY HILL DR','RITTENHOUSE RD')",'ACTIVETRANSPORTID,STREET,WIDTH_M,STATUS,SUBCATEGORY',26917]
]){
 const file=join(dir,name+'.json')
 if(existsSync(file))continue
 const uri=url+'/query?'+new URLSearchParams({where,outFields,outSR,f:'json'})
 console.log(uri)
 const response=await fetch(uri)
 if(!response.ok)throw Error(name+' HTTP '+response.status)
 const result=await response.json()
 if(!Array.isArray(result.features)||result.exceededTransferLimit)throw Error('Incomplete survey '+uri)
 writeFileSync(file,JSON.stringify(result),{flag:'wx'})
}
function read(n){
 const result=JSON.parse(readFileSync(join(dir,n+'.json')))
 if(!Array.isArray(result.features)||result.exceededTransferLimit)throw Error('Invalid cached survey '+n)
 return result.features
}
const hit=p=>plan.layouts.filter(({b})=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h)))
const civic=read('civic').map(({attributes:a,geometry:g})=>{
 const p=point(g.x,g.y),matches=hit(p),id=matches.length===1?matches[0].b.id:null
 const r=legacy.get(id),inside=insideWorld(...p)
 if(!/SHAKESPEARE|CRAIGLEITH/.test(a.CIVIC_ADDR)||/^264 SHA|^312 CRA|^367 CRA/.test(a.CIVIC_ADDR))
 console.log(a.CIVIC_ADDR,a.OBJECTID,p,inside,id,r?.style,r?.storeys,r?.year,r?.era,matches[0]?.b.city?.form?.hip)
 return {street:a.CIVIC_ADDR.split(' ')[1],id,inside,r}
})
for(const street of ['SHAKESPEARE','CRAIGLEITH']){
 const a=civic.filter(r=>r.street===street)
 const h=a.filter(r=>r.inside&&r.id)
 const ids=new Set(h.map(r=>r.id))
 console.log(street,a.length,a.filter(r=>r.inside).length,h.length,ids.size,candidate.filter(r=>ids.has(r.attributes.legacy)).length)
}
const buildings=read('kh'),walks=read('sw')
const ll=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const houses=buildings.filter(({attributes:a})=>a.STATUS==='ACTIVE'&&a.SUBCATEGORY==='SINGLE/SEMI/DUPLEX')
const sample=houses.filter(({attributes:a})=>a.STORIES===2&&a.YEAR_BUILT>=1960&&a.YEAR_BUILT<=1989)
console.log('Kitchener',buildings.length,walks.length,houses.length,sample.length,new Set(sample.map(f=>f.attributes.BUILDINGID)).size,counts(sample,f=>f.attributes.YEAR_BUILT_DESC))
let inside=0,matched=0,checked=0
for(const street of ['WESTHEIGHTS DR','COUNTRY HILL DR','RITTENHOUSE RD']){
 const lines=walks.filter(({attributes:a})=>a.STATUS==='ACTIVE'&&a.STREET===street&&a.SUBCATEGORY==='SIDEWALK')
 .flatMap(f=>f.geometry.paths.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b,f.attributes.WIDTH_M])))
 const on=f=>f.attributes.LOCATION.endsWith(' '+street)
 console.log(street,houses.filter(on).length,sample.filter(on).length,lines.length)
 for(const {attributes:a,geometry:g} of sample.filter(on)){
  checked++
  const r=g.rings[0]
  const box=[0,1].map(k=>r.map(p=>p[k])).map(t=>(Math.min(...t)+Math.max(...t))/2)
  const p=point(...ll.forward(box))
  if(insideWorld(...p))inside++
  if(hit(p).length)matched++
  if(![2041323,2046156,2048331].includes(a.BUILDINGID))continue
  const distance=([u,v])=>Math.min(...r.map(q=>distSq(...q,u,v)))
  if(!lines.length)throw Error('No active sidewalk on '+street)
  const line=lines.reduce((x,y)=>distance(x)<=distance(y)?x:y)
  const [[x,z],[u,v],width]=line
  const along=r.map(([i,j])=>((i-x)*(u-x)+(j-z)*(v-z))/Math.hypot(u-x,v-z))
  console.log(a.LOCATION,a.BUILDINGID,a.YEAR_BUILT,box.map(Math.round),p,round(Math.abs(winding(r))),
   round(Math.max(...along)-Math.min(...along)),round(Math.sqrt(distance(line))),width)
 }
}
if(checked!==sample.length)throw Error('Review unmatched street names')
console.log('Kitchener inside, matched',inside,matched)
