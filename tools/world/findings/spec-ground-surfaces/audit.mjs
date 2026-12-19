// Run from the synchronized source with node tools/world/findings/spec-ground-surfaces/audit.mjs.
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {data,phys,ground} from '../../../../tests/world.mjs'
import {Walker} from '../../../../src/physics.ts'
import {pathPoint,laidAt,eastInset} from '../../../../src/two-row-path.ts'
import {floorType} from '../../../../src/sound.ts'

const tally=items=>Object.fromEntries(Object.entries(Object.groupBy(items,x=>x.type)).map(([k,v])=>[k,v.length]))
const keys=new Set(data.tiles)
let edges=0
for(const key of keys){
  const [i,j]=key.split('_').map(Number)
  for(const k of [i+1+'_'+j,i+'_'+(j+1)])if(keys.has(k))edges++
}
const cover=Array(16).fill(0)
for(const b of ground.cover){cover[b&15]++;cover[b>>4]++}
const consumers={}
for(const file of readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).sort()){
  const direct=JSON.parse(readFileSync('design/wishlist/'+file)).filter(x=>x.deps?.includes('ground-surfaces'))
  if(direct.length)consumers[file]=direct.map(x=>x.id)
}
const edge=[-.25,-.01,.01,.25,.5].map(offset=>{
  const [x,z]=pathPoint(51,eastInset(51)-3.2+offset)
  return {offset,x,z,laid:laidAt(x,z),cover:ground.surface(x,z),sound:floorType(ground,x,z)}
})
const walk=[]
for(const sign of [1,-1]){
  const w=new Walker(),x=79.829-sign,z=-300,yaw=-Math.PI/2
  w.teleport(x,phys.height(x,z),z,yaw)
  let peak=0,air=0
  for(let i=0;i<240;i++){
    w.tick(1/120,{forward:i<180?sign:0,right:0,run:false,jump:false},yaw,phys)
    peak=Math.max(peak,w.y-ground.at(w.x,w.z))
    if(!w.grounded)air++
  }
  walk.push({sign,peak,air,x:w.x,y:w.y,z:w.z})
}
const patterns={
  contact:/\b(?:terrain|ground)\??\.(?:at|raw|surface|grade|fine|cover)\b|\b(?:phys|physics)\.height\(|\bplan\.floor\(|\b(?:floorType|lawnAt|stationCurbs|curb)\(|new (?:Ground|Terrain|Plan|Physics)\(/,
  map:/\b(?:ground\.bin|cover\.bin|campus\.json|land\/|COVER_SIDE|coverMaterial|rasterize|paintBand|joinGutters|surfaces\.mjs|cover\.mjs|terrain-mask\.mjs)\b/,
  render:/\b(?:groundMask|maskTex|pathPaving|terrain\.(?:tiles|pending|all|load|near|loadStart|update|shape|group)|aerial\.fly|gfx\.material|walk\.(?:go|render|freeze|info))\b/,
  shared:/\b(?:world\.mjs|height\.ts|terrain\.ts|streets\.ts|graphics\.ts|physics\.ts|aerial\.ts|two-row-path\.ts|layout\.ts|grass\.ts|sound\.ts)\b/
}
const inventory={}
for(const base of ['src','tests','tools']){
  for(const file of readdirSync(base,{recursive:true}).sort()){
    if(!/\.(?:ts|js|mjs|py|sh)$/.test(file)||file.startsWith('world/findings/spec-ground-surfaces/'))continue
    const text=readFileSync(base+'/'+file,'utf8')
    const groups=Object.keys(patterns).filter(k=>patterns[k].test(text))
    if(groups.length)inventory[base+'/'+file]=groups
  }
}
console.log(JSON.stringify({date:data.date,keys:keys.size,edges,missing:[...keys].filter(k=>!existsSync('public/assets/land/'+k+'.png')),
  streets:tally(data.streets),sky:data.streets.filter(s=>s.sky).length,areas:tally(data.areas),curbs:data.streetPlan.curbs.length,
  paint:data.streetPlan.paint.length,patches:data.streetPlan.patches.length,cover,edge,walk,consumers,inventory},null,2))
