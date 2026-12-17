// From source: node tools/world/findings/sector-0_1-edges/check.mjs
import {readFile} from 'node:fs/promises'
import {Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {data,ground,phys,plan,labels,where} from '../../../../tests/world.mjs'
import {Architecture} from '../../../../src/buildings.ts'
import {walk} from '../../../../tests/routes.mjs'
import {alWorld,alLocal} from '../../../../src/arts-plan.ts'
import {floorType} from '../../../../src/sound.ts'
import {ArtsSteps,kerbs,stepsAsset} from '../../../../src/arts-steps.ts'
import {Batch} from '../../../../src/mesh.ts'
import {Terrain} from '../../../../src/terrain.ts'

const round=v=>+v.toFixed(5)
const sample=([x,z])=>[ground.at(x,z),floorType(ground,x,z)]
const joins={}
for(const [side,d,limit,lo,hi] of [['north',1,100,-100,100],['south',1,300,-100,100],['west',0,-100,100,300],['east',0,100,100,300]]){
  const rows=joins[side]=[]
  function cut(points,type,closed=false){
    const path=closed?[...points,points[0]]:points
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      if((a[d]<limit)===(b[d]<limit))continue
      const t=(limit-a[d])/(b[d]-a[d]),p=a.map((v,k)=>v+t*(b[k]-v))
      if(p[1-d]<lo||p[1-d]>hi)continue
      const offset=h=>sample(p.map((v,k)=>k===d?v+h:v))
      rows.push([...p,type,...offset(-.1),...offset(.1)])
    }
  }
  for(const s of data.streets)cut(s.p,[s.type,s.surface??null,s.w,s.name??''])
  for(const s of data.blocks)cut(s.p,['wall',s.id,s.ref??s.name??''],true)
  for(const s of data.areas)if(s.type==='water')cut(s.p,['water'],true)
  for(const k of ['curbs','cables'])for(const p of data.streetPlan[k])cut(p,[k])
  for(const s of data.streetPlan.patches)cut(s.p,['patch',s.surface],true)
  for(const s of data.areas)if(['paved','parking','grass','wood','garden','pitch'].includes(s.type))cut(s.p,['area',s.type],true)
  rows.sort((a,b)=>a[1-d]-b[1-d])
}
const bytes=await readFile(new URL('../../../../public/assets/'+stepsAsset,import.meta.url))
const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
const mat=new MeshBasicMaterial(),batch=new Batch()
const steps=new ArtsSteps({add:(x,z,draw)=>draw(batch)},mat)
steps.adopt(scene)
const [near,far]=steps.group.children
const terrain=new Terrain(data,ground,{})
const apron=Architecture.prototype.make.call({plan,gfx:{...labels,walls:mat},glazing:mat},where('AL'),true).group.children[0]
const meshes=[apron,near,far,batch.mesh(mat),...[-256,0].map(x=>new Mesh(terrain.shape(x,0),mat))]
// Restrict ray tests to triangles overlapping each metre square, retaining original UVs.
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
const [building,stone,remote,curb,left,right]=meshes.map(mesh=>{
  const g=mesh.geometry,p=g.attributes.position,bins=new Map()
  const index=g.index?.array??Array.from({length:p.count},(_,i)=>i)
  for(let i=0;i<index.length;i+=3){
    const ids=[index[i],index[i+1],index[i+2]]
    const xs=ids.map(j=>Math.floor(p.getX(j))),zs=ids.map(j=>Math.floor(p.getZ(j)))
    for(let x=Math.max(-20,Math.min(...xs));x<=Math.min(12,Math.max(...xs));x++)
      for(let z=Math.max(90,Math.min(...zs));z<=Math.min(120,Math.max(...zs));z++){
        const k=x*1000+z
        if(!bins.has(k))bins.set(k,[])
        bins.get(k).push(...ids)
      }
  }
  for(const [k,indices] of bins){
    const chunk=new g.constructor()
    chunk.attributes=g.attributes
    chunk.setIndex(indices)
    bins.set(k,new Mesh(chunk,mat))
  }
  return (x,z)=>{
    const m=bins.get(Math.floor(x)*1000+Math.floor(z))
    if(!m)return
    ray.ray.origin.set(x,6,z)
    return ray.intersectObject(m)[0]
  }
})
const land=(x,z)=>(x<0?left:right)(x,z)
function profile(points,flight=stone){
  return points.map(([x,z])=>{
    const paving=land(x,z).point.y,step=flight(x,z)?.point.y,edge=curb(x,z)?.point.y
    const top=Math.max(paving,step??-Infinity,edge??-Infinity),walk=phys.height(x,z)
    return [x,z,paving,step,edge,top,walk,top-walk,floorType(ground,x,z)]
  })
}
const peak=(rows,i)=>rows.reduce((a,b)=>Math.abs(a[i])>Math.abs(b[i])?a:b)
const lips=kerbs.map(({a,b,at},k)=>{
  const result=[]
  for(const offset of [-.24,-.211,-.209,0,.209,.211,.24,.32,.52]){
    const points=Array.from({length:Math.floor((b-a)*100)},(_,i)=>at(a+.005+i*.01,k?-offset:offset))
    const rows=profile(points)
    result.push([offset,peak(rows,7),peak(profile(points,remote),7)])
  }
  return result
})
// Avoid overhead elements. Sample the three lanes across the outer edge and sill.
const door=[.2,2.28,4.36].map(v=>[1.36,1.33,1.32,1.25,1,.5,.24,.23,.01,0].map(d=>{
  const [x,z]=alWorld(-17.2-d,v),base=land(x,z).point.y,slab=building(x,z)
  const y=Math.max(base,slab?.point.y??-Infinity),h=phys.height(x,z)
  return [d,x,z,base,slab?.point.y,y,h,y-h,floorType(ground,x,z),slab?.uv.toArray()]
}))
const uvScale=(probe,a,b)=>{
  const u=probe(...a).uv,v=probe(...b).uv
  return [a,b,u.toArray(),v.toArray(),u.distanceTo(v)/Math.hypot(a[0]-b[0],a[1]-b[1])]
}
const uv=[
  ...[0,2.47,5.04].map(dx=>uvScale(stone,[-11.85+dx,105.11],[-11.79+dx,105.11])),
  uvScale(curb,[-8.05,98.6],[-7.95,98.6]),
  uvScale(building,alWorld(-18.2,2.28),alWorld(-17.7,2.28)),
  uvScale(right,[4,104],[5,104])
]
const cuts=[[-5.255,98.811],[-5.275,98.84],[-5.60733,111.28247]].map(([x,z])=>
  profile(Array.from({length:11},(_,i)=>[x+(i-5)*.02,z])))
