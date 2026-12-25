import {tableGroup} from './things/restaurant-seating/groups.ts'
import {front,moving} from './things/furniture-interactions/fronts.ts'
import {display,table} from './things/food-and-drink-items/placements.ts'
import {label as words} from './things/localized-text-system/city.ts'
import type {Room} from './room.ts'
import {lazWindow} from './plaza.ts'
import {Batch,BOARD,CARPET,GLASS,LIGHT,PAINT,SLATS,PLASTER,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {pi,half,ink,ivory,mahogany,oak,silver} from './furniture.ts'
import {clamp,local,random} from './geo.ts'

export const LINO=25,STRIPE=26,GRANITE=27
export {SHINGLE} from './mesh.ts'
const chocolate=0x372b24,white=0xf1eee4,silver2=0xc7c8c5,grape=0x9ec660,bone=0xf5f4ec
const green=0xb4d68d,red=0xc8291c,coke=0xbd181c,dark=0x1f1d1d
export function down(m:Batch,x:number,z:number,h:number,size=.089,color=0xfff6dd){
  m.post(x,h-.023,z,.021,size*1.25,0xb9b7a3,16)
  m.post(x,h-.031,z,.018,size,color,16,size,LIGHT)
}
export function vent(m:Batch,x:number,z:number,h:number){
  m.box(x,h-.019,z,.616,.023,.616,0x898b8a)
  for(let j=0;j<6;j++){
    const w=.591-j*.085
    m.box(x,h-.036-.003*j,z,w,.014,w,0xe4e2db)
    m.box(x,h-.041-.003*j,z,w-.039,.014,w-.039,0x747873)
  }
}
export function beverage(r:Room,x:number,z:number,a:number,n=2,brand='Coca-Cola'){
  const m=r.m,w=.763*n,rand=random(Math.floor((x+24)*431))
  const flavors=[0x361711,0x2a1610,0x4a281d,0xd77320,0x31752c,0x29568a]
  const labels=[coke,0x252224,0xc3c4bd,0xf79324,0x4e992d,0x69c9f1]
  r.block(x,z,w,.77,a,2.08)
  m.frame(x,0,z,a,()=>{
    m.box(0,1.051,-.26,w,2.102,.197,0x333132)
    m.box(0,.164,0,w,.329,.746,dark)
    for(let k=0;k<9;k++)m.box(0,.038+k*.021,.381,w-.149,.01,.028,0x5e6063)
    m.box(0,2.002,0,w,.333,.759,dark)
    r.label(brand,0,2.011,.387,w-.076,.274,0,0xba1d23,white,'art')
    for(let j=0;j<=n;j++){
      const u=(j/n-.5)*w
      m.box(u,1.082,.017,.061,1.54,.686,0x222124)
      m.box(u+.041,1.102,.282,.017,1.433,.026,0xe3faff,LIGHT)
      if(j<n){
        const pull=moving(r,m,()=>{
          m.post(u+.088,.812,.405,.494,.019,dark)
          for(const y of [.822,1.294])m.box(u+.088,y,.365,.036,.031,.093,dark)
        })
        const centre=m.world(u+.3815,1.093,.358)
        const glass=moving(r,r.glass,()=>r.glass.face(...centre,.722,1.467,0xd9e9f5,0,a))
        front(r,'cooler',centre[0],centre[2],a,.763,-1,1.059,pull,glass)
      }
    }
    const step=(w-.073)/n
    for(let k=0;k<5;k++){
      const h=.344+k*.296
      m.box(0,h,.107,w-.034,.028,.49,silver2,STEEL)
      m.box(0,h+.014,.356,w-.06,.021,.014,dark)
      for(let side=0;side<n;side++)for(let i=0;i<7;i++){
        if(rand()<.068)continue
        const u=(side+.5-n*.5)*step+(i-3)*.089
        const fi=(Math.floor(i/3.61)+side*2+Math.floor((4-k)/1.63))%6
        const co=flavors[fi],y=h+.023,start=m.indices.length
        m.post(u,y,.232,.152,.036,co,7,.036)
        m.post(u,y+.151,.232,.051,.036,co,7,.018)
        m.post(u,y+.19,.232,.038,.016,co,6)
        m.post(u,y+.228,.232,.023,.017,labels[fi],6)
        m.post(u,y+.065,.232,.071,.038,labels[fi],7)
        m.face(u,y+.104,.273,.043,.018,fi===2?dark:ivory)
        display(r,start,'shelf',['bottle-1','bottle-1','bottle-1','bottle-3','bottle-2','bottle-4'][fi],u,h+.014,.232)
      }
    }
  })
}
export function spits(m:Batch,x:number,y:number,z:number,count=2){
  const randomize=random(485283)
  m.frame(x,y,z,0,()=>{
    for(let j=0;j<count;j++){
      const x=(j-(count-1)/2)*.66
      m.box(x,.565,-.253,.619,1.272,.244,0x5d5750,STEEL)
      for(let i=0;i<6;i++){
        m.box(x,.124+i*.172,-.116,.488,.148,.042,0xaf3931)
        for(const s of [-1,1])m.box(x+s*.207,.127+i*.172,-.086,.078,.137,.014,0xff7f4c,LIGHT)
      }
      m.box(x,.003,.052,.639,.067,.529,silver2,STEEL)
      m.post(x,.054,.078,1.091,.014,silver,7,.014,STEEL)
      m.post(x,.091,.078,.043,.226,0x77716b,16,.236,STEEL)
      for(let n=0;n<37;n++){
        const size=.14+.061*Math.sin(n*.061)+randomize()*.023
        const paint=[0x844326,0x904b28,0x74341a,0x5c2913,0xb36135,0x78381b]
        m.post(x+(randomize()-.5)*.023,.173+n*.021,.079+(randomize()-.5)*.024,.024,size,tint(paint[n%6],j===1?1.44:1),14,size+.005)
      }
      m.post(x,.96,.073,.038,.12,0xd1b073,12,.116)
      m.post(x,1.12,.073,.038,.069,ink,8)
    }
  })
}
export function clamshells(m:Batch,x:number,y:number,z:number,n:number){
  m.box(x,y+n*.005,z,.198,n*.01,.184,white)
  for(let i=0;i<n;i++){
    m.box(x+(Math.sin(i*9)*.004),y+.001+i*.011,z,.217,.007,.198,0xfffdfa,0,Math.sin(71*i)*.024)
  }
  m.box(x,y+.011*n+.011,z,.173,.039,.139,bone)
}
export function pans(m:Batch,x:number,y:number,z:number,width:number,n:number){
  const foods=[0x822613,0x8aa041,0xb89668,0xc5412e,0xe5d6a0,0xa73844,0x839450,0x604329,0xdd8063,0xdeac56]
  const rng=random(48454)
  m.frame(x,y,z,0,()=>{
    m.box(0,0,0,width,.13,.628,0x969b9b,STEEL)
    for(let j=0;j<n;j++)for(let k=0;k<2;k++){
      const u=width*((j+.5)/n-.5),v=(k-.5)*.29
      const color=foods[(2*j+k)%foods.length]
      m.box(u,.069,v,width/n-.023,.019,.251,ink)
      m.box(u,.087,v,width/n-.033,.021,.234,color)
      for(let i=0;i<15;i++){
        const f=tint(color,.586+.934*rng())
        m.box(u+(rng()-.5)*(width/n-.077),.103+rng()*.015,v+(rng()-.5)*.201,.019+rng()*.021,.021,.028,f,0,rng()*3)
      }
      if(k&&rng()>.4)m.tube([u,.102,v],[u+.066,.279,v-.129],.007,.011,silver2,5,STEEL)
    }
  })
}
export function illustration(r:Room,name:string,x:number,y:number,z:number,w:number,h:number,a=0){
  r.label(name,x,y,z,w,h,a,0xffffff,0x222222,'art')
}
function mosaic(m:Batch,x:number,y:number,z:number,width:number,h:number){
  const rnd=random(3869),step=width/24,u=step/2,v=step*.577
  m.face(x,y+h/2,z,width,h,0x64574c)
  for(let j=0;j<4;j++)for(let i=0;i<24;i++){
    const cx=x-width/2+u+i*step+(j%2)*u
    const cy=y+v+(v*1.5)*j
    if(cy>y+h||cx>x+width/2-u+.003)continue
    const p:V=[cx,cy,z+.008]
    const color=0xc5ae8f,f=.702+rnd()*.41
    for(let side=0;side<3;side++){
      const pt=(k:number):V=>[cx+Math.sin(k*pi/3)*v*.965,cy+Math.cos(k*pi/3)*v*.965,z+.009]
      const k=side*2+1
      m.quad(p,pt(k+2),pt(k+1),pt(k),tint(color,f*[.727,1.012,1.323][side]),STONE)
    }
  }
}
function snackChair(m:Batch,stool=false){
  const h=stool?.693:.432
  for(const j of [-1,1]){
    for(const i of [-1,1])m.box(i*.189,h/2,j*.152,.039,h,.038,chocolate,WOOD)
    m.box(.192*j,h-.182,0,.021,.034,.342,chocolate,WOOD)
    m.box(0,h-.201,j*.152,.375,.036,.028,chocolate,WOOD)
  }
  m.box(0,h-.046,0,.428,.081,.418,chocolate,WOOD)
  m.box(0,h+.002,0,.427,.054,.431,0x64872f,UPHOLSTERY)
  m.box(0,h+.031,0,.418,.038,.421,0x9fc844,UPHOLSTERY)
  if(stool)return
  for(const side of [-1,1])m.box(side*.19,.641,-.208,.043,.472,.046,chocolate,WOOD)
  m.box(0,.855,-.213,.434,.07,.058,chocolate,WOOD)
  m.box(0,.695,-.213,.434,.147,.055,chocolate,WOOD)
}
function lazeezTable(r:Room,x:number,z:number,n:number,who:number,pitch=.729,depth=.763){
  const finishGroup=tableGroup(r,'lazeezTable',x,z,0,n*pitch,depth,.784)
  const {m}=r,w=n*pitch,seat=depth/2+.186
  m.frame(x,0,z,0,()=>{
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*pitch
      m.box(u,.033,0,.493,.065,.424,dark)
      m.post(u,.039,0,.695,.059,ink,8)
      m.box(u,.758,0,pitch-.009,.047,depth,chocolate,WOOD)
      m.horizontal(u,.784,0,pitch-.021,depth-.017,white,STRIPE)
      for(const j of [-1,1]){
        const v=j*seat,a=j===1?pi:0
        m.frame(u,0,v,a,()=>snackChair(m))
        if(j===who&&i===0||n>1&&j===-who&&i===n-1){
          r.patron('dining',x+u,z+v,a)
          const start=m.indices.length
          m.box(u,.802,j*.095,.221,.054,.188,bone)
          m.box(u,.836,j*.095,.18,.021,.153,0x8e5431)
          for(let k=0;k<5;k++)m.box(u,.851,j*.095+(k-2)*.027,.162,.009,.009,k%3?0xede4ca:0xd64229,0,.08)
          display(r,start,'table','takeout-3',u,.784,j*.042,a+pi)
        }else{
          r.seat(x+u,z+v,a)
          table(r,u,.784,j*depth*.25,a+pi,pitch-.03,depth*.5-.034)
        }
      }
    }
  })
  r.block(x,z,w+.014,2*seat+.391,0,.878,false)
  finishGroup()
}

