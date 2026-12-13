import {local,type Pt} from './geo.ts'
import {CARPET,LIGHT,PANEL,STEEL,TILE,WOOD} from './mesh.ts'
import {half,pi,iron,trim} from './west-shell.ts'
import {presentation} from './lecture.ts'
import {light,lockers} from './park-club-kit.ts'
import {deskLine,locked,partition} from './west-college.ts'
import {notice,panelLights} from './west-furnish.ts'
import {grandPiano,upright} from './west-music.ts'
import {gAcademic as wing} from './west-grebel-plan.ts'
import type {Room} from './room.ts'

const wall=0xe0ded5,maple=0xb68654,linen=0xf4f1e9,chair=0x303a38,blue=0x345e87
const angle=pi/4
export function projector(r:Room,p:Pt,a:number,width:number,point:Pt,board=false,raised=0){
  const {m}=r,h=width*.531,y=2.732-h*.5
  m.frame(p[0],0,p[1],a,()=>{
    if(board){
      m.box(0,1.663,-.119,width+4.461,1.498,.086,0x345442)
      m.box(0,.927,-.067,width+4.498,.043,.114,trim,STEEL)
      m.box(0,2.396,-.064,width+4.498,.047,.099,trim,STEEL)
      for(let i=-2;i<=2;i++)m.box(i*(width+4.449)*.25,1.658,-.061,.045,1.476,.057,trim,STEEL)
      for(const k of [-1,1])m.box(k*width*.649,.975,-.034,.127,.058,.055,0x2a2c2c)
    }
    m.box(0,y,-.003,width+.062,h+.057,.104,iron)
    m.box(0,y+.5*h+.047,0,width+.213,.121,.194,0x474643,STEEL)
    m.face(0,y,.061,width-.042,h-.067,linen)
    m.box(0,r.h-.191,5.257,.446,.231,.374,0x98988f,STEEL)
    m.box(0,r.h-.075,5.257,.08,.165,.079,iron)
    m.box(.086,r.h-.19,5.046,.117,.102,.071,0x292e35)
  })
  const [x,z]=point
  m.frame(x,0,z,a,()=>{
    m.box(0,.559,0,.651,1.144,.476,maple,WOOD)
    m.box(0,1.135,.016,.746,.067,.585,iron)
    m.box(-.078,1.211,0,.42,.12,.325,iron,STEEL)
    m.box(-.078,1.275,0,.311,.006,.186,0x9ed6f1,LIGHT)
    m.tube([.234,1.168,.114],[.207,1.443,-.086],.017,.011,iron)
    m.tube([.207,1.443,-.086],[.19,1.467,-.143],.024,.024,iron)
  })
  r.block(x,z,.672,.487,a,1.207)
  presentation(r,...p,a,width,y+raised,h,point)
}

export function tablet(r:Room,x:number,z:number,a:number,colour=chair,table=true){
  r.prop('chair-grey',x,z,a)
  r.block(x,z,.464,.437,a,.946,false)
  if(r.rnd()<.132)r.patron('study',x,z,a)
  else r.seat(x,z,a)
  if(!table)return
  r.m.frame(x,0,z,a,()=>{
    r.m.box(-.118,.722,.328,.393,.041,.226,colour,WOOD)
    r.m.tube([-.219,.346,.161],[-.272,.707,.279],.019,.019,iron,7,STEEL)
    r.m.box(-.248,.714,.193,.106,.038,.215,colour,WOOD)
  })
}

