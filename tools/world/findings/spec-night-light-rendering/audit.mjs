// Run from the synchronized source root. The detached scene uses the lamp tests' setup.
import {readFileSync,readdirSync} from 'node:fs'
import {Group} from 'three'
import {load} from '../../wishlist.mjs'
import {Air} from '../../../../src/horizon.ts'
import {Physics} from '../../../../src/physics.ts'
import {CampusProps} from '../../../../src/site.ts'
import {data,labels,plan} from '../../../../tests/world.mjs'

const air=new Air(),rows=[]
const add=air.add.bind(air)
air.add=(...args)=>{rows.push(args);add(...args)}
const site=new CampusProps(new Physics(plan),{...labels,air},new Group())
const n=rows.length
for(const l of plan.layouts)for(const door of l.doors)air.add(door.x,l.b.base+3.1,door.z,6.4,.81)
const w=load(),consumers=w.filter(i=>i.deps.includes('night-light-rendering'))
const roads=data.streets.filter(s=>s.name==='Ring Road'&&s.type==='road'&&s.p.some(([x,z])=>x===280.32&&z===-101.35))
const count=pattern=>readdirSync('public/assets/lights').filter(f=>pattern.test(f)).length
console.log('# Night lighting inventory\n')
console.log('Run `node tools/world/findings/spec-night-light-rendering/audit.mjs` from source. The 19 December 2026 snapshot includes incidental matches. Parentheses give line numbers.\n')
console.log(w.length+' wishlist rows include '+consumers.length+' consumers. They are '+consumers.map(i=>i.id).join(', ')+'.\n')
console.log('The map contains '+new Set(data.tiles).size+' terrain keys and '+count(/\.webp$/)+' room maps. The Ring Road widths at the test point are '+roads.map(r=>r.w).join(' and ')+' m.\n')
console.log('CampusProps made '+n+' submissions and the door loop added '+(rows.length-n)+'. Of '+rows.length+' total submissions, '+air.sources.length/3+' requested halos. There are '+new Set(rows.map(r=>r.slice(0,3).join(','))).size+' distinct positions.\n')
console.log('Lamp bases by model are '+JSON.stringify(site.lamps.reduce((a,l)=>(a[l.kind]=(a[l.kind]||0)+1,a),{}))+'.\n')
console.log('The closest halo is '+JSON.stringify(rows.filter(r=>r[5]).sort((a,b)=>dist(a)-dist(b))[0])+'.\n')
function dist([x,,z]){return Math.hypot(x-280.32,z+101.35)}
const groups=[
 ['Static pools, heads, glow and receivers',/\bAir\b|\b(air|a)\??\.(add|bake|sources|illumination|person|uniforms)|\b(cityLights|poolAt|lightPool|poolsTint|flares|standLamp|installLamps|lampGeometry|mappedLights)\b|\.add\(door.x|\.ambient\.value/],
 ['Moving beams and signals',/\b(Beams|CrossingLights|trafficLight|clearCoat|motorModels)\b|streets-beams|\.beams\b|motors\.(weather|update)|\b(headlights?|taillights?|low beams?)\b/i],
 ['Surface emission, room maps and generators',/\b(LIGHT|twilight|totalEmissiveRadiance|emissiveIntensity|emissive|emitters|lightAtlas|roomShade|LightPool|Lightmaps|lightmaps|cityWindows)\b|\/assets\/lights|\.lights\.(maps|reserve|acquire)|campus-lamp|park-light|AdditiveBlending|neonExhibition|[Nn]eon (colours|spill)|openNeon|(?<![.\d])\b(144|145|175|177)\b(?=\s*[,)]|\.)/],
 ['Environment, aerial, capture and build boundaries',/\b(Aerial|Atmosphere|liveScene|registerCapture|withViewBuild|catalogPlugin|clockQA|environmentQA|budgetMeter)\b|\.fly\(|\blens\.draw|\.travel\(|waterloo\.atmosphere|#(timeOfDay|skies)|\b(weather|atmosphere|aerial|horizon|lighting|motors|city-windows|graphics)\.(ts|mjs)\b/]
]
const files=['index.html','package.json',...['src','tests','tools'].flatMap(root=>readdirSync(root,{recursive:true}).map(n=>root+'/'+n))].sort()
 .filter(n=>/\.(?:[cm]?js|ts|html|py|css)$/.test(n)||n==='package.json').filter(n=>!n.includes('/spec-night-light-rendering/'))
const lines=files.map(path=>[path,readFileSync(path,'utf8').split('\n')])
for(const [name,pattern] of groups){
 console.log('## '+name+'\n')
 for(const [file,body] of lines){
  const ids=body.flatMap((s,i)=>pattern.test(s)?[i+1]:[])
  if(ids.length)console.log('- `'+file+'` ('+ids.join(', ')+')')
 }
 console.log()
}
