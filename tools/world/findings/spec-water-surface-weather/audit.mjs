import {readFileSync,readdirSync} from 'node:fs'
const json=path=>JSON.parse(readFileSync(path,'utf8'))
const m=json('public/assets/campus.json')
console.log(m.date,new Set(m.tiles).size)
for(const a of [m.areas.filter(a=>a.type==='water'),m.streets.filter(a=>a.type==='stream')]){
  const groups=Object.groupBy(a,a=>a.name||'unnamed')
  console.log(a.length,Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])))
}
for(const a of m.streets.filter(a=>a.type==='stream')){
  const pts=a.p.filter(([x,z])=>Math.hypot(x-516,z-334)<45)
  if(pts.length)console.log(a.name,a.width,pts)
}
const wants=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>json('design/wishlist/'+f))
console.log('dependants',wants.filter(a=>a.deps?.includes('water-surface-weather')))
for(const a of wants)if(['fallen-leaves','water-bodies-system','wind-field','rain-rendering','art-reference-set'].includes(a.id))console.log(a.id,a.want)
const used=/park-water|silverMirror|silverPlanarWeight|silverView|waterFlow|userData\.reflections|surfaceNoise|[.]shadeRings\(|[.]registerLiquid\(|wind-field\/water|water-surface-weather/
for(const root of ['src','tests','tools']){
  for(const f of readdirSync(root,{recursive:true}).sort()){
    if(!/\.(?:ts|m?js|py|sh)$/.test(f)||f.startsWith('world/findings/spec-water-surface-weather/'))continue
    if(used.test(readFileSync(root+'/'+f,'utf8')))console.log(root+'/'+f)
  }
}
