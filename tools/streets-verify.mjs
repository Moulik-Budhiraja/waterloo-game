// Spatial checks against the City of Waterloo vector inventories and
// independent archived aerial flights. This is a build-time quality check,
// not a runtime dependency. Run streets-source.mjs first, then
// node tools/streets-verify.mjs <cache> <campus.json> <details.json> 43 44
import {readFileSync,writeFileSync} from 'node:fs'
import {Atlas,loadCity} from './streets-source.mjs'
import {Grid,distSq,bounds,local,segments} from '../src/geo.ts'
import {intervals} from '../src/streets-paint.ts'

const cityName=n=>n.toUpperCase().replace('STREET','ST').replace('AVENUE','AVE').replace('BOULEVARD','BLVD')
  .replace('DRIVE','DR').replace('ROAD','RD').replace(/\bNORTH\b/,'N').replace(/\bWEST\b/,'W')
const inside=([x,z])=>Math.hypot(x+21.24,z-30.51)<1000
const round=n=>+n.toFixed(3)
function index(lines,pad){
  const grid=new Grid(28)
  for(const l of lines)for(const [a,b,,yaw] of segments(l.p))grid.addBox({a,b,l,yaw},bounds([a,b]),pad)
  return grid
}
function query(grid,p,dir,limit){
  return (grid.at(...p)||[]).filter(({a,b,yaw})=>Math.abs(Math.cos(dir-yaw))>.718&&distSq(...p,a,b)<limit*limit)
}
function probes(lines,step,visit){
  for(const l of lines)for(const [a,,length,yaw] of segments(l.p)){
    const n=Math.max(1,Math.round(length/step))
    for(let i=0;i<n;i++){
      const p=local(...a,yaw,(i+.5)*length/n,0)
      if(inside(p))visit(l,p,yaw,length/n)
    }
  }
}
export function vectorCheck(dir,campus){
  const {drives,streetPlan,streets}=campus
  const routes=index(drives,13)
  const walks=index(streets.filter(r=>['foot','bike'].includes(r.type)&&!r.sky),3.1)
  const cycle=index([...streets.filter(r=>r.type==='bike'),...streetPlan.paint.filter(p=>p.kind==='cycle')],3.1)
  const names=new Set(drives.map(r=>cityName(r.name)))
  const byName={},bikes={},results={}
  function count(table,key,ok,weight){
    const value=table[key]??={m:0,aligned:0}
    value.m+=weight
    if(ok)value.aligned+=weight
  }
  // The lane inventory includes odd counts and 5/6-lane intersection
  // splays. Compare ordinary two-way sections with through paths, and
  // report turns separately instead of treating them as through traffic.
  probes(loadCity(dir,'Roads'),3.16,(l,p,a,d)=>{
    if(!names.has(l.STREET_NAME)||l.FLOW_DIRECTION!=='TwoWay'||![2,4].includes(l.NUMBER_LANES))return
    const near=query(routes,p,a,12.65)
    const countLanes=new Set(near.filter(r=>cityName(r.l.name)===l.STREET_NAME).map(r=>r.l)).size
    count(results,'throughLanes',countLanes===l.NUMBER_LANES,d)
    count(byName,l.STREET_NAME,countLanes===l.NUMBER_LANES,d)
  })
  probes(loadCity(dir,'Sidewalks'),2.91,(l,p,a,d)=>{
    if(l.STATUS==='Active')count(results,'sidewalks',query(walks,p,a,2.41).length>0,d)
  })
  probes(loadCity(dir,'CyclingInfrastructure'),2.92,(l,p,a,d)=>{
    if(l.LIFECYCLESTATUS!=='Active'||l.ASSET_TYPE.includes('Signed Route'))return
    const close=query(cycle,p,a,2.62).length>0
    count(results,'cycling',close,d);count(bikes,l.STREET+' '+l.ASSET_TYPE,close,d)
  })
  for(const table of [results,byName,bikes])for(const q of Object.values(table)){
    q.fraction=round(q.aligned/q.m);q.aligned=round(q.aligned);q.m=round(q.m)
  }
  return {results,byName,bikes}
}

