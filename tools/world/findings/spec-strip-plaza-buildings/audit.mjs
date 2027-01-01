// Run at source root. --live repeats the municipal controls. --inventory prints migration readers.
import {readFileSync,globSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import proj4 from 'proj4'
import {load} from '../../wishlist.mjs'
import {data,plan,phys,ground,where,site} from '../../../../tests/world.mjs'
import {eastBays,northRow,westRow} from '../../../../src/plaza.ts'
import {backRow} from '../../../../src/shops-plan.ts'
import {eastEnd} from '../../../../src/shops-east-plan.ts'
import {westEnd} from '../../../../src/shops-west-plan.ts'
import {courtTenants} from '../../../../src/city-court-plan.ts'
import {universityTenants} from '../../../../src/city-university-plan.ts'
import {local,midpoint,insideWorld,winding,distSq,inRing,segments} from '../../../../src/geo.ts'
import {point} from '../../../elevation.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'
const rounded=x=>+x.toFixed(3), xy=p=>p.map(rounded)
const classified=new Map()
for(const path of globSync('public/assets/things/building-classification/placements/footprints/*_*.json')){
 for(const r of parse(readFileSync(path)).rows)classified.set(r.id,r.attributes)
}
const retail=[...classified.values()].filter(a=>a.type==='retail')
const shops=plan.layouts.filter(l=>l.b.shop)
const groups={
 '160':eastBays.concat(eastEnd.filter(t=>t.style==='end')),
 '10769':backRow,north:northRow,west:westRow,'140':universityTenants,'150':courtTenants,
 'Westmount':westEnd.filter(t=>t.style==='market')
}
const used=new Set()
console.log('snapshot',data.date,data.blocks.length,'classified',classified.size,'retail',retail.length,
 'shops',shops.length,'doors',shops.flatMap(l=>l.doors).length)
for(const [key,rows] of Object.entries(groups)){
 const units=rows.map(({id})=>where(id))
 for(const l of units){
  if(!l||used.has(l.b.id))throw Error('Missing or duplicated lease')
  used.add(l.b.id)
 }
 const doors=units.flatMap(l=>l.doors),widths=doors.map(d=>d.w)
 const conflicts=units.filter(l=>l.b.levels===1&&retail.some(a=>a.legacy===l.b.id&&a.storeys===2&&a.basis.storeys.reason==='Enclosure fallback'))
 console.log(key,units.length,doors.length,conflicts.length,'width range',Math.min(...widths),Math.max(...widths),
  'area',rounded(units.reduce((n,l)=>n+Math.abs(winding(l.b.p)),0)),'m²')
 if(process.argv.includes('--units'))for(const l of units)console.log(l.b.id,l.b.shop,l.doors.map(d=>[d.edge,rounded(l.edges[d.edge].length),...xy([d.x,d.z]),d.w]))
}
const adopted=shops.filter(l=>used.has(l.b.id))
console.log('total',used.size,adopted.flatMap(l=>l.doors).length,'remaining',shops.length-used.size,
 shops.filter(l=>!used.has(l.b.id)).flatMap(l=>l.doors).length)
console.log('unlabelled single-storey retail candidates',retail.filter(a=>a.storeys===1&&!shops.some(l=>l.b.id===a.legacy)).map(a=>a.legacy))
const deps=load().filter(x=>x.deps.includes('strip-plaza-buildings')).map(x=>x.id)
console.log('consumers',deps.length,deps)
const parking=data.areas.filter(a=>a.type==='parking')
const aisles=data.streets.filter(a=>a.type==='aisle')
// Point samples using a large car's half-width only. No swept turn or driver claim.
for(const i of [223,225,227,833]){
 const {p,w,type}=data.streets[i]
 let count=0,blocked=0
 for(let j=1;j<p.length;j++){
  const [x,z]=p[j-1],[u,v]=p[j],n=Math.ceil(Math.hypot(u-x,v-z)/.1)
  for(let k=0;k<=n;k++){
   const a=x+(u-x)*k/n,b=z+(v-z)*k/n,y=phys.height(a,b)
   count++
   if(phys.blocked(a,y+.2,b,.965,1.812)||phys.wet(a,b))blocked++
  }
 }
 console.log('street',i,type,w,p,count,blocked)
}
const nuri=where(39606026).doors[0]
const [nx,nz]=local(nuri.x,nuri.z,nuri.yaw,0,6)
for(const {parking:car} of site.cars){
 if(!car)continue
 for(const wall of car.walls){
  const distance=Math.sqrt(distSq(nx,nz,wall.a,wall.b))
  if(distance<wall.r+.29)console.log('car wall within walker radius',car.key,distance,wall.r)
 }
}
function probe([x,z]){
 const y=phys.height(x,z)
 const hits=parking.filter(a=>inRing(x,z,a.p)&&!a.holes?.some(h=>inRing(x,z,h)))
 const nearest=Math.sqrt(Math.min(...aisles.flatMap(a=>[...segments(a.p,false)].map(([p,q])=>distSq(x,z,p,q)))))
 return [...xy([x,z,y]),ground.surface(x,z),phys.blocked(x,y,z),hits.length,rounded(nearest)]
}
console.log('parking polygons, aisle lines',parking.length,aisles.length)
for(const id of [39606026,13336950045,39606043]){
 const l=where(id),d=l.doors[0]
 console.log(id,l.b.shop,'doors',l.doors.map(d=>[...xy([d.x,d.z,d.yaw,d.t,l.edges[d.edge].length]),d.w]),'base',l.b.base)
 console.log('offset, x z height, surface, blocked, parking count, nearest aisle m')
 for(const v of [2.4,6,10,-22,-24])console.log(v,probe(local(d.x,d.z,d.yaw,0,v)))
}
if(process.argv.includes('--live')){
 const get=url=>{
  const res=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40',url]))
  if(res.error||res.exceededTransferLimit)throw Error(JSON.stringify(res.error??'truncated'))
  return res.features
 }
 const k='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/'
 const query=(layer,args)=>get(k+layer+'/FeatureServer/0/query?'+new URLSearchParams({f:'json',outSR:4326,...args}))
 const where='PARCELID=50018270'
 const addr=query('Addresses',{where,outFields:'UNIT,STATUS'})
 console.log('address points',addr.length,'active units',addr.filter(a=>a.attributes.STATUS==='ACTIVE'&&a.attributes.UNIT).length,
 'unique positions',new Set(addr.map(a=>JSON.stringify(a.geometry))).size)
 for(const {attributes:a} of query('Building_Permits',{where,outFields:'PERMITNO,ISSUE_YEAR,PERMIT_STATUS,PERMIT_DESCRIPTION',returnGeometry:false})){
  if(['18132442','19119966','19133464','20117465','24129993'].includes(a.PERMITNO))console.log(a)
 }
 for(const {attributes:a,geometry:g} of query('Building_Outlines',{geometry:'-80.43165,43.45512,-80.42875,43.45710',geometryType:'esriGeometryEnvelope',inSR:4326,outFields:'BUILDINGID,STORIES,YEAR_BUILT,Shape__Area,STATUS'})){
  if(![2075446,2157334].includes(a.BUILDINGID))continue
  const ring=g.rings[0].map(p=>point(...p))
  console.log(a,midpoint(ring),ring.some(p=>insideWorld(...p)),'mapped game blocks',data.blocks.filter(b=>inRing(...midpoint(b.p),ring)).length)
 }
 const utm=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
 const world=p=>point(...utm.inverse(p))
 for(const {attributes:a,geometry:g} of get('https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query?objectIds=10769,15635,29235&outFields=OBJECTID,UPDATE_DATE&outSR=26917&f=json')){
  const ring=g.rings[0].map(world)
  const within=shops.filter(l=>inRing(...midpoint(l.b.p),ring))
  console.log(a.OBJECTID,new Date(a.UPDATE_DATE).toISOString(),rounded(Math.abs(winding(ring))),within.length,within.map(l=>l.b.shop))
 }
 for(const [i,j] of [[795,1025],[954,1186],[1120,856],[864,1262],[814,804],[780,770],[990,566]]){
  console.log('ortho',i,j,probe(world([537220+i*.2,4813550-j*.2])))
 }
}
if(process.argv.includes('--osm')){
 const query=data=>{
  const result=JSON.parse(execFileSync('curl',['-fsSG','--max-time','75','https://overpass.openstreetmap.fr/api/interpreter','--data-urlencode','data='+data],{maxBuffer:4000000}))
  if(result.remark)throw Error(result.remark)
  return result
 }
 const census=query('[out:json][timeout:55];area(3602062153)->.k;area(3602062154)->.w;.k out ids;nwr[landuse=retail](area.k);out count;out tags center;.w out ids;nwr[landuse=retail](area.w);out count;out tags center;')
 const shapes=census.elements.filter(e=>e.center)
 console.log(census.osm3s,census.elements.filter(e=>e.type==='count').map(e=>e.tags),new Set(shapes.map(e=>e.type+'/'+e.id)).size)
 const controls=shapes.filter(e=>insideWorld(...point(e.center.lon,e.center.lat))||e.id===171252628)
 if(controls.some(e=>e.type!=='way'))throw Error('Review relation geometry')
 const rings=query('[out:json][timeout:40];way(id:'+controls.map(e=>e.id).join(',')+');out geom;')
 for(const e of rings.elements){
  const ring=e.geometry.map(({lat,lon})=>point(lon,lat))
  const bs=data.blocks.filter(b=>inRing(...midpoint(b.p),ring))
  console.log(e.id,e.tags.name,bs.length,bs.filter(b=>b.shop).length,bs.filter(b=>!used.has(b.id)).map(b=>b.name||b.id))
 }
}
if(process.argv.includes('--inventory')){
 const paths=globSync('{src,tests,tools}/**/*.{mjs,js,ts,py}').sort()
 for(const path of paths){
  if(path.includes('/spec-strip-plaza-buildings/'))continue
  if(/\b(shops|plaza|storefront|courtTenants|westEnd|marketUnits|northRow|northArcadeLimit|eastObstacles|marketPosts|retailEntries|currentTenant|backRow|Architecture|shopProps|gradeShops|surveyShops|shopNotices|diningWalk|doorGlass|CitySkyline|shopGlass|39606026|13336950045)\b/.test(readFileSync(path,'utf8')))console.log('reader',path)
 }
}
if(process.argv.includes('--glass')){
 // Compare the legacy material predicate with the current kit on identical geometry.
 const {MeshLambertMaterial}=await import('three')
 const {Architecture}=await import('../../../../src/buildings.ts')
 const arch=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:{sign(){}}})
 for(const near of [true,false]){
  let old=0,actual=0,off=0
  for(const l of adopted){
   const {group}=arch.make(l,near)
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
   for(const mesh of group.children)mesh.geometry?.dispose()
  }
  console.log('glass projected doors', {near,old,actual,off})
 }
}
