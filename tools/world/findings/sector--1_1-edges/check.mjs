// From source: node tools/world/findings/sector--1_1-edges/check.mjs [survey detail.jpg]
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {Mesh,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {data,ground,phys} from '../../../../tests/world.mjs'
import {walk} from '../../../../tests/routes.mjs'
import {envLocal} from '../../../../src/environment-plan.ts'
import {Terrain} from '../../../../src/terrain.ts'
import {Sound,floorType} from '../../../../src/sound.ts'
import {Walker} from '../../../../src/physics.ts'
import {surfaces} from '../../../../tools/surfaces.mjs'
import {local,distSq,bounds} from '../../../../src/geo.ts'

const read=p=>readFileSync(new URL(p,import.meta.url))
const survey=JSON.parse(read('../sector--1_1/evidence.json'))
const entrance=JSON.parse(read('../sector--1_1/plan.json')).entrance
const joins={}
for(const [side,k,edge,min,max] of [['west',0,-300,100,300],['east',0,-100,100,300],['north',1,100,-300,-100],['south',1,300,-300,-100]]){
  const rows=joins[side]=[]
  function cut(p,feature,closed=false){
    for(let i=0;i<p.length-(closed?0:1);i++){
      const a=p[i],b=p[(i+1)%p.length],t=(edge-a[k])/(b[k]-a[k])
      if(!(t>=0&&t<=1))continue
      const v=a[1-k]+t*(b[1-k]-a[1-k])
      if(v<min||v>max)continue
      const pt=h=>k?[v,edge+h]:[edge+h,v]
      const flank=h=>[ground.at(...pt(h)),floorType(ground,...pt(h))]
      const row=[...pt(0),feature,...flank(-.1),...flank(0),...flank(.1)]
      if(!rows.some(r=>JSON.stringify(r)===JSON.stringify(row)))rows.push(row)
    }
  }
  for(const s of data.streets)cut(s.p,[s.type,s.w,s.surface,s.name??''])
  for(const b of data.blocks)cut(b.p,['wall',b.id,b.ref??b.name??'',b.base],true)
  for(const a of data.areas)cut(a.p,['area',a.type,a.surface??''],true)
  for(const a of data.streetPlan.patches)cut(a.p,['patch',a.surface],true)
  for(const key of ['curbs','cables'])for(const p of data.streetPlan[key])cut(p,[key])
  rows.sort((a,b)=>a[1-k]-b[1-k])
}
async function pixels(input,size){
  const im=await loadImage(input)
  assert.equal(im.width,size)
  assert.equal(im.height,size)
  const ctx=createCanvas(size,size).getContext('2d')
  ctx.drawImage(im,0,0)
  const buf=ctx.getImageData(0,0,size,size).data
  return (u,v,c)=>buf[4*(Math.round(v)*size+Math.round(u))+c]
}
const mask=await pixels(read('../../../../public/assets/land/-1_0.png'),1540)
const terrain=new Terrain(data,ground,{})
const g=terrain.shape(-256,0),pos=g.attributes.position,indices=[]
// Keep original triangle coordinates and UVs. Clip only the index list for faster rays.
for(let i=0;i<g.index.count;i+=3){
  const ids=Array.from(g.index.array.slice(i,i+3))
  if(ids.some(j=>Math.abs(pos.getX(j)+98)<14&&Math.abs(pos.getZ(j)-167)<13))indices.push(...ids)
}
g.setIndex(indices)
const mesh=new Mesh(g,new MeshBasicMaterial())
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
function sample(x,z){
  ray.ray.origin.set(x,5,z)
  const hit=ray.intersectObject(mesh)[0]
  assert.ok(hit,'Missing ground at '+[x,z])
  const u=hit.uv.x,v=hit.uv.y,y=phys.height(x,z)
  const rgba=[0,1,2,3].map(c=>mask(u*1536+1.5,(1-v)*1536+1.5,c))
  return {x,z,mesh:hit.point.y,walk:y,error:hit.point.y-y,uvErrorM:Math.hypot(u*256-256-x,(1-v)*256-z),rgba,sound:floorType(ground,x,z)}
}
const spur=data.streets.find(s=>s.type==='foot'&&s.p.some(([x,z])=>Math.hypot(x-entrance.x,z-entrance.z)<.1))
const [[X,Z],[x,z]]=spur.p,length=Math.hypot(X-x,Z-z),yaw=Math.atan2(X-x,Z-z)
assert.ok(Math.hypot(x-entrance.x,z-entrance.z)<.1)
const at=(d,lateral)=>sample(...local(x,z,yaw,lateral,d))
function stripWidth(inside,step){
  assert.ok(inside(0))
  function edge(sign){
    for(let i=1;i<=200;i++)if(!inside(sign*i*step))return sign*(i-.5)*step
    throw Error('No edge')
  }
  const left=edge(-1),right=edge(1)
  return {left,right,width:right-left}
}
const transects=[.5,1,1.5,2].map(d=>({d,centre:at(d,0),
  mask:stripWidth(h=>at(d,h).rgba[0]>=128,.01),
  sound:stripWidth(h=>at(d,h).sound==='asphalt',.01)}))
// Compare paint order in memory. A round cap can extend through the crossing.
function trial(order){
  const canvas=createCanvas(1540,1540),ctx=canvas.getContext('2d')
  ctx.fillStyle='black'
  ctx.fillRect(0,0,1540,1540)
  ctx.setTransform(6,0,0,6,1538,2)
  const narrower={...spur,w:1.2,surface:'concrete'}
  const streets=order==='first'?[narrower,...data.streets.filter(s=>s!==spur)]:
    data.streets.map(s=>s===spur&&order==='original order'?narrower:s)
  surfaces(ctx,{...data,streets},a=>{
    const [l,t,r,b]=bounds(a.p)
    return r>=-274&&l<18&&b>=-18&&t<274
  })
  const buffer=ctx.getImageData(0,0,1540,1540).data
  function channel(d,h,c){
    const [u,v]=local(x,z,yaw,h,d)
    return buffer[(Math.floor(6*v+2)*1540+Math.floor(6*u+1538))*4+c]
  }
  const c=order==='current'?0:2
  const widths=transects.map(({d})=>stripWidth(h=>channel(d,h,c)>=128,.01).width)
  const junctionRGB=[0,1,2].map(i=>channel(length,0,i))
  const [sx,sz]=local(x,z,yaw,.95,1.5)
  const rgbAt=(a,b)=>{
    const i=4*(Math.floor(6*b+2)*1540+Math.floor(6*a+1538))
    return Array.from(buffer.slice(i,i+3))
  }
  const shoulderRGB=rgbAt(sx,sz)
  const coverCellRGB=rgbAt(Math.floor(sx*2)/2+.25,Math.floor(sz*2)/2+.25)
  let end=0
  for(let i=0;i<440;i++)if(channel(i/100,0,c)>=128)end=i/100
  return {order,widths,junctionRGB,shoulderRGB,coverCellRGB,lastConcreteM:c===2?end:null}
}
const trials=['current','original order','first'].map(trial)
// Use the game's footfall timing. Record material choices in place of playing audio.
function footsteps(start,heading){
  const p=new Walker(),[u,v]=local(x,z,yaw,.95,start),steps=[]
  p.teleport(u,phys.height(u,v),v,heading)
  const sound={grounded:true,lastStep:0,nextMix:Infinity,engine:{active:true,
    foot:(side,material)=>steps.push([p.x,p.z,material,...sample(p.x,p.z).rgba.slice(0,3)])}}
  for(let i=0;i<150;i++){
    p.tick(1/90,{forward:1,right:0,jump:false,run:false},heading,phys)
    Sound.prototype.tick.call(sound,p,ground,undefined,heading,false)
  }
  return steps
}
const shoulder={inward:footsteps(3.93,yaw),outward:footsteps(.68,yaw+Math.PI)}
const aerial=[]
if(process.argv[2]){
  const photo=await pixels(process.argv[2],900)
  // 30 px/m in the prerequisite crop. Sweep the green-channel threshold for edge uncertainty.
  for(const j of [15,30,45,60,75]){
    const u=481+.436*j,v=596+.9*j
    aerial.push({u,v,widthsM:[140,150,160].map(t=>stripWidth(h=>photo(u+27*h,v-13.08*h,1)>=t,1/30).width)})
  }
}
function profile(points){
  const peak=key=>points.reduce((a,b)=>Math.abs(a[key])>=Math.abs(b[key])?a:b)
  return {count:points.length,maxHeightError:peak('error'),maxUvErrorM:peak('uvErrorM').uvErrorM,
    minAlpha:Math.min(...points.map(p=>p.rgba[3])),sounds:[...new Set(points.map(p=>p.sound))]}
}
const approach=profile(Array.from({length:75},(_,i)=>[-.55,0,.55].map(h=>at(i*length/74,h))).flat())
const crossing=profile(Array.from({length:201},(_,i)=>sample(X+i*.03595,Z-i*.0183)))
const onward=profile(Array.from({length:251},(_,i)=>sample(-92.09+i*.01772,162.52+i*.04104)))
const pathOne=profile(Array.from({length:133},(_,i)=>sample(-94.65-6.28*i/132,171.83-.39*i/132)))
const stops=[-.38,0,.38].map(h=>{
  const p=new Walker(),a=entrance.yawRadians,[u,v]=local(entrance.x,entrance.z,a,h,2)
  p.teleport(u,phys.height(u,v),v,a)
  for(let i=0;i<180;i++)p.tick(1/90,{forward:1,right:0,jump:false,run:false},a,phys)
  return (p.x-entrance.x)*Math.sin(a)+(p.z-entrance.z)*Math.cos(a)
})
let walks=0
for(const line of survey.routes){
  const route=line.map((p,i)=>[...envLocal(...p),...(i===line.length-1?['EV3',1]:[])])
  for(const path of [route,route.toReversed()]){
    walk(path,1,w=>{w.outdoor=phys.outdoor})
    walks++
  }
}
const cage=data.blocks.find(b=>b.id===996674217)
function nearest(kind){
  let best=Infinity
  for(const s of data.streets.filter(s=>s.type===kind))for(let i=1;i<s.p.length;i++)
    for(const [u,v] of cage.p)best=Math.min(best,Math.sqrt(distSq(u,v,s.p[i-1],s.p[i]))-s.w/2)
  return best
}
const shader=read('../../../../src/graphics.ts').toString()
const rate=Number(shader.match(/vec2 roadP=p\*([.\d]+);/)[1])
const previous=JSON.parse(read('../sector--1_1/joins.json')).joins
const unmatched=[]
for(const [side,rows] of Object.entries(previous)){
  for(const [x,z,y,sound,kind] of rows){
    if(!joins[side].some(([u,v,[type,area],,,h,m])=>
      Math.max(Math.abs(x-u),Math.abs(z-v),Math.abs(h-y))<.00051&&m===sound&&
      (type===kind||type==='curbs'&&kind==='curb'||type==='area'&&area+' edge'===kind)
    ))unmatched.push([side,x,z,kind])
  }
}
const paverRates=shader.match(/vec2 stones=axis\*vec2\(([.\d]+),([.\d]+)\);/).slice(1).map(Number)
const report={spur,length,transects,shoulder,trials,aerial,approach,crossing,onward,pathOne,stops,walks,
  asphaltRepeatM:1/rate,paverRepeatM:paverRates.map(r=>1/r),
  previousCount:Object.values(previous).flat().length,unmatched,
  serviceEdgeM:nearest('service'),railEdgeM:nearest('rail'),
  boundaryColumns:'x,z,feature, terrain y and footstep at -0.1, 0 and +0.1 m along x for west/east or z for north/south',joins}
const rounded=JSON.stringify(report,(k,v)=>typeof v==='number'?+v.toFixed(6):v)
const {joins:edges,...measurements}=JSON.parse(rounded)
const sides=Object.entries(edges).map(([key,rows])=>
  '    "'+key+'": [\n'+rows.map(r=>'      '+JSON.stringify(r)).join(',\n')+'\n    ]')
console.log(JSON.stringify(measurements,null,2).slice(0,-2)+',\n  "joins": {\n'+sides.join(',\n')+'\n  }\n}')
