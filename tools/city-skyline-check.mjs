// node tools/city-skyline-check.mjs <laser directory> <campus.json> <report.json> [previous campus.json]
// Compare every direction at the same scale. Evaluate height on a regular
// grid because point density varies by flight line and vertical walls can
// have more returns than the flat roof above them. Keep gaps in both
// directions, including buildings developed after the 2018 flight.
import {readFileSync,writeFileSync} from 'node:fs'
import {Cloud,quantile} from './survey/cloud.mjs'
import {atPoint} from './city-verify.mjs'
import {insideWorld,bounds,inRing,midpoint,CENTER} from '../src/geo.ts'

import {reach} from './city-region.mjs'

const range=reach+100,width=2*range,length=width*width
const [cx,cz]=CENTER
const x0=Math.floor(cx)-range,z0=Math.floor(cz)-range
const direction=['N','NE','E','SE','S','SW','W','NW']
const round=x=>+x.toFixed(3)
const divide=(a,b)=>b?round(a/b):null
const contains=(p,x,z)=>inRing(x,z,p.p)&&!p.holes?.some(h=>inRing(x,z,h))
const sector=(x,z)=>direction[(Math.round(Math.atan2(x-cx,cz-z)*4/Math.PI)+8)%8]
const disk=(x,z)=>Math.hypot(x-cx,z-cz)

export function surveyGrid(cloud){
  const count=new Uint16Array(length),heights=new Float32Array(length).fill(-Infinity)
  cloud.forEach((x,z,y,type)=>{
    if(type!==6&&type!==2)return
    const i=Math.floor(x)-x0,j=Math.floor(z)-z0
    if(i<0||j<0||i>=width||j>=width)return
    const k=width*j+i
    count[k]++
    if(type===6&&y>heights[k])heights[k]=y
  })
  return {count,heights}
}

function render(blocks){
  const roof=new Float32Array(length).fill(-Infinity),index=new Int32Array(length).fill(-1)
  for(const [n,b] of blocks.entries()){
    const [l,t,r,f]=bounds(b.p)
    for(let z=Math.max(z0,Math.floor(t));z<f&&z<z0+width;z++){
      for(let x=Math.max(x0,Math.floor(l));x<r&&x<x0+width;x++){
        if(!contains(b,x+.5,z+.5))continue
        const h=b.base+atPoint(b,x+.5,z+.5)[0],k=(z-z0)*width+x-x0
        if(h>roof[k]){roof[k]=h;index[k]=n}
      }
    }
  }
  return {roof,index}
}

function row(){
  return {floor:0,observed:0,common:0,modelled:0,unknown:0,error:0,signed:0,close:0}
}
function record(q,isRoof,isModel,difference){
  if(isRoof)q.observed++
  if(isModel)q.modelled++
  if(!isRoof&&!isModel)q.floor++
  if(!isRoof||!isModel)return
  q.common++
  q.error+=Math.abs(difference)
  q.signed+=difference
  if(Math.abs(difference)<1)q.close++
}
function scores(q){
  return {observed:q.observed,modelled:q.modelled,both:q.common,unknown:q.unknown,
    iou:divide(q.common,q.observed+q.modelled-q.common),coverage:divide(q.common,q.modelled),
    error:divide(q.error,q.common),bias:divide(q.signed,q.common),withinOne:divide(q.close,q.common)}
}

export function compareGrid({count,heights},blocks){
  const {roof,index}=render(blocks)
  const sectors={},summary=row(),perBlock=blocks.map(()=>({...row(),y:[],d:[]})),gaps=new Map()
  for(let k=0;k<length;k++){
    const n=index[k],model=n>=0,observed=Number.isFinite(heights[k])
    if(!model&&!observed)continue
    const x=x0+.5+k%width,z=z0+.5+Math.floor(k/width),radius=disk(x,z)
    if(!insideWorld(x,z,-100))continue
    const playable=insideWorld(x,z)
    const label=(radius<450?'core':radius<750?'middle':playable?'outer':'skyline')+' '+sector(x,z)
    const s=sectors[label]??=row(),b=perBlock[n]
    // A single isolated vertical-wall hit provides no reliable roof
    // height. Ground returns count as real evidence of an empty cell.
    if(count[k]<2){
      if(model){b.unknown++;s.unknown++;if(playable)summary.unknown++}
      continue
    }
    const d=roof[k]-heights[k]
    if(playable)record(summary,observed,model,d)
    record(s,observed,model,d)
    if(model){
      record(b,observed,true,d)
      if(observed){b.y.push(heights[k]-blocks[n].base);b.d.push(d)}
    }else{
      const key=Math.floor(x/16)+','+Math.floor(z/16)
      const v=gaps.get(key)||{x:0,z:0,n:0}
      v.x+=x;v.z+=z;v.n++;gaps.set(key,v)
    }
  }
  const results=[]
  for(const [n,b] of blocks.entries()){
    const q=perBlock[n]
    if(!q.modelled&&!q.unknown)continue
    const [x,z]=midpoint(b.p),radius=disk(x,z)
    const s=scores(q),delta=round(quantile(q.d,.5))
    results.push({id:b.id,ref:b.ref||b.name||'',type:b.city?.style||b.kind,city:!!b.city,
      x:round(x),z:round(z),radius:round(radius),sector:sector(x,z),height:b.h,...s,
      medianBias:delta,p90:round(quantile(q.d.map(Math.abs),.9)),
      laser:[.1,.5,.9,.97].map(t=>round(quantile(q.y,t))),
      checkDate:s.coverage===null||s.coverage<.38||Math.abs(delta)>Math.max(7,b.h*.39)})
  }
  return {summary:scores(summary),sectors:Object.fromEntries(Object.entries(sectors).sort().map(([k,v])=>[k,scores(v)])),
    blocks:results,gaps:[...gaps.values()].filter(g=>g.n>=20).sort((a,b)=>b.n-a.n).map(g=>
      [round(g.x/g.n),round(g.z/g.n),g.n,round(disk(g.x/g.n,g.z/g.n))])}
}

if(import.meta.main){
  const [folder,current,path,previous]=process.argv.slice(2)
  if(!path)throw Error('Supply a laser directory, map and output filename')
  const grid=surveyGrid(new Cloud(folder,2)),out={}
  for(const [revision,file] of Object.entries({current,previous}))if(file){
    const report=compareGrid(grid,JSON.parse(readFileSync(file)).blocks)
    out[revision]=report
    console.log(revision,report.summary)
    console.table(Object.fromEntries(Object.entries(report.sectors).filter(([k])=>k.startsWith('outer'))))
  }
  writeFileSync(path,JSON.stringify(out)+'\n')
}
