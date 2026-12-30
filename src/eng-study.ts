import {label as words} from './things/localized-text-system/city.ts'
import type {Room} from './room.ts'
import {local} from './geo.ts'
import {CARPET,GLASS,LIGHT,PAINT,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {half,pi,ink,ivory,oak,silver,cup,book} from './furniture.ts'
import {projection} from './theatre.ts'
import {longLight,pods} from './eng-atrium.ts'
import {pingPong} from './eng-ping.ts'

const steel=0x3f4245,laminate=0xd3c9bb
function groupTable(r:Room,x:number,z:number,n:number,a=0,pitch=.845,chairs=true){
  const {m}=r,w=pitch*n
  m.frame(x,0,z,a,()=>{
    m.box(0,.731,0,w,.051,.881,laminate,35)
    m.box(0,.695,0,w-.086,.034,.802,steel,STEEL)
    for(const side of [-1,1]){
      const u=side*(w*.5-.146)
      m.box(u,.352,0,.097,.683,.093,steel,STEEL)
      m.box(u,.034,0,.088,.046,.711,steel,STEEL)
    }
    m.box(0,.757,0,.294,.009,.091,silver,STEEL)
    for(let k=0;k<3;k++)m.box((k-1)*.072,.766,0,.051,.012,.049,ink)
    if(r.rnd()<.47)cup(m,-w*.311,.762,.261)
    if(r.rnd()<.24)book(m,w*.274,.773,-.162,.123,0x385560)
  })
  r.block(x,z,w,.907,a,.788,false)
  if(!chairs)return
  for(const j of [-1,1])for(let i=0;i<n;i++){
    const [u,v]=local(x,z,a,pitch*(i-(n-1)*.5),j*.685),yaw=a+(j===1?pi:0)
    r.prop('chair-grey',u,v,yaw)
    if(r.rnd()<.19){
      r.patron('study',u,v,yaw)
      r.prop('laptop',...local(u,v,yaw,0,.489),yaw,.761,.822)
    }else r.seat(u,v,yaw)
  }
}
function lowTable(r:Room,x:number,z:number){
  const m=r.m
  m.box(x,.204,z,1.278,.395,.738,0xe2dfd9,PAINT)
  m.box(x,.415,z,1.301,.052,.761,0xcac8c2,35)
  r.block(x,z,1.289,.741,0,.429,false)
}
function whiteboard(r:Room,x:number,z:number,a:number,w:number){
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,1.476,0,w,1.368,.059,steel,STEEL)
    r.m.box(0,1.474,.031,w-.062,1.299,.011,0xe6e8e1,PAINT)
    r.m.box(0,.793,.054,w,.027,.125,silver,STEEL)
    for(let i=0;i<3;i++)r.m.box(-w*.377+i*.175,.817,.071,.126,.019,.022,[0x344787,ink,0xb51f2f][i])
  })
}

// Official open study areas and the between-events arrangement on level 2.
// https://uwaterloo.ca/engineering/studyspaces
// https://uwaterloo.ca/engineering-event-spaces/
function quietStudy(r:Room){
  const {m}=r
  r.zone('E7 1302 · Quiet Study',-19.253,-.718,26.624,11.787)
  r.label('1302   QUIET STUDY',-19.252,2.628,5.246,2.449,.332,0,steel,ivory)
  r.carpet(-19.173,-2.813,26.801,8.338,0x535454)
  r.carpet(-14.575,3.21,17.48,3.721,0x535454)
  // The three parallel islands and wall-length counter are on E7-01.
  for(const [x,z] of [[-23.69,-3.157],[-14.899,-3.157],[-14.899,1.846]]){
    groupTable(r,x,z,4,half,.903)
    m.box(x,1.004,z,.038,.507,3.589,0x777f86,CARPET)
    for(const s of [-1,1])m.box(x,1.037,z+s*1.762,.063,.565,.031,steel)
  }
  for(const x of [-28.124,-19.319,-10.583]){
    groupTable(r,x,-3.671,4,half)
    longLight(r,x,-2.863,6.71,r.h-.395,half)
  }
  for(const x of [-21.851,-10.677])groupTable(r,x,2.217,3,half)
  for(let i=0;i<6;i++)r.bench('carrel',-31.9,-5.964+i*1.121,half)
  m.box(-6.517,1.231,2.103,.312,2.444,3.183,0x424449,SLATS)
  r.block(-6.51,2.103,.342,3.195,0,2.451)
  r.plant(-6.891,-5.964)
  r.prop('bin',-7.093,4.417)
}

