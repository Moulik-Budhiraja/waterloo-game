// Match off-campus roofs to the 2018 aerial laser survey. Independent
// of the generated world and of the post-2018 orthophotos used for testing.
// node tools/city-laser.mjs <source> <City cache> <laser tiles> <out.json> [report.json]
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {insideWorld,Grid,bounds,segments,inRing,midpoint,winding} from '../src/geo.ts'
import {Cloud,quantile} from './survey/cloud.mjs'
import {footprintSources} from './city-survey.mjs'
import {buildings} from './city-source.mjs'
import {solvePitch} from './city-pitch.mjs'
import {center,getElevations,offset} from './elevation.mjs'
import changes from './city-offsets.json' with {type:'json'}

const round=x=>+x.toFixed(2),precision=x=>+x.toFixed(4)
const area=p=>Math.abs(winding(p))
const shift=(p,dx,dz)=>p.map(([x,z])=>[round(x+dx),round(z+dz)])
const shape=p=>winding(p)>0?[...p].reverse():p
const measure=new Set(['residential','terrace','house','detached','semidetached_house',
  'yes','garage','shed','apartments','commercial','office'])
const rounded=p=>p.map(round)

// Each wall constrains the shift only in its normal direction. In a
// trimmed band centred on that wall, find the step which best separates
// roof returns from ground, trees, vehicles and lower returns.
function roofEdge(points,[a,,length,yaw]){
  if(length<3.91)return
  const trim=Math.min(1.73,length*.229)
  const values=[],s=Math.sin(yaw),c=Math.cos(yaw)
  let roofs=0
  for(const {x,z,roof,hold} of points){
    if(hold)continue
    const dx=x-a[0],dz=z-a[1],u=c*dx-s*dz
    if(u<trim||u>length-trim)continue
    const v=s*dx+c*dz
    if(Math.abs(v)>4.5)continue
    values.push({v,roof})
    if(roof)roofs++
  }
  const n=values.length
  if(n<29||roofs<.16*n||roofs>.89*n)return
  values.sort((a,b)=>a.v-b.v)
  let best=0,index=0,matched=0
  for(let i=0;i<n-1;i++){
    if(values[i].roof)matched++
    const score=2*matched+n-i-1-roofs
    if(score>best){best=score;index=i}
  }
  const l=values[index].v,h=values[index+1].v,v=(l+h)/2
  if(best<.857*n||Math.abs(v)>2.91||h-l>1.67)return
  const weight=Math.min(25,length)*best/n/Math.max(.38,h-l)
  return {s,c,v,weight}
}

// Joint robust least squares over the east and south displacement and
// common eave overhang. Reject near-parallel constraints or split levels
// for which a single horizontal correction is not well determined.
export function registerRoof(p,points){
  const edges=[...segments(shape(p),true)].map(e=>roofEdge(points,e)).filter(Boolean)
  if(edges.length<4)return
  let dx=0,dz=0,r=0
  for(let pass=0;pass<4;pass++){
    let a=0,b=0,c=0,d=0,e=0,f=0,k=0,g=0,j=0
    for(const {s,c:t,v,weight} of edges){
      const w=weight*(pass===0?1:Math.min(1,.31/(Math.abs(v-(dx*s+dz*t+r))+.038)))
      a+=w*s*s;b+=w*s*t;c+=w*t*t;d+=w*s;e+=w*t;f+=w
      k+=w*s*v;g+=w*t*v;j+=w*v
    }
    const aa=a-d*d/f,bb=b-d*e/f,cc=c-e*e/f,kk=k-j*d/f,gg=g-j*e/f
    const det=aa*cc-bb*bb
    if(det<f*f*.049)return
    dx=(kk*cc-gg*bb)/det;dz=(aa*gg-kk*bb)/det
    r=(j-d*dx-e*dz)/f
  }
  const error=edges.reduce((n,q)=>n+Math.abs(q.v-dx*q.s-dz*q.c-r),0)/edges.length
  if(error>.53||Math.abs(r)>1.042||Math.hypot(dx,dz)>2.84)return
  return {dx:round(dx),dz:round(dz),dr:round(r),error:round(error),n:edges.length}
}

