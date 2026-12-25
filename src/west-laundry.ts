import {machine} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {local,smooth} from './geo.ts'
import {Batch,CARPET,LIGHT,PANEL,STEEL,STONE,WOOD,SLATS,TILE} from './mesh.ts'
import type {Room} from './room.ts'
import {aqua,lime,umber,cafeRow,commonRoom,notice,panelLights,softSeat,vend,writingBoard} from './west-furnish.ts'
import {cream,iron,pi,half,trim,wood} from './west-shell.ts'
import {lockers} from './park-club-kit.ts'

const white=0xf2f0eb,drum=0x293034,purple=0x533f42
const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.81})
export function dryer(r:Room,x:number,z:number,a:number,playable=false){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,1.051,0,.81,2.103,.825,white)
    m.box(0,.067,.41,.813,.133,.046,0x7d8284,STEEL)
    m.box(0,1.06,.418,.81,.176,.021,0xcccbca)
    m.box(.197,1.061,.441,.311,.129,.034,0x383c3c)
    m.face(.182,1.067,.46,.064,.034,0x93ce8c,LIGHT)
    for(const y of [.589,1.586]){
      m.box(0,y,.42,.697,.676,.045,0xdadbd9)
      m.box(0,y,.449,.677,.654,.032,white)
      m.tube([0,y,.458],[0,y,.48],.252,.247,trim,18,STEEL)
      m.tube([0,y,.48],[0,y,.485],.207,.207,drum,18)
      m.box(.298,y,.469,.049,.191,.041,trim)
    }
    if(playable){
      m.box(-.153,1.127,.472,.211,.172,.051,iron)
      m.face(-.153,1.143,.5,.147,.077,0x9ecbe2,LIGHT)
      m.box(-.153,1.27,.449,.151,.083,.054,0x97b765)
    }
  })
  r.block(x,z,.812,.92,a,2.114)
  if(playable){
    const [cx,cz]=local(x,z,a,0,.493),pieces=new Batch()
    for(let j=0;j<7;j++){
      const angle=j*pi*2/7
      pieces.tube([Math.sin(angle)*.045,Math.cos(angle)*.045,.002],[Math.sin(angle)*.124,Math.cos(angle)*.124,.004],.026,.056,
        [0x928258,0x637b85,0x6c4548,0x9ea2a3,0x8b9ba5,0x9a9e8c,0x975d54][j],6)
    }
    const load=pieces.mesh(cloth,false)
    load.position.set(cx,1.586,cz);load.rotation.order='YXZ';load.rotation.y=a
    load.name='Dryer drum'
    r.group.add(load)
    const led=new T.Mesh(new T.BoxGeometry(.132,.077,.019),new T.MeshBasicMaterial({color:0xaff770}))
    const [lx,lz]=local(x,z,a,-.153,.4665)
    led.position.set(lx,1.27,lz);led.rotation.y=a
    led.visible=false
    r.group.add(led);r.cleanup.push(()=>led.material.dispose())
    let t=-1
    const [u,v]=r.world(...local(x,z,a,-.153-.28,.487+.49))
    const control=r.activity.interact(u,r.y,v,words('west-laundry.action.start-the-dryer'),note=>{
      t=0
      note(933,.044,.226,.253);note(1174,.041,.263,.412)
    },1.422,'push',r.yaw+a+pi)
    machine(r,control,x,z,a,-.153,1.27,.476,.151,.083,{effect:note=>{t=.25;led.visible=true;note(933,.044,.226,.003);note(1174,.041,.263,.162);return true}})
    r.activity.animate(dt=>{
      if(t<0)return
      t+=dt
      led.visible=t>=.25&&t<8.276
      load.rotation.z-=dt*5.908*smooth(.25,1.127,t)*(1-smooth(6.116,8.231,t))
      if(t>=8.276)t=-1
    })
  }
}
export function washers(r:Room,x:number,z:number,n:number){
  const m=r.m
  const w=n*.788
  m.frame(x,0,z,0,()=>{
    m.box(0,.612,0,w+.132,1.225,.322,0x614236,WOOD)
    m.box(0,1.259,0,w+.213,.094,.391,0xb98542,WOOD)
    for(let i=0;i<n;i++){
      const u=((i+.5)/n-.5)*w
      for(const k of [-1,1]){
        m.box(u,.461,k*.449,.772,.921,.742,white)
        m.box(u,.921,k*.451,.761,.058,.71,0xe5e3da)
        m.box(u,1.022,k*.183,.763,.191,.083,white)
        m.box(u+.091,1.025,k*.239,.439,.152,.053,iron)
        m.face(u+.014,1.054,k*.268,.09,.038,0x9ad5b0,LIGHT,k>0?0:pi)
        if(i===1&&k===1||i===4&&k===-1){
          m.post(u,.949,k*.533,.015,.221,drum,14)
          m.box(u,1.212,k*.272,.521,.493,.045,white)
        }else m.box(u,.964,k*.531,.513,.031,.49,white)
      }
    }
  })
  r.block(x,z,w+.149,1.675,0,1.279)
}
function fold(r:Room,x:number,z:number){
  const m=r.m,w=4.04
  m.box(x,.917,z,w,.117,.91,0xc18b51,WOOD)
  for(const k of [-1,1])m.box(x+k*(w*.5-.231),.448,z,.137,.897,.811,white)
  for(let j=0;j<4;j++)m.box(x-1.127,.999+j*.059,z,.472,.053,.386,j%2?aqua:cream)
  m.box(x+.888,1.111,z+.048,.228,.276,.144,0x3467b1)
  m.post(x+.838,1.236,z+.045,.071,.037,cream,8)
  r.block(x,z,w,.92,0,1.259,false)
}
function laundry(r:Room){
  const m=r.m
  r.zone('Laundry',-1.079,-12.067,20.643,16.212)
  r.divider(8.439,-12.061,16.239,half,purple)
  r.divider(-1.678,-20.143,20.16,0,purple,1.057,true,r.h,'WatCard laundry')
  r.label('Laundry',-.631,2.661,-20.228,1.399,.272,pi,purple,cream)
  m.box(-1.611,1.515,-4.102,20.025,3.017,.195,purple)
  m.box(-11.642,1.514,-12.184,.166,3.01,16.152,purple)
  for(let j=0;j<18;j++)dryer(r,-10.602+j*.847,-4.602,pi,j===9)
  for(let j=0;j<10;j++)dryer(r,-11.087,-17.066+j*.843,half)
  for(const z of [-9.079,-14.473]){
    washers(r,-5.473,z,7)
    washers(r,2.217,z,7)
  }
  for(const x of [-5.422,2.478])fold(r,x,-17.916)
  for(const z of [-8.976,-12.594,-16.178]){
    softSeat(r,7.499,z,-half,0x477f80)
  }
  for(const x of [-1.624,5.874])r.column(x,-11.948,purple,.181)
  panelLights(r,-1.574,-12.067,5,4,3.88,4.211)
}
function lowerWing(r:Room){
  const m=r.m
  const grey=0xada697
  r.zone('Quiet study',19.376,-26.398,15.376,10.321)
  r.zone('Village 1 study rooms',22.078,-11.428,27.416,14.475)
  r.zone('Lower lobby',-1.742,-26.057,20.103,10.102)
  r.divider(10.381,-26.347,10.733,half,grey)
  r.divider(18.733,-21.011,16.702,pi,grey,2.128,true,r.h,'Quiet study')
  r.divider(27.191,-26.342,10.656,half,grey)
  r.label('Quiet study',16.608,2.676,-20.927,1.714,.272)
  m.horizontal(18.71,.017,-26.363,16.604,10.523,0x8a8e8d,CARPET)
  for(const x of [14.621,22.947])for(const z of [-28.72,-24.322])cafeRow(r,x,z,0,6,0xbea47d,0x595c60,true)
  for(const x of [10.77,26.738])for(let i=0;i<6;i++){
    const z=-30.057+i*1.241
    r.prop('stack',x,z,half)
    r.block(x,z,.624,1.208,0,2.32)
  }
  panelLights(r,18.761,-26.381,4,3,3.928,3.239)
  panelLights(r,13.518,-19.178,11,1,4.61,0)
  for(const [j,u] of [8.437,18.641,28.844].entries()){
    const x=u+5.06
    r.divider(x,-16.543,10.125,0,grey,2.713,true,r.h,'Study room')
    r.divider(u+10.139,-10.319,12.448,half,grey)
    writingBoard(r,x,-4.224,5.961,pi)
    m.horizontal(x,.012,-10.292,10.082,12.389,0x877c69,CARPET)
    panelLights(r,x,-10.269,2,3,4.652,4.097)
    if(j===0){
      commonRoom(r,x-2.249,-8.337,0,0x357f95)
      commonRoom(r,x+2.326,-8.344,0,0x708682)
    }else{
      cafeRow(r,x,-7.118,0,6,0xc6b697,0x4a636a,true)
      cafeRow(r,x,-10.444,0,6,0xc6b697,0x4a636a,true)
    }
    for(let k=0;k<4;k++){
      const X=x-3.488+k*1.386
      r.prop('workstation',X,-15.688,0)
      r.block(X,-15.688,1.318,.795,0,1.246)
    }
  }
  vend(r,9.794,-24.989,-half)
  lockers(r,-6.873,-31.205,0,18,0x498980)
  commonRoom(r,-6.971,-26.472,0,0x617f73)
  commonRoom(r,4.51,-26.868,0,0x6c4b59)
  notice(r,-11.525,-24.178,3.013,half,'Village 1')
  panelLights(r,-.466,-26.648,5,3,4.071,3.422)
  lockers(r,38.33,-25.129,-half,22,0x585d6c)
  panelLights(r,35.895,-26.372,1,3,0,3.502)
  r.plant(28.395,-30.611)
  r.plant(36.605,-30.54)
}

export function villageLower(r:Room){
  laundry(r);lowerWing(r)
}
