import {machine as bindMachine} from './things/reach-and-press/surfaces.ts'
import {label as words} from './things/localized-text-system/city.ts'
import type {Room} from './room.ts'
import {half,pi,ink,oak,red,ivory,silver,cup} from './furniture.ts'
import {local} from './geo.ts'
import {BRICK,WOOD,STEEL,STONE,PAINT,PLASTER,LIGHT,UPHOLSTERY} from './mesh.ts'
import {desks} from './health-furniture.ts'
import {stripLight} from './measured.ts'
import {board} from './classroom.ts'
import {receiver} from './eng-bell.ts'

const brown=0x6e452a,bark=0x644637,white=0xe2ddd1,frame=0x9e9d96
const grey=0x808080,dark=0x424549
export function clock(r:Room,x:number,y:number,z:number,a:number){
  const {m}=r
  m.frame(x,y,z,a,()=>{
    m.tube([0,0,0],[0,0,.048],.179,.179,ink,22,STEEL)
    m.tube([0,0,.046],[0,0,.055],.162,.161,ivory,22,PAINT)
    for(let j=0;j<12;j++){
      const a=j*pi/6
      m.tube([Math.sin(a)*.135,Math.cos(a)*.135,.061],[Math.sin(a)*.152,Math.cos(a)*.152,.061],.004,.004,ink,4)
    }
    m.tube([0,0,.063],[-.073,.054,.063],.008,.01,ink,5)
    m.tube([0,0,.065],[.106,.048,.065],.005,.006,ink,5)
  })
}
function terrazzo(r:Room,x0:number,x1:number,z0:number,z1:number){
  const {m}=r
  const pitch=.603
  for(let i=Math.floor((x0+60)/pitch);;i++){
    const left=-60+i*pitch,l=Math.max(x0,left),u=Math.min(x1,left+pitch)
    if(u<=l)break
    m.horizontal((l+u)/2,.014,(z0+z1)/2,u-l+.002,z1-z0,i%2?0xa09b90:0xdfd8c7,STONE)
  }
}
function outlet(r:Room,x:number,z:number,a:number){
  const {m}=r
  m.frame(x,.584,z,a,()=>{
    m.box(0,0,0,.154,.099,.023,0xe2dfd9,PAINT)
    for(const s of [-1,1])for(const i of [-1,1])m.box(.036*s+.009*i,.012,.016,.006,.016,.011,ink,STEEL)
  })
}

