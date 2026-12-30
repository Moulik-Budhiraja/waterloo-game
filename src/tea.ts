import {tableGroup} from './things/restaurant-seating/groups.ts'
import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {local,random,type Pt} from './geo.ts'
import {down,illustration,pans,vent,GRANITE,LINO} from './takeout.ts'
import {service,dining,banquette,pastryCase} from './foodrow.ts'
import {shopShell,black,white,grey,graphite,brown,gridLights,pipe,upright,tapware,board} from './shoproom.ts'
import type {Room} from './room.ts'
export function teaCup(m:Batch,x:number,y:number,z:number,c:number,straw=false){
  m.post(x,y,z,.157,.038,c,10,.049)
  m.post(x,y+.156,z,.009,.052,white,11)
  if(straw)m.tube([x,y+.162,z],[x+.016,y+.251,z+.021],.008,.008,0xe3b74f,6)
  for(let j=0;j<13;j++)m.post(x+.036*Math.sin(j*2.397),y+.005+j%3*.009,z+.036*Math.cos(j*2.397),.014,.009,0x352319,5)
  m.face(x,y+.083,z+.047,.049,.044,black)
  m.face(x,y+.083,z+.049,.034,.009,ivory)
}
function jar(m:Batch,x:number,z:number,h:number,y:number){
  m.post(x,h-.067,z,.076,.036,black,8,.06)
  m.post(x,y+.226,z,h-y-.229,.007,black,5)
  m.post(x,y+.212,z,.058,.067,0xad9975,8,.052,STEEL)
  m.post(x,y+.056,z,.129,.047,0xffd49e,10,.032,LIGHT)
  m.post(x,y,z,.013,.093,0x9d805b,14,.094,STEEL)
  m.post(x,y+.199,z,.017,.09,0xa78f6f,14,.085,STEEL)
  for(let j=0;j<6;j++)m.post(x+.085*Math.sin(j*pi/3),y,z+.085*Math.cos(j*pi/3),.211,.003,0xeeb86d,4,.003,LIGHT)
}
function teaChair(m:Batch,x:number,z:number,a:number,c=0xebeee6) {
  m.frame(x,0,z,a,()=>{
    for(const u of [-.203,.203])for(const v of [-.215,.215]){
      m.tube([u,.007,v],[u*.897,.455,v*.917],.015,.014,0xeeede5,6,STEEL)
      if(v<0)m.tube([u*.9,.437,v*.917],[u,.8,v*1.069],.012,.013,c,5)
    }
    m.box(0,.449,.019,.441,.043,.423,c,PAINT)
    m.box(0,.703,-.217,.432,.28,.032,c,PAINT)
  })
}
function teaTable(r:Room,x:number,z:number,occupied:number,angle:number,bench=true){
  const finishGroup=tableGroup(r,'teaTable',x,z,angle,1.157,.724,.7745)
  const {m}=r
  m.frame(x,0,z,angle,()=>{
    m.box(0,.037,0,.466,.059,.423,black)
    m.post(0,.047,0,.667,.053,graphite,8,.051,STEEL)
    m.box(0,.726,0,1.151,.077,.713,0xae6533,BOARD)
    m.box(0,.758,0,1.157,.033,.724,0xc17c45,WOOD)
    for(const s of [-1,1])for(const q of [-1,1]){
      const u=q*.294,v=s*.558,a=s===1?pi:0
      if(s===1||!bench)teaChair(m,u,v,a)
      const seat=s===1?(q>0?8:4):q>0?2:1
      if(occupied&seat){
        r.patron('dining',...local(x,z,angle,u,v),a+angle)
        teaCup(m,u,.781,s*.155,seat===1?0xd3a470:0xe7d4a4,true)
        if(seat===1||seat===8){
          m.box(u+s*.114,.792,.173*s,.067,.013,.153,graphite,0,.114)
          m.box(u+s*.114,.801,.173*s,.062,.007,.133,0x709391,0,.114)
        }
      }else r.seat(...local(x,z,angle,u,v),a+angle)
    }
    m.box(-.421,.793,0,.156,.034,.118,black)
    m.box(-.428,.898,0,.11,.197,.043,0xc39e5b)
    m.face(-.427,.912,.024,.084,.154,white)
  })
  r.block(x,z,1.201,1.518,angle,.884,false)
  finishGroup()
}
function toppings(m:Batch,x:number,y:number,z:number,len:number,rows:number) {
  const colors=[0xa24c39,0xe5b852,0x9a6e32,0xf7e2c6,0x833e55,0x572f18,0xa9ae61,0x2d1f1a,0xf2894b,0x856f4e]
  const n=Math.floor(len/.151)
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const u=x+len*((i+.53)/n-.5),v=z-.163*j,h=y+j*.161
    m.post(u,h,v,.206,.066,colors[(i+j*3)%10],10,.067,PAINT)
    m.post(u,h+.205,v,.025,.069,white,9)
    m.face(u,h+.094,v+.07,.091,.063,ivory)
    m.face(u,h+.11,v+.074,.066,.009,black)
  }
}
function teaLine(r:Room,x:number,z:number,w:number,alley=false){
  const {m,h}=r
  const u=x-w/2+1.417
  service(r,u,z,2.833,0,alley?0x4c4336:0x955e30,0xbfb1a1)
  r.prop('register',u+.415,z,0,.999,.81)
  for(let j=0;j<18;j++){
    const x=u-.818+j*.044
    m.post(x,.992,z+.17,.184+.037*Math.sin(j*1.511),.017,[0xf03736,0x61b377,0x43a3da,0xf6e843][Math.floor(j/5)],6)
  }
  for(let j=0;j<4;j++){
    const x=u-1.311+j*.142
    m.post(x,.986,z-.126,.273,.055,white,10,.067)
    for(let k=0;k<5;k++)m.post(x,1.199+k*.017,z-.126,.008,.073,0xddd7c3,10)
  }
  if(!alley)board(r,'Raspberry',u,.882,z+.441,2.91,.232)
  m.box(x,.467,z-2.012,w,.934,.752,0x8d7760,BOARD)
  m.box(x,.966,z-2.019,w,.075,.805,grey,STEEL)
  tapware(m,u-.941,1.006,z-1.923,6)
  r.prop('espresso',u+.708,z-2,0,1.026,.83)
  for(let j=0;j<2;j++){
    const d=j*.457
    m.box(x+.327,1.459+d,z-2.226,w*.54,.041,.318,silver,STEEL)
    toppings(m,x+.322,1.482+d,z-2.152,w*.496,1)
  }
  if(alley) {
    service(r,x+1.369,z,w-2.82,0,0x968067,0xd0c8ad)
    r.prop('register',x+.615,z+.086,.042,1.028,.851)
    for(let j=0;j<4;j++)teaCup(m,x+1.697+.18*j,.996,z+.144,j%2?0xedbd75:0xc48d5a)
    board(r,'Alley menu',x,2.241,z-1.631,w-.313,1.024)
    r.label('THE ALLEY',x+.302,.602,z+.421,1.823,.317,0,0x7d6c5b,0x25231f)
  } else {
    const width=w-2.96,mid=x+1.48
    pastryCase(r,mid,z-.067,width-.089)
    toppings(m,mid,1.766,z-.182,width-.273,1)
    m.box(x,(h+2.567)*.5,z-1.374,w+.467,h-2.567,3.056,white,PLASTER)
    m.box(x,2.559,z-1.285,w+.461,.069,2.822,0xe5dfcd,PANEL)
    for(let j=0;j<4;j++){
      const x1=x+w*((j+.5)/4-.5)
      if(j!==1)m.box(x1,2.519,z-1.412,.567,.041,1.063,0xfff5d3,LIGHT)
      down(m,x1,z-.241,2.548,.057)
    }
    for(let j=0;j<6;j++) {
      const u=x+((j+.5)/6-.5)*w
      board(r,'Sweet chalk '+j,u,3.205,z+.187,w/6-.072,1.213,0,black)
    }
  }
  r.patron('counter',u+.232,z-.934,.176)
  r.patron('counter',x+1.212,z-.971,.124)
  r.patron('browse',u+.404,z+.907,pi+.209)
  r.wall([x-w/2-.11,z+.308],[x+w/2+.15,z+.308],.101,1.472,false)
}
export function sweet(r:Room){
  const {m}=r,h=3.871,back=-4.114
  const {left,front,door}=shopShell(r,h,back,0x514638,TILE,0xf2ebde,0x222125,PLASTER)
  // White banquette wall with an uninterrupted band of black-and-white panels.
  const span=8.779
  illustration(r,'Ink panels',left+.104,1.872,3.399,9.208,1.478,half)
  m.box(left+.141,1.244,3.383,.112,.076,9.213,0xc89654,WOOD)
  m.box(left+.34,.239,3.449,.653,.471,span,0x865533,WOOD)
  m.box(left+.377,.473,3.432,.607,.102,span,0xbc8249,BOARD)
  m.box(left+.21,.865,3.444,.182,.691,span,0x5c4540,36)
  r.block(left+.392,3.436,.659,span,0,1.252,false)
  for(let j=0;j<6;j++)teaTable(r,left+1.039,.036+j*1.414,[2,0,6,0,8,3][j],half)
  for(let j=0;j<4;j++){
    const z=.289+j*2.191
    board(r,'Tea print '+(1+j%3),left+.154,2.001,z,.628,.781,half)
    jar(m,left+1.099,z,h,2.378)
  }
  pipe(m,[left+.69,3.542,-1.31],[left+.69,3.542,front-.148],.209)
  for(let j=0;j<4;j++){
    const z=-.121+2.173*j
    m.box(-1.664,3.731,z,5.804,.282,.191,0x332c27)
    pipe(m,[left+.713,3.527,z],[.753,3.527,z],.114)
    m.post(-1.071,3.44,z,.232,.143,0x282526,12,.146,STEEL)
    m.post(-1.071,3.384,z,.084,.236,0x3e3935,12,.167,STEEL)
    m.post(-1.071,3.381,z,.009,.166,0x131110,12)
  }
  for(let i=0;i<4;i++){
    const z=6.92-i*2.131,u=1.288+.336*(front-z)-1.297
    teaTable(r,u,z,i===1?9:i===2?2:0,-half-.322,false)
    jar(m,u,z,h,2.362)
  }
  for(const z of [2.58,5.611])m.box(-1.095,3.684,z,.076,.051,1.531,0xffe8ca,LIGHT)
  m.box(-.313,2.563,-1.092,8.543,.177,.243,white,PLASTER)
  teaLine(r,-.651,-1.482,6.383)
  upright(r,3.43,-2.36,-1.238,2.844,2.041,0xc3914f)
  r.prop('bin',-2.672,7.633)
  m.box(door,2.748,8.101,.573,.245,.106,0x6c1c19)
  r.plant(-.244,7.873,false,.884)
}