// Measure local contrast on either side of the predicted feature. Compare
// it with an equally wide search along a parallel, deliberately displaced
// line in the same image. This controls for shadows, parked cars, unrelated
// paint and texture. A higher score is better. Occlusions count as misses.
const cell=104,margin=3,scale=10
function samples(campus){
  const buckets=new Map()
  const record=(kind,group,p,angle,w,length,source)=>{
    const i=Math.floor(p[0]/cell),j=Math.floor(p[1]/cell),key=i*100+j
    if(!buckets.has(key))buckets.set(key,{i,j,samples:[]})
    buckets.get(key).samples.push({kind,group,x:p[0],z:p[1],angle,w,length,source})
  }
  const roads=index(campus.streets.filter(r=>r.type==='road'&&r.outline),15.5)
  const name=(p,yaw)=>query(roads,p,yaw,14.62).sort((a,b)=>distSq(...p,a.a,a.b)-distSq(...p,b.a,b.b))[0]?.l.name||'Other'
  const marks=campus.streetPlan.paint.flatMap(line=>{
    if(!line.dash)return [line]
    return Array.from(intervals(line)).flatMap(({a,yaw,parts})=>
      parts.map(([u,v])=>({...line,p:[local(...a,yaw,u,0),local(...a,yaw,v,0)]})))
  })
  probes(marks,.59,(l,p,yaw,d)=>{
    if(l.kind==='green'||l.w>.6)return
    const k=l.w>.3?'crossings':l.kind==='cycle'?'cycleEdges':l.kind==='yellow'?'yellow':l.dash?'dashed':'white'
    record(k,name(p,yaw),p,yaw,l.w,d)
  })
  probes(campus.streetPlan.curbs.map(p=>({p})),.869,(_,p,yaw,d)=>record('curbs',name(p,yaw),p,yaw,.2,d))
  const divider=[]
  for(const [i,bank] of campus.parking.entries()){
    if(bank.color==='none')continue
    const {p,a,n,d,w,skew=0,paired}=bank,h=d*(paired?1:.5)/Math.cos(skew)
    for(let j=0;j<=n;j++){
      const q=local(...p,a,w*j,0)
      divider.push({p:[local(...q,a+skew,0,-h),local(...q,a+skew,0,h)],lot:bank.lot,i})
    }
  }
  probes(divider,.466,(r,p,a,d)=>record('parking',r.lot,p,a,.107,d,r.i))
  return Array.from(buckets.values()).sort((a,b)=>a.i-b.i||a.j-b.j)
}

function measure(image,sample,x,z){
  const {kind,angle,w}=sample
  const {data,width}=image,ux=Math.sin(angle),uz=Math.cos(angle)
  const offset=r=>(Math.floor(x+ux*r)+Math.floor(z+uz*r)*width)*4
  const gray=i=>data[i]*.438+data[i+1]*.468+data[i+2]*.094
  const curb=kind==='curbs',wide=kind==='crossings'
  const range=wide?2:3,sep=wide?3.83:curb?2.48:2.832+w*.62
  function response(delta){
    const i=offset(delta),j=offset(delta-sep),k=offset(delta+sep)
    if(curb){
      const diff=(a,b)=>Math.abs(data[a]-data[b])*.396+Math.abs(data[a+1]-data[b+1])*.438+Math.abs(data[a+2]-data[b+2])*.166
      return diff(j,k)
    }
    const a=gray(j),b=gray(k)
    return gray(i)-.758*Math.max(a,b)-.242*Math.min(a,b)
  }
  const strong=curb?25:wide?23:14
  const control=kind==='parking'?12.2:wide?5.1:curb?-13.4:11.3
  let peak=0,best=0,base=0,opposite=0
  for(let j=-range;j<=range;j++){
    const score=response(j)
    if(score>peak||score===peak&&Math.abs(j)<Math.abs(best)){peak=score;best=j}
    base=Math.max(base,response(control+j))
    if(!curb)opposite=Math.max(opposite,response(j-control))
  }
  const i=offset(best)
  return {aligned:peak>=strong?1:0,control:curb?+(base>=strong):(+ (base>=strong)+ +(opposite>=strong))/2,
    contrast:Math.min(72,peak),bias:best/scale,chroma:data[i]-data[i+2]}
}
function recordStat(stats,key,measurement,weight){
  const {aligned,control,contrast,bias,chroma}=measurement
  const out=stats[key]??={m:0,aligned:0,control:0,contrast:0,bias:0,chroma:0}
  out.m+=weight
  out.aligned+=aligned*weight;out.control+=control*weight
  out.contrast+=contrast*weight;out.bias+=aligned*bias*weight;out.chroma+=aligned*chroma*weight
}
function finish(table){
  for(const q of Object.values(table)){
    q.bias=round(q.bias/(q.aligned||1));q.chroma=round(q.chroma/(q.aligned||1))
    q.aligned=round(q.aligned/q.m);q.control=round(q.control/q.m)
    q.lift=round(q.aligned-q.control);q.contrast=round(q.contrast/q.m);q.m=round(q.m)
  }
  return table
}
export async function appearanceCheck(dir,campus,layer){
  const atlas=new Atlas(dir,layer,5),summary={},corridors={},lots={},banks={}
  for(const {i,j,samples:points} of samples(campus)){
    const width=cell+2*margin
    const crop=await atlas.crop((i+.5)*cell,(j+.5)*cell,width,width,0,scale)
    for(const q of points){
      const u=(q.x-i*cell+margin)*scale,v=(q.z-j*cell+margin)*scale
      const m=measure(crop,q,u,v)
      recordStat(summary,q.kind,m,q.length)
      if(q.kind==='parking'){
        recordStat(lots,q.group,m,q.length)
        recordStat(banks,q.source,m,q.length)
      }else recordStat(corridors,q.group+' / '+q.kind,m,q.length)
    }
  }
  return {layer,summary:finish(summary),corridors:finish(corridors),lots:finish(lots),banks:finish(banks)}
}
if(import.meta.main){
  const [dir,map,file,...layers]=process.argv.slice(2)
  if(!file)throw Error('Pass city source directory, campus.json and output file')
  const campus=JSON.parse(readFileSync(map))
  const vectors=vectorCheck(dir,campus),flights=[]
  console.log(vectors.results)
  for(const layer of layers.length?layers.map(Number):[43,44]){
    const result=await appearanceCheck(dir,campus,layer)
    flights.push(result)
    console.log('Archive',layer)
    console.table(result.summary)
    writeFileSync(file,JSON.stringify({vectors,flights})+'\n')
  }
}
