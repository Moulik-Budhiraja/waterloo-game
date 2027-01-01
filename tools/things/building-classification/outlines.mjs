// Put every frozen outline on the placement grid (integer centimetres) and keep
// only the fields a decision can cite. Nothing is merged or estimated here.
//   node outlines.mjs <raw registers> <raw open layers> <raw OpenStreetMap> <out>
import fs from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {hash} from '../placement-data/records.mjs'
import {project,shape} from '../placement-data/geometry.mjs'
import {ring,turn} from '../../../src/things/placement-data/spatial.ts'

const day=ms=>ms==null?null:new Date(ms).toISOString().slice(0,10)
const area=r=>r.reduce((s,[x,y],i)=>i?s+r[i-1][0]*y-x*r[i-1][1]:s,0)/2
const size=g=>g.reduce((s,rings)=>s+rings.reduce((n,r,i)=>n+(i?-1:1)*Math.abs(area(r)),0),0)
const closed=r=>String(r[0])===String(r.at(-1))?r:[...r,r[0]]
// Snap to the grid, then drop repeated points and the zero-width spikes that
// snapping can leave behind. Survey vertices are never moved further than that.
function clean(r){
  let list=closed(r).slice(0,-1)
  for(let again=true;again&&list.length>2;){
    again=false
    list=list.filter((p,i)=>{
      const a=list[(i+list.length-1)%list.length],b=list[(i+1)%list.length]
      const keep=String(p)!==String(b)&&!(turn(a,p,b)===0&&(p[0]-a[0])*(b[0]-p[0])+(p[1]-a[1])*(b[1]-p[1])<0)
      if(!keep)again=true
      return keep
    })
  }
  return list.length>2?[...list,list[0]]:null
}
const crosses=(a,b,c,d)=>turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0
// Split a ring at the first vertex it revisits or edge pair it crosses. Keep the
// larger loop. The caller rejects a repair that changes the area noticeably.
function untangle(r){
  for(let guard=0;guard<40;guard++){
    let found
    const n=r.length-1
    for(let i=0;i<n&&!found;i++)for(let j=i+1;j<n&&!found;j++){
      if(String(r[i])===String(r[j]))found=[i,j,null]
      else if(j>i+1&&!(i===0&&j===n-1)){
        const [a,b,c,d]=[r[i],r[i+1],r[j],r[j+1]]
        const touch=[[c,a,b],[d,a,b]].find(([p,u,v])=>turn(u,v,p)===0&&Math.min(u[0],v[0])<=p[0]&&p[0]<=Math.max(u[0],v[0])&&Math.min(u[1],v[1])<=p[1]&&p[1]<=Math.max(u[1],v[1]))
        if(crosses(a,b,c,d)){
          const t=turn(c,d,a)/(turn(c,d,a)-turn(c,d,b))
          found=[i+1,j+1,[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])].map(Math.round)]
        }else if(touch)found=[i+1,String(touch[0])===String(c)?j:j+1,null]
      }
    }
    if(!found)return r
    const [i,j,p]=found
    const inner=p?[p,...r.slice(i,j),p]:[...r.slice(i,j),r[i]===r[j]?r[j]:r[i]]
    const outer=p?[...r.slice(0,i),p,...r.slice(j)]:[...r.slice(0,i),...r.slice(j)]
    const options=[inner,outer].map(q=>q.length>3&&clean(closed(q))).filter(Boolean)
    if(!options.length)return null
    r=options.sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)))[0]
  }
  return null
}
const metres=v=>typeof v[0]==='number'?v.map(n=>n/100):v.map(metres)
function valid(parts){
  const raw={type:'MultiPolygon',coordinates:metres(parts)}
  try{shape(raw,'game',null,raw.coordinates[0][0][0]);return true}catch{return false}
}
// parts: [[shell,...holes],...] in centimetres
export function settle(parts){
  const before=size(parts)
  const first=parts.map(rings=>rings.map(clean)).filter(p=>p[0]).map(p=>p.filter(Boolean))
  if(first.length===parts.length&&valid(first))return {parts:first}
  const fixed=first.map(rings=>rings.map(untangle).filter(Boolean)).filter(p=>p.length)
  if(!fixed.length)return {error:'collapsed on the centimetre grid'}
  const moved=Math.abs(size(fixed)-before)
  if(!valid(fixed))return {error:'self-crossing outline'}
  if(moved>Math.max(5000,.02*before))return {error:'repair changes area by '+Math.round(moved)+' cm²'}
  return {parts:fixed,repair:Math.round(moved)}
}
function assemble(shells,holes){
  const parts=shells.map(s=>[s])
  for(const h of holes){
    const home=parts.filter(([s])=>ring(s,h[0])>=0).sort((a,b)=>Math.abs(area(a[0]))-Math.abs(area(b[0])))[0]
    if(home)home.push(h)
    else parts.push([h])
  }
  return parts
}
// ArcGIS shells wind clockwise. Sizes order the parts so the first is the main one.
function rings(g,crs='EPSG:26917'){
  const cm=g.rings.map(r=>closed(r.map(p=>project(p,crs)))),native=g.rings.map(r=>r.reduce((s,[x,y],i)=>i?s+(x-r[i-1][0])*(y+r[i-1][1]):s,0)>0)
  const parts=assemble(cm.filter((_,i)=>native[i]),cm.filter((_,i)=>!native[i]))
  return parts.sort((a,b)=>Math.abs(area(b[0]))-Math.abs(area(a[0])))
}
function osmRings(e){
  const line=g=>g.map(p=>project([p.lon,p.lat],'EPSG:4326'))
  if(e.type==='way')return String(e.nodes[0])===String(e.nodes.at(-1))?[[line(e.geometry)]]:null
  const join=role=>{
    const open=e.members.filter(m=>m.type==='way'&&m.role===role&&m.geometry).map(m=>line(m.geometry)),done=[]
    while(open.length){
      const r=open.shift()
      while(String(r[0])!==String(r.at(-1))){
        const end=String(r.at(-1)),i=open.findIndex(s=>String(s[0])===end||String(s.at(-1))===end)
        if(i<0)return null
        const s=open.splice(i,1)[0]
        r.push(...(String(s[0])===end?s:s.reverse()).slice(1))
      }
      done.push(r)
    }
    return done
  }
  const outer=join('outer'),inner=join('inner')
  return outer?.length&&inner?assemble(outer,inner):null
}
const keep=['building','building:part','building:levels','building:min_level','roof:levels','roof:shape','building:material','building:flats','height','min_height',
  'start_date','addr:housenumber','addr:street','addr:unit','name','amenity','shop','office','tourism','leisure','religion','healthcare','craft','industrial','railway','location','layer','construction','house','ref']
