// List all matching owners, adapters, test fixtures and replay imports at the checked revision.
import {readFileSync,readdirSync} from 'node:fs'
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const data=json('public/assets/campus.json'),survey=json('tools/survey/terrain.json')
const bytes=readFileSync('public/assets/ground.bin')
let low=Infinity,high=-Infinity
for(let i=0;i<bytes.length;i+=2){
 const cm=bytes.readInt16LE(i)
 low=Math.min(low,cm)
 high=Math.max(high,cm)
}
const groups={
 base:/\b(?:Ground|LocalGround|Grade|groundSize|gradeThresholds|sampleView|COVER_HALF|COVER_SIDE)\b|\.(?:raw|baseSurface|grade|interpolate)\(|\b(?:terrain|ground)\??\.(?:at|fine|data|width|half|cover|surface|finished)\b/,
 support:/\b(?:Plan|Physics|Terrain|Walker|Surfaces|stationCurbs|lawnAt|floorType|groundQA)\b|\.(?:groundAt|supportsAt|sweepGround|groundRegion|stageGround|floor|height)\(/,
 build:/ground\.bin|cover\.bin|campus\.json|terrain\.json|(?:dtm|dsm)[-.]|elevation\.mjs|laser\.py|cloud\.mjs|ground-surfaces|world-streaming|level-of-detail|placement-data|tools\/(?:build|map)\.mjs/,
 shared:/\b(?:world\.mjs|height\.ts|terrain\.ts|physics\.ts|layout\.ts|aerial\.ts|geo\.ts|terrain-mask\.mjs|graphics\.ts|streets\.ts)|\bwalk\.(?:terrain|freeze|go|update|chase|render|info)\b/,
 lifetime:/\b(?:localStorage|sessionStorage|pagehide|WeakMap|WeakSet|onCleanup|fitted|installed|groundReady|groundChanged)\b/
}
const inventory={},files={}
for(const base of ['src','tests','tools']){
 for(const file of readdirSync(base,{recursive:true}).sort()){
  if(!/\.(?:ts|js|mjs|py|sh|html)$/.test(file)||file.startsWith('world/findings/spec-city-terrain-elevation/'))continue
  const name=base+'/'+file,code=readFileSync(name,'utf8')
  const tags=Object.entries(groups).filter(([,p])=>p.test(code)).map(([g])=>g)
  if(tags.length)inventory[name]=tags
 }
 files[base]=Object.keys(inventory).filter(k=>k.startsWith(base+'/')).length
}
const consumers=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).sort()
 .flatMap(f=>json('design/wishlist/'+f).filter(row=>row.deps?.includes('city-terrain-elevation')).map(row=>row.id))
const counts=list=>Object.fromEntries(Object.entries(Object.groupBy(list,row=>row.type)).map(([k,v])=>[k,v.length]))
console.log(JSON.stringify({date:data.date,bytes:bytes.length,low,high,corrections:survey.points.length/2,
 tiles:new Set(data.tiles).size,blocks:data.blocks.length,visit:data.blocks.filter(x=>x.visit).length,
 streets:counts(data.streets),areas:counts(data.areas),direct:consumers.length,consumers,files,inventory},null,2))
