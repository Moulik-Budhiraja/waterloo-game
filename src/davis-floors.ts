import {bounds,boxRing,inRing,local,type Pt,type Ring} from './geo.ts'
import {CARPET,LIGHT,PAINT,PANEL,PLASTER,STEEL,STONE,TILE} from './mesh.ts'
import {dcElevations,davisPit,hallZ,hallMid} from './davis-plan.ts'
import {edgeFrame,strips} from './layout.ts'
import {flight} from './stairs.ts'
import {half,pi,ink,ivory} from './furniture.ts'
import type {Room} from './room.ts'

const cream=0xc3c6c2,yellow=0xf4ba1d,crimson=0xaa2039,navy=0x15334b
const rect=(a:number,b:number,c:number,d:number)=>boxRing((a+c)/2,(b+d)/2,c-a,d-b,0)
const main=rect(7.771,-47.642,36.176,-37.23)
const passages=[rect(1.751,-66.491,4.777,-44.113),rect(1.751,-42.389,4.777,-37.362),rect(39.051,-66.491,42.077,-44.113),rect(39.051,-42.389,42.077,-37.362)]
const studies=[rect(1.171,-33.35,5.146,-4.591),rect(38.772,-33.35,42.691,-4.591),rect(1.171,-2.391,5.146,29.763),rect(38.772,-2.391,42.691,29.763)]
const voids=[main,...passages,...studies]
const liftCourt=rect(21.817,84.627,32.658,90.016)
type Ramp={from:Pt,to:Pt,w:number,floor:number,well?:Ring}
const stairs:Ramp[]=[
  {from:[.697,-28.179],to:[7.788,-28.179],w:1.42,floor:0},
  {from:[43.085,-28.113],to:[35.969,-28.113],w:1.42,floor:0}
]
for(const x of [2.684,41.144]){
  const n=x>30?2:0
  stairs.push(
    {from:[x,-51.545],to:[x,-44.113],w:1.575,floor:1,well:passages[n]},
    {from:[x,-42.389],to:[x,-35.337],w:1.575,floor:2,well:passages[n+1]},
    {from:[x,-76.838],to:[x,-69.347],w:1.575,floor:1}
  )
}
const stairHole=(s:Ramp)=>Math.abs(s.to[0]-s.from[0])>1?rect(Math.min(s.from[0],s.to[0]),s.to[1]-s.w*.5-.083,Math.max(s.from[0],s.to[0]),s.to[1]+s.w*.5+.083):rect(s.from[0]-s.w*.5-.079,s.from[1],s.to[0]+s.w*.5+.079,s.to[1])
const upperVoids=voids.map(t=>{
  const i=passages.indexOf(t)
  if(i===1||i===3)return t.map(([x,z])=>[x,z>-40?-35.337:z] as Pt)
  return t
})
function outline(p:Ring,n:number,cim:boolean):Ring{
  if(n<=1)return p
  if(cim)return [p[0],p[1],p[2],p[3],p[8],p[9]]
  const z=n===2?-17.631:-6.645
  return [p[0],p[1],[55.513,z],[43.043,z],...p.slice(11,24),[.673,z],[-11.259,z],...(n===2?p.slice(34):p.slice(36))]
}
function wells(n:number,cim:boolean){
  if(cim)return n===2?[liftCourt]:[]
  if(n===2)return voids
  return n===3?upperVoids:[]
}
const cutouts=(n:number,cim:boolean)=>cim?wells(n,true):n===1?[...stairs.slice(0,2).map(stairHole),davisPit(-1),davisPit(1)]:n===2?[...voids,...stairs.filter(s=>s.floor===1&&!s.well).map(stairHole)]:wells(n,false)

export function davisRail(r:Room,x:number,z:number,w:number,a=0,fascia=true,solid=true,glass=false){
  if(w<.02)return
  const m=r.m
  m.frame(x,0,z,a,()=>{
    if(fascia){
      m.box(0,-.249,0,w+.014,.501,.206,0xc0bfb4,65)
      m.box(0,-.511,0,w+.031,.089,.25,cream,STEEL)
      m.box(0,-.007,0,w+.04,.087,.259,crimson,PAINT)
      m.box(0,.061,0,w+.01,.041,.202,0x374049)
    }
    m.tube([-w/2,1.145,0],[w/2,1.145,0],.047,.047,yellow,9,PAINT)
    const n=Math.ceil(w/(glass?1.369:2.516))
    for(let j=0;j<=n;j++){
      const u=w*(j/n-.5)
      m.post(u,0,0,1.149,.035,yellow,8,.034,PAINT)
      m.post(u,0,0,.142,.054,0x34363a,6,.053,PAINT)
    }
    for(const h of [.14,1.036])m.box(0,h,.013,w,.032,.039,ink)
    if(glass)r.glass.face(x,.576,z,w,1.033,0xb9c4d7,0,a)
    else{
      const bars=Math.ceil(w/.142)
      for(let i=1;i<bars;i++)m.box(w*(i/bars-.5),.596,.008,.022,.932,.022,navy,PAINT)
    }
  })
  if(solid)r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0),.077,1.194)
}

