import {label as words} from './things/localized-text-system/city.ts'
import type {Room} from './room.ts'
import {LIGHT,STEEL,WOOD} from './mesh.ts'
import {local} from './geo.ts'
import {half,pi,iron,trim,cream} from './west-shell.ts'
import {partition,locked} from './west-college.ts'
import {panelLights,softSeat,writingBoard} from './west-furnish.ts'
import {projector} from './west-grebel-rooms.ts'
import {hanging,kitchenette,oval,squareTable} from './west-grebel-lobby.ts'

const plaster=0xe6e4da,cedar=0x986942,plum=0x643454,green=0x66784e
const west=25.714,middle=32.583,east=40.163,north=16.934
function office(r:Room,x:number,z:number,a:number,w:number,id:string){
  partition(r,local(x,z,a,-w/2,0),local(x,z,a,w/2,0),plaster)
  locked(r,...local(x,z,a,w*.5-.962,.124),a,id,cedar)
}

function arrival(r:Room,rise:number){
  const {m}=r
  m.box(20.621,.501,11.748,2.738,.996,.747,cedar,WOOD)
  m.box(20.622,1.049,11.748,2.902,.124,.864,0x454746)
  m.box(20.621,.931,11.359,2.759,.119,.077,cream)
  r.prop('display',20.036,11.874,0,rise+1.111)
  r.block(20.624,11.743,2.911,.842,0,1.119)
  r.patron('counter',20.558,12.551,pi)
  r.label('Peace Advancement',20.581,.584,11.349,2.007,.265,pi,cedar)
  r.label('4201',20.581,2.73,13.592,.61,.258,pi,plum)
  const rows=[13.716,16.806,19.938,23.152,26.944]
  for(let i=0;i<4;i++){
    const v=rows[i],w=rows[i+1]-v,u=i===0?18.967:19.042+Math.max(0,i-2)*.602
    partition(r,[u,v],[23.858,v])
    office(r,23.858,v+w*.5,half,w,String(4203+2*i))
  }
  partition(r,[21.024,26.944],[23.858,26.944])
  partition(r,[25.66,7.641],[25.66,11.896])
  partition(r,[25.66,11.896],[38.274,11.896])
  partition(r,[38.274,11.896],[38.274,7.658])
  partition(r,[30.811,7.658],[38.274,7.658])
  partition(r,[30.811,3.785],[38.274,3.785])
  partition(r,[30.811,6.654],[38.274,6.654])
  partition(r,[30.811,3.785],[30.811,7.666])
  partition(r,[38.274,3.785],[38.274,-1.718])
  for(const z of [8.639,10.749])locked(r,38.392,z,half,'Washroom')
  locked(r,38.397,1.03,half,'Service')
  r.prop('green',21.352,8.382,0,rise)
  r.block(21.352,8.382,.48,.483,0,.709,false)
  panelLights(r,22.169,10.832,2,2,3.319,2.847)
  panelLights(r,39.388,6.024,1,4,0,3.017)
  panelLights(r,24.827,20.779,1,4,0,3.253)
}

function exhibition(r:Room){
  const {m}=r
  r.zone('Grebel Gallery',31.691,14.407,13.322,4.894)
  r.zone('Buzz Space',43.076,9.939,5.587,4.11)
  partition(r,[east,12.241],[46.001,12.241])
  r.divider(east,14.586,north-12.238,-half,plaster,.027,true,r.h,'Affiliates')
  partition(r,[east,north],[45.405,north])
  r.zone('Affiliate offices',42.895,14.414,5.195,4.498)
  for(const x of [41.207,42.927,44.581]){
    m.box(x,.736,16.319,1.521,.084,.872,cedar,WOOD)
    m.box(x,.352,16.324,1.019,.696,.729,cedar,WOOD)
    r.block(x,16.318,1.525,.866,0,.781,false)
  }
  partition(r,[35.616,14.135],[38.763,14.135])
  partition(r,[38.763,14.135],[38.763,north])
  partition(r,[35.616,14.135],[35.616,north])
  locked(r,37.106,14.016,pi,'Copier')
  for(let j=0;j<6;j++){
    const x=26.928+1.981*j
    hanging(r,[x,12.047],0,1.408,1.14,j%2?0x37563f:0x652837)
    m.box(x,1.251,12.058,.061,.058,.032,plaster)
  }
  for(let j=0;j<4;j++)hanging(r,[28.711+j*1.726,north-.153],pi,1.193,1.043,j%2?0x7b3e2c:0x653241)
  m.box(30.681,3.429,12.854,10.651,.078,.089,trim,STEEL)
  for(const x of [25.546,30.761,35.854])m.post(x,3.413,12.854,r.h-3.397,.024,trim,8,.024,STEEL)
  for(let j=0;j<6;j++){
    const x=26.928+1.981*j
    m.tube([x,3.424,12.854],[x,3.168,12.69],.079,.082,iron,8,STEEL)
    m.tube([x,3.168,12.69],[x,3.152,12.681],.078,.078,0xffe3b0,8,LIGHT)
  }
  panelLights(r,30.166,14.514,4,1,3.093,0)
  kitchenette(r,42.93,11.749,pi,4.023)
  r.counter(words('west-grebel-peace.counter.pour-coffee'),42.819,10.89,'coffee')
  m.post(41.479,1.05,9.439,.067,.517,cedar,14,.519,WOOD)
  m.post(41.479,.063,9.439,1,.053,iron,7,.053,STEEL)
  m.post(41.479,0,9.439,.079,.352,iron,11)
  r.block(41.479,9.439,.941,.949,0,1.117)
  for(const z of [8.784,10.097])softSeat(r,45.034,z,-half,green)
  panelLights(r,42.961,9.713,2,1,2.342,0)
}