function pitch(r:Room){
  const {m}=r,x=-38.798
  r.zone('E7 2334 · Pitch Space',x,28.531,7.578,11.663)
  r.carpet(x,28.591,7.696,11.394,0x494b4c)
  // Nine tiled displays sit in a single, dark framed media wall.
  m.box(x,2.149,22.837,7.241,4.286,.193,0x2f3033,PAINT)
  for(let i=0;i<=6;i++)m.box(x+(i-3)*1.165,2.139,22.942,.017,4.281,.026,ink)
  projection(r,x,23.012,0,4.75,2.278,2.665,'University of Waterloo',[x-2.625,23.813])
  for(let i=-1;i<=1;i+=2){
    m.box(x+i*.792,2.278,23.103,.016,2.661,.018,steel,STEEL)
    m.box(x,2.278+i*.445,23.103,4.749,.015,.019,steel,STEEL)
  }
  pingPong(r,x,28.605,half)
  for(const s of [-1,1]){
    const X=x+s*2.781
    for(const u of [-2,-1,1,2])r.bench('seat-grey',X,28.903+u*1.344,-s*half)
    r.plant(X,33.518)
    longLight(r,X,28.572,9.796,r.h-.429,half)
  }
}
function event(r:Room){
  const {m}=r
  r.zone('E7 2472 · Event Space',14.236,28.417,21.082,12.089)
  m.horizontal(14.424,.008,28.417,20.791,12.047,0x9e9998,TILE)
  for(let j=0;j<2;j++){
    const x=8.911+j*10.394
    projection(r,x,34.234,pi,5.891,2.588,2.922,'',[x+1.754,33.381])
    r.screens[r.screens.length-1].owner='E7 2472'
    // The floor plates between banquet grids provide power and data.
    for(let i=0;i<3;i++)for(let k=0;k<3;k++){
      const X=x+(i-1)*3.32,Z=25.362+k*3.248
      m.horizontal(X,.018,Z,.278,.178,silver,STEEL)
      m.horizontal(X,.022,Z,.189,.106,ink)
    }
  }
  for(const x of [6.722,11.452,16.173,20.909]){
    groupTable(r,x,26.144,3)
    groupTable(r,x,29.646,3)
  }
  for(const x of [7.587,13.807,20.259]){
    r.bench('sofa-grey',x-1.422,32.523,half)
    r.bench('sofa-grey',x+1.422,32.523,-half)
    lowTable(r,x,32.523)
  }
  for(const z of [24.22,27.371,30.581,33.702]){
    r.bench('seat-grey',23.985,z,-half)
    for(let i=0;i<5;i++)longLight(r,6.31+i*4.199,z,3.589,r.h-.369)
  }
  r.prop('bin',23.981,22.937)
  r.plant(4.9,23.018)
  m.box(18.822,.476,33.606,.809,.931,.46,steel,PAINT)
  m.box(18.822,.975,33.606,.912,.065,.593,oak,WOOD)
  r.prop('display',18.822,33.619,0,1.011,.784)
  r.block(18.822,33.606,.907,.598,0,1.187)
}
function groups(r:Room){
  if(r.level===2){
    const list=[[-31.303,2342],[-28.29,2344],[-25.27,2346],[-22.06,2348],[-18.793,2352],[5.549,2466],[8.533,2464],[12.129,2462],[16.621,2458],[20.282,2456],[23.251,2454]]
    for(const [x,id] of list){
      const big=id===2462||id===2458
      const X=big?id===2462?12.16:16.58:x
      r.zone('E7 '+id,X,19.664,big?4.154:2.917,4.39)
      r.label(String(id),X,2.494,17.073,.629,.254,pi,steel,ivory)
      groupTable(r,X,19.849,big?3:2,half)
      if(id!==2454&&id!==2456)whiteboard(r,X+(big?2.049:1.342),19.804,-half,2.079)
    }
  }
  if(r.level>=3&&r.level<=5){
    for(const [index,[a,b]] of pods(r.level).entries()){
      if(r.level===5&&index===2)continue
      const X=(a+b)*.5,id=r.level===3?3342+index*4:r.level===4?[4342,4346,4352,4446,4444][index]:[5342,5344][index]
      if(r.level===3){
        for(let j=0;j<2;j++){
          const x=X+(j-.5)*3.876
          const n=index===2?3352+j*2:id+j*2
          r.zone('E7 '+n,x,21.672,3.882,3.574)
          groupTable(r,x,21.975,2)
          r.label(String(n),x,2.479,19.742,.684,.252,pi,steel,ivory)
        }
      }else{
        r.zone('E7 '+id,X,21.672,b-a,3.581)
        groupTable(r,X,21.837,b-a>7?5:2)
        r.label(String(id),X,2.479,19.742,.684,.252,pi,steel,ivory)
        whiteboard(r,a+.305,21.895,half,1.944)
      }
    }
  }
}
// The three E5 3812A tables are individually drawn on the plan. The
// first is longer, with a power module at the end facing the stairs.
function windowTables(r:Room){
  const {m}=r
  r.zone('E5 3812A · Study',5.586,61.973,8.948,4.183)
  for(const [x,z,d] of [[3.073,62.393,2.146],[5.639,62.698,1.536],[8.205,62.698,1.536]]){
    m.box(x,.732,z,1.242,.064,d,0xe0d9cc,35)
    m.box(x,.679,z,1.154,.041,d-.078,steel,STEEL)
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        m.box(x+s*.541,.352,z+k*(d*.5-.133),.051,.692,.062,silver,STEEL)
        const u=x+s*.854,v=62.696+k*.373,a=-half*s
        r.prop('chair-grey',u,v,a)
        if(r.rnd()<.27){
          r.patron('study',u,v,a)
          r.prop('laptop',x+s*.327,v,a,.767,.841)
        }else r.seat(u,v,a)
      }
    }
    if(x<4)m.box(x,.776,z-.924,.199,.027,.212,steel,STEEL)
    r.block(x,z,1.251,d,0,.776,false)
  }
  m.post(1.233,0,63.471,r.h,.317,0xa6a5a0,16,.317,STONE)
  r.barriers.circle(...r.world(1.233,63.471),.318,r.y-.1,r.h)
}
function lounge(r:Room,x:number,z:number){
  for(const s of [-1,1]){
    r.bench('seat-grey',x+s*.506,z-.989,0)
    r.bench('seat-grey',x+s*.506,z+.989,pi)
  }
  lowTable(r,x,z)
}
export function studyFive(r:Room){
  const {m,level:n,h}=r
  if(n<3)return
  if(n===3){
    windowTables(r)
    // Dark departmental wall, low chairs and tables visible at the top
    // of the stairs in the UW tour of the Mechanical Engineering spaces.
    const paint=0x3e393b
    m.box(-5.648,h*.5,61.309,.118,h,4.661,paint,PAINT)
    r.label('Department of Mechanical',-5.58,2.288,61.223,3.392,.295,half,paint,ivory)
    r.label('& Mechatronics Engineering',-5.58,1.99,61.375,3.638,.295,half,paint,ivory)
    r.wall([-5.644,58.973],[-5.644,63.663],.069,h)
    for(const z of [61.317,62.351])r.bench('seat-grey',-5.039,z,half)
    for(const x of [-3.901,-2.873])r.bench('seat-grey',x,63.186,pi)
    r.bench('sofa-grey',-3.354,60.129,0)
    lowTable(r,-3.431,61.609)
    r.plant(-1.838,63.244,false)
    r.prop('bin',-5.058,59.674)
    r.zone('Mechanical & Mechatronics Engineering',-2.873,61.125,5.701,5.254)
  }
  if(n===6){
    // SYDE lists informal study between the buildings. The current plan
    // numbers this open lobby 6101 and marks the vending area as 6101A.
    r.zone('E5 6101 · Study lounge',-1.004,37.803,9.655,4.89)
    groupTable(r,-1.451,38.34,2,0,.799)
    r.label('Systems Design Engineering',-5.868,2.243,37.135,2.218,.31,half,steel,ivory)
    r.label('6101',-5.868,1.934,37.993,.512,.224,half,steel,ivory)
    for(const [i,label] of ['drinks','vend'].entries()){
      const z=37.706+i*1.115
      r.bench(label,3.456,z,-half)
      r.counter(i?words('eng-study.counter.get-a-snack'):words('eng-study.counter.get-a-cold-drink'),2.977,z,i?'snack':'drink')
    }
  }
  // The same lobby projects into the junction between the two buildings.
  lounge(r,-3.981,37.714)
  if(n<6){
    r.bench('seat-grey',.998,37.217,half)
    r.bench('seat-grey',.998,38.21,half)
  }
  for(const x of [-4.281,2.573])longLight(r,x,37.648,3.296,h-.157,half)
  m.horizontal(-.88,.007,37.732,9.649,4.24,0x6f7070,CARPET)
  r.prop('bin',-5.378,39.438)
  if(n===4||n===5)r.plant(3.417,39.416)
}
export function studySeven(r:Room){
  if(r.level===1){
    quietStudy(r)
    r.zone('E7 1414 · Open Study',1.094,29.749,13.488,8.859)
  }else if(r.level===2){
    pitch(r)
    event(r)
  }else if(r.level===6){
    // 6364 opens directly off 6822. Keep the doors across to E5 and
    // the elevators on the east side of the gallery clear.
    lounge(r,-3.964,19.795)
    lounge(r,-3.942,11.684)
    groupTable(r,-3.11,4.369,3,half)
    r.plant(-4.764,17.563)
    r.prop('bin',3.39,13.494,pi)
  }else if(r.level===7){
    r.zone('E7 7301 · Open Study',.633,-4.586,7.066,5.105)
    r.bench('sofa-grey',-.763,-5.971,0)
    r.bench('sofa-grey',1.971,-5.971,0)
    r.bench('seat-grey',-1.979,-4.003,half)
    r.bench('seat-grey',3.026,-4.003,-half)
    lowTable(r,.479,-4.831)
    r.plant(.525,-6.317)
  }
  groups(r)
}
