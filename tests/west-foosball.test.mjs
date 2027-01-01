import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Group,Matrix4,Vector3} from 'three'
import {Person} from '../src/people.ts'
import {Gestures} from '../src/gestures.ts'
import {foosball,TableSoccer} from '../src/west-foosball.ts'
import {poolTable} from '../src/west-pool.ts'
import {Activity} from '../src/actions.ts'
import {Batch} from '../src/mesh.ts'
import {local} from '../src/geo.ts'

test('foosball launches on contact and produces consistent rebounds and goals at different frame rates',()=>{
  const shoot=(angle,fps)=>{
    const cues=[]
    const b=new TableSoccer(angle,(f,...args)=>cues.push(f))
    for(let i=0;i<3*fps;i++){
      b.advance(1/fps)
      if(i+1<fps*.25){
        assert.equal(cues.length,0)
        assert.equal(b.vx,0)
      }
      assert.ok(Math.abs(b.z)<=.322)
      assert.ok(Math.abs(b.x)<=.641)
    }
    assert.equal(cues[0],286)
    return [b.scored,b.hits,b.x,b.z,cues]
  }
  for(const angle of [-.896,-.676,-.3,0,.236,.328,.431,.88]){
    const trial=shoot(angle,30)
    assert.deepEqual(trial,shoot(angle,144))
    assert.deepEqual(trial,shoot(angle,17))
  }
  const goal=shoot(0,60),miss=shoot(.431,60)
  assert.equal(goal[0],1)
  assert.equal(goal[4].at(-1),1108)
  assert.equal(miss[0],0)
  assert.ok(miss[1]>0)
})

test('five goals win, and the next goal of either side starts a new game',()=>{
  const r={world:(x,z)=>[x,z],yaw:0,y:0,m:new Batch(),group:new Group(),cleanup:[],activity:new Activity(),block(){}}
  foosball(r,0,0)
  const ends=[...new Set([...r.activity.points.cells.values()].flat())].sort((a,b)=>b.z-a.z)
  const beads=r.group.children[0].children.filter(o=>!o.name)
  assert.equal(beads.length,10)
  const score=()=>[0,1].map(i=>beads.slice(i*5,i*5+5).filter(b=>b.position.z*(i?-1:1)>0).length)
  const goal=end=>{ends[end].run(()=>{});for(let i=0;i<30;i++)r.activity.tick(.1,{});return score()}
  // The winner scores again, then the loser does.
  assert.deepEqual([0,0,0,0,0,0].map(goal),[[1,0],[2,0],[3,0],[4,0],[5,0],[1,0]])
  assert.deepEqual([1,1,1,1,1,0].map(goal),[[1,1],[1,2],[1,3],[1,4],[1,5],[1,0]])
  // Four all is still on.
  assert.deepEqual([0,0,0,1,1,1,1,0,1].map(goal).slice(-3),[[4,4],[5,4],[0,1]])
})

test('the yellow is back on the cloth as soon as the balls stop, in its next place, and a broken rack stays as it lies',()=>{
  const table=exercise=>{
    const r={world:(x,z)=>[x,z],yaw:0,y:0,m:new Batch(),group:new Group(),cleanup:[],activity:new Activity(),block(){}}
    poolTable(r,0,0,0,exercise)
    const [q]=[...r.activity.points.cells.values()].flat(),balls=r.group.children[0].children.filter(o=>o.isInstancedMesh)
    /** Where each ball lies, and whether it can be seen. */
    const lie=()=>balls.flatMap(set=>Array.from({length:set.count},(_,i)=>{
      const m=new Matrix4();set.getMatrixAt(i,m)
      const v=new Vector3().setFromMatrixPosition(m)
      return [v.x,v.z,+(new Vector3().setFromMatrixScale(m).x>.5)].map(n=>+n.toFixed(4))
    }))
    return {q,lie,shoot(seconds){q.run(()=>{},q.yaw+Math.PI);for(let i=0;i<seconds*60;i++)r.activity.tick(1/60,{})}}
  }
  const drill=table(true),[white,yellow]=drill.lie()
  assert.equal(yellow[2],1)
  drill.shoot(3)
  assert.equal(drill.lie()[1][2],0,'the yellow is down')
  for(const side of [-1,1,-1]){
    drill.shoot(6)
    const [w,y]=drill.lie()
    assert.deepEqual(w,white)
    assert.deepEqual(y.slice(1),yellow.slice(1))
    assert.ok(Math.abs(Math.abs(y[0])-Math.abs(yellow[0]))<1e-9)
  }
  const rack=table(false),start=rack.lie()
  rack.shoot(13)
  const broken=rack.lie()
  assert.ok(broken.filter((b,i)=>Math.hypot(b[0]-start[i][0],b[1]-start[i][1])>.05).length>8)
})

test('student grips both rods through the strike, from either side of a rotated table',async()=>{
  const raw=readFileSync(new URL('../public/assets/student.glb',import.meta.url))
  const glb=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'')
  const actor=Object.assign(Object.create(Person.prototype),{
    group:new Group(),bones:{},model:glb.scene,footShade:new Group(),shadow:[new Group(),new Group()]
  })
  actor.group.add(glb.scene)
  glb.scene.traverse(o=>{if(o.isBone)actor.bones[o.name]=o})
  const hands=new Gestures()
  const r={world:(x,z)=>local(-119,236,.87,x,z),yaw:.87,y:4.16,m:new Batch(),group:new Group(),
    cleanup:[],activity:new Activity(),block(){}}
  r.group.position.set(-119,r.y,236)
  r.group.rotation.y=r.yaw
  foosball(r,-49.325,4.116,-.531)
  const bars=[],v=new Vector3(),q=new Vector3()
  r.group.traverse(o=>{if(o.name.startsWith('Foosball '))bars.push(o)})
  assert.equal(bars.length,8)
  const controls=[...new Set([...r.activity.points.cells.values()].flat())]
  assert.equal(controls.length,2)
  for(const move of controls){
    move.run(()=>{})
    let time=0
    const ball=r.group.getObjectByName('Foosball')
    for(const t of [.162,.212,.25,.286,.436,.545]){
      r.activity.tick(t-time,{})
      time=t
      actor.pose({...move,heading:move.yaw+Math.PI,elapsed:t,land:0,moving:0,running:0,phase:0,grounded:true},()=>move.y)
      hands.pose(actor,'foosball',t)
      for(const name of ['HandL','HandR']){
        const hand=actor.bones[name].getWorldPosition(v)
        const distances=bars.filter(bar=>bar.name.endsWith(name==='HandL'?'rod':'striker'))
          .map(bar=>hand.distanceTo(bar.localToWorld(q.set(0,0,.567))))
        assert.ok(Math.min(...distances)<.0031,name+' grip '+Math.min(...distances))
      }
      for(const name of ['FootL','FootR'])
        assert.ok(Math.abs(actor.bones[name].getWorldPosition(v).y-move.y-.104)<.0032,name)
      assert.equal(ball.visible,t<.42)
    }
  }
  for(const cleanup of r.cleanup)cleanup()
})
