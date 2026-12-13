import {boxRing,inRing,type Ring} from './geo.ts'
import {returnStair,guard} from './stairs.ts'
import {BRICK,CARPET,LIGHT,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {pi,half,cream,trim,iron} from './west-shell.ts'
import type {Room} from './room.ts'
import {partition,locked,storey} from './west-college.ts'
import {commonRoom,softSeat,notice,writingBoard,vend,cafeRow,panelLights} from './west-furnish.ts'
import {renOffices} from './west-renison-academic.ts'
import {oval,squareTable} from './west-grebel-lobby.ts'
import {swOutline,sweeney,sjSurvey} from './west-jerome-plan.ts'
import {poolTable} from './west-pool.ts'
import {pingPong} from './eng-ping.ts'
import {fourSeats} from './west-jerome-residence.ts'
import {light} from './park-club-kit.ts'

const wall=0xebe7dc,oak=0x845336,teal=0x346964,clay=0x96684c,slate=0x51565a
const second:Ring=[swOutline[0],swOutline[1],[-23.861,-19.872],[-23.861,2.62],...swOutline.slice(4)]
const rise=sjSurvey[sweeney].rise[1]
const stairs=[[-38.66,-28.889,0],[2.576,7.854,0]]
const cuts=stairs.map(([x,z])=>boxRing(x,z-1.955,2.894,3.971,0))

function connections(r:Room){
  const upper=r.level===2
  storey(r,upper?second:swOutline,upper?2.432:rise-.175,0xc5b8a6,TILE,upper?cuts:[],upper?[]:cuts)
  r.headroom=(x,z)=>!upper&&cuts.some(p=>inRing(x,z,p))?5.261:r.h
  if(upper)partition(r,[-23.861,-19.872],[-23.861,2.62],wall)
  for(const [x,z,a] of stairs){
    returnStair(r,x,z,a,1.398,2.416,1.441,rise,1)
    if(upper)guard(r,x-.699,0,z,1.396,0,trim,.097)
    else partition(r,[x,z],[x+1.398,z])
  }
  r.elevator(-43.353,-29.339,0,false,[1,2],'Sweeney Hall')
}

function fireplace(r:Room){
  const {m}=r
  partition(r,[-23.861,-19.872],[-23.861,-17.403],wall)
  r.divider(-23.861,-7.692,19.467,half,wall,.173,true,r.h,'Fireplace Lounge')
  r.divider(-29.863,-17.402,12.012,pi,wall,-3.521,false,r.h,'Fireplace Lounge')
  r.divider(-29.863,1.99,12.01,0,wall,3.414,false,r.h,'Fireplace Lounge')
  r.zone('Fireplace Lounge',-26.667,-7.014,11.665,19.029)
  r.carpet(-29.865,-7.614,11.603,18.744,0xb29987,0,CARPET,.009)
  // Recessed ceiling panels and rows of wooden dentils over the games
  // area. The lower wing roof stops at the glazed corridor beside it.
  for(const z of [-13.037,-6.809,-.581]){
    m.frame(-29.968,r.h-.101,z,0,()=>{
      for(let s=0;s<8;s++){
        const a=s*pi/4
        m.frame(0,0,0,a,()=>{
          m.box(0,.035,2.248,1.917,.095,.143,oak,WOOD)
          for(let k=-4;k<=4;k++)m.box(k*.202,-.018,2.184,.076,.104,.119,oak,WOOD)
          m.box(0,.049,2.157,1.747,.027,.045,0xffefd5,LIGHT)
        })
      }
      m.post(0,-.076,0,.071,.743,cream,8,.753,LIGHT)
    })
  }
  for(const z of [-15.72,-10.498,-5.212,.971]){
    m.box(-35.412,1.312,z,.547,2.64,.492,clay,BRICK)
    r.block(-35.412,z,.531,.46,0,r.h)
  }
  m.frame(-35.484,0,-8.017,half,()=>{
    m.box(0,1.314,0,3.629,2.626,.782,clay,BRICK)
    m.box(0,.732,.388,1.494,1.231,.064,slate)
    m.box(0,.726,.426,1.383,1.155,.067,0x222127)
    m.box(0,.146,.521,2.076,.241,.439,0xab9f8a,STONE)
    m.box(0,1.416,.433,2.123,.137,.186,oak,WOOD)
    for(let j=-1;j<=1;j++)m.box(j*.312,.361,.548,.307,.083,.124,0x4f3930,WOOD)
    r.label('ST. JEROME’S',0,2.149,.403,1.996,.315,0,teal,cream)
  })
  r.block(-35.162,-8.017,1.074,3.622,0,r.h)
  commonRoom(r,-32.185,-7.997,-half,slate)
  // Display cabinet and awards face the ochre pool table.
  m.frame(-35.521,0,-13.363,half,()=>{
    m.box(0,.445,0,3.217,.891,.584,oak,WOOD)
    m.box(0,2.035,0,3.217,.087,.591,oak,WOOD)
    for(const x of [-1.574,0,1.574])m.box(x,1.409,0,.077,1.148,.584,oak,WOOD)
    for(let i=0;i<5;i++){
      const x=(i-2)*.591
      m.post(x,.891,0,.182,.139,iron,6)
      m.post(x,1.073,0,.217,.037,0xd5af5f,8,.063,STEEL)
      m.post(x,1.29,0,.261,.052,0xe5ba4b,10,.143,STEEL)
    }
  })
  r.block(-35.521,-13.363,.549,3.211,0,2.047)
  poolTable(r,-30.153,-13.175,0,false,0xc6a760)
  pingPong(r,-30.677,-2.206)
  for(const z of [-13.127,-3.72])for(const x of [-34.869,-25.421])light(m,x,2.513,z,1.354,.221)
}

function reception(r:Room){
  const {m}=r
  r.zone('Sweeney Hall reception',-45.183,-26.941,13.372,9.359)
  r.carpet(-50.061,-26.537,3.387,3.004,0x414841)
  m.frame(-45.725,0,-23.631,pi,()=>{
    m.box(0,.543,0,6.598,1.08,.836,oak,WOOD)
    m.box(0,1.113,0,6.734,.087,.936,0x4c514e,STONE)
    m.box(0,.164,.428,6.63,.189,.03,iron)
    r.label('RECEPTION',0,.753,.429,2.54,.31,0,teal,cream)
    m.box(0,.815,-2.775,8.023,1.637,.463,oak,WOOD)
    for(let j=0;j<6;j++)m.box(0,.475+j*.195,-2.516,7.913,.029,.371,0xb7895b,WOOD)
    for(let i=-8;i<=8;i++){
      const x=i*.449
      m.box(x,.947,-2.427,.027,1.127,.324,0xb7895b,WOOD)
      if(i%3!==0)m.box(x+.214,.708,-2.431,.316,.055,.172,cream)
    }
  })
  r.block(-45.725,-23.631,6.732,.936,0,1.148)
  r.block(-45.725,-20.912,8.055,.657,0,1.624)
  r.prop('display',-46.836,-23.633,0,1.166)
  r.patron('counter',-46.312,-22.533,pi)
  notice(r,-48.237,-33.536,3.846,0,'St. Jerome’s University')
  for(let j=0;j<4;j++)softSeat(r,-50.931+j*1.118,-32.511,0,teal)
  panelLights(r,-45.855,-26.738,3,4,3.786,3.382)
}

function north(r:Room){
  const up=r.level===2
  if(!up)reception(r)
  else{
    r.zone('Sweeney Hall administration',-45.116,-26.315,11.448,9.447)
    renOffices(r,[-45.197,-24.228],pi,13.522,3,'ADMINISTRATION')
    partition(r,[-38.451,-24.228],[-38.451,-19.872])
    commonRoom(r,-48.903,-30.792,pi,teal)
    notice(r,-51.828,-26.657,2.814,half,'Sweeney Hall')
  }
  renOffices(r,[-31.666,-28.448],0,10.763,2,up?'SH 2016':'SH 1016')
  partition(r,[-37.042,-33.681],[-37.042,-28.448])
  partition(r,[-26.284,-28.448],[-26.284,-33.681])
  partition(r,[-26.284,-28.448],[-16.337,-28.448])
  partition(r,[-16.337,-28.448],[-16.337,-33.681])
  for(const k of [-1,1])locked(r,-21.257+k*2.326,-28.319,0,'WASHROOMS',oak)
  renOffices(r,[-3.276,-28.448],0,26.202,6,up?'SH 2006':'SH 1006')
  renOffices(r,[-2.266,-24.351],pi,24.262,5,up?'SH 2102':'SH 1102')
  partition(r,[-14.395,-24.351],[-14.395,-19.853],wall)
  if(up){
    renOffices(r,[-30.039,-24.351],pi,16.849,4,'SH 2202')
    partition(r,[-21.612,-24.351],[-21.612,-19.872],wall)
  }else{
    r.divider(-33.793,-24.351,9.325,pi,wall,0,true,r.h,'Campus Ministry')
    partition(r,[-29.129,-24.351],[-29.129,-19.872],wall)
    partition(r,[-38.457,-24.351],[-38.457,-19.872],wall)
    commonRoom(r,-34.313,-22.181,pi,teal)
    notice(r,-35.731,-24.231,1.846,0,'Campus Ministry')
    notice(r,-29.247,-22.18,2.229,-half,'SH 1015')
  }
  panelLights(r,-12.558,-26.326,12,1,3.813,0)
  r.zone('North corridor',-18.847,-26.295,41.32,3.576)
}

function south(r:Room){
  const up=r.level===2
  partition(r,[-22.334,7.164],[-22.334,2.62],wall)
  partition(r,[-14.076,6.925],[-14.076,2.62],wall)
  if(up){
    renOffices(r,[-32.126,6.878],0,19.581,4,'SH 2302')
    renOffices(r,[-35.555,11.435],pi,7.713,2,'SH 2304')
    partition(r,[-31.701,11.435],[-31.701,16.523],wall)
    squareTable(r,-27.019,13.461,4.376,1.174,4,0)
    r.zone('Meeting room',-26.956,11.179,8.13,5.621)
  }else{
    r.divider(-32.125,6.478,19.579,0,wall,-2.689,true,r.h,'Students’ Union')
    cafeRow(r,-30.86,4.586,0,5,0xccab80,teal,true)
    r.zone('Students’ Union',-35.324,4.557,18.534,3.506)
    notice(r,-25.224,6.627,3.845,0,'Students’ Union')
    commonRoom(r,-34.684,13.341,pi,teal)
    vend(r,-38.631,13.365,half)
    fourSeats(r,-28.149,13.686,.63,slate)
    fourSeats(r,-24.161,13.687,.63,slate)
  }
  renOffices(r,[-6.723,6.925],0,14.709,3,up?'SH 2309':'SH 1202')
  partition(r,[.628,6.925],[.628,2.62])
  r.divider(-13.774,11.435,14.721,pi,wall,-4.973,true,r.h,up?'Meeting room':'SH 1012')
  partition(r,[-21.128,11.435],[-21.128,16.523],wall)
  partition(r,[-6.412,11.435],[-6.412,16.523],wall)
  oval(r,-15.614,14.014,6.635,1.563,12)
  writingBoard(r,-6.608,13.929,3.428,-half)
  r.zone(up?'Meeting room':'SH 1012',-10.487,13.537,14.321,4.718)
  notice(r,6.547,7.149,3.641,-half,'Student Life')
  panelLights(r,-17.568,9.117,11,1,4.269,0)
  panelLights(r,-12.86,14.362,4,1,3.964,0)
  r.zone('South corridor',-17.866,9.097,42.361,3.816)
}

export function hallInterior(r:Room){
  connections(r)
  north(r)
  if(r.level===1)fireplace(r)
  else renOffices(r,[-20.691,-8.622],half,21.789,5,'SH 2207')
  renOffices(r,[-14.321,-8.621],-half,22.478,5,r.level===2?'SH 2215':'Student Life')
  panelLights(r,-17.286,-8.732,1,6,0,3.725)
  south(r)
}
