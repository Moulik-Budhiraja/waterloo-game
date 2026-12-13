import {half,pi,ivory,book,silver,ink} from './furniture.ts'
import {BRICK,STONE,LIGHT,STEEL,WOOD,PAINT,PLASTER,CARPET} from './mesh.ts'
import {clock,payphone} from './eng-physics-study.ts'
import type {Room} from './room.ts'

const plaster=0xe3dccc,metal=0x706c62,wood=0xb48c5c,violet=0x5d2484
export const lobbyBrick=(x:number,z:number)=>z>216.5&&z<224.281&&(Math.abs(x-73.86)<.147||Math.abs(x-66.86)<.144)

// Glass display panels and cork boards are attached only to the spans
// of masonry between doors. Keep the frame just outside the plaster.
function notice(r:Room,x:number,z:number,a:number,w:number){
  const {m}=r,cols=Math.max(3,Math.floor(w/.297)),step=(w-.107)/cols
  const papers=[0xececdc,0xc5dbd5,0xd7cab6,0xeae8df,0xebdcc6]
  const bands=[0x534476,0x3b5d68,0x967052,0x385581,0x725f6e]
  m.frame(x,1.487,z,a,()=>{
    m.box(0,0,0,w,1.011,.06,silver,STEEL)
    m.face(0,0,.032,w-.052,.95,0xb69875,CARPET)
    for(let i=0;i<cols;i++){
      const t=i*(r.level+1)+Math.floor(x+z),u=(i+.5-cols*.5)*step
      for(let j=0;j<2;j++){
        if((t+j)%13===1)continue
        const v=j*.438-.218+.025*Math.sin(i+j*2)
        m.face(u,v,.035,step-.03,.382,papers[(t+j)%5],PAINT)
        const colour=bands[(t+2*j)%5]
        m.face(u,v+.139,.037,step-.064,.048,colour)
        if((i+j)%3===0){
          m.face(u-.043,v+.017,.038,step*.38,.111,colour)
          m.face(u+.046,v+.017,.038,.041,.112,0x887c65)
        }
        for(let k=0;k<4;k++)m.face(u,v-.07-k*.024,.039,step*(k===3?.389:.672),.008,0x706969)
        m.face(u,v+.174,.04,.009,.009,ink)
      }
    }
  })
}