// Stools cut from the same thick oak as the tree island.
function stool(m:Batch,x:number,z:number,a:number){
  m.frame(x,0,z,a,()=>{
    for(const s of [-1,1]){
      for(const t of [-1,1])m.tube([s*.201,.012,t*.182],[s*.145,.706,t*.149],.021,.024,0x231f1d,6)
      m.box(0,.309,s*.162,.361,.032,.031,0x231f1d)
      m.box(s*.166,.224,0,.031,.03,.355,0x231f1d)
    }
    m.box(0,.711,0,.351,.074,.322,0x9c6935,BOARD)
  })
}
export function canopy(m:Batch,x:number,z:number,h:number,width:number,y=0,seed=92){
  const rng=random(seed)
  const stem=0x846345
  const point=(a:number,d:number,u:number):V=>[x+d*Math.cos(a),u,z+d*Math.sin(a)]
  const root:V=[x,y,z],fork:V=[x+.041,h-.93,z-.017]
  m.tube(root,fork,.123,.101,stem,11,5)
  for(let j=0;j<10;j++){
    const a=j*2.4+.33*rng()
    const d=width*(.56+.44*rng())*.5
    const end=point(a,d,h-.2-.318*rng()),bend=point(a,d*.492,h-.683+.326*rng())
    const c=tint(stem,.921+rng()*.24)
    m.tube(fork,bend,.059,.034,c,7,5)
    m.tube(bend,end,.034,.021,c,7,5)
    for(let k=0;k<6;k++) {
      const b=a+.824*(rng()-.5)
      const tip=point(b,d*(.473+rng()*.693),Math.min(h-.069,end[1]+rng()*.38-.202))
      m.tube(bend,tip,.017,.006,c,5)
      for(let j=0;j<28;j++){
        const t=rng()*pi*2,f=rng(),s=.132+rng()*.117
        const [ax,ay,az]=tip
        const p:V=[ax+.245*f*Math.sin(t),ay+.377*(rng()-.536),az+.27*f*Math.cos(t)]
        const dir=t+.949*rng(),sx=Math.cos(dir),sz=Math.sin(dir)
        const color=tint([0x344e16,0x648a26,0x245f27,0x32722b,0x6fa62e][j%5],.558+.702*rng())
        const top:V=[p[0]+s*sx,p[1]+s*(.63-rng()*1.84),p[2]+s*sz]
        const mid:V=[(p[0]+top[0])*.5,(p[1]+top[1])*.5+.027,(p[2]+top[2])*.5]
        for(const q of [-1,1]){
          const v:V=[mid[0]+q*s*.244*sz,mid[1]-.031,mid[2]-q*s*.244*sx]
          m.tri(p,top,v,color);m.tri(v,top,p,color)
        }
      }
    }
  }
}

