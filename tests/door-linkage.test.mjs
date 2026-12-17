import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {Box3,Matrix4,Vector3} from 'three'
import * as door from '../src/eng-earth-door.ts'
import {where,interior} from './world.mjs'
import {actions} from './activity.mjs'

// Follows the drawn arms themselves, frame by frame. Nothing here repeats
// the solution in the source, so a second valid pose cannot slip through.
const {control,domtarDoors,landing,timing}=door
const l=where('EIT'),link=.3,far={x:1e5,y:0,z:1e5,heading:0}
const V=(x,y,z)=>new Vector3(x,y,z)
const visitor=(r,u,v)=>{const [x,z]=r.world(u,v);return {x,y:r.y+landing,z,heading:r.yaw}}
const button=r=>actions(r).find(q=>q.label==='Press door control')
const sets=r=>{
  const c=r.group.children
  return c.filter(o=>o.name.startsWith('Domtar inner door')).map(leaf=>{
    const i=c.indexOf(leaf)
    const arms=c.slice(i+1,i+3)
    assert.ok(arms.every(o=>o.name.startsWith('Operator arm')))
    return {leaf,upper:arms[0],lower:arms[1]}
  })
}
const flat=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function read({leaf,upper,lower}){
  for(const o of [leaf,upper,lower])o.updateMatrix()
  const at=(o,x)=>V(x,0,0).applyMatrix4(o.matrix)
  const spindle=at(upper,0),elbow=at(upper,link),joint=at(lower,0),end=at(lower,link)
  const shoe=end.clone().applyMatrix4(leaf.matrix.clone().invert())
  const bend=(elbow.x-spindle.x)*(end.z-elbow.z)-(elbow.z-spindle.z)*(end.x-elbow.x)
  const tip=V(leaf.name.endsWith('left')?domtarDoors.leaf:-domtarDoors.leaf,0,0).applyMatrix4(leaf.matrix)
  return {spindle,elbow,joint,end,shoe,bend,tip,angle:Math.abs(leaf.rotation.y)}
}
// Runs a session and checks the mechanism at each frame. `limit` is the
// furthest the elbow may move in one frame.
function follow(r,frames,step,limit,trace){
  const parts=sets(r),first=parts.map(read);let last=first,most=0
  for(let i=0;i<frames;i++){
    step(i)
    const now=parts.map(read)
    for(const [k,q] of now.entries()){
      const a=first[k],b=last[k],where=`leaf ${k} frame ${i} at ${(q.angle*57.3).toFixed(1)}°`
      assert.ok(Math.abs(q.bend)>.004&&Math.sign(q.bend)===Math.sign(a.bend),'elbow changed sides, '+where)
      assert.ok(flat(q.spindle,a.spindle)<1e-9,'spindle moved, '+where)
      assert.ok(flat(q.shoe,a.shoe)<1e-6,'shoe left the door, '+where)
      assert.ok(flat(q.elbow,q.joint)<1e-6,'links parted, '+where)
      assert.ok(Math.abs(flat(q.spindle,q.elbow)-link)<1e-6&&Math.abs(flat(q.joint,q.end)-link)<1e-6)
      const moved=flat(q.elbow,b.elbow)
      most=Math.max(most,moved)
      assert.ok(moved<limit,`elbow jumped ${(moved*1000).toFixed(1)} mm, `+where)
      trace?.(i,k,q,moved)
    }
    last=now
  }
  return most
}
const cycle=timing.contact+timing.open+timing.hold+timing.close+.5

test('both elbows travel smoothly through a powered open, hold and close',()=>{
  const rows=['frame,seconds,leaf,angle_deg,elbow_x,elbow_z,shoe_x,shoe_z,bend_sign,elbow_step_mm']
  for(const hz of [60,30,120]){
    const r=interior(l,1),p=visitor(r,...r.toRoom([button(r).x,button(r).z]))
    r.activity.tick(1/hz,p)
    button(r).run(()=>{},0)
    let widest=0
    follow(r,Math.ceil(cycle*hz),()=>r.activity.tick(1/hz,p),.01*60/hz,(i,k,q,d)=>{
      widest=Math.max(widest,q.angle)
      if(hz===60)rows.push([i,(i/hz).toFixed(3),k?'right':'left',(q.angle*180/Math.PI).toFixed(2),
        q.elbow.x.toFixed(4),q.elbow.z.toFixed(4),q.end.x.toFixed(4),q.end.z.toFixed(4),Math.sign(q.bend),(d*1000).toFixed(2)].join(','))
    })
    assert.ok(widest>1.45)
    assert.ok(sets(r).every(s=>s.leaf.rotation.y===0||Object.is(s.leaf.rotation.y,-0)),'closed at the end')
  }
  if(process.env.TRACE)writeFileSync(process.env.TRACE,rows.join('\n')+'\n')
})