const routes=[]
for(const line of [
  [[-20.6,96.31],[-15.83,98.47],[-12.5,100.82],[-5.91,102.37],[-2.88,101.72],[2.2,100.94],[5.36,107.69]],
  [[7.12,86.54],[12.55,95.8],[2.2,100.94],[5.36,107.69]]
]){
  const route=[...line.map(p=>alLocal(...p)),[-19.7,2.28],[-15.3,2.28,'AL',1],[-12,2.28,'AL',1]]
  for(const reverse of [false,true]){
    walk(reverse?[...route].reverse():route,1,world=>{world.outdoor=phys.outdoor})
    routes.push({line,reverse,pass:true})
  }
}
const mismatch=door.map(rows=>({
  visibleRise:rows[2][5]-rows[1][5],walkingRise:rows[2][6]-rows[1][6],
  peak:peak(rows,7)[7],grassOnStone:rows.filter(r=>r[4]&&r[8]==='grass').length
}))
// Keep one record per line for review and deterministic comparisons.
const report={mismatch,joins,lips,door,uv,cuts,routes}
const encode=row=>JSON.stringify(row,(k,v)=>typeof v==='number'?round(v):v)
function format(value){
  if(Array.isArray(value))return '[\n'+value.map(encode).join(',\n')+'\n]'
  return '{\n'+Object.entries(value).map(([k,v])=>JSON.stringify(k)+': '+format(v)).join(',\n')+'\n}'
}
console.log(format(report))
