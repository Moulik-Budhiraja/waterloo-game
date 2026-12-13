// Compare the shipped meshes and physics to the original document. Use
// the common coordinate transform, but never import the wall compiler
// from the running model to infer where a wall should be.
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {mkdirSync,readdirSync,readFileSync,writeFileSync,existsSync} from 'node:fs'
import {sheets} from './placements.mjs'
import {draft} from './draft.mjs'
import {sectorDoors as swings} from './eng-doors.mjs'
import {comparePlan,residuals} from '../health-check.mjs'
import {where,interior} from '../../tests/world.mjs'
import {local} from '../../src/geo.ts'
import {storeys} from '../../src/levels.ts'
const load=f=>JSON.parse(readFileSync(f))
const round=v=>Number.isFinite(v)?+v.toFixed(3):null
const mean=(v,n)=>n?round(v/n):null
const pct=s=>s==null?'-':(100*s).toFixed(1)

export function cut(g,m,h,base=0){
  // Intersect every triangle with a horizontal plane. A full-depth mesh
  // with no collision primitive or a misplaced window is still detected.
  const {indices:f,positions:v}=m
  g.beginPath()
  g.lineWidth=.071
  for(let i=0;i<f.length;i+=3){
    const a=f[i]*3,b=f[i+1]*3,c=f[i+2]*3
    const A=v[a+1]+base<h,B=v[b+1]+base<h,C=v[c+1]+base<h
    if(A===B&&B===C)continue
    const p=A===B?c:A===C?b:a,u=A===B?a:A===C?a:b,j=A===B?b:c
    const t=(h-base-v[p+1])/(v[u+1]-v[p+1]),r=(h-base-v[p+1])/(v[j+1]-v[p+1])
    g.moveTo(v[p]+(v[u]-v[p])*t,v[p+2]+(v[u+2]-v[p+2])*t)
    g.lineTo(v[p]+(v[j]-v[p])*r,v[p+2]+(v[j+2]-v[p+2])*r)
  }
  g.stroke()
}
export function crossSections(room,doors,{raster,drawing,world,core,dist,w,h,px,metres}){
  const mesh=raster(g=>{cut(g,room.m,1.84);cut(g,room.glass,1.84)})
  const err=new Uint8Array(w*h)
  let d=0,p=0,m=0,miss=0,extra=0,solidAir=0,ghost=0
  // Count the walls seen, missing and added on screen separately from
  // the route model. Dark cabinet fronts and closed doors may legitimately
  // be additional surfaces, so preserve localized exceptions for review.
  for(let i=0;i<core.length;i++){
    if(!core[i])continue
    if(drawing[i]){
      d++
      if(!dist.some(j=>mesh[i+j]))miss++
    }
    if(mesh[i]){
      m++
      if(!dist.some(j=>drawing[i+j]))extra++
      if(!dist.some(j=>world[i+j])){ghost++;err[i]=2}
    }
    if(world[i]){
      p++
      if(!dist.some(j=>mesh[i+j])){solidAir++;err[i]=1}
    }
  }
  const at=metres(0,0)
  const hits=(mask,p)=>!!mask[Math.round((p[0]-at[0])*px)+w*Math.round((p[1]-at[1])*px)]
  const breaks=[]
  let open=0,closed=0,disagree=0
  for(const [x,z,k,width,,,yaw=0] of doors){
    if(!room.inside(x,z,.54))continue
    // Sample a 44 cm wide slice across each plotted leaf. A door may
    // legitimately be closed. An apparently open one must also let the
    // player through. Keep candidates with incompatible results.
    let visual=0,collision=0
    for(let j=-2;j<=2;j++){
      let a=0,b=0
      for(let u=-6;u<=6;u++){
        const p=local(x,z,yaw,k?u/12:j*.11,k?j*.11:u/12)
        a|=hits(mesh,p);b|=hits(world,p)
      }
      visual+=a;collision+=b
    }
    if(collision<=1&&visual<=1)open++
    else if(collision>1&&visual>1)closed++
    else disagree++
    if(collision>1||visual>1)breaks.push({p:[round(x),round(z)],collision,visual,width})
  }
  return {meshRecall:mean(d-miss,d),meshPrecision:mean(m-extra,m),invisible:mean(solidAir,p),permeable:mean(ghost,m),
    doors:{open,closed,disagree,breaks},mismatch:residuals(err,w,h,metres).map(v=>({kind:v.kind==='missing'?'invisible':'permeable',p:v.p.map(round),area:round(v.area/(px*px))}))}
}
export function pages(source,stacks,query=[]){
  const jobs=[]
  for(const file of readdirSync(source).filter(f=>f.endsWith('.pdf'))){
    const key=file.slice(0,-4),[code,t]=key.split('-')
    const staged=Object.entries(sheets).flatMap(([name,lines])=>lines.filter(a=>a[1]===key).map(([n,,...b])=>({name,n,b})))
    if(query.length&&!query.includes(code)&&!query.includes(key)&&!staged.some(({name})=>query.includes(name)))continue
    if(staged.length){
      for(const job of staged)if(!query.length||query.includes(code)||query.includes(key)||query.includes(job.name))jobs.push({key,...job,registered:true})
      continue
    }
    const f=join(stacks,code+'.json'),sf=join(stacks,code+'-stats.json')
    const b=existsSync(f)?load(f)[key]:undefined,stats=existsSync(sf)?load(sf)[key]:undefined
    const name=code==='E7'?'PSE':code,n=t==='B1'||t==='LL'?0:/^\d+$/.test(t)?+t:undefined
    jobs.push({key,name,n,b,stats,registered:false})
  }
  return jobs
}
export function score(job,source,output){
  const {key,name,n,b,stats}=job
  const l=where(name)
  const report={key,name,n,registered:job.registered,flags:stats?.flags.slice()||[]}
  if(!l||!l.b.visit)return {...report,reason:'no walk-in model'}
  if(!b)return {...report,reason:'unregistered drawing'}
  if(n===undefined||!storeys(l).includes(n))return {...report,reason:'no matching level'}
  const r=interior(l,n)
  const drawing=draft(join(source,key+'.pdf'))
  // Health has two auxiliary construction axes. Its meshes are brought
  // back into the unrotated expansion grid before each comparison.
  const hall=name==='BMH'||name==='LHI'
  const frame=hall?[...b.slice(0,3),0]:b
  const doors=hall?swings(drawing,b).map(([x,z,...q])=>[...local(0,0,b[3]*Math.PI*.5,x,z),...q,b[3]*Math.PI*.5]):swings(drawing,b)
  const weights=name==='EV1'&&n<3?[.24,.36]:(name==='HLTH'&&[2,4].includes(n)||stats?.cover<=1.65)?[.72]:[]
  const diff=comparePlan(r,drawing,frame,{weights,output,key:key+(name!==key.split('-')[0]?'-'+name:''),detail:m=>crossSections(r,doors,m)})
  const {defects,mismatch,headHeight,precision,meshPrecision,meshRecall,permeable,invisible,drawn,built}=diff
  if(weights.length)report.flags.push('outlined walls')
  if(drawn<150)report.flags.push('no ink')
  if(stats?.quality!=null&&stats.quality<85)report.flags.push('check registration')
  return {...report,drawn:round(drawn/144),built:round(built/144),physicsRecall:round(headHeight),physicsPrecision:round(precision),
    meshRecall,meshPrecision,permeable,invisible,doors:diff.doors,
    defects:defects.map(d=>({kind:d.kind,p:d.p.map(round),area:round(d.area)})),mismatch}
}
export function audit(source,stacks,output,keys=[]){
  mkdirSync(output,{recursive:true})
  const jobs=pages(source,stacks,keys),report=[]
  for(const job of jobs){
    const r=score(job,source,process.env.MAPS==='0'?undefined:output)
    report.push(r)
    console.log(r.key,r.name,r.reason??[pct(r.physicsRecall),pct(r.physicsPrecision),pct(r.meshRecall),pct(r.meshPrecision),
      r.doors.open+'/'+r.doors.closed+'/'+r.doors.disagree,r.registered?'placed':'estimate',r.flags.join(',')].join(' '))
  }
  writeFileSync(join(output,'audit.json'),JSON.stringify(report))
  const unique=new Set(report.map(j=>j.key)),matched=new Set(report.filter(r=>!r.reason).map(r=>r.key))
  console.log('Compared',matched.size,'of',unique.size,'drawings. Columns show physics and visual recall/precision within 25 cm, then open/closed/disputed doors.')
  return report
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const [,,source,stacks,output,...keys]=process.argv
  if(!source||!stacks||!output)throw Error('Supply plotted drawings, floor transforms and output folder')
  audit(source,stacks,output,keys)
}
