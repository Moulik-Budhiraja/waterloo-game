// node tools/streets-power-check.mjs <laser folder> <campus.json> [report.json] [prior.json]
// Measure every conductor, including minor branches and service drops.
// Match the middle of the spans rather than the poles themselves. A second
// pass 4 m beside the line checks how often canopies and roof edges would
// give the same result by accident.
import {readFileSync,writeFileSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {Cloud,quantile} from './survey/cloud.mjs'
import {Ground} from '../src/height.ts'
import {insideWorld,Grid,bounds,local} from '../src/geo.ts'
import {distribution,conductors} from '../src/streets-power.ts'

const rnd=n=>Math.round(n*1000)/1000
const inside=p=>insideWorld(...p)
const at=(x,z)=>x+','+z

function samples(file,ground,grid){
  const plan=JSON.parse(readFileSync(file)).streetPlan
  const {spans}=distribution(plan)
  const styles=new Map()
  for(const [index,kind] of plan.supplies||[])for(const [x,z] of plan.cables[index])styles.set(at(x,z),kind)
  const list=[]
  for(const span of spans){
    const {a,b,d}=span
    if(!(inside(a)&&inside(b))||d<7)continue
    const yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    const kind=styles.get(at(...a))||'legacy'
    // The previous renderer used a single layout and parallel offsets
    // at both ends, regardless of pole type.
    const lines=kind!=='legacy'?conductors(span):
      [[-.547,14.905],[.547,14.905],[-.547,13.884],[.547,13.884],[.547,12.704],[0,9.607],[0,7.687]].map(([v,h])=>({
        a:local(...a,yaw,0,v),b:local(...b,yaw,0,v),h,k:h,sag:Math.min(.917,.000364*d*d)
      }))
    const n=Math.max(1,Math.ceil((d-4)/4))
    const row={a,b,kind,n,wires:lines.length,errors:[]}
    list.push(row)
    for(const {a:p,b:q,h,k,sag} of lines){
      const [x,z]=p,dx=q[0]-x,dz=q[1]-z,w=Math.hypot(dx,dz)
      const y=ground.at(...a)+h,dy=ground.at(...b)+k-y
      const errors=new Float32Array(n*2).fill(3)
      row.errors.push(errors)
      const item={x,z,y,dx,dz,dy,w,sag,n,errors}
      grid.addBox(item,bounds([p,q]),6)
    }
  }
  return list
}

function analyse(cloud,grid){
  cloud.forEach((x,z,y,type)=>{
    if(type!==1)return
    const candidates=grid.at(x,z)
    if(!candidates)return
    for(const item of candidates){
      const {dx,dz,dy,w,n,sag,errors}=item
      const u=x-item.x,v=z-item.z
      const along=(u*dx+v*dz)/w
      if(along<=2||along>=w-2)continue
      const perp=(dx*v-dz*u)/w
      const shift=perp>2
      const lateral=perp-(shift?4:0)
      if(Math.abs(lateral)>1.51)continue
      const t=along/w
      const i=Math.min(n-1,Math.floor((along-2)*n/(w-4)))+(shift?n:0)
      const height=y-(item.y+t*dy-4*t*(1-t)*sag)
      const error=height*height+lateral*lateral
      if(error<errors[i]*errors[i])errors[i]=Math.sqrt(error)
    }
  })
}

function report(list){
  const metrics=rows=>{
    const hits=[],ctrl=[]
    for(const {errors,n} of rows)for(const e of errors){
      hits.push(...e.subarray(0,n))
      ctrl.push(...e.subarray(n))
    }
    const close=a=>a.filter(x=>x<.928).length
    return {spans:rows.length,bins:hits.length,matched:close(hits),rate:rnd(close(hits)/hits.length),control:rnd(close(ctrl)/ctrl.length),median:rnd(quantile(hits))}
  }
  const kinds={}
  for(const k of new Set(list.map(r=>r.kind)))kinds[k]=metrics(list.filter(r=>r.kind===k))
  const details=list.map(({a,b,kind},i)=>({a,b,kind,...metrics([list[i]])}))
  return {...metrics(list),kinds,details}
}

export function comparePower(folder,file,prior){
  const grid=new Grid(13)
  const b=readFileSync(join(dirname(file),'ground.bin'))
  const ground=new Ground(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength))
  const now=samples(file,ground,grid)
  const old=prior&&samples(prior,ground,grid)
  analyse(new Cloud(folder),grid)
  return {current:report(now),previous:old&&report(old)}
}
if(import.meta.main){
  const [folder,file,out,prior]=process.argv.slice(2)
  const r=comparePower(folder,file,prior)
  if(out)writeFileSync(out,JSON.stringify(r,null,2)+'\n')
  const {kinds,details,...current}=r.current
  console.table({current,...kinds,...r.previous?.kinds})
}
