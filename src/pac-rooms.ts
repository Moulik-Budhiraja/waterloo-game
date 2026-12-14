import type {Room} from './room.ts'
import {pi,half,ink,ivory,silver,amber,chair} from './furniture.ts'
import {Batch,LIGHT,BOARD,STEEL,TILE,PLASTER,UPHOLSTERY,BRICK,type V} from './mesh.ts'
import {core,hanging} from './library.ts'
import {lockers} from './icefield.ts'
import {gymEquipment} from './fitness.ts'
import {local} from './geo.ts'

const white=0xe6e3db,lead=0x3b4045,deep=0x1f2225,red=0x9d2932,blue=0x255178
export function racquets(r:Room){
  if(r.level>2)return
  const {m}=r
  if(r.level===1)r.zone('Squash courts',-23.923,33.996,26.128,12.746)
  else{
    r.zone('Squash gallery',-23.932,28.113,26.682,4.466)
    for(let i=0;i<4;i++)r.bench('sofa-black',-35.137+i*4.324,26.517)
    return
  }
  let start=-36.766
  for(const [i,w] of [6.4,6.4,5.64,5.64].entries()){
    const x=start+w*.5+.161,z=30.291,d=9.75,back=z+d
    m.frame(x,0,z,0,()=>{
      m.horizontal(0,.029,d*.5,w,d,0xc19f75,BOARD)
      m.box(0,3.427,d,w+.056,6.847,.217,0xf1eee8,PLASTER)
      m.box(0,.265,d-.104,w,.495,.079,0xd9d9d6)
      for(const y of [.48,1.78,4.57])m.box(0,y,d-.16,w,.048,.036,red)
      m.horizontal(0,.037,4.26,w,.048,red)
      m.horizontal(0,.039,2.139,.048,4.274,red)
      for(const s of [-1,1]){
        m.box(s*(w*.5+.081),3.42,d*.5,.162,6.84,d+.081,0xe9e7e1,PLASTER)
        m.tube([w*.498*s,2.13,0],[w*.498*s,4.57,d-.049],.027,.027,red,5)
        m.horizontal(s*(w*.5-.817),.044,2.639,1.637,.043,red)
        m.horizontal(s*(w*.5-1.619),.044,3.455,.041,1.622,red)
        const span=w*.5-.557
        for(let j=0;j<=2;j++){
          const u=s*(w/2-j*span*.5)
          m.box(u,1.062,0,.024,2.123,.052,0x94a6a6,STEEL)
          for(const y of [.113,.866,2.081])m.box(u,y,0,.087,.081,.089,0x787f7e,STEEL)
          if(j===1)m.box(u,.041,0,.21,.026,.346,silver)
        }
        m.box(w*.5*s,2.546,0,.177,5.078,.181,white)
        m.box(s*(w/2-.812),6.383,4.8,.418,.133,7.345,0xfdfaff,LIGHT)
        const u=x+s*(w*.5+.559)/2
        r.glass.face(u,1.058,z,span,2.109,0x8cb2bc)
        r.wall([x+s*.565,z],[x+s*w*.5,z],.038,2.13,true)
        r.wall([x+s*(w/2+.081),z],[x+s*(w/2+.081),back],.087,6.81,true)
      }
      m.box(0,2.137,0,w,.045,.055,red)
      m.box(0,6.565,d/2,w,.155,d,white,PLASTER)
      r.label('COURT   '+(i+1),0,2.416,.018,1.071,.288,pi,ink,ivory)
      // The clear back walls face an off-white common corridor.
      m.box(w/2-.048,1.06,1.471,.056,2.124,.789,0xdbdcd6)
      m.box(w/2-.097,1.044,1.179,.039,.139,.052,lead)
      m.box(w/2-.038,1.607,-.123,.188,.331,.184,lead)
    })
    r.wall([x-w/2,back],[x+w/2,back],.126,6.8)
    start+=w+.337
  }
  r.carpet(-23.944,27.652,26.132,5.269,0xeeeae0,0,TILE)
  for(let i=0;i<5;i++){
    const x=-34.731+4.962*i
    lockers(r,x,24.841,13)
  }
}