// Engineering Undergraduate Office, E2 1772. Its public counter sits
// behind a three-bay glazed entrance and three panes of purple film.
function undergraduate(r:Room){
  const {m}=r,z=213.379
  r.zone('Engineering Undergraduate Office',70.38,211.38,7.071,3.811)
  const mullions=[66.922,67.932,69.091,70.161,70.579,71.665,72.742,73.818]
  for(const [i,x] of mullions.entries()){
    if(!i)continue
    const l=mullions[i-1],w=x-l,u=(x+l)*.5
    if(i===4){
      m.box(u,1.456,z,w,2.934,.248,0x6c6b67,STEEL)
      m.box(u,1.393,z+.068,w-.156,2.784,.167,plaster,PLASTER)
      m.box(u+.081,1.211,z+.169,.089,.151,.046,ink,STEEL)
      m.box(u+.081,1.212,z+.194,.061,.024,.01,0x95d286,LIGHT)
    }else{
      r.glass.face(u,2.473,z,w,.418,0xaaa99a)
      if(i!==2){
        r.glass.face(u,1.186,z,w,2.101,0x979692)
        m.box(u,.073,z,w,.146,.167,metal,STEEL)
        m.box(u,.164,z,w,.047,.131,wood,WOOD)
      }
      for(const y of [2.226,2.704])m.box(u,y,z,w,.067,.115,wood,WOOD)
    }
    if(i!==2)r.wall([l,z],[x,z],.073,r.h)
  }
  for(const x of mullions)m.box(x,1.368,z,.061,2.736,.134,wood,WOOD)
  m.box(70.371,3.117,z,6.974,.841,.205,plaster,PLASTER)
  // Leaf swung clear of the opening. The side panels have dark bands
  // and the door has a metal kickplate and vertical pull.
  m.frame(67.943,0,z-.549,half,()=>{
    for(const s of [-1,1])m.box(s*.506,1.123,0,.077,2.207,.068,wood,WOOD)
    for(const y of [.147,.951,2.144])m.box(0,y,0,1.071,y<.2?.225:.103,.068,wood,WOOD)
    m.box(0,.125,0,.923,.179,.072,silver,STEEL)
    m.box(.437,1.141,.118,.037,.406,.038,ink,STEEL)
    for(const y of [.941,1.34])m.box(.437,y,.072,.035,.035,.109,ink,STEEL)
    m.box(0,1.687,.037,.352,.203,.018,0x524c56)
    r.label('E2 1772',0,1.686,.05,.315,.127,0,0x524c56,ivory)
  })
  r.glass.face(67.943,1.124,z-.549,1.021,2.146,0x91a0a3,0,half)
  r.block(67.943,z-.549,.091,1.095,0,2.234)
  for(const x of [67.411,69.627]){
    for(const y of [.326,.537,.747])m.face(x,y,z+.008,.917,.016,0x6b6a68)
    for(let i=0;i<2;i++)m.face(x-.201+.315*i,.537,z+.008,.017,.421,0x73716a)
  }
  const film=[0x411673,0x744a96,0x97659d,0xb485aa,0x653882]
  const rows=['122..313.244','00414.0442..','.31.221..003','4421.0033312','..34041.1.32','...0..121222','.......1..33']
  for(const [j,row] of rows.entries())for(const [i,k] of Array.from(row).entries()){
    if(k==='.')continue
    const x=70.578+(i+.5)*.27,y=.242+j*.207
    for(const d of [-1,1])m.face(x,y,z+.009*d,.271,.208,film[+k],PAINT,d>0?0:pi)
  }
  for(let i=0;i<17;i++)m.face(70.703+i*.186,1.343,z+.012,.029,.031,0xd4ced2)
  m.box(68.545,2.468,z+.036,1.029,.213,.041,0x574950)
  r.label('Engineering Undergraduate Office',68.545,2.468,z+.059,.984,.13,0,0x574950,ivory)
  m.box(71.415,2.779,211.074,9.029,.132,4.742,plaster,PLASTER)
  for(const x of [68.503,70.944,73.388]){
    m.box(x,2.687,211.315,1.263,.061,.593,ivory,STEEL)
    m.box(x,2.655,211.315,1.192,.022,.557,0xfff5e0,LIGHT)
  }
  const desk=(x:number,z:number,w:number,d:number)=>{
    m.box(x,.503,z,w-.104,.987,d-.106,0x775674,WOOD)
    m.box(x,.111,z,w-.059,.173,d-.043,0x483f46,STEEL)
    m.box(x,.994,z,w,.056,d,0xd7d1c4,STONE)
    r.block(x,z,w,d,0,1.039)
  }
  desk(69.086,210.607,4.359,.665)
  desk(71.03,211.741,.523,1.609)
  desk(73.632,212.574,4.873,.725)
  for(const x of [68.273,69.843]){
    r.prop('display',x,210.541,pi,1.021,.903)
    r.prop('swivel',x,209.762,0)
  }
  book(m,69.421,1.024,210.671,.131,violet)
  book(m,69.43,1.061,210.681,-.173,0xa9723d)
  for(const z of [211.436,212.066]){
    r.prop('chair-blue',67.274,z,half)
    r.block(67.274,z,.466,.444,half,.954)
  }
  for(const x of [68.52,69.621]){
    m.box(x,1.169,208.794,1.079,2.34,.486,0xaaa090,WOOD)
    for(const d of [-1,1]){
      m.box(x+d*.268,1.163,209.043,.513,2.251,.031,0xc3b79d,WOOD)
      m.box(x+d*.081,1.139,209.08,.018,.184,.034,metal,STEEL)
    }
  }
  r.plant(70.414,211.434,true,.871)
  r.prop('bin',67.284,212.854)
  r.block(67.284,212.854,.474,.459,0,.829)
}

