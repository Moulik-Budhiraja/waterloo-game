import {type Pt} from './geo.ts'
import {LIGHT,PLASTER,STEEL,WOOD} from './mesh.ts'
import {bookcase} from './field-guides.ts'
import {half,pi,trim,iron,cream} from './west-shell.ts'
import {locked,partition,staffCounter} from './west-college.ts'
import {commonRoom,panelLights,writingBoard,softSeat} from './west-furnish.ts'
import {hanging} from './west-grebel-lobby.ts'
import {light} from './park-club-kit.ts'
import {gAcademic as wing} from './west-grebel-plan.ts'
import type {Room} from './room.ts'

const angle=pi/4,paint=0xdcd3c3,teal=0x4c6664,oak=0xb78553
function circulation(r:Room){
  const {m}=r
  // Arrive from the student residences, then take the bridge over
  // reception into the open part of the library.
  partition(r,[18.956,-6.047],[18.956,-1.316],paint)
  partition(r,[18.956,.263],[18.956,7.632],paint)
  partition(r,[15.225,-6.691],[15.225,-1.318],paint)
  partition(r,[15.225,-1.318],[18.956,-1.318],paint)
  partition(r,[15.194,.273],[8.317,.273],paint)
  partition(r,[15.194,.273],[15.194,7.619],paint)
  partition(r,[17.996,.351],[17.996,5.358],paint)
  locked(r,17.384,-1.207,0,'Residence')
  r.divider(22.476,7.642,6.985,pi,paint,-2.031,true,r.h)
  r.zone('Library bridge',24.496,3.836,2.573,6.934)
  m.box(24.471,2.676,7.549,2.643,.393,.074,teal)
  r.label('MILTON GOOD LIBRARY',24.478,2.677,7.504,2.511,.286,pi,teal)
  m.box(21.294,1.819,7.627,2.849,.544,.093,0x728888)
  r.label('MENNONITE ARCHIVES',21.294,1.813,7.569,2.687,.321,pi,0x728888)
  r.divider(25.872,3.187,8.408,-half,paint,0,true,r.h)
  partition(r,[25.872,-1.028],[25.872,-1.832])
  partition(r,[25.872,-1.832],[33.218,-1.832])
  partition(r,[33.218,-1.832],[33.218,6.975])
  partition(r,[25.872,7.391],[27.194,7.391])
  partition(r,[31.688,7.391],[33.218,7.391])
  staffCounter(r,29.44,6.911,0,4.268,'Circulation',0x69432c)
  for(let j=0;j<2;j++)r.shelf(32.627,1.426+2.617*j,2,half)
  r.zone('Library circulation',29.51,8.448,7.594,2.472)
  r.divider(35.784,-1.816,5.074,pi,paint,-.829,false,r.h)
  partition(r,[38.321,-1.829],[38.321,3.793])
  partition(r,[33.218,3.793],[38.321,3.793])
  partition(r,[33.218,6.624],[38.321,6.624])
  for(const z of [-.431,2.399])locked(r,38.449,z,half,'Washroom')
  m.box(35.704,1.079,6.931,4.918,2.183,.436,0x77492e,WOOD)
  m.box(35.704,1.311,7.158,4.777,1.425,.036,0xddd4bd,PLASTER)
  for(let i=0;i<4;i++){
    const x=34.106+i*1.064
    m.box(x,1.317,7.245,.742,.967,.125,[0x785540,0xaf9659,0x5c7488,0xa07456][i],WOOD)
    m.face(x,1.317,7.311,.616,.809,0xf7e6bf)
    m.face(x,1.559,7.314,.406,.127,0xb78155)
  }
  r.block(35.704,6.993,4.944,.633,0,2.211)
  r.plant(20.411,-3.48)
  softSeat(r,19.646,-4.62,half,0xaa5031)
  softSeat(r,19.646,-2.538,half,0xaa5031)
  panelLights(r,28.933,2.648,2,3,2.576,2.819)
  panelLights(r,30.421,8.468,7,1,3.278,0)
  panelLights(r,35.171,-5.026,2,2,3.094,2.69)
  panelLights(r,13.347,-.531,4,1,2.917,0)
  for(const z of [1.413,3.897,6.27])light(m,24.681,r.h-.063,z,1.411,.461)
}

