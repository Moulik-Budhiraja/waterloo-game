import {half,pi,ink,ivory,silver} from './furniture.ts'
import {local,type Pt} from './geo.ts'
import {CHALKBOARD,CARPET,FORMWORK,LIGHT,PAINT,PANEL,PLASTER,STEEL,WOOD,type Batch} from './mesh.ts'
import {presentation} from './lecture.ts'
import {swingDoors} from './room-door.ts'
import {mapleDesk} from './stc-desks.ts'
import type {Room} from './room.ts'

const white=0xe7e2da,navy=0x182951,blue=0x43b9c5,pearl=0x9da0af,steel=0x68686a
const black=0x191b23,desk=0xd6af78
export const stcCentre=130.917

// Course views and the centre-line of 1012 share this axis. A screen's
// depth is measured toward the entrance at the top of the room.
type Point=(x:number,z:number)=>Pt
const platform:Point=(x,z)=>[z,stcCentre-x]
function board(m:Batch,w:number){
  m.box(0,1.434,.024,w+.11,1.286,.082,silver,STEEL)
  m.box(0,1.434,.077,w,1.201,.034,0x272d39,CHALKBOARD)
  m.box(0,.825,.148,w+.03,.032,.17,0xb5b9b2,STEEL)
  for(let i=0;i<3;i++){
    m.box(-w*.362+i*1.517,.861,.157,.16,.04,.061,0x39383b)
    m.box(-w*.39+i*1.713,.849,.151,.065,.013,.014,ivory)
  }
}
function clock(m:Batch,x:number,y:number,z:number){
  m.frame(x,y,z,0,()=>{
    m.tube([0,0,0],[0,0,.033],.19,.19,steel,20,STEEL)
    m.tube([0,0,.031],[0,0,.044],.162,.162,ivory,20,PAINT)
    m.tube([0,0,.047],[.113,.058,.047],.008,.007,ink,5)
    m.tube([0,0,.047],[-.038,.07,.047],.011,.009,ink,5)
  })
}
function lectern(r:Room,p:Point,v:number,a:number){
  const [x,z]=p(0,v),m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,.077,0,2.555,.154,.756,ink,STEEL)
    for(const u of [-.639,.639]){
      m.box(u,.541,0,1.264,.92,.704,0xa7a4a1,STEEL)
      m.box(u,.54,.36,1.229,.866,.018,0xaaa8a8,PAINT)
    }
    m.box(0,1.023,0,2.675,.072,.807,desk,WOOD)
    m.box(1.89,.595,0,1.244,.594,.702,ivory,STEEL)
    m.box(1.899,.921,.121,1.266,.082,.551,desk,WOOD)
    m.box(1.899,.801,.333,1.28,.399,.055,desk,WOOD)
    for(const s of [-1,1])m.box(1.89+.558*s,.174,0,.072,.338,.614,steel,STEEL)
    m.box(.877,1.193,.006,.067,.316,.079,steel,STEEL)
    m.box(.877,1.29,.031,.532,.323,.051,black)
    m.face(.877,1.291,-.003,.491,.276,0xa2c7e3,LIGHT,pi)
    m.box(.684,1.069,-.169,.439,.02,.157,black)
    m.box(-.943,1.083,0,.126,.045,.168,ink)
    m.tube([-.941,1.085,0],[-.881,1.496,-.133],.012,.011,black,6,STEEL)
    m.tube([-.881,1.496,-.133],[-.84,1.548,-.312],.014,.014,black,6,STEEL)
  })
  r.block(...p(.607,v),3.817,.757,a,1.051)
  r.patron('stand',...p(-1.893,v-.423),a)
  return p(.821,v-.392)
}
function truss(m:Batch,x:number,z:number,h:number,d:number){
  m.frame(x,h,z,0,()=>{
    m.box(0,-.041,0,.752,.079,.607,steel,STEEL)
    if(d>1){
      for(const s of [-1,1]){
        for(const t of [-1,1])m.box(.248*s,-d/2,.246*t,.026,d,.029,silver,STEEL)
        for(let j=0;j<4;j++){
          const y=-d*j/4,v=j%2?.246:-.246
          m.tube([.248*s,y,v],[.248*s,y-d/4,-v],.012,.012,silver,5,STEEL)
          m.tube([v,y,.246*s],[-v,y-d/4,.246*s],.011,.011,silver,5,STEEL)
        }
      }
    }else m.box(0,-d/2,0,.065,d,.065,steel,STEEL)
    m.box(0,-d,0,.593,.072,.556,silver,STEEL)
    m.box(0,-d-.149,0,.56,.266,.554,0x212328,PAINT)
    m.box(0,-d-.136,.165,.605,.073,.128,0x333844,STEEL)
  })
}

