import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {local,random,type Pt} from './geo.ts'
import {down,illustration,pans,vent,GRANITE,LINO,beverage,clamshells} from './takeout.ts'
import {service,dining,banquette,pastryCase} from './foodrow.ts'
import {shopShell,black,white,grey,graphite,brown,gridLights,pipe,upright,tapware,board} from './shoproom.ts'
import {dark,blond,pebble,walnut,terracotta,cream,denim,sideChair,dinerTable,ledge,serving,type Style} from './dining.ts'
import type {Room} from './room.ts'

export function izna(r:Room){
  const {m}=r,h=3.194,back=-1.46
  const {left,right,w}=shopShell(r,h,back,0x4e4847,BOARD,0x3c3a38,0x252525,PLASTER)
  // Chalk lettering, vertical ribbons of plants, and four steel stools along the long wall.
  illustration(r,'Izna chalk',left+.099,2.067,5.619,4.716,1.847,half)
  ledge(r,left+.394,5.32,half,3.819,4,{top:0xc7b190,legs:grey,seat:0xafb4b1,back:'none',dish:'takeout'},2)
  for(let j=0;j<2;j++){
    const v=4.518+j*2.342
    m.box(left+.393,1.229,v,.056,.339,.278,black)
    m.face(left+.431,1.242,v,.226,.274,0x39332c,0,half)
    r.label('POKÉ',left+.439,1.243,v,.192,.144,half,0x242121,ivory)
    r.prop('pot',left+.303,v-.379,0,1.054,.325)
  }
  for(let j=0;j<41;j++)m.post(left+.237,1.052,3.501+j*.084,.046,.017,0xffd178,5,.014,LIGHT)
  r.plant(left+.499,7.718,false,.97)
  m.box(left+.466,.708,2.33,.724,1.412,1.792,0x383533,STEEL)
  const palette=[0x3c473a,0xae292c,0x38467b,0x96ae34,0xede1a1,0xdf9934,0x25262a]
  for(let j=0;j<4;j++)for(let k=0;k<16;k++){
    const z=1.571+k*.098,y=.234+j*.283,u=left+.866
    const c=palette[(j*4+Math.floor(k/2))%palette.length]
    m.post(u,y,z,.159,.041,c,9,.043,PAINT)
    m.post(u,y+.159,z,.015,.044,silver,9,.037,STEEL)
    m.face(u+.045,y+.096,z,.052,.051,white,0,half)
    if(!k)m.box(u-.036,y-.022,2.329,.284,.04,1.754,black)
  }
  r.block(left+.545,2.328,.835,1.764,0,1.419)
  serving(r,.384,1.136,0,w-.985,['Poké menu'],0xddcbbb,0xe7e1d6,true)
  m.box(left+.439,1.624,.448,.669,h,.662,graphite)
  m.box(.091,1.551,-1.377,w-.47,3.066,.036,0xefe5d4,33)
  gridLights(r,0,3.256,2.644,9.067,2,5,0xffebca)
  gridLights(r,-.246,.861,2.256,.141,2,1,0xffd493,2)
  m.box(right-.291,.728,7.769,.329,1.462,.789,0xddd0b6,BOARD)
  m.box(right-.364,.744,7.776,.419,.056,.91,ivory,BOARD)
  r.block(right-.34,7.667,.427,.841)
  r.patron('browse',.969,2.089,pi-.077)
}
export function zhang(r:Room){
  const {m}=r,h=3.064
  const {left,right,w,front,span,z}=shopShell(r,h,-3.779,0x777773,TILE,0xeeeae2,white)
  m.face(0,1.546,-3.692,w-.117,3.03,0xa34e33,33)
  serving(r,0,-1.414,0,w-.312,['Zhangliang menu'],0xd7b58a,0xf0e2d4,true)
  for(const s of [-1,1]){
    const a=s>0?-half:half,u=(w/2-.17)*s
    m.box(u,.545,3.832,.162,1.069,8.722,0xbc9674,BOARD)
    m.box(u,1.082,3.817,.219,.042,8.78,0x9b744e,WOOD)
    for(let j=0;j<(s>0?3:2);j++){
      const x=s*(w/2-1.204)
      const v=1.612+j*2.514
      dinerTable(r,x,v,0,blond,1.337,.872,2,(s===1?[3,0,5]:[0,11])[j])
      board(r,'Zhangliang '+(j%2+1),u,1.937,v,.786,1.161,a,white)
    }
  }
  gridLights(r,0,z,w,span,3,5,0xffedd7)
  for(const u of [-1.753,1.764])vent(m,u,5.65,h)
  r.plant(left+.412,7.648)
}