// The department's before-and-after photos show the maple tables and
// open ceiling of 153, followed by the adjoining former seminar room.
function study(r:Room){
  const {m}=r,{table,chair}=desks(r,0)
  r.zone('PHY 153',-56.87,200.305,10.882,5.679)
  r.zone('PHY 151',-65.892,200.305,7.071,5.679)
  r.label('PHY 153',-51.23,2.472,198.276,.85,.241,half,dark,ivory)
  r.label('PHY 151',-67.703,2.47,197.32,.85,.241,pi,dark,ivory)
  m.horizontal(-60.645,.011,200.261,18.026,5.501,0x97785d,STONE)
  m.box(-51.651,1.735,200.775,.178,3.495,3.285,bark,BRICK)
  m.box(-62.077,1.736,200.314,.152,3.482,5.688,0xe6e5df,PLASTER)
  r.wall([-62.076,197.507],[-62.076,203.017],.088)
  m.box(-51.902,1.169,200.364,.397,2.34,1.597,brown,WOOD)
  r.block(-51.865,200.367,.491,1.625,0,2.377)
  for(const z of [199.818,200.352,200.896]){
    for(const y of [.513,1.138,1.832]){
      m.box(-52.121,y,z,.102,.571,.503,0x30201c)
      if(r.rnd()<.44)m.box(-52.166,y-.207,z,.133,.067,.295,0xdbd7be)
    }
  }
  m.box(-51.809,1.614,201.824,.094,1.476,1.174,ivory,PAINT)
  m.box(-51.866,1.717,201.824,.054,.052,.783,0x627eab)
  m.box(-51.716,2.608,200.37,.132,.81,1.762,0x26373a,PAINT)
  clock(r,-51.793,2.722,200.417,-half)
  board(r,-65.026,197.692,0,3.932,true,1.604)
  clock(r,-69.507,2.715,200.57,half)
  // Eight large tables, with the window-side bank straddling the piers.
  for(let i=0;i<4;i++){
    const x=-60.606+i*2.327
    for(const [j,z] of [199.226,201.859].entries()){
      table(x,z,1.526,.864,0,oak)
      for(const sign of [-1,1])for(const side of [-1,1]){
        const u=x+.39*sign,v=z+side*.659
        chair(u,v,(side<0?0:pi)+r.rnd()*.052-.026,'wood')
      }
      if((i+j)%3===0)r.prop('laptop',x-.378,z,pi,.765,.891)
      if((i+j)%3===1)cup(m,x+.451,.76,z+.124,ivory)
      outlet(r,x,j?202.998:197.599,j?pi:0)
    }
    m.box(x,3.411,200.301,.139,.441,5.423,0xe3e0da,PLASTER)
  }
  for(const [x,z] of [[-68.165,200.57],[-66.248,199.174],[-64.13,198.936],[-65.733,201.54],[-63.852,201.892]]){
    table(x,z,1.546,.782,0,x< -67?oak:0xe5e7e0)
    for(const s of [-1,1]){
      chair(x+s*.359,z-.624,.016*s,'red')
      chair(x+s*.359,z+.624,pi+.065*s,'red')
    }
  }
  for(const z of [198.748,200.482,202.116]){
    m.box(-60.691,3.142,z,17.486,.168,.239,0xf1eee6,PLASTER)
    for(let i=0;i<6;i++)stripLight(r,-68.141+2.954*i,z,2.76,0,3.017)
  }
  for(const x of [-67.08,-62.561,-58.393,-54.445]){
    m.box(x,3.44,200.364,.566,.26,5.514,white,STEEL)
    for(const z of [199.388,201.598]){
      m.post(x,3.075,z,.241,.159,white,12,.162,STEEL)
      m.post(x,3.032,z,.068,.263,0xaaa9a3,12,.25,STEEL)
      m.post(x,3.01,z,.039,.204,white,11,.212,STEEL)
    }
  }
}

function booth(r:Room,x:number,z:number,a:number,w:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,1.41,-.582,w,2.822,.104,brown,WOOD)
    m.box(0,2.815,-.096,w,.171,1.151,brown,WOOD)
    m.box(0,.273,-.191,w-.083,.543,.634,0x493932,WOOD)
    m.box(0,.509,-.114,w-.098,.169,.597,0x746459,UPHOLSTERY)
    m.box(0,.807,-.429,w-.098,.571,.141,0x594d47,UPHOLSTERY)
    m.box(0,2.727,-.143,w*.788,.031,.094,0xffd18d,LIGHT)
    for(const s of [-1,1])m.box(s*(w-.081)/2,1.402,-.106,.093,2.809,1.043,brown,WOOD)
    for(let k=1;k<w/.281;k++)m.box(k*.281-w/2,1.893,-.526,.009,1.674,.018,0x573721,WOOD)
  })
  r.block(...local(x,z,a,0,-.19),w,.778,a,1.16)
  r.wall(local(x,z,a,-w*.5,-.581),local(x,z,a,w*.5,-.581),.072,2.884)
  for(const s of [-1,1])r.block(...local(x,z,a,s*(w-.081)/2,-.121),.104,1.11,a,2.872)
  const n=Math.max(1,Math.floor(w/1.58))
  for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5)
    const [U,V]=local(x,z,a,u,.547)
    const {m}=r
    m.frame(U,0,V,a,()=>{
      m.post(0,0,0,.068,.254,ink,13,.254,STEEL)
      m.post(0,.068,0,.619,.063,ink,8,.064,STEEL)
      m.box(0,.718,0,w/n-.152,.059,.622,0x73533d,WOOD)
      m.box(0,.749,0,w/n-.157,.013,.616,0x927259,WOOD)
    })
    r.block(U,V,w/n-.16,.651,a,.777)
    for(const s of [-1,1]){
      const dx=u+s*.371
      r.seat(...local(x,z,a,dx,-.007),a)
      const [px,pz]=local(x,z,a,dx,1.053)
      r.prop('chair-wood',px,pz,a+pi)
      r.block(px,pz,.419,.479,a,.921)
    }
  }
}

