import {Batch,BOARD,BRICK,LIGHT,PAINT,PLASTER,STEEL,TILE,UPHOLSTERY,WOOD,tint} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {local,random} from './geo.ts'
import {down,illustration,pans,vent,GRANITE,LINO,beverage,clamshells} from './takeout.ts'
import {service,dining,banquette,pastryCase} from './foodrow.ts'
import {shopShell,black,white,grey,graphite,brown,gridLights,pipe,upright,tapware,board} from './shoproom.ts'
import {dinerTable,sideChair,type Style} from './dining.ts'
import type {Room} from './room.ts'

const brass=0xc48532,brick=0xa84e3a
function mithai(r:Room,x:number,z:number,w:number,a:number){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.333,0,w,.626,.911,0x734429,WOOD)
    m.box(0,.089,0,w+.022,.178,.927,grey,STEEL)
    m.box(0,1.598,.006,w+.024,.084,.918,grey,STEEL)
    for(let u of [-w*.5,0,w*.5])for(let v of [-.404,.409])m.box(u,1.101,v,.044,.953,.043,silver,STEEL)
    for(let i=0;i<4;i++){
      const y=.642+i*.231,v=-i*.045
      m.box(0,y,v,w,.032,.824-i*.089,0xe0e0d9,STEEL)
      m.box(0,y+.029,.369-i*.089,w-.056,.023,.047,0xfff6d7,LIGHT)
      const n=Math.round(w/.489)
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        const k=(i*5+j*3)%7,co=[0xffaa2f,0xf6ce7b,0xcdad83,0xf2edd3,0xa86026,0xd88d35,0x73341c][k]
        m.box(u,y+.032,v,w/n-.045,.033,.485,silver,STEEL)
        for(let t=0;t<5;t++)for(let q=-1;q<=1;q++){
          const f=(t-2)*.081+u,zz=v+q*.114
          if(i===0&&k===0&&t<2)continue
          if(k===2||k===3||k===5){
            m.box(f,y+.078,zz,.079,.065,.103,tint(co,.925+r.rnd()*.17),PAINT)
            m.box(f-.007,y+.114,zz,.024,.007,.043,0x99a844)
          }else m.post(f,y+.045,zz,.065,.038,co,6,.029,PAINT)
        }
        if((j+i)%3===1){
          m.box(u,y+.078,v+.187,.114,.063,.021,white)
          m.box(u,y+.082,v+.201,.089,.012,.009,black)
        }
      }
    }
    r.glass.face(...m.world(0,1.132,.444),w,.934,0xd8eeef,0,a)
  })
  r.block(x,z,w+.021,.927,a,1.647)
}
function channeled(r:Room,x:number,z:number,a:number,w:number){
  const c=0x453830
  banquette(r,x,z,w,a,c,c,0x312220)
  const n=Math.round(w/.169)
  r.m.frame(x,0,z,a,()=>{
    for(let j=0;j<n;j++)r.m.box(w*((j+.5)/n-.5),.92,-.161,w/n-.011,.769,.154,tint(c,.935+r.rnd()*.08),UPHOLSTERY)
  })
}
export function indian(r:Room){
  const {m}=r,h=3.716,back=-3.915
  const {front,left,right,w,door,z,span}=shopShell(r,h,back,0xb39d87,TILE,0xe6dfcd,0xb27837,PLASTER)
  const gold=0xaf793d
  const style:Style={back:'tub',top:0x75543b,seat:0x787064,legs:0x463733,detail:'water',dish:'grill'}
  gridLights(r,0,z,w-.236,span,5,6,0xffebbf)
  for(let x of [-2.657,1.032])pipe(m,[x,h-.224,-3.672],[x,h-.224,7.708],.17,gold)
  pipe(m,[-3.967,h-.198,4.927],[4.03,h-.198,4.927],.151,gold)
  for(const x of [-3.143,0,2.638]){
    const v=6.621
    m.post(x,2.363,v,h-2.36,.012,black)
    m.post(x,2.289,v,.173,.268,0xc69a62,16,.057,STEEL)
    m.post(x,2.282,v,.021,.26,0xffe6af,16,.266,LIGHT)
    m.post(x,2.215,v,.095,.054,0xffdec2,12,.059,LIGHT)
  }
  for(let x of [-3,-.438,1.936]){
    for(let s of [-1,1]){
      m.box(x+s*1.024,3.165,1.012,.052,.094,1.419,graphite)
      m.box(x,3.165,1.015+s*.711,2.098,.097,.046,graphite)
      m.post(x+s,3.163,1.623,.55,.008,black,5)
    }
    for(let j=0;j<29;j++)m.box(x-1+j*.071,3.17,1.017,.042,.04,1.387,0xc2ad90)
  }
  m.box(left+.127,1.812,2.156,.062,3.429,10.67,brick,BRICK)
  m.box(0,1.739,7.879,.413,3.491,.465,0xede1cf)
  r.block(0,7.879,.412,.475,0,h)
  for(let i=0;i<15;i++){
    const u=-3.827+i*.429
    for(let j=0;j<16;j++)m.post(u,1.274+j*.072,7.942,.069,.019,j%3===0?0xc97819:0xdaa237,6)
  }
  for(const [x,width,busy] of [[-2.857,1.411,0],[-.965,1.249,6],[1.101,1.325,0]]){
    channeled(r,x,7.584,pi,width+.136)
    dinerTable(r,x,7.003,pi,style,width,.832,2,busy,-1)
  }
  // Low brick partitions isolate the front tables from the way to the counter.
  for(let [x,z,w,a] of [[2.319,7.222,1.709,half],[-1.767,4.986,4.429,0],[1.477,4.986,1.831,0],[1.129,3.139,3.732,half]]){
    m.box(x,.571,z,w,1.142,.175,brick,BRICK,a)
    m.box(x,1.152,z,w+.029,.054,.23,0x975937,WOOD,a)
    r.block(x,z,w,.217,a,1.19)
  }
  // A clear route runs around the left edge of the display and past the booths.
  for(let x of [-2.001,.03]){
    channeled(r,x,4.567,pi,1.69)
    channeled(r,x,3.038,0,1.69)
    dinerTable(r,x,3.792,0,style,1.562,.929,2,x<0?9:0,2)
  }
  for(let x of [-.466,1.14]){
    m.box(x,h/2,5.058,.263,h,.242,brick,BRICK)
    r.block(x,5.058,.27,.26,0,h)
  }
  // Wraparound hot counter and open serving line.
  m.box(-3.795,.499,-.702,.744,.962,5.293,0xa17255,BOARD)
  r.block(-3.787,-.712,.737,5.314)
  beverage(r,left+.593,2.594,half,1,'Pepsi')
  m.box(-1.061,1.325,-3.689,5.287,2.651,.244,0xbba07e,PLASTER)
  service(r,-1.322,-.652,4.972,0,0x98643d,0xe0c59e)
  pans(m,-1.425,1.014,-.611,4.162,9)
  for(let u of [-3.57,.487])m.box(u,1.292,-.31,.043,.511,.034,silver,STEEL)
  m.box(-1.541,1.526,-.404,4.162,.034,.31,silver,STEEL)
  r.glass.face(-1.541,1.294,-.304,4.162,.424,0xb0e8f3)
  m.box(-1.536,.984,-.191,4.882,.05,.055,0xffefc7,LIGHT)
  r.prop('register',.827,-.611,0,1.071)
  r.patron('counter',-.236,-1.799,.196)
  for(let j=0;j<3;j++){
    const x=-2.968+1.566*j
    board(r,'Sweet Master '+j,x,2.351,-3.446,1.494,.872)
    m.post(x,2.393,-.552,1.327,.012,black)
    m.post(x,2.176,-.552,.241,.237,brass,14,.066,STEEL)
    m.post(x,2.158,-.552,.028,.221,0xffe2aa,14,.232,LIGHT)
  }
  m.box(-1.21,.497,-3.154,5.214,.993,.558,silver,STEEL)
  for(let j=0;j<5;j++)clamshells(m,-3.085+.732*j,1.01,-3.121,8+j)
  m.box(2.579,1.771,-3.509,2.872,3.573,.452,0x674632,BOARD)
  upright(r,2.675,-3.13,0,2.64,2.323,0x765432)
  mithai(r,1.162,-1.449,2.876,half)
  r.wall([1.174,-.097],[1.174,-3.721],.092,1.602)
  r.wall([-4.092,-.541],[1.172,-.541],.091,1.251,false)
  for(let i=0;i<3;i++){
    const v=.027+i*.982
    m.box(right-.151,1.051,v,.178,2.112,.917,0x815b3e,WOOD)
    m.box(right-.234,2.23,v,.289,.127,.912,0x523627)
  }
  m.tube([left+.173,2.261,3.601],[left+.274,2.261,3.601],.327,.324,0xebe0cb,24)
  m.box(left+.284,2.354,3.6,.014,.221,.023,brown)
  m.box(left+.284,2.254,3.52,.014,.028,.166,brown)
}

