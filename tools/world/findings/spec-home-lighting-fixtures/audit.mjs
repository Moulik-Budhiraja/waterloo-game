// From shared source, node 24. Optional argument is the probe's output folder.
import {load} from '../../wishlist.mjs'
import {existsSync,readFileSync} from 'node:fs'
import {Box3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {apertures,through} from '../../../../src/things/night-light-rendering/occlusion.ts'
import {registry} from '../../../../src/things/night-light-rendering/index.ts'
import assert from 'node:assert/strict'
import {parse} from '../../../things/building-classification/pages.mjs'

const item='home-lighting-fixtures', rows=load()
console.log('consumers',rows.filter(r=>r.deps.includes(item)).map(r=>r.id))
for(const id of [item,...rows.find(r=>r.id===item).deps,'interior-layout-generator','room-furnishing-generator',
  'home-utilities-and-hvac','window-light-at-night','residential-night-lighting','household-home-routines']){
  console.log(id,existsSync('src/things/'+id+'/thing.ts'))
}
const root='public/assets/things/building-classification/placements/footprints/'
const read=p=>parse(readFileSync(root+p))
const {revision,cells}=read('manifest.json'),byId=new Map()
for(const c of cells)for(const row of read(c.file).rows)byId.set(row.id,row)
const units=[...byId.values()].filter(r=>r.attributes.unitCount>0)
console.log('revision',revision,'unique',byId.size)
for(const [city,list] of Object.entries(Object.groupBy(units,r=>r.city)))
  console.log(city,list.length,list.reduce((n,r)=>n+r.attributes.unitCount,0))
const glb=readFileSync('public/assets/things/furniture-interactions/switch.glb')
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'')
for(const name of ['Plate','Rocker','Shade','Stem']){
  const box=new Box3().setFromObject(scene.getObjectByName(name),true)
  console.log(name,box.min.toArray(),box.max.toArray())
}
// Chosen inputs to the production registry, not a measurement of a physical bulb.
let layers=[]
const host=registry({trace:()=>layers}),api=host.service,h=api.register('probe')
const bulb={id:'a',key:'a',world:'waterloo',level:1,position:{x:0,y:1.5,z:0},
  kind:'point',rangeM:6,candela:60,kelvin:3000,gate:'owner',evidence:{all:'chosen'}}
h.replace(1,[bulb])
const p={x:0,y:1.5,z:2,level:1}
for(const [kinds,factor] of [[[],1],[['clear'],.8],[['tinted'],.5],[['clear','tinted'],.4],[['panel'],0],[['floor'],0]]){
  layers=kinds.map((kind,i)=>({id:String(i),kind}))
  const {lux}=api.at(p)
  console.log(kinds,lux)
  assert(Math.abs(lux-60*(1-1/81)/4*factor)<1e-8)
}
layers=[]
h.patch(2,[{...bulb,enabled:false}],[])
assert.equal(api.at(p).lux,0)
// Exercise explicit suppression with the source at zero and after removal.
// A second physical aperture must survive, including after a stale patch.
const fallback=api.register('inference')
fallback.replace(1,[{...bulb,inferred:true},{...bulb,id:'b',key:'b',inferred:true}])
assert.deepEqual(api.at(p).ids,['inference/b'])
h.patch(3,[],['a'])
assert.deepEqual(api.at(p).ids,['inference/b'])
assert.throws(()=>h.patch(2,[bulb],[]))
h.dispose()
assert.deepEqual(api.at(p).ids,['inference/a','inference/b'])
fallback.dispose();host.stop()

// Intersect the physical wall in the future case setup with production optics.
const wall={a:[-3,3],b:[3,3],base:0,top:2.75}
const pane={a:[-2,3],b:[2,3],base:.6,top:2.6}
const masked={...wall,apertures:apertures(wall,[pane])}
const lamp={x:0,y:1.36,z:0},eye={x:0,y:1.36,z:8}
assert.equal(through(lamp,eye,masked),.8)
assert.equal(through(lamp,eye,wall),0)
assert.equal(through(lamp,{...eye,x:6},masked),0)
console.log('pane, opaque wall, jamb, suppression and owner release passed')

const dir=process.argv[2]
if(dir)for(const role of ['player','resident'])for(const view of ['follow','wide']){
  const pixels=async label=>{
    const img=await loadImage(dir+'/'+role+'-'+label+'-'+view+'.png')
    const ctx=createCanvas(img.width,img.height).getContext('2d')
    ctx.drawImage(img,0,0)
    return ctx.getImageData(0,0,img.width,img.height).data
  }
  const on=await pixels('end'),off=await pixels('cut'),back=await pixels('restored')
  let changed=0,restored=0,peak=0
  for(let i=0;i<on.length;i+=4){
    const delta=a=>Math.max(...[0,1,2].map(j=>Math.abs(on[i+j]-a[i+j])))
    const d=delta(off)
    changed+=+(d>1);restored+=+(delta(back)>1);peak=Math.max(peak,d)
  }
  console.log(role,view,{pixels:on.length/4,changed,restored,peak})
  assert(changed>0&&restored===0)

}

if(dir)for(const role of ['player','resident','interrupt']){
  const {first,records}=JSON.parse(readFileSync(dir+'/'+role+'.json'))
  assert(!first.view.blocked&&!first.view.wet)
  const end=records.find(r=>r.label==='end').state
  const ok=role!=='interrupt'
  assert.deepEqual(end.trace.map(e=>[e.event,e.time]),ok?
    [['begin',100],['fit',550],['contact',550],['sound',550],['commit',550],['finish',700]]:
    [['begin',100],['cancel',200]])
  assert.equal(records.find(r=>r.state.now===549).state.lit,false)
  assert.equal(records.find(r=>r.state.now===550).state.lit,ok)
  console.log(role,records[0].views)
}
