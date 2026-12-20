// Public inventory evidence. Run from the printed source with Node 24. No unrestricted field queries.
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import proj4 from 'proj4'
import {point} from '../../../elevation.mjs'
import {insideWorld} from '../../../../src/geo.ts'

const city='https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/'
const regional='https://services.arcgis.com/OmHQFOzJVFkeeZs8/arcgis/rest/services/'
const grid=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
const game=p=>point(...grid.forward(p))
const fix=n=>+n.toFixed(4)
const sep=([a,b],[c,d])=>Math.hypot(a-c,b-d)
const tally=(list,f)=>Object.fromEntries(Object.entries(Object.groupBy(list,f)).map(([k,v])=>[k,v.length]))
function get(url,params={}){
 const j=JSON.parse(execFileSync('curl',['-fsSL','--max-time','30','--retry','2',url+'?'+new URLSearchParams({f:'json',...params})],{maxBuffer:2**21}))
 assert.ok(!j.error,JSON.stringify(j.error))
 return j
}
const out={}
const window={geometry:'541890,4811292,541960,4811362',geometryType:'esriGeometryEnvelope',inSR:26917,spatialRel:'esriSpatialRelIntersects'}
function read(layer,fields,scope={}){
 const url=(layer==='Traffic_Controllers'?regional:city)+layer+'/FeatureServer/'+(layer==='Crosswalks'?1:0)
 const stamp=()=>get(url).editingInfo.dataLastEditDate,edit=stamp()
 const where={where:'1=1',...scope},count=()=>get(url+'/query',{...where,returnCountOnly:true}).count
 const n=count(),query={...where,outFields:'OBJECTID,'+fields.replaceAll(' ',','),outSR:26917,returnGeometry:true,orderByFields:'OBJECTID ASC',resultRecordCount:400}
 let last=-1,inside=0
 const hash=createHash('sha256'),rows=[]
 while(rows.length<n){
  const page=get(url+'/query',{...query,resultOffset:rows.length})
  assert.equal(page.spatialReference.wkid,26917)
  assert.ok(page.features.length)
  for(const f of page.features){
   const {attributes:a,geometry:g}=f
   assert.ok(a.OBJECTID>last)
   last=a.OBJECTID
   hash.update(JSON.stringify(f)+'\n')
   const p=g.paths?.flat()??[[g.x,g.y]]
   assert.ok(p.length&&p.flat().every(Number.isFinite))
   if(p.some(v=>insideWorld(...game(v))))inside++
   rows.push({...a,p})
  }
  if(!page.exceededTransferLimit)break
 }
 assert.equal(rows.length,n)
 assert.equal(count(),n)
 assert.equal(stamp(),edit)
 const id=fields.split(' ')[0]
 out[layer]={url,edit:new Date(edit),query,n,distinct:new Set(rows.map(r=>r[id])).size,insideByVertex:inside,sha256:hash.digest('hex')}
 return rows
}
const sites=read('Road_Intersections','ROADINTERSECTIONSID STREETS EST_CORNERS NO_CROSS_STREETS NO_RAMPS NO_SIDEWALKS')
const five=sites.find(r=>r.ROADINTERSECTIONSID===600339)
const xy=five.p[0]
Object.assign(out.Road_Intersections,{corners:tally(sites,f=>f.EST_CORNERS),arms:tally(sites,f=>f.NO_CROSS_STREETS),
 five:sites.filter(f=>f.EST_CORNERS>=5),game:game(xy)})