function cage(m:Batch,x:number,z:number,h:number,diam:number){
  m.post(x,h-.046,z,.047,.085,black,8)
  m.post(x,h-.694,z,.695,.009,black,6)
  m.post(x,h-.751,z,.142,.039,0x916f36,8,.045,STEEL)
  m.post(x,h-.831,z,.121,.05,0xffcf87,9,.041,LIGHT)
  m.post(x,h-.872,z,.048,.02,0xffdfa5,9,.053,LIGHT)
  for(let j=0;j<16;j++){
    const t=j*pi/8
    const pt=(k:number,v:number):V=>{
      const d=diam*(.126+Math.sin(k*.3927)*.362)
      const a=t+k*.009+v
      return [x+d*Math.sin(a),h-.792+diam*.302*Math.cos(k*.3927),z+d*Math.cos(a)]
    }
    for(let k=0;k<8;k++){
      const d=[pt(k,-.069),pt(k,.069),pt(k+1,.069),pt(k+1,-.069)] as const
      m.quad(...d,black);m.quad(d[3],d[2],d[1],d[0],black)
    }
  }
}
export function kabob(r:Room){
  const {m}=r,h=3.033,back=-4.302
  const {left,right,w,z,span}=shopShell(r,h,back,0xd6c1a2,TILE,0xd0b78e,0xded6c9)
  // The TV is set into a changing collection of gold and dark framed prints by the door.
  const style:Style={top:0xc59666,seat:0x30251e,back:'ladder',legs:brown,detail:'sauce',dish:'grill'}
  ledge(r,right-.366,4.681,-half,1.796,3,{...style,top:walnut,seat:0x322b25},1)
  const ux=right-.139
  board(r,'Forecast',ux-.028,2.179,4.87,1.248,.821,-half)
  for(const [j,[v,y,a,b]] of [[6.124,2.31,.913,.647],[7.09,2.398,.502,.571],[7.606,2.469,.345,.385],[5.987,1.55,.472,.617],[5.446,1.463,.317,.441],[4.881,1.482,.459,.366],[6.552,1.53,.298,.391],[7.362,1.899,.765,.801],[6.714,2.408,.22,.37],[7.286,1.299,.309,.239],[7.691,1.291,.287,.263]].entries()){
    const c=[0xc18b47,0x342d29,0x936644][j%3]
    board(r,'Persia '+(j%4),ux,y,v,a,b,-half,c)
  }
  m.box(left+.247,.647,2.992,.26,1.282,9.903,0x202537)
  banquette(r,left+.521,2.993,9.884,half,denim,0x132849,0x222025)
  for(let j=0;j<32;j++)for(let k=0;k<3;k++)m.box(left+.422,.631+.246*k,-1.755+.307*j,.089,.237,.297,tint(denim,.942+r.rnd()*.182),UPHOLSTERY)
  for(let i=0;i<6;i++){
    const z=-1.056+i*1.636
    dinerTable(r,left+1.214,z,half,style,1.327,.887,2,[0,6,3,0,1,9][i],-1)
    if(i%2===1){
      cage(m,left+1.26,z,h,.537)
      board(r,'Persia '+(i%4),left+.161,2.119,z,1.23,1.089,half)
    }
  }
  // The counter is a high, open-legged wood table facing the entrance.
  m.box(1.284,.994,.039,2.73,.114,.831,0x915032,WOOD)
  for(let x of [.049,1.214,2.442]){
    for(let z of [-.207,.298])m.box(x,.47,z,.115,.951,.108,0x272635)
    m.box(x,.082,.048,.125,.147,.613,0x302e38)
  }
  r.block(1.274,.023,2.768,.868)
  r.prop('register',1.738,.143,0,1.052)
  r.patron('counter',1.204,-.815,-.063)
  for(let i=0;i<5;i++)cup(m,.048+i*.118,1.052,-.038)
  m.box(2.299,1.075,-.008,.41,.057,.174,ink)
  m.box(2.318,1.156,-.008,.341,.144,.077,ivory)
  m.box(.603,1.208,.23,.41,.318,.045,0xebe6dc)
  illustration(r,'Kabob grill',.602,1.218,.263,.383,.283)
  for(const [x,w] of [[-2.204,1.984],[.985,1.724],[3.042,.246]])m.box(x,1.494,-2.404,w,h,.162,0x2c2024,BOARD)
  m.box(-.124,2.522,-2.394,6.129,1.01,.165,0x282225,BOARD)
  for(let j=0;j<3;j++)board(r,j===2?'Kabob sides':'Kabob grill',-.477+1.382*j,2.469,-2.214,1.314,.671)
  r.wall([left,-2.375],[right,-2.375])
  beverage(r,1.141,-1.852,0,1)
  board(r,'Persia 3',-2.13,2.116,-2.217,1.482,1.079)
  dinerTable(r,2.077,2.451,0,style,1.579,.842,2,0)
  r.wall([-.06,.11],[right,.11],.089,1.11,false)
  cage(m,2.301,3.412,h,.681);cage(m,1.775,6.212,h,.468)
  gridLights(r,0,z,w,span,4,6,0xffdfaa)
  for(let j=0;j<3;j++)vent(m,.139,.058+j*3.198,h)
}
export function harveys(r:Room){
  const {m}=r,h=3.072,back=-5.369
  const {left,right,w,z,span,front}=shopShell(r,h,back,0x989086,TILE,0xa07545,0xe8e6e1)
  const style:Style={top:0xd3b083,seat:0xba7f48,legs:0x202024,back:'ladder',dish:'burger',edge:0x37241c,detail:'none'}
  // Glazed lobby and the long wall bar, viewed from the garnish station.
  m.face(left+.107,1.596,3.31,9.752,2.923,0xac7258,BRICK,half)
  m.face(right-.11,1.562,4.256,7.632,2.991,0x646660,PLASTER,-half)

  r.glass.face(-.943,1.547,7.244,1.836,2.374,0x818d87,0,half)
  m.box(-.941,.207,7.231,.103,.414,1.814,0x2c2726)
  m.box(-.942,2.52,7.227,.093,.09,1.853,black)
  for(let v of [6.312,8.141])m.box(-.942,1.364,v,.089,2.663,.095,black)
  r.wall([-.942,6.311],[-.942,8.2])
  ledge(r,left+.383,2.251,half,6.514,8,{...style,top:0xb57a43},5)
  for(let j=0;j<3;j++){
    const v=.134+2.392*j
    const u=left+.129
    m.tube([u,2.042,v],[u+.066,2.042,v],.442,.448,j===1?0xe1ae7b:0xc7844e,27)
    illustration(r,'Harveys badge '+j,u+.069,2.049,v,.729,.712,half)
  }
  const table={...style,height:1.024,top:0xd3b99a}
  dinerTable(r,-.697,4.281,0,table,2.615,.855,4,4)
  for(let i=0;i<2;i++){
    const v=6.939-i*2.394
    const x=right-1.014
    banquette(r,x,v-.658,1.751,0,0x47332d,0x584039,0x593722)
    banquette(r,x,v+.665,1.751,pi,0x47332d,0x584039,0x593722)
    dinerTable(r,x,v,0,style,1.443,.752,2,i?9:0,2)
    illustration(r,'Harvey print '+i,right-.132,2.106,v,.841,1.064,-half)
  }
  // Short return at the window. A full divider here sealed both booths.
  m.box(1.498,.599,7.815,.108,1.196,.655,0x6c4230,BOARD)
  r.wall([1.51,7.486],[1.51,8.169],.07,1.235,false)
  banquette(r,right-.518,.587,5.442,-half,0x4e4135,0x322d27,0x402f27)
  for(let i=0;i<3;i++){
    // Leave room to stand between the last table and the till.
    const v=2.753-i*1.832,x=right-1.168
    dinerTable(r,x,v,-half,{...style,top:i===1?0xdb6936:0xd8b783},1.452,.742,2,i===0?0:1,-1)
    if(i!==1)board(r,'Harvey print '+(i?1:0),right-.17,2.135,v,.965,1.164,-half)
  }
  // Stainless topping well and illuminated menu screens turn back toward the grill.
  serving(r,.917,-2.913,0,5.162,['Harveys menu 1','Harveys menu 2','Harveys menu 3'],0x8b5938,0xbfb4a2,true)
  m.box(-2.648,1.57,-2.935,1.806,h,.241,0x624834,BOARD)
  r.wall([left,-2.871],[-1.609,-2.871])
  m.box(-2.693,.511,-2.481,1.7,1.013,.739,0x753d22,BOARD)
  m.box(-2.685,1.021,-2.46,1.774,.083,.84,0xc5a885,STONE)
  m.box(-2.702,1.438,-2.625,1.351,.751,.356,black)
  r.label("HARVEY'S",-2.702,1.713,-2.439,1.264,.164,0,0x172236,0xfe8330)
  for(let j=0;j<8;j++){
    const u=-3.242+j*.153
    m.box(u,1.522,-2.414,.123,.121,.152,[0x931e16,0xd89327,0x334276,0x226246,0x45302e][j%5])
    m.post(u,1.373,-2.379,.091,.023,black,7)
  }
  r.block(-2.648,-2.467,1.79,.865,0,1.854)
  board(r,'Harveys menu 2',left+.273,2.253,-1.98,1.625,.855,half)
  r.patron('browse',-.117,-1.337,pi-.084)
  r.carpet(-.242,-1.719,2.337,1.295,0x534f45)
  gridLights(r,0,z,w,span,3,5,0xfff9e6,1)
  for(const u of [-1.22,1.213])for(const v of [1.296,5.633])vent(m,u,v,h)
}
export function sowon(r:Room){
  const {m}=r,h=2.879,back=-6.941
  const {left,right,w,front,span,z}=shopShell(r,h,back,0x585852,STONE,0x556364,0xdadbd5)
  const bluegrey=0x3c474b
  const style:Style={top:0xd8b390,legs:walnut,seat:0xa65d3e,dish:'soup',back:'padded',detail:'placard'}
  const darkSeat:Style={...style,seat:0x211f21,back:'ladder',legs:black}
  r.carpet(1.262,6.969,2.073,2.376,0x292a2c)
  // River panorama above a line of mirrors, with a second night scene at the back.
  illustration(r,'Han River',right-.093,2.262,2.053,11.956,1.051,-half)
  m.face(right-.101,1.524,2.112,11.911,.425,0x525452,GLASS,-half)
  m.box(right-.126,1.768,2.183,.122,.076,11.894,brown)
  for(let k=0;k<6;k++){
    const v=-3.237+k*.975
    board(r,'Sowon plate '+k,right-.15,1.52,v,.942,.428,-half)
  }
  m.box(left+.145,1.464,-4.099,.062,2.865,5.276,0x952a26,PLASTER)
  for(let j=0;j<5;j++)board(r,'Sowon plate '+j,left+.193,1.643,-2.271-j*.968,.943,.899,half,0x671d18)
  board(r,'Han night',.761,1.975,back+.153,4.489,1.692)
  m.face(-2.097,1.107,back+.09,1.381,2.214,0x483c31,WOOD)
  for(let j=0;j<2;j++){
    const u=-1.416+j*.286
    m.box(u,1.149,-4.023,.342,2.298,.114,0xc9b08a,BOARD,.38)
  }
  for(let i=0;i<77;i++){
    const v=front-.478-i*.149
    const y=2.781-Math.sin(i*.778)*.049-r.rnd()*.038
    m.post(right-.183,y,v,.039,.027,0xffdc9e,5,.02,LIGHT)
    if(i>0)m.tube([right-.186,y+.018,v],[right-.187,2.764-.049*Math.sin((i-1)*.778),v+.149],.007,.007,0x61452e,4)
  }
  for(let j=0;j<6;j++){
    const v=6.486-j*2.276
    dinerTable(r,right-(j===0?.856:1.159),v,0,j<2?style:darkSeat,j===0?.871:1.487,.816,j===0?1:2,[0,9,0,11,0,6][j])
    if(j%2===0)r.lamp(right-1.154,v,0xffe3b4,.217,2.248)
  }
  dinerTable(r,-.459,-5.537,0,darkSeat,1.472,.739,2,0)
  // Service window and plants leading to a short divider with lanterns.
  m.box(-2.419,.533,3.382,1.302,1.059,6.881,bluegrey,PLASTER)
  m.box(-2.413,1.071,3.392,1.391,.095,6.909,0xf1e6d6,BOARD)
  m.box(-2.408,1.99,2.228,1.287,1.804,.137,0x4d4f4d)
  m.box(-3.028,1.58,4.212,.17,2.588,5.291,0x86251c,PLASTER)
  m.box(-2.902,1.748,4.006,.215,.887,3.333,0x1d2225)
  for(let j=0;j<3;j++) {
    const v=3.064+j*.819
    clamshells(m,-2.652,1.129,v,10+j*3)
    r.prop('pot',-1.956,v+.07,0,1.124,.478)
  }
  m.box(-2.423,1.267,5.733,.402,.323,.711,0xbec1b9)
  r.label('PICK UP',-2.218,1.259,5.733,.651,.217,half,0xeee3cc,black)
  r.prop('register',-2.112,2.992,half,1.121)
  r.block(-2.417,3.476,1.374,7.117,0,1.198,false)
  r.plant(-1.401,5.081,true,.771);r.plant(-1.433,4.161,false,.96)
  r.plant(-1.378,3.411,true,.754);r.plant(-1.48,1.105,false,.939)
  m.box(-2.362,.906,-.54,1.284,1.811,.116,0xe2d3ae)
  for(let k=0;k<=4;k++)m.box(-3+k*.313,.921,-.541,.043,1.836,.159,brown)
  for(let k=0;k<5;k++)m.box(-2.364,.097+k*.406,-.53,1.341,.036,.141,brown)
  r.wall([-3.13,-.54],[-1.725,-.54],.092,1.855)
  r.patron('browse',-.892,2.376,-half)
  gridLights(r,.05,z,w-.427,span,3,6,0xffecc9)
  vent(m,-.93,3.569,h);vent(m,-.929,-2.661,h)
}
export function bottleRack(m:Batch,x:number,z:number,y:number,w:number,h:number,rows:number,a=0){
  const rng=random(Math.floor(Math.abs(z*2+x*73+y*253+974)))
  m.frame(x,y,z,a,()=>{
    m.box(0,h/2,-.124,w,h,.155,0xa4753f,BOARD)
    for(let j=0;j<=rows;j++)m.box(0,j*h/rows,.06,w,.049,.307,0x674426,WOOD)
    for(let j=0;j<rows;j++){
      const y=j*h/rows+.033
      let n=Math.ceil(w/1.169)
      for(let k=0;k<=n;k++)m.box(w*(k/n-.5),y+h/rows*.48,.057,.033,h/rows,.295,0x553625,WOOD)
      for(let k=0;k<n;k++){
        const u=w*((k+.5)/n-.5),dx=w/n
        if(rng()>.65){
          for(let i=0;i<7;i++){
            const f=u+dx*((i+.5)/7-.5)
            m.post(f,y,.094,.016,.035,0xc2ab89,9,.033,STEEL)
            m.post(f,y+.011,.094,.096,.005,silver,6)
            m.post(f,y+.095,.094,.092,.024,0xa18d72,9,.047,STEEL)
          }
        }else for(let i=0;i<Math.floor(dx/.127);i++){
          if(rng()<.17)continue
          const px=u+.082-dx/2+i*.127,high=.167+rng()*.081
          const c=[0x223721,0x9b6b21,0x411e18,0x7b4d22,0xab9281,0x292424,0x694324][Math.floor(rng()*7)]
          m.post(px,y,.13,high,.037,c,7,.038,PAINT)
          m.post(px,y+high,.13,.043,.038,c,7,.014,PAINT)
          m.post(px,y+high+.043,.13,.074,.014,c,7)
          m.post(px,y+high+.115,.13,.017,.014,0xb98a41,6,.016,STEEL)
          m.face(px,y+.109,.169,.061,.078,[0xcd9a4b,ivory,0x863627,black][i%4])
        }
      }
    }
  })
}
export function hakka(r:Room){
  const {m}=r,h=3.899
  shopShell(r,h,-5.079,0x706a65,TILE,0xa65329,0x18181b,PLASTER)
  const orange=0xaf5d2d,bistro:Style={seat:0x8b8374,top:0xb49c82,detail:'placard',back:'tub',dish:'grill',wood:false}
  // Lounge follows the chamfered end of the building. The bar looks out at the orange window wall.
  const u=2.539,z=3.61,len=5.003
  m.box(4.24,1.913,-2.608,3.547,h,5.332,0x343132,BOARD)
  r.wall([2.449,.073],[2.449,-5.053])
  r.wall([2.449,.073],[6.046,.073])
  m.face(2.443,1.856,-2.396,5.031,3.663,0x3b3533,PLASTER,-half)
  m.box(4.532,1.926,7.042,2.965,h,2.2,0x2d2929,PLASTER)
  r.wall([3.024,5.846],[3.024,8.169])
  m.box(4.115,3.522,2.782,3.755,.746,7.085,0x393432,BOARD)
  bottleRack(m,5.643,z-.034,1.03,4.376,1.844,4,-half)
  m.box(5.569,.507,z,.744,1.021,len,0x523a24,BOARD)
  m.box(5.442,1.036,z,.773,.102,len,0xa58965,BOARD)
  service(r,u,z,len,-half,0x755131,0xe1dccd)
  m.box(u-.424,.477,z,.069,.713,len-.016,0xf1cb8b,LIGHT)
  for(let j=0;j<6;j++){
    const v=z+(.5+j-3)*(len/6)
    const side=j%2?1:-1
    m.box(u-.466,.484,v-len/12,.021,.808,.043,0x583228,WOOD)
    for(let q=0;q<8;q++){
      const a=v-.389+q*.109
      const b=a+side*.367
      const x=u-.472
      for(const dir of [-1,1]){
        const c=Math.min(v+.393,Math.max(v-.393,b))
        const d=.485+dir*.348*Math.abs(c-a)/.367
        m.tube([x,.485,a],[x,d,c],.029,.029,0x4f3425,5,WOOD)
      }
    }
  }
  m.box(u-.48,.117,z,.062,.202,len,0x593721,WOOD)
  m.box(u-.459,.982,z,.251,.099,len,white,35)
  for(let j=0;j<3;j++){
    const v=1.916+j*.934
    m.frame(u-.694,0,v,half,()=>sideChair(m,{top:mahogany,seat:0x775336,back:'curve',legs:black},1.025))
    r.block(u-.693,v,.419,.458,0,.96,false)
  }
  r.prop('register',u+.071,5.312,-half,1.028,.773)
  r.patron('counter',3.862,4.751,-half)
  for(let j=0;j<5;j++){
    const v=z+(j-2)*.967
    m.post(u,2.319,v,.89,.008,0x242526,5)
    m.post(u,2.255,v,.104,.053,0xa07843,10,.036,STEEL)
    m.post(u,2.123,v,.164,.067,0xffda8a,9,.053,LIGHT)
    m.post(u,2.073,v,.054,.043,0xfcc670,9,.067,LIGHT)
    m.post(u,2.058,v,.027,.037,0xc17c42,9,.038,STEEL)
  }
  m.box(2.018,.51,6.601,1.743,1.017,.701,0x433d38,BOARD)
  m.box(2.019,1.068,6.615,1.789,.087,.821,0xa78164,BOARD)
  r.block(2.029,6.593,1.796,.882)
  r.prop('register',1.5,6.601,.256,1.109,.86)
  // Banquette, wall sconces and private dividers.
  banquette(r,1.981,-2.614,4.64,-half,0x953227,0x8e3025,0x532a1b)
  for(let j=0;j<17;j++){
    const v=-.473-.259*j
    m.box(2.13,1.018,v,.285,.982,.254,0x98322b,UPHOLSTERY)
    for(let k=0;k<3;k++)m.tube([1.989,.746+k*.296,v],[1.966,.746+k*.296,v],.023,.016,0x571f19,7)
    if(j%4===0){
      const y=2.08+.118*Math.floor(j/4)
      m.tube([2.449,y,v],[2.226,y,v],.083,.043,0x9e8358,9,STEEL)
      m.tube([2.222,y,v],[2.139,y,v],.107,.089,0xffdb8d,14,LIGHT)
    }
  }
  for(let j=0;j<3;j++)dinerTable(r,1.274,-1-j*1.543,-half,bistro,1.271,.823,2,[6,0,3][j],-1)
  board(r,'Forecast',-.59,2.084,-4.958,1.891,1.004)
  for(let j=0;j<3;j++){
    const x=-4.026+j*1.153,v=1.797-j*1.934
    dinerTable(r,x,v,.532,bistro,1.461,.815,2,[0,8,0][j])
  }
  for(let j=0;j<2;j++){
    const v=3.847+j*1.906
    dinerTable(r,-4.721,v,.035,bistro,1.441,.79,2,1+j*3)
    dinerTable(r,-2.139,v,0,bistro,1.632,.901,2,j?9:0,2)
    for(const s of [-1,1])banquette(r,-2.129,v+s*.711,1.748,s===1?pi:0,0xb99471,0x9e7958,0x644832)
  }
  r.label('HAKKA NATION',-5.932,2.74,4.691,2.432,.369,half,orange,ivory)
  pipe(m,[-.657,3.402,7.997],[-.657,3.402,-4.963],.233,0x343235)
  pipe(m,[-5.741,3.376,4.718],[2.151,3.376,4.718],.148,0x444344)
  m.box(.53,3.563,-2.417,3.966,.346,5.184,0x2a2423,WOOD)
  for(let j=0;j<6;j++){
    const u=-.353-j*.923,v=-3.885+j*1.887
    if(j!==0){
      m.post(u,2.722,v,1.185,.013,black,6)
      m.post(u,2.449,v,.283,.292,0x382820,12,.115)
      m.post(u,2.442,v,.013,.243,0xffcd87,12,.245,LIGHT)
    }
  }
  gridLights(r,.072,1.839,11.216,12.937,5,6,0xffe4b1)
}
