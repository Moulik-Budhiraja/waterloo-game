// Run after survey.mjs. Arguments: V8 index, municipal districts GeoJSON, output ledger.
import {deserialize} from 'node:v8'
import {readFileSync,writeFileSync} from 'node:fs'
import {ring} from '../../../../src/things/placement-data/spatial.ts'
import {load} from '../../wishlist.mjs'
import assert from 'node:assert/strict'
const {objects:o,points,refs,digest}=deserialize(readFileSync(process.argv[2]))
const briefs=load().filter(x=>x.deps.includes('landmark-register'))
const keys=new Set(refs.flatMap(r=>r.keys))
const coords=ids=>ids.map(n=>points.get(n))
function paths(k,role='outer'){
 const pending=o.get(k).members.filter(([id,r])=>id.startsWith('way/')&&r===role).map(([id])=>o.get(id).members.slice())
 const result=[]
 while(pending.length){
  let line=pending.pop()
  while(line[0]!==line.at(-1)){
   const i=pending.findIndex(a=>a[0]===line.at(-1)||a.at(-1)===line.at(-1))
   assert(i>=0,k)
   const [next]=pending.splice(i,1)
   line=line.concat((next[0]===line.at(-1)?next:next.reverse()).slice(1))
  }
  result.push(line)
 }
 return result
}
const boundary=['relation/2062154','relation/2062153'].map(k=>coords(paths(k)[0]))
function cityAt(p){
 if(!p||p[0]<-80.7||p[0]>-80.36||p[1]<43.34||p[1]>43.56)return
 return ring(boundary[0],p)>=0?'Waterloo':ring(boundary[1],p)>=0?'Kitchener':undefined
}
const objects=[],areas=[],roads=[],groups=new Map()
const group=(k,id)=>{if(!groups.has(k))groups.set(k,new Set());groups.get(k).add(id)}
const get=k=>o.get(k)
const dist=(a,b)=>Math.hypot((a[0]-b[0])*80920,(a[1]-b[1])*111110)
const park=coords(get('way/216873421').members)
for(const [k,{tags:t,members:m,xy,v}] of o){
 const rel=k.startsWith('relation')
 if(rel&&(!m.every(([id,r])=>!['outer','inner'].includes(r)||o.has(id))||!['multipolygon','boundary'].includes(t.type)||t.boundary==='administrative'))continue
 const first=xy??points.get(rel?get(m.find(([s,r])=>r==='outer'&&s.startsWith('way/'))?.[0])?.members[0]:m[0])
 if(!first||first[0]<-80.7||first[0]>-80.36||first[1]<43.34||first[1]>43.56)continue
 if(t.highway&&t.name&&!xy&&!rel)roads.push([t.name,coords(m)])
 const closed=!xy&&(rel||m.length>=4&&m[0]===m.at(-1))
 const platform=t.public_transport==='platform'||t.railway==='platform'
 if((closed||platform&&!xy&&!rel)&&(!rel||m.some(([id,r])=>r==='outer')))areas.push({k,t,first,m,rel,platform})
 if(!(keys.has(k)||t.name||t.amenity||t.leisure||t.shop||t.office||t.healthcare||t.tourism))continue
 const city=cityAt(first)
 if(city||keys.has(k))objects.push({k,t,first,city,m,xy,closed,rel,v})
}
const selected=new Map()
for(const r of refs)for(const k of r.keys)group(k,r.item)
for(const [id,ids] of Object.entries({
 'laurier-quad-residences':[113027056,113045569,113045571,113045575],
 'laurier-seagram-drive-residences':[145078448,145078454],'laurier-king-street-residences':[253521058],
 'kiwanis-park-kitchener':[145007327],'grand-valley-institution':[280711696]
}))for(const n of ids)group('way/'+n,id)
group('way/132778101','integrated-health-building')
group('way/62299949','waterloo-public-square')
groups.get('node/6538626461').delete('waterloo-public-square')
groups.delete('node/8826690959')
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const wants=briefs.slice(0,247).map(b=>[b.id,' '+norm(b.want)+' '])
const premise=t=>t.shop||t.amenity||t.office||t.leisure||t.tourism||t.healthcare
const districts=JSON.parse(readFileSync(process.argv[3])).features
for(const f of districts){
 const k='district/'+f.properties.HERITAGEDISTRICTID
 group(k,'kitchener-heritage-districts')
 selected.set(k,{name:f.properties.HERITAGE_DISTRICT,city:'Kitchener',host:'relation/2062153',v:get('relation/2062153').v,
  geometry:f.geometry,tags:{},sources:[k]})
}
for(const a of objects){
 const {k,t,first,city,closed}=a
 if(!city)continue
 const name=t.name||''
 if(t.amenity==='fire_station'&&/^(Waterloo|Kitchener) Fire/.test(name))group(k,city.toLowerCase()+'-fire-stations')
 if(!keys.has(k)&&t.amenity==='school'&&name)group(k,/collegiate|high school|secondary|secondaire/i.test(name)?'kitchener-secondary-schools':
 /private|christian|academy|montessori|bilingual|mennonite|scholars/i.test(name)?'private-schools-and-trade-centres':'elementary-schools')
 if(!keys.has(k)&&t.amenity==='place_of_worship'&&name)group(k,'places-of-worship')
 if(closed&&city==='Kitchener'&&t.leisure==='pitch'&&!t.access?.match(/private|no/))group(k,'kitchener-sports-fields')
 if(closed&&ring(park,first)>=0&&['pitch','playground','skate_park','water_park'].includes(t.leisure))group(k,t.leisure==='pitch'&&t.sport!=='skateboard'?'waterloo-park-sports-fields':'waterloo-park-playgrounds-and-skatepark')
 if(!name||!premise(t))continue
 if(t.amenity==='school'||t.amenity==='place_of_worship')continue
 if(['clinic','doctors'].includes(t.amenity)||['clinic','doctor','diagnostic','centre'].includes(t.healthcare))group(k,'medical-clinics')
 if(['nursing_home'].includes(t.amenity)||t.social_facility==='nursing_home')group(k,'retirement-and-care-homes')
 if(t.landuse==='cemetery'||t.amenity==='grave_yard')group(k,'waterloo-cemeteries')
 if(['hotel','motel'].includes(t.tourism)&&city==='Kitchener')group(k,t.tourism==='hotel'?'kitchener-hotels':'kitchener-motel-strips')
 if(city==='Kitchener'&&t.amenity==='library'&&/Kitchener Public Library/.test(name))group(k,'kpl-community-branches')
 if(city==='Kitchener'&&t.amenity==='community_centre'&&/Community Cent/.test(name))group(k,'kitchener-community-centres')
 if(t.amenity==='cinema'&&city==='Kitchener')group(k,'kitchener-cinemas')
 const street=t['addr:street']||'',num=parseInt(t['addr:housenumber'])
 if(street==='University Avenue West'&&num>=158&&num<=170)group(k,'university-shops-plaza')
 if(street==='The Boardwalk')group(k,'the-boardwalk-'+city.toLowerCase())
 if(street==='Belmont Avenue West'&&num>=500&&num<=750)group(k,'belmont-village')
 if(street.startsWith('King Street')&&num<=(street.endsWith('North')?100:150)&&city==='Waterloo'&&/North|South/.test(street))group(k,'uptown-king-street-frontages')
 if(street.startsWith('King Street')&&num<=450&&city==='Kitchener'&&/East|West/.test(street)){
  group(k,'downtown-kitchener-king-street-frontages')
  if(['restaurant','pub','bar'].includes(t.amenity))group(k,'downtown-kitchener-bars-and-restaurants')
 }
 if(street==='Weber Street North'&&num>=200&&num<=450)group(k,'weber-north-commercial-strip')
 if(street==='King Street North'&&num>=300&&num<=450)group(k,'king-north-midtown-strip')
 if(street==='Fairway Road South'&&t.shop)group(k,'fairway-road-power-centre')
 if(keys.has(k))continue
 const n=norm(name)
 if(n.length>6&&!/^(players|city hall|pioneer|boardwalk|the boardwalk|forest heights|laurel creek|university of waterloo|.* street .*|.* road .*)$/.test(n)&&!/^(tim hortons|starbucks|subway|shoppers drug mart|walmart|sobeys|freshco|zehrs|dollarama|canadian tire|mcdonald s|wendy s|the beer store|pizza pizza|goodlife fitness|food basics|burger king|value village|home hardware|the home depot)$/.test(n))
 for(const [id,w] of wants)if(w.includes(' '+n+' ')&&refs.find(r=>r.item===id).keys.some(key=>{const obj=get(key),p=obj.xy??points.get(obj.members[0]);return p&&dist(p,first)<220})&&!id.startsWith('ion-')&&!refs.find(r=>r.item===id).keys.some(key=>get(key).tags.name===name))group(k,id)
}
// Expand the named malls and plazas to mapped tenants, including units without civic tags.
const parents=objects.filter(a=>groups.has(a.k)&&a.closed&&!a.rel&&(a.t.landuse==='retail'||['way/62299851','way/68282457'].includes(a.k)))
 .map(a=>({...a,path:coords(a.m)}))
