// Run from source. Add --live for a fresh public survey. Nothing is written.
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {load} from '../../wishlist.mjs'
import {drivewayCurb} from '../../../../src/streets.ts'
import {floorType} from '../../../../src/sound.ts'
import {ground,data} from '../../../../tests/world.mjs'

const survey=JSON.parse(readFileSync('tools/city-driveways.json'))
const {date,tiles,streets,blocks,streetPlan}=data
const count=(a,key)=>Object.fromEntries(Object.entries(Object.groupBy(a,key)).map(([k,v])=>[k,v.length]))
const magnitude=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
const length=p=>p.slice(1).reduce((t,q,i)=>t+magnitude(p[i],q),0)
const drives=streets.filter(l=>l.type==='driveway')
const widths=drives.map(r=>r.w),lengths=drives.map(r=>length(r.p))
const starts=new Set(drives.map(r=>r.p[0].join(',')))
const matches=Object.values(survey).filter(r=>starts.has(r.slice(0,2).join(',')))
const consumers=load().filter(x=>x.deps.includes('residential-driveways')).map(x=>x.id)
const summary={date,tiles:new Set(tiles).size,candidates:Object.keys(survey).length,matchedOrigins:matches.length,
  driveways:drives.length,finish:count(drives,r=>r.surface),vertices:count(drives,r=>r.p.length),
  widths:[Math.min(...widths),Math.max(...widths)],minimum:widths.filter(w=>w===2.56).length,
  lengths:[Math.min(...lengths),Math.max(...lengths)],totalMetres:lengths.reduce((a,b)=>a+b,0),
  service:streets.filter(l=>l.type==='service').length,approaches:count(streets.filter(l=>l.type==='approach'),l=>l.surface),
  garageFields:blocks.filter(b=>b.city?.garage).length,consumers}
const hit=([x,z])=>({x,z,y:ground.at(x,z),code:ground.surface(x,z),sound:floorType(ground,x,z)})
const crossing=(i,j,id)=>{
  const {p,w}=streets[i],[[x,z],[u,v]]=p
  const walk=streets[2234],[[a,b],[c,d]]=walk.p.slice(j)
  const t=((a-x)*(d-b)-(b-z)*(c-a))/((u-x)*(d-b)-(v-z)*(c-a))
  const mid=[x+t*(u-x),z+t*(v-z)],yaw=Math.atan2(x-u,z-v)
  if(t<0||t>1||Math.abs(magnitude([a,b],mid)+magnitude(mid,[c,d])-Math.hypot(a-c,b-d))>1e-6)throw Error('Recheck crossing')
  const offset=s=>[mid[0]+Math.sin(yaw)*s,mid[1]+Math.cos(yaw)*s]
  let speed=0,run=0
  for(let step=0;step<240;step++){
    speed=step<180?1.93+(speed-1.93)*Math.exp(-12/120):speed*Math.exp(-18/120)
    run+=speed/120
  }
  return {i,id,p,w,length:length(p),garage:blocks.find(b=>b.id===id).city.garage,walk:walk.w,t,yaw,run,
    samples:[1.4,0,-1.4].map(s=>hit(offset(s))),ends:[offset(1.4-run),offset(run-1.4)]}
}
const controls={
  home:crossing(5346,17,220675423),bend:crossing(5350,11,220675428),
  sunview:[5267,5268].map(i=>streets[i]),
  sunProbes:[1.5,3,4,4.5].map(s=>{
    const [[x,z],[a,b]]=streets[5268].p
    const yaw=Math.atan2(x-a,z-b)
    return hit([x-s*Math.sin(yaw),z-s*Math.cos(yaw)])
  }),
  gap:[streetPlan.curbs[904],streetPlan.curbs[905]].map(r=>r.toSorted((a,b)=>
    magnitude(a,streets[5346].p[0])-magnitude(b,streets[5346].p[0]))[0]),
  plaza:hit([405.7,-320.32]),cuts:streetPlan.curbs.flatMap((p,i)=>{
    const cut=drivewayCurb(p)
    return cut?[{i,flush:cut.flush,length:length(cut.flush)}]:[]
  })}
controls.gapMetres=magnitude(...controls.gap)