const raspberry=0xd94e5d,chocolate=0x482524,gelato=0xfdf1de
export function dessert(r:Room){
  const {m}=r,h=3.19,back=-4.396
  const {front,w,left,right,z,span}=shopShell(r,h,back,0xaf9f90,TILE,0xffedf2,0xfef0f2,PLASTER)
  const top=0xd7b082
  gridLights(r,-.026,z,w-.269,span,4,7)
  for(let v of [6.861,-1.951,2.086])vent(m,-1.172,v,h)
  // Mural and lighting rail wrap around the far end of the dining area.
  const wrap=11.699
  illustration(r,'D Spot mural',left+.105,1.67,1.637,wrap,2.891,half)
  illustration(r,'D Spot sprinkles',-1.625,1.701,back+.108,2.484,2.914)
  m.box(-1.944,h-.053,1.84,.067,.091,11.951,black)
  for(let i=0;i<7;i++){
    const v=6.427-i*1.547
    for(let q of [-1,1]){
      m.tube([-1.941,3.134,v+q*.064],[-2.063,2.944,v+q*.182],.053,.056,black,9)
      m.tube([-2.063,2.944,v+q*.182],[-2.074,2.929,v+q*.191],.051,.052,0xffeace,9,LIGHT)
    }
  }
  const tables:Style={top,seat:0xf0687d,legs:0x262121,back:'tub',dish:'dessert',detail:'none'}
  for(let i=0;i<8;i++){
    const v=5.619-i*1.198,px=left+1.081
    dinerTable(r,px,v,half,tables,i%3===2?1.15:.909,.861,i%3===2?2:1,[0,2,9,0,0,7,0,3][i])
    if(i%2===0){
      m.post(px,2.219,v-.465,h-2.19,.009,0x7d7156,7)
      m.post(px,2.064,v-.465,.226,.256,raspberry,18,.045,PAINT)
      m.post(px,2.276,v-.465,.055,.071,brass,12,.052,STEEL)
      m.post(px,2.049,v-.465,.024,.244,0xfff0bd,18,.251,LIGHT)
    }
  }
  const x=.751
  service(r,x,1.59,8.357,-half,gelato,0xebe7dc)
  m.box(x-.414,.526,1.59,.037,.726,8.382,white,TILE)
  illustration(r,'Candy tiles',x-.439,.679,1.59,8.329,.358,-half)
  m.box(x-.537,2.99,1.59,.722,.355,9.471,0xffeded,PLASTER)
  illustration(r,'Chocolate drips',x-.914,2.769,1.592,9.472,.317,-half)
  // Four frozen dessert cabinets and their separate tubs.
  for(let j=0;j<4;j++){
    const v=-1.68+j*1.028
    m.frame(x,0,v,-half,()=>{
      m.box(0,.977,0,.994,.052,.644,0xbfc3c1,STEEL)
      for(let q of [-1,1])for(let k of [-1,0,1]){
        const c=[0xe6bda4,0xdca5a1,0x69513e,0xc4d085,0xf4dfc2,0xae878c][(q+1+k+4+j)%6]
        m.box(k*.301,1.052,q*.136,.288,.14,.252,silver,STEEL)
        m.box(k*.301,1.128,q*.136,.258,.037,.228,c)
        for(let i=0;i<9;i++)m.post(k*.301+.072*Math.sin(i),1.131,q*.136+.075*Math.cos(i*2.66),.019+r.rnd()*.03,.042,tint(c,.817+r.rnd()*.184),7,.025)
      }
      m.box(0,1.424,-.062,1.018,.039,.423,silver,STEEL)
      m.box(0,1.396,.126,.997,.019,.035,0xf3ffff,LIGHT)
      for(let q of [-1,1])m.tube([q*.499,.957,.343],[q*.499,1.431,.12],.019,.019,silver)
      r.glass.face(...m.world(0,1.201,.318),.981,.461,0xb4c4c4,0,-half)
    })
  }
  m.box(.823,1.293,3.664,.146,.636,2.974,0x9bd4db,PAINT)
  illustration(r,'Chocolate drips',.743,1.557,3.641,2.974,.157,-half)
  r.prop('register',.756,1.93,-half,.98)
  r.patron('counter',1.681,2.053,-half)
  pastryCase(r,.739,6.599,1.619,-half,-.19,0xf3fcff)
  m.box(1.372,.497,7.613,2.934,.92,.586,ivory,BOARD)
  illustration(r,'Candy tiles',1.405,.703,7.925,2.862,.45)
  m.box(1.372,.988,7.613,2.98,.095,.634,0xefe9e1,GRANITE)
  r.block(1.373,7.633,2.955,.647)
  m.box(2.742,.504,2.736,.371,.967,9.324,ivory,BOARD)
  m.box(2.68,1.013,2.722,.516,.045,9.36,0xafa5a2,STEEL)
  for(let i=0;i<8;i++){
    const v=6.852-i*.828
    board(r,'D menu '+i%4,2.725,2.106,v,.799,1.309,-half,black)
    if(i%2===0)tapware(m,2.552,1.046,v,1)
    else clamshells(m,2.596,1.042,v,8)
  }
  illustration(r,'D Spot badge',2.883,2.159,-1.377,2.453,1.201,-half)
  r.divider(1.271,-2.613,3.394,0,white)
  m.box(1.546,1.09,-2.52,1.281,2.161,.063,0x724234,WOOD)
  m.box(1.143,.928,-2.422,.154,.156,.141,silver,STEEL)
  r.wall([x,-2.597],[x,7.553],.202,1.078,false)
}
