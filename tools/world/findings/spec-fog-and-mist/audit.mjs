// From source with Node 24. --live checks public layers in both cities.
import {readFileSync, readdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {insideWorld, inRing, bounds} from '../../../../src/geo.ts'
import {Ground} from '../../../../src/height.ts'
import {load} from '../../wishlist.mjs'

const json = path => JSON.parse(readFileSync(path, 'utf8'))
const map = json('public/assets/campus.json')
const ground = new Ground(...['ground', 'cover'].map(name => {
  const b = readFileSync('public/assets/' + name + '.bin')
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)
}))
const lakes = map.areas.filter(a => a.type === 'water' && ['Silver Lake', 'Columbia Lake'].includes(a.name))
const streams = map.streets.filter(s => s.type === 'stream' && s.name === 'Laurel Creek')
const fields = map.areas.filter(a => a.type === 'pitch' && /^(Playing Field [0-9]+|Warrior Field)$/.test(a.name))
const grass = map.areas.filter(a => {
  const [x,z,u,v] = bounds(a.p)
  return a.type === 'grass' && x < 150 && u > -1400 && z < -300 && v > -1500
})
console.log('north grass candidates',grass.length)
const centre = ([x,z,u,v]) => [Math.round((x+u)/2),Math.round((z+v)/2)]
const report = (name, x, z) => console.log(name, x, z, insideWorld(x,z), ground.raw(x,z), ground.baseSurface(x,z))
console.log(map.date, new Set(map.tiles).size, map.trees.length, map.blocks.filter(b => b.city && b.h >= 12 && b.ref !== 'CSB').length,
  map.blocks.filter(b => b.ref === 'CSB').length, lakes.length, streams.length, fields.length)
for (const a of [...lakes,...fields]) {
  const box = bounds(a.p)
  console.log(a.name || a.type, box)
  const p = a.name === 'Silver Lake' ? [1101,421] : centre(box)
  if (inRing(...p,a.p)) report('inside polygon',...p)
}
report('Laurel vertex',...streams[0].p[0])
console.log('consumers',load().filter(i => i.deps.includes('fog-and-mist')).map(i => i.id))
const {rowSpans,points} = json('tools/world/findings/spec-city-terrain-elevation/readings.json')
const keys = new Set()
for (const rows of Object.values(rowSpans)) for (const [j,a,b] of rows) for (let i=a;i<=b;i++) keys.add(i+'_'+j)
console.log('city keys',keys.size,'campus overlap',map.tiles.filter(k => keys.has(k)).length)
console.log('Doon',points.filter(p => p[0].startsWith('Doon')))
const paths = /\b(?:registerLayer|rendererSky|throughAir|columnUniforms|extendColumn|prepareSky|renderBinding|nightFog|specimen|skyQA|weatherQA)\b|(?:sky-and-atmosphere|night-light-rendering|weather-system)\/|\/trees\.ts/
for (const root of ['src','tools','tests']) {
  const files = readdirSync(root,{recursive:true}).filter(f => /\.(?:ts|m?js|py)$/.test(f) && !f.startsWith('world/findings/spec-fog-and-mist/'))
  const hits = files.filter(f => paths.test(readFileSync(root+'/'+f,'utf8'))).sort()
  console.log(root,hits.length,JSON.stringify(hits))
}
if (process.argv.includes('--live')) {
  function query(name,options) {
    const host = name.startsWith('WaterFeatures_') ? 'services.arcgis.com/ZpeBVw5o1kjit7LT' : 'services1.arcgis.com/qAo1OsXi67t7XgmS'
    const base = 'https://'+host+'/arcgis/rest/services/'+name+'/FeatureServer/0'
    const url = base+(options?'/query':'')+'?'+new URLSearchParams({f:'json',...options})
    const r = JSON.parse(execFileSync('curl',['-fsSL','--max-time','25','--retry','1',url],{maxBuffer:6000000}))
    if (r.error || r.exceededTransferLimit) throw Error('Incomplete '+name)
    return r
  }
  const elc = 'Park_Natural_Area_Ecological_Land_Classification', water = 'River_Creeks_Ponds_and_Lakes'
  for (const layer of ['WaterFeatures_Creeks','WaterFeatures_WaterBodies']) {
    const rows = query(layer,{where:"UPPER(NAME) IN ('LAUREL CREEK','COLUMBIA LAKE','SILVER LAKE')",outFields:'OBJECTID,NAME,TYPE',returnGeometry:false}).features
    for (const [name,g] of Object.entries(Object.groupBy(rows,f=>f.attributes.NAME))) console.log(name,g.length,g.map(f=>f.attributes.OBJECTID).join(','))
  }
  for (const layer of [elc,water,'WaterFeatures_Creeks','WaterFeatures_WaterBodies']) console.log(layer,new Date(query(layer).editingInfo.dataLastEditDate).toISOString())
  const rows = query(elc,{where:"PARKNAME='Huron Natural Area' AND STATUS='ACTIVE'",outFields:'OBJECTID,ELC_CODE,ELC_DESC,AREA_HA',returnGeometry:false}).features.map(f=>f.attributes)
  console.log('Huron',rows.length)
  for (const [k,g] of Object.entries(Object.groupBy(rows,r=>/^(SW|MA|OA|SA|OW)/.exec(r.ELC_CODE)?.[0] ?? (r.ELC_DESC==='Open Aquatic'?'conflict':'other')))) {
    console.log(k,g.length,g.reduce((n,r)=>n+r.AREA_HA,0),g.map(r=>r.OBJECTID).join(','))
  }
  // Pick one 2 m grid point in each polygon near the stated hint. Test holes by parity.
  for (const [layer,id,x,z] of [[water,40,3572,2623],[elc,449,4705,7472],[water,272,9000,6900],[water,272,10530,8440]]) {
    const f = query(layer,{where:'OBJECTID='+id,outFields:'OBJECTID',outSR:4326,maxAllowableOffset:0.000005,returnGeometry:true}).features[0]
    const rings = f.geometry.rings.map(r=>r.map(([lon,lat])=>[(lon+80.542)*80920,(43.47-lat)*111110]))
    const inside = (u,v) => rings.reduce((b,r)=>b!==inRing(u,v,r),false)
    const pts = rings.flat().sort(([a,b],[c,d])=>Math.hypot(a-x,b-z)-Math.hypot(c-x,d-z))
    const [u,v] = inside(x,z)?[x,z]:pts[0]
    let best
    for (let i=-20;i<=20;i+=2) for (let j=-20;j<=20;j+=2) {
      const p = [2*Math.round(u/2)+i,2*Math.round(v/2)+j]
      if ((!best || Math.hypot(i,j)<best[2]) && inside(...p) && [[8,0],[-8,0],[0,8],[0,-8]].every(([a,b])=>inside(p[0]+a,p[1]+b))) best = [...p,Math.hypot(i,j)]
    }
    if (!best) throw Error('No interior sample for '+id)
    console.log('interior',id,best.slice(0,2),insideWorld(...best.slice(0,2)))
  }
}