test('a second press while closing reverses the arms without a jump',()=>{
  for(const hz of [60,30,120])for(const late of [.4,1.5,2.6]){
    const r=interior(l,1),p=visitor(r,...r.toRoom([button(r).x,button(r).z]))
    r.activity.tick(1/hz,p)
    button(r).run(()=>{},0)
    const again=Math.round((timing.contact+timing.open+timing.hold+late)*hz)
    let at=9,after=0
    follow(r,again+Math.ceil(cycle*hz),i=>{
      if(i===again){at=read(sets(r)[0]).angle;button(r).run(()=>{},0)}
      r.activity.tick(1/hz,p)
    },.01*60/hz,(i,k,q)=>{if(i>again)after=Math.max(after,q.angle)})
    assert.ok(at>.02&&at<1.49,'pressed while the doors were moving')
    assert.ok(after>1.45,'opened again')
  }
})

test('a person walking or running up from either side never makes the arms jump',()=>{
  // By hand the doors open in .24 s instead of 3 s, so the same 10 mm
  // allowance grows by that ratio.
  for(const hz of [60,30,120])for(const way of [1,-1])for(const speed of [1.93,5.8]){
    const r=interior(l,1)
    let v=3.4*way
    let widest=0
    follow(r,Math.ceil((6.8/speed+timing.close+1)*hz),()=>{
      v-=way*speed/hz
      const on=Math.abs(v)<=3.4
      r.activity.tick(1/hz,on?visitor(r,domtarDoors.x+.3,domtarDoors.z+v):far)
    },.01*4.2*timing.open*60/hz,(i,k,q)=>{widest=Math.max(widest,q.angle)})
    assert.ok(widest>1.45)
  }
})

// Separating axis test between an oriented box and a triangle.
function hits(box,tri){
  const {min,max}=box,c=V(...['x','y','z'].map(k=>(min[k]+max[k])/2)),h=V(...['x','y','z'].map(k=>(max[k]-min[k])/2))
  const p=tri.map(v=>v.clone().sub(c)),e=[p[1].clone().sub(p[0]),p[2].clone().sub(p[1]),p[0].clone().sub(p[2])]
  const units=[V(1,0,0),V(0,1,0),V(0,0,1)]
  const axes=[...units,e[0].clone().cross(e[1]),...e.flatMap(q=>units.map(u=>u.clone().cross(q)))]
  return !axes.some(a=>{
    if(a.lengthSq()<1e-16)return false
    const d=p.map(v=>v.dot(a)),reach=h.x*Math.abs(a.x)+h.y*Math.abs(a.y)+h.z*Math.abs(a.z)
    return Math.min(...d)>reach||Math.max(...d)<-reach
  })
}
const triangles=o=>{
  const g=o.geometry,n=g.index?.array??[...g.attributes.position.array.keys()],out=[]
  for(let i=0;i<n.length;i+=3)out.push([0,1,2].map(j=>V().fromBufferAttribute(g.attributes.position,n[i+j])))
  return out
}

