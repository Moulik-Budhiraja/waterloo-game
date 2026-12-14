import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createCanvas} from '@napi-rs/canvas'
import {archive,records,landmarks,bindPose} from '../tools/survey/registration-3d.mjs'
import {davis} from '../tools/survey/photos/davis.mjs'
import {districtStack} from '../src/district.ts'
import {dcLocal} from '../src/davis-plan.ts'
import {davisSkin} from '../src/davis-skin.ts'
import {northPass} from '../tools/survey/photos/university-shops.mjs'
import {south,courtyard} from '../tools/survey/photos/engineering.mjs'
import {align,intersect} from '../tools/survey/bundle.mjs'
import {project} from '../tools/survey/pose.mjs'
import {compare} from '../tools/survey/compare.mjs'
import {engLocal,railFront} from '../src/eng-plan.ts'
import {Batch} from '../src/mesh.ts'
import {engineeringSkin} from '../src/eng-shell.ts'
import {where} from './world.mjs'

const rigs=JSON.parse(readFileSync(archive,'utf8'))
for(const r of records)test(r.ref+' · '+r.tag+' camera and scale from overlapping frames',()=>{
  const rig=rigs[r.tag]
  assert.ok(rig.registered>=2&&rig.tracks>=30)
  assert.ok(r.held.length||r.checkLines?.length)
  const s=align(rig,r)
  if(r.test)assert.ok(![...r.controls,...r.lines??[]].some(o=>o[0]===r.test))
  assert.ok(s.scale>0&&Number.isFinite(s.scale))
  for(const key of ['rms','heldRms']){
    assert.ok(Number.isFinite(s[key]))
    if(r.checks?.[key])assert.ok(s[key]<=r.checks[key],key+' = '+s[key])
  }
  // Moving a reserved image mark must never move the camera fit.
  const changed=align(rig,{...r,held:r.held.map(([i,x,y,z,u,v])=>[i,x,y,z,u+50,v+90])})
  assert.deepEqual(s.poses,changed.poses)
  if(r.held.length)assert.ok(changed.heldRms>s.heldRms)
})
test('E5 garden and vestibule edges in the built mesh match the withheld walking frame',()=>{
  const {poses}=align(rigs.south,south)
  const labels=['nw','ne','sw','se','l','r']
  const estimated=landmarks(south,poses,labels,[0,0,1,64.205])
  const l=where('E5')
  for(const near of [false,true]){
    const m=new Batch()
    engineeringSkin(m,new Batch(),l,near)
    const panes=[],glass=[],trim=[]
    for(let i=0;i<m.kinds.length;i++){
      if(![14,32,158].includes(m.kinds[i]))continue
      const [x,y,z]=m.positions.slice(3*i,3*i+3)
      const [u,v]=engLocal(x,z)
      if(m.kinds[i]===32&&Math.abs(v-64.218)>.001)continue
      const points=m.kinds[i]===14?trim:m.kinds[i]===158?glass:panes
      points.push([u,y-l.b.base,v])
    }
    assert.ok(panes.every(([x,y,z])=>Math.abs(z-64.205)<.08))
    assert.ok(panes.some(([x,y])=>x>-.02&&x<3.7&&y>22.4),'Missing patterned glass above garden')
    for(let i=0;i<panes.length;i+=4){
      const face=panes.slice(i,i+4)
      const xs=face.map(p=>p[0]),ys=face.map(p=>p[1])
      const covers=Math.min(...xs)<3.78&&Math.max(...xs)>-5.58&&Math.min(...ys)<15.87&&Math.max(...ys)>8.55
      assert.ok(!covers,'Patterned pane across the open face of the garden')
    }
    for(const name of labels){
      const {xyz,span}=estimated[name],candidates=['nw','ne'].includes(name)?trim.filter(t=>t[1]>15.748&&t[1]<16.151&&t[2]>64.19):glass
      assert.ok(span>.018)
      const err=([x,y,z])=>Math.hypot(x-xyz[0],y-xyz[1],z-xyz[2])
      const point=candidates.toSorted((a,b)=>err(a)-err(b))[0]
      assert.ok(err(point)<.238,name+' · '+err(point)+' m')
      const [x,y]=project(poses[south.test],point),[u,v]=south.obs[south.test][name]
      assert.ok(Math.hypot(u-x,v-y)<3.62,name+' · '+Math.hypot(u-x,v-y)+' px')
    }
    assert.equal(new Set(panes.map(p=>p[1].toFixed(2))).size,railFront.bands.length)
  }
})
test('Unconstrained depth needs two rays and a nonzero baseline',()=>{
  const {poses}=align(rigs.south,south)
  assert.throws(()=>intersect(poses,[[151518,400,240]]))
  assert.throws(()=>intersect(poses,[[151518,400,240],[151518,400,240]]))
})
test('Paired edge checks penalize extra architecture, missing panels and rotations even when daylight changes',()=>{
  function facade(n,vertical=true,color='white'){
    const c=createCanvas(240,180).getContext('2d')
    c.fillStyle='#212425';c.fillRect(0,0,240,180)
    c.fillStyle=color
    for(let i=0;i<n;i++)if(vertical)c.fillRect(12+i*28,20,7,126)
    else c.fillRect(12,15+i*22,200,8)
    return c.getImageData(0,0,240,180)
  }
  const truth=facade(6)
  assert.ok(compare(truth,facade(6,true,'#b4a589')).score>.99)
  assert.ok(compare(truth,facade(7)).generated.score<.89)
  assert.ok(compare(truth,facade(4)).source.score<.69)
  assert.ok(compare(truth,facade(6,false)).score<.22)
})

