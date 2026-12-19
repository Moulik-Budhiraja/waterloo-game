// Run at the synchronized source root.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const groups=[
 ['Light objects, shadow transforms and flight',/\b(Atmosphere|Aerial|DirectionalLight|HemisphereLight|atmosphere|sun|dome)\b|\.shadow\.(camera|matrix|normalBias)|\.fly\(/],
 ['Air and material consumers',/\b(twilight|toSun|toMoon|sunGlow|moonPhase|highSky|lowSky|cloudiness|flash|cityLights)\b|\.air\.(uniforms|bake|illumination|night)\b/],
 ['Clock, preferences and replay',/waterloo\.(atmosphere|set|tick|choice|value|projection)|\b(waterlooSun|outlook|clockQA|environmentQA|conditionsPanel|registerCapture)\b|#(timeOfDay|skies|dawn|dusk)|\b(weather|atmosphere|aerial|horizon)\.(ts|mjs)\b/],
 ['Catalogue, baking and rendering',/\b(catalogPlugin|withViewBuild|lightmaps|Lightmaps|bakeLights)\b|lights\.maps|lens\.draw|shadowMap\.|\.travel\(/]
]
const files=['index.html',...['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(n=>root+'/'+n))].sort()
 .filter(n=>/\.(?:[cm]?js|ts|html|py|css)$/.test(n)&&!n.includes('/spec-time-of-day-lighting/'))
const rows=files.map(path=>[path,readFileSync(path,'utf8').split('\n')])
const all=load(),deps=all.filter(i=>i.deps.includes('time-of-day-lighting'))
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const roads=data.streets.filter(s=>s.name==='Ring Road'&&s.type==='road'&&s.p.some(([x,z])=>x===280.32&&z===-101.35))
console.log('# Lighting inventory\n')
console.log(all.length+' wishlist items include '+deps.length+' direct consumers. They are '+deps.map(i=>i.id).join(', ')+'.')
console.log('\nThe manifest has '+new Set(data.tiles).size+' distinct terrain keys. At (280.32, −101.35) m the '+roads.length+' Ring Road records have widths of '+roads.map(r=>r.w).join(' and ')+' m. The lights directory contains '+readdirSync('public/assets/lights').filter(f=>f.endsWith('.webp')).length+' WebP files.')
console.log('\nThe search includes fixtures and incidental mentions. The numbers in parentheses are line numbers in the 19 December 2026 source. Regenerate this inventory from the source root with `node tools/world/findings/spec-time-of-day-lighting/audit.mjs`.')
for(const [title,pattern] of groups){
 console.log('\n## '+title+'\n')
 for(const [path,lines] of rows){
  const ids=lines.flatMap((s,i)=>pattern.test(s)?[i+1]:[])
  if(ids.length)console.log('- `'+path+'` ('+ids.join(', ')+')')
 }
}
