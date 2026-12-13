import {CARPET,TILE} from './mesh.ts'
import {pi,half,iron} from './west-shell.ts'
import {locked,partition,residenceDoors,staffCounter} from './west-college.ts'
import {renClass,renOffices} from './west-renison-academic.ts'
import {commonRoom,notice,panelLights,softSeat,writingBoard} from './west-furnish.ts'
import {hanging,oval} from './west-grebel-lobby.ts'
import type {Room} from './room.ts'

const paper=0xe6dfd3,sage=0x718f84,teal=0x238d8d,oak=0xb08a5a
const start=9.307,left=39.367,right=42.127
function registrar(r:Room){
  const {m}=r
  staffCounter(r,36.712,22.491,0,4.193,'Registrar’s Office',oak)
  partition(r,[34.462,20.434],[left,20.434],teal)
  partition(r,[left,20.434],[left,23.126],paper)
  partition(r,[34.462,22.527],[34.462,24.576],paper)
  renOffices(r,[left,14.861],half,11.163,3,'Social Development Studies')
  renOffices(r,[right,16.581],-half,14.522,4,'Advising')
  partition(r,[right,23.843],[48.996,23.843],paper)
  for(const [x,t] of [[44.853,'1607'],[47.261,'Office']] as const)
    locked(r,x,23.977,0,t)
  r.zone('Registrar’s Office',36.796,24.633,4.821,3.181)
  r.zone('Social Development Studies',40.776,16.578,2.662,14.562)
  notice(r,43.461,23.96,1.446,0,'Advising')
  m.horizontal(40.716,.012,17.16,2.641,15.624,0x938d87,CARPET)
  for(let j=0;j<4;j++)softSeat(r,31.562+j*1.089,25.249,0,j%2?0x7b7d76:0x92573b)
  r.plant(35.458,25.119)
  r.zone('Founders entrance',31.721,27.368,6.327,5.483)
  panelLights(r,40.775,16.804,1,5,0,3.055)
  panelLights(r,36.783,22.017,2,1,2.137,0)
}
function eastResidence(r:Room){
  const a=-14.683,b=5.528
  for(const x of [left,right])residenceDoors(r,x,(a+b)/2,b-a,x===left?half:-half,6)
  partition(r,[34.462,b],[left,b],paper)
  partition(r,[right,b],[47.144,b],paper)
  partition(r,[34.462,start],[left,start],paper)
  partition(r,[right,start],[47.144,start],paper)
  for(const x of [35.607,36.617])softSeat(r,x,6.161,0,0x607c80)
  r.zone('East residence',40.721,-2.672,2.664,23.777)
  r.carpet(40.758,-2.746,2.531,23.687,0x817970)
  notice(r,36.736,9.178,2.799,pi,'East Wing')
  for(const x of [43.623,45.693])locked(r,x,5.652,0,'Washroom')
  r.plant(46.341,8.611)
  panelLights(r,40.768,-2.827,1,7,0,3.442)
  panelLights(r,40.616,7.311,3,1,4.671,0)
}
function southResidence(r:Room){
  const z0=37.268,z1=58.709
  for(const k of [-1,1]){
    const x=35.33+k*1.584
    residenceDoors(r,x,(z0+z1)*.5,z1-z0,-half*k,6)
    partition(r,[x,z0],[k>0?41.666:28.393,z0],paper)
    partition(r,[x,z1],[k>0?41.666:28.393,z1],paper)
  }
  r.zone('South residence',35.427,48.814,4.127,24.883)
  r.carpet(35.311,48.102,2.861,20.899,0x826f65)
  panelLights(r,35.413,48.309,1,8,0,3.005,r.level===2?3.281:r.h-.141)
  panelLights(r,36.444,60.209,1,1,0,0,r.level===2?3.281:r.h-.141)
  locked(r,31.113,37.138,pi,'Residence')
  if(r.level===1)locked(r,36.541,61.335,pi,'Residence')
  else notice(r,34.554,61.356,1.442,pi,'South Wing')
}

function upperOffice(r:Room){
  const h=r.h
  r.h=3.468
  renOffices(r,[39.374,17.146],half,15.685,4,'Human Resources')
  renOffices(r,[42.112,17.146],-half,15.685,4,'Administration')
  partition(r,[34.462,24.975],[39.374,24.975],paper)
  partition(r,[42.112,24.975],[48.996,24.975],paper)
  locked(r,36.478,25.087,0,'President’s Office',0x694327,1.213)
  hanging(r,[44.219,25.12],0,2.017,1.062,0x836139)
  notice(r,47.251,25.092,2.339,0,'Administration')
  panelLights(r,40.744,17.644,1,5,0,3.398)
  softSeat(r,40.153,10.169,0,0x806657)
  softSeat(r,41.334,10.169,0,0x715a4d)
  commonRoom(r,31.234,26.503,0,0x5b7f7e,false)
  commonRoom(r,45.288,28.417,pi,0x93805a)
  r.zone('Founders administration',40.668,18.738,2.622,18.239)
  r.h=h
}

