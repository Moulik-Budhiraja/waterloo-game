import {tableGroup} from './things/restaurant-seating/groups.ts'
import {fixed as boardText} from './things/localized-text-system/screen.ts'
import {label as words} from './things/localized-text-system/city.ts'
import {LIGHT,STEEL,STONE,TILE,WOOD,SLATS,GLASS,type Batch} from './mesh.ts'
import {local} from './geo.ts'
import {poolTable} from './west-pool.ts'
import {pingPong} from './eng-ping.ts'
import {foodBar} from './west-mudies.ts'
import {cafeChair,cafeRow,lime,notice,softSeat,vend} from './west-furnish.ts'
import {cream,iron,pi,half,trim,brick} from './west-shell.ts'
import {cup} from './furniture.ts'
import type {Room} from './room.ts'
import {surface} from './things/reach-and-press/surfaces.ts'

const aqua=0x39808a,teal=0x225f6c,rust=0xae4c3e,red=0x953c36,lemon=0xedcc7b
const smoke=0x424042,creamTile=0xe2d4b3

function cafeTable(r:Room,x:number,z:number){
  const m=r.m
  const finishRoundCafe=tableGroup(r,'roundCafe',x,z,0,1.234,1.234,.77)
  m.post(x,.012,z,.038,.337,iron,12,.337,STEEL)
  m.post(x,.036,z,.682,.061,trim,8,.061,STEEL)
  m.post(x,.701,z,.062,.613,0xad9276,20,.616,WOOD)
  m.post(x,.755,z,.015,.617,0xf0e0cb,20)
  r.block(x,z,1.163,1.163,0,.771,false)
  for(let j=0;j<4;j++){
    const a=j*half+.306
    cafeChair(r,...local(x,z,a,0,-.824),a,smoke)
  }
  if(r.rnd()<.5)cup(m,x,.77,z+.267)
  finishRoundCafe()
}

