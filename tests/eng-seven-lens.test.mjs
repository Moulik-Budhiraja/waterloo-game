import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {archive} from '../tools/survey/registration-3d.mjs'
import {pearl} from '../tools/survey/photos/pearl.mjs'
import {align} from '../tools/survey/bundle.mjs'
import {project} from '../tools/survey/pose.mjs'
import {Batch} from '../src/mesh.ts'
import {engineeringSkin} from '../src/eng-shell.ts'
import {artsWarehouse} from '../src/eng-fine-arts.ts'
import {eastOfficeRoof} from '../src/eng-enterprise-shell.ts'
import {footprint} from '../src/layout.ts'
import {engLocal} from '../src/eng-plan.ts'
import {deckY} from '../src/links.ts'
import {sampleLine} from '../src/geo.ts'
import {where,phys,plan} from './world.mjs'

const [record]=pearl
const model=JSON.parse(readFileSync(archive))[record.tag]
const {poses}=align(model,record)
const l=where('PSE')
const local=([x,y,z])=>{
  const [u,v]=engLocal(x,z)
  return [u,y-l.b.base,v]
}

test('The E7 stair strip and the E6 bridge recess agree with withheld video marks at both distances',()=>{
  const corners={u:159,v:159,E:32,F:32}
  for(const close of [false,true]){
    const batch=new Batch()
    engineeringSkin(batch,new Batch(),l,close)
    // The checked vertices have to be on the right facade at the
    // appropriate depth. Other bright pixels never count as a match.
    const candidates={32:[],159:[]}
    for(const [i,m] of batch.kinds.entries()){
      if(!candidates[m])continue
      const p=local(batch.positions.slice(3*i,3*i+3))
      if(Math.abs(p[2]+7.465)<.033)candidates[m].push(p)
    }
    let n=0,sum=0
    for(const [ms,x,y,z,u,v,name]of record.held){
      if(!(name in corners))continue
      const points=candidates[corners[name]].filter(([a,b])=>Math.hypot(a-x,b-y)<.045)
      const d=Math.min(...points.map(p=>{
        const [a,b]=project(poses[ms],p)
        return Math.hypot(a-u,b-v)
      }))
      assert.ok(d<6,name+' at '+ms+' misses the observed edge by '+d+' pixels')
      sum+=d*d
      n++
    }
    assert.equal(n,28)
    assert.ok(Math.sqrt(sum/n)<3)
  }
})
test('Both columns under the E6 bridge align with the flight and block their own footprints',()=>{
  const bridge=plan.paths.find(p=>p.line.name==='E6 Bridge')
  const marks=[[8.372,89,22],[16.849,190,141]]
  for(const [d,a,b]of marks){
    const [x,z]=sampleLine(bridge.points,d),y=plan.floor(x,z)+.127
    const xyz=local([x,deckY(bridge,d)-.574,z])
    assert.ok(phys.blocked(x,y,z,.224,1.585))
    for(const delta of [-1.4,1.4]){
      const [u,v]=sampleLine(bridge.points,d+delta)
      assert.ok(!phys.blocked(u,y,v,.224,1.585))
    }
    for(const [ms,u]of [[751,a],[3754,b]]){
      const [t]=project(poses[ms],xyz)
      assert.ok(Math.abs(t-u)<3.1,'Projected pier '+d+' at '+ms+' near '+t+', expected '+u)
    }
  }
})

test('Fine Arts follows the two raised studio roofs and the end vent in the 2018 flight',()=>{
  const ech=where('ECH')
  for(const near of [true,false]){
    const m=new Batch()
    artsWarehouse(m,ech,near)
    // Independent laser elevations along each horizontal section.
    const points=[]
    for(let i=0;i<m.positions.length;i+=3){
      const [x,y,z]=m.positions.slice(i,i+3)
      points.push([...engLocal(x,z),y-ech.b.base])
    }
    for(const [u,v,h]of [[-81.51,-146.96,6.2],[-21.05,-30.71,7.4],[-42.29,-28.81,9.11]]){
      assert.ok(points.some(([x,z,y])=>Math.hypot(x-u,z-v)<.32&&Math.abs(y-h)<.14))
    }
  }
})

test('Mechanical banks stay inside each of the four East Campus office rooflines',()=>{
  for(const ref of ['EC1','EC2','EC3','EC4']){
    const l=plan.layouts.find(a=>a.b.ref===ref),m=new Batch()
    assert.ok(eastOfficeRoof(m,l,true))
    let vents=0
    for(let i=0;i<m.positions.length;i+=3){
      const [x,y,z]=m.positions.slice(i,i+3)
      if(y<l.b.base+l.b.h+1.35)continue
      assert.ok(footprint(l.b,x,z),ref+' at '+x+','+z)
      vents++
    }
    assert.ok(vents>50)
  }
})
