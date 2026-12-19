// Run from the synchronized source root. These are existing callers and sample sites.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
import {davisWorld,hallX,hallZ} from '../../../../src/davis-plan.ts'
import {insideWorld} from '../../../../src/geo.ts'
import {waterlooSun} from '../../../../src/weather.ts'
const all=load(),map=JSON.parse(readFileSync('public/assets/campus.json','utf8'))
console.log('Wishlist',all.length,all.filter(i=>i.deps.includes('sun-moon-ephemeris')).map(i=>i.id))
console.log('Terrain',map.date,new Set(map.tiles).size)
const world=(lat,lon)=>[(lon+80.542)*80920,(43.47-lat)*111110]
const probes={
 E:[165.0124,-371.311],UW:world(43.47,-80.54),K:world(43.45,-80.49),
 Ring:map.drives.find(d=>d.name==='Ring Road').p[0],
 DC1350:davisWorld(hallX(55,1),hallZ),
 Square:world(43.46385,-80.52241),Hall:world(43.4517589,-80.4924168)}
for(const [name,[x,z]] of Object.entries(probes))
 console.log(name,x,z,43.47-z/111110,-80.542+x/80920,insideWorld(x,z))
for(const iso of ['2026-06-21T17:24Z','2026-12-21T17:20Z','2026-12-21T22:30Z','2026-11-01T05:30Z','2026-11-01T06:30Z']){
 const {altitude,up,east,south,moon,lunar}=waterlooSun(Date.parse(iso))
 console.log('Campus baseline',iso,altitude,up>0?Math.hypot(east,south)/up:null,moon,Math.asin(lunar.y)*180/Math.PI)
}
const groups=[
 ['Directions, times and controls',/\b(westOpen|waterlooSun|lunarDirection|sunrise|sunset|moonPhase|moonDirection|toMoon|toSun|conditionsPanel|autoClock|timeOfDay)\b|\.(altitude|lunar)\b/],
 ['Weather adapters, storage and QA',/\bwaterloo\.(?:set|tick|choice|value|atmosphere|projection|project|environment)|\bnew Waterloo\(|\b(?:weather|lunar|conditions)\.(?:ts|mjs)|\b(?:clockQA|environmentQA)\b|#(?:weather|dawn|dusk|conditions)\b/],
 ['Build and catalogue',/catalogPlugin|withViewBuild|src\/main\.ts|sky\.webp/]
]
const paths=['index.html',...['src','tools','tests'].flatMap(root=>readdirSync(root,{recursive:true}).map(p=>root+'/'+p))]
 .filter(p=>/\.(ts|[cm]?js|html|py)$/.test(p)&&!p.includes('/spec-sun-moon-ephemeris/')).sort()
for(const path of paths){
 const lines=readFileSync(path,'utf8').split('\n')
 for(const [title,pattern] of groups){
  const ids=lines.flatMap((s,i)=>pattern.test(s)?[i+1]:[])
  if(ids.length)console.log(title,path,ids.join(','))
 }
}
