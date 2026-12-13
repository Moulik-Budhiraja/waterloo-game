import {uChapel} from './west-united-plan.ts'
import {BRICK,CARPET,LIGHT,PANEL,SLATS,STEEL,STONE,WOOD} from './mesh.ts'
import type {Room} from './room.ts'
import {local} from './geo.ts'
import {projection} from './theatre.ts'
import {book} from './furniture.ts'
import {bookcase} from './field-guides.ts'
import {upright} from './west-music.ts'
import {half,iron,pi,trim,wood} from './west-shell.ts'
import {cafeRow,commonRoom,notice,panelLights,pendant,softSeat,writingBoard} from './west-furnish.ts'
import {deskLine,locked,partition,residenceDoors} from './west-college.ts'

const honey=0x97623d,umber=0x71412f,cranberry=0x712b33,mortar=0x947f6d,linen=0xe2d8c3

// The front desk is a curved wood counter tucked into a glazed office.
function reception(r:Room){
  const m=r.m,x=-3.834,z=-6.469,radius=2.928
  partition(r,[-2.291,-11.831],[-2.291,-2.385],linen)
  partition(r,[-2.291,-2.385],[1.008,-2.385],linen)
  locked(r,-2.402,-9.943,-half,'Office',honey)
  locked(r,-.713,-2.271,0,'Office',honey)
  m.box(-2.428,1.427,-6.534,.181,2.846,4.521,honey,WOOD)
  for(let k=0;k<5;k++)m.box(-2.691,.69+.379*k,-6.53,.398,.048,4.142,honey,WOOD)
  r.block(-2.591,-6.531,.589,4.345,0,2.267)
  for(let j=0;j<18;j++){
    const a=(j-8.5)*.109-half,p=local(x,z,a,0,radius)
    m.frame(p[0],0,p[1],a,()=>{
      m.box(0,.567,0,.351,1.111,.588,honey,WOOD)
      m.box(0,1.124,0,.377,.079,.845,0xd4b181,WOOD)
      m.box(0,.771,.367,.373,.079,.31,0x815238,WOOD)
      m.box(0,.076,.305,.364,.141,.057,umber)
      m.box(0,3.143,.114,.396,.495,.345,wood,WOOD)
      if(!(j%3))m.box(0,3.401,.111,.052,.542,.052,iron)
    })
    r.block(...p,.341,.916,a,1.201)
  }
  for(const k of [-1,1]){
    const v=z+2.451*k
    m.box(-5.413,1.989,v,.133,1.982,.143,honey,WOOD)
    m.box(-5.413,.557,v,.251,1.113,1.324,honey,WOOD)
    m.box(-5.413,1.124,v,.575,.076,1.347,0xd4b181,WOOD)
    r.block(-5.413,v,.568,1.312,0,2.968)
  }
  m.box(-6.984,3.137,z,.165,.491,3.587,wood,WOOD)
  r.label('Student & Guest Services',-7.073,3.137,z,3.354,.285,-half,wood)
  r.prop('display',-6.728,-6.52,half,1.175)
  r.patron('counter',-5.831,-6.534,-half)
  r.block(-5.831,-6.534,.441,.392,0,1.801,false)
  m.post(-6.624,1.153,-7.362,.458,.155,trim,12)
  m.post(-6.624,1.608,-7.362,.044,.157,iron,12)
  r.plant(-6.362,-4.416)
  notice(r,-10.558,-4.324,2.619,half,'United College')
  m.horizontal(-9.595,.012,-8.48,2.104,3.043,0x454440,CARPET)
  panelLights(r,-6.566,-6.175,2,3,4.323,3.688)
  r.zone('United College',-7.594,-6.275,8.573,12.524)
}