const lights=read('Traffic_Lights','TRAFFICCONTROLID SUBCATEGORY OWNERSHIP STATUS SOURCE_DATE INSTALLATION_DATE')
const stops=read('Traffic_All_Way_Stop','TRAFFICALLWAYSTOPID SUBCATEGORY STATUS SOURCE_DATE')
const near=(r,rows)=>rows.reduce((b,v)=>sep(v.p[0],r.p[0])<sep(b.p[0],r.p[0])?v:b)
function link(r){
 const site=near(r,sites)
 return {id:site.ROADINTERSECTIONSID,streets:site.STREETS,corners:site.EST_CORNERS,gap:fix(sep(site.p[0],r.p[0])),game:game(r.p[0])}
}
for(const [layer,rows] of [['Traffic_Lights',lights],['Traffic_All_Way_Stop',stops]]){
 const closest=near(five,rows)
 Object.assign(out[layer],{groups:tally(rows,r=>[r.SUBCATEGORY,r.STATUS,r.OWNERSHIP].join('/')),frederick:[closest,link(closest)],
 sample:[rows[0],link(rows[0])],midblock:rows.filter(r=>r.SUBCATEGORY?.startsWith('MIDBLOCK')).map(r=>[r.TRAFFICCONTROLID,link(r)])})
}
const stop=stops.find(r=>r.TRAFFICALLWAYSTOPID===326948)
out.Traffic_All_Way_Stop.shanley=[stop,link(stop)]
out.Traffic_All_Way_Stop.unconfirmed=stops.filter(r=>r.STATUS!=='ACTIVE').map(r=>[r.TRAFFICALLWAYSTOPID,r.STATUS,link(r)])
const ctr=read('Traffic_Controllers','RMWID IntersectionName Municipality LifeStatus ModeOfControl OwnedBy InstallDate',{where:"Municipality IN ('Waterloo','Kitchener')"})
out.Traffic_Controllers.groups=tally(ctr,r=>[r.Municipality,r.LifeStatus,r.ModeOfControl].join('/'))
out.Traffic_Controllers.examples=ctr.filter(r=>['CTR7488','CTR15897','CTR24690'].includes(r.RMWID)).map(r=>[r,game(r.p[0])])
const walks=read('Crosswalks','ACTIVETRANSPORTID STATUS SUBCATEGORY FEATURE_TYPE ROADSEGMENTID STREET')
out.Crosswalks.groups=tally(walks,r=>[r.STATUS,r.SUBCATEGORY].join('/'))
out.Crosswalks.frederick=walks.filter(r=>r.p.some(p=>sep(p,xy)<35))
out.Road_Intersections.frederick=read('Roads','ROADSEGMENTID STREET LANES FLOW_DIRECTION PAVEMENT_WIDTH_M STATUS',window)
out.Roads.bearings=out.Road_Intersections.frederick.map(({ROADSEGMENTID:id,p})=>{
 const [a,b]=sep(p[0],xy)<sep(p.at(-1),xy)?p:[...p].reverse()
 return {id,hub:game(a),gap:fix(sep(a,xy)),bearing:fix((360+Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI)%360)}
}).sort((a,b)=>a.bearing-b.bearing)
const paint=read('Traffic_Markings','TRAFFICMARKINGID CATEGORY SUBCATEGORY SOURCE SOURCE_DATE ROADSEGMENTID STATUS',window)
out.Traffic_Markings.groups=tally(paint,r=>r.CATEGORY)
out.Traffic_Markings.detail=paint.filter(r=>['DIRECTIONAL ARROW','STOP LINE'].includes(r.CATEGORY)).map(r=>({...r,metres:fix(r.p.slice(1).reduce((s,p,i)=>s+sep(p,r.p[i]),0))}))
const endpoint='https://overpass.openstreetmap.fr/api/interpreter'
const queryOSM='[out:json][timeout:25];area(3602062154)->.w;area(3602062153)->.k;node[highway=traffic_signals](area.w);out count;node[highway=stop](area.w);out count;node[highway=traffic_signals](area.k);out count;node[highway=stop](area.k);out count;'
const osm=JSON.parse(execFileSync('curl',['-fsSG','--max-time','35','-A','WaterlooWalkIntersectionSurvey/1.0 (https://world.moulik.dev)',endpoint,'--data-urlencode','data='+queryOSM]))
assert.ok(!osm.remark&&osm.elements.length===4&&osm.elements.every(e=>e.type==='count'))
out.osm={endpoint,query:queryOSM,...osm.osm3s,counts:osm.elements.map(e=>Number(e.tags.nodes))}
console.log(JSON.stringify(out,null,2))
