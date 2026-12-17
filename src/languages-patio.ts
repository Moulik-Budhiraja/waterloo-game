import {mlLocal,mlPoint,mlYaw} from './languages-plan.ts'
import {FORMWORK,PAINT,type Batch} from './mesh.ts'
import type {Grade} from './height.ts'
import type {CampusProps} from './site.ts'
import type {Pt} from './geo.ts'

// The sunken patio south-east of Modern Languages and the paved walk above it.
// Outline from the city's August 2023 aerial, checked against spring 2025 and
// 2026. Wall, rail and rack row from inventory 28, 30 and 31, photographs of
// 21 April 2025. Survey: tools/world/findings/fix-model-campus-rack-1.
// Everything is in the frame of languages-plan.ts. The walk lies at lower u.
export const patio={wall:-40.85,face:-30.25,west:15,east:30.25,level:1.1,thick:.4,stub:-36.6} as const
// The surveyed height of Path 1 West, carried level with it to the wall.
export const walkLevel=(u:number,v:number)=>3.03+.0358*(v-14)-.02*(u+46)
const lawn=3.6
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t
function outside(u:number,v:number,y:number){
  const along=ease((v-7.5)/2.5)*(1-ease((v-33.5)/2.5))
  const across=ease((u+46.6)/2)*(1-ease((u+40.6)/2.6))
  const h=mix(y,walkLevel(u,v),along*across)
  // The lawn meets the outer face of the east wall near the height of the walk.
  if(v<patio.east-.5)return h
  return mix(h,Math.max(h,lawn),(1-ease((v-31.6)/3))*ease((u+43)/1.5)*(1-ease((u+30)/2)))
}
const depth=(u:number,v:number)=>Math.min(u-patio.wall,v-patio.west,patio.east-v)
function level(x:number,z:number,y:number){
  const [u,v]=mlLocal(x,z)
  if(u<-46.7||u>-27.9||v<7.4||v>36.1)return y
  // The step down stays inside the thickness of the wall.
  const inner=Math.max(0,Math.min(1,depth(u,v)/.1+.5))
  if(!inner)return outside(u,v,y)
  return mix(outside(u,v,y),mix(patio.level,y,ease((u+30.1)/2)),inner)
}
const corners=[[-46.7,7.4],[-46.7,36.1],[-27.9,7.4],[-27.9,36.1]].map(p=>mlPoint(p[0],p[1]))
export const patioGrade:Grade={
  box:[Math.min(...corners.map(p=>p[0])),Math.min(...corners.map(p=>p[1])),Math.max(...corners.map(p=>p[0])),Math.max(...corners.map(p=>p[1]))],
  at:level,
  fine(x,z){
    const [u,v]=mlLocal(x,z)
    return Math.abs(depth(u,v))<1.7?20:8
  }
}
// Four modules of four hoops, end to end, centred where the 2023 aerial shows
// the row. The inventory has three records for it. All four modules appear in
// the 2023 and 2026 aerials and in the photographs.
export const patioRow:[number,number,number,number[]][]=[[],[1],[],[1]].map((taken,i)=>
  [...mlPoint(-41.79,22.53+(i-1.5)*3.22),mlYaw-Math.PI/2,taken])

