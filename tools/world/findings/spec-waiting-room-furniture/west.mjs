// Check first survey hits against sit-anywhere, then search connected lobby floor.
import {site,phys,labels} from '../../../../tests/world.mjs'
import {officeSeats} from '../../../../src/west-office-lobby.ts'
import {officePoint,officeSill} from '../../../../src/west-office-plan.ts'
import {seats,approaches} from '../../../survey/seat-check.mjs'
import {siteSupport} from '../../../../src/things/sit-anywhere/site.ts'
import {route} from '../../../../src/things/sit-anywhere/bench.ts'
import {Walker} from '../../../../src/physics.ts'
import {Interiors} from '../../../../src/interiors.ts'
import {Chase} from '../../../../src/camera.ts'
import {Life} from '../../../../src/life.ts'

const rooms=new Interiors(phys,labels),p=new Walker(),c=new Chase(),life=new Life()
const old=phys.walkY
phys.walkY=officeSill
const clear=(x,z)=>!phys.blocked(x,phys.height(x,z)+.14,z,.299,1.56)&&!phys.wet(x,z)
const todo=[[0,0]],seen=new Set(['0/0']),points=[]
for(const [i,j] of todo){
 const [x,z]=officePoint(10+i*.05,2+j*.05)
 points.push([x,z])
 for(const [a,b] of [[i+1,j],[i-1,j],[i,j+1],[i,j-1]]){
  const key=a+'/'+b
  if(a< -100||a>40||b< -105||b>36||seen.has(key))continue
  seen.add(key)
  if(clear(...officePoint(10+a*.05,2+b*.05)))todo.push([a,b])
 }
}
for(const [u,v] of officeSeats){
 const [X,Z]=officePoint(u,v)
 const q=seats.find(q=>Math.hypot(q.x-X,q.z-Z)<.001)
 const [hit]=approaches([q])
 const check=([x,z])=>{
  const yaw=Math.atan2(x-X,z-Z)
  p.teleport(x,phys.height(x,z),z,yaw)
  c.place(yaw,.16)
  if(life.offer(p,c,rooms,site,{selected:[]})?.point!==q)return 'selector'
  siteSupport(q,p,phys)
  const plan=route(q,p,phys)
  if(!plan||!plan.walkable(p,plan.stance))return 'stance'
  if(!plan.bend())return 'bend'
  return 'ok'
 }
 const d=([x,z])=>Math.hypot(x-X,z-Z)
 const hits=points.filter(a=>d(a)<=q.radius&&check(a)==='ok')
 const best=hits.sort((a,b)=>Math.abs(d(a)-.9)-Math.abs(d(b)-.9))[0]
 console.log(JSON.stringify({X,Z,original:check(hit.approach),hits:hits.length,
   go:best&&[...best,Math.atan2(best[0]-X,best[1]-Z),.16]}))
}
phys.walkY=old