export function alley(r:Room){
  const {m}=r,h=3.508
  const {left,right,w,front,door}=shopShell(r,h,-2.574,0x8b8982,STONE,0xddd1b7,0x232223,PLASTER)
  // Weathered counter and recessed work wall.
  m.face(-.14,1.825,-2.488,w-.062,3.346,0xe1dfdb,33)
  m.face(left+.098,1.796,-.034,4.966,3.446,0x955940,BRICK,half)
  teaLine(r,-.025,-.051,w-.279,true)
  for(let j=0;j<27;j++){
    const u=-2.558+j*.195
    m.box(u,.476,.367,.193,.863,.045,tint([0x948a78,0xb4a793,0xd4cdbc,0x98795b][j%4],.948+.18*r.rnd()),BOARD)
  }
  m.box(0,.966,-.02,w-.224,.078,.879,0xebebdf,35)
  m.box(.26,.423,.396,2.621,.295,.035,0xac9b84,BOARD)
  r.label('THE ALLEY',.26,.44,.42,1.897,.244,0,0xa6967b,0x201d20)
  for(let j=0;j<3;j++){
    m.box(1.255+.177*j,1.177,.142,.169,.34,.027,0x443b45)
    illustration(r,'Alley cups',1.255+.177*j,1.173,.162,.155,.332)
  }
  for(let k=0;k<4;k++){
    const x=.8+.333*k
    m.post(x,1.012,-1.938,.49,.145,0x998272,15,.141,STEEL)
    m.post(x,1.493,-1.938,.036,.145,black,15)
    m.box(x,1.142,-1.801,.058,.159,.085,black)
  }
  m.tube([left+.107,2.205,-.346],[left+.197,2.205,-.346],.41,.414,0x211c16,24)
  m.tube([left+.198,2.205,-.346],[left+.203,2.205,-.346],.382,.383,0xe8e2cc,24)
  for(let j=0;j<12;j++)m.box(left+.217,2.205+.33*Math.cos(j*pi/6),-.346+.33*Math.sin(j*pi/6),.02,.025,.018,black)
  m.tube([left+.22,2.205,-.346],[left+.22,2.368,-.451],.01,.01,black,5)
  m.tube([left+.22,2.205,-.346],[left+.22,2.03,-.632],.008,.008,black,5)
  const tx=right-1.621,tz=3.239
  illustration(r,'Stag wall',right-.106,h*.5,3.016,5.366,h-.086,-half)
  for(const v of [1.767,4.934]){
    m.box(right-.18,1.991,v,.116,.221,.112,0x604727)
    m.box(right-.269,2.068,v,.196,.037,.051,black)
    jar(m,right-.338,v,2.334,2.066)
  }
  const finishCanopy=tableGroup(r,'canopy',tx,tz,0,1.81,1.812,1.07)
  m.box(tx,.509,tz,1.091,.979,1.078,0x644030,BOARD)
  m.box(tx,1.026,tz,1.81,.088,1.812,0x72462c,BOARD)
  m.post(tx,1.073,tz,.02,.176,0x2b2721,18)
  canopy(m,tx,tz,3.249,2.68,1.065)
  for(const a of [0,half,pi,pi+half])for(const side of [-1,1]){
    const [x,z]=local(tx,tz,a,.423*side,1.069+side*.047)
    stool(m,x,z,a+.195*side)
    if(a===0&&side===1){
      r.patron('dining',x,z,pi+.123,.236)
      teaCup(m,x,1.071,z-.537,0xd99553,true)
    }else r.seat(x,z,a+pi,.236)
    r.block(x,z,.358,.343,a,.763,false)
  }
  r.block(tx,tz,1.81,1.81,0,1.089,false)
  r.block(tx,tz,.319,.318,0,2.714,true)
  finishCanopy()
  r.plant(right-.365,5.33,false,1.131)
  m.box(left+.208,1.259,4.916,.154,2.512,.223,brown,WOOD)
  for(let j=0;j<2;j++){
    const u=left+.671,v=2.951+3.53*j
    const finishLounge=tableGroup(r,'lounge',u+.171,v,0,1.291,.631,.4435)
    for(const s of [-1,1])r.bench('sofa-grey',u+.205,v+.923*s,s===1?pi:0)
    m.box(u+.171,.409,v,1.291,.069,.631,0x77402d,BOARD)
    for(const s of [-1,1])m.box(u+.171+s*.481,.186,v,.057,.399,.516,black)
    r.prop('pot',u-.21,v,0,.441,.26)
    teaCup(m,u+.491,.451,v+.041,0xe8b56f,true)
    r.block(u+.19,v,1.455,.661,0,.501,false)
    for(let k=0;k<2;k++)jar(m,u+.295,v+.162*k,h,2.18+.377*k)
    finishLounge()
  }
  pipe(m,[left+.466,h-.332,-2.362],[left+.466,h-.332,front-.316],.207,0x242425)
  for(const v of [-1.432,.736,2.806,5.164,7.196]){
    for(const u of [-1.718,0,1.655])down(m,u,v,h,.083,0xffe0aa)
  }
  for(let j=0;j<4;j++){
    const x=-1.676+1.081*j
    m.post(x,2.987,.129,h-2.987,.012,black,6)
    m.post(x,2.872,.129,.132,.087,0x343230,12)
    m.post(x,2.864,.129,.017,.072,0xffe3be,12,.073,LIGHT)
  }
  r.plant(right-.542,front-.598,true,.928)
  r.plant(right-1.018,front-.518,false,1.113)
  r.patron('browse',-.983,1.086,pi+.113)
}
