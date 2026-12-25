import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Matrix4,Vector3} from 'three'
import {solid,overlaps} from '../../../src/things/furniture-asset-contract/geometry.ts'
import {box} from '../../../src/things/storage-and-shelving-home/fixture.ts'

// Check the actual Home Electronics stand against the offered pads, with
// the controller and the eight bearing corners in the cabinet's frame.
export function contacts(def){
 const {asset,data}=def
 const socket=id=>asset.sockets.find(s=>s.id===id)
 if(socket('picture')){
  const stand=JSON.parse(readFileSync('public/assets/things/home-electronics/standing/manifest.json'))
  const origin=socket('screen-surface').center
  for(const s of stand.sockets){
   const p=s.center.map((v,i)=>v+origin[i])
   if(s.id.startsWith('base-')){
    const foot=socket(p[0]<0?'left-surface':'right-surface')
    assert(p.every((n,i)=>Math.abs(n-foot.center[i])<=foot.size[i]/2+1e-8))
   }
   if(s.id==='handle'||s.id==='stance'){
    const expected=socket(s.id==='handle'?'button':'control')
    assert(Math.abs(expected.center[2]-p[2])<.001)
    if(s.id==='handle')assert(Math.abs(expected.center[1]-p[1])<.001)
   }
  }
 }
 for(const cable of asset.sockets.filter(s=>s.id.startsWith('cable-'))){
  const parts=asset.parts.filter(part=>part.id.startsWith('port-')&&part.shapes[0].center.every((n,i)=>n===cable.center[i]))
  assert.equal(parts.length,1)
  for(const [width,depth,hit] of [[24,28,false],[30,30,true]]){
   const plug=solid(box('plug',cable.center.map(v=>v*1000),[width,depth,30]))
   assert.equal(parts[0].shapes.some(s=>overlaps(plug,solid(s))),hit)
  }
 }
 const seen=new Set()
 for(const {motion} of data.points){
  if(!motion||seen.has(motion.part))continue
  seen.add(motion.part)
  const leaf=asset.parts.find(p=>p.id===motion.part)
  const [x,,z]=leaf.pivot
  const moving=asset.parts.filter(p=>p.id===leaf.id||p.parent===leaf.id)
  const fixed=asset.parts.filter(p=>!moving.includes(p)).map(p=>solid(p.shapes[0]))
  const sweep=socket(motion.sweep)
  for(let deg=0;deg<=90;deg++){
   const m=new Matrix4().makeTranslation(x,0,z).multiply(new Matrix4().makeRotationY(motion.travel*deg/90))
    .multiply(new Matrix4().makeTranslation(-x,0,-z))
   for(const p of moving){
    const s=p.shapes[0],centre=new Vector3(...s.center).applyMatrix4(m)
    assert(Math.abs(centre.x-sweep.center[0])<=sweep.size[0]/2)
    const body=solid(s,m)
    assert(!fixed.some(other=>overlaps(body,other)),asset.model+' '+p.id+' '+deg)
   }
  }
 }
}