// A deliberately inclusive migration index. A caller can exercise several paths.
const inventory={}
const groups={
  access:/driveway|driveGround|brickerDrive|garage|cityAccess|gradeCity|gradeThresholds|extendApproaches|homeEntries|apron|city-access|city-homes/i,
  map:/\b(?:campus\.json|ground\.bin|cover\.bin|streetPlan|drivewayCuts|addWalks|paintBand|land\/|surfaces\.mjs|cover\.mjs|streets-.*?\.mjs|terrain-mask\.mjs)\b|\.streets\b/,
  contact:/\b(?:ground|terrain)\??\.(?:at|raw|surface|baseSurface|grade|fine|cover)|groundAt|groundContact|stageGround|sweepGround|groundRegion|floorType|\.height\(|plan\.floor\(/,
  shared:/\b(?:world\.mjs|height\.ts|layout\.ts|terrain\.ts|streets\.ts|graphics\.ts|physics\.ts|aerial\.ts|grass\.ts|sound\.ts|city-skin\.ts|motors\.ts|driving\.ts)\b/,
  replay:/[?]qa\b|#scene|#loading|walk\.(?:go|render|freeze|info|groundQA|terrain|chase)/
}
for(const dir of ['src','tools','tests']){
  for(const f of readdirSync(dir,{recursive:true}).sort()){
    if(!/\.(?:[cm]?js|ts|py|sh)$/.test(f)||/claim|secret|spec-residential-driveways/i.test(f))continue
    const key=dir+'/'+f,code=readFileSync(key,'utf8')
    const tags=Object.keys(groups).filter(k=>groups[k].test(code))
    if(tags.length)inventory[key]=tags
  }
}
summary.files=count(Object.keys(inventory),p=>p.split('/')[0])

const query='[out:json][timeout:50];area(3602062154)->.w;area(3602062153)->.k;.w out ids;way[highway=service][service=driveway](area.w);out count;out tags;.k out ids;way[highway=service][service=driveway](area.k);out count;out tags;'
const sources={
  overpass:'https://overpass.openstreetmap.fr/api/interpreter',
  waterloo:'https://services.arcgis.com/ZpeBVw5o1kjit7LT/arcgis/rest/services/Property_Fabric/FeatureServer/1358',
  kitchener:'https://mobile25.kitchener.ca/legacy/rest/services/Basemaps/Property_Boundaries/MapServer/49',
  buildings:'https://services1.arcgis.com/qAo1OsXi67t7XgmS/ArcGIS/rest/services/Building_Outlines/FeatureServer/0',
  archive:'https://gis.waterloo.ca/maps/rest/services/Public/Public_Imagery_Archive/MapServer/export'
}
const get=(url,args)=>execFileSync('curl',['-fsSL','--max-time','65','--compressed',url+'?'+new URLSearchParams(args)],{maxBuffer:16000000})
function layer(name,params){
  const result=JSON.parse(get(sources[name]+'/query',{f:'json',...params}))
  if(result.error||result.exceededTransferLimit)throw Error('Check layer '+name)
  return result
}
async function live(){
  const osm=JSON.parse(get(sources.overpass,{data:query}))
  if(osm.remark)throw Error('Incomplete Overpass result')
  const rows={},totals={}
  let key
  for(const e of osm.elements){
    if(e.type==='area'){key=e.id;rows[key]=[]}
    else if(e.type==='count')totals[key]=+e.tags.ways
    else if(e.type==='way')rows[key].push(e)
  }
  const ways={}
  for(const id of [3602062154,3602062153]){
    const a=rows[id]
    if(!a?.length||a.length!==totals[id]||new Set(a.map(e=>e.id)).size!==a.length)throw Error('Check area '+id)
    ways[id]={count:a.length,surface:count(a,e=>e.tags.surface??'untagged'),
      widths:a.filter(e=>e.tags.width!=null).map(e=>[e.id,e.tags.width])}
  }
  const total=(name,where='1=1')=>layer(name,{where,returnCountOnly:true}).count
  const parcels={waterloo:total('waterloo'),waterlooActiveSurfaceP:total('waterloo',"TYPE='P' AND PARCELTYPE='SURFACE PROPERTY PARCEL' AND STATUS='ACTIVE'"),
   kitchener:total('kitchener'),kitchenerResidential:total('kitchener',"LAND_USE_CATEGORY='RESIDENTIAL'"),buildings:total('buildings')}
  const sites=['537333.77,4810507.44','542963.26,4810505.15'].map(geometry=>layer('kitchener',{
    geometry,geometryType:'esriGeometryPoint',inSR:26917,spatialRel:'esriSpatialRelIntersects',
    outFields:'PARCELID,LAND_USE_CATEGORY',returnGeometry:false}).features.map(f=>f.attributes))
  const neighbours=layer('kitchener',{where:'PARCELID in (50001128,50001127)',outFields:'PARCELID,LAND_USE_CATEGORY',
    returnGeometry:true,outSR:26917,geometryPrecision:2}).features
  const parcelsById=neighbours.toSorted((a,b)=>b.attributes.PARCELID-a.attributes.PARCELID)
  const rings=parcelsById.map(f=>f.geometry.rings[0].slice(1))
  if(rings.length!==2)throw Error('Check Wellington parcel IDs')
  const common=rings[0].filter(p=>rings[1].some(q=>p[0]===q[0]&&p[1]===q[1]))
  if(common.length!==2)throw Error('Recheck the shared Wellington edge')
  const wellington={parcels:parcelsById.map(f=>f.attributes.PARCELID),commonEdgeMetres:magnitude(...common)}
  const strips={}
  for(const id of [44,43]){
    const image=await loadImage(get(sources.archive,{bbox:'536499,4812354,536539,4812394',
     bboxSR:26917,imageSR:26917,size:'400,400',layers:'show:'+id,format:'jpg',f:'image'}))
    if(image.width!==400||image.height!==400)throw Error('Unexpected image dimensions')
    const g=createCanvas(400,400).getContext('2d')
    g.drawImage(image,0,0)
    strips[id]=[242,255,282].map(y=>{
      const row=g.getImageData(0,y,400,1).data
      const bright=x=>row[4*x]+row[4*x+1]+row[4*x+2]>=3*130
      if(!bright(200))return [y,null]
      let a=200,b=200
      while(a>150&&bright(a-1))--a
      while(b<254&&bright(b+1))++b
      return [y,a,b,b-a+1]
    })
  }
  return {edition:osm.osm3s,ways,parcels,sites,wellington,strips}
}
console.log(JSON.stringify({summary,controls,sources,query,live:process.argv.includes('--live')?await live():undefined,inventory},null,2))