// A round island directly below the 'Smoothies / Salads' light well.
// The same sweep forms the plinth, food guard and overhead fascia.
function ellipse(m:Batch,x:number,z:number,u:number,v:number,y:number,h:number,col:number,kind=0){
  m.frame(x,y,z,0,()=>{
    const n=32
    for(let i=0;i<n;i++){
      const a=i*2*pi/n,b=(i+1)*2*pi/n
      const ax=u*Math.cos(a),az=v*Math.sin(a),bx=u*Math.cos(b),bz=v*Math.sin(b)
      m.quad([bx,0,bz],[ax,0,az],[ax,h,az],[bx,h,bz],col,kind)
      m.tri([0,h,0],[bx,h,bz],[ax,h,az],col,kind)
      m.tri([0,0,0],[ax,0,az],[bx,0,bz],col,kind)
    }
  })
}
function salad(r:Room,x:number,z:number){
  const m=r.m
  ellipse(m,x,z,2.127,1.316,.013,.186,iron,STEEL)
  ellipse(m,x,z,2.145,1.342,.16,.794,0xb7814d,WOOD)
  ellipse(m,x,z,2.258,1.448,.924,.094,0x666057,STONE)
  ellipse(m,x,z,2.826,2.054,2.622,.394,0xe7d8ac)
  ellipse(m,x,z,2.388,1.624,2.594,.035,0xffefc4,LIGHT)
  m.frame(x,0,z,0,()=>{
    for(let j=-3;j<=3;j++){
      const u=j*.471,v=(1-Math.abs(j)*.118)*.721
      for(let i=-1;i<=1;i++){
        m.box(u,1.027,v*i,.424,.056,.456,trim,STEEL)
        m.box(u,1.063,v*i,.382,.026,.398,[0xa32d2b,0x82a855,0xf8bc50,0x556a34,0xd68252][(j+i+9)%5])
      }
    }
    for(const k of [-1,1]){
      m.box(0,1.609,k*.999,3.479,.041,.312,trim,STEEL)
      m.box(0,1.58,k*.986,3.371,.025,.197,0xffeabe,LIGHT)
      r.glass.face(...m.world(0,1.347,k*1.086),3.472,.46,0x9ecfd1)
      for(const s of [-1,1])m.post(s*1.679,1.018,k*.848,.587,.024,trim,9,.024,STEEL)
    }
    r.label('Smoothies',0,2.83,2.066,1.964,.333,0,0xe7d8ac,iron)
    r.label('Salads',2.839,2.834,0,1.344,.341,half,0xe7d8ac,iron)
  })
  r.block(x,z,3.87,2.514,0,1.587)
  const control=r.counter(words('city-rev-dining.counter.make-a-salad'),x+2.274,z-.16,'bowl')
  // The stone rim curves, so it has no square of worktop to find.
  surface(r,control,x+2.13,1.018,z-.16,half,.12,.12,{flat:true})
  r.counter(words('city-rev-dining.counter.pour-a-smoothie'),x-.411,z+1.736,'drink')
}
function beverages(r:Room){
  const m=r.m
  m.frame(7.751,0,-4.083,-half,()=>{
    const w=8.223
    m.box(0,.488,0,w,.966,.893,0x6e402e,WOOD)
    m.box(0,.991,0,w+.059,.082,1.016,iron,STONE)
    m.box(0,1.927,-.473,w,1.814,.094,0xe3d9c8,TILE)
    m.box(0,2.747,0,w,.526,1.109,0xe9dcb6)
    for(const s of [-1,1]){
      r.label(s<0?'Hot beverages':'Cold beverages',s*1.971,2.748,.56,2.474,.329,0,0xe9dcb6,iron)
      m.post(s*2.242,2.457,.29,.061,.173,0xffe6b6,10,.171,LIGHT)
    }
    for(let i=0;i<3;i++){
      const u=1.073+i*1.024
      m.box(u,1.693,.063,.998,1.318,.836,iron,STEEL)
      m.face(u,1.695,.489,.883,1.181,0x638085,GLASS)
      for(let j=0;j<4;j++){
        m.box(u,1.164+j*.284,.501,.883,.039,.083,trim)
        for(let k=-2;k<=2;k++)m.box(u+k*.149,1.271+j*.284,.5,.112,.173,.041,[0xa7c1c3,0xbd3a34,0x5366b0,0xcba456][j])
      }
    }
    for(let j=0;j<4;j++){
      const u=-3.484+j*.776
      m.box(u,1.389,-.077,.636,.708,.561,j%2?iron:trim,STEEL)
      m.box(u,1.359,.218,.569,.47,.083,iron)
      m.box(u,1.166,.346,.558,.057,.364,trim,STEEL)
      m.box(u,1.67,.217,.393,.116,.042,0xb98a49)
      for(const k of [-1,1])m.post(u+k*.092,1.423,.307,.11,.032,trim,7)
    }
  })
  r.block(7.751,-4.083,8.223,.99,-half,1.853)
  r.counter(words('city-rev-dining.counter.pour-hot-coffee'),6.944,-6.617,'coffee')
  r.counter(words('city-rev-dining.counter.get-a-cold-drink'),6.924,-1.981,'drink')
}
export function revelation(r:Room){
  const m=r.m
  r.zone('REVelation',-3.144,-5.063,22.809,16.228)
  m.horizontal(-2.549,.013,-4.835,21.88,14.899,0xe4d8bf,TILE)
  for(const [x,w,title,product,prompt] of [
    [-9.654,6.884,'Grill','burger',boardText('city.counter.order-a-burger')],
    [-2.349,7.598,'Hot entrées','meal',boardText('city.counter.choose-a-hot-entr-e')],
    [4.481,5.892,'Soup','bowl',boardText('city.counter.get-a-bowl-of-soup')]
  ] as const){
    foodBar(r,x,-9.56,0,w,title,prompt,product,product==='burger'?red:teal,3.55)
  }
  salad(r,-2.37,-4.414)
  beverages(r)
  for(let j=0;j<3;j++){
    const x=-11.51+j*3.562
    m.box(x,.497,-4.047,1.518,.962,.839,0x81563b,WOOD)
    m.box(x,1.015,-4.047,1.692,.086,1.008,trim,STEEL)
    for(let k=-2;k<=2;k++){
      m.post(x+k*.248,1.06,-4.302,.218,.082,0xe4dfb8,9)
      m.box(x+k*.269,1.113,-3.821,.216,.115,.309,[0x52825d,0xb07833,0x974c35][j])
    }
    m.post(x,2.417,-4.047,.809,.146,0xfff3d8,10,.146,LIGHT)
    m.post(x,3.18,-4.047,.098,.606,rust,15)
    r.block(x,-4.047,1.698,1.029,0,1.374)
  }
  r.counter(words('city-rev-dining.counter.pick-up-a-snack'),-8.439,-3.44,'snack')
  for(const x of [-9.862,-1.145]){
    m.box(x,.501,1.16,3.577,1.022,.82,0x763828,WOOD)
    m.box(x,1.037,1.16,3.762,.07,.953,iron,STONE)
    m.box(x,2.734,1.176,3.876,.481,1.105,aqua)
    r.label('REVelation',x,2.734,1.737,2.397,.391,0,aqua,cream)
    r.block(x,1.16,3.826,.953,0,1.401)
    r.prop('display',x+.417,1.198,pi,1.073)
    r.patron('counter',x-.839,.277,0)
  }
}