function greatHall(r:Room){
  const m=r.m
  const start=14.981
  r.divider(...wing(start,7.39),14.783,angle-half,wall,-1.263,false,r.h,'GREAT HALL')
  r.divider(...wing(28.591,14.737),7.23,angle,wall)
  locked(r,...wing(29.476,14.624),angle+pi,'Stairs')
  m.frame(32.514,0,-10.381,angle,()=>{
    m.horizontal(23.189,.011,7.078,16.355,14.081,0xbcaf98,TILE)
    m.horizontal(29.87,.024,7.117,2.824,13.882,0x9d724f,WOOD)
    m.box(31.158,r.h*.5,7.131,.246,r.h,13.998,0xb88955,WOOD)
    for(let i=0;i<14;i++)m.box(30.999,r.h*.5,.572+i*.998,.097,r.h,.034,0x866544)
    for(const side of [-1,1])for(const i of [0,1,2,3,4]){
      const x=16.233+3.271*i
      m.box(x,1.881,7.396+7.199*side,2.014,1.998,.126,maple,WOOD)
      m.box(x,r.h-.083,7.166+6.566*side,2.418,.126,.665,0x968774,PANEL)
    }
    for(let j=0;j<5;j++)for(let i=0;i<5;i++)light(m,16.617+i*3.087,r.h-.124,1.457+j*2.806,1.566,.611)
  })
  r.block(...wing(31.104,7.113),.487,14.263,angle,r.h)
  // In theatre configuration the loose chairs fill two blocks of ten,
  // with a continuous centre aisle and two side passages.
  for(let j=0;j<10;j++)for(let i=0;i<10;i++)for(const k of [-1,1]){
    const p=wing(16.377+1.241*j,7.116+k*(.918+.553*i))
    r.prop('chair-blue',...p,angle+half)
    r.block(...p,.464,.329,angle+half,.947,false)
  }
  projector(r,wing(30.873,7.161),angle-half,3.477,wing(29.397,3.727))
  grandPiano(r,...wing(29.143,12.993),angle-half)
  r.label('EXIT',...labelAt(wing(start+.093,6.127),2.631),.92,.231,angle+half,0x236443)
  r.zone('Great Hall',...wing(23.281,7.249),16.248,14.248,angle)
}

function labelAt([x,z]:Pt,y:number):[number,number,number]{return [x,y,z]}
function musicOffice(r:Room){
  const m=r.m
  for(let i=0;i<4;i++){
    const u=3.742*(i+.5)
    partition(r,wing(i*3.742,0),wing(i*3.742,4.534))
    partition(r,wing(i*3.742,4.534),wing((i+1)*3.742,4.534))
    locked(r,...wing(u+.58,4.643),angle,'')
    r.prop('workstation',...wing(u,.841),angle,0,.86)
    light(m,...labelAt(wing(u,2.26),r.h-.146),1.467,.417)
  }
  r.divider(...wing(7.29,8.117),10.298,angle+pi,wall,1.45,true,r.h,'MUSIC')
  partition(r,wing(2.141,8.117),wing(2.141,14.786))
  partition(r,wing(12.439,8.117),wing(12.439,14.786))
  partition(r,wing(2.141,11.734),wing(12.439,11.734))
  for(const u of [4.127,7.236,10.691])locked(r,...wing(u,11.615),angle+pi,'')
  for(const u of [3.813,8.71,11.533]){
    const p=wing(u,9.647)
    m.box(p[0],.722,p[1],1.567,.083,.741,0xb3896a,WOOD,angle)
    m.box(p[0],.339,p[1],1.376,.681,.588,0xb3896a,WOOD,angle)
    r.block(...p,1.568,.744,angle,.784,false)
    r.prop('display',...p,angle,.771)
  }
  r.zone('Music Department',...wing(7.274,9.837),10.278,3.613,angle)
  for(let j=0;j<5;j++){
    const p=wing(j*3.086+1.469,6.141)
    light(m,...labelAt(p,r.h-.148),1.356,.583)
  }
  notice(r,...wing(7.176,4.691),2.573,angle,'Department of Music')
}

function stand(r:Room,x:number,z:number,a=0){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.post(0,.074,0,.969,.019,iron,8,.017,STEEL)
    for(let j=0;j<3;j++){
      const [u,v]=local(0,0,j*2*pi/3,.24,0)
      m.tube([0,.148,0],[u,.021,v],.016,.017,iron)
    }
    m.box(0,1.156,0,.489,.279,.018,iron,STEEL)
    m.box(0,1.024,.031,.497,.019,.099,iron)
    m.box(0,1.191,.016,.38,.288,.008,linen)
    for(let j=0;j<6;j++)for(const side of [-1,1])
      m.face(.098*side,1.296-.04*j,.023,.154,.016,0x7a7160)
  })
  r.block(x,z,.439,.196,a,1.31,false)
}

