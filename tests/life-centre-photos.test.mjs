import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {archive} from '../tools/survey/registration-3d.mjs'
import {lifeCentre} from '../tools/survey/photos/life-centre.mjs'
import {align} from '../tools/survey/bundle.mjs'
import {project} from '../tools/survey/pose.mjs'
import {Batch} from '../src/mesh.ts'
import {drawWorld} from '../tools/survey/roof-model.mjs'
import {height} from '../tools/survey/roof-observations.mjs'
import {lifeSkin} from '../src/life-centre-skin.ts'
import {inEast,unionLocal,unionWorld} from '../src/union-plan.ts'
import {skyway} from '../src/skyway.ts'
import {where,interior,plan,phys} from './world.mjs'

const rigs=JSON.parse(readFileSync(archive,'utf8'))
const l=where('SLC')
function check(tag,mesh,limit,local){
  const record=lifeCentre.find(r=>r.tag===tag)
  const pose=align(rigs[tag],record).poses[record.test]
  const points=[],a=mesh.positions
  for(let i=0;i<a.length;i+=3){
    const x=a[i],y=a[i+1],z=a[i+2]
    if(local){
      if(local(x,y,z))points.push([x,y,z])
    }else{
      const [u,v]=inEast(...unionLocal(x,z))
      points.push([u,y-l.b.base,v])
    }
  }
  assert.ok(record.held.length>=10)
  let err=0
  for(const [id,x,y,z,u,v,name] of record.held){
    assert.equal(id,record.test)
    let nearest,d=Infinity
    for(const point of points){
      const ds=(x-point[0])**2+(y-point[1])**2+(z-point[2])**2
      if(ds<d){d=ds;nearest=point}
    }
    const label=tag+' '+name
    assert.ok(Math.sqrt(d)<.096,label+' '+Math.sqrt(d)+' m')
    const [a,b]=project(pose,nearest)
    const delta=Math.hypot(u-a,v-b)
    assert.ok(delta<16.55,label+' '+delta+' px')
    err+=delta**2
  }
  const rms=Math.sqrt(err/record.held.length)
  assert.ok(rms<limit,tag+' '+rms+' px')
}

for(const near of [true,false]){
  const variant=near?'detailed':'distant'
  test('SLC marketplace and colonnade · '+variant+' mesh projects into the withheld photograph',()=>{
    const m=new Batch()
    lifeSkin(m,new Batch(),l,l.b.p.map(p=>unionLocal(...p)),near)
    check('pacBridge',m,4.74)
  })
  test('SLC to MC walkway · '+variant+' mesh projects into the withheld photograph',()=>{
    const m=new Batch()
    skyway(phys,plan.paths.find(p=>p.line.name==='SLC to MC'),m,near?new Batch():undefined)
    check('slcFront',m,8.2)
  })
}
test('SLC west stair tread noses and railings project into the withheld photograph',()=>{
  check('slcLounge',interior(l,1).m,6.5,(x,y,z)=>x< -76&&z>12.5&&z<17.65&&y<2.2)
})

test('PAC lobby stairs, glazed gallery and wayfinding sign coincide in the reserved frame',()=>{
  const record=lifeCentre.find(r=>r.tag==='slcPAC')
  const pose=align(rigs.slcPAC,record).poses[record.test]
  const shell=new Batch(),marks=[]
  lifeSkin(shell,new Batch(),l,l.b.p.map(p=>unionLocal(...p)),true)
  for(const [mesh,base] of [[shell,0],...[1,2].map(n=>{const r=interior(l,n);return [r.m,r.y]})]){
    const p=mesh.positions
    for(let i=0;i<p.length;i+=3){
      const [x,z]=mesh===shell?unionLocal(p[i],p[i+2]):[p[i],p[i+2]]
      const [u,v]=inEast(x,z),y=p[i+1]+base-record.origin[1]
      if(v< -5&&v> -23&&u<.5&&u> -16&&y<4.5)marks.push([u,y,v])
    }
  }
  let err=0
  for(const [id,x,y,z,u,v,name] of record.held){
    assert.equal(id,record.test)
    const d=([a,b,c])=>(x-a)**2+(y-b)**2+(z-c)**2
    let nearest
    if(name==='rA'||name==='rB'){
      // A round column's centre is recovered from its base circumference.
      const ring=marks.filter(p=>Math.abs(p[1]-y)<.036&&Math.abs(Math.sqrt(d(p))-.363)<.002)
      assert.ok(ring.length>=18)
      nearest=[0,1,2].map(k=>{
        const t=ring.map(p=>p[k])
        return .5*(Math.max(...t)+Math.min(...t))
      })
    }else nearest=marks.reduce((a,b)=>d(a)<d(b)?a:b)
    assert.ok(Math.sqrt(d(nearest))<.033,name+' '+nearest)
    const [a,b]=project(pose,nearest)
    const loss=(a-u)**2+(b-v)**2
    assert.ok(loss<9.1**2,name+' '+Math.sqrt(loss)+' px')
    err+=loss
  }
  assert.ok(Math.sqrt(err/record.held.length)<4.03)
})

