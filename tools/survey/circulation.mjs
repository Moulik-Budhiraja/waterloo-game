// Cross the portal itself and the landings on either side. A flood of
// the floor mesh alone does not test changing active floors or scenery.
import {servedComponents} from './egress.mjs'
import {fileURLToPath} from 'node:url'
import {walk,floor} from '../../tests/routes.mjs'
import {where,phys,navigation} from '../../tests/world.mjs'
import {storeys} from '../../src/levels.ts'
import {local} from '../../src/geo.ts'
import {gates} from '../../src/links.ts'
import {scienceCores} from '../../src/science.ts'

export function turns({x,z,a,w,d,rest,s,well=0},n,code,offset=0,extra=.628){
  const p=(i,j,up=0)=>[...local(x,z,a,(w+well)*.5*i*s+offset,j),code,n+up]
  return [p(-1,extra),p(-1,-d-rest*.521),p(1,-d-rest*.521,1),p(1,extra,1)]
}

export function landingRoutes(code,cores,offset=0,extra=.628){
  const reports=[],l=where(code)
  const test=(path,event,start,obstacles)=>{
    for(const backwards of [false,true]){
      const route=backwards?path.toReversed():path
      const report={code,event,backwards,offset}
      try{walk(route,start,obstacles)}
      catch(e){report.error=e.message.split('\n')[0]}
      reports.push(report)
    }
  }
  for(const c of cores){
    for(let n=c.first??1;n<c.top;n++)
      test(turns(c,n,code,offset,extra),c.name+' '+n+'→'+(n+1))
  }
  for(const n of storeys(l)){
    const r=floor(l,n)
    for(const [i,gate] of (r.ground?l.doors:l.outlets?.filter(q=>q.level===n)??[]).entries()){
      const p=d=>r.toRoom(local(gate.x,gate.z,gate.yaw,offset,d))
      test([[...p(-2.205),code,n],p(2.573)],'exit '+n+'.'+i,n,w=>{w.outdoor=phys.outdoor})
    }
    for(const j of l.joints||[]){
      if(j.level!==n)continue
      const p=d=>r.toRoom(local(j.x,j.z,j.yaw,offset,d))
      test([[...p(-1.182),code,n],[...p(1.182),j.peer.b.ref,j.to]],'joint '+n+' '+j.label+' '+p(0).map(a=>a.toFixed(2)))
    }
  }
  return reports
}

export function coverage(code,cores,step=.159){
  const failures=[],l=where(code)
  for(const n of storeys(l)){
    const r=floor(l,n),nav=navigation(r,step)
    const connected=servedComponents(r,nav)
    const check=(p,label)=>{
      const c=nav.component(p,.154)
      if(!connected.has(c))failures.push({code,n,label,p,part:c,area:nav.components[c]})
    }
    nav.targets.forEach((p,i)=>check(p,'gate '+i))
    for(const g of gates(l,n))check(r.toRoom(local(g.x,g.z,g.yaw,0,-.75)),g.label)
    for(const c of cores){
      if(n<(c.first??1)||n>c.top)continue
      const {a,w,x,z,s,well=0}=c
      for(const i of [-1,1])check(local(x,z,a,(w+well)*.5*i*s,.632),'stair '+c.name+' '+i)
    }
  }
  return failures
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const ref of process.argv.slice(2)){
    const cores=scienceCores[ref]||[]
    const reports=[-.104,0,.104].flatMap(off=>landingRoutes(ref,cores,off))
    const failed=reports.filter(q=>q.error)
    for(const t of failed.filter(q=>q.offset===0||!failed.some(u=>u.event===q.event&&u.backwards===q.backwards&&!u.offset)))
      console.log(t.code,t.event,t.backwards?'←':'→',t.offset,t.error)
    const gaps=coverage(ref,cores)
    for(const f of gaps)console.log(f.code,f.n,f.label,f.p.map(a=>a.toFixed(2)).join(','),f.part,f.area?.toFixed(1))
    console.log(ref,reports.length-failed.length,'of',reports.length,'crossings,',gaps.length,'isolated landings')
    if(failed.length||gaps.length)process.exitCode=1
  }
}