function alumni(r:Room){
  const m=r.m
  r.zone('Alumni Hall',9.241,5.989,16.456,13.582)
  m.horizontal(9.239,.011,5.924,16.237,13.535,0x8d8576,CARPET)
  partition(r,[1.032,-.947],[1.032,12.757],honey,WOOD)
  partition(r,[17.458,6.967],[17.458,12.757],honey,WOOD)
  for(const x of [5.114,13.303]){
    r.divider(x,12.757,8.194,0,honey,0,false,r.h,'201  Alumni Hall')
    for(const k of [-1,1]){
      m.box(x+1.033*k,1.192,12.833,.448,2.381,.104,umber,WOOD)
      m.box(x+1.033*k,1.474,12.89,.257,1.199,.036,0x58676d,STEEL)
    }
  }
  for(let row=0;row<6;row++)for(const x of [5.264,13.264])deskLine(r,x,1.941+row*1.835,0,10,.626)
  // Fieldstone chimney breast, fireplace and continuous timber mantel.
  m.box(9.126,1.841,-.738,9.48,3.692,.229,mortar,STONE)
  for(let j=0;j<9;j++)for(let i=0;i<15;i++){
    const x=4.839+i*.597+(j%2)*.252
    m.face(x,.206+j*.41,-.614,.568,.382,[0x927969,0x9c6a55,0xb3a287,0x8c837c,0x71645a][Math.floor(r.rnd()*5)],STONE)
  }
  m.box(9.265,2.917,-.488,10.105,.222,.35,honey,WOOD)
  m.box(9.241,.184,-.46,9.513,.276,.443,0x5a5652,STONE)
  r.block(9.213,-.489,9.691,.543,0,3.614)
  projection(r,9.224,-.271,0,4.826,1.695,2.163,'Alumni Hall',[16.838,-.333])
  m.box(16.838,1.318,-.723,.234,.287,.189,iron)
  m.face(16.838,1.319,-.617,.181,.211,0x889dad,LIGHT)
  upright(r,2.981,-.463,0)
  for(const x of [1.209,17.288])for(let j=0;j<4;j++){
    const z=1.112+j*3.047
    m.box(x,2.114,z,.157,2.873,1.532,0xb59478,SLATS)
    m.box(x,2.372,z,.182,.137,1.26,0xffefdc,LIGHT)
  }
  writingBoard(r,15.874,-.71,2.312,0)
  m.box(9.264,3.554,5.936,.113,.198,13.496,trim,STEEL)
  panelLights(r,9.327,5.918,4,4,3.861,3.115)
  for(let i=0;i<6;i++){
    const x=1.625+i*2.995
    m.box(x,3.2,11.703,.416,.389,.476,iron)
    m.face(x,3.198,11.452,.267,.227,0xfff0c6,LIGHT,pi)
  }
}

function jackman(r:Room){
  const m=r.m
  const x=-7.409,z=19.728
  r.zone('Jackman Reading Room',x,z,6.522,4.283)
  r.divider(x,17.458,6.637,pi,0x986d4d,-1.796,true,r.h,'Jackman Reading Room')
  partition(r,[-4.066,17.458],[-4.066,21.886],linen)
  partition(r,[-10.705,21.886],[-4.066,21.886],linen)
  m.horizontal(x,.016,z,6.539,4.347,0x7c6d56,CARPET)
  for(let j=0;j<19;j++){
    m.horizontal(x,.023,z+.138*(j-9),4.231,.138,[0x973f36,0xbb6153,0x7f8c8e,0xccaf77,0x5c5a47][j%5],CARPET)
  }
  for(const [u,v,w,a] of [[x,21.721,6.538,pi],[-4.186,z,4.067,-half],[-10.565,z,4.068,half]]){
    m.frame(u,0,v,a,()=>{
      m.box(0,.663,0,w,1.311,.127,umber,WOOD)
      m.box(0,1.318,.062,w,.069,.18,honey,WOOD)
      for(let i=0;i<Math.floor(w/.641);i++)m.box((i+.5)*.641-w*.5,.676,.076,.032,1.236,.061,0x5e402c)
      for(let j=0;j<3;j++){
        const u=(j-1)*w*.291
        m.box(u,1.994,.053,.769,.793,.094,0x574b36,WOOD)
        m.face(u,1.988,.105,.685,.717,[0xd08c56,0x425947,0x939f92][j])
        m.face(u,1.824,.111,.684,.379,[0x6d4e32,0x898849,0x6c7f88][j])
        m.face(u-.131,2.141,.116,.137,.148,0xeade9f)
      }
    })
  }
  r.shelf(x,21.354,2,pi,'lowStack')
  bookcase(r,x,21.354,pi,2.4,.603,[1])
  for(const k of [-1,1]){
    softSeat(r,x+2.191*k,20.673,pi+.43*k,0x34302d,1.133)
    softSeat(r,x+2.389*k,18.713,-k*half,0x35322f,1.029)
    r.block(x+2.855*k,19.684,.404,.404,0,1.859,false)
    m.post(x+2.855*k,0,19.684,.053,.192,iron,12)
    m.post(x+2.855*k,0,19.684,1.527,.022,iron,8)
    m.post(x+2.855*k,1.453,19.684,.344,.228,0xffecc2,12,.129,LIGHT)
  }
  book(m,x+.272,1.054,21.269,.318,cranberry)
  pendant(m,x,z,r.h,2.792,.251)
}