const inWalk=(u:number,v:number)=>u>-46.2&&u<-41&&v>11.5&&v<30.5+Math.max(0,-41.2-u)*1.7||u>=-41&&u<-30.6&&v>13.3&&v<=15
const inCourt=(u:number,v:number)=>u>patio.wall&&u<patio.face+.3&&v>patio.west&&v<patio.east
// Two planted beds: a square one by the wall and the corner under the tree.
const planted=(u:number,v:number)=>u<-36.9&&v>17.6&&v<20.9||u<-34.2&&v>25
export function onPatio(x:number,z:number){
  if(Math.abs(x+40)>26||Math.abs(z-146)>26)return false
  const [u,v]=mlLocal(x,z)
  return inWalk(u,v)||inCourt(u,v)&&!planted(u,v)
}
const f=(n:number)=>n.toFixed(4)
const [ox,oz]=mlPoint(0,0),across=mlPoint(1,0),along=mlPoint(0,1)
export const patioPaving=`
vec2 languages=p-vec2(${f(ox)},${f(oz)});
languages=vec2(dot(languages,vec2(${f(across[0]-ox)},${f(across[1]-oz)})),dot(languages,vec2(${f(along[0]-ox)},${f(along[1]-oz)})));
if(languages.x>-47.&&languages.x<-29.&&languages.y>11.&&languages.y<40.){
  float u=languages.x,v=languages.y,aa=max(.012,fwidth(p.x)+fwidth(p.y));
  float end=30.5+max(0.,-41.2-u)*1.7;
  float walkPart=smoothstep(-46.2,-45.6,u)*(1.-step(-40.85,u))*smoothstep(11.5,12.5,v)*(1.-smoothstep(end-aa,end+aa,v));
  walkPart=max(walkPart,step(-40.86,u)*(1.-smoothstep(-31.,-30.6,u))*step(13.3,v)*step(v,15.));
  float yardPart=step(-40.85,u)*step(15.,v)*step(v,30.25);
  float square=smoothstep(17.6-aa,17.6+aa,v)*(1.-smoothstep(20.9-aa,20.9+aa,v))*(1.-smoothstep(-36.9-aa,-36.9+aa,u));
  float corner=smoothstep(25.-aa,25.+aa,v)*(1.-smoothstep(-34.2-aa,-34.2+aa,u));
  float bed=max(square,corner);
  float cover=max(walkPart,yardPart);
  r*=1.-cover;g=yardPart>0.?1.-bed:mix(g,1.,walkPart);b*=1.-cover;
}
`
// Board formed concrete with one long groove, and a dark steel rail on short
// posts. Heights are read from attachment 377 against the 1.02 m hoops.
const concrete=0xaaa69a,cap=0xb5b1a4,dark=0x2e2a28
const wallTop=.54,railTop=1.02
type Run={a:Pt,b:Pt,top:(u:number,v:number)=>number,side:1|-1}
const end=patio.thick/2
const stair=(u:number,v:number)=>walkLevel(patio.wall,v)-1.5*ease((u-patio.wall-.4)/(patio.stub-patio.wall))
export const patioWalls:Run[]=[
  {a:[patio.wall,patio.west-end],b:[patio.wall,patio.east+end],top:walkLevel,side:1},
  {a:[patio.wall+end,patio.east],b:[patio.face-.1,patio.east],top:()=>lawn,side:-1},
  {a:[patio.wall+end,patio.west],b:[patio.stub,patio.west],top:stair,side:1}
]
export function patioWall(m:Batch){
  for(const {a,b,top,side} of patioWalls){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]),t:Pt=[(b[0]-a[0])/d,(b[1]-a[1])/d],q:Pt=[t[1],-t[0]]
    const at=(s:number,w:number,h:number):[number,number,number]=>{
      const u=a[0]+t[0]*s,v=a[1]+t[1]*s,[x,z]=mlPoint(u+q[0]*w,v+q[1]*w)
      return [x,top(u,v)+h,z]
    }
    // A bar of rectangular section that follows the fall of the walk.
    const bar=(s:number,e:number,w:number,W:number,low:(s:number)=>number,h:number,c:number,kind:number)=>{
      const P=(s:number,w:number,up:boolean)=>at(s,w,up?h:low(s))
      const A=P(s,w,false),B=P(e,w,false),C=P(e,w,true),D=P(s,w,true),E=P(s,W,false),F=P(e,W,false),G=P(e,W,true),H=P(s,W,true)
      for(const [i,j,k,l] of [[A,B,C,D],[F,E,H,G],[D,C,G,H],[B,A,E,F],[E,A,D,H],[B,F,G,C]] as const)m.quad(i,j,k,l,c,kind)
    }
    const n=Math.max(1,Math.ceil(d/1.45)),foot=(s:number)=>patio.level-.2-top(a[0]+t[0]*s,a[1]+t[1]*s)
    const off=side*.06
    for(let i=0;i<n;i++){
      const s=d*i/n,e=d*(i+1)/n
      bar(s,e,-end+.018,end-.018,foot,wallTop-.2,concrete,FORMWORK)
      bar(s,e,-end+.045,end-.045,()=>wallTop-.2,wallTop-.175,concrete,FORMWORK)
      bar(s,e,-end,end,()=>wallTop-.175,wallTop,cap,FORMWORK)
      bar(s,e,off-.032,off+.032,()=>railTop-.235,railTop,dark,PAINT)
    }
    for(let i=0;i<n;i++){
      const s=Math.min(d-.3,Math.max(.3,d*(i+.5)/n))
      bar(s-.025,s+.025,off-.025,off+.025,()=>wallTop-.02,railTop-.22,dark,PAINT)
    }
  }
}
export function patioSite(site:CampusProps){
  const {outdoor}=site.physics
  for(const {a,b,top} of patioWalls){
    const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/3)
    for(let i=0;i<n;i++){
      const at=(k:number):Pt=>[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],p=at(i),q=at(i+1)
      outdoor.line(mlPoint(...p),mlPoint(...q),end,patio.level-.2,Math.max(top(...p),top(...q))+railTop,false)
    }
  }
  const [x,z]=mlPoint(-36,22.6)
  site.add(x,z,m=>patioWall(m))
}
