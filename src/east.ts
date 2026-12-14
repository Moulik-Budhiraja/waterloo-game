import {Batch,BOARD,BRICK,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {cup,pi,half,ink,ivory,mahogany,oak,silver,teal} from './furniture.ts'
import {local,random,type Pt} from './geo.ts'
import {down,illustration,pans,vent,GRANITE,LINO,beverage,clamshells} from './takeout.ts'
import {service,dining,banquette,pastryCase} from './foodrow.ts'
import {shopShell,black,white,grey,graphite,brown,gridLights,pipe,upright,tapware,board} from './shoproom.ts'
import {dark,blond,pebble,walnut,terracotta,cream,denim,sideChair,dinerTable,ledge,serving,type Style} from './dining.ts'
import type {Room} from './room.ts'
// Nuri Village, the two storefronts shared by units 7 and 8.
function griddle(m:Batch,x:number,z:number){
  m.box(x,.754,z,.59,.017,.438,0x73777a,STEEL)
  for(const u of [-1,1]){
    m.box(x+u*.268,.762,z,.016,.007,.414,0x494b4b,STEEL)
    m.post(x+u*.278,.767,z,.011,.011,black,7)
  }
  for(let j=0;j<6;j++)m.post(x,.765+.002*j,z,.003,.208-j*.013,[0xc0bfbc,0x363a3b,0x6e7273,0x999b9c,0x393939,0x646669][j],24)
  m.post(x,.776,z,.008,.022,0x232322,9)
}
function grillTable(r:Room,x:number,z:number,size:number,seat:number,a=0,who=0,bench=false){
  const {m}=r,w=size===2?.943:size===4?1.55:2.336
  dinerTable(r,x,z,a,{seat,top:0xe0b66d,legs:size===2?0xc99961:black,back:'tub',dish:'soup',detail:'none'},w,.829,size/2,who,bench?-1:0)
  m.frame(x,0,z,a,()=>{
    for(const s of [-1,1]) {
      m.box(0,.672,s*.357,w-.034,.046,.041,black)
      for(const t of [-1,1])m.box((w/2-.089)*t,.363,s*.357,.037,.724,.037,black)
    }
    if(size===6){
      griddle(m,-.557,0);griddle(m,.557,0)
    }else griddle(m,0,0)
  })
}

function roofTiles(m:Batch,u:number,mid:number,w:number,span:number){
  m.frame(u,0,mid,-half,()=>{
    const n=Math.ceil(span/.12)
    const d=span/n
    m.box(0,2.546,-2.001,span,.153,.181,0x2d2924,WOOD)
    m.box(0,2.376,-.409,span,.103,.137,0x3f3328,WOOD)
    m.box(0,2.619,-1.095,span,.089,.066,0x46362a)
    for(let j=0;j<n;j++){
      const x=d*(j+.5)-span*.5
      const point=(x:number,f:number):V=>[x,2.928-.521*f+.057*f*f,-w-.142+w*f]
      if(j%3===0)m.tube([x,2.801,-w-.099],[x,2.308,-.188],.051,.044,0x604833,6,WOOD)
      const c=tint(0x393634,.702+.683*Math.abs(Math.cos(j*7.179)))
      m.quad(point(x-d*.55,0),point(x+d*.55,0),point(x+d*.55,1),point(x-d*.55,1),c,STONE)
      m.quad(point(x-d*.55,1),point(x+d*.55,1),point(x+d*.55,0),point(x-d*.55,0),0x393028,WOOD)
      m.tube(point(x,0),point(x,1),.046,.054,c,7,STONE)
      const tip=point(x,1)
      m.tube(tip,point(x,1.018),.061,.057,c,10,STONE)
    }
  })
}
export function nuri(r:Room){
  const {m}=r,h=3.635,back=-4.729
  const {left,right,w,front,span,z}=shopShell(r,h,back,0xb9ae9f,TILE,0xebe8df,0xf4f0e9,PLASTER)
  m.face(left+.098,1.836,z,span-.023,h,0x373435,PLASTER,half)
  m.face(.095,1.809,back+.103,w-.203,h-.026,0x8fa894,PLASTER)
  m.face(-2,1.086,back+.11,1.132,2.174,0x8e9c9c,STEEL)
  m.box(-1.583,1.036,back+.147,.173,.054,.091,silver,STEEL)
  m.box(1.718,1.105,back+.182,1.078,2.207,.123,0x718283,STEEL)
  // Slatted eave, canopy posts and buttoned scarlet banquette.
  const wood=0x302821
  roofTiles(m,left+2.28,2.094,1.995,11.802)
  banquette(r,left+.431,2.131,11.527,half,0x9c1b29,0xb42129,0x45211b)
  for(let j=0;j<11;j++){
    const v=7.433-j*1.052
    m.box(left+.305,.893,v,.224,.646,1.039,0xbb202b,UPHOLSTERY)
    for(let i=0;i<3;i++){
      m.tube([left+.416,.92,v-.321+i*.323],[left+.433,.92,v-.321+i*.323],.022,.012,0x831421,7)
    }
  }
  for(let j=0;j<4;j++){
    const v=-3.412+3.417*j
    m.box(left+1.964,1.193,v,.091,2.387,.088,wood,WOOD)
    r.block(left+1.964,v,.092,.089,0,2.36,true)
  }
  for(let j=0;j<7;j++){
    const v=-2.629+j*1.588
    grillTable(r,left+1.115,v,4,0x282527,half,[0,9,1,0,6,0,8][j],true)
    const u=left+1.15
    m.post(u,2.019,v,.457,.009,black,6)
    m.post(u,1.947,v,.159,.084,0x323235,10)
    m.post(u,1.749,v,.199,.167,0x302d2b,13,.082)
    m.post(u,1.738,v,.012,.147,0xffdba9,14,.146,LIGHT)
    if(j!==1&&j!==5)board(r,'Nuri print '+(j%3),left+.158,1.839,v,.328,.478,half,j%2?walnut:ivory)
  }
  for(let j=0;j<2;j++)grillTable(r,-.208,4.16+j*1.877,6,0x776d6a,0,j===0?18:1)
  for(let i=0;i<2;i++)for(let j=0;j<3;j++){
    grillTable(r,-.889+1.604*i,-2.771+j*1.994,2,0x55887f,0,[0,0,3,0,2,0][i*3+j])
  }
  // Loose seating by the window and against the back wall.
  ledge(r,-.343,front-.403,pi,4.536,6,{top:0x59473e,seat:0x2e2926,height:.757,back:'tub',dish:'soup'})
  const u=2.861,v=-.297,len=6.692
  m.box(right-.413,.508,v,.691,1.004,len,brown,BOARD)
  m.box(right-.456,1.057,v,.776,.074,len,white,35)
  for(let j=0;j<3;j++){
    m.box(right-.36,1.355+j*.44,v,.516,.046,len,black)
    for(let i=0;i<26;i++){
      const c=[0x825830,0x35352c,0xdcd0b7,0x435e38,0xe4dfcb][(i%5+j)%5]
      m.box(right-.442,1.47+j*.441,v+(i-12.5)*.232,.226,.188,.196,c)
      m.face(right-.558,1.471+j*.441,v+(i-12.5)*.232,.159,.053,white,0,-half)
    }
  }
  service(r,u,v,len,-half,0x9a918b,0xeaebdf)
  for(let j=0;j<85;j++)m.box(u-.406,.471,v+(j-42)*.078,.043,.781,.039,0xbbbcba,STEEL)
  m.box(u-.463,.915,v,.046,.045,len,0xf6fffe,LIGHT)
  r.prop('register',u,-1.579,-half,1.024,.93)
  r.prop('espresso',right-.603,1.359,-half,1.084)
  r.patron('counter',3.569,-1.823,-half)
  for(let j=0;j<3;j++){
    const vz=v+(j-1)*2.202
    m.post(3.171,2.496,vz,h-2.497,.032,black,6)
    board(r,j===1?'Forecast':'Nuri menu',3.172,2.274,vz,1.165,.692,-half,graphite)
    clamshells(m,u,1.013,vz,12)
    m.box(2.884,1.186,vz+.373,.087,.386,.224,ivory)
  }
  beverage(r,right-.536,3.942,-half,2)
  pastryCase(r,2.944,3.675,1.191,-half)
  r.wall([2.598,-4.716],[2.598,-3.611])
  r.wall([2.537,4.133],[4.394,4.133],.097,1.033,false)
  m.box(.0,3.244,-4.066,w,.562,1.209,white,PLASTER)
  for(let j=0;j<4;j++){
    const v=-3.43+j*3.186
    pipe(m,[-2.235,3.328,v],[right-.108,3.328,v],.118,0xf2f3eb)
    for(const x of [-1.583,1.171,3.42]){
      m.post(x,3.074,v,.331,.125,0xded9d1,10,.117)
      m.post(x,3.018,v,.063,.177,white,12,.136)
      m.post(x,3.008,v,.022,.134,0x858781,12)
      for(let k=0;k<3;k++)m.post(x,3.004-.009*k,v,.005,.106-k*.028,k%2?0x91938f:white,11)
    }
  }
  gridLights(r,1.112,z,7.779,span,4,6,0xfff8e6)
  r.plant(1.444,7.743,false,.977)
  r.patron('browse',2.059,.324,half)
}

function shinwaLight(m:Batch,x:number,z:number,h:number,red=true){
  m.post(x,2.041,z,h-2.026,.009,ink,6)
  m.post(x,2.042,z,.164,.092,red?0xbe1626:0xffd4bb,16,.067,PAINT)
  m.post(x,1.936,z,.118,.073,red?0xff263d:0xffdab4,16,.092,LIGHT)
  m.post(x,1.928,z,.024,.066,0xfff5df,16,.073,LIGHT)
}
function chandelier(m:Batch,x:number,z:number,h:number){
  m.post(x,h-1.322,z,1.32,.021,0x996c40)
  for(let i=0;i<9;i++)m.frame(x,h-1.31,z,pi*2*i/9,()=>{
    const brass=0xa07848
    m.tube([0,0,0],[.237,-.16,0],.017,.023,brass,7,STEEL)
    m.tube([.237,-.16,0],[.346,.061,0],.023,.017,brass,7,STEEL)
    m.post(.346,.045,0,.05,.079,brass,10,.111)
    m.post(.346,.095,0,.11,.063,0xffeace,10,.05,LIGHT)
    m.post(.251,-.297,0,.141,.017,0xfff4dc,7,.047,STEEL)
  })
}
export function shinwa(r:Room){
  const {m}=r,back=-4.982,h=3.841,berry=0x8b2730,rust=0xab4939
  const {left,right,w,z,span,front}=shopShell(r,h,back,0x97867b,TILE,rust,ivory,PLASTER)
  const plain:Style={seat:0x251b17,legs:0x21191a,top:0x51312a,edge:0x28191b,back:'ladder',detail:'sauce',dish:'grill'}
  m.box(0,h-.014,z,5.596,.027,10.356,0x9cacc3,PLASTER)
  for(let s of [-1,1]){
    m.box(s*(w*.5-1.061),h-.326,z,2.126,.646,span,0xece3dd,PLASTER)
    m.box(s*2.888,h-.611,z,.139,.111,span,0x623229,WOOD)
    m.box(0,h-.326,z+s*5.746,5.781,.648,1.178,ivory,PLASTER)
    m.box(0,h-.623,z+s*5.108,5.777,.098,.111,0x623229,WOOD)
    for(let j=0;j<10;j++)down(m,s*3.372,z+(j-4.5)*1.301,h-.655,.068,0xffebdd)
    m.box(s*(w*.5-.116),.589,z,.068,1.118,span-.127,0xb5a48d,TILE)
  }
  for(const x of [-1.561,1.561])for(const v of [-3.722,7.728])down(m,x,v,h-.664)
  chandelier(m,0,3.692,h);chandelier(m,-.894,-1.049,h)
  m.box(left+.126,2.184,2.66,.067,2.038,11.834,0xe9dfd7,PLASTER)
  for(let s of [-1,1])for(let j=0;j<9;j++){
    const v=2.561+s*(3.646+(j-4)*.116)
    for(let t=0;t<6;t++)m.box(left+.17,1.479+.138*j,v+.348*(t-2.5),.052,.136,.344,tint([0xd0beac,0xb9a38f,0xd6c6b3,0xc6a682][(j*3+t)%4],.972+r.rnd()*.05),STONE)
  }
  illustration(r,'Shinwa characters',left+.216,2.222,2.473,2.747,1.045,half)
  // The ladder-back seats under the frosted panes are a waiting bench, separate from the dining room.
  for(let i=0;i<7;i++){
    const u=-2.492+.558*i
    m.frame(u,0,8.422,pi,()=>sideChair(m,plain,.753))
    if(i===4)r.patron('seated',u,8.422,pi)
    else r.seat(u,8.422,pi)
  }
  r.block(-.818,8.415,3.905,.554,0,.947)
  r.plant(3.737,8.507,true,.788)
  const grape=0x651b24
  for(let i=0;i<4;i++){
    const v=6.807-2.427*i,x=left+1.017
    for(let s of [-1,1])banquette(r,x,v+s*.743,1.73,s===1?pi:0,berry,grape,berry)
    dinerTable(r,x,v,0,plain,1.599,.908,2,[0,12,1,6][i],2)
    shinwaLight(m,x,v,3.19)
  }
  for(let i=0;i<4;i++){
    const v=6.421-2.226*i
    dinerTable(r,.211,v,0,plain,1.446,.799,2,[6,0,3,0][i])
    if(i<3){
      dinerTable(r,3.494,v-.015,0,plain,1.638,.875,2,[0,7,0][i])
      shinwaLight(m,3.49,v-.015,3.186,false)
    }
  }
  // Return wall and the pass behind the host stand.
  m.box((right+2.642)*.5,1.635,-1.219,right-2.642,3.27,.147,rust,PLASTER)
  m.box((right+2.642)*.5,.529,-1.126,right-2.642,1.059,.057,0xb5a28b,TILE)
  r.wall([2.662,-1.201],[right,-1.201])
  board(r,'Shinwa menu',(right+2.642)*.5,2.113,-1.079,1.426,.796)
  service(r,-1.302,-2.424,4.159,0,0xac7551,0x533122)
  m.box(-1.296,.511,-2.025,4.158,.723,.041,0xc6906b,SLATS)
  r.prop('register',-1.77,-2.337,.062,.981)
  r.patron('counter',-1.487,-3.411,-.128)
  m.box(-1.318,1.291,-4.562,2.347,2.58,.437,0x76503c,BOARD)
  for(let i=0;i<4;i++){
    const y=1.03+i*.363
    m.box(-1.341,y,-4.321,2.322,.036,.216,white)
    for(let j=0;j<9;j++){
      const x=-2.282+.231*j
      m.post(x,y+.019,-4.287,.125,.053,ivory,10,.107)
      m.post(x,y+.107,-4.287,.023,.102,white,10,.111)
    }
  }
  for(let x of [-3.557,1.038])board(r,'Shinwa curtain',x,1.328,-4.721,1.382,2.464)
  beverage(r,-.113,-4.262,0,1,'Coca-Cola')
  r.wall([left,-2.461],[right,-2.461],.037,.916,false)
  m.box(left+.599,.484,-2.377,1.081,.968,.714,0x684330,BOARD)
  m.box(left+.599,1.02,-2.377,1.135,.119,.784,0x664137,WOOD)
  r.plant(4.127,-.492,false)
}
function roundedSeat(m:Batch,c:number){
  for(let x of [-.185,.185])for(let v of [-.149,.15])m.tube([x,.004,v],[x,.428,v],.027,.023,black,6)
  m.post(0,.409,0,.058,.253,c,14,.256,UPHOLSTERY)
  for(let i=0;i<13;i++){
    const f=(i-6)*.291
    const x=.264*Math.sin(f),z=-.254*Math.cos(f),h=.886-.105*(1-Math.cos(f))
    m.post(x,.421,z,h-.427,.014,black,6)
    if(i<12){
      const t=f+.291,u=.264*Math.sin(t),v=-.254*Math.cos(t),k=.886-.105*(1-Math.cos(t))
      m.tube([x,h,z],[u,k,v],.023,.023,black,6)
    }
  }
}
export function homeGarden(r:Room){
  const {m}=r,h=3.247,back=-4.618
  const {left,right,front,w,z}=shopShell(r,h,back,0xb39e8d,TILE,0xead4bc,0x762f2c,PLASTER)
  m.box(0,2.942,z,.526,.599,12.949,0x7e3433,PLASTER)
  for(let x of [-1.288,1.297]){
    m.box(x,3.189,2.588,.055,.069,11.461,silver,STEEL)
    for(let j=0;j<9;j++){
      const v=7.51-j*1.277
      m.post(x,2.978,v,.194,.029,silver,7)
      m.post(x,2.938,v,.091,.055,silver,9,.04,STEEL)
      m.post(x,2.921,v,.024,.051,0xffeed6,8,.054,LIGHT)
    }
  }
  gridLights(r,.284,-2.411,3.806,2.267,2,1,0xfffcf3,1)
  const style:Style={top:0xc98b4f,seat:0x471d28,legs:0x181919,detail:'none',dish:'soup'}
  for(let j=0;j<5;j++){
    const v=5.573-j*1.875,x=-1.481
    const seats=j===3?1:2
    dinerTable(r,x,v,0,style,seats===1?.907:1.454,.824,seats,[0,6,0,2,0][j],2)
    for(const a of [-1,1])for(let i=0;i<seats;i++)m.frame(x+(i-(seats-1)*.5)*.697,0,v+a*.613,a<0?0:pi,()=>roundedSeat(m,style.seat))
    if(j%2===0)board(r,'Taiwan '+(j%3),left+.163,1.887,v,1.116,.788,half,0x956445)
  }
  for(let j=0;j<2;j++){
    const v=5.401-j*1.858
    dinerTable(r,1.461,v,0,style,1.333,.803,2,j===1?3:0,2)
    for(let s of [-1,1])for(let q of [-1,1])m.frame(1.461+q*.338,0,v+s*.607,s>0?pi:0,()=>roundedSeat(m,style.seat))
  }
  service(r,.868,.783,3.708,-half,0x81422c,0x916343)
  for(let j=0;j<5;j++){
    const v=-.732+j*.742
    m.box(.471,.544,v,.039,.666,.673,0x613620,BOARD)
    m.box(.445,.544,v,.025,.559,.588,0x8e5035,BOARD)
  }
  service(r,1.529,2.298,1.297,0,0x834b29,0x925b38)
  m.box(right-.228,.519,.411,.343,1.032,3.663,0x482c1e,BOARD)
  m.box(right-.334,1.038,.422,.568,.089,3.655,0x775236,WOOD)
  r.patron('counter',1.624,1.051,-half)
  r.prop('register',.844,1.371,-half,.981)
  tapware(m,2.077,1.102,-.335,1)
  for(let j=0;j<3;j++)board(r,'Taiwan '+j,right-.155,2.162,.488+(j-1)*1.186,1.021,.742,-half,0x623920)
  beverage(r,right-.556,-1.947,-half,1,'Pepsi')
  m.box(0,1.506,-3.778,w-.045,3.013,.163,0xd1ac8c,PLASTER)
  r.wall([left,-3.719],[right,-3.719])
  m.box(-1.463,1.066,-3.646,1.087,2.132,.078,0xb99d88,BOARD)
  m.box(-1.086,.907,-3.566,.096,.053,.121,silver)
  m.box(.68,1.536,-3.659,1.618,.827,.081,0x85634f,WOOD)
  m.box(.68,1.536,-3.599,1.531,.764,.036,0x99918b,STEEL)
  for(let i=0;i<3;i++)clamshells(m,2.132,1.087,.814+i*.29,4+i*2)
}

export function chungchun(r:Room){
  const {m}=r,h=3.313,orange=0xe96d19
  const {left,right,w}=shopShell(r,h,.21,0xd2cfca,TILE,0xf0ece4,ivory,PLASTER)
  m.box(0,2.894,2.162,w-.075,.796,.523,orange,PLASTER)
  m.box(0,2.72,2.441,w-.073,.491,.051,white)
  const menus=['Chungchun choices','Chungchun signatures','Chungchun drinks']
  for(let j=0;j<3;j++)board(r,menus[j],(j-1)*1.451,2.471,2.499,1.391,.776)
  m.box(0,1.011,.542,w-.233,2.022,.298,white,33)
  m.box(left+.725,1.049,.853,1.248,2.073,.133,0x393234)
  m.box(left+.725,1.074,.942,.967,1.867,.155,0x23262a)
  m.box(.816,.473,1.024,2.635,.944,.519,silver,STEEL)
  for(let j=0;j<2;j++){
    m.box(.374+j*1.121,1.293,1.049,.963,.567,.457,silver,STEEL)
    m.box(.374+j*1.121,1.289,1.303,.818,.429,.046,graphite)
    m.box(.374+j*1.121,1.469,1.342,.729,.041,.069,silver)
  }
  service(r,.494,3.215,w-.991,0,white,ivory)
  m.box(.302,.484,3.624,1.733,.731,.04,orange)
  illustration(r,'Chungchun box',.304,.537,3.649,.587,.484)
  r.prop('register',-.77,3.27,.058,.983)
  r.patron('counter',-.687,2.449,.062)
  r.patron('counter',1.436,1.949,-.52)
  m.box(.207,1.001,3.16,.484,.031,.201,0x83491c,WOOD)
  for(let j=0;j<6;j++){
    const x=.031+j*.078
    m.post(x,1.009,3.121,.29,.029,[0x983626,0xf29231,0xe7b336][j%3],7,.031)
    m.post(x,1.297,3.121,.058,.021,black,7,.009)
  }
  clamshells(m,1.235,.98,3.13,6)
  clamshells(m,1.588,.98,3.13,8)
  beverage(r,left+.595,3.237,0,1)
  m.box(left+.582,1.229,2.681,1.128,2.462,.224,orange)
  m.box(left+.578,2.354,3.194,1.121,.469,1.06,orange)
  r.wall([left,3.149],[right,3.149],.084,1.14,false)
  gridLights(r,.07,5.91,w,5.207,3,4)
  gridLights(r,.07,1.338,w,2.279,3,1,0xffffff,1,2.972)
  vent(m,.054,6.283,h)
  m.box(right-.193,1.052,5.998,.211,2.117,4.633,white,BOARD)
  m.box(right-.329,.984,5.784,.56,.065,3.816,0xc59556,WOOD)
  r.block(right-.338,5.784,.582,3.827)
  for(let j=0;j<4;j++)m.box(right-.382,1.12,4.558+j*.277,.177,.206,.171,j%2?grey:brown)
  for(let j=0;j<2;j++)board(r,menus[j+1],right-.352,1.995,5.988+j*.893,.853,1.23,-half,white)
  illustration(r,'Chungchun box',left+.129,2.072,5.752,1.635,1.154,half)
  m.box(left+.179,.124,5.932,.116,.241,4.123,orange)
  r.bench('bin',1.642,8.038)
}

export function subway(r:Room){
  const {m}=r,h=3.231,leaf=0x0b7540,yellow=0xe8bd19,tan=0xd0bf94
  const {w,left,right,z,span}=shopShell(r,h,-4.171,0xa8987d,TILE,0xebe6d9,white)
  gridLights(r,0,z,w-.714,span-.029,5,7,0xfffcf6)
  m.box(left+.167,1.361,z,.116,2.674,span-.091,0xe8ddc8,33)
  m.box(left+.21,.882,z,.075,1.714,span-.102,0xb6aa92,BOARD)
  m.box(left+.247,1.641,z,.055,.144,span-.143,leaf)
  for(let j=0;j<3;j++)board(r,'Fresh print '+j,left+.268,2.345,-1.68+j*3.744,1.491,1.117,half,white)
  m.box(right-.181,1.451,.781,.14,2.91,9.591,0xf8f4e7,33)
  m.box(right-.281,2.646,.283,.164,.711,8.569,leaf,PLASTER)
  m.box(right-.378,2.335,.283,.112,.087,8.569,yellow)
  const subs=['Sandwiches 0','Sandwiches 1','Sandwiches 2','Sandwiches 3','Sandwiches 4']
  serving(r,2.213,.566,-half,8.393,subs,0xc8b18c,0xcccac0,true)
  for(let j=0;j<20;j++){
    const u=2.211,v=.662+j*.171
    m.post(u,.987,v,.089,.035,[0x8b5734,0xe2b064,0xc9a879][j%3],8,.032)
  }
  r.wall([2.219,4.655],[right,4.655],.078,1.24,false)
  service(r,3.292,4.624,1.85,0,tan,white)
  m.box(2.213,1.342,4.547,.394,.651,.401,ink)
  m.box(2.039,1.331,4.562,.051,.461,.298,0x27676c)
  m.box(1.805,.546,.546,.049,.749,8.354,0xc1965e,SLATS)
  r.label('SUBWAY',1.768,.552,1.037,1.737,.529,-half,leaf,ivory,'shop')
  beverage(r,right-.524,5.557,-half,1,'Pepsi')
  r.prop('bin',right-.584,6.489);r.block(right-.584,6.489,.426,.433)
  m.box(.978,.513,-3.633,1.609,1.026,.719,0x91582e,BOARD)
  m.box(.978,1.04,-3.633,1.688,.087,.765,grey,STEEL)
  m.box(1.102,1.322,-3.584,1.157,.264,.466,black)
  r.label('BEVERAGES',1.103,1.329,-3.339,1.088,.216,0,leaf,white)
  r.block(.978,-3.617,1.724,.801,0,1.496)
  for(let j=0;j<6;j++)m.post(.73+.154*j,1.048,-3.346,.186,.043,black,7)
  const style:Style={back:'curve',top:0xd5b887,seat:0x57813b,legs:graphite,dish:'takeout',detail:'none'}
  banquette(r,left+.554,1.951,11.529,half,0x676049,0x372a21,0x745530)
  for(let j=0;j<7;j++){
    const v=-2.817+j*1.576
    dinerTable(r,left+1.287,v,half,style,1.343,.777,2,[0,6,0,0,9,0,1][j],-1)
    if(j%2===0)r.lamp(left+1.292,v,0xffedb2,.161,2.337)
  }
  for(let j=0;j<4;j++){
    const v=-2.364+j*2.277
    dinerTable(r,-1.243,v,0,{...style,seat:0xe8ac29},1.169,.779,2,[1,0,6,0][j])
  }
  ledge(r,.34,8.392,pi,1.783,2,style,0)
  r.divider(-1.389,-3.854,2.429,0,0xf5ebd5)
  m.box(-1.371,1.084,-3.742,1.05,2.161,.083,0x804a22,WOOD)
  m.box(-1.041,1.011,-3.649,.216,.038,.077,silver,STEEL)
}

export function chongqing(r:Room){
  const {m}=r,back=-3.789,h=3.156
  const {left,right,z,w,span}=shopShell(r,h,back,0xa49888,TILE,0xebe5de,white)
  gridLights(r,0,z,w,span,4,6,0xfffdf4,1)
  const wood=0x914b29,red=0x98231c
  const style:Style={back:'ladder',seat:0x39241f,legs:0x281d1c,top:wood,edge:0x51271d,dish:'soup',detail:'sauce'}
  for(let s of [-1,1]){
    m.box(s*(right-.168),.529,z,.137,1.058,span-.066,0x563122,BOARD)
    m.box(s*(right-.213),1.052,z,.198,.059,span-.136,brown)
    for(let j=0;j<3;j++){
      const v=1.523+j*2.756
      board(r,'Chongqing '+j,s*(right-.247),1.982,v,1.136,1.422,-half*s,0x562618)
    }
  }
  for(let j=0;j<4;j++){
    const v=.435+j*2.147
    if(j<3)dinerTable(r,-3.676,v,0,style,1.776,.846,2,[3,0,9,0][j])
    dinerTable(r,3.417,v,0,style,1.746,.843,2,[0,7,0,10][j])
    if(j!==0)dinerTable(r,.287,v-.175,0,style,1.743,.806,2,[0,4,0,1][j])
  }
  serving(r,.174,-1.351,0,6.342,['Chongqing 0','Chongqing 2','Chongqing 1'],0x874127,0x743d21)
  m.box(.159,.542,-.939,6.288,.673,.026,0x632e1f,SLATS)
  r.label('重庆味道',-.089,.566,-.917,1.497,.46,0,0x632e1f,0xf0d6a2)
  beverage(r,left+.923,-2.508,0,2)
  m.box(right-1.088,1.474,-3.184,1.991,2.951,.126,0x8a4f31,BOARD)
  r.wall([left,-1.352],[right,-1.358],.096,1.191,false)
  for(let x of [-2.503,1.682,4.097])vent(m,x,4.771,h)
  r.plant(-4.372,8.131)
}

export function dental(r:Room){
  const {m}=r,h=2.934,blue=0x41758b
  const {left,right,w,z,span}=shopShell(r,h,1.412,0xbab6ae,TILE,0xe6e0d4,0xf8f8ea)
  gridLights(r,0,z,w,span,2,4,0xfaffff,1)
  m.box((left-.468)/2,1.442,2.212,-.468-left,2.88,.168,0xf3f2ed)
  m.box(-1.551,1.071,2.384,1.14,2.142,.095,0xa07d54,WOOD)
  m.box(-1.886,1.016,2.45,.172,.041,.067,silver,STEEL)
  r.wall([left,2.221],[-.468,2.221])
  m.box(.819,.598,3.925,2.566,1.196,.538,0xa48764,WOOD)
  m.box(.817,1.219,3.925,2.625,.072,.712,0xbbb5af,GRANITE)
  m.box(-.334,.567,3.168,.277,1.135,1.123,0xad906d,WOOD)
  r.block(.821,3.922,2.642,.747,0,1.266)
  r.wall([-.334,2.192],[-.334,3.966],.115,1.177,false)
  r.prop('display',1.114,3.611,pi,.899,.871)
  m.box(.949,.87,3.392,2.634,.064,.698,ivory)
  r.patron('seated',1.13,2.58,.084)
  r.prop('chair-grey',1.132,2.604)
  r.label('Akkila Dental Clinic',.967,1.952,1.536,2.364,.455,0,blue,ivory)
  for(let j=0;j<5;j++){
    const v=4.91+j*.684
    r.prop('chair-grey',1.965,v,-half)
    r.block(1.965,v,.578,.584,0,.908)
    if(j===1)r.patron('seated',1.961,v,-half)
    else r.seat(1.965,v,-half)
  }
  for(let j=0;j<2;j++)board(r,'Waiting notice '+j,right-.168,1.826,5.74+1.22*j,.784,1.042,-half)
  r.plant(.386,8.132)
  r.bench('seat-blue',left+.596,4.059,half)
}
