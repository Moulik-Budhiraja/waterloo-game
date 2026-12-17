// Run with Node from the synchronized game root. Read-only, outputs JSON.
// Recompute the survey cuts against today's map and rail geometry.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {Batch,STONE} from '../../../../src/mesh.ts'
import {patio} from '../../../../src/vietnam.ts'
import {corner} from '../../../../src/plaza.ts'
import {gateColumns,postRadius} from '../../../../src/patio-posts.ts'
import {Track,wireSupports} from '../../../../src/rail-line.ts'

const survey=JSON.parse(readFileSync(new URL('../sector-1_-1/joins.json',import.meta.url)))
const out={N:[],S:[],W:[],E:[]}
const clearances=[]
const round=n=>+n.toFixed(3),pt=p=>p.map(round)
const height=n=>+n.toFixed(4)
const edges={N:[1,-300],S:[1,-100],W:[0,100],E:[0,300]}
function intersect(key,name,p,closed=false){
  for(let j=0;j<p.length-(closed?0:1);j++){
    const a=p[j].slice(0,2),b=p[(j+1)%p.length].slice(0,2); if(![...a,...b].every(Number.isFinite))continue
    for(const [side,[k,v]] of Object.entries(edges)){
      if((a[k]<v)===(b[k]<v))continue
      const t=(v-a[k])/(b[k]-a[k]),q=a.map((x,i)=>x+t*(b[i]-x))
      if(q[1-k]<(k?100:-300)||q[1-k]>(k?300:-100))continue
      q[k]=v
      function read(d){const r=[...q];r[k]+=d;return [round(ground.at(...r)),ground.surface(...r)]}
      out[side].push([key,name,...pt(q),...read(0),...read(-.5),...read(.5),pt(a),pt(b)])
    }
  }
}
for(const key of ['blocks','streets','areas','drives','curbs','patches','cables','paint']){
  const rows=data[key]||data.streetPlan[key]
  rows.forEach((r,i)=>{
    const name=[r.id,r.ref||r.name,r.type||r.kind,r.surface,r.w&&r.w+'m',r.bridge?'bridge':'',r.sky?'sky':''].filter(Boolean).join(' ')
    intersect(key+' '+i,name,r.p||r,['blocks','areas','patches'].includes(key))
    r.holes?.forEach((p,h)=>intersect(key+' '+i+' hole '+h,name,p,true))
  })
}
const inside=([x,z],margin=0)=>x>=100-margin&&x<=300+margin&&z>=-300-margin&&z<=-100+margin
out.pointsWithin5mOfCuts={}
for(const [key,rows] of Object.entries({props:data.props,posts:data.streetPlan.posts,signals:data.streetPlan.signals,symbols:data.streetPlan.symbols})){
  out.pointsWithin5mOfCuts[key]=rows.filter(r=>inside(r.p||r,5)&&!inside(r.p||r,-5))
}
out.railMasts=wireSupports.filter(p=>inside(p,10))
out.railProfile=[]
const piers=gateColumns.map(p=>corner(...p))
for(const south of [true,false]){
  const t=new Track(data,ground,south)
  for(let p of piers){let q=t.sample(t.nearest(...p));clearances.push(Math.hypot(q.x-p[0],q.z-p[1]))}
  for(const side of Object.keys(edges)){
    const [k,v]=edges[side]
    for(let j=1;j<t.points.length;j++){
      const a=t.points[j-1],b=t.points[j]
      if((a[k]<v)===(b[k]<v))continue
      const f=(v-a[k])/(b[k]-a[k]),q=t.sample(t.metres[j-1]+f*(t.metres[j]-t.metres[j-1]))
      if(!inside([q.x,q.z],.0001))continue
      out.railProfile.push({side,south,xz:pt([q.x,q.z]),trackY:round(q.y),gradeTowardIncreasingChainage:+q.grade.toFixed(6),nominalContactY:round(q.y-.11+5.218)})
    }
  }
}
for(const [side,[k]] of Object.entries(edges))out[side].sort((a,b)=>a[3-k]-b[3-k])
// Map imports can renumber streets. Compare the actual segments and samples.
const signature=([key,...rest])=>JSON.stringify([key.split(' ')[0],...rest])
const updates={}
for(const side of Object.keys(edges)){
  const added=out[side].filter(r=>!survey[side].some(q=>signature(q)===signature(r)))
  const removed=survey[side].filter(r=>!out[side].some(q=>signature(q)===signature(r)))
  if(added.length||removed.length)updates[side]={added,removed}
}
const batch=new Batch()
patio(phys,batch)
const mesh=batch.mesh(new MeshBasicMaterial({side:DoubleSide}))
mesh.updateMatrixWorld(true)
function sample(u,v){
  const [x,z]=corner(u,v)
  const hits=new Raycaster(new Vector3(x,7.3,z),new Vector3(0,-1,0),0,.22)
    .intersectObject(mesh).filter(h=>h.face.normal.y>.99&&batch.kinds[h.face.a]===STONE)
  const hit=hits[0],walk=phys.height(x,z)
  return {uvLocal:[u,v],xz:pt([x,z]),terrain:height(ground.at(x,z)),walk:height(walk),
    stone:hit&&height(hit.point.y),deltaMm:hit&&Math.round((hit.point.y-walk)*1000),
    uv:hit&&pt(hit.uv.toArray())}
}
const line=Array.from({length:161},(_,i)=>sample(5.61,(i-32)/20))
const samples=[-1.6,-1.3,-.63,0,1,3.65,6.1,6.25,6.3,6.35,6.4,6.45,6.5].map(v=>sample(5.61,v))
const support=gateColumns.map(([u,v])=>Array.from({length:72},(_,i)=>{
  const a=i*Math.PI/36
  return sample(u+postRadius*Math.cos(a),v+postRadius*Math.sin(a)).stone
}))
// Sample both sides of the centre lane as well as the door line.
const lanes=[5.61,6.31,6.85].map(u=>{
  const points=Array.from({length:104},(_,i)=>sample(u,1+i/20))
  assert(points.every(q=>q.stone!==undefined),'hole in paving')
  const differences=points.map(q=>q.deltaMm)
  return {u,minMm:Math.min(...differences),maxMm:Math.max(...differences)}
})
assert(support.flat().every(y=>Number.isFinite(y)),'unsupported post rim')
const slabs=line.filter(q=>q.stone===line[80].stone)
// Check both texture axes at the curb and the slab. A box can restart
// the texture at a corner without changing the physical repeat distance.
function uvScale(v){
  const [a,b,c]=[[5.61,v],[5.71,v],[5.61,v+.05]].map(p=>sample(...p))
  assert(a.stone!==undefined&&a.stone===b.stone&&a.stone===c.stone)
  const length=q=>Math.hypot(q.uv[0]-a.uv[0],q.uv[1]-a.uv[1])
  return [round(length(b)/.1),round(length(c)/.05)]
}
const shader=readFileSync('src/graphics.ts','utf8')
const scale=Number(shader.match(/m==2\.\)\s*\{\s*diffuseColor\.rgb\*=texture2D\(stoneTex,p\*([.\d]+)/)?.[1])
assert(scale>0)
console.log(JSON.stringify({
  columns:survey.columns,cover:survey.cover,boundary:out,updates,cuts:Object.fromEntries(Object.keys(edges).map(key=>[key,out[key].length])),
  nearestRail:round(Math.min(...clearances)),
  opening:round(Math.hypot(...piers[0].map((v,i)=>v-piers[1][i]))-2*postRadius),
  supportHeights:support.map(s=>[...new Set(s)]),
  uvPerMetre:{slab:uvScale(3.65),curb:uvScale(6.3)},stoneRepeat:1/scale,missing:line.filter(q=>q.stone===undefined).length,
  slabUvError:Math.max(...slabs.map(q=>Math.hypot(...q.uv.map((v,i)=>v-q.uvLocal[i])))),
  lanes,samples
},null,2))

// Optional repair check. Keep the metal door sill and asphalt outside the
// test. A centimetre allows for the 6.5 mm lip above the flat paving.
if(process.argv.includes('--verify-fit')){
  const bad=line.filter(q=>q.uvLocal[1]>=0&&(!Number.isFinite(q.deltaMm)||Math.abs(q.deltaMm)>10))
  assert.equal(bad.length,0,'off paving by over 10 mm at '+bad.length+' stations, first '+JSON.stringify(bad[0]))
  assert(lanes.every(q=>q.minMm>=-10&&q.maxMm<=10),'off centre paving by over 10 mm')
}
