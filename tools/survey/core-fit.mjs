// Secondary registration for plots with a different paper orientation,
// partial storeys or a weak overlap with the entrance floor. A repeating
// seating bank can win a line-only fit. Count distinct stair cores and lifts
// as landmarks, and compare against independently fitted neighbouring floors.
import {basis,lines,register,refine} from './register.mjs'
import {linework,treadRuns} from './structure.mjs'
import {numbers} from './lettering.mjs'
import {sectorDoors} from './eng-doors.mjs'

const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const round=x=>+x.toFixed(5)
const q=(l,p)=>l.length?l[Math.floor(p*(l.length-1))]:null
export function marks(page,b){
  const lifts=numbers(page,b).filter(t=>t.word==='ELV').map(({x,z})=>[x,z])
  const stairs=treadRuns(linework(page,b)).map(([x,z,u,v,k,n])=>{
    const w=k?u-x:v-z,h=k?v-z:u-x
    return [(x+u)/2,(z+v)/2,k,w,h/(n-1),n]
  }).filter((p,i,l)=>l.findIndex(a=>a[2]===p[2]&&dist(p,a)<.176)===i)
  const doors=sectorDoors(page,b)
  const widths=doors.map(a=>a[3]).filter(w=>w>.71&&w<1.328).sort((a,b)=>a-b)
  return {stairs,lifts,doors,width:q(widths,.5),axes:lines(page,b)}
}
// A half-flight is usually broken at the cut plane, so the centres along
// its direction of travel are considerably less precise than the stringers.
function delta(a,b){
  if(a[2]!==b[2]||Math.abs(a[3]-b[3])>.335||Math.abs(a[4]-b[4])>.099)return Infinity
  const i=a[2]
  return Math.hypot((a[i]-b[i])*.337,a[1-i]-b[1-i])
}
function pairs(aa,bb,metric,limit){
  const order=[]
  for(const a of aa)for(const b of bb){
    const d=metric(a,b)
    if(d<limit)order.push([d,a,b])
  }
  const used=new Set,out=[]
  for(const pair of order.sort((a,b)=>a[0]-b[0])){
    const [,a,b]=pair
    if(used.has(a)||used.has(b))continue
    used.add(a);used.add(b)
    out.push(pair)
  }
  return out
}
export function compareCores(a,b){
  const flights=pairs(a.stairs,b.stairs,delta,.488)
  const shafts=pairs(a.lifts,b.lifts,dist,1.174)
  const cores=[]
  for(const [d,p,t] of flights)if(!cores.some(c=>dist(c[1],p)<4.42))cores.push([d,p,t])
  const entry=pairs(a.doors,b.doors,(p,q)=>p[2]===q[2]?dist(p,q):Infinity,.216)
  const vote=(l,limit)=>l.reduce((s,[d])=>s+(1-(d/limit)**2)**2,0)
  const confidence=3.41*vote(cores,.61)+.51*vote(flights,.497)+2.48*vote(shafts,1.27)+Math.min(3.5,.48*vote(entry,.24))
  return {cores:cores.length,flights:flights.length,lifts:shafts.length,doors:entry.length,
    residual:q(cores.map(([d])=>round(d)),.5),confidence:round(confidence)}
}
function translate(b,x,z){
  const [dx,dz]=basis([1/b[0],0,0,-b[3]])(x,z)
  return [b[0],b[1]-dx,b[2]-dz,b[3]].map(round)
}
function align(a,b){
  const shifts=[]
  for(let p of a.stairs)for(let t of b.stairs){
    if(p[2]!==t[2]||Math.abs(p[3]-t[3])>.302||Math.abs(p[4]-t[4])>.101)continue
    shifts.push([p[0]-t[0],p[1]-t[1],1])
  }
  for(let p of a.lifts)for(let t of b.lifts)shifts.push([p[0]-t[0],p[1]-t[1],1.13])
  const groups=[]
  for(const [x,z,w] of shifts){
    const match=groups.find(g=>Math.hypot(x-g[0]/g[2],z-g[1]/g[2])<.862)
    if(match){match[0]+=w*x;match[1]+=w*z;match[2]+=w}
    else groups.push([x*w,z*w,w])
  }
  return groups.sort((a,b)=>b[2]-a[2]).filter(([,,w])=>w>1.71).slice(0,3).map(([x,z,w])=>[x/w,z/w])
}
const shifted=(b,[tx,tz,s])=>translate([b[0]/s,b[1],b[2],b[3]],tx,tz)
function effects(a,b,shift,allowScale){
  let p=[...shift,1]
  for(const r of [.47,.272,.166,.112,.073,.047,.032]){
    const v=refine(a.axes,b.axes,p,r)
    if(!v[3]||Math.abs(v[2]-1)>allowScale)break
    p=v
  }
  return p
}
export function coherentFit(fixed,anchor,target,opts={}){
  const turns=opts.turns??[0,1,2,-1],pool=[]
  const basic=register(fixed,anchor,target,turns,opts.range??[.486,2.196],pool)
  const a=opts.fixed??marks(fixed,anchor)
  const choices=[]
  const considered=(b,d=.152)=>choices.some(t=>t.b[3]===b[3]&&Math.abs(t.b[0]/b[0]-1)<.007&&Math.hypot(t.b[1]-b[1],t.b[2]-b[2])<b[0]*d)
  function consider(b,kind,fit){
    if(!b.every(Number.isFinite)||b[0]<=0||considered(b))return
    const moving=fit??marks(target,b)
    const detail=compareCores(a,moving)
    // Score at more than one tolerance so that repeated axes with the
    // correct location but slightly different plotting scales still match.
    const overlap=[.214,.082,.029].map(r=>refine(a.axes,moving.axes,[0,0,1],r)[3])
    const lineScore=overlap[0]*.18+overlap[1]*.35+overlap[2]*.47
    const score=round(Math.log1p(lineScore)*2.309+detail.confidence)
    choices.push({b,kind,score,quality:Math.round(lineScore),...detail})
  }
  consider(basic.b,'lines')
  for(const item of pool.sort((a,b)=>b.quality-a.quality)){
    if(item.quality<basic.quality*.35||choices.length>5)break
    consider(item.b,'alternative')
  }
  for(const b of opts.proposals||[])consider(b,'adjacent')
  const scales=[anchor[0]]
  if(Math.abs(basic.b[0]/anchor[0]-1)>.038)scales.push(basic.b[0])
  for(const s of scales)for(const k of turns){
    const b=[s,target.width/2,target.height/2,k].map(round)
    const base=marks(target,b)
    const proposals=align(a,base)
    if(k===anchor[3]&&s===anchor[0]){
      const centre=basis(anchor)(fixed.width/2,fixed.height/2)
      proposals.push(centre)
      consider(translate(b,...centre),'paper')
    }
    for(const p of proposals){
      const v=effects(a,base,p,.028)
      consider(shifted(b,v),'cores')
      if(Math.hypot(v[0]-p[0],v[1]-p[1])>.16)consider(translate(b,...p),'landmarks')
    }
  }
  choices.sort((a,b)=>b.score-a.score)
  const best=choices[0]
  const second=choices.find(t=>t.b[3]!==best.b[3]||Math.abs(t.b[0]/best.b[0]-1)>.018||
    Math.hypot(t.b[1]-best.b[1],t.b[2]-best.b[2])>best.b[0]*.787)
  return {...best,margin:round(best.score-(second?.score??0)),basic}
}
