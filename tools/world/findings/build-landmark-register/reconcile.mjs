// Rebuild the dated ledger with the raw extract from extract.mjs. Pass the
// raw JSON and output filename as arguments. Runtime imports use the frozen ledger.
import fs from 'node:fs'
const {rows,refs,digest}=JSON.parse(fs.readFileSync(process.argv[2]))
const {boards,buildings}=JSON.parse(fs.readFileSync(new URL('./directories.json',import.meta.url)))
const key=k=>rows.find(r=>r.sources.includes(k))
const audit=[]
function merge(a,b){
 const x=key(a),y=key(b)
 x.sources.push(b);x.items=[...new Set([...x.items,...y.items])]
 x.tags={...y.tags,...x.tags}
 rows.splice(rows.indexOf(y),1)
}
merge('way/132240782','way/1168838192');merge('way/43251387','way/140006469')
key('way/191983430').items=['waterloo-collegiate-institute']
merge('way/43250597','way/191983430')
merge('way/39612975','node/4459640504')
merge('way/488699473','node/4995953825')
merge('node/7002769042','node/383733794')
for(let r of [...rows]){
 if(/\(Closed\)/.test(r.name)){audit.push([r.sources[0],r.name,'retired']);rows.splice(rows.indexOf(r),1)}
 if(/Beechwood Brainery|Tiny Hoppers|Kids Ability|Lutherwood/.test(r.name)&&r.items.includes('elementary-schools'))r.items=['private-schools-and-trade-centres']
 if(/^St. Louis Education/.test(r.name))r.items=['kitchener-secondary-schools']
 if(r.sources[0].startsWith('district'))r.street=['','Doon Village Road','Queen Street North','Gaukel Street','Spadina Road East'][['','3763','3764','3766','3765'].indexOf(r.sources[0].split('/')[1])]
}
const norm=s=>s.toLowerCase().replace(/saint/g,'st').replace(/senior |avenue |r\.m\. |\(waterloo\)| - kitchener| and |&/g,'').replace(/[^a-z0-9]/g,'')
for(const [name,address,city,postal] of boards){
 if(name.includes('Remote')){audit.push([name,address,'remote program']);continue}
 let r=rows.find(r=>r.city===city&&r.name&&norm(r.name).startsWith(norm(name))&&/school|collegiate/.test((r.name+' '+r.tags.amenity).toLowerCase()))
 if(name==='Rosemount School'){
  r=structuredClone(rows.find(x=>x.name==='Grand River Collegiate Institute'))
  Object.assign(r,{sources:['board/rosemount'],items:['elementary-schools'],name});rows.push(r)
 }
 if(!r){
  const f=buildings.find(f=>f.properties.Shape__Area>1000&&f.properties.LOCATION.split(' ')[0]===address.split(' ')[0])
  if(!f){throw Error('Missing school '+name)}
  r={name,city,street:address.slice(address.indexOf(' ')+1),host:'relation/2062153',v:36,hostVersion:36,geometry:f.geometry,tags:{amenity:'school',building:'school','building:levels':String(f.properties.STORIES)},items:['elementary-schools'],sources:['building/'+f.properties.BUILDINGID]}
  rows.push(r)
 }
 r.directory=[name,address,postal]
}
for(const r of rows){
 if(r.geometry.type!=='Point')continue
 if(r.parentSource){
  const parent=key(r.parentSource)
  const host=r.parentSource==='way/165512577'?rows.find(q=>q.host==='way/165513426'):parent
  Object.assign(r,{geometry:host.geometry,host:host.host,hostVersion:host.hostVersion,building:host.building||host.tags,fit:'mapped parent',entrances:host.entrances,node:host.node})
 }else if(r.name==='Belmont Village'){
  // Bound the commercial strip by the surveyed frontage extents along the street axis.
  const pts=rows.filter(p=>p.street==='Belmont Avenue West'&&p.items.includes('belmont-village')).map(p=>p.first)
  const all=pts.slice().sort((a,b)=>a[1]-b[1]),a=all[0],b=all.at(-1)
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0]),c=Math.cos(angle),s=Math.sin(angle)
  const u=pts.map(([x,y])=>x*c+y*s),v=pts.map(([x,y])=>y*c-x*s)
  const xy=(x,y)=>[x*c-y*s,x*s+y*c]
  const l=Math.min(...u),h=Math.max(...u),d=Math.min(...v),e=Math.max(...v)
  r.geometry={type:'Polygon',coordinates:[[xy(l,d),xy(h,d),xy(h,e),xy(l,e),xy(l,d)]]}
  r.fit='inferred frontage extent';r.street='Belmont Avenue West'
 }
}
const explicit=new Map()
for(let r of refs.slice(0,247).sort((a,b)=>a.keys.length-b.keys.length)){
 const a=rows.filter(x=>x.items.includes(r.item))
 if(!a.length)throw Error(r.item)
 if(a.length===1||r.kind==='landmark'&&r.keys.length&&r.keys.length<3){
 const x=a.find(x=>x.sources.includes(r.keys[0]))||a[0]
 if(!explicit.has(x))explicit.set(x,r.item)
 }
}
for(let r of rows){
 const k=r.sources[0]
 r.id=explicit.get(r)||'site-'+k.replace('/','-')
 if(r.items.includes('waterloo-fire-stations')||r.items.includes('kitchener-fire-stations'))r.id=r.city.toLowerCase()+'-fire-'+r.name.match(/(\d)/)[1]
 if(r.items.includes('bobby-obriens-and-the-hub'))r.id=r.name==='The Hub'?'the-hub':'bobby-obriens'
 if(r.name==='Waterloo Walk-in Clinic')r.id='waterloo-walk-in-clinic'
 if(r.items.includes('integrated-health-building')){r.name='Integrated Health Building';r.tags['addr:housenumber']='10B';r.tags['addr:street']='Victoria Street South'}
 if(r.items.some(x=>x.startsWith('ion-')))r.id=r.items.find(x=>x.startsWith('ion-'))
 if(r.name==='Waterloo Public Square'&&r.items.includes('waterloo-public-square'))r.id='waterloo-public-square'
 if(!r.name)r.name=[r.street,r.tags.sport?.replaceAll('_',' '),r.tags.leisure].filter(Boolean).join(' ')
 if(r.building&&r.host===k)delete r.building
}
console.log(rows.length,new Set(rows.map(r=>r.id)).size,rows.filter(r=>r.directory).length,rows.filter(r=>r.id.length>55).map(r=>r.id))
for(const r of rows)if(r.parentSource)r.parent=key(r.parentSource).id
const crosswalk=Object.fromEntries(refs.slice(0,247).map(r=>[r.item,rows.filter(x=>x.items.includes(r.item)).map(x=>x.id).sort()]))
const mentions=refs.flatMap(r=>r.keys.map(k=>[r.item,k,k==='node/8826690959'?'station artwork':k==='node/6538626461'&&r.item==='waterloo-public-square'?'station beside square':key(k)?.id]))
if(mentions.some(x=>!x[2]))throw Error('missing mention')
fs.writeFileSync(process.argv[3],JSON.stringify({digest,refs,crosswalk,mentions,audit,rows})+'\n')
