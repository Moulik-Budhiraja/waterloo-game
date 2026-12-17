// Find a continuous, walkable route through each part of the new band.
// Use actual physics in both directions. Routes are inputs to fieldwork,
// never a claim that the surrounding block matches real imagery.
import {CENTER,insideWorld} from '../../src/geo.ts'
import {landing} from '../../src/travel.ts'
import {data,plan,phys} from '../../tests/world.mjs'
import {writeFileSync} from 'node:fs'

function band([x,z]){
 const [a,b]=[x-CENTER[0],z-CENTER[1]]
 const angle=Math.atan2(b,a)
 return Math.hypot(a,b)-1200-320*Math.max(0,Math.cos(angle-.376))**22
}
function walk(points){
 let [x,z]=points[0],step=0
 for(const [a,b] of points.slice(1)){
  const y=plan.floor(x,z)
  const [u,v]=phys.move(x,z,y,a-x,b-z)
  if(Math.hypot(u-a,v-b)>.005||phys.wet(u,v)||phys.blocked(u,y+.14,v))return
  step=Math.max(step,Math.abs(plan.floor(u,v)-y))
  if(step>.10)return
  x=u;z=v
 }
 return step
}
const routes=[]
for(const {p,type,name} of data.streets){
 if(!['foot','bike','road'].includes(type)||type==='road'&&!name)continue
 for(let i=1;i<p.length;i++){
  const [a,b]=[p[i-1],p[i]].sort((a,b)=>band(a)-band(b))
  if(band(a)>0||band(b)<6)continue
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])
  const path=[]
  for(let d=0;d<=length;d+=.25){
   const q=a.map((v,k)=>v+(b[k]-v)*d/length)
   if(band(q)<-4)continue
   if(!insideWorld(...q,4))break
   path.push(q)
  }
  if(!path.length||band(path.at(-1))<5||band(path[0])>=0)continue
  const out=walk(path),back=walk([...path].reverse())
  if(out===undefined||back===undefined)continue
  const [x,z]=path.at(-1)
  if(landing(phys,x,z)?.offset!==0)continue
  const closest=data.streets.filter(s=>s.name&&s.type==='road').map(s=>[s.name,Math.min(...s.p.map(([u,v])=>Math.hypot(u-x,v-z)))]).sort((a,b)=>a[1]-b[1])[0]
  const area=Math.floor((Math.atan2(z-CENTER[1],x-CENTER[0])+Math.PI)*16/Math.PI)%32
  const round=pt=>pt.map(v=>+v.toFixed(3))
  routes.push({area,name:name||'Path near '+closest[0],type,start:round(path[0]),end:round(path.at(-1)),samples:path.length,stepMm:Math.ceil(1000*Math.max(out,back))})
 }
}
routes.sort((a,b)=>a.area-b.area||Number(a.type==='road')-Number(b.type==='road')||b.samples-a.samples)
writeFileSync(new URL('reach.json',import.meta.url),JSON.stringify(routes,null,1)+'\n')
console.log(routes.length,'walkable crossings in',new Set(routes.map(q=>q.area)).size,'directions')
