import {local,clamp} from './geo.ts'
import type {Grade} from './height.ts'
import type {Bounds} from './physics.ts'
import {lettering} from './graduate-lettering.ts'
import {Batch,WOOD,STONE,STEEL} from './mesh.ts'

// Entrance frames on edges 2 and 0. The mapped wood/stone change is 3.5 m
// from the east door. The individual rises are inferred from the surveyed hill.
const front=[94.780916,29.41426,2.212511] as const
const rear=[82.6455,36.8545,-.938731] as const
const top=7.315,end=12.45
const breaks=[0,1.85,2.18,2.51,2.84,3.17,3.5,7.35,8.27,9.19,10.11,11.03,11.95,end]
const tread=(i:number)=>top-.15*i
const deck=(u:number)=>top+.045*Math.max(0,u-1.55)
const half=(v:number)=>v<1.7?1.64:1.2
function coords(x:number,z:number,[a,b,yaw]:readonly number[]){
  return local(0,0,-yaw,x-a,z-b)
}
export function graduateFloor(x:number,z:number){
  if(x<79||x>106||z<20||z>44)return
  const [u,v]=coords(x,z,front)
  if(v>=0&&v<end&&Math.abs(u)<=half(v)){
    return tread(breaks.findIndex(d=>d>v)-1)
  }
  const [a,b]=coords(x,z,rear)
  if(a>=-2.1&&a<=5.75&&b>=0&&b<=2.25)return deck(a)
}

export function graduateCover(x:number,z:number){
  if(x<77||x>109||z<17||z>45)return
  if(graduateFloor(x,z)!==undefined)return 4
  const [u,v]=coords(x,z,front)
  if(v>3.65&&v<12.2&&Math.abs(u)<3.6)return 1
}

// Recess the dirt beneath the boards and risers. Feather back to the
// survey at the sides and meet the lower walk at the last tread.
export const graduateGrade:Grade={
  box:[77,18,109,46],fine:()=>16,
  at(x,z,y){
    const [u,v]=coords(x,z,front)
    if(v>-.5&&v<end+1){
      const w=clamp((3.95-Math.abs(u))/2.6,0,1)*clamp(2*v+1,0,1)*clamp(end+1-v,0,1)
      const bed=Math.max(tread(breaks.length-2)-.012,
        Math.min(y,top-.10-.15*clamp((v-1.52)/.33,0,6)-.15*clamp((v-6.43)/.92,0,6)))
      return y+w*(bed-y)
    }
    const [a,b]=coords(x,z,rear)
    const w=clamp(Math.min(a+3,6.65-a,b+.9,3.15-b)/.8,0,1)
    return y+w*(deck(a)-.008-y)
  }
}
// Keep the original junction mask beyond the lower landing.
export const graduateMask=`
if(p.x>92. && p.x<109. && p.y>17. && p.y<33.){
  vec2 delta=p-vec2(${front[0]},${front[1]});
  vec2 axis=vec2(${Math.sin(front[2])},${Math.cos(front[2])});
  float d=dot(delta,axis),u=abs(dot(delta,vec2(axis.y,-axis.x)));
  float edge=1.2+.55*smoothstep(12.2,14.7,d);
  float trim=smoothstep(1.65,3.65,d)*(1.-smoothstep(13.,14.65,d))
    *smoothstep(edge-.055,edge+.035,u)*(1.-smoothstep(3.6,4.1,u));
  g*=1.-trim;
  b*=1.-trim;
}
`
const oak=0x956644
export function graduateRails(bounds:Bounds){
  for(const s of [-1,1]){
    bounds.line(local(...front,s*1.14,1.76),local(...front,s*1.14,3.51),.058,6.3,8.31)
  }
  bounds.line(local(...front,1.44,3.65),local(...front,3.48,3.65),.05,6.25,8.16)
  bounds.line(local(...rear,-2,2.18),local(...rear,5.71,2.18),.055,7,8.51)
}
export function graduateSteps(m:Batch,near:boolean){
  m.frame(front[0],0,front[1],front[2],()=>{
    for(let i=0;i<breaks.length-1;i++){
      const a=breaks[i],b=breaks[i+1],y=tread(i),wood=i<6
      m.box(0,y-.24,(a+b)/2,2.4,.48,b-a,wood?oak:0xbeb7aa,wood?WOOD:STONE)
      if(wood){
        if(!i)for(const s of [-1,1])m.box(1.42*s,y-.24,.85,.44,.48,1.7,oak,WOOD)
        const n=Math.round((b-a)/.15)
        for(let j=1;j<=n;j++){
          const d=a+(b-a)*j/n-.004
          m.box(0,y+.0005,d,2*half(d),.001,.007,0x58412f)
        }
      }else m.face(0,y-.021,b+.001,2.4,.042,0x948e85,STONE)
    }
    for(const s of [-1,1]){
      const x=s*1.14
      for(let i=0;i<=12;i++){
        const d=1.76+i*1.75/12,y=top-.9*i/12,w=i%6?.055:.106
        m.box(x,y+.4,d,w,1.12,w,oak,WOOD)
      }
      for(const h of [.11,.96])
        m.tube([x,top+h,1.76],[x,top+h-.9,3.51],.073,.073,oak,4,WOOD)
    }
    for(const x of [1.49,3.43])m.box(x,7.15,3.65,.062,1.94,.062,0x332f29,STEEL)
    m.box(2.46,7.94,3.65,2.1,.39,.09,0x332f29)
    m.face(2.46,7.94,3.698,2.02,.32,0xfaf7ed)
    if(near){
      const vertex=(x:number,y:number):[number,number,number]=>[2.46+x/1000,7.94+y/1000,3.702]
      for(const [a,b,c,d,e,f] of lettering)m.tri(vertex(a,b),vertex(c,d),vertex(e,f),0x23201e)
    }
  })
  m.frame(rear[0],0,rear[1],rear[2],()=>{
    for(const [start,stop,n] of [[-2.1,1.55,24],[1.55,5.75,28]]){
      for(let i=0;i<n;i++){
        const a=start+(stop-start)*i/n,b=start+(stop-start)*(i+1)/n
        const y=deck(a),t=deck(b)
        m.quad([a,y,0],[a,y,2.25],[b,t,2.25],[b,t,0],i%3?oak:0x9d704d,WOOD)
        m.box((a+b)/2,(y+t)/2-.075,1.125,b-a,.14,2.25,0x73543d,WOOD)
      }
    }
    for(let i=0;i<=6;i++){
      const x=-2+i*1.285
      m.box(x,deck(x)+.45,2.18,.095,1.05,.095,oak,WOOD)
    }
    for(const h of [.19,.56,.96])for(const [a,b] of [[-2,1.55],[1.55,5.71]])
      m.tube([a,deck(a)+h,2.18],[b,deck(b)+h,2.18],.059,.059,oak,4,WOOD)
  })
}

// Survey inputs used by the ground compiler.
export const groundSurvey={front,rear,end}
