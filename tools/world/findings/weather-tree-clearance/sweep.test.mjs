import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,PerspectiveCamera} from 'three'
import {spread} from '../../../../src/canopy.ts'
import {at,sites,breeze,shader,woods,shapes,replay,district,margin} from './sweep.mjs'

test('The assembled leaf motion and its inputs match the independent swept bound',t=>{
  const risks=[]
  for(const tier of woods.layers)for(const stand of tier)assert.deepEqual(shader(stand),{matches:true,bound:true})
  for(const [speed,mps] of [[0,0],[60,60/3.6],[90,25],[145,25]]){
    for(const direction of [0,90,210,315]){
      const v=breeze(speed,direction)
      assert.ok(Math.abs(v[0]+mps*Math.sin(direction*Math.PI/180))<1e-10)
      assert.ok(Math.abs(v[1]-mps*Math.cos(direction*Math.PI/180))<1e-10)
      for(const [lod,tier] of shapes.entries())for(const [index,points] of tier.entries()){
        for(const p of points){
          const pos=replay(p,sites[0],16479/60,v)
          assert.ok(Math.hypot(...pos)<=p.radius+1e-10)
          if(!speed&&!direction&&p.radius>spread(index>>1))risks.push([index>>1,index%2,lod,p.i])
        }
      }
    }
  }
  t.diagnostic('Vertices outside the guaranteed envelope [species,variant,detail,index] '+JSON.stringify(risks))
  // Investigation baseline. Any new breach, or a fix, requires remeasurement.
  assert.deepEqual(risks,[[0,1,2,10],[0,1,2,251],[1,0,2,155]])
})

test('Ten minutes at 60 Hz reproduce three actual excursions and distinguish calm from capped wind',t=>{
  for(const [index,i,anchor,direction,expected] of [
    [1,251,sites[0],210,[7.636856,8.055986,8.266083]],
    [1,10,sites[0],315,[7.995776,8.191146,8.289728]],
    [2,155,[1140.42,2.36],21,[7.648056,7.993680,8.166950]]
  ]){
    const tree=at(anchor)
    assert.equal(tree.type*2+tree.variant,index)
    const p=shapes[2][index].find(p=>p.h>0&&p.i===i)
    for(const [j,speed] of [0,60,90].entries()){
      const v=breeze(speed,direction)
      let max=0,frame=0
      for(let f=0;f<36000;f++){
        const r=Math.hypot(...replay(p,anchor,f/60,v))
        if(r>max){max=r;frame=f}
      }
      t.diagnostic(JSON.stringify({anchor,i,speed,direction,frame,max,limit:spread(tree.type)}))
      assert.ok(Math.abs(max-expected[j])<1e-6)
      if(i===251&&speed===90)assert.equal(frame,16479)
      if(speed===90)assert.ok(max>spread(tree.type))
      if(!speed)assert.ok(max<spread(tree.type))
    }
  }
})

test('Projected axes match the instanced transforms at all three sites and detail levels',()=>{
  const camera=new PerspectiveCamera(),matrix=new Matrix4()
  for(const site of sites){
    const {x,z,type,variant,sx,sz,turn,near}=at(site)
    for(const [lod,d] of [10,40,105].entries()){
      camera.position.set(x,0,z+d)
      camera.lookAt(x,0,z)
      woods.update(x,z+d,camera)
      const {crown}=!lod&&near?near:woods.layers[lod][2*type+variant]
      let found=false
      for(let j=0;j<crown.count;j++){
        crown.getMatrixAt(j,matrix)
        const e=matrix.elements
        if(e[12]!==Math.fround(x)||e[14]!==Math.fround(z))continue
        const c=Math.cos(turn),s=Math.sin(turn)
        assert.deepEqual([e[0],e[2],e[8],e[10]],[sx*c,-sx*s,sz*s,sz*c].map(Math.fround))
        found=true
      }
      assert.ok(found)
    }
  }
})

test('All transformed crowns clear exterior and courtyard segments over every wind direction and phase',t=>{
  const result=district()
  assert.ok(result.outer>0&&result.courtyard>0)
  const ids=[1174907756,1183834474,219957247]
  const targets=ids.map((id,i)=>result.sitesFound.find(r=>r.id===id&&r.x===sites[i][0]&&r.z===sites[i][1]))
  for(const r of targets)assert.ok(r.gaps.every(d=>d>0))
  t.diagnostic(JSON.stringify({...result,sitesFound:targets}))
  assert.ok(result.worst.gap>0)
})

test('Injected walls distinguish a wind-only overlap from a separated control',()=>{
  const tree=at(sites[0]),{x,z,sx,sz,turn}=tree
  const p=shapes[2][1].find(p=>p.i===251&&p.h>0)
  const north=speed=>{
    const [u,v]=replay(p,sites[0],16479/60,breeze(speed,210))
    return sx*Math.sin(turn)*u-sz*Math.cos(turn)*v
  }
  const wall=d=>margin(tree,2,[x-10,z-d],[x+10,z-d])
  assert.ok(north(0)<6.8&&north(90)>6.8)
  assert.ok(wall(6.8)<0&&wall(8)>0)
})
