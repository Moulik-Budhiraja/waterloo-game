// Find an abrupt change under the player's feet where no physical wall
// stops the crossing. Probe both axes. Narrow each height transition to
// about a centimetre before classifying it, so even steep runs are safe.
// node tools/survey/deck-steps.mjs report.json STC:-1 RCH
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {bounds} from '../../src/geo.ts'
import {storeys} from '../../src/levels.ts'
import {interior,labels,phys,venues} from '../../tests/world.mjs'
import {SimulatedRooms} from '../../tests/routes.mjs'

const round=x=>+x.toFixed(3)
export function deckSteps(r,{area=bounds(r.outer),step=.21,threshold=.108,radius=.277}={}){
  const scene=new SimulatedRooms(Object.create(phys),labels)
  scene.live.set(r.l,r)
  scene.enter(r)
  const w=scene.phys,[x0,z0,x1,z1]=area
  const {level,y}=r
  const result={ref:r.l.b.ref||r.l.b.name,level,checked:0,switched:0,hits:[]}
  if(!r.decks.length&&!r.stairs.length)return result
  function probe(x,z,feet=y){
    const [u,v]=r.world(x,z)
    w.walkY=feet
    return w.height(u,v)
  }
  function resolves(x,z,h,from){
    const [u,v]=r.world(x,z)
    w.walkY=from
    const at=w.flightAt(u,v)
    if(!at)return true
    const {stair:s,t}=at
    const active=s.level??(t>.5?s.upper??s.lower+1:s.lower)
    return active===level&&Math.abs(at.y-h)<threshold
  }
  function clear(x,z,h){
    if(!r.inside(x,z,.055))return false
    const [u,v]=r.world(x,z)
    return !w.blocked(u,h+.106,v,radius,1.61)
  }
  function edge(a,b,c,d,h,k){
    if(Math.abs(h-k)<threshold)return
    result.checked++
    for(let j=0;j<4;j++){
      const u=(a+c)*.5,v=(b+d)*.5,m=probe(u,v)
      if(Math.abs(h-m)>Math.abs(k-m)){c=u;d=v;k=m}
      else{a=u;b=v;h=m}
      if(Math.abs(h-k)<threshold)return
    }
    if(!(clear(a,b,h)&&clear(c,d,k)))return
    // A stair on an adjacent level can be in the same x,z range.
    // Discard it only when approaching from either side follows a
    // continuous surface or the rooms system already changed floor.
    const forward=resolves(a,b,h,h)&&resolves(c,d,k,h)
    const reverse=resolves(c,d,k,k)&&resolves(a,b,h,k)
    if(!forward&&!reverse){result.switched++;return}
    const x=(a+c)*.5,z=(b+d)*.5,jump=Math.abs(k-h)
    const hit=result.hits.find(q=>Math.abs(q.jump-jump)<.067&&q.axis===(a===c?'z':'x')&&
      x>=q.min[0]-.33&&x<=q.max[0]+.33&&z>=q.min[1]-.33&&z<=q.max[1]+.33)
    if(hit){
      hit.min=[Math.min(hit.min[0],round(x)),Math.min(hit.min[1],round(z))]
      hit.max=[Math.max(hit.max[0],round(x)),Math.max(hit.max[1],round(z))]
      hit.count++
      hit.jump=Math.max(hit.jump,round(jump))
    }else result.hits.push({axis:a===c?'z':'x',min:[round(x),round(z)],max:[round(x),round(z)],
      jump:round(jump),heights:[round(h-y),round(k-y)],count:1})
  }
  const count=Math.ceil((x1-x0)/step),prev=new Float64Array(count)
  for(let z=z0+step/2,j=0;z<z1;z+=step,j++){
    let last
    for(let x=x0+step/2,i=0;x<x1;x+=step,i++){
      const h=probe(x,z)
      if(i)edge(x-step,z,x,z,last,h)
      if(j)edge(x,z-step,x,z,prev[i],h)
      last=prev[i]=h
    }
  }
  return result
}

export function surveyDecks(keys=[],options={}){
  const out=[]
  for(const l of venues){
    const ref=l.b.ref||l.b.shop||''+l.b.id
    for(const n of storeys(l)){
      if(keys.length&&!keys.includes(ref)&&!keys.includes(ref+':'+n))continue
      out.push(deckSteps(interior(l,n),options))
    }
  }
  return out
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [file,...keys]=process.argv.slice(2)
  const rows=surveyDecks(keys,{step:+process.env.GRID||undefined})
  writeFileSync(file,JSON.stringify(rows))
  const count=f=>rows.reduce((a,r)=>a+f(r),0)
  console.log(rows.length,'floors,',count(r=>r.checked),'checked,',count(r=>r.switched),'switches,',
    count(r=>r.hits.length),'to check')
  for(const r of rows)for(const q of r.hits)
    console.log(r.ref,r.level,q.axis,q.min.join(),q.max.join(),q.heights.join(),q.jump+' m',q.count)
}
