// Run at the shared source root with Node 24. Reads the original game fixtures.
import {readFileSync,existsSync} from 'node:fs'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {lawnAt} from '../../../../src/grass.ts'
import {lotGround} from '../../../../src/tatham-lot.ts'
import {driveGround} from '../../../../src/tatham-drive.ts'
import {courtGround} from '../../../../src/tatham-court.ts'
import {inRing} from '../../../../src/geo.ts'
import {load} from '../../wishlist.mjs'
import {east,south} from '../../../elevation.mjs'
import proj4 from 'proj4'

const counts=list=>Object.fromEntries(Object.entries(Object.groupBy(list,a=>a.surface||'unspecified')).map(([key,rows])=>[key,rows.length]))
const consumers=load().filter(i=>i.deps.includes('lawn-grass-system')).map(i=>i.id)
const tiles=new Set(data.tiles)
const bytes=readFileSync('public/assets/cover.bin')
const cells=Array(16).fill(0)
for(const b of bytes){cells[b&15]++;cells[b>>4]++}
const glb=readFileSync('public/assets/grass.glb')
const model=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)))
const primitive=model.meshes[model.nodes.find(n=>n.name==='Grass').mesh].primitives[0]
const positions=model.accessors[primitive.attributes.POSITION]
console.log('map',data.date,'tiles',tiles.size,'missing',[...tiles].filter(k=>!existsSync('public/assets/land/'+k+'.png')).length)
console.log('packed cells',cells)
console.log('grass',counts(data.areas.filter(a=>a.type==='grass')),'pitch',counts(data.areas.filter(a=>a.type==='pitch')))
console.log('field ring matches lawn hole',JSON.stringify(data.areas[904].holes[0])===JSON.stringify(data.areas[86].p))
console.log('natural pitches',data.areas.flatMap((a,i)=>a.type==='pitch'&&a.surface==='grass'?[[i,a.sport]]:[]))
console.log('mesh',positions.count,model.accessors[primitive.indices].count/3,positions.min[1],positions.max[1])
console.log('consumers',consumers.length,consumers)
for(const p of [[-705,-694],[-705,-654],[106.69,150.48],[112.4,152.5],[113.4,150.3],[102.71,124.54]]){
 const [x,z]=p
 const utm=proj4('EPSG:4326','+proj=utm +zone=17 +ellps=GRS80 +units=m +no_defs',[-80.542+x/east,43.47-z/south])
 console.log(p,{utm:utm.map(v=>v.toFixed(2)),areas:data.areas.flatMap((a,i)=>inRing(x,z,a.p)?[[i,a.type,(a.holes??[]).some(h=>inRing(x,z,h))?"hole":"inside"]]:[]),
  base:ground.baseSurface(x,z),height:phys.height(x,z),lawn:lawnAt(phys,x,z),drive:driveGround(x,z),
  lot:lotGround(x,z,ground),court:courtGround(x,z),forcedLawn:lotGround(x,z,{surface:()=>1})})
}
for(const z of [-694,-654]){
 let valid=0
 for(let i=0;i<=200;i++){
  const p=[-705,z-i/100]
  if(!phys.wet(...p)&&!phys.blocked(p[0],phys.height(...p)+.04,p[1],.29,1.72)&&
     (z===-694?lawnAt(phys,...p):ground.surface(...p)===7&&inRing(...p,data.areas[86].p)))valid++
 }
 console.log('north from',z,'clear samples',valid,'of 201')
}