function gallery(r:Room){
  const {m}=r
  r.zone('Physics Study Lounge',-58.798,193.49,12.352,7.585)
  terrazzo(r,-69.647,-52.526,194.122,197.414)
  terrazzo(r,-65.01,-52.608,186.914,194.127)
  m.box(-58.802,3.29,193.982,12.449,.583,.381,0x716a61,PLASTER)
  for(const x of [-62.467,-58.806,-55.142]){
    m.box(x,1.494,193.967,.418,3.006,.614,white,PLASTER)
    r.block(x,193.967,.431,.62,0,3.071)
  }
  for(const x of [-63.126,-60.296,-57.468,-54.639])for(const z of [191.84,195.977]){
    const y=z<193?2.72:3.184
    m.box(x,y,z,1.241,.042,.586,ivory,STEEL)
    m.box(x,y-.026,z,1.172,.022,.547,0xfff9e1,LIGHT)
  }
  m.box(-58.827,2.827,190.399,12.563,.147,7.012,white,PLASTER)
  m.box(-58.82,3.237,195.763,12.567,.079,3.446,white,PLASTER)
  for(let j=0;j<8;j++){
    const z=188.122+j*.609
    m.box(-58.813,2.739,z,12.418,.019,.015,frame,STEEL)
  }
  for(let i=-4;i<=4;i++)m.box(-58.817+i*1.216,2.739,190.421,.018,.019,6.963,frame,STEEL)
  booth(r,-63.994,190.735,half,4.066)
  booth(r,-53.656,190.755,-half,4.066)
  const {fountain}=desks(r,0)
  // On the long wall beside the open service chase.
  fountain(-57.773,189.8925,0)
  for(const x of [-62.41,-58.837,-55.256]){
    const z=196.153
    m.post(x,.034,z,.044,.224,ink,9,.224,STEEL)
    m.post(x,.068,z,.658,.061,ink,7,.062,STEEL)
    m.box(x,.746,z,1.424,.051,.685,0x856145,WOOD)
    r.block(x,z,1.407,.69,0,.811)
    for(const s of [-1,1]){
      r.prop('chair-wood',x+s*.337,z+.582,pi)
      r.block(x+s*.337,z+.582,.434,.413,pi,.896)
    }
  }
}

function bench(r:Room,x:number,z:number,count:number){
  const {m}=r
  for(let i=0;i<count;i++){
    const u=x+(i-(count-1)/2)*.609
    m.box(u,.345,z,.604,.083,.478,ink,STEEL)
    m.box(u,.435,z,.593,.117,.485,0x303c38,UPHOLSTERY)
    m.box(u,.718,z+.21,.59,.51,.119,0x3b4240,UPHOLSTERY)
    if(i===0||i===count-1)m.box(u,.161,z,.05,.322,.419,silver,STEEL)
    r.seat(u,z-.017,pi)
  }
  r.block(x,z,count*.609,.523,0,1.014)
}
export function payphone(r:Room,x:number,z:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,1.431,0,.581,1.217,.217,0x1d4466,STEEL)
    m.box(0,1.312,.124,.454,.92,.127,silver,STEEL)
    m.box(.072,1.51,.193,.211,.088,.023,ink,PAINT)
    m.box(.062,1.115,.214,.173,.087,.087,ink,STEEL)
    receiver(r,x,z,a)
    for(let j=0;j<4;j++)for(let k=0;k<3;k++)m.box(.028+k*.034,1.416-j*.038,.022+.183,.027,.029,.018,ink,STEEL)
    m.box(0,1.898,.113,.429,.092,.023,ivory)
    r.label('Bell',0,1.883,.133,.241,.102,0,0x1d4466,ivory)
  })
  r.block(x,z,.589,.482,a,2.062)
}

function cafeChair(r:Room,x:number,z:number,a:number,color:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    for(const i of [-1,1])for(const j of [-1,1]){
      m.tube([i*.209,.018,j*.207],[i*.162,.451,j*.159],.017,.023,color,7,STEEL)
    }
    m.box(0,.444,0,.434,.051,.432,color,PAINT)
    for(let k=0;k<=4;k++){
      const t=k/4
      m.box(0,.467+.394*t,-.186-.063*t,.418+.055*t,k%4===0?.037:.025,.029,color,PAINT)
    }
    for(let j=0;j<4;j++){
      for(let i=-2;i<=2;i++){
        const p=(t:number):[number,number,number]=>[
          i*(.101+.011*t)+(Math.abs(i)<2?.012*((j+t*4)%2===0?1:-1):0),.467+.394*t,-.186-.063*t]
        m.tube(p(j/4),p((j+1)/4),.016,.016,color,6,PAINT)
      }
    }
  })
  r.seat(x,z,a)
  r.block(x,z,.427,.437,a,.881)
}

