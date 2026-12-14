import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {officeLocal} from '../src/west-office-plan.ts'
import {local} from '../src/geo.ts'
import {Batch} from '../src/mesh.ts'
import {craftsId,craftPoint} from '../src/west-crafts-plan.ts'
import {craftsExterior} from '../src/west-crafts.ts'
import {officeAerial} from '../tools/west-office-survey.mjs'
import {project} from '../tools/survey/pose.mjs'
import {geometry} from '../tools/survey/sight.mjs'
import {labels,where,interior,phys,site} from './world.mjs'
import {actions,approaches} from './activity.mjs'

test('the shop doors, wall ends and sign align with the office photograph without contributing to its solve',()=>{
  const {camera}=officeAerial()
  const l=where(craftsId)
  assert.equal(l.doors.length,1)
  const door=l.doors[0]
  assert.equal(door.edge,6)
  const samples=[
    [door.x,l.b.base,door.z,1794,1301],[door.x,l.b.base+door.height,door.z,1797,1253]
  ]
  for(const [u,v,h,i,j] of [[30.91,-21.06,6.781,1516,1070],[67.297,-21.06,6.781,2264,1317],
    [30.91,-21.03,-.618,1516,1197],[67.297,-21.03,-.618,2226,1469],
    [40.002,-19.48,8.316,1654,1103],[55.39,-19.235,8.516,1964,1200]]){
    const [x,z]=craftPoint(u,v)
    samples.push([x,h,z,i,j])
  }
  let error=0
  for(const [x,y,z,i,j] of samples){
    const [u,v]=project(camera,[x,y,z])
    const d=Math.hypot(i-u,j-v)
    assert.ok(d<11.9,[x,y,z,d].join(' '))
    error+=d*d
  }
  assert.ok(Math.sqrt(error/samples.length)<7)
})

test('the raised sign and octagonal roof above Michaels match separate laser samples near and far',()=>{
  const l=where(craftsId)
  const references=[[35.42,-21.4,6.74],[50.87,-19.81,8.49],[61.73,-21.3,6.77],[46.99,-57.09,6.68],
    [40.27,-56.74,4.47],[48.12,-63.25,5.52],[41.84,-34.87,4.49],[63.64,-37.14,4.51],
    [51.23,-60.73,6.68],[53.11,-73.36,4.49],[44.39,-30.87,4.5],[50.93,-39.72,4.49]]
  for(const near of [true,false]){
    const m=new Batch(),g=new Batch()
    craftsExterior(m,g,l,labels,near)
    const hit=geometry([{m,y:0}])
    for(const [u,v,y] of references){
      const [x,z]=craftPoint(u,v)
      const actual=hit(new Vector3(x,16,z),new Vector3(x,-3,z),0)?.p.y
      assert.ok(Math.abs(actual-y)<.245,[u,v,y,actual].join(' '))
    }
  }
})

test('accessible stalls, the portico, and the walk from the office all connect to the entrance',()=>{
  const l=where(craftsId)
  assert.equal(l.b.levels,1)
  const traced=site.plan.data.parking.filter(a=>a.lot===155037331)
  assert.equal(traced.reduce((n,a)=>n+(a.access?.length??0),0),7)
  const run=(a,b)=>{
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.127)
    for(let i=0;i<=n;i++){
      const u=a[0]+(b[0]-a[0])*i/n,v=a[1]+(b[1]-a[1])*i/n,[x,z]=craftPoint(u,v)
      const y=phys.height(x,z)
      assert.ok(!phys.blocked(x,y+.095,z,.312,1.724),[u,v].join(', '))
    }
  }
  for(const q of traced)for(const n of q.access??[]){
    const [x,z]=officeLocal(...local(...q.p,q.a,(n+.5)*q.w,0))
    run([x,z],x<30?[x,7.031]:[32.663,z])
  }
  run([12,7.031],[32.663,7.031])
  run([32.663,7.031],[32.663,-18.186])
  run([32.663,-18.186],[66.542,-18.186])
  run([47.253,-18.186],[47.253,-23.354])
})

test('all 60 combinations of original art, mount and frame are selectable from the sales floor',()=>{
  const r=interior(where(craftsId)),a=actions(r)
  assert.equal(a.filter(q=>q.seat!==undefined).length,12)
  const choices=a.filter(q=>q.inspect)
  assert.equal(choices.length,3)
  for(const route of approaches(r,choices)){
    assert.ok(route.positions.length>8,route.point.label)
    assert.ok(route.point.repeat)
  }
  const display=()=>r.group.children.filter(q=>q.name.startsWith('Mount · ')&&q.visible).map(q=>q.name.slice(8))
  const [picture,mat,frame]=['print','mat','frame'].map(s=>choices.find(q=>q.label.endsWith(' '+s)))
  const combos=new Set(),notes=[]
  const play=q=>q.run(n=>notes.push(n))
  for(let i=0;i<3;i++){
    for(let j=0;j<4;j++){
      for(let k=0;k<5;k++){
        const view=display()
        assert.equal(view.length,3)
        combos.add(view.join(' '))
        play(frame)
      }
      play(mat)
    }
    play(picture)
  }
  assert.equal(combos.size,60)
  assert.deepEqual(display(),['Silver Lake','mat 0','walnut'])
  assert.equal(notes.length,75)
  assert.ok(notes.every(Number.isFinite))
})
