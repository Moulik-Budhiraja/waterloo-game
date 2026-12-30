import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import type {Room} from './room.ts'
import {local,type Pt} from './geo.ts'
import {tableTop,half,pi,ink,ivory,book} from './furniture.ts'
import {Batch,WOOD,STEEL,PAINT,LIGHT,STONE,BRICK} from './mesh.ts'
import {notices,pane} from './academic-space.ts'
import {livingWall} from './exhibits.ts'
import {guard} from './stairs.ts'

const lemon=0xc9cc31,wall=0xe9e4d6
export function atrium(r:Room){
  const {m,level:n}=r
  r.zone('Minto Atrium',-.28,-25.444,29.198,6.702)
  if(n>=3){
    for(const x of [-10.489,12.316]){
      for(let i=0;i<9;i++)m.horizontal(x,.013,-26.84+1.213*i,1.986,.342,i%3===2?lemon:0xe5e7da)
    }
  }
  if(n===1){
    for(let j=0;j<6;j++)for(let i=0;i<14;i++){
      const x=-11.237+i*1.755+(j%2)*.61,z=-27.136+.924*j
      m.horizontal(x,.011,z,.661,.334,0xe6e1d3,STONE)
    }
    livingWall(r,7.468,-21.69,pi,5.624,8.253)
    for(const p of [5.376,6.392,7.566,8.994,9.968]){
      if(p===6.392||p===9.968)r.patron('seated',p,-22.217,pi)
      else r.seat(p,-22.217,pi)
    }
    r.zone('Living wall',7.443,-22.714,6.754,2.5)
  }
  if(n<=2){
    if(n===1)m.box(-.968,r.h/2,-28.247,10.249,r.h+.016,.098,0xe4bd25,PAINT)
    if(n===1)r.wall([-6.11,-28.247],[3.964,-28.247],.061)
    if(n===2){
      // The walk runs along the glass edge of the upper gallery.
      m.box(-.732,r.h/2,-30.676,6.884,r.h+.017,.119,lemon,PAINT)
    }
    const low=-9.691,high=4.299
    m.box((low+high)/2,r.h/2,-21.231,high-low,r.h+.234,.18,0xb7734e,BRICK)
    for(let i=0;i<4;i++){
      const x=low+i*3.471,h=r.h+.217
      m.tube([x,i%2?h:0,-21.429],[x+3.471,i%2?0:h,-21.429],.162,.162,0x5c6061,6,STEEL)
      m.box(x,h/2,-21.432,.208,h,.249,0x606364,STEEL)
      if(n===2){
        m.box(x+1.721,1.592,-21.352,1.041,1.837,.098,0x4f6268)
        for(const d of [-1,1])m.box(x+1.72+d*.521,1.592,-21.418,.034,1.89,.04,ink)
      }
    }
    m.box(-2.693,r.h,-21.451,14.144,.23,.234,0x444846,STEEL)
    r.wall([low,-21.38],[high,-21.38],.226)
    for(const x of [-9.168,10.884]){
      m.box(x,r.h/2,-21.633,.369,r.h+.24,.49,0x8b8d88,STONE)
      r.block(x,-21.633,.354,.491,0,r.h)
    }
  }
  if(n===4){
    for(let i=0;i<3;i++){
      const v=-27.329+i*2.436
      m.box(.514,r.h-.05,v,19.291,.074,.565,0xe2ebef,LIGHT)
      for(const s of [-1,1])m.box(.523,r.h-.149,v+s*.302,19.424,.229,.077,0xb9bfbc,STEEL)
      for(let j=0;j<=17;j++)m.box(-9.022+j*1.122,r.h-.087,v,.039,.147,.62,ivory)
    }
  }
}