function practiceWing(r:Room){
  const m=r.m
  partition(r,[18.956,-6.776],[18.956,-1.311])
  partition(r,[18.956,.246],[18.956,7.632])
  partition(r,[18.956,-6.776],[23.551,-6.776])
  const edges=[-6.776,-1.311,.246,4.076,7.666,14.118]
  for(const z of edges.slice(1))partition(r,[18.956,z],[23.551,z])
  for(const [i,name] of ['Voice studio','','Piano studio','Practice','Music library'].entries()){
    if(!name)continue
    const z=(edges[i]+edges[i+1])/2,d=edges[i+1]-edges[i]
    r.divider(23.551,z,d,half,wall,0,false,r.h,name)
    if(i!==4){
      upright(r,19.477,z,half)
      stand(r,21.417,z-.773,-half)
    }else{
      for(let k=0;k<3;k++)r.shelf(19.543,8.535+1.384*k,1,half)
      r.shelf(21.416,13.658,2)
    }
    light(m,21.331,r.h-.123,z)
    r.zone(name,21.233,z,4.526,d)
  }
  // The first lift opens towards the voice and piano studios. The
  // teaching corridor continues to the ensemble room and classroom.
  r.divider(25.842,-.015,3.416,-half,wall,.262,false,r.h,'Electronic music')
  partition(r,[27.901,-1.809],[31.921,-1.809])
  partition(r,[31.921,-1.809],[31.921,1.694])
  partition(r,[25.842,1.694],[31.921,1.694])
  for(const x of [26.94,29.147,31.251]){
    r.prop('workstation',x,.977,pi)
    r.block(x,.977,1.699,.801,0,.887,false)
  }
  r.zone('Electronic music',28.937,-.091,6.022,3.415)
  for(let i=0;i<3;i++){
    const x=25.842+i*2.624
    partition(r,[x,3.727],[x,6.603])
    r.divider(x+1.312,3.727,2.624,pi,wall,0,false,r.h,'Practice')
    stand(r,x+.493,5.875)
    r.prop('chair-grey',x+1.431,5.719,pi)
    r.block(x+1.431,5.719,.472,.471,0,.961,false)
    r.seat(x+1.431,5.719,pi)
  }
  partition(r,[33.714,3.727],[33.714,6.603])
  partition(r,[25.842,6.603],[38.734,6.603])
  for(let j=0;j<2;j++){
    const z=8.293+j*3.373
    r.divider(25.842,z,3.373,-half,wall,-.207,false,r.h,'Teaching')
    upright(r,30.687,z,-half)
    stand(r,28.218,z+.688,half)
    light(m,28.612,r.h-.12,z)
    partition(r,[25.842,z+1.687],[31.524,z+1.687])
  }
  partition(r,[31.524,6.603],[31.524,13.354])
  partition(r,[31.524,13.354],[38.734,13.354])
  partition(r,[38.734,13.354],[38.734,6.603])
  for(const [x,name] of [[33.117,'1915'],[37.214,'1916']] as const)locked(r,x,13.463,0,name)
  partition(r,[33.734,3.813],[33.734,-1.894])
  partition(r,[33.734,-1.894],[38.734,-1.894])
  partition(r,[38.734,-1.894],[38.734,3.813])
  partition(r,[38.734,3.813],[33.734,3.813])
  locked(r,33.617,1.129,-half,'')
  r.divider(22.413,15.871,6.882,pi,wall,-1.787,false,r.h,'Ensemble')
  partition(r,[25.851,15.361],[25.851,24.986])
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const x=21.138+i*.82,z=19.283+j*1.872
    tablet(r,x,z,pi,chair,false)
    stand(r,x+.229,z-.459)
  }
  upright(r,21.132,16.377,0)
  r.zone('Ensemble rehearsal',22.551,20.222,6.129,8.972)
  panelLights(r,22.474,20.175,2,3,2.406,2.881)
  panelLights(r,29.417,4.544,2,4,3.657,3.842)
  panelLights(r,24.702,6.248,1,6,0,3.218)
  panelLights(r,31.112,14.611,4,1,4.349,0)
  r.divider(33.134,15.361,14.568,pi,wall,-5.738,false,r.h,'1208')
  r.carpet(33.109,20.155,14.242,9.457,0x756f68)
  projector(r,[33.463,15.554],0,3.427,[37.631,16.429],true)
  upright(r,26.259,16.572,half)
  for(let i=0;i<4;i++)for(const k of [-1,1])deskLine(r,33.115+k*3.501,17.783+i*1.858,0,10,.586,0xdad7cd,0x6e8151)
  panelLights(r,33.443,20.117,4,3,3.295,2.983)
  r.zone('CGR 1208',33.127,20.172,14.433,9.582)
  for(const z of [2.008,5.293])light(m,39.476,r.h-.136,z,1.218,.512)
}

