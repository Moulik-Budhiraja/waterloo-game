// Run at the synchronized source root.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const items=load(),consumers=items.filter(i=>i.deps.includes('exposure-and-tonemapping'))
console.log('# Camera inventory\n')
console.log(items.length+' items, '+consumers.length+' direct consumer ('+consumers.map(i=>i.id).join(', ')+'), '+new Set(data.tiles).size+' distinct terrain keys.\n')
for(const [name,x,z] of [['Ring Road',280.32,-101.35],['Roslin Avenue North',781.755,891.005]]){
 const roads=data.streets.filter(r=>r.type==='road'&&r.name===name&&r.p.some(([a,b],i,p)=>i&&Math.abs((b-z)*(p[i-1][0]-x)-(a-x)*(p[i-1][1]-z))<.00001&&(a-x)*(p[i-1][0]-x)<=0&&(b-z)*(p[i-1][1]-z)<=0))
 console.log(name+' at ('+x+', '+z+') m has '+roads.length+' matching '+(roads.length===1?'record':'records')+' on '+roads.map(r=>r.surface+' of width '+r.w+' m').join(' and ')+'.\n')
}
const groups=[
 ['Lens, target access, flight and calibration',/\bLens\b|\blens\s*[.[]|\.grade\.uniforms|\bAerial\b|\.fly\(|\bfinishLight\b|toneMapping(?:Exposure)?\b|\b(?:aerial|lens)\.ts\b/],
 ['Camera draws, playback and counters',/\b(?:walk|w|game)\.(?:render|step|travel|advance|info)\(|\.info\.(?:reset|render|autoReset)\b|\.readRenderTargetPixels\(|\b(?:capture-harness|performance-budget)\//],
 ['Start, resize, weather and build',/\b(?:withViewBuild|catalogPlugin|setPixelRatio|withGame)\b|waterloo\.atmosphere\.v1|\.inside\.value|\b(?:webglcontextlost|webglcontextrestored)\b|\bmain\.(?:js|ts)\b/]
]
const files=['index.html',...['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(n=>root+'/'+n))].sort()
 .filter(n=>/\.(?:[cm]?js|ts|html|py|css)$/.test(n)&&!n.includes('/spec-exposure-and-tonemapping/'))
const rows=files.map(path=>[path,readFileSync(path,'utf8').split('\n')])
console.log('This search includes incidental text and unrelated optical and collision lenses. Numbers locate matches on 19 December 2026. Refresh with `node tools/world/findings/spec-exposure-and-tonemapping/audit.mjs`.')
for(const [title,pattern] of groups){
 console.log('\n## '+title+'\n')
 for(const [path,lines] of rows){
  const ids=lines.flatMap((s,i)=>pattern.test(s)?[i+1]:[])
  if(ids.length)console.log('- `'+path+'` ('+ids.join(', ')+')')
 }
}
