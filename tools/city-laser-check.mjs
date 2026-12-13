// Repeat the check against returns set aside by city-laser.mjs. Also score
// roof-line contrast on a separate flight to expose changes since 2018.
// node tools/city-laser-check.mjs <laser> <images> <campus.json> <report.json> [flight] [older campus.json]
import {readFileSync,writeFileSync} from 'node:fs'
import {Cloud,quantile} from './survey/cloud.mjs'
import {returns,similarity} from './city-laser.mjs'
import {atPoint} from './city-verify.mjs'
import {inRing,midpoint} from '../src/geo.ts'
import {center} from './elevation.mjs'
import {registered} from './city-profiles.mjs'
import {Atlas} from './streets-source.mjs'
import {edgeAgreement} from './city-align.mjs'
import laser from './city-laser.json' with {type:'json'}

const round=n=>+n.toFixed(4)
const area=p=>Math.hypot(...midpoint(p).map((v,i)=>v-center[i]))
const mean=v=>round(v.reduce((sum,n)=>sum+n,0)/(v.length||1))
const summary=v=>({count:v.length,median:round(quantile(v,.5)),mean:mean(v),p90:round(quantile(v,.9))})
const comparisons=(rows,a,b)=>({count:rows.length,before:mean(rows.map(q=>q[a])),after:mean(rows.map(q=>q[b])),
  improved:rows.filter(q=>q[b]>q[a]).length})
const home=new Set(['home','terrace','garage'])
const read=file=>JSON.parse(readFileSync(file)).blocks

export async function checkLaser(folder,atlas,blocks,original=[]){
  const before=new Map(original.map(b=>[b.id,b]))
  const cloud=new Cloud(folder,8)
  const rows=[],moved=[]
  for(const b of blocks)if(b.city)b.xz=midpoint(b.p)
  const list=blocks.filter(b=>b.city&&area(b.p)<=1000&&!b.visit&&!b.lifted&&laser[b.id])
  list.sort((a,b)=>Math.floor(a.xz[0]/214)-Math.floor(b.xz[0]/214)||a.xz[1]-b.xz[1])
  for(const b of list){
    const {id,p}=b,row=laser[id],active=registered(p,row,row.move)
    if(!active)continue
    const samples=returns(cloud,p)
    if(row.move){
      const [u,v]=row.move
      const source=p.map(([x,z])=>[x-u,z-v])
      const edge=await edgeAgreement(atlas,source,p)
      moved.push({id,previous:similarity(samples,source,true),current:similarity(samples,p,true),
        raw:edge.before,contrast:edge.after})
    }
    const small=home.has(b.city.style)
    if(!small&&!['co-op','old','office','apartments','midrise','lester'].includes(b.city.style))continue
    if(!row.y||Math.abs(b.base+b.h-row.y[1])>5.1)continue
    const old=before.get(id)
    const gaps=[],prev=[]
    for(const {roof,x,z,y,hold} of samples){
      if(!roof||!hold||!inRing(x,z,p)||b.holes?.some(h=>inRing(x,z,h)))continue
      gaps.push(Math.abs(b.base+atPoint(b,x,z)[0]-y))
      if(old)prev.push(Math.abs(old.base+atPoint(old,x,z)[0]-y))
    }
    if(gaps.length<24)continue
    rows.push({id,small,wing:!!b.city.wing,n:gaps.length,median:round(quantile(gaps,.5)),mean:mean(gaps),
      p90:round(quantile(gaps,.9)),previous:prev.length?mean(prev):undefined})
  }
  const stats=q=>({sites:q.length,points:q.reduce((n,r)=>n+r.n,0),
    error:summary(q.map(r=>r.mean)),median:summary(q.map(r=>r.median)),p90:summary(q.map(r=>r.p90)),
    previous:summary(q.map(r=>r.previous).filter(Number.isFinite))})
  const result={shifts:comparisons(moved,'previous','current'),aerial:comparisons(moved,'raw','contrast'),
    all:stats(rows),homes:stats(rows.filter(q=>q.small)),stepped:stats(rows.filter(q=>q.wing)),rows,moved}
  return result
}
if(import.meta.main){
  const [folder,images,input,output,flight,base]=process.argv.slice(2)
  if(!output)throw Error('Supply laser tile and image directories, built map, output report and optional flight and baseline')
  const result=await checkLaser(folder,new Atlas(images,Number(flight||44),4),read(input),base?read(base):undefined)
  writeFileSync(output,JSON.stringify(result,null,2))
  console.log('Held out',result.shifts,'Aerial',result.aerial)
  for(const name of ['all','homes','stepped']){
    const q=result[name]
    console.log(name,q.sites,q.points,'median',q.median.median,'mean',q.error.mean,'previous',q.previous.mean)
  }
}