function border(r:Room,hole:Ring){
  const {m,level}=r
  for(const {x,z,length:w,yaw:a} of edgeFrame(hole)){
    const steps=stairs.filter(q=>q.well&&Math.abs(x-q.to[0])<1.003&&(
      q.floor+1===level&&Math.abs(q.to[1]-z)<.076||q.floor===level&&Math.abs(q.from[1]-z)<.076))
    if(hole===main&&z<-47.61){
      // The blue wall of meeting rooms over the Fishbowl faces the clock.
      r.wall([x-w/2,z],[x+w/2,z])
      const end=level===2?1.316:.697,top=level===2?2.616:3.228
      m.box(x,(end-.594)*.5,z,w+.06,end+.594,.461,0x1d6398,63)
      m.box(x,-.33,z+.219,w+.1,.455,.126,0xc1c4c6,STEEL)
      m.box(x,-.051,z+.26,w+.1,.081,.082,crimson,PAINT)
      m.box(x,(r.h+top)*.5,z,w+.03,r.h-top+.21,.334,0x245999,PAINT)
      r.glass.face(x,(end+top)/2,z+.141,w,top-end,0x677782)
      for(let i=-9;i<=9;i++){
        m.box(x+i*w/19,(end+top)*.5,z+.145,.057,top-end+.096,.112,navy)
        m.box(x+i*w/19,level===2?2.915:1.045,z+.202,w/19,.636,.083,level===2?0x1b5888:0xb1c2cb,level===2?63:STEEL)
      }
      for(const y of [end,top])m.box(x,y,z+.161,w,.087,.114,navy)
      continue
    }
    if(steps.length){
      const s=steps[0],u=s.to[0]
      for(const end of [-1,1]){
        const edge=x+end*w*.5,stop=u+end*(s.w*.5+.084)
        if((edge-stop)*end>0)davisRail(r,(edge+stop)/2,z,Math.abs(edge-stop))
      }
      continue
    }
    if(hole===main&&z> -37.6&&level===3){
      // Third floor has an enclosed office overlooking the main hall.
      r.divider(x,z,w,0,cream,NaN,true)
      m.box(x,-.221,z,w,.464,.264,cream,65)
      continue
    }
    if(studies.includes(hole)&&level===3&&(x<1.232||x>42.676)){
      r.divider(x,z,w,a,cream,NaN,true)
      m.box(x,-.244,z,w,.492,.236,cream,65,a)
      continue
    }
    davisRail(r,x,z,w,a,true,true,hole===main)
    if((hole===main||studies.includes(hole))&&w>4.981){
      m.frame(x,0,z,a,()=>{
        const n=Math.ceil(w/3.5)
        for(let i=0;i<n;i++){
          const u=(i+.5)*w/n-w/2
          m.box(u,-.609,0,2.33,.076,.171,0xc0b994,STEEL)
          m.box(u,-.658,0,2.231,.028,.106,0xffeed0,LIGHT)
        }
      })
    }
  }
}