// Blue and grey felt baffles alternate. The navy steps run in opposite
// directions on the two sides of the rear door.
function felt(m:Batch,x:number,y:number,z:number,a:number,w:number,h:number,hand:number){
  m.frame(x,y,z,a,()=>{
    m.box(0,0,0,w,h,.084,white,PAINT)
    m.box(0,0,.053,w*.96,h-.051,.07,pearl,PAINT)
    m.box(-w*.273*hand,0,.094,w*.238,h-.059,.027,blue,PAINT)
    m.box(-w*.395*hand,0,.101,w*.101,h-.056,.016,navy,PAINT)
    m.box(.227*hand*w,0,.094,.316*w,h-.062,.027,blue,PAINT)
    m.box(.318*hand*w,0,.108,.124*w,h-.058,.012,navy,PAINT)
    m.box(.11*hand*w,h*.275,.109,.323*w,h*.417,.011,navy,PAINT)
    m.box(0,-h/2,.087,w,.057,.131,ivory,STEEL)
  })
}

function ceiling(m:Batch,y:number,width:number,start:number,depth:number,n:number,count:number,big:boolean,clipped=false){
  if(clipped)m.slab([[-7.72,start],[3.82,start],[7.72,5.791],[7.72,start+depth],[-7.72,start+depth]],y,0xdcd9d2,PANEL,[],true)
  else m.box(0,y+.061,start+depth*.5,width,.117,depth,0xdcd9d2,PANEL)
  for(let j=0;j<n;j++){
    const v=start+(j+.5)*depth/n
    for(let i=0;i<count;i++){
      const u=(i-(count-1)*.5)*2.96
      if(clipped&&u+.66>3.82+v*.675)continue
      if(big&&v<7.6&&Math.abs(u)>4.47+v*.677)continue
      if(big&&Math.abs(v-14.7)<.543)continue
      m.box(u,y-.011,v,.649,.045,1.196,0xa19d98,STEEL)
      m.box(u,y-.039,v,.595,.021,1.164,0xf3f1ee,LIGHT)
      m.box(u,y-.053,v,.12,.011,1.15,0xdeddd8,PAINT)
      if((3*i+j)%9===2){
        m.box(u+1.198,y-.016,v,.543,.034,.561,steel,STEEL)
        for(let k=0;k<3;k++){
          const w=.462-.121*k
          m.box(u+1.198,y-.038-.017*k,v,w,.022,w,k%2?steel:ivory,STEEL)
        }
      }
    }
  }
}

function hanging(m:Batch,w:number,h:number){
  m.box(0,.091,0,w+.149,h+.327,.045,black,PAINT)
  m.face(0,0,.026,w,h,0xe6e4df,PAINT)
  m.face(0,0,-.026,w,h,0xe4e1df,PAINT,pi)
  m.box(0,-h*.5-.043,.011,w+.182,.064,.093,ink,STEEL)
}

