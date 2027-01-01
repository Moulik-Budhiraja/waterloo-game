// Collect what each open source records about each reconciled footprint. Values
// are copied or measured here. Nothing is estimated.
//   node evidence.mjs <outlines> <lidar> <open layers> <land use> <out.ndjson>
import fs from 'node:fs'
import {join} from 'node:path'
import {createInterface} from 'node:readline'
import {load,prepare,largest,Index} from './crosswalk.mjs'
import {reconcile} from './ledger.mjs'
import {flights} from './lidar.mjs'
import {project} from '../placement-data/geometry.mjs'
import {ring} from '../../../src/things/placement-data/spatial.ts'

const limits=points=>points.reduce((b,[x,y])=>[Math.min(b[0],x),Math.min(b[1],y),Math.max(b[2],x),Math.max(b[3],y)],[Infinity,Infinity,-Infinity,-Infinity])
const at=([x,y])=>[x,y,x+1,y+1]
const inside=(parts,p)=>parts.some(([shell,...holes])=>ring(shell,p)>=0&&!holes.some(h=>ring(h,p)>0))
function gap(parts,[x,y]){
  let best=Infinity
  for(const g of parts)for(const r of g)for(let i=1;i<r.length;i++){
    const [a,b]=r[i-1],[c,d]=r[i],size=(c-a)**2+(d-b)**2||1
    const t=Math.max(0,Math.min(1,((x-a)*(c-a)+(y-b)*(d-b))/size))
    best=Math.min(best,Math.hypot(x-a-t*(c-a),y-b-t*(d-b)))
  }
  return best
}
// Rings in any order: an even number of them around a point means outside.
export function area(rings,name){
  const box=limits(rings.flat()),size=(box[2]-box[0])*(box[3]-box[1])
  return {name,rings,box,size,has:p=>p[0]>=box[0]&&p[0]<=box[2]&&p[1]>=box[1]&&p[1]<=box[3]&&rings.filter(r=>ring(r,p)>=0).length%2===1}
}
// Member ways run end to end in any order and direction. An open loop is null.
export function loops(ways){
  const left=ways.filter(w=>w.length>1).map(w=>w.slice()),rings=[],same=(a,b)=>String(a)===String(b)
  while(left.length){
    const path=left.pop()
    while(!same(path[0],path.at(-1))){
      const i=left.findIndex(w=>same(w[0],path.at(-1))||same(w.at(-1),path.at(-1)))
      if(i<0)return null
      const [next]=left.splice(i,1)
      path.push(...(same(next[0],path.at(-1))?next:next.reverse()).slice(1))
    }
    if(path.length<4)return null
    rings.push(path)
  }
  return rings.length?rings:null
}
// Length of wall two outlines share, within 30 cm and a tenth of a radian.
const edges=parts=>parts.flat().flatMap(r=>r.slice(1).map((p,i)=>[r[i],p])).filter(([p,q])=>Math.hypot(q[0]-p[0],q[1]-p[1])>=50)
export function wall(a,b){
  let sum=0
  const other=edges(b)
  for(const [[x,y],[X,Y]] of edges(a))for(const [p,q] of other){
    const size=Math.hypot(X-x,Y-y),u=(X-x)/size,v=(Y-y)/size
    if(Math.abs(u*(q[1]-p[1])-v*(q[0]-p[0]))>.1*Math.hypot(q[0]-p[0],q[1]-p[1]))continue
    if([p,q].some(([s,t])=>Math.abs(u*(t-y)-v*(s-x))>30))continue
    const [s,t]=[p,q].map(([m,n])=>u*(m-x)+v*(n-y))
    sum+=Math.max(0,Math.min(size,Math.max(s,t))-Math.max(0,Math.min(s,t)))
  }
  return sum
}
const landuse={residential:'residential',retail:'commercial',commercial:'commercial',industrial:'industrial',farmland:'farm',farmyard:'farm',
  education:'education',religious:'worship',cemetery:'civic',recreation_ground:'recreation',allotments:'recreation'}
