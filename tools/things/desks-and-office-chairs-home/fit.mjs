import assert from 'node:assert/strict'
import {candidate,chairs,desks,overlap,seats} from '../../../src/things/desks-and-office-chairs-home/fit.ts'
import {stock} from '../../../src/things/desks-and-office-chairs-home/parts.ts'
import {approach} from '../../../src/things/furniture-interactions/motion.ts'
const room={obstacles:[],rear:900,aisle:900,ceiling:2600,trim:20,wallTie:true,route:()=>true,gap:()=>0}
export function check(){
  for(const [name,{parts,grams}] of Object.entries(stock)){
    assert.equal(parts.reduce((g,p)=>g+p.grams,0),grams)
    assert(parts.every(p=>p.grams>0),name)
    assert.equal(new Set(parts.map(p=>p.id)).size,parts.length)
    assert.equal(Math.min(...parts.map(p=>p.bounds[1])),0)
  }
  for(const desk of desks)for(const chair of chairs){
    const fit=candidate(desk,chair,room)
    assert(fit.ok,desk+' '+chair+' '+fit.reasons)
    assert.deepEqual(fit.sides,desk==='right'?[-1]:desk==='left'?[1]:[-1,1])
    const parts=stock[chair].parts
    const pan=parts.find(p=>p.id==='pan').bounds
    assert.equal(pan[4],461)
    assert.equal(pan[3]-pan[0],chair==='racer'?500:440)
    assert.equal(pan[5]-pan[2],chair==='racer'?460:420)
    const wheels=parts.filter(p=>p.id.startsWith('tyre'))
    assert.equal(wheels.length,fit.casters.length*2)
    assert(wheels.every(p=>p.bounds[1]===0))
    for(const {patch:[x,,z]} of fit.casters){
      assert.equal(wheels.filter(({bounds:[a,,b,A,,B]})=>Math.hypot((a+A)/2-x,(b+B)/2-z)<10).length,2)
    }
    const top=stock[desk].parts.find(p=>/^(leaf|worktop)/.test(p.id))
    assert.equal(top.bounds[4],740)
    assert.equal(Math.min(...stock[desk].parts.filter(p=>/^(leaf|worktop|band)/.test(p.id)).map(p=>p.bounds[1])),710)
    console.log(desk,chair,fit.sides,fit.contacts.length,'bearing samples')
  }
  for(const k of [-1,1]){
    const probe=x=>stock[k===1?'right':'left'].parts.some(p=>overlap([x-50,675,-550,x+50,775,-450],p.bounds))
    assert(!probe(0));assert(probe(850*k))
    for(let i=0;i<=850;i++)assert.equal(probe(i*k),i>550)
  }
  for(const chair of chairs){
    const {half,pull,out}=seats[chair],limit=pull+out
    const side=(k,gap)=>k>0?[half+gap,0,-700,half+gap+100,2000,0]:[-half-gap-100,0,-700,-half-gap,2000,0]
    const test=(obstacles=[],options={})=>{
      const f=candidate('full',chair,{...room,obstacles,...options})
      return f.ok?f.sides:[]
    }
    assert.deepEqual(test([side(-1,700),side(1,700)]),[-1,1])
    assert.deepEqual(test([side(1,699)]),[-1])
    assert.deepEqual(test([side(1,699),side(-1,699)]),[])
    for(const rear of [limit,limit-1]){
      assert.deepEqual(test([[-2500,0,-rear-900,2500,2000,-rear]],{rear}),rear===limit?[-1,1]:[])
    }
    for(const gap of [-1,0,1,2])assert.equal(test([],{gap:()=>gap}).length,gap===0||gap===1?2:0)
    for(const opts of [{route:()=>false},{aisle:899},{trim:19},{ceiling:1999}])assert.deepEqual(test([],opts),[])
    const bed=[-1600,0,-690,-half-100,1800,-10]
    assert.deepEqual(test([bed,side(1,699)]),[])
    assert.deepEqual(test([bed]),[1])
    assert(!candidate('secretary',chair,{...room,wallTie:false}).ok)
    assert(!candidate('gaming',chair,{...room,obstacles:[[-825,450,430,-819,711,550]]}).ok)
  }
  assert.deepEqual([0,.384,.385,1.77,2.344].map(approach),[300,300,301,1383,1832])
}

export async function verifyExports(){
  const {readFileSync}=await import('node:fs')
  const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
  const {Box3}=await import('three')
  const {batch}=await import('../../../src/things/desks-and-office-chairs-home/batch.ts')
  for(const name of [...desks,...chairs]){
    const bytes=readFileSync('public/assets/things/desks-and-office-chairs-home/'+name+'.glb')
    const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
    scene.updateMatrixWorld(true)
    let triangles=0
    scene.traverse(m=>{if(m.isMesh)triangles+=m.geometry.index.count/3})
    for(const part of stock[name].parts){
      const node=scene.getObjectByName(part.id.replaceAll('.',''))
      assert(node,part.id)
      const box=new Box3().setFromObject(node,true)
      assert([...box.min.toArray(),...box.max.toArray()].every((v,i)=>Math.abs(1000*v-part.bounds[i])<.01),part.id)
    }
    const initial=new Box3().setFromObject(scene,true)
    batch(scene)
    const actual=new Box3().setFromObject(scene,true)
    assert(actual.min.distanceTo(initial.min)<.00001&&actual.max.distanceTo(initial.max)<.00001)
    assert(triangles<=(chairs.includes(name)?3000:4000))
    assert(scene.children.length<=(chairs.includes(name)?3:4))
    console.log(name,triangles,'triangles',scene.children.length,'draws')
  }
}