// From the rear camera the four drops are at the same depth as the turn
// in the desks. The front presenters use the plaster projection wall.
// All six surfaces update together from a single console.
export const projectionPlane=-177.94
export const dropOffsets=[-8.52,-3.985,3.985,8.52]
export function theatre1012(r:Room){
  const {m}=r,origin=stcCentre,wall=-192.681
  const h=7.892,centre=6.409,w=3.688,d=2.261
  if(r.level===2){
    // At gallery height the chamfer continues without the two openings
    // below. The wall mesh is shared, the collision surface is local.
    for(const s of [-1,1]){
      const end=(u:number)=>local(-188.49,origin+s*8.016,half+s*.979,u,.151)
      r.wall(end(-5.257),end(5.257),.082,h-5.244)
    }
    r.wall([wall-.107,origin-5.036],[wall-.107,origin+5.036],.086,h-5.244)
    swingDoors(r,-167.063,origin,half,2.018,{style:'timber',color:desk,name:'STC 1012 upper exit'})
    return
  }
  const control=lectern(r,platform,-189.955,half)
  presentation(r,...platform(-2.377,wall),half,w,3.932,d,control,0,platform(2.377,wall),
    dropOffsets.map(u=>[...platform(u,projectionPlane),half,centre]))
  r.screens.slice(-6).forEach(s=>s.owner='STC 1012')
  m.frame(wall,0,origin,half,()=>{
    board(m,9.524)
    m.box(0,h*.5,-.105,10.071,h,.166,white,PLASTER)
    m.box(0,4.561,.001,10.053,.016,.022,0xc7c3bc,PAINT)
    m.box(0,.05,.008,10.064,.092,.032,steel)
    m.box(0,.007,2.331,10.02,.013,4.628,0x796b59,CARPET)
    for(const u of dropOffsets)m.frame(u,centre,projectionPlane-wall,0,()=>hanging(m,w,d))
    // Acoustic ceiling follows the clipped corners over the platform.
    const aisle=projectionPlane-wall
    ceiling(m,h,21.908,8.498,17.162,8,6,true)
    m.slab([[-5.113,-.285],[-10.912,8.512],[10.912,8.512],[5.113,-.285]],h,0xdcd9d2,PANEL,[],true)
    for(let i=0;i<3;i++)for(let j=-2;j<2;j++){
      const u=(j+.5)*2.954,v=i*2.394+1.789
      m.box(u,h-.016,v,.641,.05,1.205,0x8e8e90,STEEL)
      m.box(u,h-.043,v,.58,.015,1.161,0xf7f3ed,LIGHT)
    }
    truss(m,0,aisle-3.056,h,2.25)
    for(const s of [-1,1]){
      truss(m,s*2.137,aisle-5.53,h,1.829)
      // The corridor under the rake passes below the side wall here.
      // The lower portion must stop at the return by the eighth row.
      m.box(10.939*s,h*.5,11.93,.055,h,6.883,0xbfb9ae,FORMWORK)
      m.box(10.939*s,(h+2.255)*.5,20.507,.055,h-2.255,10.235,0xbfb9ae,FORMWORK)
      felt(m,s*10.851,6.973,21.461,-s*half,6.811,1.828,s)
      felt(m,3.823*s,6.949,25.466,pi,5.302,1.888,-s)
    }
    m.frame(-2.304,0,25.308,pi,()=>clock(m,0,7.408,0))
  })
  for(const s of [-1,1]){
    // Two inset returns are the hall exits. Keep the entire floor opening
    // and close only the header above the photographed doors.
    const a=half+s*.979
    const [x,z]=platform(-s*8.016,-188.49)
    const c=s*1.807
    const spans=[[ -5.257,c-1.09],[c+1.09,5.257]]
    m.frame(x,0,z,a,()=>{
      m.box(0,(h+2.25)/2,.151,10.514,h-2.247,.119,white,PLASTER)
      m.box(0,4.519,.213,10.491,.014,.013,0xc6c4bf)
      for(const [l,u]of spans){
        m.box((u+l)*.5,1.123,.151,u-l,2.256,.119,white,PLASTER)
        m.box((u+l)*.5,.052,.216,u-l,.104,.022,steel)
      }
      clock(m,-s*.422,2.697,.216)
    })
    for(const [l,u]of spans)r.wall(local(x,z,a,l,.151),local(x,z,a,u,.151),.061,2.263)
    swingDoors(r,...local(x,z,a,c,.147),a,2.172,{style:'timber',swing:-1,color:desk,name:'STC 1012 platform exit'})
  }
}

