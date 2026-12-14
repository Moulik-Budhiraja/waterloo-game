// Walk the recovered door normals on centre and at each shoulder, looking
// for vertical jumps through an otherwise clear opening. Each entrance,
// bridge or floor joint is checked against its own sill at the outer edge.
// node tools/survey/door-steps.mjs report.json RCH MC HH
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {local} from '../../src/geo.ts'
import {openings} from '../../src/joints.ts'
import {storeys} from '../../src/levels.ts'
import {interior,labels,phys,venues} from '../../tests/world.mjs'
import {SimulatedRooms} from '../../tests/routes.mjs'

const tidy=values=>values.map(x=>+x.toFixed(3))
export function doorCuts(r){
  const cuts=[]
  const raw=r.plan.data.assembly?.[r.l.b.ref+'-'+r.level]?.[1]??[]
  for(let i=0;i<raw.length;i+=5){
    const x=raw[i]/100,z=raw[i+1]/100,w=raw[i+2]/100,axis=Math.abs(raw[i+3])
    if(axis!==1&&axis!==2)continue
    if(!r.inside(x,z))continue
    const [a,b]=r.world(x,z)
    cuts.push({kind:'swing',at:[x,z],x:a,z:b,w,yaw:r.yaw+(axis===2?Math.PI/2:0)})
  }
  for(const p of openings(r.l,r.level)){
    const kind=p.peer?'joint':p.label==='EXIT'?'outside':'landing'
    cuts.push({kind,at:r.toRoom([p.x,p.z]),x:p.x,z:p.z,w:p.w,yaw:p.yaw,sill:p.y})
  }
  return cuts
}
export function doorSteps(r,{range=1.83,step=.052,threshold=.099,exceptions=[],cuts=doorCuts(r)}={}){
  const scene=new SimulatedRooms(Object.create(phys),labels)
  scene.live.set(r.l,r)
  scene.enter(r)
  const world=scene.phys
  const result={ref:r.l.b.ref||r.l.b.name,level:r.level,openings:cuts.length,checked:0,blocked:0,
    stepped:0,byKind:{},blockedPortals:[],crossLevel:[],exceptions:[],hits:[]}
  const far=Math.ceil(range/step)
  for(const d of cuts){
    const side=Math.min(.317,d.w*.5-.312)
    let worst,cross,open=false,steps=false
    for(const offset of side>.035?[0,-side,side]:[0]){
      const points=[]
      // Expand outwards from the door, so the opposite end of an
      // unrelated wall cannot produce a false step inside a classroom.
      for(const sign of [1,-1]){
        world.walkY=d.sill??r.y
        for(let i=0;i<=far;i++){
          const depth=sign*i*step
          const [x,z]=local(d.x,d.z,d.yaw,offset,depth)
          const [u,v]=r.toRoom([x,z])
          if(d.sill===undefined&&!r.inside(u,v))break
          const edge=d.sill!==undefined&&sign>0
          const y=edge?d.sill:world.height(x,z)
          const stair=edge?undefined:world.flightAt(x,z)?.stair
          if(world.blocked(x,y+.134,z,.272,1.55))break
          if(i>0||sign>0)points.push({x:u,z:v,depth,y,stair})
          if(edge)break
          world.walkY=y
        }
      }
      points.sort((a,b)=>a.depth-b.depth)
      if(!points.length||points[0].depth>-.21||d.sill===undefined&&points.at(-1).depth<.21)continue
      open=true
      for(let j=1;j<points.length;j++){
        const a=points[j-1],b=points[j],jump=Math.abs(a.y-b.y)
        if(jump<=threshold){
          if(jump>.012)steps=true
          continue
        }
        const q={kind:d.kind,door:tidy(d.at),at:tidy([(a.x+b.x)*.5,(a.z+b.z)*.5]),heights:tidy([a.y-r.y,b.y-r.y]),jump:+jump.toFixed(3)}
        // Multi-level runs require a change of active floor at the
        // half-landing. Track them separately for tools/survey/walk.mjs.
        const span=[a.stair,b.stair].find(t=>t&&(t.level===undefined||t.level!==t.lower||t.rise>1.45))
        if(span){
          if(!cross||jump>cross.jump)cross={...q,lower:span.lower,upper:span.upper??span.lower+1}
        }else if(!worst||jump>worst.jump)worst=q
      }
    }
    // A plan can show a closed office or the second swing of a double
    // door. Keep those apart from actual exits and building connections.
    const group=result.byKind[d.kind]??={checked:0,blocked:0}
    if(!open){
      result.blocked++
      group.blocked++
      if(d.sill!==undefined)result.blockedPortals.push({kind:d.kind,at:tidy(d.at),width:d.w})
      continue
    }
    group.checked++
    result.checked++
    if(steps)result.stepped++
    if(cross)result.crossLevel.push(cross)
    if(!worst)continue
    // A known threshold must be named, local to one storey and at
    // its own door. Never drop exceptions from the report.
    const match=exceptions.find(q=>q.ref===result.ref&&q.level===r.level&&q.reason&&
      Math.hypot(q.x-d.at[0],q.z-d.at[1])<.104&&worst.jump<=q.max)
    if(match)result.exceptions.push({...worst,reason:match.reason})
    else result.hits.push(worst)
  }
  return result
}
export function surveySteps(keys=[],options={}){
  const out=[]
  for(const l of venues){
    const ref=l.b.ref||l.b.shop||''+l.b.id
    if(keys.length&&!keys.includes(ref))continue
    for(const n of storeys(l))out.push(doorSteps(interior(l,n),options))
  }
  return out
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [file,...keys]=process.argv.slice(2)
  const rows=surveySteps(keys)
  writeFileSync(file,JSON.stringify(rows))
  const count=f=>rows.reduce((a,r)=>a+f(r),0)
  console.log(rows.length,'floors,',count(r=>r.checked),'open crossings,',count(r=>r.stepped),'graded,',
    count(r=>r.crossLevel.length),'cross-level cases,',count(r=>r.hits.length),'to check')
  console.log(count(r=>r.blockedPortals.length),'blocked portals,',
    count(r=>r.byKind.swing?.blocked||0),'other plan swings without a measured crossing')
  for(const r of rows)for(const q of r.blockedPortals)
    console.log(r.ref,r.level,q.kind,q.at.join(),'blocked near threshold')
  for(const r of rows)for(const q of r.hits)
    console.log(r.ref,r.level,q.kind,q.door.join(),q.jump+' m at',q.at.join())
}