function* pages(dir,name){
  const meta=JSON.parse(fs.readFileSync(join(dir,name+'.json')))
  for(const p of meta.pages){
    const bytes=fs.readFileSync(join(dir,p.file))
    assert.equal(hash(bytes),p.digest,p.file)
    yield* JSON.parse(bytes).features
  }
}
function main([registers,open,osm,out]){
  const report={}
  function write(name,rows){
    const count=report[name]={rows:0,repaired:0,rejected:{}}
    const fd=fs.openSync(join(out,name+'.ndjson'),'w')
    for(const {parts,...row} of rows){
      count.rows++
      const g=parts?settle(parts):{error:'no closed outline'}
      if(g.repair!=null)count.repaired++
      if(g.error){const k=g.error.replace(/\d+/,'N');count.rejected[k]=(count.rejected[k]??0)+1}
      fs.writeSync(fd,JSON.stringify({...row,...g})+'\n')
    }
    fs.closeSync(fd)
    console.log(name,JSON.stringify(count))
  }
  write('kitchener',(function*(){
    for(const {attributes:a,geometry:g} of pages(registers,'kitchener'))yield {id:a.BUILDINGID==null?'local-'+a.OBJECTID:String(a.BUILDINGID),oid:a.OBJECTID,status:a.STATUS,
      name:a.BUILDING?.trim()||null,category:a.CATEGORY,sub:a.SUBCATEGORY,storeys:a.STORIES,units:a.UNITS,year:a.YEAR_BUILT,yearNote:a.YEAR_BUILT_DESC,address:a.LOCATION?.trim()||null,
      property:a.MAIN_PROPERTYUNITID,occupancy:a.OCCUPANCY_TYPE,source:a.SOURCE,sourceDate:day(a.SOURCE_DATE),edited:day(a.UPDATE_DATE??a.CREATE_DATE),parts:g?.rings?.length?rings(g):null}
  })())
  write('waterloo',(function*(){
    for(const {attributes:a,geometry:g} of pages(open,'waterloo-buildings'))yield {id:String(a.OBJECTID),parts:g?.rings?.length?rings(g):null}
  })())
  write('osm',(function*(){
    const seen=new Map()
    for(const city of ['waterloo','kitchener'])for(const e of JSON.parse(fs.readFileSync(join(osm,city+'.json'))).elements){
      if(e.type==='area')continue
      const k=e.type+'/'+e.id
      if(seen.has(k)){seen.get(k).cities.push(city);continue}
      seen.set(k,{id:k,version:e.version,edited:e.timestamp.slice(0,10),cities:[city],tags:Object.fromEntries(keep.filter(t=>e.tags?.[t]!=null).map(t=>[t,e.tags[t]])),
        members:e.type==='relation'?e.members.map(m=>[m.type+'/'+m.ref,m.role]):undefined,parts:osmRings(e)})
    }
    yield* seen.values()
  })())
  fs.writeFileSync(join(out,'outlines.json'),JSON.stringify(report))
}
if(import.meta.main)main(process.argv.slice(2))