function casework(r:Room){
  const {m}=r,x=74.065,z=229.045,w=3.448
  r.block(x,z,w,.715,-half,1.758)
  m.frame(x,0,z,-half,()=>{
    m.box(0,.248,0,w,.497,.721,0x9e9480,WOOD)
    m.box(0,.531,0,w,.069,.738,0x76543a,WOOD)
    m.box(0,1.732,0,w,.058,.72,silver,STEEL)
    m.box(0,1.689,-.185,w-.28,.028,.073,0xfff5df,LIGHT)
    for(const y of [.51,1.073,1.716])for(const s of [-1,1]){
      m.box(0,y,s*.357,w,.027,.034,silver,STEEL)
      m.box(s*w/2,y,0,.035,.028,.725,silver,STEEL)
    }
    for(let j=0;j<=3;j++)for(const s of [-1,1])m.box(w*(j/3-.5),1.114,s*.354,.031,1.224,.036,silver,STEEL)
    for(const y of [.573,1.097])for(let i=0;i<4;i++){
      const x=(i-1.5)*.76
      m.box(x,y+.027,-.026,.464,.054,.361,0x582f24,WOOD)
      m.box(x,y+.064,.112,.189,.074,.063,0xb39757,STEEL)
      if(i===1||i===2){
        m.post(x,y+.067,-.023,.147,.063,0xa1843c,7,.036,STEEL)
        m.post(x,y+.214,-.023,.14,.053,0xd3ae63,9,.12,STEEL)
        m.post(x,y+.354,-.023,.016,.126,0xf1cf83,9,.126,STEEL)
      }else{
        m.box(x,y+.224,0,.235,.344,.037,0x865c40,WOOD)
        m.box(x,y+.224,.021,.178,.299,.013,0xc5b087,STEEL)
        m.box(x,y+.271,.033,.08,.083,.014,0xe1ca90,STEEL)
      }
    }
  })
  for(const s of [-1,1]){
    r.glass.face(x+s*.346,1.109,z,w,1.156,0x9aa9ad,0,s*half)
    r.glass.face(x,1.109,z+s*w/2,.726,1.156,0x9aa9ad,0,s<0?pi:0)
  }
  r.glass.horizontal(x,1.079,z,.716,w,0x94a7aa)
}

function screens(r:Room,z:number,x0:number,x1:number,l:number,u:number){
  const {m,h}=r
  m.box((x0+x1)/2,h/2+1.358,z,x1-x0,h-2.711,.134,plaster,PLASTER)
  for(const y of [2.191,2.708])m.box((x0+x1)/2,y,z,x1-x0,.069,.111,metal,STEEL)
  r.glass.face((x0+x1)/2,2.442,z,x1-x0,.456,0x9aabac)
  for(const [a,b] of [[x0,l],[u,x1]]){
    const w=b-a,x=(a+b)/2,n=Math.max(1,Math.round(w/.859))
    r.wall([a,z],[b,z],.051)
    r.glass.face(x,1.149,z,w,2.099,0x9aa5aa)
    for(let j=0;j<=n;j++)m.box(a+w*j/n,1.36,z,.063,2.712,.127,silver,STEEL)
    m.box(x,.092,z,w,.186,.146,metal,STEEL)
    m.box(x,.94,z,w,.141,.109,silver,STEEL)
    m.box(x,1.179,z,w,.035,.019,ivory,PAINT)
  }
  r.sight.box(...r.world((u+l)/2,z),u-l,.134,r.yaw,r.y+2.149,h-2.14,true,r.l)
}

