import assert from 'node:assert/strict'
import {Box3,Vector3 as V} from 'three'
import {applyLayers,fitLayers,resetLayers} from '../../../src/things/character-animation/layers.ts'
import {embrace} from '../../../src/things/everyday-motion-library/fixture.ts'
import {startMotion,observeMotion,updateMotion,stopMotion} from '../../../src/things/everyday-motion-library/session.ts'
import {sha} from './manifest.mjs'
import {reviewTimes} from './matrix.mjs'

// Project the non-arm skin onto the forward axis. This is conservative
// for projecting noses, shoes and clothing at different heights.
const measured=new WeakMap()
function envelope(h){
  if(measured.has(h))return measured.get(h)
  let front=0
  const shoulder=h.bones.ArmR.getWorldPosition(new V())
  const patches=[.19,.06].map(drop=>({y:shoulder.y-drop,score:Infinity,depth:0}))
  h.model.traverse(o=>{
    if(!o.isSkinnedMesh)return
    const {skinIndex,position}=o.geometry.attributes
    for(let i=0;i<position.count;i++){
      const name=o.skeleton.bones[skinIndex.getX(i)].name
      if(/Arm|Fore|Hand/.test(name))continue
      const p=o.getVertexPosition(i,new V()).applyMatrix4(o.matrixWorld)
      front=Math.max(front,-p.z)
      if(name==='Chest'&&p.z>0)for(const patch of patches){
        // The most posterior point of the whole torso can be the pack.
        // Select the nearest upper-back vertex to the opposed shoulder.
        const score=Math.hypot(Math.abs(p.x)-shoulder.x,p.y-patch.y)
        if(score<patch.score){patch.score=score;patch.depth=p.z-shoulder.z}
      }
    }
  })
  const back=patches.map(p=>p.depth)
  assert(front>0&&back.every(d=>d>0))
  const result={front,back}
  measured.set(h,result)
  return result
}
export function paired(entries,bodies,full=true,wrap=false){
  const {front,back}=envelope(bodies[0])
  const distance=wrap?2*front+.02:.7
  const times=reviewTimes(3.65)
  const samples=full?[...new Set([...times,entries[0].variant.peak,...Array.from({length:366},(_,i)=>i/100)])].sort((a,b)=>a-b):times
  const rows=bodies.map(()=>({frames:[],bounds:new Box3(),error:0,angle:0}))
  let session
  try{
    for(const [i,h] of bodies.entries()){
      h.model.rotation.y=i*Math.PI
      h.model.position.z=(.5-i)*distance
      h.model.updateMatrixWorld(true)
    }
    const [first,second]=entries.map((e,i)=>{
      const body=bodies[i],targets=embrace(body,bodies[1-i],i*Math.PI,e.variant.pole,wrap?back:undefined)
      const pose=t=>{
        for(const b of Object.values(body.bones))b.quaternion.identity()
        applyLayers(body,t);fitLayers(body,t);body.model.updateMatrixWorld(true)
      }
      return {lease:{...e,release(){}},owner:{body,targets:()=>targets,pose,token:e.row.role,start:0,
        ready:true,eligible:true,revision:1,signal:new AbortController().signal}}
    })
    const result=startMotion(first.lease,{...first.owner,partner:second})
    session=result.session
    if(!session)throw Error([entries[0].row.key,bodies[0].id,0,result.refusal].join(' '))
    const events=[]
    observeMotion(session,e=>events.push(e))
    for(const t of samples){
      updateMotion(session,t)
      if(session.closed&&t<3.65)throw Error([entries[0].row.key,bodies[0].id,t,events.at(-1)?.cause].join(' '))
      for(const [i,a] of session.tracks.entries()){
        const row=rows[i],pose={}
        for(const [n,b] of Object.entries(bodies[i].bones)){
          row.bounds.expandByPoint(new V().setFromMatrixPosition(b.matrixWorld))
          pose[n]=b.matrixWorld.toArray()
        }
        if(t>=.9&&t<2.85){
          assert.equal(a.layer.results.length,2)
          for(const c of a.layer.results){
            assert.equal(c.status,'fit')
            row.error=Math.max(row.error,c.position);row.angle=Math.max(row.angle,c.angle)
          }
        }
        if(times.includes(t))row.frames.push({t,pose,contacts:a.layer.results.map(c=>[c.side,c.status,c.position,c.angle])})
      }
    }
    assert.equal(events.filter(e=>e.type==='fitted').length,1)
    assert.equal(events.filter(e=>e.type==='released').length,2)
    return rows.map(r=>({...r,distance,back,digest:sha(JSON.stringify(r.frames))}))
  }finally{
    if(session)stopMotion(session,'release')
    for(const h of bodies){
      resetLayers(h)
      h.model.rotation.y=h.model.position.z=0
      for(const b of Object.values(h.bones))b.quaternion.identity()
      h.model.updateMatrixWorld(true)
    }
  }
}