function computer(m:Batch){
  m.box(0,.727,0,1.424,.065,.779,0xe3e2dd)
  for(const s of [-1,1]){
    m.box(s*.601,.346,0,.065,.687,.209,silver,STEEL)
    m.box(s*.602,.043,0,.067,.054,.702,0x9da2a5)
  }
  m.box(-.395,.369,-.014,.255,.58,.499,deep)
  m.box(-.396,.392,.242,.229,.471,.013,0x101014)
  for(const y of [.292,.519])m.tube([-.396,y,.253],[-.396,y,.259],.084,.084,0x57457b,12)
  m.box(0,.913,-.146,.086,.317,.074,ink)
  m.box(0,.77,-.142,.312,.022,.212,ink)
  m.box(0,1.112,-.143,.647,.399,.041,deep)
  m.face(0,1.108,-.12,.618,.353,0x387394,23,0,[0,0,1,1])
  m.box(0,.767,.186,.81,.011,.318,0x25212a)
  m.box(-.061,.794,.195,.409,.037,.143,ink)
  for(let i=0;i<14;i++)m.box(-.249+i*.029,.814,.198,.016,.005,.113,i%4?0x43444a:0x57306d)
  m.box(.275,.792,.213,.069,.042,.088,0x414448)
  for(const s of [-1,1])m.box(.364+s*.072,1.134,-.129,.041,.118,.087,s<0?ink:0xa61c29)
  for(let j=0;j<10;j++){
    const p=(a:number):V=>[.364+.079*Math.cos(a*pi/10),1.189+.151*Math.sin(a*pi/10),-.128]
    m.tube(p(j),p(j+1),.012,.012,deep,5)
  }
  m.frame(0,0,.612,pi+.081,()=>chair(m,0x54575c,0x2e2e33,true))
  m.box(.011,.986,.882,.451,.283,.071,0x46484b,UPHOLSTERY)
}
function esports(r:Room) {
  const {m}=r
  r.zone('Esports Gaming Lounge',14.44,-10.164,12.164,10.141)
  r.divider(8.39,-10.17,10.08,-half,white,3.216,false,r.h,'PAC 2021')
  r.divider(20.501,-10.17,10.08,half,white)
  for(const s of [-1,1])r.divider(14.448,-10.17+s*5.016,12.109,0,white)
  r.carpet(14.431,-10.17,12.05,9.917,0x66625b,0,62)
  m.frame(14.436,0,-10.174,0,()=>{
    for(const s of [-1,1]){
      m.box(0,2.041,s*4.888,11.976,4.115,.071,0xe6e4df,BRICK)
      for(const j of [-1,1]){
        m.box(j*2.655,2.652,s*4.787,1.937,1.129,.112,ink)
        r.label('Gaming Lounge',j*2.655,2.654,s*4.716,1.857,1.043,s>0?pi:0,ink,ivory,'art')
        m.box(j*2.655+.826,3.595,s*4.845,.027,1.198,.041,0xa2a19b,STEEL)
      }
    }
    m.box(5.922,1.98,0,.044,1.427,5.029,0xefeee8)
    m.box(5.869,1.281,0,.151,.083,5.08,0x999995)
  })
  for(let i=0;i<3;i++)for(let j=0;j<5;j++)for(const s of [-1,1]){
    if((i===0&&s<0)||(i===2&&s>0)||i===1&&j===4)continue
    const x=11.711+j*1.437,z=-10.174+(i-1)*4.031+.409*s
    m.frame(x,0,z,s<0?pi:0,()=>computer(m))
    r.block(x,z+s*.274,1.331,1.417,0,1.342,true)
  }
  r.label('ESPORTS GAMING LOUNGE',8.266,3.095,-10.628,4.393,.498,-half,ink,amber)
  r.patron('talk',10.071,-10.137,-.951)
}
function studio(r:Room,x:number,z:number,w:number,d:number,number:number,cycling=false){
  const {m}=r
  r.zone('Studio '+number,x,z,w,d)
  r.divider(x-w/2,z,d,-half,white,.313*d,false,r.h,'STUDIO '+number)
  r.divider(x+w/2,z,d,half,white)
  for(const s of [-1,1])r.divider(x,z+s*d/2,w,0,white)
  r.carpet(x,z,w-.171,d-.198,0xd8b281,0,BOARD)
  m.frame(x,0,z,0,()=>{
    for(let i=0;i<8;i++)m.box(w/2-.139,1.42,d*(i-3.5)/8,.084,2.718,d/8-.033,0x959d9d,3)
    for(const s of [-1,1]){
      m.box(s*(w/2-.212),1.139,0,.044,.049,d-.449,0xb59364,7)
      for(let i=0;i<6;i++)m.box(s*(w/2-.133),1.114,(i-2.5)*d/6,.202,.044,.052,0x6f7072,STEEL)
    }
  })
  if(cycling)for(let i=0;i<4;i++)for(let j=0;j<4;j++)gymEquipment(r,'cycle',x+(i-1.5)*2.288,z+(j-1.5)*2.055,-half)
  else for(let j=0;j<8;j++){
    m.post(x+w*.5-.723-j*.448,.015,z-d/2+.456,.926,.211,j%2?0x3f4650:0x4f6175,9)
    r.block(x+w*.5-.723-j*.448,z-d/2+.456,.392,.412,0,.898,false)
  }
}
export function second(r:Room){
  esports(r)
  studio(r,14.374,1.662,11.954,11.88,1,true)
  studio(r,14.422,-20.591,11.983,10.342,2)
  for(let j=0;j<4;j++){
    const x=7.248+j*1.279
    r.bench(j%2?'drinks':'vend',x,-38.913)
  }
  core(r,10.439,-33.466,8.88,5.99,0,'WASHROOMS')
  core(r,-50.84,-35.296,5.439,7.163,half,'WASHROOMS')
  core(r,-47.143,24.19,9.476,10.764,0,'WASHROOMS')
  // The athletics administration counter is above PAC East.
  r.zone('Athletics',-17.597,24.027,14.633,9.872)
  for(let i=0;i<3;i++){
    r.bench('workstation',-25.384+i*3.446,24.901)
    r.bench('workstation',-25.384+i*3.446,23.576,pi)
  }
  r.divider(-20.294,21.266,16.41,pi,white,.197,true,r.h,'ATHLETICS')
  r.divider(-12.051,24.327,6.149,half,white,-.71,true,r.h)
  r.divider(-28.531,24.336,6.161,half,white,-.227,true,r.h)
  for(let i=0;i<8;i++)r.bench('seat-yellow',-32.237+i*3.83,-34.361)
  hanging(r,'Studio   /   Esports',5.57,-5.793,0,2.914)
  hanging(r,'SLC   /   Fitness Centre',9.731,30.644,pi,2.898)
  hanging(r,'LOCKERS   /   GYM   ↓',-8.457,20.467,pi,2.89)
  r.zone('PAC East',6.618,24.871,18.292,12.034)
  r.zone('PAC North',9.235,-32.751,13.031,14.71)
  r.zone('PAC South',-45.976,20.937,17.096,18.085)
  r.zone('PAC West',-46.037,-32.074,14.453,15.673)
}

