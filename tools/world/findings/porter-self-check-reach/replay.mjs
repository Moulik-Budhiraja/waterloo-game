import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {createCanvas} from '@napi-rs/canvas'
import {where,labels,site,plan} from '../../../../tests/world.mjs'
import {floor,SimulatedRooms} from '../../../../tests/routes.mjs'
import {Walker,Physics} from '../../../../src/physics.ts'
import {Life} from '../../../../src/life.ts'
import {Person,getModels} from '../../../../src/people.ts'
import {Chase} from '../../../../src/camera.ts'
import {installSelfCheck,selfCheck} from '../../../../src/self-check.ts'
import {porterYaw,porterDesk} from '../../../../src/porter-plan.ts'

// Face extraction follows tests/self-check.test.mjs. No stored control coordinates.
const mesh=r=>new T.Mesh(r.m.geometry(),new T.MeshBasicMaterial({side:T.DoubleSide}))
const cast=(o,from,to,far=Infinity)=>{
  const a=new T.Vector3(...from),b=new T.Vector3(...to).sub(a)
  return new T.Raycaster(a,b.clone().normalize(),0,Math.min(far,b.length())).intersectObject(o,true)
}

// Corners of the button's front face. Its panel shares a mesh with the prompt
// above it, so split the mesh into loose pieces and take the button's slab.
function buttonFace(state){
  const found=[]
  state.updateWorldMatrix(true,true)
  state.traverse(m=>{
    if(!m.isMesh||m.material.name!=='Panel')return
    const p=m.geometry.attributes.position,index=m.geometry.index.array,root=new Map()
    const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e8)).join()
    const find=k=>{while(root.has(k)&&root.get(k)!==k)k=root.get(k);return k}
    for(let i=0;i<index.length;i+=3){
      const [a,b,c]=[0,1,2].map(j=>{const k=key(index[i+j]);if(!root.has(k))root.set(k,k);return find(k)})
      root.set(b,a);root.set(find(c),find(a))
    }
    const pieces=new Map()
    for(const k of root.keys()){const g=find(k);pieces.set(g,[...pieces.get(g)??[],new T.Vector3(...k.split(',').map(v=>v/1e8))])}
    for(const q of pieces.values())if(q.length===8&&Math.abs(new T.Box3().setFromPoints(q).getSize(new T.Vector3()).x-.132)<.001)
      found.push(q.map(v=>v.applyMatrix4(m.matrixWorld)))
  })
  assert.equal(found.length,1,state.name+' has one button')
  // The back of the slab is 1.2 mm behind the face, along the tilted glass.
  const q=found[0],n=glassNormal(q)
  return {normal:n,corners:q.sort((a,b)=>b.dot(n)-a.dot(n)).slice(0,4)}
}
function glassNormal(q){
  // The shortest edge of the slab is its thickness.
  let best
  for(const a of q)for(const b of q)if(a!==b){const d=b.clone().sub(a);if(!best||d.length()<best.length())best=d}
  const n=best.normalize();return n.y<0?n.negate():n
}
const middle=q=>q.reduce((s,v)=>s.add(v),new T.Vector3()).divideScalar(q.length)
const V=T.Vector3,mm=x=>+(1000*x).toFixed(3),xyz=p=>p.toArray().map(mm)
const lastTrue=(f,lo=0,hi=.5)=>{
  assert.ok(f(lo)&&!f(hi))
  for(let i=0;i<30;i++){const x=(lo+hi)/2;if(f(x))lo=x;else hi=x}
  return lo
}
test('Porter entry desk: collision, controls and free walking',async t=>{
  t.mock.method(GLTFLoader.prototype,'loadAsync',async function(url){
    const b=readFileSync('public'+url)
    return this.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')
  })
  globalThis.document={createElement:()=>createCanvas(96,96)}
  t.after(()=>delete globalThis.document)
  const phys=new Physics(plan),rooms=new SimulatedRooms(phys,labels),r=floor(where('LIB'),2)
  rooms.live.set(r.l,r);rooms.enter(r)
  const root=new T.Group(),room=new T.Group(),desk=mesh(r)
  const [ox,oz]=r.world(0,0)
  room.position.set(ox,r.y,oz)
  room.rotation.y=porterYaw
  root.add(room)
  await installSelfCheck(root,r.y)
  const unit=room.getObjectByName('Porter self-check')
  assert.ok(unit)
  const part=n=>unit.getObjectByName(n)
  unit.traverse(o=>{if(o.isMesh)o.material.side=T.DoubleSide})
  const model=(await getModels()).student
  const report={}
  for(const [key,a] of [['joint',selfCheck.yaw],['flat',selfCheck.yaw-Math.PI/48]]){
    const out=new V(Math.sin(a),0,Math.cos(a)),right=new V(out.z,0,-out.x)
    const pivot=porterDesk(a,.125) // Flat comparison moves only this in-memory fixture.
    if(key==='flat'){unit.position.set(pivot.x,selfCheck.y,pivot.z);unit.rotation.y=a}
    root.updateMatrixWorld(true)
    const lip=(x,y=1.121)=>{
      const v=unit.position.clone().addScaledVector(right,x);v.y=y
      return cast(desk,v.clone().add(out).toArray(),v.clone().sub(out).toArray())[0].point
    }
    const edge=lip(0),point=(x,y,z)=>edge.clone().addScaledVector(out,z).addScaledVector(right,x).setY(y)
    const local=v=>room.worldToLocal(v.clone())
    const rel=v=>[v.clone().sub(edge).dot(right),v.y,v.clone().sub(edge).dot(out)]
    const world=v=>room.localToWorld(v.clone())
    const blocked=(z,rad)=>{
      const v=world(point(0,0,z))
      return phys.blocked(v.x,v.y+.14,v.z,rad,1.56)
    }
    const stop=[.29,.30].map(rad=>lastTrue(z=>blocked(z,rad)))
    const top=cast(desk,[pivot.x,1.3,pivot.z],[pivot.x,1,pivot.z])[0].point.y
    const info=report[key]={edge:xyz(edge),top:mm(top),stops:stop.map(mm),controls:[],runs:[]}
    assert.ok(Math.abs(top-unit.position.y)<.0001)
    const hardware=['Printer','MoveScanner','Stand','MoveMonitor','BreakGlass'].map(part)
    function obstacles(v,w){
      return [desk,...hardware].filter(o=>{
        const u=o===desk?v:world(v),end=o===desk?w:world(w)
        return cast(o,u.toArray(),end.toArray(),u.distanceTo(end)-.0001).length
      }).map(o=>o.name||'counter')
    }
    let padMargin
    const support={}
    for(const name of ['Pad','Printer','Stand']){
      const obj=part(name),pts=[]
      obj.traverse(o=>{
        if(!o.isMesh)return
        const pos=o.geometry.attributes.position
        for(let i=0;i<pos.count;i++)pts.push(local(o.localToWorld(new V().fromBufferAttribute(pos,i))))
      })
      const low=Math.min(...pts.map(v=>v.y))
      const feet=pts.filter(v=>v.y<low+.00001)
      const gaps=feet.map(v=>v.y-cast(desk,[v.x,1.20,v.z],[v.x,1,v.z])[0].point.y)
      const margin=Math.min(...feet.map(v=>lip(rel(v)[0]).sub(v).dot(out)))
      if(name==='Pad')padMargin=margin
      support[name]={samples:feet.length,gap:mm(Math.max(...gaps.map(Math.abs))),margin:mm(margin)}
      assert.ok(margin>0&&support[name].gap<.1)
    }
    info.support=support
    const targets=[]
    for(const state of ['State0','State1','State2']){
      const corners=buttonFace(part(state)).corners.map(local).sort((a,b)=>a.y-b.y)
      for(const [kind,v] of [['centre',middle(corners)],['lower',middle(corners.slice(0,2))]]){
        targets.push(v)
        const dist=z=>v.distanceTo(point(0,1.04,z))
        const limit=lastTrue(z=>dist(z)<=.65)
        const controls=[.2147,.2149].map(z=>dist(z)<=.65)
        assert.deepEqual(obstacles(point(0,1.04,stop[1]),v),[])
        if(kind==='lower'){
          assert.ok(corners.slice(0,2).every(q=>q.distanceTo(point(0,1.04,stop[1]))<.65))
        }
        if(key==='joint'&&kind==='centre'){
          // A shoulder can project forward. Reject only a purported capsule
          // position, then measure the required offset separately.
          const admissible=(base,lean)=>!blocked(base,.30)&&dist(base-lean)<=.65
          assert.ok(dist(.206)<.65)
          assert.equal(admissible(.206,0),false,'buried capsule passed')
          assert.equal(admissible(stop[1]+.00001,.022),false)
          assert.equal(admissible(stop[1]+.00001,.023),true)
          assert.ok(Math.abs(limit-.214803)<.00001)
          assert.deepEqual(controls,[true,false])
          assert.ok(!blocked(stop[1]+.0001,.3)&&blocked(.206,.3))
          assert.ok(dist(stop[1]-padMargin)>.65)
        }
        info.controls.push({state,kind,xyz:rel(v).map(mm),limit:mm(limit),controls,
          distances:[.206,...stop,stop[1]-padMargin].map(z=>mm(dist(z))),
          lowerEnds:corners.slice(0,2).map(q=>mm(q.distanceTo(point(0,1.04,stop[1])))),
          blockedBy:obstacles(point(0,1.04,stop[1]),v)})
      }
    }
    const pad=local(new T.Box3().setFromObject(part('Pad'),true).getCenter(new V()))
    info.padRay=obstacles(point(0,1.04,stop[1]),pad)
    const scanner=part('MoveScanner'),axis=unit.worldToLocal(new T.Box3().setFromObject(scanner,true).getCenter(new V()))
    const window=cast(scanner,unit.localToWorld(new V(0,.1,axis.z)).toArray(),unit.localToWorld(new V(0,.55,axis.z)).toArray())[0].point
    info.scanRay=obstacles(local(window).add(new V(0,-.001,0)),pad)
    assert.deepEqual(info.scanRay,[])
    assert.ok(info.padRay.includes('counter'))
    const receipt=local(new T.Box3().setFromObject(part('FuelReceipt'),true).getCenter(new V()))
    info.receiptRay=obstacles(point(0,1.04,stop[1]),receipt)
    assert.ok(info.receiptRay.includes('Printer'))
    // Bounds in unit axes. Distance to an enclosing box is a lower bound
    // for clearance to the object. Deduct half a step between samples.
    const boxes=['Printer','MoveScanner'].map(name=>{
      const box=new T.Box3()
      part(name).traverse(o=>{
        if(!o.isMesh)return
        const pos=o.geometry.attributes.position
        for(let i=0;i<pos.count;i++)
          box.expandByPoint(unit.worldToLocal(o.localToWorld(new V().fromBufferAttribute(pos,i))))
      })
      return box
    })
    const gap=(v,w)=>boxes.map(box=>{
      const p=unit.worldToLocal(world(v)),q=unit.worldToLocal(world(w))
      const n=Math.ceil(p.distanceTo(q)/.002)
      let min=Infinity
      for(let i=0;i<=n;i++)min=Math.min(min,box.distanceToPoint(p.clone().lerp(q,i/n)))
      return mm(min-.001)
    })
    info.seatedGap=targets.map(q=>gap(point(0,1.04,stop[1]),q))
    for(const side of [0,-1,1]){
      const p=new Walker(),life=new Life(),actor=new Person(model),cam=new Chase(),crowd={selected:[]}
      const yaw=a+porterYaw+side*.47
      const start=world(point(side*1.2*Math.tan(.47),0,stop[1]+1.2))
      assert.ok(!phys.blocked(start.x,start.y+.14,start.z,.3,1.56))
      p.teleport(start.x,start.y,start.z,yaw)
      cam.camera.aspect=Number(process.env.ASPECT||1)
      cam.camera.updateProjectionMatrix()
      cam.place(yaw,.145)
      cam.tick(0,p,phys,true)
      const hands={L:[],R:[]}
      actor.model.traverse(o=>{
        if(!o.isSkinnedMesh)return
        const {skinIndex}=o.geometry.attributes
        for(let j=0;j<skinIndex.count;j++){
          const name=o.skeleton.bones[skinIndex.getX(j)].name
          if(/^Hand[LR]$/.test(name))hands[name.at(-1)].push([o,j])
        }
      })
      const run={side,aspect:cam.camera.aspect,start:xyz(local(start)),yaw,frames:[],route:[]}
      info.runs.push(run)
      const pos=()=>local(new V(p.x,p.y,p.z))
      const frame=(heading,forward)=>{
        cam.yaw=heading
        for(let j=0;j<2;j++)life.step(1/120,p,{forward,right:0,jump:false,run:false},cam,phys)
        rooms.scan(p)
        assert.equal(rooms.active,r,'left level 2')
        cam.tick(1/60,p,phys)
      }
      const bone=n=>local(actor.bones[n].getWorldPosition(new V()))
      const measure=v=>({xyz:rel(v).map(mm),to:targets.map(q=>mm(v.distanceTo(q)))})
      const action=()=>life.offer(p,cam,rooms,site,crowd)?.label??null
      for(let i=1;i<=110;i++){
        frame(yaw,i<=48?1:0)
        life.pose(p,actor,phys,cam)
        actor.group.updateMatrixWorld(true)
        const f={i,base:rel(pos()).map(mm),arms:[]}
        for(const s of ['L','R']){
          const shoulder=bone('Arm'+s),hand=bone('Hand'+s)
          const skin=hands[s].map(([o,j])=>local(o.localToWorld(o.getVertexPosition(j,new V()))))
          assert.ok(skin.length)
          const nearest=skin.reduce((a,b)=>a.distanceTo(targets[0])<b.distanceTo(targets[0])?a:b)
          // A fingertip can pass below the slab. Check the recessed
          // front at that vertex's own height and lateral coordinate.
          const front=skin.reduce((a,b)=>a.dot(out)<b.dot(out)?a:b)
          const [x,y,z]=rel(front)
          const frontGap=z<0?mm(front.clone().sub(lip(x,y)).dot(out)):null
          f.arms.push({frontGap,front:rel(front).map(mm),shoulder:measure(shoulder),wrist:measure(hand),nearest:measure(nearest),
            skinMin:targets.map(q=>mm(Math.min(...skin.map(v=>v.distanceTo(q))))),
            handFront:mm(Math.min(...skin.map(v=>rel(v)[2])))})
        }
        // Hypothetical only. Hold the actual lateral position fixed and
        // solve for a translation normal to the desk at 1040 mm height.
        const [lateral,,setback]=rel(pos())
        f.lean=targets.map(q=>{
          const [x,y,z]=rel(q),d=.65**2-(x-lateral)**2-(y-1.04)**2
          return d<0?null:mm(Math.max(0,setback-z-Math.sqrt(d)))
        })
        run.frames.push(f)
        if(i===48||i===110){
          cam.camera.updateMatrixWorld(true)
          const aim=world(targets[0]).project(cam.camera)
          const tap={x:aim.x,y:aim.y,pad:0}
          f.ndc=aim.toArray()
          f.tap=life.offer(p,cam,rooms,site,crowd,tap)?.label??null
          f.offer=action()
          assert.equal(f.offer,null)
          assert.equal(f.tap,null)
          life.act(p,cam,rooms,site,crowd,{},tap)
          f.sight=targets.map(q=>obstacles(bone('Head'),q))
          f.camera=targets.map(q=>obstacles(local(cam.camera.position),q))
          actor.model.traverse(o=>{if(o.isSkinnedMesh)o.computeBoundingSphere()})
          f.avatarBlocks=targets.map(q=>actor.model.visible&&cast(actor.model,cam.camera.position.toArray(),world(q).toArray()).some(h=>h.object.visible))
          f.clearance=['L','R'].map(s=>targets.map(q=>gap(bone('Arm'+s),q)))
          assert.ok(f.clearance.flat(2).every(d=>d>0))
          f.paths=['L','R'].map(s=>targets.map(q=>obstacles(bone('Arm'+s),q)))
          assert.ok(!rooms.liftAt(p))
          life.act(p,cam,rooms,site,crowd,{})
          assert.ok(!life.seat&&!life.motion)
          assert.deepEqual([0,1,2].map(j=>part('State'+j).visible),[true,false,false])
        }
      }
      const end=run.frames.at(-1)
      const nearest=Math.min(...run.frames.flatMap(f=>f.arms.map(h=>h.skinMin[0])))
      const contacts=run.frames.filter(f=>f.arms.some(h=>h.frontGap<0))
      console.log(key,side,'closest hand mm',nearest,'avatar blocks centre',end.avatarBlocks[0],
        'frames inside desk',contacts.map(f=>f.i))
      assert.ok(end.ndc.every(n=>Math.abs(n)<1))
      assert.ok(end.sight.concat(end.paths.flat(),end.camera).every(hits=>!hits.length))
      assert.ok(nearest>100)
      assert.ok(end.avatarBlocks.every(b=>b===(side===0)))
      assert.ok(end.arms.every(h=>h.wrist.xyz[1]<info.top))
      if(side===0)assert.ok(Math.abs(end.base[2]-info.stops[1])<1)
      assert.ok(end.arms.every(h=>h.shoulder.xyz[1]>1400&&h.shoulder.to.every(d=>d<650)))
      assert.ok(run.frames.some(f=>f.base[2]<250))
      assert.ok(end.lean[0]>0&&end.lean[1]===0)
      assert.ok(!blocked(stop[1]+.0001,.3))
      assert.ok(!phys.blocked(p.x,p.y+.14,p.z,.29,1.56))
      const travel=(x,z)=>{
        const [u,v]=r.world(x,z)
        let n=0
        while(Math.hypot(p.x-u,p.z-v)>.04&&n++<400)
          frame(Math.atan2(p.x-u,p.z-v),1)
        assert.ok(n<400,'stuck at '+xyz(pos())+' toward '+[x,z])
        run.route.push({goal:[x,z],frames:n,end:xyz(pos()),lift:!!rooms.liftAt(p)})
      }
      travel(-3.55,5.5)
      travel(-3.55,1.2)
      travel(...r.toRoom([r.lift.x,r.lift.z]))
      assert.ok(rooms.liftAt(p))
      travel(-3.55,1.2)
      travel(-3.55,5.5)
      travel(...r.toRoom([start.x,start.z]))
      assert.ok(!rooms.liftAt(p))
    }
  }
  if(process.env.TRACE)writeFileSync(process.env.TRACE,JSON.stringify(report))
})
