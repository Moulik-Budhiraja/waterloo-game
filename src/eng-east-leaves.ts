import {local} from './geo.ts'
import {half,ink,ivory,silver} from './furniture.ts'
import {PLASTER,STEEL,WOOD} from './mesh.ts'
import type {Room} from './room.ts'

export type Leaf=[x0:number,z0:number,x1:number,z1:number,id?:string]

export function fillLeaves(r:Room,spans:Leaf[]){
  const {m,h}=r
  for(const [x,z,u,v,id] of spans){
    const w=Math.hypot(u-x,v-z),a=Math.atan2(z-v,u-x),X=(x+u)/2,Z=(z+v)/2
    r.wall([x,z],[u,v],.062,h)
    if(!id){
      m.box(X,h*.5,Z,w+.057,h,.139,0xe2ded1,PLASTER,a)
      m.box(X,.064,Z,w+.059,.128,.154,0x82817d,PLASTER,a)
      continue
    }
    m.frame(X,0,Z,a,()=>{
      const count=w>1.422?2:1
      m.box(0,(h+2.27)/2,0,w+.053,h-2.27,.145,0xe2ded1,PLASTER)
      m.box(0,2.266,0,w+.074,.067,.194,0x878782,STEEL)
      for(const s of [-1,1])m.box(s*w*.5,1.121,0,.064,2.242,.171,0x797877,STEEL)
      for(let j=0;j<count;j++){
        const d=w/count-.042,k=d*(j+.5-count*.5),s=j?1:-1
        m.box(k,1.127,0,d-.012,2.241,.064,0xad7457,WOOD)
        m.box(k+s*d*.214,1.518,0,.195,.798,.077,0x395059,STEEL)
        m.box(k,.122,0,d-.019,.204,.076,silver,STEEL)
        m.box(k-s*(d*.5-.117),.986,0,.18,.057,.227,silver,STEEL)
      }
    })
    for(const s of [-1,1]){
      const [p,q]=local(X,Z,a,0,.083*s)
      r.label(id,p,2.468,q,.485,.196,a+(s<0?2*half:0),ink,ivory)
    }
  }
}

const museumLeaves:Record<number,Leaf[]>={
  0:[[-35.282,99.154,-34.316,99.314],[-35.296,99.170,-36.004,100.9],[-36,100.9,-35.712,101.081],[-32.631,99.523,-28.434,100.163]],
  1:[[-49.283,105.711,-48.223,105.711],[-39.918,84.236,-38.8,84.583,'1017']],
  2:[[-30.012,69.213,-28.383,69.01,'2052']],
  3:[[-4.759,63.272,.135,63.272],[-3.274,60.872,.149,60.872]],
  4:[[-42.583,64.432,-40.757,64.432,'4152'],[-45.642,66.692,-45.642,70.712],[-18.873,62.874,-18.873,64.157,'4145'],
    [-18.639,92.783,-18.639,94.435,'4123']],
  5:[[-39.201,70.254,-39.201,72.107,'5023'],[-38.135,65.58,-36.531,65.58,'5022'],
    [-31.231,68.218,-29.65,68.218,'5019'],[-24.557,78.812,-24.113,77.643,'5027'],
    [-10.171,97.573,-10.171,98.74,'5008A'],[-10.171,96.456,-10.171,97.582],[-9.386,68.789,-7.75,68.789,'5014'],
    [-8.901,65.588,-7.296,65.588,'5016']]
}

export function museumLeavesAt(r:Room){
  fillLeaves(r,museumLeaves[r.level]??[])
  if(r.level!==1)return
  // 1016 is the control booth inset behind the high rows, visible
  // from the stage through a band of glass above its console.
  const x=-41.47,z=88.506,w=4.103,a=-.163,h=r.h
  fillLeaves(r,[[-44.181,86.037,-44.442,88.032],[-44.442,88.032,-43.468,88.182],
    [-39.461,88.834,-38.433,89.221,'1016'],[-38.433,89.221,-37.816,87.493]])
  r.wall(local(x,z,a,-w*.5,0),local(x,z,a,w*.5,0),.086,h)
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,.477,0,w,.954,.196,0x82533c,WOOD)
    r.m.box(0,1.039,-.19,w,.122,.566,0x444241)
    r.m.box(0,(h+2.047)/2,0,w,h-2.047,.192,0x835339,WOOD)
    for(const k of [-1,0,1])r.m.box(k*w*.487,1.583,0,.071,1.199,.111,ink,STEEL)
    for(const j of [-1,1])r.m.box(j*.644,1.278,-.283,.569,.324,.087,ink)
  })
  r.glass.face(x,1.541,z,w,1.083,0x93abb2,0,a)
}
