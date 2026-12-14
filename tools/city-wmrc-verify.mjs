// node tools/city-wmrc-verify.mjs CLOUD_DIR campus.json
// The 2018 flight predates the activity court and Community Pavilion.
// Compare measured roof returns over the parts which were retained.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {Cloud} from './survey/cloud.mjs'
import {renderedTop} from './city-geometry.mjs'
import {Batch} from '../src/mesh.ts'
import {Plan} from '../src/layout.ts'
import {Ground} from '../src/height.ts'
import {segments,distSq,inRing,bounds} from '../src/geo.ts'
import {wmrcWorld,wmrcYaw,wmrcId,wpavId,wmrcPublic,wmrcRing,wpavRing} from '../src/city-wmrc-plan.ts'
import {wmrcSkin} from '../src/city-wmrc-shell.ts'
import {join,dirname} from 'node:path'

export function wmrcTop(l,detail=true){
  const m=new Batch()
  wmrcSkin(m,new Batch(),l,{poster:{sign(){}}},detail)
  const top=renderedTop(m)
  return (x,z)=>top(...wmrcWorld(x,z))
}

function underRoof(p){
  const edges=[...segments(p,true)]
  return (x,z,margin)=>inRing(x,z,p)&&edges.every(([a,b])=>distSq(x,z,a,b)>margin*margin)
}

export function coverage(l,detail=true){
  const p=l.b.id===wmrcId?wmrcRing:wpavRing,inside=underRoof(p)
  const [a,b,c,d]=bounds(p),top=wmrcTop(l,detail)
  const gaps=[]
  let total=0
  for(let x=a+.077;x<c;x+=.271)for(let z=b+.069;z<d;z+=.271){
    if(!inside(x,z,.223))continue
    total++
    if(top(x,z)-l.b.base<3)gaps.push([x,z])
  }
  return {total,gaps}
}

export function roofScan(cloud,l,report){
  const inside=underRoof(wmrcRing),top=wmrcTop(l)
  const groups=new Map()
  cloud.strip(...wmrcWorld(81,111),93,163,wmrcYaw,(u,v,y,t)=>{
    const x=u+81,z=v+111
    if(t!==6||x>=116.1&&z>94||!inside(x,z,.511))return
    const model=top(x,z)
    report?.(x,z,y,model)
    const band=z>93.2?'Arena':x<105&&z<75.65?'Swimplex':z>75&&x<105?'Concourse':'Lobby'
    for(const key of [band,'Total']){
      if(!groups.has(key))groups.set(key,[])
      groups.get(key).push(Math.abs(y-model))
    }
  })
  return Object.fromEntries([...groups].map(([key,a])=>{
    a.sort((x,y)=>x-y)
    const q=p=>+a[Math.floor((a.length-1)*p)].toFixed(3)
    return [key,{samples:a.length,median:q(.5),p90:q(.9),p95:q(.95),worst:q(1)}]
  }))
}
export function source(file){
  const data=JSON.parse(readFileSync(file))
  const bytes=f=>new Uint8Array(readFileSync(join(dirname(file),f))).buffer
  const plan=new Plan(data,new Ground(bytes('ground.bin'),bytes('cover.bin')))
  return [wmrcId,wpavId].map(id=>plan.layouts.find(l=>l.b.id===id&&wmrcPublic(l.b)))
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [dir,file]=process.argv.slice(2)
  const [main,pavilion]=source(file)
  console.table(roofScan(new Cloud(dir),main))
  for(const l of [main,pavilion]){
    const {total,gaps}=coverage(l)
    console.log(l.b.ref,{total,gaps:gaps.length,first:gaps[0]})
  }
}