function eastLift(r:Room){
  partition(r,[62.16,-3.511],[62.16,1.568],paper)
  partition(r,[62.16,1.568],[66.372,1.568],paper)
  partition(r,[66.372,-3.511],[66.372,1.568],paper)
  locked(r,63.285,1.689,0,'Washroom')
  notice(r,65.19,1.714,1.392,0,'East Side')
  panelLights(r,64.218,3.432,3,1,3.247,0)
  r.plant(68.672,4.989)
}

function eastBasement(r:Room){
  const x=61.878
  r.zone('East Side offices',60.466,17.82,2.491,33.526)
  partition(r,[x,5.746],[69.371,5.746],paper)
  locked(r,65.451,5.62,pi,'Office')
  renOffices(r,[x,11.046],-half,10.596,3,'Offices')
  renOffices(r,[x,20.973],-half,9.256,3,'Meeting rooms')
  renOffices(r,[x,30.312],-half,9.422,3,'Offices')
  notice(r,59.21,27.188,2.034,half,'East Side')
  r.carpet(60.514,19.679,2.394,29.269,0x85837d)
  panelLights(r,60.479,20.22,1,9,0,3.174)
  r.plant(61.151,34.323)
}

// The 2013 wing is joined by a lower, glazed link.
function school(r:Room){
  const m=r.m
  r.zone('School of Social Work',60.417,11.842,2.522,28.414)
  r.zone('East Side Extension',54.04,27.734,10.046,6.421)
  r.carpet(60.552,13.533,2.379,20.278,0x756f6b)
  const x=61.878
  partition(r,[x,5.746],[69.371,5.746],paper)
  notice(r,64.757,5.585,3.612,pi,'Social Work')
  r.divider(x,10.429,9.364,-half,paper,2.47,true,r.h,'Meeting room')
  oval(r,65.776,10.41,2.453,4.746,8)
  writingBoard(r,65.716,5.878,3.278,0)
  r.zone('Social Work seminar',65.551,10.414,7.323,9.036)
  partition(r,[x,15.111],[69.371,15.111],paper)
  partition(r,[x,15.111],[x,24.314],paper)
  renClass(r,'Social Work classroom',65.624,15.111,0,7.493,9.203,4,2,-1)
  staffCounter(r,66.697,26.242,0,4.221,'Social Work',0xac7348)
  r.plant(68.819,25.074)
  r.plant(59.634,25.188)
  for(const u of [50.994,52.104,53.214])softSeat(r,u,30.199,pi,sage)
  r.plant(56.854,25.301)
  for(let j=0;j<3;j++)softSeat(r,64.786+j*1.238,34.346,pi,0xab7150)
  commonRoom(r,61.885,31.678,pi,0x558b82)
  m.box(65.574,1.516,34.87,5.915,2.684,.064,teal)
  hanging(r,[65.554,34.786],pi,2.541,1.017,0x796156)
  m.box(58.798,r.h-.234,27.886,.166,.402,3.372,0x395f4b)
  r.label('SCHOOL OF SOCIAL WORK',58.711,r.h-.226,27.886,3.071,.284,-half,0x395f4b)
  panelLights(r,60.479,15.742,1,7,0,3.06)
  panelLights(r,65.54,10.329,2,3,3.882,3.136)
  panelLights(r,54.086,27.726,3,1,3.412,0)
  panelLights(r,64.178,29.844,3,3,3.235,3.158)
}
export function founders(r:Room){
  const {m,level:n}=r
  if(n<2)eastLift(r)
  if(n===0){eastBasement(r);return}
  if(n>2)return
  if(n===1){registrar(r);eastResidence(r);school(r)}
  else upperOffice(r)
  southResidence(r)
  const y=n===1?r.h:3.491
  panelLights(r,38.729,28.487,6,2,3.509,3.085,y-.127)
  panelLights(r,32.199,34.231,2,1,3.312,0,y-.12)
  for(const u of [30.017,31.089])softSeat(r,u,35.934,pi,sage)
  renOffices(r,[45.928,31.33],pi,5.991,2,'Residence')
  partition(r,[42.932,31.33],[42.932,37.268],paper)
  for(const x of [46.192,47.346])softSeat(r,x,30.692,pi,0x97563d)
  m.horizontal(38.614,.008,28.476,20.459,2.973,0xb3aa9e,TILE)
  m.box(34.642,2.516,28.088,.128,.379,2.561,0x345246)
  r.label('FOUNDERS',34.573,2.519,28.084,2.25,.272,-half,0x345246)
  for(const v of [27.119,29.095])m.post(34.634,2.677,v,y-2.667,.012,iron,6)
  r.zone('Founders',38.779,28.816,20.371,3.479)
}