const memberships=new Map()
for(const a of objects){
 if(!a.t.name||!premise(a.t)||a.t.public_transport||a.t.amenity==='parking'||a.t.amenity==='bicycle_parking')continue
 for(const parent of parents){
  if(a.k===parent.k||dist(a.first,parent.first)>1400||ring(parent.path,a.first)<0)continue
  const item=refs.find(r=>r.keys.includes(parent.k))?.item
  if(!item||a.t.landuse||a.t.shop==='vacant')continue
  group(a.k,item==='the-boardwalk-waterloo'&&a.city==='Kitchener'?'the-boardwalk-kitchener':item)
  memberships.set(a.k,parent.k)
 }
}
// Locations whose label lies in a larger mapped feature. Keep the point as a separate approach.
const hosts={481297037:154791390,481297054:160153755,1489635392:156135758,1685380460:154791390,
 5559924082:216873421,7122811279:310879343,7508271549:150209643,7508271550:150210568,
 7724846267:68282649,7742395222:722813125,8064392958:67691696,9163265221:187354842,
 11291655127:187354842,11291655128:187354842,11963173622:429478298,12677643913:882964260}
const areaMap=new Map(areas.map(a=>[a.k,a]))
function shape(a){
 if(a.shape)return a.shape
 const shells=a.rel?paths(a.k):[a.m],holes=a.rel?paths(a.k,'inner'):[]
 const polygons=shells.map(l=>[coords(l)])
 for(const h of holes)polygons.find(([s])=>ring(s,points.get(h[0]))>=0)?.push(coords(h))
 if(a.platform&&!a.rel&&a.m[0]!==a.m.at(-1)){
  // Offset each side of the platform axis by half the assumed 3 m clear width.
  const line=coords(a.m)
  const side=sign=>line.map(([x,y],i)=>{
   const [u,v]=line[Math.max(0,i-1)],[w,z]=line[Math.min(i+1,line.length-1)]
   const scale=sign*1.5/dist([u,v],[w,z])
   return [x-(z-v)*111110*scale/80920,y+(w-u)*80920*scale/111110]
  })
  const shell=side(1).concat(side(-1).reverse())
  polygons[0]=[[...shell,shell[0]]]
 }
 const geometry=polygons.length===1?{type:'Polygon',coordinates:polygons[0]}:{type:'MultiPolygon',coordinates:polygons}
 return a.shape={geometry,nodes:shells.flat()}
}
const grid=new Map()
const tile=p=>[Math.floor(p[0]*500),Math.floor(p[1]*500)]
for(const a of areas){
 const [x,y]=tile(a.first)
 for(let i=x-1;i<=x+1;i++)for(let j=y-1;j<=y+1;j++){
  const h=i+','+j
  if(!grid.has(h))grid.set(h,[])
  grid.get(h).push(a)
 }
}
const tags=t=>Object.fromEntries(Object.entries(t).filter(([f])=>/^(name|alt_name|short_name|old_name|addr:.*|operator|building.*|roof:levels|shop|amenity|leisure|tourism|office|landuse|public_transport|railway|sport|opening_hours|healthcare|access|website|religion|historic|level)$/.test(f)))
for(const {k,t,first,city,closed,v} of objects){
 if(!groups.has(k))continue
 const items=[...groups.get(k)]
 const ion=items.some(s=>s.startsWith('ion-'))
 let host=areaMap.get(k),fit='outline'
 if(k.startsWith('node')&&hosts[k.slice(5)]){host=areaMap.get('way/'+hosts[k.slice(5)]);fit='mapped parent'}
 const nearby=grid.get(String(tile(first)))??[]
 if(!host){
  const options=nearby.filter(a=>ion?a.t.railway==='platform':!!a.t.building).map(a=>{
   const path=shape(a).geometry.coordinates[0]
   if(!Number.isFinite(path[0][0]))return
   const d=Math.min(...path.map(p=>dist(p,first)))
   return {a,d,inside:ring(path,first)>=0}
  }).filter(Boolean).sort((a,b)=>Number(b.inside)-Number(a.inside)||a.d-b.d)
  if(options[0]?.inside||options[0]?.d<(ion?180:12)){
   host=options[0].a;fit=options[0].inside?'containment':'near boundary'
  }else fit='mapped point'
 }
 if(host?.platform&&!host.rel&&host.m[0]!==host.m.at(-1))fit='inferred platform width'
 const {geometry,nodes}=host?shape(host):{geometry:{type:'Point',coordinates:first},nodes:[]}
 const entrances=nodes.filter(id=>get('node/'+id)?.tags.entrance).map(id=>[id,points.get(id),get('node/'+id).tags.entrance])
 const street=t['addr:street']||host?.t['addr:street']||nearby.find(a=>a.t['addr:street']&&dist(first,a.first)<18)?.t['addr:street']||
 roads.filter(([,line])=>Math.abs(line[0][0]-first[0])<.012&&Math.abs(line[0][1]-first[1])<.012).map(([s,l])=>[s,Math.min(...l.map(p=>dist(p,first)))]).sort((a,b)=>a[1]-b[1])[0]?.[0]
 selected.set(k,{parentSource:memberships.get(k),name:t.name,city:city||t['addr:city']||'Waterloo',street,host:host?.k??k,v,hostVersion:get(host?.k??k).v,fit,
  geometry,entrances,first,node:host?shape(host).nodes[0]:Number(k.split('/')[1]),tags:tags(t),building:tags(host?.t??{}),sources:[k]})
}
for(const k of groups.keys())if(!selected.has(k))console.log('missing',k,get(k)?.tags.name)
for(const r of refs.slice(0,247))if(![...groups.values()].some(s=>s.has(r.item)))console.log('empty',r.item)
const rows=[...selected].map(([k,a])=>({...a,items:[...groups.get(k)]}))
console.log(rows.length,Object.groupBy(rows,r=>r.city)&&[...new Set(rows.map(r=>r.city))],rows.filter(r=>r.fit==='mapped point').map(r=>r.name))
writeFileSync(process.argv[4],JSON.stringify({digest,refs,rows}))
