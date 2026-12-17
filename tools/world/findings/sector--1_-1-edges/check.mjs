// Run with Node from any working directory. Output is the measurement snapshot.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {data,plan,phys,ground,where} from '../../../../tests/world.mjs'
import {green,east} from '../../../../src/union-plan.ts'
import {walk} from '../../../../tests/routes.mjs'
import {Terrain} from '../../../../src/terrain.ts'
import {Architecture} from '../../../../src/buildings.ts'
import {Physics} from '../../../../src/physics.ts'
import {DoorSurrounds} from '../../../../src/door-surround.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'

const read=path=>readFileSync(new URL(path,import.meta.url))
const round=x=>+x.toFixed(4)
const survey=JSON.parse(read('../sector--1_-1/joins.json'))
const joins={}
for(const [side,axis,cut] of [['north',1,-300],['south',1,-100],['west',0,-300],['east',0,-100]]){
  const rows=joins[side]=[]
  function cross(points,name,closed=false){
    for(let i=0;i<points.length-(closed?0:1);i++){
      const a=points[i].slice(0,2),b=points[(i+1)%points.length].slice(0,2)
      if(![...a,...b].every(Number.isFinite))continue
      if((a[axis]>cut)===(b[axis]>cut))continue
      const p=a.map((v,k)=>v+(b[k]-v)*(cut-a[axis])/(b[axis]-a[axis]))
      if(p[1-axis]<-300||p[1-axis]>-100)continue
      const sample=d=>{
        const q=p.slice()
        q[axis]+=d
        return [+ground.at(...q).toFixed(3),ground.surface(...q)]
      }
      const mm=q=>q.map(x=>+x.toFixed(3))
      rows.push([name,...mm(p),...sample(0),...sample(-.5),...sample(.5),mm(a),mm(b)])
    }
  }
  const label=(...a)=>a.filter(Boolean).join(' ')
  data.streets.forEach((s,i)=>cross(s.p,label(s.type,i,s.w,s.surface,s.name,s.sky?'upper':s.bridge?'bridge':'')))
  data.blocks.forEach(s=>cross(s.p,'wall '+(s.ref||s.id),true))
  data.areas.forEach((s,i)=>{
    cross(s.p,label(s.type,i,s.surface,s.name),true)
    s.holes?.forEach(h=>cross(h,'hole '+i,true))
  })
  data.streetPlan.patches.forEach((s,i)=>cross(s.p,'patch '+i+' '+(s.surface||''),true))
  data.drives.forEach((s,i)=>cross(s.p,'drive '+i+' '+s.name))
  for(const kind of ['curbs','cables'])data.streetPlan[kind].forEach((p,i)=>cross(p,kind+' '+i))
  rows.sort((a,b)=>a[2-axis]-b[2-axis])
}
const posts=data.streetPlan.posts.filter(([x,z])=>x>=-302&&x<=-98&&z>=-302&&z<=-98)
const terrain=new Terrain(data,ground,null),tiles=new Map()
const material=new MeshBasicMaterial()
const {group}=new Architecture(plan,{walls:material,poster:{sign(){}}}).make(where('SLC'),true)
const portal=new DoorSurrounds(new Physics(plan),material)
const file=read('../../../../public/assets/door-surround.glb')
portal.adopt((await new GLTFLoader().parseAsync(new Uint8Array(file).buffer,'')).scene)
portal.update(...green(1,1.247))
group.add(portal.group)
group.updateMatrixWorld(true)
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0),0,1)
async function sample(u,v){
  const [x,z]=green(u,v),i=Math.floor(x/256),j=Math.floor(z/256),id=i+'_'+j
  if(!tiles.has(id)){
    const g=createCanvas(1540,1540).getContext('2d')
    g.drawImage(await loadImage(read('../../../../public/assets/land/'+id+'.png')),0,0)
    tiles.set(id,{mesh:new Mesh(terrain.shape(i*256,j*256),material),g})
  }
  const {mesh,g}=tiles.get(id)
  ray.ray.origin.set(x,4.15,z)
  const hit=ray.intersectObject(mesh)[0]
  assert.ok(hit,'missing terrain triangle '+[x,z])
  const rgba=[...g.getImageData(Math.floor(hit.uv.x*1536+2),Math.floor((1-hit.uv.y)*1536+2),1,1).data]
  const wall=ray.intersectObject(group).find(h=>h.object.visible)
  const top=Math.max(rgba[3]>=124?hit.point.y:-Infinity,wall?.point.y??-Infinity)
  assert.ok(Number.isFinite(top),'no supporting face '+[x,z])
  const y=phys.height(x,z)
  return [u,v,x,z,hit.point.y,top,y,(y-top)*1000,ground.surface(x,z),...rgba].map(round)
}
const profile=[]
for(const u of [0,.1,.2,.234,.236,.3,.5,.75,1,1.5,2,2.5,3,4,5,5.4,6])profile.push(await sample(u,1.247))
for(const v of [-2,-1.5,-1,-.75,0,1.538,3,3.5,3.75,4,5])profile.push(await sample(3.505,v))
for(const v of [.55,1.95])for(const u of [.234,.236,.75,2.5])profile.push(await sample(u,v))

