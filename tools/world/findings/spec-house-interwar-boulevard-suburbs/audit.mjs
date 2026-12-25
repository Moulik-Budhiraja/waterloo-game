// Run from source with Node 24. Pass an existing external directory to cache
// public responses. Remove or rename the cache to survey a new city revision.
import {existsSync,readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import proj4 from 'proj4'
import {point} from '../../../elevation.mjs'
import {insideWorld,inRing,distSq,winding} from '../../../../src/geo.ts'
import {plan,data} from '../../../../tests/world.mjs'
import {readBuildings} from '../../../things/building-classification/survey.mjs'
import {load} from '../../wishlist.mjs'
const dir=realpathSync(process.argv[2])
if((dir+sep).startsWith(realpathSync('.')+sep))throw Error('Use an external directory')
async function query(name,url,where,outFields,outSR){
 const file=join(dir,name+'.json')
 const uri=url+'/query?'+new URLSearchParams({where,outFields,outSR,f:'json'})
 if(!existsSync(file)){
  const r=await fetch(uri)
  if(!r.ok)throw Error(String(r.status))
  const j=await r.json()
  if(!j.features||j.exceededTransferLimit)throw Error('Incomplete '+uri)
  writeFileSync(file,JSON.stringify(j))
 }
 const j=JSON.parse(readFileSync(file))
 if(!j.features||j.exceededTransferLimit)throw Error('Incomplete '+file)
 return j.features
}
const api=n=>'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'+n+'/FeatureServer/0'
const streets=['CRESCENT ST','DANE ST','ONWARD AVE','PANDORA AVE N','PANDORA AVE S','PANDORA CRES','QUEENS BLVD']
const buildings=await query('outlines',api('Building_Outlines'),['QUEEN% BLVD','ONWARD AVE','CRESCENT ST','DANE ST','PANDORA AVE','PANDORA CRES'].map(s=>"LOCATION LIKE '% "+s+"%'").join(' OR '),'BUILDINGID,LOCATION,STATUS,SUBCATEGORY,YEAR_BUILT,YEAR_BUILT_DESC,STORIES,MAIN_PROPERTYUNITID',26917)
const walks=await query('walks',api('Sidewalks'),"STREET IN ('"+streets.join("','")+"')",'ACTIVETRANSPORTID,STREET,WIDTH_M,STATUS,SUBCATEGORY',26917)
const controls=await query('controls','https://gis.waterloo.ca/maps/rest/services/Public/Public_Operations/MapServer/5',
 "CIVIC_ADDR IN ('110 JOHN ST W','156 JOHN ST W','147 AVONDALE AVE S','116 ALBERT ST')",'CIVIC_ADDR,OBJECTID',4326)
const rows=[...readBuildings('.',true).rows()]
const count=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
const hits=p=>plan.layouts.filter(({b})=>inRing(...p,b.p)&&!b.holes?.some(h=>inRing(...p,h))).map(l=>l.b.id)
console.log(data.date,data.blocks.length,count(rows,r=>r.city),rows.filter(r=>/interwar|tudor|georgian|dutch|bungalow/i.test(r.attributes.style)).length,
 data.streets.filter(s=>/Onward Avenue|Dane Street|Crescent Street|Pandora (Avenue|Crescent)|Queen.?s Boulevard/i.test(s.name)).length,
 load().filter(i=>i.deps.includes('house-interwar-boulevard-suburbs')).map(i=>i.id))
for(const {attributes:a,geometry:g} of controls){
 const p=point(g.x,g.y)
 console.log(a.CIVIC_ADDR,p,insideWorld(...p),hits(p))
}
const ll=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const active=buildings.filter(f=>f.attributes.STATUS==='ACTIVE')
const homes=active.filter(f=>f.attributes.SUBCATEGORY==='SINGLE/SEMI/DUPLEX')
const garages=active.filter(f=>f.attributes.SUBCATEGORY==='GARAGE')
const period=homes.filter(({attributes:a})=>a.YEAR_BUILT>=1920&&a.YEAR_BUILT<=1940)
const round=n=>+n.toFixed(2)
function median(values){
 if(!values.length)return null
 const sorted=values.toSorted((a,b)=>a-b)
 const mid=Math.floor(sorted.length/2)
 return round((sorted[mid]+sorted[Math.floor((sorted.length-1)/2)])/2)
}
function vertexGap(a,b){
 return Math.sqrt(Math.min(...a.flatMap(v=>b.slice(1).map((end,i)=>distSq(...v,b[i],end)))))
}
console.log('Survey',buildings.length,walks.length,homes.length,period.length,garages.length,
 count(period,f=>f.attributes.YEAR_BUILT_DESC),count(period,f=>f.attributes.STORIES),
 count(period.filter(f=>[1920,1940].includes(f.attributes.YEAR_BUILT)),f=>f.attributes.YEAR_BUILT))
const heritage=[0,1,2].flatMap(i=>JSON.parse(readFileSync('public/assets/things/kitchener-heritage-districts/'+i+'.json'))).map(h=>h.raw)
console.log('Heritage',heritage.length,heritage.filter(h=>streets.some(s=>h.HERITAGE_ADDRESS?.endsWith(' '+s))).map(h=>[h.HERITAGE_ADDRESS,h.YEAR_BUILT,h.STYLE,/TUDOR/.test(h.HERITAGE_ATTRIBUTES)]))
console.log('Unique',new Set(period.map(f=>f.attributes.BUILDINGID)).size)
let live=0,matched=0
for(const street of streets){
 const on=f=>f.attributes.LOCATION.split(' ').slice(1).join(' ')===street
 const lines=walks.filter(({attributes:a})=>a.STATUS==='ACTIVE'&&a.SUBCATEGORY==='SIDEWALK'&&a.STREET===street)
  .flatMap(f=>f.geometry.paths.flatMap(p=>p.slice(1).map((b,i)=>[p[i],b])))
 const spans=[],gaps=[]
 for(const {attributes:a,geometry:g} of period.filter(on)){
  const ring=g.rings[0]
  const box=[0,1].map(k=>ring.map(p=>p[k])).map(s=>(Math.min(...s)+Math.max(...s))/2)
  const p=point(...ll.forward(box))
  if(insideWorld(...p))live++
  if(hits(p).length)matched++
  if(!lines.length)throw Error(street)
  const distance=([u,v])=>Math.min(...ring.map(r=>distSq(...r,u,v)))
  const segment=lines.reduce((x,y)=>distance(x)<=distance(y)?x:y)
  const [[x,z],[u,v]]=segment
  const along=ring.map(([i,j])=>((i-x)*(u-x)+(j-z)*(v-z))/Math.hypot(u-x,v-z))
  const span=Math.max(...along)-Math.min(...along),gap=Math.sqrt(distance(segment))
  spans.push(span);gaps.push(gap)
  const garage=garages.filter(f=>a.MAIN_PROPERTYUNITID!=null&&f.attributes.MAIN_PROPERTYUNITID===a.MAIN_PROPERTYUNITID)
   .map(f=>{
    const other=f.geometry.rings[0]
    const gap=Math.min(vertexGap(ring,other),vertexGap(other,ring))
    return {id:f.attributes.BUILDINGID,year:f.attributes.YEAR_BUILT,gap:+gap.toFixed(6)}
   })
  if(a.BUILDINGID===2024051){
   console.log('834',round(Math.abs(winding(ring))),ring.slice(1).map(([x,y],i)=>round(Math.hypot(x-ring[i][0],y-ring[i][1]))),
    active.filter(f=>f.attributes.MAIN_PROPERTYUNITID===a.MAIN_PROPERTYUNITID).map(f=>f.attributes.SUBCATEGORY))
  }
  if(garage.length||[2024051,2020182,2021093,2015431,2020249].includes(a.BUILDINGID))
   console.log(a.LOCATION,a.BUILDINGID,a.YEAR_BUILT,a.STORIES,box.map(Math.round),p,round(span),round(gap),garage)
 }
 console.log(street,homes.filter(on).length,spans.length,median(spans),median(gaps))
}
console.log('Inside / matched',live,matched)
