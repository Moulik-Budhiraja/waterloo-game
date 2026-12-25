import {patioSeat} from './things/restaurant-seating/groups.ts'
import type {CampusProps} from './site.ts'
import {STEEL,WOOD,type Batch} from './mesh.ts'
import {local,type Pt} from './geo.ts'
import {plaza,plazaYaw} from './plaza.ts'

const frame=0x332e2a,wood=0x998170,slat=0x846956
// Chairs are paired to leave a continuous aisle behind the pergola.
// The five exposed tables are visible in both spring and summer orthos.
export const patioTables=[
  [24.018,-2.394,.029],[24.083,-5.47,-.064],[24.016,-8.331,.138],
  [22.641,-11.527,-.321],[26.824,-11.525,-.366],
  [22.678,-14.181,-.392],[24.732,-14.182,-.351],[26.823,-14.179,-.369]
]
function chair(m:Batch){
  for(const i of [-1,1]){
    m.tube([i*.202,.024,-.218],[i*.194,.461,-.186],.021,.018,frame,6,STEEL)
    m.tube([i*.202,.024,.218],[i*.194,.461,.186],.021,.018,frame,6,STEEL)
    m.tube([i*.194,.46,-.186],[i*.209,.873,-.254],.018,.02,frame,6,STEEL)
  }
  for(let j=-2;j<=2;j++){
    m.box(j*.081,.461,0,.077,.029,.41,slat,WOOD)
    m.box(j*.081,.736,-.231,.076,.237,.028,slat,WOOD)
  }
  m.box(0,.87,-.253,.451,.038,.033,frame,STEEL)
}
function bistro(site:CampusProps,x:number,z:number,a:number){
  const [X,Z]=plaza(x,z),y=site.plan.terrain.at(X,Z),yaw=plazaYaw+a
  site.add(X,Z,m=>m.frame(X,y,Z,yaw,()=>{
    m.post(0,-.068,0,.124,.236,frame,12,.212,STEEL)
    m.post(0,.051,0,.657,.046,frame,8,.041,STEEL)
    m.box(0,.698,0,.702,.059,.712,frame,STEEL)
    for(let i=-3;i<=3;i++)m.box(0,.739,.103*i,.726,.034,.095,0xaf957c,WOOD)
    for(const side of [-1,1])m.frame(0,0,.647*side,side<0?0:Math.PI,()=>chair(m))
  }))
  // Keep the gaps to either side of every pair clear for approach and exit.
  site.physics.outdoor.box(X,Z,.746,1.733,yaw,y-.085,.923,false)
  for(const side of [-1,1]){
    const [u,v]=local(X,Z,yaw,0,.647*side)
    if(site)patioSeat(site,'williams',X,Z,yaw,site.seat(u,y,v,side<0?yaw:yaw+Math.PI))
  }
}

const patioPosts=[-1.713,-5.469,-9.176]
function trellis(m:Batch){
  for(const z of patioPosts){
    m.box(25.019,1.342,z,.146,2.778,.149,wood,WOOD)
    m.box(25.019,.057,z,.178,.244,.178,0x6f6965,STEEL)
    m.box(23.194,2.63,z,3.913,.187,.149,wood,WOOD)
    m.tube([25.019,2.132,z],[24.586,2.588,z],.072,.072,wood,5,WOOD)
  }
  for(let j=0;j<4;j++)m.box(21.402+1.203*j,2.723,-5.402,.119,.166,8.032,wood,WOOD)
  for(let j=0;j<38;j++)m.box(23.223,2.837,-1.506-.21*j,4.107,.109,.092,0xa58d78,WOOD)
}
export function williamsPatio(site:CampusProps){
  const base=7.672,origin=plaza(0,0)
  const rails:Pt[]=[[22.787,-.917],[25.207,-.917],[25.207,-10.217],[28.15,-10.217],[28.15,-15.824],[21.247,-15.824]]
  for(let i=1;i<rails.length;i++){
    const a=plaza(...rails[i-1]),b=plaza(...rails[i])
    site.physics.outdoor.line(a,b,.064,base-.245,base+1.069)
  }
  for(const z of patioPosts)site.physics.outdoor.box(...plaza(25.019,z),.157,.157,plazaYaw,base-.219,2.834)
  site.add(...plaza(24,-7),m=>m.frame(origin[0],base,origin[1],plazaYaw,()=>{
    trellis(m)
    for(let i=1;i<rails.length;i++){
      const [x,z]=rails[i-1],[u,v]=rails[i]
      const w=Math.hypot(u-x,v-z),count=Math.ceil(w/.157)
      m.frame((x+u)/2,0,(z+v)/2,Math.atan2(z-v,u-x),()=>{
        for(const y of [.144,1.023])m.box(0,y,0,w+.052,.043,.058,frame,STEEL)
        for(let j=0;j<=count;j++){
          const p=j===count||j%11===0
          m.box(w*(j/count-.5),p?.43:.578,0,p?.074:.018,p?1.251:.872,p?.072:.023,frame,STEEL)
        }
      })
    }
    for(let i=0;i<41;i++){
      const u=21.334+.169*i
      m.box(u,.824,-15.896,.162,1.978,.084,slat,WOOD)
    }
    for(let i=0;i<4;i++)m.box(21.713+2.032*i,.883,-15.831,.114,2.004,.132,wood,WOOD)
  }))
  for(const [x,z,a]of patioTables)bistro(site,x,z,a)
}