function vending(r:Room,z:number,drinks:boolean){
  const {m}=r
  const red=0xbb201f,black=0x232326
  m.frame(-40.921,0,z,-half,()=>{
    for(const u of [-.456,.456])m.box(u,.069,0,.079,.151,.693,black,STEEL)
    m.box(0,1.019,0,1.106,1.831,.818,black,STEEL)
    m.box(.434,1.024,.426,.212,1.759,.066,0x3a3433,STEEL)
    m.box(.423,1.572,.473,.162,.181,.035,ink,STEEL)
    m.box(.413,1.628,.495,.117,.03,.011,0x95cc94,LIGHT)
    for(let i=0;i<3;i++)for(let j=0;j<4;j++)m.box(.383+i*.041,1.425-j*.043,.464,.031,.031,.044,silver,STEEL)
    m.box(.413,.992,.479,.14,.083,.047,silver,STEEL)
    m.box(.419,.993,.509,.113,.019,.019,ink,STEEL)
    const colors=[0xe4a028,0xbd211a,0xc4822b,0x297993,0xe97922,0x36845b]
    if(drinks){
      m.box(-.119,1.023,.431,.838,1.754,.071,red,PAINT)
      // A pair of curved white stripes behind the two rows of selectors.
      for(let j=0;j<2;j++)for(let k=0;k<16;k++){
        const p=(q:number):[number,number,number]=>[q*.812-.523,1.857-j*.811-.292*q-.063*Math.sin(q*2*pi),.468]
        m.tube(p(k/16),p((k+1)/16),.021,.023,ivory,6,PAINT)
      }
      for(let j=0;j<2;j++)for(let i=0;i<4;i++){
        const x=-.407+i*.188,y=1.431-.382*j
        m.box(x,y,.485,.136,.318,.044,ink,STEEL)
        m.box(x,y,.512,.113,.286,.019,ivory,LIGHT)
        m.box(x,y,.526,.056,.201,.016,colors[(i+j*3+1)%6],PAINT)
        m.box(x,y,.536,.046,.043,.009,white)
      }
      m.box(-.126,.778,.481,.51,.187,.031,ivory,STEEL)
      r.label('Coca-Cola',-.126,.774,.501,.476,.114,0,ivory,red)
    }else{
      for(let j=0;j<5;j++){
        const y=.633+j*.244
        m.box(-.113,y-.011,.435,.803,.027,.069,silver,STEEL)
        for(let k=0;k<7;k++){
          const x=-.449+.113*k
          if(k===3&&j%2)continue
          const c=colors[(j*3+Math.floor(k*.77))%6]
          m.box(x,y+.102,.432,.106,.176,.052,c,PAINT,.11*(j%3-1))
          m.box(x,y+.119,.463,.083,.042,.012,ivory)
          m.box(x,y+.044,.461,.094,.011,.013,0x827964)
        }
      }
    }
    m.box(-.113,.406,.45,.733,.283,.046,0x4e4944,STEEL)
    m.box(-.113,.409,.483,.607,.152,.032,ink,STEEL)
  })
  for(const side of r.block(-40.921,z,1.129,.924,-half,1.967))side.casing=true
  const purchase=r.counter(drinks?words('eng-physics-study.counter.get-a-drink'):words('eng-physics-study.counter.get-a-snack'),-41.589,z,drinks?'drink':'snack')
  bindMachine(r,purchase,-40.921,z,-half,.424,1.382,.486,.031,.031)
}