function seminar(r:Room,rise:number){
  // The gallery doors share a wall. The classroom has its second exit
  // facing the outer offices and a continuous aisle on all four sides.
  const x=(west+middle)*.5
  r.divider(x,north,middle-west,pi,plaster,2.268,false,r.h,'4224')
  partition(r,[west,north],[west,24.869])
  partition(r,[middle,north],[middle,24.869])
  r.divider(x,24.869,middle-west,0,plaster,-2.183,false,r.h,'4224')
  squareTable(r,29.085,21.235,3.419,4.374,4,6,rise)
  projector(r,[middle-.209,21.073],-half,2.992,[31.663,17.852],false,rise)
  writingBoard(r,west+.156,21.186,2.886,half)
  r.zone('Winfield Fretz Seminar Room',29.16,20.979,6.698,7.751)
  panelLights(r,29.189,20.819,2,3,3.612,2.715)
}

function incubator(r:Room,rise:number){
  const {m}=r
  r.divider((east+middle)*.5,north,east-middle,pi,plaster,2.635,true,r.h,'4230')
  r.divider(east,20.453,7.027,half,plaster,-2.157,true,r.h,'Epp Peace Room')
  partition(r,[middle,23.96],[east,23.96])
  for(let j=0;j<3;j++)for(const k of [-1,1]){
    const x=35.24+j*1.693,z=20.476+k*2.765,a=k>0?pi:0
    m.frame(x,0,z,a,()=>{
      m.box(0,.736,0,1.533,.072,.836,0xb38861,WOOD)
      m.box(-.463,.353,0,.417,.711,.733,0x605952)
      for(let i=0;i<3;i++){
        m.box(-.464,.151+.213*i,.367,.384,.181,.064,0x858077)
        m.box(-.47,.192+.214*i,.416,.111,.02,.038,trim,STEEL)
      }
      m.box(.633,.347,0,.067,.692,.717,trim,STEEL)
    })
    r.prop('display',x,z,a,rise+.777)
    r.block(x,z,1.54,.821,a,1.164,false)
    const p=local(x,z,a,.124,.716)
    r.prop('swivel',...p,a+pi,rise)
    r.block(...p,.459,.451,a,.949,false)
    if(r.rnd()<.18)r.patron('study',...p,a+pi)
    else r.seat(...p,a+pi)
  }
  oval(r,36.567,20.478,2.626,1.112,6,rise)
  r.zone('Epp Peace Room',36.329,20.444,7.316,6.831)
  writingBoard(r,middle+.143,20.432,2.992,half)
  panelLights(r,36.371,20.587,3,2,2.551,3.194)
  r.label('PEACE INCUBATOR',38.859,2.749,24.078,2.016,.291,0,plum)
}

function gradHive(r:Room){
  const {m}=r
  r.divider(40.286,4.832,6.194,-half,plaster,1.946,true,r.h,'4202')
  partition(r,[40.286,7.929],[46.761,7.929],plaster)
  r.zone('Grad Hive',43.442,5.769,5.932,4.661)
  m.post(43.197,.421,5.837,.071,.523,cedar,13,.529,WOOD)
  m.post(43.197,.033,5.837,.392,.071,iron,8,.073,STEEL)
  m.post(43.197,0,5.837,.043,.322,iron,9)
  r.block(43.197,5.837,.936,.941,0,.499,false)
  for(const x of [42.025,43.119,44.213])softSeat(r,x,4.333,0,green)
  for(const x of [42.085,43.144,44.182])softSeat(r,x,7.222,pi,0x6e5951)
  softSeat(r,45.465,5.867,-half,green)
  hanging(r,[43.134,7.775],pi,2.779,1.323,plum)
  panelLights(r,43.824,5.887,2,1,2.76,0)
}

function otherOffices(r:Room,rise:number){
  const {m}=r
  r.divider(40.489,25.087,5.871,pi,plaster,1.638,false,r.h,'4216')
  partition(r,[37.557,25.087],[37.557,29.11])
  partition(r,[43.422,25.087],[43.422,27.435])
  r.zone('Regehr Room',40.163,27.149,5.41,3.557)
  oval(r,40.314,27.099,2.827,1.336,8,rise)
  panelLights(r,40.338,27.015,2,1,2.469,0)
  const bounds=[21.616,25.633,30.711,34.018,37.557]
  for(let j=0;j<4;j++){
    const u=bounds[j],v=bounds[j+1]
    office(r,(u+v)*.5,26.95,pi,v-u,['Think Tank','4222','4220','4218'][j])
    if(j!==3)partition(r,[v,26.951],[v,29.762-.066*(v-25.611)])
  }
  panelLights(r,29.767,25.87,4,1,3.831,0)
  for(const z of [16.551,19.371,22.191,24.319])m.box(41.957,r.h-.066,z,.611,.119,1.203,cream,LIGHT)
}

export function peace(r:Room,rise:number){
  arrival(r,rise)
  exhibition(r)
  seminar(r,rise)
  incubator(r,rise)
  gradHive(r)
  otherOffices(r,rise)
}