test('The E5 glazing and the E7 court line up in the reserved drone view at both levels of detail',()=>{
  const {poses}=align(rigs[courtyard.tag],courtyard)
  const ref=where('PSE'),pose=poses[courtyard.test]
  for(const near of [true,false]){
    const m=new Batch()
    for(const l of [where('E5'),ref])engineeringSkin(m,new Batch(),l,near)
    const bands=[],end=[],atrium=[],lights=[]
    for(let i=0;i<m.kinds.length;i++){
      const k=m.kinds[i]
      if(k!==159&&k!==32&&k!==160)continue
      const [x,y,z]=m.positions.slice(3*i,3*i+3)
      const [u,v]=engLocal(x,z),p=[u,y-ref.b.base,v]
      if(k===159&&Math.abs(u+52.438)<.05)bands.push(p)
      if(k===159&&p[1]>32.7&&v>22.91&&v<34)lights.push(p)
      if(k===32&&Math.abs(u+46.08)<.04)end.push(p)
      if(k===160&&Math.abs(u+43.01)<.05)atrium.push(p)
    }
    const check=(names,candidates,max)=>{
      const points=candidates.map(p=>project(pose,p))
      for(const name of names){
        const [u,v]=courtyard.obs[courtyard.test][name]
        const residual=Math.min(...points.map(([x,y])=>Math.hypot(u-x,v-y)))
        assert.ok(residual<max,name+' · '+residual+' px')
      }
    }
    check(['nw','ne','sw','se','n2','t2','s2','n3','t3','s3','b3'],bands,3.36)
    check(['a','b','c','d'],end,2.221)
    check(['e','f','glass'],atrium,4.32)
    // Peaks independently located in the aerial laser scan.
    for(const x of [-39.2,-30.5,-21.8,-13.1,-4.47,3.12,11.673,20.31]){
      const high=lights.filter(([u,h])=>Math.abs(x-u)<.104&&h>34.9)
      assert.equal(high.length,2,'Missing skylight at '+x)
      assert.ok(Math.abs(high[0][2]-high[1][2])>10.8)
    }
  }
})

test('Davis roof, structural supports and entrance reproject into independent video frames',()=>{
  const l=where('DC'),poles=[],vertices=[]
  class Survey extends Batch{
    post(x,y,z,h,w,...rest){
      // A video mark identifies the centre of the pipe, while the mesh
      // stores points on its circumference.
      if(h>1.77&&w>.09||w===1.932)for(const H of [y,y+h]){
        const [i,j,k]=this.world(x,H,z),[u,v]=dcLocal(i,k)
        poles.push([u,j-l.b.base,v])
      }
      super.post(x,y,z,h,w,...rest)
    }
  }
  for(const near of [true,false]){
    poles.length=0;vertices.length=0
    const m=new Survey()
    davisSkin(m,new Batch(),l,{},near)
    districtStack(m,near)
    for(let i=0;i<m.positions.length;i+=3){
      const [x,z]=dcLocal(m.positions[i],m.positions[i+2])
      vertices.push([x,m.positions[i+1]-l.b.base,z])
    }
    for(const r of davis){
      const fit=align(rigs[r.tag],r)
      const checks=r.held.filter(q=>q[0]===r.test)
      assert.ok(checks.length>=8)
      let total=0
      for(const [at,x,y,z,u,v,name] of checks){
        const dist=p=>Math.hypot(p[0]-x,p[1]-y,p[2]-z)
        const post=/[ABCabcM]/.test(name)||r.tag==='dcEntry'&&/[ef]/.test(name)
        const p=(post?poles:vertices).reduce((b,p)=>dist(b)<dist(p)?b:p)
        const [a,b]=project(fit.poses[at],p)
        const err=Math.hypot(a-u,b-v)
        assert.ok(dist(p)<.144,r.tag+' '+name+' · '+dist(p)+' m')
        assert.ok(err<17,r.tag+' '+name+' · '+err+' px')
        total+=err*err
      }
      assert.ok(Math.sqrt(total/checks.length)<9.35,r.tag+' mean reprojection error')
    }
  }
})

test('The south cap of Engineering 7 clears the white wall by the observed angle across University Shops',()=>{
  const r=northPass,id=308950
  const pose=bindPose(r,align(rigs[r.tag],r).poses[id])
  const l=where('PSE')
  for(const near of [false,true]){
    const m=new Batch()
    engineeringSkin(m,new Batch(),l,near)
    const points=[]
    for(let i=0;i<m.kinds.length;i++){
      const p=m.positions.slice(3*i,3*i+3)
      const [x,z]=engLocal(p[0],p[2])
      const h=p[1]-l.b.base
      if(x>34&&h>36.45&&h<36.86)points.push({p,x,z,h})
    }
    assert.ok(points.length>0)
    for(const [corner,target] of [['capWest',22.45],['capEast',-1.42]]){
      const side=points.filter(p=>Math.abs(p.z-target)<.22).sort((a,b)=>b.x+b.h-a.x-a.h)
      assert.ok(side.length,corner)
      const [u,v]=project(pose,side[0].p),[a,b]=r.obs[id][corner]
      assert.ok(Math.hypot(u-a,v-b)<6.95,corner+' missed by '+Math.hypot(u-a,v-b))
    }
  }
})