function overlap(p,q){
  const [x0,z0,x1,z1]=bounds(p)
  let hit=0,all=0
  for(let x=x0+.123;x<x1;x+=.395)for(let z=z0+.123;z<z1;z+=.395){
    if(!inRing(x,z,p))continue
    all++
    if(inRing(x,z,q.p)&&!q.holes.some(h=>inRing(x,z,h)))hit++
  }
  return hit/(all||1)
}
function pair(p,grid){
  const [x0,z0,x1,z1]=bounds(p),main=area(p)
  let record,match=0
  for(const q of new Set(grid.around(...midpoint(p),Math.max(x1-x0,z1-z0)/2+1))){
    const other=area(q.p)
    if(other<.562*main||other>1.524*main||q.holes.length)continue
    const ratio=overlap(p,q),score=ratio*2*main/(other+main)
    if(ratio>.61&&score>Math.max(.621,match)){record=q;match=score}
  }
  return record
}
export function returns(cloud,p){
  const [x0,z0,x1,z1]=bounds(p),x=(x0+x1)/2,z=(z0+z1)/2
  const pts=[]
  cloud.strip(x,z,x1-x0+10.2,z1-z0+10.2,0,(a,b,y,t)=>{
    if(t!==2&&t!==6&&t!==1)return
    const u=x+a,v=z+b
    // Set aside roughly 20% of returns to report independent agreement.
    const hold=(Math.round(u*100)*37+Math.round(v*100)*17)%5===0
    pts.push({x:u,z:v,y,roof:t===6,hold})
  })
  return pts
}
export function similarity(points,p,hold){
  let union=0,intersection=0
  for(const q of points)if(q.hold===hold){
    const inside=inRing(q.x,q.z,p)
    if(inside||q.roof)union++
    if(inside&&q.roof)intersection++
  }
  return precision(intersection/(union||1))
}

function displacement(points,p,record){
  if(!record)return
  const fit=registerRoof(p,points)
  if(!fit)return
  const {dx,dz,dr,error}=fit,dist=Math.hypot(dx,dz)
  if(dist<.215||dist>2.52||Math.abs(dr)>.824||error>.422)return
  const target=shift(p,dx,dz)
  const current=overlap(p,record),candidate=overlap(target,record)
  if(candidate<.721||candidate<current-.022)return
  const start=similarity(points,p,false),end=similarity(points,target,false)
  if(end<.542||end<start+.013)return
  return {...fit,target,current:precision(current),candidate:precision(candidate),start,end,
    before:similarity(points,p,true),after:similarity(points,target,true)}
}

function elevation(points,p,dtm){
  const [x,z]=midpoint(p),base=dtm[offset(x,z)]-330
  const sample=points.filter(q=>q.roof&&!q.hold&&inRing(q.x,q.z,p))
  if(sample.length<Math.max(47,1.18*area(p)))return
  const values=sample.map(q=>q.y)
  const [low,mid,high]=[.14,.51,.87].map(t=>round(quantile(values,t)))
  if(low<base+1.864||high>base+82.41)return
  const pitch=high-base<12.914?solvePitch(p,sample,base):undefined
  return {y:[low,mid,high],...pitch}
}

export async function calibrate(source,cache,laser){
  const grid=new Grid(42),cloud=new Cloud(laser,8),dtm=await getElevations(source,'dtm')
  for(const b of buildings(cache))grid.addBox(b,bounds(b.p),1)
  const candidates=footprintSources(join(source,'campus.json')).filter(q=>{
    const n=area(q.p),d=Math.hypot(q.x-center[0],q.z-center[1])
    return n>=19&&n<3620&&d>455&&insideWorld(q.x,q.z,-124)&&measure.has(q.t.building)
  })
  candidates.sort((a,b)=>Math.floor(a.x/214)-Math.floor(b.x/214)||a.z-b.z)
  const results={},report=[]
  for(const q of candidates){
    const {id}=q
    const origin=q.p.slice()
    if(origin[0].every((v,k)=>origin.at(-1)[k]===v))origin.pop()
    const [,u=0,v=0]=changes[id]||[]
    const p=Array.isArray(u)?u:shift(origin,u,v)
    const record=pair(p,grid)
    if(record?.t.YEAR_BUILT_MPAC>2018)continue
    const pts=returns(cloud,p)
    const choice=displacement(pts,p,record)
    const out=choice?.target||p
    const heights=elevation(pts,out,dtm)
    if(!choice&&!heights)continue
    // Bind the correction to its exact source position and area. A
    // geometry change invalidates a stale translation during the next build.
    const row={at:[...rounded(midpoint(p)),round(area(p))]}
    if(choice){
      const {target,...fit}=choice
      row.move=[choice.dx,choice.dz]
      report.push({id,register:record.t.OBJECTID,...fit})
    }
    if(heights)Object.assign(row,heights)
    results[id]=row
  }
  return {results,report}
}
if(import.meta.main){
  const [source,cache,laser,out,audit]=process.argv.slice(2)
  if(!out)throw Error('Pass source, building cache, laser tiles, output and optional report path')
  const {results,report}=await calibrate(source,cache,laser)
  const lines=Object.entries(results).map(([id,v])=>'  "'+id+'":'+JSON.stringify(v))
  writeFileSync(out,'{\n'+lines.join(',\n')+'\n}\n')
  if(audit)writeFileSync(audit,JSON.stringify(report,null,2))
  const average=key=>precision(report.reduce((n,q)=>n+q[key],0)/(report.length||1))
  console.log({roofs:lines.length,moves:report.length,city:[average('current'),average('candidate')],
    heldOut:[average('before'),average('after')],improved:report.filter(q=>q.after>q.before).length})
}
