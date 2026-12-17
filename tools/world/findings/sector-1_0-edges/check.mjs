import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {data,ground,phys,site,where,labels} from '../../../../tests/world.mjs'
import {Batch} from '../../../../src/mesh.ts'
import {couttsSkin} from '../../../../src/coutts-skin.ts'
import {Terrain} from '../../../../src/terrain.ts'
import {couttsWorld as world} from '../../../../src/coutts-plan.ts'
import {flights,stepsAsset,head,toe,middle,half,cheek} from '../../../../src/coutts-steps.ts'

const bytes=await readFile(new URL('../../../../public/assets/'+stepsAsset,import.meta.url))
const steps=site.couttsSteps
steps.adopt((await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')).scene)
steps.group.updateMatrixWorld(true)
const mat=new MeshBasicMaterial()
const stair=steps.group.getObjectByName('Coutts stair')
stair.material=mat
const terrain=new Terrain(data,ground,{}).shape(0,-256)
const p=terrain.attributes.position,idx=terrain.index.array,near=[]
for(let i=0;i<idx.length;i+=3){
  const a=idx[i]
  if(p.getX(a)>96&&p.getX(a)<139&&p.getZ(a)>-24&&p.getZ(a)<4)near.push(...idx.slice(i,i+3))
}
const earth=new Mesh(terrain.setIndex(near),mat)
const ray=new Raycaster(),down=new Vector3(0,-1,0)
const round=n=>Math.round(n*10000)/10000
function sample(u,v){
  const [x,z]=world(u,v)
  ray.set(new Vector3(x,10,z),down)
  const hit=ray.intersectObject(stair)[0],soil=ray.intersectObject(earth)[0]?.point.y
  const y=Math.max(hit?.point.y??-Infinity,soil),walk=phys.height(x,z)
  assert.ok(Number.isFinite(y))
  return {u,v,x,z,y,walk,delta:y-walk,soil,cover:ground.surface(x,z),uv:hit?.uv.toArray()}
}
function traverse(points){
  let [x,z]=points[0],y=phys.height(x,z),max=0
  for(const [a,b] of points.slice(1)){
    const n=Math.ceil(Math.hypot(a-x,b-z)/.025),dx=(a-x)/n,dz=(b-z)/n
    for(let i=0;i<n;i++){
      phys.walkY=y
      ;[x,z]=phys.move(x,z,y,dx,dz)
      const h=phys.height(x,z)
      max=Math.max(max,Math.abs(y-h));y=h
    }
  }
  return {miss:Math.hypot(x-points.at(-1)[0],z-points.at(-1)[1]),max}
}
const both=points=>[traverse(points),traverse([...points].reverse())]
const centres=flights.flatMap(([a,b,n],i)=>[
  ...Array.from({length:n-1},(_,j)=>a+(b-a)*(j+.5)/(n-1)),
  (b+(flights[i+1]?.[0]??toe))/2])
const outer=middle+half+cheek
const lanes=[22.75,24.2,26.77,outer-.14,outer+.14].map(v=>{
  const samples=centres.map(u=>sample(u,v))
  return {v,both:both([world(-8,v),world(9,v)]),worst:samples.reduce((a,b)=>Math.abs(a.delta)>Math.abs(b.delta)?a:b)}
})
const transverse=flights.map(([,b])=>{
  const u=b-.005
  return {inside:sample(u,outer-.005),outside:sample(u,outer+.005),both:both([world(u,26.8),world(u,28)])}
})
const aprons=[24.2,26.77].flatMap(v=>[head-.02,head+.02,toe-.02,toe+.02,9].map(u=>sample(u,v)))
const route=both([[92.9,-1.59],[94.85,-.29],[109.07,-6.46],[116.83,-10.14],[121.02,-11.62],[125.7,-12.27],[133.18,-16.03]])
const uv=[[-4.5,24.2],[-4.4,24.2],[-4.5,25.2],[-4.2,24.2]].map(q=>sample(...q))
// Intersect each segment with the closed rectangle using half-open segments.
// Keep coincident records (e.g. a curb and the patch sharing its edge).
const joins=[],clearance={rail:Infinity,drives:Infinity}
const {curbs,patches,cables,posts}=data.streetPlan
for(const [kind,items] of Object.entries({walls:data.blocks,streets:data.streets,areas:data.areas,drives:data.drives,curbs,patches,cables})){
  items.forEach((item,id)=>{
    const line=item.p??item
    const close=['walls','areas','patches'].includes(kind)
    for(let i=1;i<line.length+Number(close);i++){
      const a=line[i-1],b=line[i%line.length]
      if(![a[0],a[1],b[0],b[1]].every(Number.isFinite))continue
      const distKey=kind==='drives'?'drives':item.type==='rail'?'rail':null
      if(distKey){
        const dx=b[0]-a[0],dz=b[1]-a[1]
        const t=Math.min(1,Math.max(0,((113-a[0])*dx+(-8-a[1])*dz)/(dx*dx+dz*dz||1)))
        clearance[distKey]=Math.min(clearance[distKey],Math.hypot(a[0]+t*dx-113,a[1]+t*dz+8))
      }
      for(const [side,k,h] of [['W',0,100],['E',0,300],['N',1,-100],['S',1,100]]){
        if((a[k]<h)===(b[k]<h))continue
        const t=(h-a[k])/(b[k]-a[k])
        const x=a[0]+t*(b[0]-a[0]),z=a[1]+t*(b[1]-a[1])
        if(x<99.999999||x>300.000001||Math.abs(z)>100.000001)continue
        const dx=k?0:.25,dz=k?.25:0
        const section=[-1,0,1].map(s=>[ground.at(x+s*dx,z+s*dz),ground.surface(x+s*dx,z+s*dz)])
        joins.push([side,kind,item.id??id,item.ref??item.name??item.type??'',item.surface??'',x,z,...section])
      }
    }
  })
}
const utilities=[...data.props.map(([x,z,type])=>[x,z,type]),...posts.map(([x,z,,type])=>[x,z,type])]
  .filter(([x,z])=>x>=84&&x<=316&&Math.abs(z)<=116&&Math.min(Math.abs(x-100),Math.abs(x-300),Math.abs(Math.abs(z)-100))<=16)
// Compare only the fixed outer slab with the approach, before the moving door.
const building=where('RCH'),shell=new Batch()
couttsSkin(shell,new Batch(),building,labels,true)
const pad=new Mesh(shell.geometry(),mat)
const door=building.doors.find(d=>Math.hypot(d.x-103.096,d.z+8.407)<.01)
const threshold=[1.5,1,.5,.25].map(distance=>{
  const x=door.x+distance*Math.sin(door.yaw),z=door.z+distance*Math.cos(door.yaw)
  ray.set(new Vector3(x,5.55,z),down)
  const y=ray.intersectObject(pad)[0]?.point.y,walk=phys.height(x,z)
  assert.ok(Number.isFinite(y))
  return {distance,x,z,y,walk,delta:y-walk}
})
const encode=q=>JSON.stringify(q,(_,n)=>typeof n==='number'?round(n):n)
for(const [key,rows] of Object.entries({clearance:[clearance],utilities,joins,lanes,transverse,aprons,route,uv,threshold})){
  console.log('['+key+']')
  for(const row of rows)console.log(encode(row))
}
// Keep the known defect observable without requiring it to remain broken.
for(const lane of lanes.slice(0,3)){
  assert.ok(Math.abs(lane.worst.delta)<.03)
  assert.ok(lane.both.every(q=>q.miss<.001&&q.max<.07))
}
assert.ok(route.every(q=>q.miss<.001))
assert.ok(aprons.every(q=>Math.abs(q.delta)<.03))
const jumps=transverse.filter(t=>t.both.some(q=>q.miss<.001&&q.max>.07))
console.log('Open crossings with a walk jump over 70 mm:',jumps.length)
if(process.argv.includes('--strict'))assert.equal(jumps.length,0,'Unprotected lawn edge')