function classrooms(r:Room){
  // The western subject rooms predate the expansion plans. Their
  // partitions follow the service wall below the dining room and the
  // layouts use the classroom photos and published seating capacities.
  const edges=[-29.302,-16.774,-7.581,5.631]
  const front=5.685,back=-6.183
  for(let i=0;i<3;i++){
    const lo=edges[i],hi=edges[i+1],x=(lo+hi)*.5,w=hi-lo,name='130'+i
    r.divider(x,back,w,pi,wall,-w*.5+1.397,false,r.h,name)
    partition(r,[hi,back],[hi,front])
    partition(r,[lo,front],[hi,front])
    r.carpet(x,-.211,w-.164,11.718,i===0?0x84837e:0x655955)
    r.zone('CGR '+name,x,-.211,w-.162,11.739)
    panelLights(r,x,-.171,i===1?2:3,4,3.664,2.591)
    projector(r,[x,front-.314],pi,3.216,[lo+1.892,3.979],i===2)
    if(i===1){
      for(let j=0;j<7;j++)for(const k of [-1,1])
        deskLine(r,x+2.449*k,-2.787+j*.868,k*half,1,.852,0xf3efe7)
      deskLine(r,x,-3.353,pi,6,.747,0xf3efe7)
    }else{
      for(let j=0;j<5;j++)for(const k of [-1,1]){
        if(i===0)deskLine(r,x+k*2.316,2.496-j*1.787,pi,4,.779,0xe5e2df,blue)
        else for(let q=0;q<4;q++)tablet(r,x+k*(.991+q*.976),2.414-j*1.548,0,0xe6d6bd)
      }
      if(i===2)upright(r,hi-.472,3.869,-half)
    }
  }
  partition(r,[5.631,-6.183],[14.016,-6.183])
  partition(r,[14.016,-6.183],[14.016,6.943])
  locked(r,9.251,-6.304,pi,'Service')
  partition(r,[17.997,.311],[17.997,5.341])
  lockers(r,18.617,-3.863,-half,8,0xb89b68)
  notice(r,-13.455,-10.086,3.113,0,'Music')
  panelLights(r,-5.194,-8.344,13,1,3.389,0)
}

export function lowerMusic(r:Room){
  classrooms(r)
  practiceWing(r)
  musicOffice(r)
  greatHall(r)
  r.zone('Lower atrium',25.628,-11.118,8.573,5.427)
  r.label('MUSIC',10.997,2.516,-9.623,2.638,.374,0,0x704433)
  r.label('EXIT',2.243,2.781,-9.724,.914,.246,0,0x216443)
  panelLights(r,24.559,-10.246,2,1,2.642,0)
  panelLights(r,31.978,-4.824,2,2,2.884,2.173)
  panelLights(r,35.765,1.278,2,2,3.211,2.161)
}
