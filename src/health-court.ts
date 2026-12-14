import {lerp} from './geo.ts'
import {foyer,healthGrade,healthOrigin,healthWorld,healthYaw} from './health-plan.ts'
import {courtBottom,courtLanding,courtRun,courtTreads,ramp} from './health-route.ts'
import {type Batch,BRICK,SOIL,STEEL,STONE,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'

const metal=0xbbc0c1,concrete=0xbebcb6
const [left,near,right,far]=courtLanding
const floor=foyer+.014
const step=(foyer-courtBottom)/courtTreads

function guard(m:Batch,path:V[],lower=true){
  for(const [i,[x,y,z]]of path.entries()){
    const top=y+.972
    m.post(x,y-.028,z,1.019,.027,metal,8,.027,STEEL)
    m.post(x,y-.012,z,.056,.084,0x686e70,9,.084,STEEL)
    if(i===0)continue
    const [u,v,w]=path[i-1]
    m.tube([x,top,z],[u,v+.972,w],.027,.027,metal,8,STEEL)
    if(lower)m.tube([x,y+.424,z],[u,v+.424,w],.024,.024,metal,8,STEEL)
  }
}

function landing(m:Batch){
  const depth=far-near,width=right-left
  m.box((left+right)/2,floor-.453,(near+far)/2,width,.906,depth,concrete,STONE)
  for(let i=1;i<=courtTreads;i++){
    const y=floor-i*step,z=far+(i-.5)*courtRun/courtTreads
    m.box((left+right)/2,(y-.435)/2,z,width,y+.435,courtRun/courtTreads,concrete,STONE)
    m.box((left+right)/2,y+.003,z+.12,width-.022,.008,.037,0x8d8e8b,STEEL)
  }
  for(const x of [39.971,41.407,42.932]){
    const end=far+courtRun+.124
    const foot=floor-step*courtTreads
    guard(m,[[x,floor,far-.241],[x,foot,end]])
    m.tube([x,floor+.972,far-.458],[x,floor+.972,far-.241],.027,.027,metal,9,STEEL)
    m.tube([x,foot+.972,end],[x,foot+.972,end+.229],.027,.027,metal,9,STEEL)
    m.tube([x,foot+.972,end+.229],[x,foot+.314,end+.229],.027,.027,metal,9,STEEL)
    m.tube([x,foot+.314,end+.229],[x,foot+.314,end],.027,.027,metal,9,STEEL)
  }
  guard(m,[29.412,30.875,32.08,far-.241].map(z=>[42.932,floor,z]))
}

function paving(m:Batch,site:CampusProps){
  let length=0
  for(let i=1;i<ramp.length;i++){
    const [a,b,c,d,h]=ramp[i-1],[x,z,u,v,y]=ramp[i]
    const from=(t:number):V=>[lerp(a,c,t),h+.015,lerp(b,d,t)]
    const to=(t:number):V=>[lerp(x,u,t),y+.015,lerp(z,v,t)]
    const end=length+Math.hypot(x+u-a-c,z+v-b-d)*.5
    for(const [lo,hi,color]of [[0,.342,0xb88673],[.342,.66,0x777678],[.66,1,0xb88673]])
      m.quad(from(lo),from(hi),to(hi),to(lo),color,BRICK,[lo*3.72,length*1.257,hi*3.72,end*1.257])
    length=end
    // White gravel under the wall edge. On the lawn side the grass rolls
    // up to the top course, without a vertical drop beside the walk.
    if(i<=12){
      for(const t of [0,1]){
        const [p,q,r]=from(t),[s,Y,Z]=to(t)
        const toe=(x:number,z:number):V=>[x,site.plan.terrain.at(...healthWorld(x,z))-healthGrade-.031,z]
        const w=t?1.92:-.581
        const n=w/Math.max(2.5,Math.hypot(c-a,d-b)),N=w/Math.hypot(u-x,v-z)
        const rear=toe(p+(c-a)*n,r+(d-b)*n),front=toe(s+(u-x)*N,Z+(v-z)*N)
        if(t)m.quad([p,q-.01,r],rear,front,[s,Y-.01,Z],0x838953,SOIL)
        else m.quad(rear,[p,q-.013,r],[s,Y-.013,Z],front,0xbfb9ae,STONE)
      }
    }
  }
  guard(m,ramp.slice(1,11).map(([x,z,,,y])=>[x,y+.011,z]))
}

export function publicCourt(site:CampusProps){
  site.add(...healthWorld(49,26),m=>m.frame(healthOrigin[0],healthGrade,healthOrigin[1],healthYaw,()=>{
    paving(m,site)
    landing(m)
  }))
  const rail=(a:V,b:V)=>{
    const [x,y,z]=a,[u,v,w]=b
    const theta=healthYaw+Math.atan2(z-w,u-x),h=healthGrade+Math.min(y,v)
    site.physics.outdoor.box(...healthWorld((x+u)/2,(z+w)/2),Math.hypot(u-x,z-w)+.046,.074,theta,
      h-.13,1.117+Math.abs(v-y),false)
  }
  for(const x of [39.971,41.407,42.932])
    rail([x,floor,far-.456],[x,courtBottom,far+courtRun+.343])
  rail([42.932,floor,29.418],[42.932,floor,far-.264])
  for(let i=2;i<11;i++){
    const [x,z,,,h]=ramp[i-1],[u,v,,,y]=ramp[i]
    rail([x,h,z],[u,y,v])
  }
}
