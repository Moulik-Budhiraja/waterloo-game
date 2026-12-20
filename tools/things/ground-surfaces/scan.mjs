// Node 24. One active tile at a time, including the complete graded mesh.
// The output is separate so the legacy two-buffer tests can still be run.
import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {join,sep} from 'node:path'
import {probes} from './probes.mjs'
import {Land} from './compat.mjs'
import {data,ground} from '../../../tests/world.mjs'
import {Surfaces} from '../../../src/things/ground-surfaces/index.ts'
import {Atlas} from '../../../src/things/ground-surfaces/atlas.ts'
import {Terrain} from '../../../src/terrain.ts'
const dir=realpathSync(process.argv[2])
if((dir+sep).startsWith(realpathSync('.')+sep))throw Error('Use external output')
const index=ground.surfaces=new Surfaces(data,ground)
const manifest=JSON.parse(readFileSync('public/assets/things/ground-surfaces/manifest.json'))
const t=new Terrain(data,ground,{}),cover=new Uint8Array(ground.cover.length)
const result={keys:0,cells:0,changed:0,hist:Array(9).fill(0),triangles:0,samples:0,miss:0,lower:0,above:0,owners:0,excess:[],maxExtra:0,bytes:0}
const keys=Array.from(t.all).sort(),full=!process.argv.includes('--quick')
const cases=[],land=process.argv.includes('--land')?new Land():null
const audit=probes(index,data)
result.probes=audit.counts
result.waterSupport=0
result.disputedArea=0
result.packedErrors=0
result.duplicates=0
for(const key of keys){
 const [x,z]=key.split('_').map(n=>Number(n)*256)
 const b=readFileSync('public/assets/things/ground-surfaces/'+key+'.bin')
 const page=new Atlas(key,b.buffer.slice(b.byteOffset,b.byteOffset+b.length),manifest.splits?.[key])
 index.pages.set(key,page)
 const g=t.shape(x,z)
 await index.groundReady([key])
 const faces=index.tiles.get(key)
 const extra=g.userData.extra
 result.maxExtra=Math.max(result.maxExtra,extra)
 if(extra>65536)result.excess.push({key,extra})
 result.bytes+=g.index.array.byteLength+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)
 const cell=(u,v)=>Math.floor(u/2)+256*Math.floor(v/2)
 if(full){
  const p=g.attributes.position.array,ix=g.index.array
  const check=(u,h,v,id,centre,area=0)=>{
   result.samples++
   const hit=faces.locate(cell(u,v),u,v)
   if(!hit)result.miss++
   else if(hit.y<h-.001)result.lower++
   else if(centre&&hit.y>h+.001)result.above++
   if(centre&&hit&&hit.part.code!==g.attributes.surface.array[ix[id*3]])result.owners++
   if(centre&&(!hit||Math.abs(hit.y-h)>.001||hit.part.code!==g.attributes.surface.array[ix[id*3]]))result.disputedArea+=Math.abs(area)*.5
   if(cases.length<20&&centre&&(!hit||Math.abs(hit.y-h)>.001))cases.push({key,u,h,v,id,other:hit?.part.id,y:hit?.y})
  }
  const unique=new Set()
  for(let i=0;i<ix.length;i+=3){
   const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3
   const area=(p[b]-p[a])*(p[c+2]-p[a+2])-(p[b+2]-p[a+2])*(p[c]-p[a])
   if(!area||i>=g.userData.sideStart&&g.userData.sides.has(i/3))continue
   const signature=[a,b,c].map(j=>p[j]+','+p[j+1]+','+p[j+2]).sort().join('/')
   if(unique.has(signature))result.duplicates++
   unique.add(signature)
   result.triangles++
   check((p[a]+p[b]+p[c])/3,(p[a+1]+p[b+1]+p[c+1])/3,(p[a+2]+p[b+2]+p[c+2])/3,i/3,true,area)
   for(let j=0;j<3;j++){
    const d=ix[i+j]*3,e=ix[i+(j+1)%3]*3
    check(p[d],p[d+1],p[d+2],i/3,false)
    check((p[d]+p[e])/2,(p[d+1]+p[e+1])/2,(p[d+2]+p[e+2])/2,i/3,false)
   }
  }
 }
 audit.check(key)
 const pixels=land?.record(key,faces)
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){
  const u=x+.25+i*.5,v=z+.25+j*.5
  const hit=faces.locate(cell(u,v),u,v)
  const code=hit?.part.code??8
  const k=(z*2+3584+j)*7168+(x*2+3584+i),shift=(k&1)*4
  cover[k>>1]|=code<<shift
  const read=cover[k>>1]>>shift&15
  if(read!==code||pixels&&pixels[(3*j+1)*1536+3*i+1]!==read)result.packedErrors++
  result.cells++
  result.hist[code]++
  if(code===6&&index.groundAt(u,v))result.waterSupport++
  if((ground.cover[k>>1]>>shift&15)!==code)result.changed++
 }
 result.keys++
 console.log(result.keys,key,extra,result.miss,result.lower,result.above,result.owners)
 g.dispose();index.pages.delete(key)
}
result.unloadedProbeKeys=audit.remaining()
if(land)result.gutterPixels=land.write(dir)
writeFileSync(join(dir,'cover.bin'),cover)
writeFileSync(join(dir,'scan.json'),JSON.stringify({...result,cases},null,2))
console.log(result)