function east(r:Room){
  const m=r.m
  partition(r,[-12.013,21.921],[-12.013,27.943],linen)
  r.divider(-17.611,27.943,11.197,0,linen,2.625,true,r.h,'228')
  partition(r,[-23.197,21.917],[-23.197,27.943],linen)
  r.zone('Waterloo Indigenous Student Centre',-17.562,24.906,11.142,5.986)
  r.label('Waterloo Indigenous Student Centre',-18.218,2.461,28.025,4.446,.334,0,0x654831)
  m.horizontal(-17.627,.01,24.964,10.977,5.884,0xaf9478,CARPET)
  commonRoom(r,-19.313,25.236,0,cranberry)
  cafeRow(r,-15.251,24.676,0,2,0xdab086,0xacc3b0,true)
  writingBoard(r,-18.143,22.082,3.796,0)
  notice(r,-22.978,24.894,2.331,half,'Student Centre')
  panelLights(r,-17.56,24.963,3,2,3.628,3.224)
  partition(r,[-27.567,21.917],[-27.567,33.121],linen)
  locked(r,-27.452,29.083,half,'East Wing')
  r.m.box(-25.396,1.4,22.481,4.058,2.737,1.08,0x654c3c,WOOD)
  r.block(-25.393,22.485,4.093,1.1,0,2.774)
  r.m.box(-25.413,1.476,23.025,3.899,.924,.089,0x806854,SLATS)
  for(const z of [24.652,25.846,27.043])r.bench('carrel',-26.897,z,half)
  residenceDoors(r,-17.267,31.529,20.537,pi,6)
  r.divider(-4.213,25.431,8.419,pi,linen,1.782,true,r.h,'256')
  partition(r,[-8.421,25.431],[-8.421,29.521],linen)
  partition(r,[-8.421,29.521],[-.014,29.521],linen)
  writingBoard(r,-.124,27.42,2.794,-half)
  cafeRow(r,-4.835,27.473,0,5,0xc5ac83,0x4a4f5b,true)
  r.zone('UTD 256',-4.216,27.496,8.415,4.086)
  panelLights(r,-4.318,27.485,2,1,4.054,0)
  panelLights(r,-17.294,29.568,5,1,4.159,0)
  notice(r,-16.984,28.127,1.937,0,'Residence')
}

export function chapel(r:Room){
  const {m}=r
  m.slab(uChapel,r.h,linen,PANEL,[],true)
  m.box(20.032,5.587,19.777,8.896,3.928,.179,honey,WOOD)
  r.zone('Chapel',20.016,22.482,9.413,8.629)
  r.divider(20.038,19.777,8.892,pi,0x966043,0,false,r.h,'Chapel')
  m.post(20.024,.007,22.246,.044,4.712,0x89765c,32,4.712,CARPET)
  m.post(20.024,3.4,22.246,.21,2.761,0xa16b43,32,1.662,WOOD)
  m.post(20.024,3.348,22.246,.093,1.302,0xffecc3,24,1.302,LIGHT)
  for(let j=-5;j<=5;j++){
    const a=j*.392,p=local(20.024,22.246,a,0,3.537)
    r.prop('chair-wood',...p,a+pi)
    r.block(...p,.471,.481,a,.862,false)
  }
  m.post(20.024,.048,23.3,.704,.534,honey,16,.621,WOOD)
  m.post(20.024,.749,23.3,.052,.726,umber,16,.726,WOOD)
  r.block(20.024,23.3,1.164,1.164,0,.806,false)
}

export function unitedHall(r:Room){
  reception(r)
  alumni(r)
  jackman(r)
  const h=r.h
  r.h=2.743
  east(r)
  r.h=h
  r.divider(5.625,19.387,11.197,pi,linen,2.618,true,r.h,'220')
  r.zone('UTD 220',5.616,22.411,11.197,6.044)
  partition(r,[.032,19.365],[.032,25.435],linen)
  cafeRow(r,5.947,22.475,0,6,0xd7ac78,0x535964,true)
  writingBoard(r,.192,22.419,3.929,half)
  panelLights(r,5.517,22.414,3,2,3.527,3.342)
  partition(r,[-10.705,7.984],[-10.705,12.672],0x915641,BRICK)
  locked(r,-10.576,10.337,half,'')
  panelLights(r,12.558,14.321,6,1,3.688,0)
  panelLights(r,-3.585,12.319,3,2,3.869,4.667)
  panelLights(r,-2.227,18.578,1,3,0,3.152)
  panelLights(r,-1.841,5.426,1,3,0,4.136)
  for(const x of [-7.791,-5.506])r.m.box(x,3.399,7.124,.028,.61,.028,iron)
  r.m.box(-6.647,2.912,7.124,3.067,.424,.146,cranberry)
  r.label('Watson Student Centre',-6.647,2.919,7.206,2.876,.273,0,cranberry)
  r.label('GreenHouse',-6.647,2.919,7.043,1.963,.275,pi,cranberry)

  r.plant(10.533,24.454)
  r.plant(18.198,7.778)
  r.plant(-3.245,17.969)
  for(const v of [8.227,9.446,10.669])softSeat(r,18.156,v,half,0x683632)
  r.zone('United College',1.483,12.45,75.91,39.46)
}