function cityStudy(r:Room,x:number,z:number){
  const {m}=r
  m.frame(x,0,z,0,()=>{
    tableTop(m,3.65,2.019,0xe6ddcb,.826)
    m.box(0,.843,0,3.406,.041,1.788,0xc5c1a0)
  })
  r.block(x,z,3.651,2.024,0,.929)
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const campus=new Batch(),planting=new Batch(),traces=new Batch()
  // A tabletop model of the Arts Quad, keeping the surveyed footprints,
  // contours of the paths and library height to a common scale.
  const scale=.00639
  const draw=([u,v]:Pt):Pt=>[(u-12)*scale,(v-82)*scale]
  const inBox=([u,v]:Pt)=>Math.abs(u)<1.678&&Math.abs(v)<.857
  for(const b of r.plan.data.blocks){
    const p=b.p.map(draw)
    if(!p.every(inBox)||p.length<3)continue
    const height=b.h*scale
    campus.slab(p,height,0xf7f4e4)
    for(const [i,a] of p.entries()){
      const u=p[(i+1)%p.length]
      const length=Math.hypot(u[0]-a[0],u[1]-a[1])
      if(length>.0003)campus.box((a[0]+u[0])/2,height/2,(a[1]+u[1])/2,length,height,.006,0xe4dfd0,0,Math.atan2(a[1]-u[1],u[0]-a[0]))
    }
  }
  for(const s of r.plan.data.streets)if(['foot','bike','road'].includes(s.type)){
    const p=s.p.map(draw)
    for(let i=1;i<p.length;i++){
      const a=p[i-1],b=p[i]
      if(!inBox(a)||!inBox(b))continue
      traces.tube([a[0],.008,a[1]],[b[0],.008,b[1]],.008,.008,0x277e9f,4)
    }
  }
  for(const [u,v,h] of r.plan.data.trees){
    const p=draw([u,v])
    if(!inBox(p))continue
    planting.post(p[0],0,p[1],h*scale,.022,0x578442,5,.016)
  }
  const body=campus.mesh(material),green=planting.mesh(material),lanes=traces.mesh(material)
  const models=[body,green,lanes]
  for(const item of models){
    item.position.set(x,.868,z)
    r.group.add(item)
  }
  r.cleanup.push(()=>material.dispose())
  let mode=0
  green.visible=lanes.visible=false
  const [U,V]=r.world(x,z+1.152)
  const p=r.activity.interact(U,r.y,V,words('environment-studio.action.map-paths-on-the-model'),note=>{
    mode=(mode+1)%3
    relabel(p,words((['environment-studio.action.map-paths-on-the-model','environment-studio.action.add-the-tree-canopy','environment-studio.action.reset-the-model'] as const)[mode]))
    note(453+97*mode,.028,.125,0)
    note(685+97*mode,.016,.127,.061)
    lanes.visible=!!mode
    green.visible=mode===2
    if(green.visible)green.scale.y=.009
  },2.434)
  p.repeat=true
  r.activity.animate(dt=>{
    if(green.visible)green.scale.y+=Math.min(1,dt*6)*(1-green.scale.y)
  })
}
export function studio(r:Room){
  const m=r.m
  r.zone('EV3 2402 · Design Studio',2,-37.91,34.557,11.505)
  const main=0xc8ca3b
  for(const [x,z] of [[-14.664,-43.056],[-5.373,-43.056],[4.284,-43.056],[13.879,-43.056],[-14.773,-36.114],[-5.412,-36.114],[13.879,-36.114]]){
    if(!r.barriers.blocked(...to(x,z),.289,1))r.column(x,z,wall,.42)
  }
  function to(u:number,v:number):[number,number,number]{
    const [x,z]=r.world(u,v)
    return [x,r.y+.1,z]
  }
  for(let j=0;j<4;j++){
    const x=-14.379+j*8.072
    m.tube([x,j%2?r.h:0,-43.128],[x+6.967,j%2?0:r.h,-43.128],.118,.118,0x92928d,6,STEEL)
  }
  for(const x of [-11.578,-7.901,-2.638,2.864,7.891,11.737,16.435]){
    for(const z of [-40.731,-37.048,-33.582]){
      if(z>-34&&(Math.abs(x)<4.75||x< -10||x>15)||z>-39&&Math.abs(x)<4.775)continue
      const u=x+(z===-37.048?.402:0)
      m.frame(u,0,z,0,()=>{
        tableTop(m,2.741,1.622,0xe7e2d5,.778)
        m.box(-.416,.786,-.108,1.317,.009,1.122,0xf5f4e8)
        for(let i=0;i<9;i++)m.box(-.87+.117*i,.793,-.06+.167*Math.sin(i),.072,.011,.151+.052*(i%4),0xbcc6b9,0,.35)
        book(m,.913,.784,.34,.028,main)
      })
      r.block(u,z,2.738,1.614,0,.821)
      for(const s of [-1,1])for(const d of [-1,1]){
        r.prop('chair-black',u+d*.659,z+s*1.066,s>0?pi:0)
        if((d>0&&s<0)||r.rnd()<.14)r.prop('laptop',u+d*.593,z+s*.467,s<0?pi:0,.782)
      }
      const y=r.h-1.799
      m.post(u,y,z,1.811,.017,0xcba72c,6)
      m.box(u,y,z,.138,.275,.145,0xf2b83e,PAINT)
      for(const s of [-1,1])m.box(u+.076*s,y,z,.019,.127,.092,ink)
    }
  }
  cityStudy(r,.103,-36.197)
  notices(r,-.975,-33.403,pi,4.166,['Planning','Waterloo','Design Studio','Research'],0x617849)
  r.prop('bin',3.094,-33.649)
  r.plant(-4.491,-33.967)
}
export function roofGallery(r:Room){
  const {m}=r
  r.zone('Green roof terrace',-18.718,9.685,6.912,12.733)
  for(let i=0;i<13;i++)for(let j=0;j<24;j++)m.box(-21.919+i*.519,.004,3.817+j*.515,.513,.059,.509,0xcec8b8+(i+j)%3*0x030302,STONE)
  for(const [x,z,w,a] of [[-22.222,9.707,12.706,half],[-18.587,3.416,7.011,0],[-18.587,16.021,7.011,0]]){
    guard(r,x,0,z,w,a)
    m.box(x,1.144,z,w,.054,.066,ink,STEEL,a)
  }
  for(const side of [-1,1]){
    const z=9.684+side*5.712
    for(let i=0;i<3;i++){
      const x=-21.1+i*2.006
      m.box(x,.257,z,1.833,.444,.731,0x745e4a,WOOD)
      m.box(x,.49,z,1.814,.062,.716,0x584733)
      r.block(x,z,1.843,.742,0,.515)
      for(let j=0;j<4;j++)r.prop('pot',x-.641+j*.436,z,0,.382,.842)
    }
  }
  for(const z of [6.883,11.642]){
    const x=-19.634
    r.prop('round',x,z,0,.017)
    r.block(x,z,1.03,1.033,0,.763)
    for(let i=0;i<4;i++){
      const a=i*half+.248
      const p=local(x,z,a,0,-1.126)
      m.frame(p[0],0,p[1],a,()=>{
        const c=[0x8dc955,0x3696b4,0x64bd72,0xafcc45][i]
        for(const side of [-1,1]){
          m.box(side*.334,.605,-.021,.115,.069,.865,c,WOOD)
          for(const t of [-1,1])m.box(side*.308,.327,t*.224,.062,.6,.056,c,WOOD)
        }
        for(let j=-3;j<=3;j++){
          m.box(j*.082,.431,.01,.075,.059,.547,c,WOOD)
          m.tube([j*.082,.385,-.282],[j*.098,1.081-Math.abs(j)*.036,-.48],.048,.047,c,4,WOOD)
        }
      })
      r.seat(...p,a,.023)
    }
  }
}
