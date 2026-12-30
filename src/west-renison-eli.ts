import {half,pi,iron} from './west-shell.ts'
import {deskLine,locked,partition} from './west-college.ts'
import {commonRoom,notice,panelLights,softSeat,writingBoard} from './west-furnish.ts'
import {oval,hanging} from './west-grebel-lobby.ts'
import {renClass,renOffices} from './west-renison-academic.ts'
import type {Room} from './room.ts'

const calcite=0xe6dfd4,teal=0x637f82,mustard=0xc79336,gray=0x6a6763
function meeting(r:Room){
  const n=r.level,v=-47.482,left=-20.768,right=-10.272,centre=(left+right)/2
  partition(r,[left,v],[left,-40.844],calcite)
  if(!n){
    r.divider(centre,v,right-left,pi,calcite,0,true,r.h,'REN 0901')
    r.zone('REN 0901 Study Lounge',centre,-44.156,right-left,6.557)
    r.carpet(centre,-44.152,right-left-.14,6.282,0x716d66)
    for(let i=0;i<3;i++)r.bench('workstation',-19.98,-45.863+i*1.491,half)
    commonRoom(r,-13.346,-44.004,pi,teal)
    softSeat(r,-13.002,-46.543,0,mustard)
    softSeat(r,-11.829,-46.543,0,gray)
    notice(r,-17.594,-41.021,2.843,pi,'Study')
    panelLights(r,centre,-44.112,3,2,3.021,3.143)
    return
  }
  partition(r,[centre,v],[centre,-40.844],calcite)
  partition(r,[left,-40.844],[-10.272,-40.844],calcite)
  for(const k of [-1,1]){
    const x=centre+k*(right-left)*.25,w=(right-left)/2
    const title='REN '+n+(k===-1?'921':'923')
    r.zone(title,x,-44.13,w,6.598)
    r.divider(x,v,w,pi,calcite,-1.043,true,r.h,title)
    r.carpet(x,-44.131,w-.187,6.396,0x8f877b)
    oval(r,x,-44.218,1.503,3.28,6)
    writingBoard(r,x,-40.994,3.528,pi)
    panelLights(r,x,-44.216,2,2,2.834,3.239)
  }
}
function classroomWing(r:Room){
  // Seventeen teaching rooms in the English Language Institute. The
  // southern row steps around the central lift and the basement lounge.
  for(let j=0;j<4;j++){
    const x=-51.219+j*8.616
    if(j)partition(r,[x,-60.377],[x,-51.677],calcite)
    renClass(r,'ELI classroom',x+4.308,-60.377,0,8.616,8.7,4,3,j===0?-1:1)
  }
  partition(r,[-16.755,-60.377],[-16.755,-51.677],calcite)
  const z=-35.296,back=-43.313
  partition(r,[-47.619,-38.745],[-47.619,back],calcite)
  partition(r,[-39.511,z],[-39.511,back],calcite)
  partition(r,[-31.581,z],[-31.581,back],calcite)
  renClass(r,'ELI classroom',-43.565,z,pi,8.108,z-back,3,3)
  if(r.level!==0)renClass(r,'ELI classroom',-27.527,z,pi,8.108,z-back,3,3)
  else{
    renOffices(r,[-27.527,back],pi,8.108,2,'English Language Institute')
    for(let j=0;j<2;j++){
      const x=-29.712+j*3.828
      deskLine(r,x,-38.169,pi,3)
    }
  }
  r.divider(-36.517,-43.32,5.961,pi,calcite,.412,true,r.h,'Lounge')
  r.zone('ELI lounge',-35.562,-39.329,7.757,7.924)
  r.carpet(-35.498,-39.223,7.702,7.738,0x8a847f)
  commonRoom(r,-35.625,-37.117,pi,teal)
  softSeat(r,-38.564,-39.791,half,mustard)
  softSeat(r,-38.568,-38.656,half,0xb45440)
  for(const x of [-34.362,-33.079])softSeat(r,x,-40.582,0,0x736964)
  r.plant(-38.731,-35.962,true,1.174)
  panelLights(r,-35.625,-39.446,2,2,3.627,3.1)
}

function corridor(r:Room){
  const {m}=r,n=r.level
  r.zone('English Language Institute',-31.684,-47.716,37.198,8.34)
  renOffices(r,[-50.436,-43.873],half,10.259,3,'English Language Institute')
  partition(r,[-54.625,-49.007],[-50.432,-49.007],calcite)
  m.horizontal(-30.137,.005,-48.341,27.596,3.221,0xaea798)
  for(let k=0;k<15;k++){
    m.horizontal(-42.386+k*1.821,.008,-48.372,.028,3.21,0xc3bdae)
  }
  for(const x of [-39.361,-32.029,-24.741]){
    m.box(x,r.h-.049,-47.491,.197,.103,8.144,calcite)
  }
  for(const x of [-41.474,-40.335,-39.193,-38.059])softSeat(r,x,-43.994,pi,x< -39?mustard:teal)
  for(const x of [-29.553,-28.383])softSeat(r,x,-44.014,pi,0x977962)
  const z=-47.627
  if(n!==0){
    m.box(-40.364,r.h-.532,z,3.71,.542,.125,0x405f54)
    for(const x of [-41.811,-39.032])m.post(x,r.h-.381,z,.379,.018,iron,6)
    r.label('ENGLISH LANGUAGE INSTITUTE',-40.365,r.h-.51,z+.077,3.538,.263,0,0x405f54)
  }
  // The solid classroom wall across the corridor is clear of the lift on all three floors.
  notice(r,-29.679,-51.551,2.179,0,'ELI')
  r.plant(-36.214,-43.989)
  for(const v of [-46.193,-45.036])softSeat(r,-49.754,v,half,teal)
  panelLights(r,-29.682,-49.419,9,1,3.268,0)
  panelLights(r,-33.094,-45.468,7,1,3.357,0)
  panelLights(r,-48.924,-46.218,1,4,0,3.025)
  if(n===0)return
  const a=-15.726
  partition(r,[-16.755,-51.677],[-13.204,-51.677],calcite)
  locked(r,a,-51.573,0,'Office')
  for(const u of [-14.327,-13.168])softSeat(r,u,-50.218,0,teal)
  r.plant(-11.317,-50.224)
}
export function eli(r:Room){
  if(r.level>2)return
  classroomWing(r)
  meeting(r)
  corridor(r)
  if(r.level===2){
    hanging(r,[-14.249,-40.741],0,3.177,1.331,0xb7945e)
    r.zone('Atrium gallery',-20.869,-34.482,4.33,12.394)
    for(const z of [-31.374,-32.509,-38.686,-39.821])softSeat(r,-22.734,z,half,0x62878c)
    panelLights(r,-20.813,-33.477,1,4,0,3.964)
    panelLights(r,-11.974,-29.207,5,1,3.336,0)
  }
}
