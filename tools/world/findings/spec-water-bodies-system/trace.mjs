// Run from the submitted source. Add --live to recount the seven municipal feeds.
import {readFileSync,readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const json=f=>JSON.parse(readFileSync(f,'utf8'))
const map=json('public/assets/campus.json')
const group=rows=>Object.fromEntries(Object.entries(Object.groupBy(rows,x=>x??'unknown')).map(([k,v])=>[k,v.length]))
const water=map.areas.filter(a=>a.type==='water'),streams=map.streets.filter(a=>a.type==='stream')
const deps=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>json('design/wishlist/'+f).filter(v=>v.deps?.includes('water-bodies-system')).map(v=>v.id)).sort()
console.log(map.date,water.length,streams.length,new Set(map.tiles).size,group(water.map(a=>a.name)),group(streams.map(a=>a.name)),deps.length,deps)
const tags={
  shore:/\.wet\s*\(|\.swimmable\b|\b(?:acceptSwim|coveClearance|swimSurface|silverLevel|tailLevel|silverMirror|silverView|fallHeight|silverMap|spillPath)\b/,
  motion:/\.swimming\b|\.swimDepth\b|\.swimPhase\b|\.swim\(|\bsubmerged\b/,
  map:/['"](?:water|stream|Silver Lake|Laurel Creek|Laurel Creek spillway)['"]|park-(?:water|weir|lake)|\b(?:streams|bridges)\.(?:at|addBox)/,
  qa:/\b(?:walk|w)\.(?:go|freeze|phys|render|update|streaming|clockQA)\b|tests\/world\.mjs|(?:import|from).*world\.mjs/,
  core:/['"][^'"]*(?:physics|layout|height|camera|ground-surfaces|player-controller|physics-and-ragdoll|world-streaming|wind-field\/water)\.(?:ts|mjs)|campus\.json|ground\.bin|cover\.bin/,
  lifetime:/\b(?:WeakMap|WeakSet|onCleanup|installed|localStorage|sessionStorage|pagehide|ctx\.saved|cache|initialized|bindOnce)\b/
}
for(const base of ['src','tests','tools']){
  const files={}
  for(const f of readdirSync(base,{recursive:true}).sort()){
    if(!/\.(?:ts|m?js|py|sh|html)$/.test(f)||f.startsWith('world/findings/spec-water-bodies-system/'))continue
    const code=readFileSync(base+'/'+f,'utf8')
    const hits=Object.keys(tags).filter(k=>tags[k].test(code))
    if(hits.length)files[f]=hits
  }
  console.log(base,Object.keys(files).length,JSON.stringify(files))
}
if(process.argv.includes('--live')){
  const feeds=[
    ['WaterFeatures_Creeks','TYPE'],['WaterFeatures_WaterBodies','TYPE'],['Stormwater_Ponds','ASSET_TYPE','PERMANENTPOOLDEPTH'],['Wetlands','WETLAND_TY'],
    ['Storm_Stream_Reach','CATEGORY','CHANNEL'],['River_Creeks_Ponds_and_Lakes','WATERCOURSE_TYPE'],['Storm_Facilities','FACILITY_TYPE']
  ]
  const request=url=>JSON.parse(execFileSync('curl',['-fsSL','--max-time','35','--retry','1',url],{maxBuffer:3000000}))
  for(const [i,[service,...fields]] of feeds.entries()){
    const host=i<4?'services.arcgis.com/ZpeBVw5o1kjit7LT':'services1.arcgis.com/qAo1OsXi67t7XgmS'
    const layer='https://'+host+'/arcgis/rest/services/'+service+'/FeatureServer/0'
    const date=new Date(request(layer+'?f=json').editingInfo.dataLastEditDate).toISOString()
    const rows=request(layer+'/query?where=1%3D1&outFields='+fields.join('%2C')+'&returnGeometry=false&f=json')
    if(rows.exceededTransferLimit||!rows.features)throw Error('Incomplete '+service)
    console.log(service,date,rows.features.length,...fields.map(k=>group(rows.features.map(r=>r.attributes[k]))))
  }
}
