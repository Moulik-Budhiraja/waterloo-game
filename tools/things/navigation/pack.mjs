import {packSignals} from '../junction-control-and-signal-timing/pack.mjs'
import {lanes,ports,shortcuts} from './lanes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {buildSync} from 'esbuild'

const cross=(a,b)=>a[0]*b[1]-a[1]*b[0]
const delta=(a,b)=>[a[0]-b[0],a[1]-b[1]]
const length=v=>Math.hypot(...v)
const tile=n=>Math.floor(n/256)
export function partition(streets,signals=[],converted=new Map()){
 const grid=new Map(),segments=[],pages=new Map()
 for(const [row,s] of streets.entries()){
  if(!['foot','approach','steps','bike'].includes(s.type)||s.sky||s.access==='private'||s.foot==='no')continue
  let along=0
  const gate=s.cross?'cross:'+row:undefined
  let signal
  // No third argument is the unbound diagnostic used by the survey.
  if(gate&&converted.has(row)){
   const binding=converted.get(row)
   signal=typeof binding==="number"?[binding,39]:binding
  }
  else if(gate){
   const a=s.p[0],b=s.p.at(-1),angle=Math.atan2(b[0]-a[0],b[1]-a[1])
   let best=19
   for(const h of signals){
    const distance=Math.min(length(delta(a,h.p)),length(delta(b,h.p)))
    if(distance<best&&Math.abs(Math.cos(h.a-angle))>.85){
     best=distance;signal=[h.group,h.offset]
    }
   }
  }
  for(let i=1;i<s.p.length;i++){
   const a=s.p[i-1],b=s.p[i],v=delta(b,a),d=length(v)
   if(!Number.isFinite(d)||!(s.w>0))throw Error('Invalid street '+row)
   if(!d)continue
   const cuts=new Map([[0,a],[1,b]])
   const low=a.map((x,j)=>Math.min(x,b[j])),high=a.map((x,j)=>Math.max(x,b[j]))
   for(let j=0;j<2;j++)for(let n=(tile(low[j])+1)*256;n<high[j];n+=256){
    const t=(n-a[j])/v[j],p=a.map((x,k)=>x+t*v[k]);p[j]=n;cuts.set(t,p)
   }
   const segment={a,v,d,cuts,along,row,i,s,gate,signal}
   segments.push(segment)
   along+=d
   const seen=new Set()
   for(let x=Math.floor(low[0]/16);x<=Math.floor(high[0]/16);x++)
    for(let z=Math.floor(low[1]/16);z<=Math.floor(high[1]/16);z++){
     const key=x+','+z,list=grid.get(key)??[]
     for(const other of list){
      if(seen.has(other)||!!s.bridge!==!!other.s.bridge)continue
      seen.add(other)
      const w=other.v,det=cross(v,w),r=delta(other.a,a)
      if(!det)continue
      const t=cross(r,w)/det,u=cross(r,v)/det
      if(t<0||t>1||u<0||u>1)continue
      const point=cuts.get(t)??other.cuts.get(u)??a.map((q,k)=>q+t*v[k])
      cuts.set(t,point);other.cuts.set(u,point)
     }
     list.push(segment);grid.set(key,list)
    }
  }
 }
 for(const {cuts,d,along,row,i,s,gate,signal} of segments){
  const points=[...cuts].sort(([a],[b])=>a-b)
  for(let n=1;n<points.length;n++){
   const [t,a]=points[n-1],[u,b]=points[n]
   if(length(delta(a,b))<1e-8)continue
   const key=tile((a[0]+b[0])/2)+'_'+tile((a[1]+b[1])/2)
   const list=pages.get(key)??[],start=along+t*d
   list.push({id:['streets',row,i,Math.round(start*1000),n].join(':'),row,start,end:along+u*d,
    a,b,width:s.w,kind:s.type,surface:s.surface,name:s.name,gate,signal,support:'ground',oneWay:s['oneway:foot']==='yes'})
   pages.set(key,list)
  }
 }
 return pages
}
export function pack(root){
 const c=JSON.parse(readFileSync('public/assets/campus.json'))
 const pages=partition(c.streets,c.streetPlan.signals,packSignals(root,c))
 lanes(c,pages);const links=ports(pages,c.tiles)
 for(const k of c.tiles){
  const path=join(root,'assets/things/world-streaming',k+'.json')
  const page=JSON.parse(readFileSync(path))
  page.navigation=pages.get(k)??[]
  page.navigationPorts=links.get(k)??{}
  page.navigationCosts=shortcuts(page.navigation,page.navigationPorts)
  writeFileSync(path,JSON.stringify(page))
 }
 buildSync({entryPoints:['src/things/navigation/worker.ts'],bundle:true,minify:true,target:'es2022',outfile:join(root,'assets/things/navigation/search.js')})
}