function lobby(r:Room){
  const {m}=r
  terrazzo(r,-52.525,-44.042,194.047,197.426)
  terrazzo(r,-51.278,-44.042,197.425,203.155)
  m.horizontal(-41.357,.014,198.621,5.382,9.091,0xd6cec2,STONE)
  r.zone('Physics Lobby',-45.124,198.62,13.384,8.971)
  for(let i=0;i<6;i++){
    const x=-50.335+i*1.986
    m.box(x,3.249,200.884,.224,.638,4.288,white,PLASTER)
    stripLight(r,x,200.847,3.822,half,2.885)
  }
  m.box(-38.705,2.988,200.931,.174,1.21,4.111,0xcb6038,PAINT)
  m.box(-38.619,1.19,202.362,.231,2.382,1.115,bark,BRICK)
  for(const z of [200.016,201.864]){
    m.box(-38.493,1.196,z,.217,2.392,.103,ivory,STEEL)
  }
  m.box(-38.494,2.333,200.936,.203,.087,1.844,ivory,STEEL)
  m.box(-40.335,1.51,197.495,.201,3.03,2.953,bark,BRICK)
  m.box(-40.666,2.262,197.384,.113,.713,1.262,ink,STEEL)
  m.box(-40.73,2.262,197.384,.057,.641,1.18,0x24335b,PAINT)
  r.label('Physics & Astronomy',-40.769,2.326,197.386,1.026,.172,-half,0x24335b,ivory)
  vending(r,196.661,false)
  vending(r,197.843,true)
  m.box(-40.442,.386,198.943,.552,.784,.522,grey,STEEL)
  m.box(-40.442,.809,198.943,.569,.143,.539,ink,STEEL)
  r.block(-40.442,198.943,.561,.531,0,.917)
  for(const [x,z] of [[-43.309,197.534],[-42.789,199.067]]){
    m.post(x,.018,z,.049,.238,dark,9,.239,STEEL)
    m.post(x,.066,z,.649,.063,dark,9,.063,STEEL)
    m.post(x,.711,z,.044,.437,dark,19,.439,STEEL)
    m.post(x,.752,z,.014,.434,0xc6b7a5,19,.435,WOOD)
    r.block(x,z,.751,.751,0,.798)
    for(const a of x< -43?[0,half*1.3,pi*1.319]:[.294,pi*.736,pi*1.367]){
      const [u,v]=local(x,z,a,0,.65)
      cafeChair(r,u,v,a+pi,a>3?0xcd571b:0xc03650)
    }
    cup(m,x-.154,.771,z+.106,red)
  }
  bench(r,-44.064,202.557,5)
  bench(r,-40.963,202.557,3)
  payphone(r,-51.043,200.655,half)
  // Back the west jamb with the south pier at -51.465 (eng-physics-plan).
  // Its old return stood inside the clear opening and deflected the walker.
  for(const x of [-51.465,-47.421,-43.714,-39.998]){
    m.box(x,1.593,202.945,.161,3.168,.351,ivory,PLASTER)
    r.block(x,202.945,.151,.359,0,3.171)
  }
}

// Fluorescent strips follow the three spines between the stair towers.
// The zone limits exclude the glazed return and the roof staircase.
function circulation(r:Room){
  const {m,h,level:n}=r
  const hall=(x:number,z:number,a:number,d:number,w:number)=>{
    const qty=Math.round(d/3.623)
    m.box(x,h-.253,z,w,.139,d,0xe9e6dc,PLASTER,a)
    for(let i=0;i<qty;i++){
      const [u,v]=local(x,z,a,0,((i+.5)/qty-.5)*d)
      stripLight(r,u,v,1.819,a+half,h-.401)
      m.box(u,h-.337,v,w,.03,.021,0x9f9f9d,STEEL,a)
    }
  }
  hall(-28.597,172.515,0,109.014,2.676)
  hall(-7.532,202.072,0,19.785,2.126)
  if(n>1)hall(-61.659,199.861,half,38.204,1.972)
  if(n===2){
    m.box(-27.466,1.75,166.733,.082,.813,1.871,0x484263,STEEL)
    r.label('Waterloo Centre for Astrophysics',-27.517,1.875,166.717,1.711,.255,-half,0x484263,ivory)
    r.label('PHY 216',-27.517,1.588,166.717,.732,.161,-half,0x484263,ivory)
  }
  for(const z of [128.681,167.812,193.433,222.334]){
    m.box(-28.586,h-.668,z,1.419,.319,.073,0x5b4537,PAINT)
    const label=['Physics','1  •  Lecture Rooms','2  •  Physics','3  •  Physics'][n]
    for(const s of [-1,1])r.label(label,-28.586,h-.668,z+.042*s,1.309,.247,s<0?pi:0,0x5b4537,ivory)
  }
}
export function physicsFoyers(r:Room){
  if(r.level>3)return
  if(r.level===1){
    study(r)
    gallery(r)
    lobby(r)
  }
  circulation(r)
}
