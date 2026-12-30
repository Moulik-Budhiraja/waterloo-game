import {Batch,WOOD,PAINT,BOARD,STEEL,LIGHT,UPHOLSTERY,CARPET,TERMINAL,type V} from './mesh.ts'
import type {Room} from './room.ts'
const black=0x181c1e,rubber=0x27282a,steel=0x484f56,silver=0xacb5b7,yellow=0xe2aa14
const pi=Math.PI,half=pi/2

function wheel(m:Batch,p:V,r:number,width:number,fill=black,ring=true) {
  const [x,y,z]=p
  m.tube([x-width/2,y,z],[x+width/2,y,z],r,r,fill,16)
  if(!ring)return
  m.tube([x-width/2-.005,y,z],[x+width/2+.005,y,z],r*.784,r*.784,0x303132,15)
  m.tube([x-width/2-.01,y,z],[x+width/2+.01,y,z],r*.222,r*.222,silver,11,STEEL)
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const a=i*2*pi/3
      const rim=(q:number):V=>[x+s*(width*.5+.008),y+.586*r*Math.cos(q),z+.586*r*Math.sin(q)]
      m.tube(rim(a-.331),rim(a+.331),r*.119,r*.119,black,6,0)
    }
    m.box(x+s*(width*.5+.009),y-.51*r,z,.009,r*.092,r*.48,yellow)
  }
}
function rack(m:Batch){
  m.box(0,.038,.238,2.564,.081,2.416,black)
  m.box(0,.086,.25,1.439,.034,2.297,0xd4a168,BOARD)
  for(const s of [-1,1]){
    m.box(s*1.009,.088,.248,.534,.028,2.29,rubber,UPHOLSTERY)
    m.box(s*.647,1.221,-.707,.085,2.377,.089,yellow,PAINT)
    m.box(s*.653,1.211,-.24,.08,2.357,.085,steel,STEEL)
    m.box(s*.654,.143,-.092,.109,.124,1.419,yellow)
    m.tube([s*.651,.123,.461],[s*.651,.421,-.25],.084,.084,yellow,5)
    m.tube([s*.651,.342,-.652],[s*.651,.342,-.242],.051,.051,yellow)
    m.box(s*.655,2.336,-.372,.121,.127,.937,yellow)
    m.box(s*.651,1.289,-.143,.101,.049,.216,yellow)
    m.box(s*.651,1.328,-.034,.098,.098,.039,yellow)
    for(let j=0;j<24;j++)m.box(s*.653,.443+j*.068,-.196,.023,.025,.008,black)
    for(let j=0;j<4;j++){
      const y=.373+j*.484
      m.tube([s*.538,y,-.703],[s*.971,y,-.703],.023,.023,silver,9,STEEL)
      wheel(m,[s*.734,y,-.704],.221-j*.017,.075,rubber,false)
      wheel(m,[s*.821,y,-.705],.221-j*.017,.068)
    }
    wheel(m,[s*.912,1.344,-.103],.221,.068)
    m.tube([s*.884,1.345,-.106],[s*1.133,1.345,-.106],.028,.028,silver,8,STEEL)
  }
  m.tube([-1.116,1.344,-.106],[1.116,1.344,-.106],.018,.018,silver,8,STEEL)
  m.box(0,2.328,-.671,1.28,.123,.139,yellow)
  m.tube([-.651,2.316,.077],[.651,2.316,.077],.031,.031,black)
}
function bench(m:Batch){
  for(const s of [-1,1]){
    m.box(0,.085,.518*s,.563,.071,.086,steel)
    m.box(0,.259,.507*s,.085,.375,.089,steel)
    for(const k of [-1,1])m.box(k*.252,.065,.516*s,.073,.123,.114,black)
  }
  m.box(0,.323,.019,.087,.106,1.379,steel)
  m.box(0,.43,.51,.374,.124,.373,rubber,UPHOLSTERY)
  m.box(0,.43,-.239,.345,.124,1.061,rubber,UPHOLSTERY)
}
function treadmill(m:Batch){
  m.box(0,.147,0,.856,.188,2.091,rubber)
  m.box(0,.243,.118,.63,.038,1.782,black,UPHOLSTERY)
  m.box(0,.266,-.849,.825,.112,.363,0x43474c,STEEL)
  for(const k of [-1,1]){
    m.box(k*.37,.251,.096,.081,.071,1.873,steel)
    m.tube([k*.407,.161,-.757],[k*.394,1.185,-.529],.064,.069,silver,8,STEEL)
    m.tube([k*.396,1.137,-.571],[k*.397,1.086,.064],.042,.043,black,10)
    m.post(k*.329,1.161,-.516,.062,.069,black,12)
    wheel(m,[k*.373,.113,.937],.089,.057)
  }
  m.box(0,1.139,-.539,.801,.127,.206,black)
  m.box(0,1.349,-.598,.599,.431,.146,steel)
  m.face(0,1.373,-.516,.508,.313,0x19374a,TERMINAL,0,[0,0,1,1])
  for(let j=0;j<7;j++)m.box((j-3)*.047,1.185,-.426,.037,.022,.026,j===3?0x962c20:0x53595c)
}
function cycle(m:Batch){
  for(const k of [-1,1]){
    m.box(0,.068,k*.521,.575,.067,.107,silver,STEEL)
    m.tube([0,.136,-.326],[0,.299,.12],.121,.151,rubber)
    m.tube([0,.122,k*.521],[0,.313,.044],.054,.056,silver,8,STEEL)
    m.tube([0,.239,-.387],[0,1.078,-.431],.052,.048,silver,8,STEEL)
    m.tube([k*.192,.982,-.361],[k*.192,1.123,-.586],.019,.019,black,7)
    m.box(k*.174,.338+k*.147,.107,.132,.041,.113,black)
    m.box(k*.139,.342+k*.065,.107,.021,.211,.027,silver)
  }
  wheel(m,[0,.387,-.387],.293,.199)
  wheel(m,[0,.331,.105],.137,.276,steel)
  m.tube([0,.323,.147],[0,.913,.314],.044,.032,silver,8,STEEL)
  m.tube([-.199,.985,-.367],[.199,.985,-.367],.022,.022,black)
  m.box(0,.942,.274,.263,.101,.302,black,UPHOLSTERY)
  m.box(0,1.211,-.463,.349,.307,.112,steel)
  m.face(0,1.218,-.401,.306,.224,0x166278,TERMINAL,0,[0,0,1,1])
}
function bells(m:Batch){
  for(let i=0;i<3;i++){
    const y=.29+i*.342,z=.115-.118*i
    for(const k of [-1,1])m.box(0,y,z+k*.101,2.738,.056,.138,steel)
    for(let j=0;j<7;j++){
      const x=(j-3)*.377
      m.tube([x-.161,y+.114,z],[x+.161,y+.114,z],.022,.022,silver,7,STEEL)
      for(const k of [-1,1]){
        const u=k*.124+x
        wheel(m,[u,y+.127,z],.116-i*.011,.082,black,false)
        m.box(u,y+.13,z+.116-i*.011,.057,.019,.006,yellow)
      }
    }
  }
  for(const k of [-1,1]){
    const x=k*1.391
    m.tube([x,.034,.147],[x,1.037,-.119],.06,.06,steel,6)
    m.box(x,.035,0,.137,.07,.582,steel)
  }
}
function stack(m:Batch){
  for(const k of [-1,1]){
    m.box(.301*k,1.072,-.49,.073,2.141,.078,silver,STEEL)
    m.box(.301*k,1.365,-.52,.047,1.394,.069,steel)
    m.box(.301*k,.065,.014,.073,.117,1.119,steel)
    m.tube([k*.301,2.036,-.499],[k*.366,1.139,.181],.043,.043,silver,8,STEEL)
    m.tube([k*.366,1.139,.181],[k*.366,1.124,.621],.037,.037,black,9)
  }
  m.box(0,2.089,-.497,.694,.116,.194,black)
  m.box(0,.824,-.481,.436,1.611,.159,steel)
  for(let i=0;i<17;i++)m.box(0,.124+i*.061,-.367,.417,.052,.123,black)
  m.box(0,.48,.367,.441,.116,.452,rubber,UPHOLSTERY)
  m.box(0,.912,.09,.392,.843,.119,rubber,UPHOLSTERY)
  m.box(0,.233,.33,.067,.406,.066,silver)
}
export const equipment={weightRack:rack,flatBench:bench,treadmill,cycle,handWeights:bells,cable:stack}
export function gymEquipment(r:Room,key:keyof typeof equipment,x:number,z:number,a=0){
  r.prop(key,x,z,a)
  const dims={
    weightRack:[2.539,2.296,2.359,.225],flatBench:[.411,1.531,.536,0],
    treadmill:[.855,2.126,1.46,0],cycle:[.556,1.244,1.291,0],
    handWeights:[2.857,.671,1.18,0],cable:[.811,1.235,2.072,0]
  }
  const [w,d,h,dv]=dims[key]
  r.block(x+dv*Math.sin(a),z+dv*Math.cos(a),w,d,a,h)
}
export function fitness(r:Room){
  // The east bay of the Icefield has black steel columns and a blue rubber floor.
  const {m}=r
  r.carpet(56.751,25.357,19.528,30.585,0x4382a0,0,UPHOLSTERY,.016)
  for(const z of [19.518,31.044]){
    m.box(57.064,2.917,z,.437,5.837,.429,0x24292a,STEEL)
    m.box(57.064,1.186,z,.492,2.377,.495,black,UPHOLSTERY)
    r.block(57.064,z,.512,.518,0,6.5)
  }
  for(let i=0;i<7;i++){
    const z=14.033+i*3.562
    gymEquipment(r,'weightRack',65.54,z,-half)
    // The isolated exercise bay replaces this bench and its movement block together.
    const bay=i===3&&typeof location!=='undefined'&&['localhost','127.0.0.1'].includes(location.hostname)&&
      new URLSearchParams(location.search).has('qa')&&new URLSearchParams(location.search).has('gym')
    if(i%3!==1&&!bay)gymEquipment(r,'flatBench',62.614,z+.163,-half+.078*i)
    gymEquipment(r,'treadmill',48.329,z+.063,half)
    gymEquipment(r,'treadmill',48.329,z+1.467,half)
    if(i<6){
      gymEquipment(r,'cycle',51.674,z+.083,-half)
      gymEquipment(r,'cycle',53.794,z+.281,-half)
    }
  }
  for(const z of [12.582,16.122,23.791,27.217,34.109,37.746]){
    gymEquipment(r,'cable',57.038,z,half)
    gymEquipment(r,'cable',57.019,z+1.38,half)
  }
  for(let i=0;i<4;i++)gymEquipment(r,'handWeights',54.111+3.246*i,40.054,pi)
  r.patron('talk',59.482,27.582,.374)
  r.patron('talk',60.333,28.969,-2.88)
  r.zone('CIF Fitness Centre',56.777,25.299,19.827,31.153)
}