// The narrow end of the pass in the side-on view has two wire baskets
// beside the warmer. Keep the packets below the rotisserie sightline.
function serviceBaskets(m:Batch){
  const rand=random(54121)
  for(const x of [-1.302,-.956]){
    m.frame(x,1.104,5.401,0,()=>{
      m.post(0,.004,0,.106,.089,0x322c27,12,.137)
      m.post(0,.108,0,.012,.127,chocolate,12)
      m.post(0,.118,0,.017,.116,bone,12,.127)
      for(let j=0;j<12;j++){
        const a=pi*j/6,b=pi*(j+1)/6
        const u=Math.cos(a),v=Math.sin(a)
        m.tube([.091*u,.002,.091*v],[.142*u,.127,.142*v],.003,.004,ink,5,STEEL)
        m.tube([.142*u,.127,.142*v],[.142*Math.cos(b),.127,.142*Math.sin(b)],.006,.006,dark,5,STEEL)
        m.box(u*.083,.139+rand()*.021,v*.083,.072,.034,.016,j%4?white:0xd9d1be,0,-a+pi/2)
      }
    })
  }
  for(const x of [-.721,-.624]){
    m.post(x,1.099,5.502,.045,.038,white,9)
    m.post(x,1.143,5.502,.099,.042,0x88201b,9,.045)
    m.post(x,1.24,5.502,.024,.045,0xb52916,9,.029)
    m.face(x,1.19,5.548,.056,.064,white)
    m.face(x,1.187,5.549,.034,.016,red)
  }
}
export function lazeez(r:Room) {
  const lazEntrance=r.entrances[0][0]
  const {m}=r
  const h=r.h=3.023,w=r.bounds[2]-r.bounds[0],xr=w/2,zf=9.5925,back=1.847
  m.slab(r.outer,0,0xa29287,LINO)
  m.slab(r.outer,h,0xf5f1e7,PLASTER,[],true)
  for(const j of [-1,1]){
    const x=xr*j,z=(zf+back)/2,span=zf-back
    m.frame(x,0,z,-j*half,()=>{
      m.box(0,h/2,0,span,h,.145,green,PLASTER)
      m.box(0,.527,.063,span,1.053,.067,0xdad5c8,TILE)
      m.box(0,1.011,.109,span,.082,.025,0x3b3934)
      m.box(0,.079,.106,span,.158,.044,dark)
    })
  }
  m.box(0,h/2,back,w,h,.164,green,PLASTER)
  r.wall([-xr,back],[xr,back])
  // Left dining recess and the typographic red feature wall.
  const recessZ=3.382
  m.box(-3.766,h/2,recessZ,4.305,h,.166,green,PLASTER)
  m.box(-3.768,.467,recessZ+.082,4.302,.935,.073,0xd3d2c9,TILE)
  m.box(-3.768,.936,recessZ+.121,4.302,.062,.021,0x393937)
  r.wall([-xr,recessZ],[-1.613,recessZ])
  illustration(r,'Lazeez wallpaper',-3.759,1.994,recessZ+.111,4.146,2.031)
  r.wall([-1.613,recessZ],[-1.613,back],.08)
  m.box(-1.642,h/2,2.615,.146,h,1.491,green,PLASTER)
  m.box(-5.563,h/2,3.58,.485,h,.351,green,PLASTER)
  m.box(-1.716,h/2,3.568,.192,h,.335,green,PLASTER)
  const badge=-4.134
  for(let j=0;j<8;j++){
    const pt=(a:number):V=>[badge+Math.sin(a*pi/4)*(a%1===0?.682:.533),1.993+Math.cos(a*pi/4)*(a%1===0?.682:.533),recessZ+.155]
    m.quad([badge,1.993,recessZ+.155],pt(j+1),pt(j+.5),pt(j),0xbccc96)
  }
  illustration(r,'Delicious',badge,1.992,recessZ+.167,.832,.764)
  m.box(-2.695,1.921,recessZ+.169,.788,1.185,.036,0xefe6d5)
  illustration(r,'Proudly Canadian',-2.695,1.921,recessZ+.198,.754,1.154)
  for(const x of [badge,-2.695])for(const j of [-1,1])for(const k of [-1,1]){
    const p=[x+j*.318,1.967+k*.381]
    m.tube([p[0],p[1],3.541],[p[0],p[1],3.604],.013,.012,silver,7,STEEL)
  }
  // The left wall steps forward just after the screen. Its black
  // service door and the small wall panel face the dining aisle.
  m.box(-5.881,h/2,4.835,.216,h,2.869,green,PLASTER)
  m.box(-5.769,.481,4.825,.047,.962,2.849,0xdad5c8,TILE)
  m.box(-5.756,.991,4.825,.057,.069,2.847,dark)
  m.box(-5.743,1.052,5.036,.049,2.116,1.024,ivory)
  m.box(-5.706,1.026,5.033,.037,2.062,.934,0x20231f)
  m.box(-5.671,1.011,5.421,.068,.034,.164,silver,STEEL)
  m.box(-5.729,1.314,5.857,.067,.279,.196,white)
  m.box(-5.685,1.328,5.857,.023,.176,.148,0x2d7366)
  m.box(-5.789,2.386,7.992,.168,.858,1.474,0x111111)
  m.face(-5.701,2.386,7.992,1.429,.805,0x151a20,PAINT,half)
  m.box(-5.775,1.879,7.994,.228,.041,.317,ink)
  m.box(-5.862,1.805,7.994,.116,.149,.125,ink)
  m.box(-5.826,h/2,9.472,.238,h,.249,green,PLASTER)
  r.block(-5.871,4.841,.243,2.892,0,h,true)
  lazeezTable(r,-5.033,4.619,1,1,.762)
  lazeezTable(r,-3.666,4.65,2,-1)
  // Back-projected table corners split the window row into a deep
  // pair by the TV, a clear aisle to the bin, then three short tables.
  lazeezTable(r,-4.892,7.777,2,1,.677,.881)
  lazeezTable(r,-2.136,7.738,3,-1,.651,.815)
  // Keep the route to the coolers clear. Each of the four ledges
  // actually stops at a jamb, including those at the inactive leaf.
  for(const [left,right,n] of [[-5.663,lazWindow-.6,2],[lazWindow+.614,-.203,2],[.241,lazEntrance-.672,2],[lazEntrance+.684,5.416,2]]){
    const span=right-left,x=(left+right)/2
    const finishWindow=tableGroup(r,'window',x,9.333,pi,span,.465,1.0495)
    m.box(x,1.023,9.333,span,.053,.465,chocolate,WOOD)
    for(const j of [-1,1]){
      m.box(x+j*(span/2-.181),.511,9.338,.039,1.023,.399,dark)
      m.box(x+j*(span/2-.181),.894,9.364,.052,.178,.442,chocolate,WOOD)
    }
    r.block(x,9.339,span,.439,0,1.046,false)
    for(let i=0;i<n;i++){
      // A short overhang lets the stools tuck under the ledge. The
      // wooden chair backs at the two deeper tables clear them both.
      const u=x+span*((i+.5)/n-.5),v=right<0?8.966:8.858
      m.frame(u,0,v,0,()=>snackChair(m,true))
      r.block(u,v,.452,.454,0,.739,false)
      if(right<0&&i===0)r.patron('dining',u,v,0,.261)
      else{
        r.seat(u,v,0,.261)
        table(r,u,1.0495,9.333,pi,span/n-.04,.42)
      }
    }
    finishWindow()
  }
  // Cream return bin with a tray support in front of the sealed door.
  m.frame(lazWindow,0,9.136,pi,()=>{
    m.box(0,.424,0,.631,.811,.534,0xd8c9b0,PAINT)
    m.box(0,.889,0,.675,.146,.554,0xb9ad98,STEEL)
    m.box(0,.796,.278,.524,.211,.022,dark)
    m.box(0,.841,.297,.473,.11,.022,0x958b78,STEEL)
    for(const s of [-1,1])m.box(.279*s,1.004,0,.029,.117,.542,silver,STEEL)
    m.box(0,1.029,.256,.651,.032,.041,silver,STEEL)
  })
  r.block(lazWindow,9.136,.664,.552,0,1.072,false)
  m.box(0,h-.158,9.381,w,.318,.462,green,PLASTER)
  m.box(0,2.571,9.439,w,.427,.079,green,PLASTER)
  m.box(0,2.364,9.408,w,.037,.095,0xedeadd,STEEL)
  m.box(.031,1.422,9.435,.432,2.844,.321,green,PLASTER)
  m.tube([.032,2.089,9.249],[.032,2.089,9.176],.214,.208,0x2a2720,18)
  illustration(r,'Cola clock',.032,2.089,9.157,.391,.391,pi)
  m.box(lazEntrance,2.654,9.196,.427,.21,.127,0x55231b)
  r.label('EXIT',lazEntrance,2.657,9.124,.405,.185,pi,0x8e2119,0xffb08a)
  r.carpet(lazEntrance,8.961,1.294,1.239,0x3d3530)
  // Hot line and beverage fridges. The order queue is parallel to the glass front.
  const x=1.845,z=5.17,cw=6.91
  r.block(x,3.675,cw,3.65,0,1.71,false)
  r.wall([5.2,5.507],[xr,5.507],.061,h-.4)
  m.box(5.567,.533,5.183,.642,1.063,.678,0x575352,STEEL)
  // The sneeze guard returns toward a low side counter, leaving the
  // rotisseries visible from the dining alcove.
  m.box(-1.321,.518,4.185,.608,1.037,1.435,0x916e50,STONE)
  m.box(-1.344,1.063,4.187,.694,.072,1.469,0x383635,GRANITE)
  m.box(-1.631,.562,4.156,.029,.87,1.392,0x84654a,STONE)
  m.post(-1.343,1.094,4.191,.356,.188,0x929594,15,.181,STEEL)
  m.post(-1.343,1.437,4.191,.04,.195,0xc6c7c7,17,.133,STEEL)
  m.post(-1.343,1.473,4.191,.058,.05,ink,9)
  for(let i=0;i<3;i++)m.post(-1.339,1.097,3.652+.093*i,.213,.041,white,8,.039)
  for(let i=0;i<4;i++)m.post(-1.385,1.101+i*.034,4.571,.042,.117,0x37353a,11,.132)
  m.box(-1.431,2.826,3.63,.527,.396,.283,red)
  m.box(-1.276,2.267,3.049,.351,.469,.957,0x9d9d9b,STEEL)
  m.box(x,.532,z,cw,1.065,.712,0x7b6651,STONE)
  mosaic(m,x,0,z+.364,cw,1.024)
  m.box(x,.057,z+.385,cw,.114,.056,dark)
  m.box(x,1.059,z,cw+.103,.074,.828,0x333231,GRANITE)
  m.box(x,1.016,z+.41,cw+.077,.048,.023,0x282723)
  pans(m,x+.454,1.075,z-.089,cw-1.071,11)
  m.box(x,1.114,z+.291,cw-.071,.061,.076,0xb5b9b5,STEEL)
  // The lowered service rail leaves an uninterrupted view through the glass.
  m.box(x+.418,1.561,z+.032,cw-.775,.063,.607,silver2,STEEL)
  for(let i=0;i<=5;i++){
    const u=x-cw/2+.829+i*(cw-.829)/5
    m.tube([u,1.131,z+.341],[u,1.551,z+.234],.028,.029,silver2,8,STEEL)
    m.box(u,1.524,z+.023,.041,.046,.472,silver2,STEEL)
  }
  const a=x-cw/2+.829,b=x+cw/2
  r.glass.quad([a,1.141,z+.354],[b,1.141,z+.354],[b,1.545,z+.254],[a,1.545,z+.254],0xd1e3ed)
  for(let i=0;i<6;i++)clamshells(m,-.588+i*.238,1.59,z+.085,[18,19,27,32,27,22][i])
  for(let i=0;i<4;i++)clamshells(m,2.01+i*.239,1.59,z+.077,[13,17,12,9][i])
  for(let i=0;i<3;i++){
    const xx=1.517+(i-1)*.147
    m.post(xx,1.593,z+.243,.187,.037,[0xf6e4b3,0xc52917,0xfaeece][i],9,.035)
    m.post(xx,1.78,z+.243,.023,.035,dark,9,.027)
    m.post(xx,1.802,z+.243,.04,.014,bone,7,.003)
    if(i===1)m.post(xx,1.669,z+.243,.046,.038,0xf1d9b2,9)
  }
  for(const [u,k] of [[-.012,'Student Special'],[2.862,'Salads'],[4.311,'Lazeez Offers']] as const){
    m.box(u,1.322,z+.372,.317,.462,.013,ivory)
    for(const side of [-1,1])m.box(u+.128*side,1.499,z+.325,.024,.029,.091,silver,STEEL)
    illustration(r,k,u,1.322,z+.384,.31,.446)
  }
  m.box(-1.076,.537,z,.893,1.07,.702,0x5d5349,SLATS)
  m.box(-1.074,1.061,z,.942,.078,.803,0x393632,GRANITE)
  m.post(-1.167,1.098,z-.152,.39,.177,0xbec1bf,14,.177,STEEL)
  m.post(-1.167,1.482,z-.152,.048,.188,dark,16,.172)
  m.post(-1.167,1.53,z-.152,.041,.039,ink,9)
  serviceBaskets(m)
  r.prop('register',4.773,5.108,0,1.584,.827)
  r.counter(words('takeout.counter.order-a-shawarma-wrap'),4.523,5.809,'meal')
  r.counter(words('takeout.counter.order-chicken-on-the-sticks'),-.638,5.81,'sticks')
  r.counter(words('takeout.counter.order-chicken-on-the-rocks'),.849,5.813,'rocks')
  r.counter(words('takeout.counter.order-chicken-half-and-half'),2.793,5.812,'half')
  const [sx,sz]=r.world(1.517,5.708)
  r.activity.sauce(sx,r.y,sz)
  r.counter(words('takeout.counter.grab-a-cold-drink'),4.937,6.895,'drink')
  r.carpet(1.979,6.208,6.491,1.168,0x302f30)
  beverage(r,5.398,7.148,-half,3)
  // Stainless hood, two spits, flat top and the red bulkhead over the digital menu.
  m.box(2.27,1.31,2.059,6.793,2.611,.236,0xb9bcba,STEEL)
  m.box(2.241,.413,2.58,6.712,.826,.804,0x858886,STEEL)
  m.box(2.241,.845,2.53,6.743,.065,.841,0xb7bbba,STEEL)
  spits(m,-.049,.889,2.538,3)
  m.box(2.084,1,2.57,1.692,.281,.748,0x858b8a,STEEL)
  m.box(2.084,1.168,2.57,1.663,.053,.725,0x302d29)
  for(let i=0;i<6;i++)m.tube([1.496+i*.228,.992,2.932],[1.496+i*.228,.992,2.99],.046,.047,ink,8)
  m.box(2.287,2.284,2.798,6.97,.492,1.347,0x8e9293,STEEL)
  for(let i=0;i<35;i++)m.box(-1.085+.196*i,2.056,3.206,.163,.057,.49,0x343838)
  m.box(2.085,h-.23,4.61,7.517,.464,1.754,red,PLASTER)
  m.box(2.085,h-.486,4.61,7.521,.066,1.761,0xa4231d)
  for(let i=0;i<6;i++)down(m,-1.144+i*1.274,5.191,h-.519,.073)
  m.post(4.99,2.44,4.652,.063,.078,bone,12)
  m.post(4.99,2.386,4.652,.058,.034,dark,12,.064)
  m.box(-.998,2.19,4.115,1.131,.746,.092,silver2,STEEL)
  m.box(-.947,2.19,4.165,.012,.73,.023,0x636665,STEEL)
  const panels=['Lazeez Grill','Platters','On the Rocks','Shawarma Wraps']
  for(let i=0;i<4;i++){
    const u=.281+1.401*i
    m.box(u,2.18,4.153,1.401,.818,.094,dark)
    illustration(r,panels[i],u,2.187,4.21,1.372,.771)
  }
  r.patron('counter',1.109,4.124,.018);r.patron('counter',3.667,4.094,.1)
  r.patron('browse',3.819,6.496,pi-.224)
  r.patron('browse',2.003,7.206,pi+.128)
  r.patron('browse',-.924,6.717,pi-.363)
  for(let i=0;i<6;i++)for(let j=0;j<3;j++){
    const x=-5.16+2.054*i,z=4.024+j*2.336
    if(j===0&&x> -1.6)continue
    down(m,x,z,h,.081)
  }
  vent(m,-4.113,6.129,h);vent(m,.723,7.28,h);vent(m,3.714,7.28,h)
}