const amenity={school:'education',university:'education',college:'education',place_of_worship:'worship',hospital:'health',community_centre:'civic',library:'civic'}
const landOf=t=>amenity[t.amenity]??(t.leisure||t.shop==='mall'?t.shop?'commercial':'recreation':landuse[t.landuse])
// The main wall a heritage description names. Later coverings replace the wall
// under them, and an unspecified siding names nothing.
export function material(text){
  const t=text?.toLowerCase()??''
  if(/stucco over|covered with stucco/.test(t))return 'stucco'
  if(/covered .*siding/.test(t))return null
  if(/brick/.test(t))return 'brick'
  if(/\bstucco\b/.test(t))return 'stucco'
  if(/fieldstone|limestone|granite|stone (house|building|dwelling|farmhouse)/.test(t))return 'stone'
  return /\bframe (house|dwelling|building|1|2)|house in wood|clapboard/.test(t)?'wood':null
}
// A civic address is a number, a street and sometimes a suite.
export function civic({CIVIC_ADDR,STREET_NM}){
  const text=CIVIC_ADDR.trim(),street=STREET_NM?.trim(),n=text.indexOf(' ')
  if(!street||!text.slice(n+1).startsWith(street))return [text,'']
  return [text.slice(0,n+1)+street,text.slice(n+1+street.length).trim()]
}
export async function collect([outlines,lidarDir,open,land]){
  const layer=name=>JSON.parse(fs.readFileSync(join(open,name+'.json'))).pages.flatMap(p=>JSON.parse(fs.readFileSync(join(open,p.file))).features)
  const [kitchener,waterloo,osm]=await Promise.all(['kitchener','waterloo','osm'].map(n=>load(outlines,n)))
  const campus=JSON.parse(fs.readFileSync(new URL('./placements/footprints/campus.json',import.meta.url))).map(r=>{
    const parts=[r.geometry.coordinates.map(q=>q.map(p=>p.map(v=>Math.round(v*100))))]
    return {key:'campus/'+r.id,id:r.properties.id,legacy:r.id,parts,...prepare(parts)}
  })
  // Hold each measurement as text. Most outlines need theirs once.
  const text=new Map(),order=Object.entries(flights).sort(([,a],[,b])=>a.date<b.date?-1:1)
  for(const [flight,{date}] of order)for await(const line of createInterface({input:fs.createReadStream(join(lidarDir,flight+'.ndjson'))})){
    const key=line.slice(2,line.indexOf('"',2)),held=text.get(key)
    text.set(key,(held?held+'\n':'')+date+line)
  }
  const lidar=key=>text.get(key)?.split('\n').map(l=>({date:l.slice(0,10),row:JSON.parse(l.slice(10))}))??[]
  const {active,ledger}=reconcile({campus,kitchener,waterloo,osm,lidar})
  const index=new Index()
  for(const r of active){r.civic=[];index.add(r)}
  const rings=g=>g.rings.map(r=>r.map(p=>project(p,'EPSG:26917')))
  const places=(name,field)=>layer(name).map(f=>area(rings(f.geometry),f.attributes[field]))
  const cities=places('kitchener-boundary','MUNICIPALITY').filter(c=>['KITCHENER','WATERLOO'].includes(c.name))
  const lines=new Index()
  for(const c of cities)for(const r of c.rings)for(let i=1;i<r.length;i++)lines.add({box:limits([r[i-1],r[i]]).map((v,k)=>v+(k>1?1:0)),p:r[i-1],q:r[i]})
  const hoods={Kitchener:places('kitchener-communities','PLANNING_COMMUNITY'),Waterloo:places('waterloo-districts','DISTNAME')}
  // Land use as mapped, smallest area first.
  const uses=new Map()
  for(const file of ['relations','waterloo','kitchener'])for(const e of JSON.parse(fs.readFileSync(join(land,file+'.json'))).elements){
    const use=landOf(e.tags??{}),line=g=>g.map(p=>project([p.lon,p.lat],'EPSG:4326'))
    if(!use||uses.has(e.type+e.id))continue
    const paths=e.type==='way'?loops([line(e.geometry)]):loops((e.members??[]).filter(m=>m.geometry).map(m=>line(m.geometry)))
    if(paths)uses.set(e.type+e.id,area(paths,use))
  }
  const sites=new Index(),sorted=[...uses.values()]
  for(const u of sorted)sites.add(u)

  // Civic addresses inside an outline, or within 10 m of one that has none.
  const spare=[],byAddress=new Map(),seat=(r,a,near)=>{r.civic.push([...a,near]);if(!byAddress.has(a[0]))byAddress.set(a[0],r)}
  for(const {attributes:a} of layer('waterloo-addresses')){
    const p=project([a.LONGITUDE,a.LATITUDE],'EPSG:4326'),text=civic(a)
    const home=index.near(at(p)).filter(r=>inside(r.parts,p)).sort((a,b)=>a.area-b.area)[0]
    if(home)seat(home,text,0)
    else spare.push([p,text])
  }
  const taken=new Set(active.filter(r=>r.civic.length))
  for(const [p,text] of spare){
    const [best]=index.near(at(p),1000).filter(r=>!taken.has(r)&&r.area>=500000).map(r=>[gap(r.parts,p),r]).filter(([d])=>d<=1000).sort(([a],[b])=>a-b)
    if(best)seat(best[1],text,1)
  }
  for(const {attributes:p} of layer('waterloo-permits')){
    const text=p.ADDRESS?.trim(),home=byAddress.get(text)??byAddress.get(text?.replace(/\s+\S+$/,''))
    if(home)(home.permits??=[]).push([+p.ISSUE_YEAR,p.STATUS,p.SUBDESC?.trim()??'',p.WORKDESC?.trim()??'',p.UNITS??null])
  }
  const named=(name,make)=>{
    for(const {attributes:a} of layer(name)){
      const p=project([+a.LONGITUDE,+a.LATITUDE],'EPSG:4326')
      const home=index.near(at(p),1500).map(r=>[inside(r.parts,p)?0:gap(r.parts,p),r]).filter(([d,r])=>d<=1500&&r.area>=800000).sort(([a],[b])=>a-b)[0]?.[1]
      if(home)home.place??=make(a)
    }
  }
  named('waterloo-schools',a=>['schools',a.NAME,'education'])
  named('waterloo-worship',a=>['worship',a.NAME,'worship'])
  for(const {attributes:a} of layer('waterloo-heritage')){
    const home=byAddress.get(a.ADDRESS?.trim())
    if(home)home.heritage??=[a.CONST_DATE??null,a.ARCH_STYLE??null,a.NAME??null,material(a.DESCRIPTION)]
  }
  // Outlines of at least 35 m² that share 3 m of wall form one run.
  const large=active.filter(r=>r.area>=350000&&r.key.startsWith('kitchener/')),walls=new Index(),touch=new Map(),run=new Map()
  for(const r of large)walls.add(r)
  for(const r of large)touch.set(r,walls.near(r.box,40).filter(b=>b!==r&&wall(r.parts,b.parts)>=300))
  for(const r of large)if(!run.has(r)){
    const list=[r]
    run.set(r,list)
    for(const q of list)for(const t of touch.get(q))if(!run.has(t)){run.set(t,list);list.push(t)}
  }
  const row=r=>{
    const [source]=r.key.split('/'),p=largest(r).reduce(([x,y],v)=>[x+v.x/3,y+v.y/3],[0,0]).map(Math.round)
    const city=cityOf(r,p),flown=lidar(r.key)
    return {id:r.id,source,feature:r.key.slice(source.length+1),parts:r.parts,anchor:p,city,
      hood:hoods[city==='both'?'Kitchener':city]?.find(h=>h.has(p))?.name??null,
      land:sites.near(at(p)).filter(u=>u.has(p)).sort((a,b)=>a.size-b.size)[0]?.name??null,
      register:source==='kitchener'?Object.fromEntries(['status','category','sub','occupancy','storeys','units','year','yearNote','name','address','property','sourceDate','edited'].map(k=>[k,r[k]??null])):null,
      tags:r.tags?[['self',r.id,r.tags,r.edited]]:[],move:r.move??null,
      links:r.links.map(l=>[l.key,l.part,l.relation,...l.scores,l.row.tags??null,l.row.edited??null]),
      flights:flown.map(({date,row})=>[date,...row.slice(1)]),civic:r.civic,permits:r.permits??[],heritage:r.heritage??null,place:r.place??null,
      run:run.get(r)?.length??null}
  }
  // Rows are made one at a time. Two cities of them are better left on disk.
  return {active,row,ledger}
  // Crossing either municipal line counts once under both.
  function cityOf(r,p){
    const cut=lines.near(r.box).some(({p:a,q:b})=>{
      const side=c=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
      return r.parts.some(g=>g[0].some((u,i)=>i&&side(u)*side(g[0][i-1])<0&&crosses(a,b,g[0][i-1],u)))
    })
    const home=cities.find(c=>c.has(p))?.name
    if(cut){
      const vertices=r.parts.flatMap(g=>g[0])
      if(cities.every(c=>vertices.some(c.has)))return 'both'
    }
    return home==='WATERLOO'?'Waterloo':home==='KITCHENER'?'Kitchener':null
  }
  function crosses(a,b,c,d){
    const s=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])
    return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0
  }
}
if(import.meta.main){
  const {active,row,ledger}=await collect(process.argv.slice(2)),out=process.argv[6],tally={}
  const fd=fs.openSync(out,'w')
  for(const item of active){
    const r=row(item)
    fs.writeSync(fd,JSON.stringify(r)+'\n')
    for(const k of [r.source+' '+r.city,'land '+r.land,...['hood','register','heritage','place'].filter(f=>r[f]),...['links','flights','civic','permits'].filter(f=>r[f].length)])tally[k]=(tally[k]??0)+1
  }
  fs.closeSync(fd)
  fs.writeFileSync(out.replace(/\.ndjson$/,'-ledger.json'),JSON.stringify([...ledger]))
  console.log(active.length,tally)
}