export function pacGround(r:Room){
  const {m}=r
  // Locker banks continue under the elevated PAC/SLC lobby.
  r.zone('East change rooms',9.023,38.584,11.171,16.142)
  r.zone('PAC South',-45.976,20.937,17.096,18.085)
  r.zone('PAC West',-46.037,-32.074,14.453,15.673)
  r.divider(6.478,38.975,16.25,half,white,-6.187,false,r.h,'WASHROOMS')
  for(const x of [7.122,11.107,14.39]){
    const side=x>13?-1:1
    lockers(r,x,36.081,16,side*half)
    lockers(r,x,43.357,17,side*half)
    if(x===11.107)for(const z of [36.081,43.357])lockers(r,x-.612,z,16,-half)
  }
  for(const x of [8.87,12.79])for(const z of [36.053,43.282]){
    m.box(x,.429,z,.51,.085,3.762,0xbb9262,7)
    for(const v of [-1.506,1.506])m.box(x,.188,z+v,.323,.381,.091,0x46494a,STEEL)
    r.block(x,z,.519,3.792,0,.478,false)
  }
  r.carpet(-.391,35.587,6.678,10.078,0x45484a,0,TILE)
  r.divider(14.166,-18.64,17.344,0,white,6.916,false,r.h,'NORTH')
  for(let j=0;j<2;j++){
    const z=-11.339+11.932*j
    r.divider(9.298,z,11.763,-half,white,2.521,false,r.h,'CHANGE ROOMS')
    r.divider(17.021,z,11.779,half,white,-3.431,false,r.h)
    r.divider(13.133,z-5.891,7.785,0,white)
    for(const s of [-1,1]){
      lockers(r,13.144+s*3.421,z-.023,13,-s*half)
      lockers(r,13.144+s*1.674,z-5.477,9)
    }
    m.box(13.14,.444,z,1.056,.088,5.424,0xb28960,7)
    for(let s=-1;s<=1;s++)m.box(13.14,.207,z+2.146*s,.594,.421,.136,lead)
    r.block(13.14,z,1.093,5.46,0,.523,false)
    r.zone('Change rooms',13.124,z,7.778,11.63)
  }
  r.divider(13.154,6.545,7.744,0,white)
  core(r,12.141,11.271,5.918,4.613,0,'WASHROOMS')
  hanging(r,'Pool   →',19.964,5.899,pi,2.946)
  hanging(r,'Main Gym   /   Small Gym',.827,14.04,0,3.478)
  hanging(r,'Squash courts',-12.914,22.373,half,2.976)
  hanging(r,'SLC   ↑',8.613,31.458,0,2.763)
  for(const s of [-1,1]){
    const z=s>0?17.366:-27.639
    r.divider(-17.655,z,32.628,s>0?0:pi,0xbbad97)
    for(let i=0;i<4;i++)lockers(r,-29.747+7.926*i,z+s*.383,22,s>0?0:pi)
    for(let k=0;k<6;k++)r.bench('seat-black',-31.186+5.543*k,z+s*1.381,s>0?0:pi)
    for(const u of [-1,1]){
      const x=-17.655+18.184*u
      m.box(x,3.923,z,3.668,1.896,.233,white,PLASTER)
      for(const j of [-1,1]){
        m.box(x+j*1.806,1.554,z,.313,3.104,.387,deep)
        r.block(x+j*1.806,z,.348,.396,0,3.108)
      }
      r.label('MAIN GYM',x,3.291,z+s*.131,2.625,.486,s>0?0:pi,deep,amber)
    }
  }
  r.divider(-47.658,-18.64,18.986,pi,white,-5.307,true,r.h,'SMALL GYM')
  r.divider(-47.561,13.229,19.058,0,white,5.111,true,r.h,'SMALL GYM')
  r.divider(-55.982,-2.668,31.702,half,white)
  r.label('SMALL GYM',-55.859,3.821,-3.563,4.58,.687,half,0x23355e,white)
  r.block(-55.782,-3.561,.497,17.922,0,2.019)
  for(let j=0;j<7;j++)m.box(-55.671,.253+j*.277,-3.553,.342,.249,17.873,0x334367)
  for(const s of [-1,1]){
    const z=s>0?22.032:-33.551
    core(r,-50.662,z,7.817,5.909,half,'WASHROOMS')
    core(r,-26.018,s>0?22.598:-35.252,17.734,s>0?2.493:5.613,s>0?0:pi,s>0?'SQUASH':'WARRIORS')
  }
  // Colour-coded corners are used on campus to direct exam seating.
  for(const [t,x,z,color] of [['BLUE NORTH',7.981,-27.238,blue],['BLUE SOUTH',-43.226,17.233,blue],['RED NORTH',3.512,22.415,red],['RED SOUTH',-41.682,-31.262,red]] as const){
    hanging(r,t,x,z,0,2.627,3.181,color)
  }
  core(r,10.326,-34.487,9.311,9.655,0,'TEAM ROOMS')
  for(let j=0;j<5;j++)lockers(r,-10.184+j*2.662,-36.312,7)
  for(let j=0;j<4;j++)lockers(r,12.478,26.942-j*2.786,7,-half)
  r.label('Warriors crest',9.531,2.214,-29.557,3.801,3.711,0,white,ink,'art')
  for(const x of [-53.644,-52.426,-51.209,-49.992])r.bench('drinks',x,-39.827)
  for(const x of [-11.727,-8.539,-5.351,-2.163])r.bench('sofa-black',x,-34.189)
  m.box(-41.68,.016,-37.341,4.802,.041,7.234,0x343638,9)
  r.patron('browse',-41.218,-24.163,.62)
}
export function pacTop(r:Room){
  const m=r.m
  r.zone('Warrior Zone',-18.817,23.769,36.185,11.746)
  r.zone('Activity Area',-17.814,-33.083,37.951,10.347)
  r.carpet(-18.306,-32.887,35.178,9.594,0xd7ac73,0,BOARD)
  r.divider(-17.948,-28.118,36.743,0,0xd5d7d8,NaN,true,3.008)
  for(const [i,c] of [0x394542,0x273754,0x404438,0x874034].entries()){
    const x=-30.634+8.393*i
    for(const j of [-1,1]){
      m.horizontal(x+j*2.493,.053,-32.889,.044,8.179,white)
      m.horizontal(x,.052,-32.896+j*4.078,5.012,.049,white)
    }
    for(let j=0;j<7;j++)m.post(x-2.186+j*.413,.033,-36.741,1.374,.182,c,10,.181,UPHOLSTERY)
    r.block(x-.915,-36.686,3.002,.543,0,1.348,false)
  }
  const grass=0x4c814a
  r.carpet(-18.818,23.541,36.428,11.843,0x383b3b,0,UPHOLSTERY)
  r.carpet(-22.941,22.352,26.593,4.624,grass,0,50,.026)
  for(const s of [-1,1])m.horizontal(-22.941,.04,22.352+s*2.175,26.482,.079,ivory)
  for(let j=0;j<=26;j++){
    const x=-35.974+j
    for(const s of [-1,1])m.horizontal(x,.042,22.352+s*1.826,.048,j%5===0?.621:.252,ivory)
    if(j%5===0)m.horizontal(x,.038,22.352,.081,4.269,white)
  }
  for(let j=0;j<7;j++){
    const x=-34.62+j*3.874
    gymEquipment(r,j%3===0?'weightRack':j%2?'flatBench':'cable',x,27.882,pi)
    m.box(x,1.442,29.296,3.866,2.849,.218,deep)
    m.box(x,2.545,29.115,3.788,.293,.171,amber)
  }
  r.block(-23.002,29.283,27.271,.239,0,2.879)
  r.label('WARRIOR ZONE',-23.002,1.679,29.172,9.549,1.126,pi,deep,ivory)
  r.carpet(8.458,-4.689,10.877,31.833,0xbdb3a2,0,BOARD)
  for(let j=0;j<5;j++){
    const z=-17.113+j*6.184
    for(let k=0;k<2;k++)gymEquipment(r,k?'cycle':'treadmill',12.238-k*3.549,z,half)
    r.bench('sofa-black',4.177,z,half)
  }
  core(r,10.599,21.359,5.87,5.447,pi,'WASHROOMS')
  hanging(r,'Warrior Zone',-9.926,23.821,half,2.742,2.942,red)
  hanging(r,'Activity Area',-35.238,-33.423,-half,2.778,3.042,blue)
}