function steps(r:Room){
  for(const s of stairs){
    const {level}=r,up=level===s.floor
    if(!up&&level!==s.floor+1)continue
    const {from,to,w}=s,rise=dcElevations[s.floor+1]-dcElevations[s.floor]
    const a=Math.atan2(from[1]-to[1],to[0]-from[0])
    flight(r,{from,to,width:w,lower:s.floor,y:up?0:-rise,rise,landing:.74,steps:12,edge:0xb3b0a0,openRail:yellow,draw:up})
    const pt=up?to:from
    davisRail(r,...pt,w+.128,a+half,false)
    if(!s.well&&!up&&s.floor===1){
      for(const dir of [-1,1])davisRail(r,from[0]+dir*(w*.5+.077),(from[1]+to[1])/2,Math.abs(from[1]-to[1]),half)
    }
    if(s.floor===0&&!up){
      const length=Math.abs(from[0]-to[0])
      for(const dir of [-1,1])davisRail(r,(from[0]+to[0])*.5,from[1]+dir*(w*.5+.077),length,0)
    }
  }
}
function envelope(r:Room,cim:boolean){
  const {m,level}=r
  for(const edge of edgeFrame(r.outer)){
    const {a,b,x,z,length,yaw}=edge
    if(level===0){
      m.box(x,r.h*.5,z,length+.046,r.h+.021,.164,0xe1deda,PLASTER,yaw)
      m.box(x,.074,z,length+.063,.147,.197,0x494947,STEEL,yaw)
      r.wall(a,b);continue
    }
    const wall=r.entranceEdge(edge),d=wall?.door
    if(!r.ground)for(const [t,s] of strips({...edge,door:d}))r.wall(local(...a,yaw,t,0),local(...a,yaw,s,0),.085)
    if(!cim&&level>=2&&Math.abs(z-(level===2?-17.631:-6.645))<.015){
      m.box(x,r.h/2,z,length+.028,r.h+.18,.216,0xa49882,63,yaw)
    }
    if(cim&&level>=2&&x>54.98&&length>22)m.box(x,r.h/2,z,length+.024,r.h+.16,.116,0x9b927f,63,yaw)
    if(!d)continue
    const [u,v]=local(...a,yaw,d.t,0)
    m.frame(u,0,v,yaw,()=>{
      r.label(wall?.link?wall.link.label+'   ↑':'EXIT',0,2.912,-.259,wall?.link?2.211:1.141,.304,pi,0x24694c,ivory)
      m.box(0,2.918,-.153,wall?.link?2.282:1.2,.366,.193,0x276c4a)
      m.horizontal(0,.019,-1.013,d.w+.066,2.046,0x33373c,CARPET)
    })
  }
}
export function davisFloors(r:Room){
  const {level,m}=r,cim=r.l.b.ref==='CIM'
  const y=dcElevations[level]
  r.h=dcElevations[level+1]-y-.26
  const orig=r.outer
  r.outer=outline(orig,level,cim)
  r.bounds=bounds(r.outer)
  r.holes=wells(level,cim)
  const cut=cutouts(level,cim),roof=level===0&&!cim?stairs.slice(0,2).map(stairHole):cutouts(level+1,cim)
  m.slab(r.outer,0,level===0?0x76726f:level===1?0x635d58:0x66656a,CARPET,cut)
  if(level===3&&!cim){
    const traces=[main,rect(1.241,-74.503,4.757,-34.151),rect(39.266,-74.503,42.612,-34.151),rect(1.114,-33.451,7.412,31.41),rect(36.417,-33.451,42.732,31.41)]
    m.slab(r.outer,r.h,0xe2e0d9,PANEL,traces,true)
  }else{
    const next=level!==1?r.outer:outline(orig,2,cim)
    m.slab(next,r.h,0xe2dfd7,PANEL,roof,true)
    if(!cim){
      if(level===1)for(const x of [-5.229,49.234])m.box(x,r.h,-25.192,12.122,.151,15.295,0xd2cec7,PANEL)
    }
  }
  envelope(r,cim)
  for(const hole of r.holes)border(r,hole)
  const rises=stairs.filter(q=>q.floor===level).map(stairHole)
  r.headroom=(x,z)=>{
    if(!cim&&level===1&&Math.abs(x-hallMid)>23.893&&Math.abs(z-hallZ)<12.46)return 5.422-.0812*(Math.abs(x-hallMid)-23.893)
    if(roof.some(p=>inRing(x,z,p))||!cim&&rises.some(p=>inRing(x,z,p)))return 13.915-y
    return r.h
  }
  if(cim)r.elevator(36.314,85.55,half,false,[1,2,3],'CIM')
  else{
    steps(r)
    if(level>=1)r.elevator(8.247,-50.616,-half,false,[1,2,3],'Concourse',1.41,0,level>1?{x:-1.043}:undefined)
    if(level<=1)r.elevator(31.636,-19.452,0,false,[0,1],'Library')
  }
  for(let x=r.bounds[0]+2.137;x<r.bounds[2];x+=3.476)for(let z=r.bounds[1]+1.738;z<r.bounds[3];z+=3.665){
    if(!r.inside(x,z,1.031)||r.headroom(x,z)>r.h+.01)continue
    if(!cim&&(level>0&&level===1&&z< -37.13&&z> -75.311||level===3&&x>.728&&x<42.949&&z>-74.876&&(x<7.414||x>36.224||z< -37&&z>-48)))continue
    m.box(x,r.h-.066,z,1.282,.065,.43,0xb9b5ad,STEEL)
    m.box(x,r.h-.106,z,1.196,.027,.363,0xfffae8,LIGHT)
  }
}
