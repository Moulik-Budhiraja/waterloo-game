// Run at the worker source root. With --inventory, include caller paths by concern.
import {readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {load} from '../../wishlist.mjs'
import {point} from '../../../elevation.mjs'
import {universityPaint} from '../../../../src/albert-university.ts'
import {intervals} from '../../../../src/streets-paint.ts'
import {distSq,segments} from '../../../../src/geo.ts'
import {lanes} from '../../../things/navigation/lanes.mjs'
import proj4 from 'proj4'

const campus=JSON.parse(readFileSync('public/assets/campus.json'))
const {paint,symbols}=campus.streetPlan
const tally=(rows,f)=>Object.fromEntries(Object.entries(Object.groupBy(rows,f)).map(([k,list])=>[k,list.length]))
const dashes=paint.filter(r=>r.dash)
const runs=dashes.filter(r=>r.kind==='white'&&r.dash[0]>=2.96)
const range=a=>[Math.min(...a),Math.max(...a)]
const metres=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const fix=v=>+v.toFixed(6)
const bars=paint.flatMap(({p,w,kind},i)=>kind==='white'&&w>=.41&&w<.53?[...segments(p)].map(([a,b])=>({a,b,i})):[])
const graph=lanes(campus,new Map())
const stops=graph.slice(0,campus.drives.length).flatMap(l=>l.line.stops.map(([s,g,o],i)=>{
 const pt=l.at(s)
 let gap=Infinity,row
 for(const b of bars){
  const m=Math.sqrt(distSq(...pt,b.a,b.b))
  if(m<gap){gap=m;row=b.i}
 }
 return {lane:l.index,s,g,o,entry:l.entries[i],pt:pt.map(fix),row,gap:fix(gap)}
}))
const albert=stops.find(s=>s.lane===30&&s.o===31)
const corrected=universityPaint(paint[albert.row])
const aligned=fix(Math.sqrt(distSq(...albert.pt,...corrected.p)))
const marks=[278,351,424,487,912,925,2668].map(i=>{
 const {p,kind,w,dash}=paint[i]
 const len=[...segments(p)].reduce((a,s)=>a+s[2],0)
 const painted=[...intervals(paint[i])].flatMap(s=>s.parts).reduce((n,[a,b])=>n+b-a,0)
 return {i,kind,w,dash,start:p[0],end:p.at(-1),len:fix(len),painted:fix(painted)}
})
const grid=proj4('+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs','EPSG:4326')
// Visual centre picks, at pixel edges from upper left of the two cited exports.
const picks=[[255,677],[669,463],[562,752],[222,319],[255,360]].map(([u,v],i)=>{
 const [x,y]=i<3?[537458.6,4813397]:[537081.4,4813451.8]
 const p=point(...grid.forward([x+u/10,y-v/10]))
 const match=symbols.map(([a,b,angle,kind],index)=>({index,kind,anchor:[a,b],angle,d:fix(metres([a,b],p))})).sort((a,b)=>a.d-b.d)[0]
 return {pixel:[u,v],p,match}
})
const consumers=load().filter(x=>x.deps.includes('lane-and-road-markings')).map(x=>x.id)
const patterns={
 paint:/streets-paint|\b(?:stationPaint|replacedStationPaint|universityPaint|separatorPaint|fountainPaint|princessBike|princessCrossing|cornerBars|southBox|leftArrows|dunbarLine|plazaMarkings|westBars|laurelLines|connectorStripe|clayfield|southWalk|marking|stencil|accessMark|Paint|ringBays|addPaint)\b|\.(paint|symbols)\b|\bstreetPlan\b/,
 owner:/\b(?:furnish|addOwned|updateCells|customProgramCacheKey|flightBlend|paintPlans)\b|\b(?:streets|streets-data|streets-dashes|streets-verify|streets-source|aerial|site|graphics|terrain|hud|traffic|junctions|stalls)\.(ts|mjs)|m==44\.|44:'asphalt'/,
 compiler:/streets-|streetPlan|campus\.json|world-streaming\/pack|ground-surfaces\/(record|build)|navigation\/(lanes|pack)|\b(?:build|map|terrain-mask)\.mjs/,
 replay:/\b(?:walk\.(?:go|freeze|chase|render|traffic|info|terrain)|groundQA|materialQA)\b|#(?:scene|loading)\b|(?:play|views|world)\.mjs/,
 lifetime:/localStorage|sessionStorage|pagehide|onCleanup|WeakMap|WeakSet|\b(?:installed|cache|cached|dispose|released|release|setup|init)\b/
}
const files={},counts={}
for(const base of ['src','tests','tools']){
 for(const f of readdirSync(base,{recursive:true}).sort()){
  if(!/\.(ts|mjs|js|py|html|sh)$/.test(f)||/secret|claim|spec-lane-and-road-markings/i.test(f))continue
  const file=base+'/'+f,code=readFileSync(file,'utf8')
  const hits=Object.keys(patterns).filter(k=>patterns[k].test(code))
  if(hits.some(k=>k!=='lifetime'))files[file]=hits
 }
 counts[base]=Object.keys(files).filter(f=>f.startsWith(base+'/')).length
}
console.log(JSON.stringify({date:campus.date,tiles:campus.tiles.length,paint:paint.length,symbols:symbols.length,
 digest:createHash('sha256').update(JSON.stringify([paint,symbols])).digest('hex'),
 kinds:tally(paint,r=>r.kind),stencils:tally(symbols,r=>r[3]),dashed:dashes.length,longWhite:runs.length,
 dash:range(runs.map(r=>r.dash[0])),gap:range(runs.map(r=>r.dash[1])),standard:runs.filter(r=>r.dash[0]===3&&r.dash[1]===6).length,
 marks,stops:stops.length,barSegments:bars.length,maxGap:Math.max(...stops.map(r=>r.gap)),
 outsideRaw:stops.filter(s=>s.gap>=.035),albert:{corrected,aligned},university:stops.filter(s=>[351,487,912].includes(s.row)),picks,
 busSpacing:fix(metres(picks[3].match.anchor,picks[4].match.anchor)),
 consumers,counts,files:process.argv.includes('--inventory')?files:undefined},null,2))