export function revDining(r:Room){
  const m=r.m
  r.zone('Dining hall',-1.891,12.674,20.72,20.12)
  for(const [x,z,w,d] of [[-2.435,6.437,21.82,7.479],[-.13,14.923,19.933,9.12],[.799,21.716,15.192,4.431]]){
    m.horizontal(x,.012,z,w,d,creamTile)
  }
  for(const [x,z,n] of [[-9.831,6.933,2],[.692,5.978,2],[-6.703,14.632,2],[.481,14.521,2],[-3.253,20.556,1]]){
    ellipse(m,x,z,2.276,n===1?1.746:3.325,.013,.004,0x5b8b91)
    if(n===1)cafeTable(r,x,z)
    else for(const k of [-1,1])cafeTable(r,x,z+k*1.52)
    ellipse(m,x, z,2.222,1.271,3.137,.094,rust)
    ellipse(m,x, z,2.124,1.146,3.101,.039,0xffefd0,LIGHT)
  }
  m.horizontal(5.206,.013,12.934,4.618,18.653,0x617b7b)
  for(const x of [-4.238,4.269])for(const z of [3.863,12.106,19.432]){
    r.column(x,z,red,.476,true)
    m.post(x,2.764,z,.556,.589,rust,18,.731)
  }
  cafeRow(r,-4.409,7.079,half,4,0xdab583,smoke)
  cafeRow(r,5.765,5.387,0,3,0xd6ad7c,smoke)
  cafeRow(r,5.997,9.018,0,3,0xd6ad7c,smoke)
  cafeRow(r,5.997,14.854,0,3,0xd6ad7c,smoke)
  cafeRow(r,5.818,17.83,0,3,0xd6ad7c,smoke)
  cafeRow(r,1.758,20.704,0,4,0xdd7a64,smoke)
  for(const [x,z] of [[-9.49,18.498],[-12.548,10.641]])r.plant(x,z)
  for(const x of [-11.332,-7.631,-3.032,1.793,6.449])for(const z of [3.538,10.383,18.098]){
    if(x< -10&&z>12)continue
    m.post(x,3.261,z,.049,.132,0xfff2ce,10,.132,LIGHT)
  }
}

export function revGames(r:Room){
  const m=r.m
  r.zone('Games lounge',2.433,28.426,12.483,10.412)
  m.horizontal(2.342,.011,28.893,12.379,9.792,lemon)
  m.horizontal(-5.249,.011,25.007,3.489,2.654,lemon)
  // Teal floor lines and coloured floating panels run in opposite
  // directions through the billiards and table tennis bays.
  for(const [x,z,w,d] of [[-.598,28.637,4.56,7.115],[4.135,26.699,4.554,4.502],[4.461,31.499,5.697,4.294]]){
    for(const k of [-1,1]){
      m.horizontal(x+k*w*.5,.019,z,.214,d+.198,teal)
      m.horizontal(x,.019,z+k*d*.5,w,.209,teal)
    }
  }
  m.box(2.254,3.275,28.874,12.554,.197,9.678,0x423739,SLATS)
  for(let k=0;k<7;k++){
    m.box(-3.268+1.872*k,3.152,28.856,.052,.089,9.612,0xe2b85a,STEEL)
    m.box(2.282,3.146,24.446+k*1.533,12.351,.068,.046,0xe2b85a,STEEL)
  }
  for(const [u,v,c] of [[-.847,25.645,rust],[2.976,25.444,teal],[6.918,25.768,lemon],[4.349,29.793,0x7f352c],[-1.654,29.971,aqua]]){
    m.box(u,2.872,v,3.818,.207,3.228,c)
    for(const k of [-1,1])m.post(u+k,2.749,v,.046,.148,0xffedb3,9,.141,LIGHT)
  }
  for(const x of [-2.876,.353,4.719,7.416])m.post(x,2.936,32.203,.118,.293,0xfff1c3,10,.292,LIGHT)
  poolTable(r,4.272,31.412,half,true)
  pingPong(r,3.864,26.752)
  r.column(-.884,27.001,brick,.57)
  for(const x of [-2.903,-1.856,-.798,.232])softSeat(r,x,32.966,pi,0x5a9696)
  for(const z of [28.338,29.666])softSeat(r,-3.574,z,half,lime)
  vend(r,8.066,28.937,-half)
  notice(r,-3.991,31.736,2.194,half,'RESIDENCE LIFE')
  m.box(8.736,1.654,29.429,.182,3.31,5.087,red)
  for(const x of [8.624,8.847])for(let j=0;j<4;j++)m.box(x,1.458,27.672+j*1.227,.037,1.756,.173,0xe7d9b8,GLASS)
  m.box(8.742,2.964,29.477,.397,.284,5.25,aqua)
  r.block(8.734,29.431,.201,5.125,0,3.305)
}