test('Brubakers orange casing, glass vestibule and colonnade match the withheld aisle view',()=>{
  const shell=new Batch()
  lifeSkin(shell,new Batch(),l,l.b.p.map(p=>unionLocal(...p)),true)
  const xyz=[]
  for(const mesh of [shell,interior(l,1).m]){
    const p=mesh.positions
    for(let i=0;i<p.length;i+=3){
      const [x,z]=mesh===shell?unionLocal(p[i],p[i+2]):[p[i],p[i+2]]
      const [u,v]=inEast(x,z)
      if(u>-7.5&&u<.1&&v>23&&v<33)xyz.push(u,p[i+1]-(mesh===shell?l.b.base:0),v)
    }
  }
  check('slcMarket',{positions:xyz},4.31,()=>true)
})

test('Great Hall columns and clerestory project to the reserved walk through the room',()=>{
  check('greatHall',interior(l,1).m,4.7,(x,y,z)=>x< -48&&x> -69&&z> -9&&z<14&&y<4.3)
})

test('both SLC meshes keep the Great Hall, loft, connecting roofs and offices at their surveyed heights',()=>{
  // Median of the held-back upper echoes around each location on the
  // original west wing. Avoid the east side rebuilt since the flight.
  const checks=[[-79,2,8.93],[-78,-10,6.88],[-74,5,6.87],[-79,25,6.89],[-82,22,6.91],[-58,-15,9.94],
    [-66,3,11.29],[-65,8,11.32],[-55,9,11.48],[-53,6,11.45],[-58,2,12.03],[-48,-3,6.87],
    [-54,22,8.74],[-47,23,8.74],[-62,23,8.76],[-72,21,8.72],[-47,-28,8.94],[-46,-23,8.95],
    [-51,27,8.75],[-67,20,10.49],[-51,-15,10.48],
    // The original central loft is almost three metres below the new
    // mechanical deck. The two raised ends return above the west offices.
    [-38,16,15.2],[-35,12,15.23],[-41,-5,15.28],[-37,-8,15.26],[-43,1,14.96],
    [-34,-2,14.96],[-29,-5,14.87],[-27,-12,14.93],[-30,-17,14.65],[-19,-16,14.96],
    [-15,-6,14.92],[-9,-11,14.97],[-4,-6,14.9],[-28,5,15],[-30,29,10.93],[-32,22,10.92],
    [-30,34,10.95],[-44,-24,8.95]]
  const subset=Object.create(plan)
  subset.layouts=[l]
  for(const near of [true,false]){
    const {grid}=drawWorld(subset,near)
    let sum=0
    for(const [u,v,y] of checks){
      const [x,z]=unionWorld(u,v).map(q=>Math.floor(q*2))
      const mesh=grid.get(32*(x>>9)+(z>>9))
      const delta=height(mesh[(z&511)*512+(x&511)])-y
      assert.ok(Math.abs(delta)<.37,'roof height '+[u,v,delta])
      sum+=delta*delta
    }
    assert.ok(Math.sqrt(sum/checks.length)<.165)
  }
})