// Classroom 0060 is aligned with 0050. The other three share a diagonal
// corridor. All use the same precast frame, projection wall and desk bays.
export function lowerClass(r:Room,id:string,yaw:number,p:Point,front:number){
  const {m}=r,name='STC '+id
  const wall=front-5.059,h=5.506,w=4.216,d=2.214
  const control=lectern(r,p,front-2.554,yaw)
  // The northeast corner of 0040 is cut back by the straight 0806
  // passage. Fit the board and both panels to the surviving front wall.
  const spacing=2.291,clipped=id==='0040',offset=clipped?-.713:0
  // The projecting entry recess in 0050 carries the screen track.
  const drop=id==='0050'?.717:.012
  presentation(r,...p(offset-spacing,wall+drop),yaw,w,3.555,d,control,0,p(offset+spacing,wall+drop))
  r.screens.slice(-2).forEach(s=>s.owner=name)
  const [x,z]=p(0,wall)
  m.frame(x,0,z,yaw,()=>{
    ceiling(m,h,15.441,.015,15.785,7,5,false,clipped)
    m.box(offset,h/2,-.119,10.506+2*offset,h,.171,0xd2d0c9,PLASTER)
    const lintel=clipped?-1.992:0
    m.box(lintel,(h+2.275)*.5,-.144,15.527+2*lintel,h-2.251,.177,0xd2d0c9,PLASTER)
    m.box(offset,.062,.017,10.52+2*offset,.123,.078,steel,STEEL)
    m.frame(offset,0,0,0,()=>board(m,clipped?8.76:8.955))
    if(clipped){
      m.slab([[-7.48,.081],[3.872,.081],[6.534,4.089],[-7.48,4.089]],.017,0x706960,CARPET)
      m.box(5.721,h/2,2.788,.124,h,6.878,0xcac6b9,FORMWORK,.5934)
    }else m.box(0,.009,2.082,14.972,.017,4.001,0x706960,CARPET)
    m.box(offset,4.947,drop-.01,clipped?8.957:10.119,.222,.231,0xccc8bd,STEEL)
    m.box(offset,4.857,drop+.117,clipped?8.911:9.831,.047,.022,ink,STEEL)
    clock(m,-4.931,2.497,.043)
    for(const s of [-1,1]){
      truss(m,s*2.198,7.559,h,.354)
      const gap=s===-1?(id==='0060'?9.622:id==='0050'?15.096:0):0
      const startAt=clipped&&s===1?5.596:0
      const spans=gap?[[0,gap-.638],[gap+.638,15.771]]:[[startAt,15.771]]
      for(const [start,end]of spans){
        if(end<=start)continue
        m.box(s*7.624,(h+2.405)/2,(start+end)/2,.084,h-2.346,end-start,0xcac6b9,FORMWORK)
        m.box(s*7.584,3.903,(start+end)/2,.008,.022,end-start,0x87827a)
      }
      if(gap){
        const lintel=id==='0050'?4.396:3.377
        m.box(s*7.624,(h+lintel)/2,gap,.084,h-lintel,1.276,0xcac6b9,FORMWORK)
      }
      const lowerStart=Math.max(startAt,.954)
      m.box(s*7.624,1.195,(7.434+lowerStart)/2,.084,2.424,7.434-lowerStart,0xcac6b9,FORMWORK)
      if(id==='0060'&&s===-1)m.box(s*7.612,1.378,8.197,.109,2.049,1.556,0xb6b2ab,FORMWORK)
      else m.box(s*7.612,1.378,9.064,.109,2.049,3.286,0xb6b2ab,FORMWORK)
    }
    m.box(0,4.042,15.772,15.284,2.992,.114,0xc7c7c3,FORMWORK)
    felt(m,.04,4.021,15.656,pi,10.948,2.85,-1)
    clock(m,.097,4.812,15.445)
    // Broad table with clear space for mobility devices in the front row.
    const s=id==='0010'||id==='0040'?-1:1
    m.frame(s*2.43,.016,4.582,pi,()=>mapleDesk(m,3.574))
    if(id==='0020'||id==='0050'){
      m.box(7.541,1.467,2.671,.085,1.277,4.21,steel,STEEL)
      m.box(7.494,1.465,2.667,.019,1.202,4.112,white,PAINT)
      m.box(7.44,.81,2.663,.156,.043,4.164,silver,STEEL)
      m.box(7.278,.221,2.661,.569,.423,3.998,desk,WOOD)
    }
  })
  if(id==='0020'||id==='0050')r.block(...p(7.283,wall+2.664),.58,4.021,yaw,.452)
  r.wall(p(-5.188,wall),p(5.188+offset*2,wall),.127,5.5)
  if(clipped)r.wall(p(3.813,wall),p(7.629,wall+5.668),.081,h)
  r.wall(p(-7.643,wall+15.704),p(7.643,wall+15.704),.158,h)
  if(id==='0050'||id==='0060'){
    const u=id==='0050'?6.642:6.691
    const v=id==='0050'?-165.429:-166.24
    swingDoors(r,...p(u,v),yaw,1.916,{style:'timber',swing:1,color:desk,name:name+' entrance'})
  }
}