function archives(r:Room){
  const {m}=r
  const left=25.832,right=40.51
  partition(r,[left,9.878],[left,26.001],paint)
  partition(r,[right,9.878],[right,26.001],paint)
  partition(r,[left,26.001],[right,26.001],paint)
  partition(r,[left,16.118],[right,16.118],paint)
  r.divider(33.167,9.878,14.686,pi,paint,2.391,true,r.h,'Mennonite Archives')
  partition(r,[28.719,9.878],[28.719,13.438],paint)
  partition(r,[left,13.438],[28.719,13.438],paint)
  locked(r,28.834,11.688,half,'Archivist')
  partition(r,[35.528,9.878],[35.528,12.713])
  partition(r,[35.528,12.713],[right,12.713])
  locked(r,37.496,12.824,0,'Copier')
  locked(r,29.521,15.984,pi,'Archive storage')
  r.zone('Schiedel Archive Processing Room',32.111,13.069,6.58,5.936)
  for(const u of [32.864,36.432]){
    r.prop('workstation',u,15.361,pi,0,.932)
    r.block(u,15.361,1.289,1.177,0,1.304)
  }
  // Closed archive storage behind the processing office. The shelf
  // end panels remain visible through the clerestories.
  for(let i=0;i<13;i++){
    const x=26.416+1.088*i
    m.box(x,1.209,22.234,.933,2.405,6.087,0xc7c5b5,STEEL)
    m.box(x,.083,22.234,.964,.161,6.133,iron,STEEL)
    m.box(x,1.416,19.151,.271,.364,.056,iron)
    m.box(x,1.498,19.112,.175,.081,.047,cream)
  }
  for(const z of [12.179,13.884,15.589,17.294,18.999,20.704]){
    r.bench('workstation',25.021,z,-half)
  }
  for(let j=0;j<3;j++){
    const z=12.381+j*3.222
    r.bench('carrel',19.716,z,half)
    r.bench('carrel',19.716,z+1.197,half)
  }
  r.zone('Library computers',22.551,15.417,6.281,12.621)
  commonRoom(r,21.371,9.843,0,0x788858,false)
  commonRoom(r,22.973,23.311,-half,0x858b44)
  r.plant(21.197,25.144,true,1.131)
  for(let j=0;j<4;j++){
    const z=11.907+j*3.962,x=45.083-j*.616
    r.bench('carrel',x,z,-half)
    if(j<3)r.bench('carrel',x-.143,z+1.233,-half)
  }
  for(let i=0;i<6;i++)r.bench('carrel',26.819+i*1.629,29.037-.122*i,pi-.073)
  for(let i=0;i<5;i++){
    const x=41.023,z=11.577+i*2.431
    r.shelf(x,z,2,half)
    bookcase(r,x,z,half,2.411,.603,[1])
  }
  softSeat(r,42.217,27.152,-2.425,0x6e8a4d)
  softSeat(r,40.657,27.361,-3.192,0x9e6943)
  r.plant(41.681,28.063)
  r.shelf(31.653,26.492,8)
  bookcase(r,31.653,26.492,0,9.6,.603,[1])
  panelLights(r,22.861,17.276,2,5,3.247,3.222)
  panelLights(r,32.889,13.078,4,2,3.151,3.068)
  panelLights(r,31.73,27.317,6,1,3.369,0)
  for(let i=0;i<7;i++)light(m,44.598-i*.491,r.h-.115,6.165+i*3.083)
  hanging(r,[40.654,23.761],half,2.033,1.556,0x784633)
  hanging(r,[25.683,23.439],-half,1.651,1.473,0x994432)
  r.zone('Archive corridor',42.131,17.781,3.425,17.876)
}