function foyer(r:Room){
  const {m}=r
  r.zone('Engineering 2 foyer',70.353,228.761,9.317,7.419)
  screens(r,216.337,66.91,73.817,71.277,73.091)
  screens(r,232.481,65.83,74.884,69.011,71.699)
  for(let j=0;j<9;j++){
    const z=216.418+(j+.5)*1.78
    for(const [i,[l,u]] of [[65.839,67.917],[67.917,71.92],[71.92,74.835]].entries()){
      if(j<5&&i===0)continue
      const t=j<5?(i===1?70.127:l):l,b=j<5?Math.min(u,73.811):u
      m.horizontal((t+b)/2,.014,z,b-t,1.784,(i+j)%2?0xb8b1a2:0x736e68,STONE)
      m.horizontal((t+b)/2,.016,z,b-t,1.323,(i+j)%2?0xe3d7c5:0x8f8b84,STONE)
    }
  }
  for(const x of [66.844,73.913]){
    m.box(x,1.737,220.521,.183,3.489,7.746,0x874a3a,BRICK)
    m.box(x,.075,220.527,.233,.154,7.748,0x3b302e,STEEL)
    m.box(x,1.731,224.436,.493,3.471,.711,0x784d41,BRICK)
    r.block(x,224.436,.479,.709,0,3.381)
  }
  m.box(70.336,1.591,224.696,.296,3.239,.496,plaster,PLASTER)
  r.block(70.336,224.696,.309,.484,0,3.211)
  m.box(72.074,3.021,224.713,3.789,.985,.415,plaster,PLASTER)
  m.box(71.983,2.992,220.711,3.689,.337,8.282,plaster,PLASTER)
  for(const z of [218.551,221.769])m.box(71.982,2.792,z,1.251,.069,.592,0xfff5de,LIGHT)
  m.box(72.043,3.059,224.925,.47,.138,.022,0x424142,STEEL)
  r.label('1806',72.043,3.055,224.94,.357,.101,0,0x424142,ivory)
  for(const z of [225.342,228.817,232.371])m.box(70.343,3.384,z,9.271,.408,.243,0xe3dfd1,PLASTER)
  for(const x of [67.011,71.999]){
    m.box(x,3.351,228.722,.203,.341,7.251,ivory,PLASTER)
    for(const z of [226.869,230.586])m.box(x,3.171,z,1.116,.039,.281,0xfff7e8,LIGHT)
  }
  notice(r,73.783,220.384,-half,4.781)
  m.box(73.674,2.327,222.916,.143,.873,1.529,ink,STEEL)
  r.label('Waterloo Engineering',73.594,2.433,222.916,1.362,.213,-half,ink,ivory)
  r.label('Student events',73.595,2.147,222.916,.915,.112,-half,ink,0xffc860)
  casework(r)
}

function hall(r:Room,x:number,z:number,a:number,width:number,length:number,n:number,h:number){
  const {m}=r,span=length/n
  m.frame(x,0,z,a,()=>{
    m.box(0,h+.072,0,width,.144,length,0xe6e4dc,PLASTER)
    for(const s of [-1,1])m.box(s*width*.249,h-.008,0,.017,.019,length,0xb8b4ab,STEEL)
    for(let i=0;i<n;i++){
      const v=(i+.5-n*.5)*span
      for(let j=-2;j<2;j++)m.box(0,h-.009,v+j*span/4,width,.019,.017,0xc7c3b8,STEEL)
      m.box(0,h-.013,v,1.364,.039,.588,0x8a8981,STEEL)
      m.box(0,h-.035,v,1.29,.026,.514,0xfff7e6,LIGHT)
    }
  })
  r.sight.box(...r.world(x,z),width,length,a+r.yaw,r.y+h,.154,true,r.l)
}

function timepiece(r:Room,x:number,z:number,a:number,h:number){
  const {m}=r
  m.box(x,h-.032,z,.124,.071,.179,ink,STEEL,a)
  m.box(x,h-.094,z,.035,.112,.044,ink,STEEL,a)
  clock(r,x,h-.292,z,a)
  clock(r,x,h-.292,z,a+pi)
}

export function twoFoyers(r:Room){
  const {level:n}=r,ceiling=2.858
  hall(r,62.919,214.843,half,2.795,117.143,32,ceiling)
  timepiece(r,58.971,213.996,half,ceiling)
  timepiece(r,94.953,215.656,half,ceiling)
  notice(r,53.833,213.669,0,2.965)
  notice(r,17.067,216.019,pi,2.983)
  notice(r,57.458,216.019,pi,2.733)
  if(n<=2){
    hall(r,64.938,195.428,0,2.311,36.021,10,ceiling)
    notice(r,35.496,213.663,0,2.871)
    notice(r,112.581,213.663,0,2.868)
  }
  if(n===1){
    undergraduate(r)
    foyer(r)
    payphone(r,59.867,213.451,0)
    hall(r,73.887,264.994,0,2.043,55.272,15,ceiling)
    for(const z of [245.414,270.878,286.574])notice(r,72.871,z,half,2.944)
  }else{
    hall(r,71.414,241.521,0,1.865,49.806,14,ceiling)
    hall(r,69.279,278.211,0,1.973,22.726,6,ceiling)
    timepiece(r,70.926,245.887,0,ceiling)
    if(n===2){
      notice(r,72.309,228.629,-half,2.313)
      notice(r,72.309,258.346,-half,2.533)
      notice(r,68.399,277.124,half,2.387)
    }
  }
}
