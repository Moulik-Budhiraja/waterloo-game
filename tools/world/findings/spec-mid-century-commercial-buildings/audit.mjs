// Read-only trace. Run in the source root with Node 24. All distances are in game metres.
import {readFileSync,globSync} from 'node:fs'
import assert from 'node:assert/strict'
import {plan,data,ground,phys} from '../../../../tests/world.mjs'
import {lobbyDoor} from '../../../../src/city-entries.ts'
import {load} from '../../wishlist.mjs'
import {parse} from '../../../things/building-classification/pages.mjs'

const root='public/assets/things/building-classification/placements/footprints/'
const read=file=>parse(readFileSync(root+file,'utf8'))
const {cells,revision}=read('manifest.json')
const raw=cells.flatMap(c=>read(c.file).rows),unique=new Map()
for(const row of raw){
  if(unique.has(row.id))assert.deepEqual(row,unique.get(row.id))
  unique.set(row.id,row)
}
const rows=[...unique.values()]
const groups=(items,key)=>Object.fromEntries(Object.entries(Object.groupBy(items,key))
  .sort(([a],[b])=>a.localeCompare(b,'en')).map(([k,v])=>[k,v.length]))
const types=new Set(['retail','office','bank','shop','commercial','department_store','mixed'])
const scan=rows.map(r=>r.attributes).filter(a=>types.has(a.type)&&a.storeys>=1&&a.storeys<=6)
const layouts=new Map(plan.layouts.map(l=>[l.b.id,l]))
const blocks=scan.map(a=>layouts.get(a.legacy)?.b).filter(Boolean)
const id='mid-century-commercial-buildings'
console.log({date:data.date,revision,cells:cells.length,raw:raw.length,unique:rows.length,
  map:layouts.size,links:rows.filter(r=>layouts.has(r.attributes.legacy)).length,
  unmatched:rows.filter(r=>!layouts.has(r.attributes.legacy)).map(r=>[r.id,r.attributes.type]),
  consumers:load().filter(i=>i.deps.includes(id)).map(i=>i.id),scan:scan.length,linked:blocks.length,
  era:groups(scan,a=>a.era+'/'+a.basis.era.confidence),forms:groups(scan,a=>a.type+'/'+a.roof),
  levels:groups(scan,a=>a.storeys),mapLevels:groups(blocks,b=>b.levels),
  different:scan.filter(a=>layouts.get(a.legacy)?.b.levels!==a.storeys).length,
  cladding:groups(scan,a=>a.cladding+'/'+a.basis.cladding.confidence),
  above:blocks.filter(b=>b.levels>6).map(b=>b.id),shops:blocks.filter(b=>b.shop).length})
const l=layouts.get(43352672),{b,edges}=l
const area=p=>Math.abs(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-z*u},0))/2
const lot=data.parking.filter(p=>p.lot===201369249)
const linked=data.streets.filter(s=>s.p.some(([x,z])=>b.entries.some(([u,v])=>x===u&&z===v)))
console.log({area:area(b.p),cap:b.base+b.h,edges:edges.map(e=>e.length),access:edges.map(e=>lobbyDoor(b,e)).filter(Boolean),
  portals:l.doors.length,links:linked.map(s=>[s.type,s.w,s.p.length]),lotRows:lot.length,spaces:lot.reduce((s,p)=>s+p.n,0)})
const paths=linked.filter(s=>s.type!=='approach')
for(const {p,type} of paths){
  let blocked=0,wet=0,length=0,points=0
  for(let i=1;i<p.length;i++){
    const [x,z]=p[i-1],dx=p[i][0]-x,dz=p[i][1]-z,d=Math.hypot(dx,dz),n=Math.ceil(d/.10)
    length+=d
    for(let j=i===1?0:1;j<=n;j++){
      const a=x+dx*j/n,c=z+dz*j/n,y=ground.at(a,c)
      if(phys.blocked(a,y+.2,c))blocked++
      if(phys.wet(a,c))wet++
      points++
    }
  }
  console.log({type,start:p[0],end:p.at(-1),length,points,blocked,wet})
}
// Caller inventory complements the signage and storefront audits. Preserve every API.
const patterns={
  shell:/\b(cityOutline|citySkin|CitySkyline|lobbyDoor|lobbyOpening|streetEntry|OFFICE_BAY|exteriorRange)\b|city\??\.front\b/,
  grids:/\bphys\.(walls|headers|outdoor)\b|\b(shellLimits|viewCast|clearGroup|detailAt)\b|\.skyline\b/,
  identifiers:/\b(43352672|150152313|67691661)\b|Equitable Life of Canada/
}
const files=globSync('{src,tools,tests}/**/*.{ts,mjs,js,py}').filter(p=>!p.includes('/spec-'+id+'/')).sort()
const hits=files.map(path=>[path,readFileSync(path,'utf8')])
for(const [name,re] of Object.entries(patterns))console.log(name,hits.filter(([,s])=>re.test(s)).map(([p])=>p).join(' '))

// Optional online comparison. Counts describe these snapshots, not certified building totals.
if(process.argv.includes('--live')){
  const {execFileSync}=await import('node:child_process')
  const W='https://gis.waterloo.ca/maps/rest/services/Public/Public_Base/MapServer/3/query'
  const K='https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0/query'
  const query=(url,where,fields={returnCountOnly:true})=>{
    const q=new URLSearchParams({f:'json',where,...fields})
    const d=JSON.parse(execFileSync('curl',['-fsSL','--max-time','40',url+'?'+q],{encoding:'utf8'}))
    assert(!d.error&&!d.exceededTransferLimit,JSON.stringify(d.error))
    return d
  }
  const select="STATUS='ACTIVE' AND SUBCATEGORY IN ('COMMERCIAL','COMMERCIAL RESIDENTIAL')"
  const records=query(K,select+' AND YEAR_BUILT BETWEEN 1950 AND 1980',{
    outFields:'BUILDINGID,SUBCATEGORY,STORIES,YEAR_BUILT',returnGeometry:false}).features.map(r=>r.attributes)
  assert.equal(new Set(records.map(r=>r.BUILDINGID)).size,records.length)
  console.log({Waterloo:['1=1','YEAR_BUILT_MPAC IS NOT NULL','YEAR_BUILT_MPAC BETWEEN 1950 AND 1980'].map(w=>query(W,w).count),
    Kitchener:[select,select+' AND YEAR_BUILT IS NULL'].map(w=>query(K,w).count),
    period:records.length,byLevel:groups(records,a=>a.SUBCATEGORY+'/'+a.STORIES)})
  for(const [url,where,outFields] of [[W,'OBJECTID=22277','OBJECTID,FIRE_STOREYS,YEAR_BUILT_MPAC,UPDATE_DATE'],
    [K,'BUILDINGID=2015003','BUILDINGID,LOCATION,STORIES,YEAR_BUILT,UPDATE_DATE']]){
    const {features}=query(url,where,{outFields,outSR:4326,returnGeometry:true})
    assert.equal(features.length,1)
    const {geometry,attributes}=features[0]
    const p=geometry.rings[0].map(([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110])
    console.log({attributes,area:area(p),minEast:Math.min(...p.map(a=>a[0])),minSouth:Math.min(...p.map(a=>a[1]))})
  }
}
