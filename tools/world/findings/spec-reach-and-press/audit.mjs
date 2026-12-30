// Node 24, from the source root. Count registrations, not successful uses.
import {Box3,Matrix4} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {Bindings} from '../../../../src/things/character-animation/rig.ts'
import {fitContact} from '../../../../src/things/character-animation/hands.ts'
import {venues,interior,site} from '../../../../tests/world.mjs'
import {storeys} from '../../../../src/levels.ts'
import {readdirSync,readFileSync} from 'node:fs'

function points(a){return [...new Set([...a.points.cells.values()].flat())]}
const outside=points(site)
function count(list){
  const result={all:list.length,validator:0,press:0,push:0,product:0,refill:0}
  for(const q of list){
    if(q.validator)result.validator++
    if(q.motion==='press'||q.motion==='push')result[q.motion]++
    if(q.product)result.product++
    if(q.refill)result.refill++
  }
  return result
}
console.log('site',count(outside))
for(const q of outside.filter(q=>q.validator)){
  const {x,y,z,yaw}=q.validator
  console.log('reader',[x,y,z,yaw],'stance',[q.x,q.y,q.z])
}
const totals=count([]),labels=new Map()
let floors=0,lifts=0
for(const l of venues)for(const level of storeys(l)){
  const room=interior(l,level),list=points(room.activity)
  floors++
  lifts+=room.elevators.length
  const counts=count(list)
  for(const k of Object.keys(counts))totals[k]+=counts[k]
  for(const q of list){
    if(q.motion!=='press'&&q.motion!=='push')continue
    labels.set(q.label,(labels.get(q.label)??0)+1)
  }
  if(l.b.id===1246717243&&level===1){
    console.log('ovens',list.filter(q=>q.label==='Start the microwave').length,
      'turntables',room.group.children.filter(c=>c.name==='My Pantry turntable').length)
    for(const [u,y,v] of [[-23.25,2.22,18.28],[-21,1.22,20],[-21.217,0,19.826],[-19.792,0,19.826]]){
      const [x,z]=room.world(u,v)
      console.log('room',[u,y,v],'world',[x,room.y+y,z])
    }
  }
}
console.log('rooms',floors,'lift entries',lifts,totals)
console.log('motion labels',Object.fromEntries(labels))
const items=readdirSync('design/wishlist').filter(f=>f.endsWith('.json')).flatMap(f=>JSON.parse(readFileSync('design/wishlist/'+f)))
console.log('consumers',items.filter(i=>i.deps.includes('reach-and-press')).map(i=>i.id))

// Sanity check the test targets against the real student in bind space.
// This isolates arm length. It does not test swept clearance or the skin.
async function model(name){
  const bytes=readFileSync('public/assets/'+name+'.glb')
  return (await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene
}
const card=new Box3().setFromObject(await model('watcard'),true)
console.log('card',card.min.toArray(),card.max.toArray())
const student=await model('student')
const probes=[['oven',.28,1.271],['lower',.28,1.064],['upper',.28,1.199],
  ['crossing',.28,1.15],['rocker',.28,1.08],['screen',.28,1.30],['counter',.28,1.20]]
for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)probes.push(['key',.28+i*.041,1.425-j*.043])
for(const [part,x,y] of probes){
  const rig=new Bindings(),body=rig.attach('student',1,clone(student),37)
  const palm=part==='crossing'
  const frame=palm?new Matrix4().makeRotationY(-Math.PI/2):
    new Matrix4().makeRotationX(part==='counter'?0:Math.PI/2)
  const fit=fitContact(body,{frame:frame.setPosition(x,y,-.50),socket:palm?'palm':'fingertip',
    side:'R',level:'1',object:'probe',part,revision:1,sweep:()=>undefined})
  console.log('arm',part,x,y,fit.status,fit.position,fit.angle)
  rig.releaseBody(body)
}
