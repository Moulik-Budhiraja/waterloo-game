// Run in the synchronized source root. Treat filenames as an inventory, not a patch list.
import {readFileSync,readdirSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const groups=[
 ['Lens and capture',/\bLens\b|\blens\.(?:draw|resize|screen|grade|obscurance|occlusion|enabled)|\blens\.ts|renderer\.info\.(?:autoReset|reset|render)/],
 ['Contact meshes and their visibility',/\b(?:footShade|chassisShade)\b|\bcontact\s*\([^)]*\d|\b(?:person|actor|npc|avatar|guest|server)\.shadow\b|\bmotors\.shade\b/],
 ['Scene materials, panes and lights',/\b(?:Graphics|LightPool|glazing|doorGlass|glassKind|customProgramCacheKey|onBeforeCompile)\b|\bgfx\.(?:walls|material|load|inside|lights)|\b(?:buildings|graphics|lens|lightmaps)\.(?:ts|mjs)|\b(?:baseWet|glints|reflection)\(/],
 ['Reflection readers, recursion guards and vehicle updates',/\b(?:Motors|Reflector|silverMirror|addPorcellino|clearCoat|CubeCamera|envMap|textureCube|lastSky)\b|\bmotors\.|\b(?:motors|park-water|porcellino|light-rail)\.ts/],
 ['Host, replay, weather, streaming and builds',/\b(?:withViewBuild|catalogPlugin|registerCapture|clockQA|environmentQA|waterloo\.atmosphere|captureLoads)\b|\b(?:walk|game)\.(?:render|freeze)\b|\.air\.(?:uniforms|bake)|\b(?:loadStart|Aerial)\b/]
]
const files=['index.html',...['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(n=>root+'/'+n))].sort()
 .filter(n=>/\.(?:[cm]?js|ts|html|py|css)$/.test(n)&&!n.includes('/spec-ambient-light-and-occlusion/'))
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const deps=load().filter(i=>i.deps.includes('ambient-light-and-occlusion'))
const keys=[...new Set(data.tiles)]
const land=new Set(readdirSync('public/assets/land'))
console.log('# Existing lighting paths\n')
console.log(keys.length+' distinct terrain keys, '+keys.filter(k=>land.has(k+'.png')).length+' matching masks, '+data.blocks.length+' block records and '+deps.length+' direct consumers ('+deps.map(i=>i.id).join(', ')+').')
console.log('\nThese matches include incidental uses. Regenerate from source with `node tools/world/findings/spec-ambient-light-and-occlusion/audit.mjs`. Keep these entry points and the original behaviour for unbound callers. The spec assigns the active passes.')
const rows=files.map(path=>[path,readFileSync(path,'utf8').split('\n')])
for(const [title,pattern] of groups){
 console.log('\n## '+title+'\n')
 for(const [path,lines] of rows){
  const ids=lines.flatMap((s,i)=>pattern.test(s)?[i+1]:[])
  if(ids.length)console.log('- `'+path+'` ('+ids.join(', ')+')')
 }
}