// Test the terrain tile boundary inside the walking ramp independently of
// the door lip. Both meshes should return the same height and opaque mask.
const seams=[]
for(const v of [.55,1.247,1.95]){
  const u=(-256-green(0,v)[0])/(green(1,v)[0]-green(0,v)[0])
  const left=await sample(u-.001,v),right=await sample(u+.001,v)
  assert.ok(left[2]<-256&&right[2]>-256)
  seams.push([left,right])
}
const lane=[[49,1.59],[36.58,1.88],[4.382,1.611],[3.505,1.538],[1.2,1.247],[-1.6,1.247]]
const routes={lane,north:[[3.505,-16],...lane.slice(3)],south:[[3.505,30.689],...lane.slice(3)],
  bridge:[[3.505,1.538],[3.505,30.689],[1.2,30.688],[-1.6,30.688]]}
for(const points of Object.values(routes)){
  const route=points.map(([u,v])=>[...east(u,v),...(u<0?['SLC',1]:[])])
  for(const path of [route,route.slice().reverse()])walk(path,1,w=>w.outdoor=phys.outdoor)
}
const shader=read('../../../../src/graphics.ts').toString()
assert.ok(shader.includes('mat2(.89,-.45,.45,.89)*p*.413')&&shader.includes('mat2(.605,-.796,.796,.605)')&&shader.includes('axis*vec2(.213,.363)'),'recheck texture transforms')
// Counted on the original images. The offset joints halve the number
// of blocks across a single paver row compared with the row count.
const square=1/(.413*Math.hypot(.89,.45)),axis=Math.hypot(.605,.796)
const repeat=[1/(axis*.213),1/(axis*.363)]
const result={
  boundaryColumns:survey.columns,offsets:survey.offsets,cover:survey.cover,
  matchesSurvey:Object.fromEntries(Object.entries(joins).map(([k,v])=>[k,JSON.stringify(v)===JSON.stringify(survey[k])])),
  postsWithinTwoMetresOfCell:posts,
  entranceColumns:['out','along','x','z','terrainY','topY','walkY','walkMinusTopMm','cover','R','G','B','A'],
  profile,seams,concreteRepeatM:round(square),squareSideM:round(square/6),paverRepeatM:repeat.map(round),
  paverSizeM:[round(repeat[0]/10),round(repeat[1]/20)],routesPassedBothWays:Object.keys(routes),joins
}
// Keep each coordinate record on a single line for comparing reruns.
function format(value,space=''){
  if(!value||typeof value!=='object')return JSON.stringify(value)
  const array=Array.isArray(value)
  if(array&&(!value.length||!Array.isArray(value[0])))return JSON.stringify(value)
  const indent=space+'  '
  const lines=Object.entries(value).map(([k,v])=>indent+(array?'':JSON.stringify(k)+': ')+format(v,indent))
  return (array?'[':'{')+'\n'+lines.join(',\n')+'\n'+space+(array?']':'}')
}
console.log(format(result))