function desk(r:Room,x:number,z:number,n=3){
  const {m}=r
  const p=wing(x,z)
  m.frame(p[0],0,p[1],angle,()=>{
    m.box(0,.746,0,1.12,.074,2.405,oak,WOOD)
    for(const i of [-1,1]){
      m.box(0,.341,i*.911,.928,.668,.047,trim,STEEL)
      m.box(0,.037,i*.911,.929,.046,.228,iron)
    }
  })
  r.block(...p,1.109,2.407,angle,.785,false)
  for(const i of [-1,1])for(let j=0;j<n;j++){
    const q=wing(x+i*.837,z+(j-(n-1)*.5)*.747)
    r.prop('chair-grey',...q,angle-i*half)
    r.block(...q,.463,.451,angle-i*half,.935,false)
    if(r.rnd()<.153)r.patron('study',...q,angle-i*half)
    else r.seat(...q,angle-i*half)
  }
}

function study(r:Room){
  const {m}=r
  const a=angle+pi
  for(const [lo,hi] of [[0,3.138],[3.138,6.292]]){
    const u=(lo+hi)*.5
    partition(r,wing(lo,0),wing(lo,4.094))
    r.divider(...wing(u,4.094),hi-lo,angle,paint,0,true,r.h,'Study room')
    m.frame(...xyz(wing(u,2.086),0),angle,()=>{
      m.box(0,.741,0,1.496,.044,.702,oak,WOOD)
      m.box(0,.356,0,1.219,.701,.196,iron,STEEL)
    })
    r.block(...wing(u,2.086),1.495,.704,angle,.785,false)
    for(const s of [-1,1])for(const k of [-1,1]){
      const p=wing(u+.364*s,2.086+k*.613)
      r.prop('chair-grey',...p,angle+(k>0?pi:0))
      r.block(...p,.469,.458,angle,.94,false)
      r.seat(...p,angle+(k>0?pi:0))
    }
    writingBoard(r,...wing(lo+.129,1.875),1.837,angle+half)
    r.zone('Library study room',...wing(u,2.093),hi-lo-.133,3.869,angle)
  }
  partition(r,wing(6.292,0),wing(6.292,4.094))
  r.divider(...wing(0,10.721),6.671,a+half,paint,.648,true,r.h,'Archive reading')
  desk(r,3.213,7.215)
  desk(r,3.213,10.469)
  const title='Lorraine Roth Archive Reading Room'
  r.zone(title,...wing(3.168,9.121),6.064,7.751,angle)
  r.label(title,...xyz(wing(.169,11.427),2.431),3.312,.246,angle+half,teal)
  r.divider(...wing(28.639,14.616),7.342,a,paint)
  locked(r,...wing(26.934,14.466),a,'Stairs')
}
function xyz([x,z]:Pt,y:number):[number,number,number]{return [x,y,z]}

function stacks(r:Room){
  const {m}=r
  // Three groups of seven parallel ranges. The two cross aisles lead
  // directly to carrels along the bay windows of the old academic wing.
  for(const u of [10.859,17.874,24.889]){
    for(let j=0;j<7;j++){
      const v=3.653+j*1.534
      const [x,z]=wing(u,v)
      r.shelf(x,z,5,angle)
      bookcase(r,x,z,angle,6,.603)
      for(const k of [-1,1]){
        const [a,b]=wing(u+k*3.013,v)
        m.box(a,1.081,b,.046,2.164,.566,0xd5cfbe,STEEL,angle)
        m.box(a,1.626,b,.052,.219,.42,0x786c5e,0,angle)
      }
    }
    for(let i=0;i<4;i++){
      const x=u-2.069+i*1.37
      r.bench('carrel',...wing(x,.847),angle)
    }
  }
  for(const v of [2.475,3.644,4.813,9.286,10.455])r.bench('carrel',...wing(30.597,v),angle-half)
  r.zone('Milton Good Library',...wing(17.304,7.829),21.326,14.56,angle)
  r.plant(...wing(30.325,13.258))
  r.plant(...wing(30.077,1.114))
  for(let j=0;j<6;j++)for(let i=0;i<10;i++){
    const [x,z]=wing(1.724+i*3.121,1.036+j*2.476)
    m.frame(x,r.h-.077,z,angle,()=>{
      m.box(0,0,0,1.559,.106,.477,trim,STEEL)
      m.box(0,-.06,0,1.462,.026,.426,0xfff5df,LIGHT)
    })
  }
}

export function grebelLibrary(r:Room){
  circulation(r)
  archives(r)
  const h=r.h
  r.h=12.195-r.y
  study(r);stacks(r)
  r.h=h
}
