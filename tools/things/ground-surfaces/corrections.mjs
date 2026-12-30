// Promote local shader-only patches to physical claims. Printed masks, studs,
// rain, panel treatment and courses stay in their original metric frames.
import {local,smooth,clamp} from '../../../src/geo.ts'
import {groundSurvey as dietz} from '../../../src/dietz-corner.ts'
import {groundSurvey as pommel} from '../../../src/pommel-corner.ts'
import {groundSurvey as larch} from '../../../src/larch-entrance.ts'
import {groundSurvey as oldPost} from '../../../src/old-post-apron.ts'
import {groundSurvey as amos} from '../../../src/amos-entrance.ts'
import {groundSurvey as roslin} from '../../../src/roslin-corner.ts'
import {groundSurvey as graduate} from '../../../src/graduate-steps.ts'
import {groundSurvey as rack} from '../../../src/rack-paving.ts'
import {groundSurvey as languages,patio} from '../../../src/languages-patio.ts'
import {groundSurvey as tc,corner,court,strip} from '../../../src/tatham-court.ts'
import {mlPoint} from '../../../src/languages-plan.ts'
import {earthWorld} from '../../../src/eng-east-plan.ts'
import {busway} from '../../../src/rail-line.ts'

function clip(p,distance){
 const r=[]
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length],u=distance(...a),v=distance(...b)
  if(u>=0)r.push(a)
  if(u*v<0)r.push(a.map((q,j)=>q+(b[j]-q)*u/(u-v)))
 }
 return r
}
const rect=(a,b,c,d)=>[[a,b],[a,d],[c,d],[c,b]]
const transform=(p,f)=>p.map(([x,z])=>f(x,z))
export function corrections(add){
 for(const [name,source] of Object.entries({dietz,pommel,larch,oldPost,amos,roslin})){
  for(const [k,p] of Object.entries(source))add(name+'-'+k,p,/road|street/i.test(k)?5:3,74)
 }
 const princess=(u,v)=>[1409.005+.5667*u+.824*v,376.06+.824*u-.5667*v]
 add('princess-walk',transform(rect(-3.95,-1.15,3.95,1.15),princess),3,74)
 add('princess-road',transform(rect(-2.56,-1.15,2.56,1.15),princess),5,75)
 const entrance=(u,v)=>[464.13+u*.4544-v*.891,-689.85+u*.891+v*.4544]
 add('lester',transform(rect(-31.95,-.1,31.95,2.32),entrance),3,74)
 add('lester-entry',transform(rect(-3,2.32,3,5.9),entrance),3,74)
 add('graduate-lawn',transform(rect(-3.6,3.65,3.6,12.2),(u,v)=>local(...graduate.front,u,v)),1,74)
 add('graduate-front',transform([...rect(-1.64,0,1.64,1.7).slice(0,2),...rect(-1.2,1.7,1.2,graduate.end),[1.64,1.7],[1.64,0]],(u,v)=>local(...graduate.front,u,v)),4,75)
 add('graduate-rear',transform(rect(-2.1,0,5.75,2.25),(u,v)=>local(...graduate.rear,u,v)),4,75)
 const [x,z]=rack.start,[a,b]=rack.lane
 const bay=(u,v)=>[x+u*a+v*b,z+u*b-v*a]
 const edge=clip(rack.edge.concat([[rack.edge.at(-1)[0],rack.curb],[-1,rack.curb]]),u=>u-1.14)
 add('rack',transform(edge,bay),4,74)
 const g=rack.glass
 add('physics-glass',transform(rect(g.a,g.near,g.b,g.far),earthWorld),4,74)
 add('physics-border',transform(rect(g.edge,g.far-.13,g.b,g.far),earthWorld),3,75)
 let bare=rect(-46,30.46,-37,37)
 for(const [a,b,x,z] of languages.worn)bare=clip(bare,(u,v)=>(a-u)*x+(b-v)*z)
 add('languages-worn',transform(bare,mlPoint),2,73)
 add('languages-walk',transform([[-46.2,11.5],[-46.2,39],[-41.2,30.5],[-40.85,30.5],[-40.85,15],[-30.6,15],[-30.6,13.3],[-40.85,13.3],[-40.85,11.5]],mlPoint),4,74)
 add('languages-yard',transform(rect(patio.wall,patio.west,patio.face+.3,patio.east),mlPoint),4,74)
 add('languages-bed',transform(rect(patio.wall,17.6,-36.9,20.9),mlPoint),1,75)
 add('languages-tree',transform(rect(patio.wall,25,-34.2,patio.east),mlPoint),1,75)
 const project=axis=>(x,z)=>(x-corner[0])*axis[0]+(z-corner[1])*axis[1]
 const east=project(tc.eastIn),north=project(tc.northIn)
 const inner=d=>clip(clip(court,(x,z)=>east(x,z)-d),(x,z)=>north(x,z)-d)
 add('tatham-court',court,4,62)
 add('tatham-walk',inner(0),3,63)
 add('tatham-lawn',inner(strip.width),1,64)
 const [[dx,dz],[u,v]]=tc.door
 add('tatham-hedge',clip(court,(x,z)=>(z-dz)*(u-dx)-(x-dx)*(v-dz)),1,64)
 add('tatham-north',clip(clip(court,north),(x,z)=>project(tc.north)(x,z)-strip.north),1,64)
 add('tatham-verge',clip(clip(court,(x,z)=>tc.verge[1]-east(x,z)),(x,z)=>project(tc.east)(x,z)-tc.verge[0]),1,64)
 // Follow the rail chord and the east exit through the original shader's
 // half-coverage boundaries. Sample the two short smooth flares densely.
 const rows=(name,start,end,step,edges,codes)=>{
  const n=Math.ceil((end-start)/step)
  const points=Array.from({length:n+1},(_,i)=>{
   const u=start+(end-start)*i/n
   return edges(u).map(v=>busway.world(u,v))
  })
  for(const [i,code] of codes.entries())add(name+'-'+i,[...points.map(r=>r[i]),...points.map(r=>r[i+1]).reverse()],code,72)
 }
 rows('ion',-65.5,-36.75,.125,u=>{
  const t=clamp((u+63.7)/8.7,0,1)
  const island=v=>smooth(-51,-47.8,u-.113*(v-11))*(1-smooth(-37,-35,u-.113*(v-11)))
  return [3.95+.43*t-.85*island(4),6.42+1.59*t,14.22+.72*t-.338*smooth(-49.3,-39,u),18.75+1.64*island(19)]
 },[3,5,3])
 add('ion-ramp',transform(rect(-43.98,16.5,-40.34,33),(u,v)=>busway.world(u+.113*(v-11),v)),3,73)
 rows('bus-lane',-33,213,.75,u=>[3.585,14.602+4.392*clamp((u+7.294)/10.952,0,1)+.587*smooth(69,101,u)],[5])
 rows('bus-sidewalk',-37.75,-5,.5,()=>[7.92,14.58,18.405],[5,3])
 rows('bus-east',198.28,226,.2,u=>[3.53+2.93*smooth(198.56,208,u),6.46,14.25,19.58-5.33*smooth(204,219,u)],[3,5,3])
}
