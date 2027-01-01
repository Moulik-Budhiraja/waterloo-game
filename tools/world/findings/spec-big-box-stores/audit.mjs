// Node 24 from source. --live reads public maps. --snapshot DIR uses the same JSON responses offline.
import assert from 'node:assert/strict'
import {readFileSync,globSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import proj4 from 'proj4'
import {MeshLambertMaterial} from 'three'
import {data,plan,phys,ground,where} from '../../../../tests/world.mjs'
import {winding,inRing,distSq,insideWorld,local,segments} from '../../../../src/geo.ts'
import {Architecture} from '../../../../src/buildings.ts'
import {landing} from '../../../../src/travel.ts'
import {point} from '../../../elevation.mjs'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const shops=plan.layouts.filter(l=>l.b.shop),doors=shops.flatMap(l=>l.doors)
const area=b=>Math.abs(winding(b.p))-(b.holes??[]).reduce((n,r)=>n+Math.abs(winding(r)),0)
const round=n=>+n.toFixed(3)
const count=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
console.log(data.date,data.blocks.length,shops.length,doors.length,load().filter(i=>i.deps.includes('big-box-stores')).map(i=>i.id))
const read=p=>parse(readFileSync(p))
const classified=new Map()
for(const path of globSync('public/assets/things/building-classification/placements/footprints/*_*.json')){
 for(const r of read(path).rows)classified.set(r.id,r.attributes)
}
const retail=[...classified.values()].filter(a=>a.type==='retail')
console.log('retail',retail.length,'large',retail.filter(a=>where(a.legacy)&&area(where(a.legacy).b)>=2000).map(a=>[a.legacy,a.storeys,where(a.legacy).b.shop]))
const arch=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:{sign(){}}})
for(const near of [true,false]){
 let old=0,actual=0,off=0
 for(const l of shops){
  const {group,panels}=arch.make(l,near)
  const legacy=new Set(),current=new Set()
  for(const mesh of group.children){
   if(![arch.glazing,arch.displayGlass,arch.shopGlass.material].includes(mesh.material))continue
   const p=mesh.geometry.attributes.position
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
    if(y<l.b.base-.1||y>l.b.base+l.b.h+.12||Math.min(...l.edges.map(e=>distSq(x,z,e.a,e.b)))>4.625**2)off++
    for(const d of l.doors){
     const e=l.edges[d.edge]
     if(distSq(x,z,e.a,e.b)<.026){
      if(mesh.material===arch.glazing)legacy.add(d)
      current.add(d)
     }
    }
   }
  }
  old+=legacy.size
  actual+=current.size
  if(area(l.b)>700)console.log(l.b.id,round(area(l.b)),l.b.levels,l.b.base,l.b.h,legacy.size,current.size,panels.map(p=>p.single?'single':p.sliding?'slide':'pair'))
  for(const mesh of group.children)mesh.geometry?.dispose()
 }
 console.log('projected',{near,old,actual,off})
}
const parking=data.areas.filter(a=>a.type==='parking')
function probe([x,z]){
 const y=phys.height(x,z)
 const lots=parking.filter(a=>inRing(x,z,a.p)&&!a.holes?.some(h=>inRing(x,z,h))).map(a=>a.lot)
 const closest=data.streets.map((a,i)=>['service','aisle','foot'].includes(a.type)?[Math.sqrt(Math.min(...[...segments(a.p,false)].map(([p,q])=>distSq(x,z,p,q)))),i,a.type,a.w]:null).filter(Boolean).sort((a,b)=>a[0]-b[0])[0]
 return [[x,z,y].map(round),ground.surface(x,z),phys.blocked(x,y+.2,z),lots,[round(closest[0]),...closest.slice(1)]]
}
for(const id of [225058919,225058918]){
 const l=where(id)
 for(const d of l.doors){
  const p=local(d.x,d.z,d.yaw,0,10)
  console.log('door',d.edge,d.x,d.z,d.yaw,d.w,l.edges[d.edge].length,landing(phys,...p),probe(p))
 }
 for(const [i,e] of l.edges.entries())if(e.length>=9)console.log('edge',i,round(e.length),probe(local(e.x,e.z,e.yaw,0,6)))
}
const market=where(225058918),[g,h]=market.doors
console.log('separation',Math.hypot(g.x-h.x,g.z-h.z))
for(const i of [833,834,867,925,3381]){
 const s=data.streets[i]
 console.log('route',i,s.type,s.w,s.p)
}
const rear=market.edges[6]
for(const v of [6,10]){
 const p=local(rear.x,rear.z,rear.yaw,0,v)
 console.log('rear',v,p,rear.yaw,landing(phys,...p),market.b.base-phys.height(...p))
}
const lots=[155037326,155037329,...new Set(parking.filter(a=>[225058919,225058918].some(id=>where(id).doors.some(d=>inRing(...local(d.x,d.z,d.yaw,0,10),a.p)))).map(a=>a.lot))]
for(const lot of lots.filter(Number.isFinite)){
 const banks=data.parking.filter(b=>b.lot===lot)
 console.log('banks',lot,banks.length,banks.reduce((s,b)=>s+b.n*(b.paired?2:1),0),...['skip','hatch','access'].map(k=>banks.reduce((s,b)=>s+(b[k]?.length??0),0)))
}
const utm=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
for(const [u,v] of [[247,175],[310,90],[596,615],[326,90],[306,419]]){
 const p=point(...utm.inverse([537280+u/2.7,4812340-v/2.7]))
 console.log('ortho',u,v,probe(p),plan.at(...p)?.b.id)
}
if(process.argv.includes('--inventory'))for(const p of globSync('{src,tools,tests}/**/*.{mjs,ts,py,js}').sort()){
 if(!p.includes('/spec-big-box-stores/')&&/\b(22505891[89]|craftsId|craftsExterior|marketProps|marketFront|westEnd|shopGlass|displayGlass|retailEntries|currentTenant|westInterior|Architecture|StorefrontKit|shops|marketGable|craftPoint|shopProps|marketPosts)\b|T&T Supermarket|Michaels/.test(readFileSync(p,'utf8')))console.log('reader',p)
}
const ledger=readFileSync(new URL('leads.tsv',import.meta.url),'utf8').trimEnd().split('\n').slice(1).map(row=>row.split('\t'))
// Recheck the dated join against the actual world even when public services are offline.
const controls=new Set([2053310,2063506,2048290,2047470,2086975,2130611,31564,8847,27794])
assert.equal(new Set(ledger.map(row=>row[0]+'/'+row[1])).size,ledger.length)
for(const row of ledger){
 assert.equal(row.length,9)
 const x=+row[3],z=+row[4]
 assert(Number.isFinite(x)&&Number.isFinite(z))
 if(controls.has(+row[5])||insideWorld(x,z)){
  console.log('world join',row[1],x,z,insideWorld(x,z),plan.at(x,z)?.b.id,landing(phys,x,z)?.offset)
 }
}
for(const [city,entries] of Object.entries(Object.groupBy(ledger,row=>row[0]))){
 const candidates=entries.filter(row=>Number(row[6])>=2000)
 const unique=new Map(candidates.map(row=>[row[5],row[7]==='-'?'unknown':row[7]]))
 console.log('ledger',city,entries.length,'unmatched',entries.filter(row=>row[5]==='-').length,'large',candidates.length,unique.size,count([...unique.values()],v=>v),count(candidates,row=>row[2]))
}
const snap=process.argv[2]==='--snapshot'
function get(path,url,args){
 const r=snap?read(process.argv[3]+'/'+path):JSON.parse(execFileSync('curl',['-fsSG','--max-time','90',url,...Object.entries(args).flatMap(([k,v])=>['--data-urlencode',k+'='+v])],{maxBuffer:8e6}))
 if(r.error||r.remark||r.exceededTransferLimit)throw Error(JSON.stringify(r.error||r.remark||'truncated'))
 return r
}
if(snap||process.argv.includes('--live'))for(const num of [2062154,2062153]){
 const w=num===2062154
 const q='[out:json][timeout:70];area(360'+num+')->.city;nwr[shop~"^(supermarket|doityourself|department_store|electronics|furniture|wholesale|variety_store|craft|hardware|houseware|sports|outdoor|appliance|interior_decoration|home_improvement)$"](area.city);out meta center;'
 const result=get(num+'.json','https://overpass.openstreetmap.fr/api/interpreter',{data:q})
 const rows=result.elements,pts=rows.map(e=>e.center??e).map(p=>[p.lon,p.lat]),buildings=new Map()
 const layer=w?'https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3':'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0'
 for(let i=0;i<pts.length;i+=35){
  const params={f:'json',outSR:4326,inSR:4326,geometryType:'esriGeometryMultipoint',spatialRel:'esriSpatialRelIntersects',geometry:JSON.stringify({points:pts.slice(i,i+35)}),outFields:w?'OBJECTID,UPDATE_DATE,FIRE_STOREYS,FULL_STOREYS_MPAC,SHAPE.AREA':'BUILDINGID,STORIES,YEAR_BUILT,Shape__Area,STATUS'}
  if(w){
   const ids=get(num+'-'+i+'-ids.json',layer+'/query',{...params,returnIdsOnly:true}).objectIds
   if(!ids?.length)continue
   delete params.geometry
   params.objectIds=ids.join(',')
  }
  const {features}=get(num+'-'+i+'.geojson',layer+'/query',params)
  if(w&&features.length!==params.objectIds.split(',').length)throw Error('Missing building')
  for(const {attributes:a,geometry:g} of features)buildings.set(a.OBJECTID??a.BUILDINGID,{a,g})
 }
 const hits=rows.map((e,i)=>{
  const p=point(...pts[i])
  const matches=[...buildings].filter(([,b])=>b.g.rings.filter(r=>inRing(...pts[i],r)).length%2)
  const large=matches.filter(([,b])=>(b.a['SHAPE.AREA']??b.a.Shape__Area)>=2000)
  if(process.argv.includes('--table')){
   if(matches.length>1)throw Error('Reconcile multiple outlines for '+e.type+'/'+e.id)
   const [id,b]=matches[0]??[]
   console.log(['ROW',num,e.type+'/'+e.id,e.tags.shop,...p,id,b&&round(b.a['SHAPE.AREA']??b.a.Shape__Area),b?.a.STORIES??b?.a.FULL_STOREYS_MPAC,insideWorld(...p)?plan.at(...p)?.b.id:''].map(v=>v==null||v===''?'-':v).join('\t'))
  }
  if(insideWorld(...p)||large.length)console.log('lead',num,e.type,e.id,e.tags.shop,e.tags.name,p,insideWorld(...p),landing(phys,...p)?.offset,plan.at(...p)?.b.id,large.map(([id,b])=>[id,round(b.a['SHAPE.AREA']??b.a.Shape__Area),b.a.STORIES??b.a.FULL_STOREYS_MPAC]))
  return {e,large,matches,p}
 })
 const positives=hits.filter(h=>h.large.length),unique=new Map(positives.flatMap(h=>h.large))
 console.log(num,result.osm3s.timestamp_osm_base,rows.length,count(rows,e=>e.tags.shop),'matches',count(hits,h=>h.matches.length),'inside',hits.filter(h=>insideWorld(...h.p)).length,'large',positives.length,unique.size,count(positives,h=>h.e.tags.shop),count([...unique.values()],b=>b.a.STORIES??b.a.FULL_STOREYS_MPAC??'unknown'))
}
