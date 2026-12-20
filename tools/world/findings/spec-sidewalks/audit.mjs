// From the source root. --live adds read-only municipal queries and aerial strip measurements.
import {execFileSync} from 'node:child_process'
import {readFileSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import proj4 from 'proj4'
import {load} from '../../wishlist.mjs'
import {partition} from '../../../things/navigation/pack.mjs'
import {search,fits} from '../../../../src/things/navigation/search.ts'
import {point,east,south} from '../../../elevation.mjs'

const read=p=>JSON.parse(readFileSync(p,'utf8'))
const {streets,tiles,date,streetPlan}=read('public/assets/campus.json')
const walks=read('tools/streets-city.json').walks
const count=(data,key)=>Object.fromEntries(Object.entries(Object.groupBy(data,key)).map(([k,v])=>[k,v.length]))
const inventory={}
const matches={
  layout:/\b(?:Sidewalks?|sidewalks?|walkways|streets-city|streets-detail|streetPlan|groundAt|groundRegion|stageGround)\b|\.streets\b/,
  ambient:/\b(?:Stroll|pathways|companionSeed|walkKey|pathKey)\b|\.walks\b|\b(?:crowd|dog-walk|path-seeds|paths)\.ts/,
  routing:/navigation\/|\.navigation\b|\b(?:navigationPorts|navigationCosts|registerNetwork|clearSection|guidance)\b/,
  shared:/\b(?:height|layout|terrain|physics|graphics|aerial|sound|grass|surfaces|streets|world|terrain-mask)\.(ts|mjs)|campus\.json|cover\.bin|ground\.bin/,
  replay:/\bwalk\.(?:render|freeze|go|info|groundQA)|[?]qa\b|#scene|#loading/
}
for(const dir of ['src','tests','tools']){
  for(const file of readdirSync(dir,{recursive:true}).sort()){
    if(!/\.(?:[cm]?js|ts|py|sh)$/.test(file)||/claim|secret|spec-sidewalks/i.test(file))continue
    const name=dir+'/'+file,code=readFileSync(name,'utf8')
    const tags=Object.keys(matches).filter(tag=>matches[tag].test(code))
    if(tags.length)inventory[name]=tags
  }
}
const folder='tools/things/street-furniture-survey/'
const roads=readdirSync(folder).filter(n=>/^k-roads-.*\.json\.gz$/.test(n))
if(roads.length!==1)throw Error('Check the Kitchener road lock')
const floral=JSON.parse(gunzipSync(readFileSync(folder+roads[0]))).data.flatMap(p=>p.features)
 .filter(f=>f.attributes.ROADSEGMENTID===10068).map(({attributes,geometry:g})=>
 [attributes.STREET,attributes.FROM_STREET,attributes.TO_STREET,point(...g.paths[0][0]),point(...g.paths[0].at(-1))])
const consumers=load().filter(w=>w.deps.includes('sidewalks')).map(w=>w.id)
// Check 5 in strip-local metres. Only the planner is exercised here.
function route(gap,closed){
  const foot=(p,cross=false)=>({type:'foot',p,w:1.5,surface:cross?'asphalt':'concrete',cross})
  const west=gap?[foot([[0,1],[0,-5]]),foot([[0,-7],[0,-12]])]:[foot([[0,1],[0,-12]])]
  const lines=[...west,foot([[6,1],[6,-12]]),foot([[0,-3],[6,-3]],true),foot([[0,-9],[6,-9]],true)]
  const edges=[...partition(lines).values()].flat()
  if(closed)for(const e of edges)if(e.gate&&e.a[1]===-9)e.closed=true
  const r=search(edges,{actor:'321',trip:'sidewalk',departure:0,start:{x:0,z:-2,support:'ground'},
    goal:{x:0,z:-10,support:'ground'},profile:{mode:'walk',pace:1}})
  return r?{metres:r.metres,seconds:r.seconds,gates:r.sections.filter(e=>e.gate).map(e=>e.gate)}:null
}
const routes={whole:route(false,false),gap:route(true,false),closed:route(true,true),
  widths:[.599,.600,.601].map(w=>fits(w,{mode:'walk'}))}
const summary={routes,date,tiles:tiles.length,walks:count(walks,r=>r[0]),rows:count(streets,r=>r.type),
  controls:[5218,2595,4861,1355,1357,2635].map(i=>[i,streets[i].type,streets[i].surface,streets[i].w]),
  driveway:streetPlan.curbs[211].slice(0,2),floral,consumers,files:count(Object.keys(inventory),n=>n.split('/')[0])}
const sources={
  w:'https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Sidewalks/FeatureServer/0',
  b:'https://gis.waterloo.ca/maps/rest/services/Public/Public_WinterSidewalkClearing/MapServer/0',
  k:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Sidewalks/FeatureServer/0',
  a:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/arcgis/rest/services/Active_Transportation/FeatureServer/0'
}
const get=url=>execFileSync('curl',['-fsSL','--compressed','--max-time','60','--retry','2',url],{maxBuffer:16000000})
function query(id,q){
  const data=JSON.parse(get(sources[id]+'/query?'+new URLSearchParams({f:'json',...q})))
  if(data.error)throw Error(id+': '+JSON.stringify(data.error))
  return data
}
function survey(id){
  const where=id==='b'?"PATH_TYPE='Sidewalk'":'1=1'
  const n=query(id,{where,returnCountOnly:true}).count
  const outFields=id==='w'?'OBJECTID,SEGMENT_ID,STATUS,PATH_TYPE,SURFACE,BLVD_TYPE,LENGTH_M':id==='b'?
   'OBJECTID,ASSET_ID,SEGMENT_ID,LIFECYCLESTATUS,COMPOSITION,WIDTH_M,BLVD_TYPE,UPDATE_DATE,SHAPE.LEN':
   'OBJECTID,ACTIVETRANSPORTID,STATUS,SUBCATEGORY,FEATURE_TYPE,STREET,ROADSEGMENTID,ROADSEGMENT_SIDE,SURFACE_MATERIAL,WIDTH_M,Shape__Length'
  const rows=[]
  while(rows.length<n){
    const page=query(id,{where,outFields,returnGeometry:false,orderByFields:'OBJECTID ASC',resultOffset:rows.length,resultRecordCount:1000})
    if(!page.features.length)throw Error('Incomplete '+id)
    rows.push(...page.features.map(f=>f.attributes))
  }
  if(!n||rows.length!==n||query(id,{where,returnCountOnly:true}).count!==n||new Set(rows.map(r=>r.OBJECTID)).size!==n)throw Error('Check pagination of '+id)
  const length=id==='w'?'LENGTH_M':id==='b'?'SHAPE.LEN':'Shape__Length'
  if(rows.some(r=>!Number.isFinite(r[length])||r[length]<0))throw Error('Invalid length in '+id)
  const total=list=>[list.length,+list.reduce((s,r)=>s+r[length],0).toFixed(3)]
  const group=(list,key)=>Object.fromEntries(Object.entries(Object.groupBy(list,r=>r[key])).map(([k,v])=>[k,total(v)]))
  const selected=rows.filter(r=>id==='w'?r.PATH_TYPE==='Sidewalk'&&r.STATUS==='Active':id==='b'?r.LIFECYCLESTATUS==='Active':
   r.STATUS==='ACTIVE'&&['SIDEWALK','CONTINUOUS SIDEWALK'].includes(r.SUBCATEGORY))
  const key=id==='w'?'SEGMENT_ID':id==='b'?'ASSET_ID':'ACTIVETRANSPORTID'
  const ids=new Set(selected.map(r=>r[key]))
  const fields=id==='w'?['SURFACE','BLVD_TYPE']:id==='b'?['COMPOSITION','WIDTH_M','BLVD_TYPE']:
   ['SUBCATEGORY','SURFACE_MATERIAL','WIDTH_M','FEATURE_TYPE']
  const report={all:total(rows),selected:total(selected),distinct:ids.size,
    ...Object.fromEntries(fields.map(k=>[k,group(selected,k)]))}
  if(id==='b'){
    report.latest=new Date(Math.max(...selected.map(r=>r.UPDATE_DATE)))
    report.lifecycle=group(rows,'LIFECYCLESTATUS')
  }
  if(id==='a'){
    report.virtual=total(selected.filter(r=>[r.FEATURE_TYPE,r.SURFACE_MATERIAL].includes('NA (VIRTUAL LINK)')))
    report.examples=selected.filter(r=>[6668,10068].includes(r.ROADSEGMENTID))
    report.floral=group(rows.filter(r=>r.ROADSEGMENTID===10068),'SUBCATEGORY')
  }
  return {ids,report}
}
async function live(){
  const {w,b,k,a}=Object.fromEntries(Object.keys(sources).map(k=>[k,survey(k)]))
  const drive=query('b',{geometry:'537419,4813412,537481,4813458',geometryType:'esriGeometryEnvelope',inSR:26917,
    spatialRel:'esriSpatialRelIntersects',outFields:'ASSET_ID,SEGMENT_ID,PATH_TYPE,COMPOSITION,LIFECYCLESTATUS,WIDTH_M',returnGeometry:true,outSR:4326})
  if(drive.exceededTransferLimit)throw Error('Check the Drive envelope query')
  const approach=drive.features.map(({attributes,geometry})=>({...attributes,
    nearby:geometry.paths.flat().map(p=>point(...p)).filter(([x,z])=>Math.hypot(x-405.70,z+320.32)<45)}))
  const {imagery:i}=read('tools/world/findings/spec-curbs-and-gutters/controls.json')
  const [,size,bbox]=i.views.find(v=>v[0]==='Creek')
  const [left,,,top]=bbox.split(',').map(Number)
  const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs')
  const projected=[168.95,172.85,174.4].map(x=>{
    const [u,v]=utm.forward([-80.542+x/east,43.47-1230.98/south])
    return [x,10*(u-left),10*(top-v)]
  })
  const pixels={}
  for(const layers of i.layers){
    const image=await loadImage(get(i.endpoint+'?'+new URLSearchParams({...i.parameters,bbox,size,layers})))
    if(image.width!==500||image.height!==500)throw Error('Unexpected aerial dimensions')
    const ctx=createCanvas(500,500).getContext('2d')
    ctx.drawImage(image,0,0)
    const row=ctx.getImageData(0,260,500,1).data
    pixels[layers]=Array.from({length:60},(_,j)=>180+j).filter(x=>row[4*x]+row[4*x+1]+row[4*x+2]>=3*160)
  }
  return {w:w.report,b:b.report,k:k.report,a:a.report,shared:k.ids.intersection(a.ids).size,
    olderOnly:k.ids.difference(a.ids).size,newerOnly:a.ids.difference(k.ids).size,
    drive:approach,projected,pixels}
}
console.log(JSON.stringify({summary,municipal:process.argv.includes('--live')?await live():undefined,inventory},null,2))
