// node tools/city-perimeter-check.mjs <laser directory> <aerial cache> <current map> <output> [baseline map]
// Score the walk on each side of Albert independently of the older city
// inventory. Concrete is wider and lighter than an overhead line or paint
// stripe. Test the full central band, including shadows and crossings.
// A parallel duplicate over the verge is a second prediction, not a hit.
import {readFileSync,writeFileSync} from 'node:fs'
import {Cloud,quantile} from './survey/cloud.mjs'
import {returns} from './city-laser.mjs'
import {atPoint} from './city-verify.mjs'
import {Atlas} from './streets-source.mjs'
import {surveyGuide} from './streets-survey.mjs'
import {inRing,local,segments,lerp} from '../src/geo.ts'
import {ALBERT_222,ALBERT_228} from '../src/city-albert-plan.ts'

const round=x=>+x.toFixed(4)
const mean=q=>q.reduce((s,x)=>s+x,0)/Math.max(q.length,1)

function roofs(cloud,map){
  const report=[]
  for(const id of [ALBERT_222,ALBERT_228]){
    const b=map.blocks.find(b=>b.id===id)
    const residuals=[],cells=new Map()
    let union=0,both=0
    for(const {roof,x,z,y,hold} of returns(cloud,b.p)){
      if(!roof||!hold||!inRing(x,z,b.p))continue
      const actual=y-b.base,model=atPoint(b,x,z)[0]
      if(actual>24||model>24)union++
      if(actual>24&&model>24)both++
      residuals.push(Math.abs(model-actual))
      // Oblique flight lines hit the vertical walls too. Retain those
      // returns in the raw score, and report a second elevation score
      // using the upper envelope on a one-metre grid.
      const cell=4096*Math.floor(x)+Math.floor(z)
      if(!cells.has(cell)||actual>cells.get(cell).actual)cells.set(cell,{actual,model})
    }
    if(union===0)throw Error('No upper roof returns at '+id)
    const envelope=[...cells.values()].map(({model,actual})=>Math.abs(actual-model))
    report.push({id,samples:residuals.length,towerOverlap:round(both/union),
      meanError:round(mean(residuals)),medianError:round(quantile(residuals,.5)),
      withinOneMetre:round(mean(residuals.map(v=>v<1))),
      cells:envelope.length,upperError:round(mean(envelope)),
      upperWithinOne:round(mean(envelope.map(v=>v<1)))})
  }
  return report
}
const guide=surveyGuide('albert')
function lines(map){
  const result=[]
  for(const road of map.streets)if(road.type==='foot'&&!road.sky){
    for(const [a,b] of segments(road.p)){
      const [s,u]=guide.nearest(...a),[t,v]=guide.nearest(...b)
      if(Math.abs(u)>25||Math.abs(v)>25||Math.abs(s-t)<.57||Math.abs(u-v)>Math.abs(s-t)*2.08)continue
      result.push({s,t,u,v})
    }
  }
  return result
}
async function walks(atlas,maps){
  const output=maps.map(()=>({west:new Map(),east:new Map()}))
  for(let from=405;from<725;from+=20){
    const {x,z,yaw}=guide.frame(from+10)
    const {data,width,height}=await atlas.crop(x,z,24,42,yaw,10)
    const value=(s,v)=>{
      const [x1,z1]=guide.at(s,v),[a,b]=local(0,0,-yaw,x1-x,z1-z)
      const j=(Math.floor(height/2+10*b)*width+Math.floor(width/2+10*a))*4
      return (data[j]*.3+data[j+1]*.5+data[j+2]*.2)
    }
    const score=(s,v)=>{
      const strip=d=>mean([-.34,-.18,0,.18,.34].map(k=>mean([-.29,0,.29].map(t=>value(s+t,v+d+k)))))
      return strip(0)-(strip(-2.03)+strip(2.03))*.5
    }
    for(const [i,paths] of maps.entries())for(let s=from+.5;s<from+20;s++){
      for(const {s:a,t:b,u,v} of paths){
        if((s-a)*(s-b)>0)continue
        const y=lerp(u,v,(s-a)/(b-a))
        if(y< -13.75||y>15.65||Math.abs(y)<3.61)continue
        const row=output[i][y>0?'west':'east']
        if(!row.has(s))row.set(s,[])
        row.get(s).push(score(s,y))
      }
    }
  }
  return output.map(bands=>Object.fromEntries(Object.entries(bands).map(([side,values])=>{
    const samples=[...values.values()].flat()
    return [side,{metres:values.size,duplicate:samples.length-values.size,
      meanContrast:round(mean(samples)),positive:round(mean(samples.map(n=>n>6)))}]
  })))
}

export async function perimeter(cloudDir,cache,maps){
  const cloud=new Cloud(cloudDir,6)
  const stats=maps.map(map=>({roofs:roofs(cloud,map),walks:{}}))
  const paths=maps.map(lines)
  for(const layer of [42,43,44]){
    const values=await walks(new Atlas(cache,layer,4),paths)
    stats.forEach((q,i)=>q.walks[layer]=values[i])
  }
  return stats
}
if(import.meta.main){
  const [folder,cache,file,out,baseline]=process.argv.slice(2)
  if(!out)throw Error('Supply laser and aerial directories, the generated map and a report filename')
  const read=f=>JSON.parse(readFileSync(f))
  const maps=[file,baseline].filter(Boolean).map(read)
  const [current,previous]=await perimeter(folder,cache,maps)
  for(const [revision,q] of Object.entries({current,previous}))if(q){
    console.log(revision)
    console.table(q.roofs)
    for(const side of ['west','east'])console.table(Object.values(q.walks).map(r=>r[side]))
  }
  writeFileSync(out,JSON.stringify({current,previous},null,2))
}