test('the solid arms clear the frame, housing, beam, wall, glass and moving door',()=>{
  const r=interior(l,1),p=visitor(r,...r.toRoom([button(r).x,button(r).z]))
  r.activity.tick(1/60,p)
  const fixed=door.doorFrame().map(([name,x,y,z,w,h,d])=>({name,box:new Box3(V(x-w/2,y-h/2,z-d/2),V(x+w/2,y+h/2,z+d/2))}))
  const {x,z,w}=domtarDoors,{pier}=door
  fixed.push({name:'transom glass',box:new Box3(V(x-w/2,landing+2.36,z-.004),V(x+w/2,landing+2.74,z+.004))})
  fixed.push({name:'pier',box:new Box3(V(pier.x-pier.w/2,0,pier.back),V(pier.x+pier.w/2,pier.top,pier.front))})
  fixed.push({name:'beam',box:new Box3(V(-22.04,landing+2.785,59.423),V(-19.649,landing+2.985,59.905))})
  fixed.push({name:'block wall',box:new Box3(V(-19.862,.41,59.394),V(-19.642,7.47,65.76))})
  const gap=Object.fromEntries([...fixed.map(f=>f.name),'door','other arm'].map(n=>[n,Infinity]))
  const parts=sets(r)
  for(const s of parts){
    s.faces=[s.leaf,...s.leaf.children].flatMap(o=>{o.updateMatrix();return triangles(o).map(t=>o===s.leaf?t:t.map(v=>v.applyMatrix4(o.matrix)))})
      // Doors only turn, so nothing below the arms can ever reach them.
      .filter(t=>t.some(v=>v.y>1.9))
    // The lower link is meant to sit on the shoe's pin, so the bracket is
    // left out for that arm and checked against the upper one only.
    s.shell=s.faces.filter(t=>!t.every(v=>v.y>1.95&&v.y<2.04&&v.z>.0224&&v.z<.07&&Math.abs(Math.abs(v.x)-.38)<.05))
    for(const k of ['upper','lower']){
      const tris=triangles(s[k])
      s[k+'Points']=[...new Map(tris.flat().map(v=>[v.toArray().join(),v])).values()]
      // Rod and two hubs, each as its own box in the arm's frame.
      s[k+'Boxes']=[-1,0,1].map(q=>{
        const b=new Box3()
        for(const v of tris.flat())if(q===0?Math.abs(v.z)<=.01301:Math.abs(v.x-(q<0?0:link))<=.0171&&Math.hypot(v.x-(q<0?0:link),v.z)<=.0171)b.expandByPoint(v)
        return b
      })
      s[k+'Boxes'][1].min.y+=.0037;s[k+'Boxes'][1].max.y-=.0037
    }
  }
  button(r).run(()=>{},0)
  let frames=0,low=9
  for(let i=0;i<cycle*60;i++){
    r.activity.tick(1/60,p)
    for(const s of parts){
      s.leaf.updateMatrix();const back=s.leaf.matrix.clone().invert()
      for(const k of ['upper','lower']){
        const arm=s[k];arm.updateMatrix()
        const toLeaf=back.clone().multiply(arm.matrix),toArm=new Matrix4().copy(toLeaf).invert()
        for(const b of s[k+'Boxes']){
          const world=b.clone().applyMatrix4(arm.matrix)
          low=Math.min(low,world.min.y-landing)
          for(const f of fixed){
            // Conservative: the arm's upright bounding box.
            assert.ok(!world.intersectsBox(f.box),`${k} arm in the ${f.name}, frame ${i}`)
            const d=['x','y','z'].map(a=>Math.max(0,f.box.min[a]-world.max[a],world.min[a]-f.box.max[a]))
            gap[f.name]=Math.min(gap[f.name],Math.hypot(...d))
          }
          for(const t of k==='upper'?s.faces:s.shell){
            assert.ok(!hits(b,t.map(v=>v.clone().applyMatrix4(toArm))),`${k} arm in the door, frame ${i}`)
          }
        }
        // Front face of the leaf at z=.0225 in its own frame.
        for(const p of s[k+'Points']){
          const v=p.clone().applyMatrix4(toLeaf)
          if(Math.abs(v.x)<domtarDoors.leaf&&v.y<2.074)gap.door=Math.min(gap.door,v.z-.0225)
        }
      }
    }
    for(const a of ['upper','lower'])for(const b of ['upper','lower'])for(const m of parts[0][a+'Boxes'])for(const n of parts[1][b+'Boxes']){
      const A=m.clone().applyMatrix4(parts[0][a].matrix),B=n.clone().applyMatrix4(parts[1][b].matrix)
      gap['other arm']=Math.min(gap['other arm'],B.min.x-A.max.x)
    }
    frames++
  }
  assert.ok(frames>700)
  assert.ok(gap.housing>.004&&gap.door>.004&&gap.header>.02&&gap['other arm']>.5,JSON.stringify(gap))
  // Nobody walks into an open arm.
  assert.ok(low>1.98,'head clearance '+low)
  if(process.env.TRACE)writeFileSync(process.env.TRACE.replace(/\.\w+$/,'')+'-clearance.json',JSON.stringify({frames,headroom_mm:+(low*1000).toFixed(1),
    minimum_gap_mm:Object.fromEntries(Object.entries(gap).map(([k,v])=>[k,+(v*1000).toFixed(1)]))},null,1)+'\n')
})
