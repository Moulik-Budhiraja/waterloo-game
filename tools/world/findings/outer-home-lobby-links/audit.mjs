import {inventory} from '../release-expanded-city-approaches/inventory.mjs'
import {ground,phys,plan,data} from '../../../../tests/world.mjs'
import {CENTER,edgeRadius,distSq,local} from '../../../../src/geo.ts'
import {Walker} from '../../../../src/physics.ts'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const rows=inventory().filter(t=>t.newlyIncluded&&t.type!=='garage')
const round=n=>+n.toFixed(3),distance=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
const margin=(x,z)=>edgeRadius(x,z)-distance([x,z],CENTER)
const blocked=(x,z,r=.3)=>phys.blocked(x,ground.at(x,z)+.14,z,r,1.56)
const open=(x,z)=>margin(x,z)>=0&&!blocked(x,z)&&!phys.wet(x,z)
const paved=(x,z)=>[3,4,5].includes(ground.surface(x,z))
const dirs=[[1,0],[0,1],[-1,0],[0,-1]]
function flood([x,z],valid,neighbors=dirs,cap=800){
 const start=[Math.floor(x*2)/2+.25,Math.floor(z*2)/2+.25]
 const q=[],seen=new Set()
 function visit(a,b){
  const key=a*65536+b
  if(seen.has(key))return
  seen.add(key)
  if(valid(a,b))q.push([a,b])
 }
 visit(...start)
 for(let i=0;i<q.length&&q.length<cap;i++)
  for(const [a,b] of neighbors)visit(q[i][0]+a*.5,q[i][1]+b*.5)
 return Math.min(cap,q.length)*.25
}
const strict=(x,z)=>paved(x,z)&&open(x,z)
for(let t of rows){
 const [x,z]=t.point
 const e=plan.layouts.find(l=>l.b.id===t.id).edges.toSorted((a,b)=>distSq(x,z,a.a,a.b)-distSq(x,z,b.a,b.b))[0]
 t.stop=local(x,z,e.yaw,0,.55).map(round)
 t.seed=t.stop
 t.permissiveM2=flood(t.seed,(x,z)=>ground.surface(x,z)!==1,dirs.concat([[1,1],[1,-1],[-1,1],[-1,-1]]))
 t.coverM2=flood(t.seed,paved)
 t.accessM2=flood(t.seed,strict)
 t.limit=round(margin(...t.stop))
 t.free=open(...t.stop)
 t.stopSurface=ground.surface(...t.stop)
 t.wall=blocked(x,z)
 t.samples=[.35,.7].map(d=>local(x,z,e.yaw,0,d))
}
const lerp=([a,b],[x,z],t)=>[a+(x-a)*t,b+(z-b)*t]
function clear(p,q,ok=open){
 const n=Math.ceil(distance(p,q)*20)
 for(let i=0;i<=n;i++)if(!ok(...lerp(p,q,i/(n||1))))return false
 return true
}
// Search only cardinal neighbours. Compress only across swept, free chords.
function leg(start,target,ok=open){
 if(clear(start,target,ok))return [target]
 const q=[start],parent=new Map([[String(start),null]])
 let best=start
 for(let i=0;i<q.length&&i<30000;i++){
  const p=q[i]
  if(distance(p,target)<distance(best,target))best=p
  if(distance(p,target)<1&&clear(p,target,ok)){best=p;break}
  for(const [a,b] of dirs){
   const t=[p[0]+a*.5,p[1]+b*.5]
   if(parent.has(String(t))||!ok(...t)||!ok(...lerp(p,t,.5)))continue
   parent.set(String(t),p);q.push(t)
  }
 }
 let path=[]
 if(clear(best,target,ok))path.push(target)
 for(let p=best;p;p=parent.get(String(p)))path.push(p)
 path.reverse()
 const result=[]
 for(let i=0;i<path.length-1;){
  let j=path.length-1
  while(j>i&&!clear(path[i],path[j],ok))j--
  assert(j>i);result.push(path[j]);i=j
 }
 return result
}
const specs=JSON.parse(readFileSync(new URL('routes.json',import.meta.url)))
const tiles=new Map()
async function paint(x,z){
 const i=Math.floor(x/256),j=Math.floor(z/256),key=i+'_'+j
 if(!tiles.has(key)){
  const g=createCanvas(1540,1540).getContext('2d')
  g.drawImage(await loadImage('public/assets/land/'+key+'.png'),0,0)
  tiles.set(key,g.getImageData(0,0,1540,1540).data)
 }
 const k=4*((2+Math.floor((z-j*256)*6))*1540+2+Math.floor((x-i*256)*6))
 const [r,v,b,a]=tiles.get(key).subarray(k,k+4)
 return a>=185&&(v>202?b<=180&&r<=197:r>208?b<=124:b>204)
}
async function survey(route){
 let length=0,painted=0,mismatch=0,wall=50,limit=Infinity,segments=[],paintRuns=[]
 for(let i=1;i<route.length;i++){
  const p=route[i-1],q=route[i],d=distance(p,q),n=Math.ceil(d*30)
  assert(clear(p,q))
  for(let j=0;j<n;j++){
   const [x,z]=lerp(p,q,(j+.5)/n),s=ground.surface(x,z),hard=await paint(x,z)
   if(paintRuns.at(-1)?.hard!==hard)paintRuns.push({hard,from:lerp(p,q,j/n).map(round),m:0})
   paintRuns.at(-1).m+=d/n
   paintRuns.at(-1).to=lerp(p,q,(j+1)/n).map(round)
   length+=d/n
   if(hard)painted+=d/n
   if(hard!==paved(x,z))mismatch+=d/n
   limit=Math.min(limit,margin(x,z))
   for(const e of phys.walls.grid.around(x,z,Math.min(12,wall+1)))
    wall=Math.min(wall,Math.sqrt(distSq(x,z,e.a,e.b))-e.r)
   if(segments.at(-1)?.surface!==s)segments.push({surface:s,from:lerp(p,q,j/n).map(round),m:0})
   segments.at(-1).m+=d/n
   segments.at(-1).to=lerp(p,q,(j+1)/n).map(round)
  }
 }
 for(const s of [...segments,...paintRuns])s.m=round(s.m)
 return {length:round(length),painted:round(painted),mismatch:round(mismatch),wall:round(wall),limit:round(limit),paintRuns,segments}
}
function replay(route){
 const w=new Walker(),[x,z]=route[0]
 w.teleport(x,phys.height(x,z),z,0)
 function go(p){
  let n=Math.ceil(60*(distance([w.x,w.z],p)/1.8+1))
  while(n-->0&&distance([w.x,w.z],p)>.055){
   w.tick(1/60,{forward:1,right:0},Math.atan2(w.x-p[0],w.z-p[1]),phys)
   assert(margin(w.x,w.z)>-1e-5&&w.grounded&&Math.abs(w.y-ground.at(w.x,w.z))<.015)
  }
  return distance([w.x,w.z],p)<.06
 }
 for(const p of route.slice(1))assert(go(p),'stopped '+[w.x,w.z]+' toward '+p)
 return [w.x,w.z].map(round)
}
for(const t of rows)t.paint=await Promise.all(t.samples.map(p=>paint(...p)))
function attempt(p,q){
 const w=new Walker()
 w.teleport(p[0],phys.height(...p),p[1],0)
 for(let i=0;i<180;i++){
  w.tick(1/60,{forward:1,right:0},Math.atan2(w.x-q[0],w.z-q[1]),phys)
  assert(margin(w.x,w.z)>-1e-5)
 }
 const end=[w.x,w.z]
 assert(distance(end,q)>.1&&Math.abs(margin(...end))<.001)
 for(let i=0;i<180&&distance([w.x,w.z],p)>.055;i++){
  w.tick(1/60,{forward:1,right:0},Math.atan2(w.x-p[0],w.z-p[1]),phys)
  assert(margin(w.x,w.z)>-1e-5)
 }
 assert(distance([w.x,w.z],p)<.06)
 return {end:end.map(round),limit:round(margin(...end)),miss:round(distance(end,q))}
}
const routes=[]
for(const [id,name,...via] of specs){
 const t=rows.find(r=>r.id===id)
 let route=[via[0]]
 const rootArea=flood(via[0],strict)
 assert(strict(...via[0])&&rootArea>=100,String(id))
 assert(t.wall&&!open(...t.point))
 const ways=[]
 for(const s of data.streets)if(['road','foot','service','aisle','driveway','bike','steps'].includes(s.type))
  for(let i=1;i<s.p.length;i++)ways.push({type:s.type,name:s.name,m:round(Math.sqrt(distSq(...t.point,s.p[i-1],s.p[i])))})
 ways.sort((a,b)=>a.m-b.m)
 for(const p of [...via.slice(1),...(t.free?[t.stop]:[])]){
  route.push(...leg(route.at(-1),p))
  assert(distance(route.at(-1),p)<.01)
 }
 const out=replay(route),back=replay(route.toReversed())
 const m=await survey(route)
 console.error(id,t.coverM2,t.accessM2,m.length,m.painted,m.wall,m.limit,JSON.stringify(route))
 const failed=t.free?undefined:attempt(route.at(-1),t.stop)
 if(!t.free)assert(!clear(route.at(-1),t.stop)&&t.limit<0)
 routes.push({id,name,rootArea,nearest:ways[0],route,out,back,failed,...m})
}
// A continuous road-to-stop centreline fails after an in-memory cross cut.
const control=routes.find(t=>t.id===222401115).route
assert(clear(...control,strict))
assert(!clear(...control,(x,z)=>strict(x,z)&&Math.abs(z-966)>.3))
assert(!clear(...control,(x,z)=>open(x,z)&&Math.abs(z-966)>.3))
assert(!clear(...control,(x,z)=>open(x,z)&&z<970))
const corner=(x,z)=>x===z&&x>=0&&x<1
assert.equal(flood([.25,.25],corner),.25)
assert.equal(flood([.25,.25],corner,dirs.concat([[1,1]])),.5)
assert(!clear([.25,.25],[.75,.75],(x,z)=>Math.hypot(x-.5,z-.5)>.3))
assert.equal(rows.filter(t=>!t.path).length,3)
assert(rows.every(t=>t.paint.every(Boolean)&&t.wall))
assert.deepEqual(rows.filter(t=>t.permissiveM2<200).map(t=>t.id).sort(),specs.slice(0,11).map(t=>t[0]).sort())
assert(rows.filter(t=>!t.free).every(t=>t.limit<0))
assert.equal(routes.filter(t=>t.failed).length,2)
assert(routes.slice(0,11).every(r=>r.segments.some(s=>s.surface===1)))
assert(routes.slice(11,14).every(r=>r.length===r.painted))
console.error('PASS control, paint cut, wall, boundary, corner and bidirectional replays')
console.log(JSON.stringify({rows,routes}))
