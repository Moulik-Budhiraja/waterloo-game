import {label as words,relabel} from './things/localized-text-system/city.ts'
// Nuri Village, 160 University W #7 and #8. Local dimensions from the five
// dining room views in tools/survey/photos/nuri.mjs. The left row is not
// evenly spaced. It narrows at the last post next to the kitchen door.
import {Batch,BOARD,GLASS,LIGHT,PAINT,PLASTER,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint,type V} from './mesh.ts'
import {assembly} from './city-counter.ts'
import {pi,half,ivory,silver} from './furniture.ts'
import {random} from './geo.ts'
import {beverage} from './takeout.ts'
import {service} from './foodrow.ts'
import {shopShell,black,white,graphite,gridLights,pipe,board} from './shoproom.ts'
import {dinerTable,ledge} from './dining.ts'
import type {Room} from './room.ts'

const oak=0xe9c585,timber=0x43332c,celadon=0x76aa9f,taupe=0x90847b
const wallRow=[8.03,5.757,4.085,2.391,.78,-.702,-1.907]
const posts=[-3.254,-.84,1.586,4.005,6.439,8.87]

function grill(m:Batch,x:number,z=0){
  m.box(x,.754,z,.538,.016,.394,0x929596,STEEL)
  for(const u of [-1,1]){
    m.box(x+u*.241,.763,z,.012,.006,.372,0x636564,STEEL)
    m.post(x+u*.254,.764,z,.007,.012,black,7)
  }
  for(let j=0;j<6;j++)m.post(x,.762+.002*j,z,.003,.188-j*.011,[0xc9c7c2,0x424140,0x8f9391,0xb0b1ae,0x686a68,0xa2a4a3][j],24)
  m.post(x,.773,z,.005,.019,0x262728,9)
}

// Seat coordinates, table edges and grill centres are separate controls.
// A pair of tables often shares chairs across the join.
function table(r:Room,x:number,z:number,w:number,d:number,pairs:number,seat:number,busy:number,along=false){
  const {m}=r,yaw=along?half:0
  dinerTable(r,x,z,yaw,{seat,top:oak,legs:seat===celadon?0xd9bb8d:black,back:'tub',dish:'soup',detail:'none'},w,d,pairs,busy,along?-1:0)
  m.frame(x,0,z,yaw,()=>{
    for(const s of [-1,1]){
      const v=s*(d/2-.063)
      m.box(0,.675,v,w-.038,.047,.039,black)
      for(const t of [-1,1])m.box((w/2-.081)*t,.363,v,.033,.721,.034,black)
    }
    if(pairs>=3){
      const dx=pairs===4?-.065:.094,spacing=pairs===4?1.186:.981
      m.box(0,.756,0,.003,.001,d,0xa18c69)
      for(const side of [-1,1])grill(m,dx+side*spacing/2)
    }else grill(m,0)
  })
}

// Seen edge-on from every table, the overlapping courses cast a fine
// line down the full length of the eave. The rafters have square cut ends.
function eave(m:Batch){
  const len=12.83,z0=-3.794,mid=z0+len/2,n=68
  m.box(-2.637,2.188,mid,.133,.191,len,0x4b382e,WOOD)
  m.box(-2.628,2.336,mid,.16,.07,len,0x312520,WOOD)
  m.box(-2.66,2.016,mid,.063,.032,len,0x896f54,WOOD)
  m.box(-4.391,2.759,mid,.184,.173,len,timber,WOOD)
  m.box(-3.61,2.497,mid,.152,.121,len,0x705443,WOOD)
  const rng=random(1407)
  const level=(t:number)=>2.293+.759*(.535*t+.465*t*t)
  function board(x0:number,y0:number,x1:number,y1:number,z:number,w:number,d:number,c:number){
    const corners=(x:number,y:number):V[]=>[[x,y,z-w/2],[x,y,z+w/2],[x,y-d,z+w/2],[x,y-d,z-w/2]]
    const a=corners(x0,y0),b=corners(x1,y1)
    m.quad(a[0],a[1],a[2],a[3],c,WOOD)
    m.quad(b[3],b[2],b[1],b[0],c,WOOD)
    for(let i=0;i<4;i++){
      const j=(i+1)%4
      m.quad(a[i],b[i],b[j],a[j],i===0?tint(c,.73):c,WOOD)
    }
  }
  for(let i=0;i<8;i++){
    const f=i/8,t=f+.13,x=-2.27-2.179*f
    board(x,level(f),-2.27-2.179*t,level(t)-.022,mid,len,.031,i%2?0x4a433d:0x5d554b)
    m.box(x+.003,level(f)-.02,mid,.016,.009,len,0xc2b196)
  }
  for(let i=0;i<n;i++){
    const z=z0+len*(i+.5)/n
    board(-2.308,2.25,-4.481,2.879,z,.12,.086,tint(0x886e54,.78+.51*rng()).getHex())
  }
  for(const v of posts){
    for(const u of [-2.621,-4.394])m.box(u,u< -3?2.657:2.106,v,.159,.062,.164,timber,WOOD)
    if(v<7)m.tube([-2.91,2.489,v],[-2.91,3.614,v],.009,.009,0x342f2c,5)
  }
}

function wallSeating(r:Room){
  const {m}=r
  eave(m)
  for(const z of posts){
    m.box(-2.63,1.103,z,.085,2.206,.089,timber,WOOD)
    m.box(-2.63,.058,z,.108,.115,.109,0x302926,STEEL)
    m.box(-2.63,2.071,z,.123,.074,.136,0x33271f,WOOD)
    r.block(-2.63,z,.092,.089,0,2.25,true)
  }
  // Upholstered bench in two runs with an open gap at the rear.
  for(const [v0,v1] of [[-2.736,-1.318],[-1.139,8.812]]){
    const len=v1-v0,z=(v0+v1)/2,n=Math.round(len/.953)
    m.box(-4.112,.219,z,.698,.438,len,0x382729,WOOD)
    r.block(-4.11,z,.702,len,0,1.149)
    for(let j=0;j<n;j++){
      const v=v0+len*(j+.5)/n,w=len/n-.011
      m.box(-4.086,.462,v,.674,.119,w,0xbd3134,UPHOLSTERY)
      m.box(-4.383,.804,v,.213,.655,w,0xd13039,UPHOLSTERY)
      m.tube([-4.384,1.112,v-w/2],[-4.384,1.112,v+w/2],.104,.104,0xc92b34,11,UPHOLSTERY)
      for(let i=0;i<4;i++)m.tube([-4.282,.923,v+(i-1.5)*w/4],[-4.26,.923,v+(i-1.5)*w/4],.028,.01,0x902027,8)
    }
  }
  for(const [i,v]of wallRow.entries()){
    const x=i===6?-3.282:-3.255
    table(r,x,v,i===5?.84:1.304,i<=1?.749:.798,i===5?1:2,0x29292c,[0,9,1,8,6,1,4][i],true)
    // Matte stepped pendant shades, not a shared strip light.
    const y=1.482+(i%2)*.017
    m.post(x,y+.188,v,.762,.008,black,6)
    m.post(x,y+.167,v,.127,.082,0x2a292b,14)
    m.post(x,y,v,.184,.163,0x39383c,16,.082)
    m.post(x,y-.008,v,.014,.158,0x212123,16)
    m.post(x,y-.009,v,.005,.143,0xfcd8a3,14,.144,LIGHT)
  }
  for(const [j,v]of [7.72,5.249,4.258,3.838,3.541,2.963,2.109,-.384,-1.374].entries()){
    const framed=j===5||j===6
    board(r,'Nuri print '+(j%3),-4.427,framed?1.985:1.906,v,framed?.485:.206,framed?.525:.308,half,framed?0xa77739:ivory)
  }
  for(const v of [-2.121,1.561,7.14]){
    m.box(-4.413,1.873,v,.094,.368,.128,0x332c25,WOOD)
    m.box(-4.304,1.844,v,.211,.047,.211,0x493c2c)
    m.post(-4.279,1.869,v,.204,.094,0xa78a58,9,.07,STEEL)
    m.post(-4.279,1.928,v,.104,.095,0xffda96,9,.081,LIGHT)
  }
}

function rearWall(r:Room){
  const {m}=r
  const z=-3.914
  m.face(0,1.801,z-.038,9.064,r.h,0xa3b6a9,PLASTER)
  for(const x of [-2.711,.846]){
    m.box(x,1.056,z-.006,1.033,2.159,.099,0x78898a,STEEL)
    m.box(x,1.074,z+.047,.951,2.097,.015,x<0?0x95a599:0x92a2a7,PAINT)
    for(const s of [-1,1])m.box(x+s*.501,1.081,z+.044,.053,2.163,.039,0xc6d2cf)
    m.box(x,2.147,z+.045,1.066,.051,.04,0xc5d1ce)
    m.box(x-.353,1.014,z+.089,.151,.041,.061,silver,STEEL)
    m.box(x-.408,1.013,z+.076,.055,.189,.048,silver,STEEL)
    if(x>0){
      m.box(x,2.364,z+.042,.491,.249,.169,0xeee9dd)
      r.label('EXIT',x,2.372,z+.134,.427,.208,0,0xb32228,0xfffbef)
    }
    r.label(x<0?'STAFF':'EXIT',x,1.692,z+.064,.263,.074,0,white,graphite)
  }
  // Water boiler and metal tray stand between the rear doors.
  m.box(-.533,.826,-3.48,1.633,.072,.633,silver,STEEL)
  for(const x of [-1.248,.212])for(const v of [-3.728,-3.223])m.box(x,.402,v,.047,.804,.046,silver,STEEL)
  r.block(-.532,-3.46,1.661,.72,0,1.884)
  for(const [j,x]of [-.898,-.236].entries()){
    m.box(x,1.355,-3.498,.614,.994,.571,0xadb2b2,STEEL)
    m.box(x,1.377,-3.191,.611,.917,.044,j===0?0x788589:0xcbd2d3,STEEL)
    m.box(x,1.759,-3.146,.566,.089,.047,0x293138)
    for(let i=0;i<3;i++)m.box(x+(i-1)*.092,1.757,-3.116,.052,.024,.016,i===0?0xc7251e:white,LIGHT)
    if(!j){
      m.box(x,1.287,-3.143,.574,.453,.098,0x343730)
      m.box(x,1.042,-3.06,.578,.048,.264,silver,STEEL)
      for(const side of [-1,1]){
        m.box(x+.123*side,1.461,-3.061,.065,.106,.095,side<0?0xc12b1d:0x1f5fa1)
        m.post(x+.123*side,1.343,-3.001,.113,.021,black,6)
      }
    }
  }
  r.prop('pot',-.32,-3.551,.87,1.866,.579)
  m.box(-1.249,.947,-3.361,.126,.173,.182,ivory)
  for(const [j,x]of [-3.87,-1.92,1.543].entries()){
    const y=1.571+j*.074
    m.box(x,y,z,.272,.327,.013,ivory)
    for(let k=0;k<6;k++)m.box(x,y+.076-k*.031,z+.011,.163-.017*(k%3),.008,.023,graphite)
  }
  const x=1.562,mid=-2.938
  for(const u of [-.243,.243])for(const v of [-.371,.371]){
    m.post(x+u,.071,mid+v,.886,.018,0x91989c,7,.017,STEEL)
    m.tube([x+u-.027,.057,mid+v],[x+u+.027,.057,mid+v],.052,.052,black,9)
  }
  for(let i=0;i<3;i++){
    const h=.167+i*.318
    m.box(x,h,mid,.511,.052,.849,0xa3afb1,STEEL)
    for(const v of [-.409,.409])m.box(x,h+.054,mid+v,.516,.088,.029,0x869496,STEEL)
    m.box(x,h+.078,mid,.323,.106,.492,i===2?0xadb4b2:silver,STEEL)
  }
  r.block(x,mid,.512,.836,0,.931)
}

// The rear shelving has two open tiers for bowls and glasses above a
// white base cabinet. The serving rail in front stops short of the cooler.
function rearCounter(r:Room){
  const {m}=r,x=4.127,z=.552,len=6.819
  const rng=random(5392)
  m.box(x,.468,z,.672,.921,len,white,BOARD)
  m.box(x-.021,.946,z,.731,.054,len,0xd3c7b3,STONE)
  for(let j=0;j<12;j++){
    const v=z+(j-5.5)*len/12
    m.box(3.782,.498,v,.046,.795,len/12-.009,0xf0eadf)
    m.box(3.739,.796,v-.161,.038,.023,.168,silver,STEEL)
    m.box(4.201,1.931,v-.269,.53,.866,.036,black)
  }
  for(let j=0;j<3;j++)m.box(4.192,1.496+j*.444,z,.541,.047,len,black)
  for(let i=0;i<12;i++){
    const v=z+(i-5.5)*len/12
    for(let j=0;j<2;j++)for(let k=-1;k<=1;k++){
      const h=1.523+j*.447,u=v+k*.146
      if(i%5===3&&j===1&&k<0)continue
      if(i%4===1){
        m.post(4.035,h,u,.223,.048,0x99aaa9,9,.068,STEEL)
        m.post(4.035,h+.202,u,.027,.071,white,9,.073)
      }else if(i%3===1&&k===0)m.box(4.069,h+.122,u,.201,.243,.137,0xa37a53,BOARD)
      else for(let n=0;n<3+rng()*5;n++)m.post(4.073,h+n*.024,u,.04,.052,i%5?ivory:graphite,9,.079)
    }
  }
  for(const v of [-1.096,.503]){
    m.box(4.053,.978,v,.391,.011,.521,graphite,STEEL)
    m.post(4.246,.974,v,.277,.021,silver,9)
    m.box(4.161,1.241,v,.21,.035,.037,silver,STEEL)
    m.post(4.071,1.189,v,.07,.018,silver)
  }
  r.prop('espresso',4.049,-1.857,-half,.978)
  for(let i=0;i<9;i++){
    const u=3.935+rng()*.242,v=1.296+i*.173
    m.post(u,.977,v,.219,.056,i%2?0x76472d:black,7,.048)
    m.box(u,1.236,v,.133,.081,.114,white)
  }
  for(let i=0;i<4;i++)m.box(4.176,2.759,z+(i-1.5)*len/4,.551,.651,len/4-.022,0xeee9dc,BOARD)
  r.block(x,z,.728,len,0,1.087)
  beverage(r,4.003,4.96,-half,2,'Nuri cooler')
}

function displayCase(r:Room){
  const {m}=r,x=2.046,z=4.948
  m.box(x,.375,z,.832,.732,1.036,black)
  for(let k=0;k<8;k++)m.box(x-.418,.148+k*.038,z,.026,.017,.952,0x525356,STEEL)
  m.box(x,.737,z,.878,.057,1.079,silver,STEEL)
  for(const v of [z-.515,z+.515]){
    m.box(x+.361,1.109,v,.056,.743,.049,graphite)
    m.tube([x-.396,.761,v],[x-.194,1.444,v],.021,.02,silver,7,STEEL)
    m.box(x-.038,1.424,v,.023,.159,.048,0xf9feff,LIGHT)
    r.glass.face(x+.058,1.088,v,.591,.649,0xacd2db,0,v<z?pi:0)
  }
  m.box(x+.094,1.447,z,.633,.097,1.073,black)
  for(let k=0;k<3;k++){
    m.box(x+.046,.819+k*.179,z,.594,.024,1.039,0xabbec3,STEEL)
    m.box(x-.25,.824+k*.179,z,.018,.023,1.013,0xe5faff,LIGHT)
    for(let j=0;j<5-k;j++){
      const v=z+(j-2)*.19
      m.box(x+.053,.878+k*.179,v,.314,.093,.164,k?0xefd9a8:0xa46a31)
      m.box(x-.104,.887+k*.179,v,.031,.061,.094,ivory)
    }
  }
  r.glass.quad([x-.411,.765,z-.509],[x-.411,.765,z+.509],[x-.197,1.39,z+.509],[x-.197,1.39,z-.509],0xbee3f4,GLASS)
  r.block(x,z,.892,1.087,0,1.446)
}

function counter(r:Room){
  const {m}=r,x=2.066,z=.97,len=6.828
  rearCounter(r)
  service(r,x,z,len,-half,0xc3c8c6,0xf0ece6)
  for(let j=0;j<133;j++)m.box(x-.417,.491,z+(j-66)*.051,.041,.873,.021,0xafb7b9,STEEL)
  m.box(x-.444,.919,z,.024,.034,len,0xebffff,LIGHT)
  m.box(x-.434,.977,z,.061,.063,len,0xf5f2ea,STONE)
  r.prop('register',1.978,.913,-half,.998,.926)
  r.patron('counter',2.937,.922,-half)
  r.counter(words('nuri.counter.order-bibimbap'),1.543,.904,'bowl')
  r.counter(words('nuri.counter.get-a-drink'),1.552,5.071,'drink')
  r.wall([1.782,5.453],[3.67,5.453],.068,1.17,false)
  r.wall([1.824,-2.33],[4.44,-2.33],.064,1.097,false)
  m.box(3.16,1.796,-3.14,2.665,3.592,1.454,0xe5ded6,PLASTER)
  r.wall([1.821,-2.422],[4.42,-2.422])
  r.wall([1.821,-2.431],[1.821,-3.902])
  for(let j=0;j<2;j++){
    const u=2.662+j*.341
    m.box(u,1.948,-2.402,.327,.425,.041,0xa1744c,WOOD)
    m.box(u,1.948,-2.373,.279,.383,.017,ivory)
    for(let i=0;i<5;i++)m.box(u,2.031-i*.045,-2.359,.155,.008,.013,silver)
  }
  r.prop('pot',2.109,1.427,0,1.024,.59)
  for(let i=0;i<13;i++){
    const a=i*2.399,y=1.424+.066*Math.sin(i)
    const u=2.109+.124*Math.cos(a),v=1.427+.107*Math.sin(a)
    m.tube([2.109,1.074,1.427],[u,y,v],.008,.005,0x496f3a,5)
    m.post(u,y,v,.056,.036,[0xd580a3,0xebaa8e,0xd2497d,0xffeeed][i%4],8,.052)
  }
  displayCase(r)
  m.box(2.036,1.189,-1.312,.464,.428,1.642,0xe5b57d,BOARD)
  for(const v of [-1.722,-.939])m.box(1.795,1.175,v,.062,.345,.704,0xad7748,BOARD)
  for(const [j,v]of [.376,1.866,2.325,2.677,3.07,3.847,4.976].entries()){
    const h=v>4?1.498:1.004
    m.box(1.868,h+.032,v,.141,.064,.231,j%2?ivory:black)
    board(r,'Nuri print '+(j%3),1.826,h+.147,v,.157,.207,-half,j===5?0x28231c:ivory)
  }
  for(const [j,v]of [.322,2.415,4.261].entries()){
    const u=2.119,h=j===2?2.262:2.311,w=.956,d=.569
    m.post(u,h+.246,v,r.h-h-.249,.025,black,8)
    board(r,j===1?'Forecast':'Nuri menu',u,h,v,w,d,-half,graphite)
    if(j===2){
      const [x,z]=r.world(u-.05,v),[a,b]=r.world(1.506,3.524)
      const point=r.activity.interact(a,r.y,b,words('nuri.action.read-the-nuri-menu'),()=>{},1.513)
      point.inspect={x,z,y:r.y+h,yaw:r.yaw-half,width:w+.067,height:d+.086,seconds:12,dismiss:'Close menu'}
    }
  }
}

// A covered pot at the rear table. Lift the lid to uncover the bubbling
// stew. The extended handles and ladle stay with the iron bowl.
function hotPot(r:Room){
  const x=-.509,z=-.923,h=.778,{m}=r
  m.post(x,h,z,.053,.116,black,19,.143,STEEL)
  m.post(x,h+.049,z,.081,.139,0x3b3833,19,.174,STEEL)
  m.post(x,h+.125,z,.019,.18,0x222323,22,.185,STEEL)
  m.post(x,h+.14,z,.008,.151,0xb9471a,22)
  for(const s of [-1,1])m.box(x+s*.187,h+.12,z,.084,.021,.087,graphite)
  for(let i=0;i<32;i++){
    const a=i*2.399,v=.135*Math.sqrt(i/32)
    m.box(x+v*Math.cos(a),h+.148,z+v*Math.sin(a),.019,.007+i%4*.003,.035,[0xedb339,0xb27b42,0xefd9b9,0x6d9a35,0xc63515][i%5],0,a)
  }
  const cap=new Batch()
  cap.post(0,0,0,.022,.177,0x3b3630,28,.175,STEEL)
  cap.post(0,.02,0,.032,.172,0x403a36,28,.049,STEEL)
  cap.post(0,.051,0,.035,.022,black)
  cap.post(0,.084,0,.023,.036,black)
  const lid=assembly(r,cap,x,h+.164,z,'Nuri stone pot')
  const soup=new Batch()
  for(let j=0;j<16;j++){
    const a=j*2.399,v=.133*Math.sqrt(j/16)
    soup.post(v*Math.cos(a),.012*(j%3),v*Math.sin(a),.017,.011,j%2?0xf7d886:0xeab374,8,.005)
  }
  const bubbles=assembly(r,soup,x,h+.106,z,'Simmering stew')
  let open=false,t=0,phase=0
  const [a,b]=r.world(x+.451,z)
  const point=r.activity.interact(a,r.y,b,words('nuri.action.uncover-the-stew'),note=>{
    open=!open
    relabel(point,open?words('nuri.action.cover-the-stew'):words('nuri.action.uncover-the-stew'))
    note(467,.011,.19,open?0:.36)
    note(688,.009,.21,open?.07:.412)
  },1.436)
  point.repeat=true
  const [u,v]=r.world(x-.112,z)
  point.inspect={
    x:u,z:v,y:r.y+h+.118,yaw:r.yaw+half,pitch:1.034,width:.874,height:.546,seconds:5,
    // Frame the bowl and lid together, but reach for the moving knob above the stew.
    get aim(){
      const [x,z]=r.world(lid.position.x,lid.position.z)
      return {x,y:r.y+lid.position.y+.11,z}
    }
  }
  r.activity.animate(dt=>{
    if(t===0&&!open)return
    t=Math.min(1,Math.max(0,t+dt*(open?1.78:-1.78)))
    const f=t*t*(3-2*t)
    lid.position.x=x-.348*f
    lid.position.y=h+.164+.193*Math.sin(f*pi)-.175*f
    bubbles.position.y=h+.103+(.038+.008*Math.sin(phase*15))*f
    bubbles.rotation.y=(phase+=dt)*1.174
  })
}

function ceiling(r:Room){
  const {m,h}=r
  m.box(1.053,3.307,-3.343,6.956,.648,1.257,white,PLASTER)
  m.box(2.105,3.089,1.145,.326,.324,7.737,0xf8f6f0,PLASTER)
  m.box(-1.688,3.048,1.546,.329,.287,8.516,0xf6f3ed,PLASTER)
  m.box(-3.189,3.305,2.395,2.627,.712,.628,0xf4f1eb,PLASTER)
  m.box(.051,3.381,7.807,8.995,.495,.619,0xf3f0ec,PLASTER)
  for(const v of [-1.67,2.679,6.519]){
    pipe(m,[-2.737,3.352,v],[4.538,3.352,v],.128,0xf6f3e9)
    for(const x of [-.611,1.265,3.331]){
      m.post(x,3.034,v,.347,.134,0xf2f0e9,14,.128)
      m.post(x,2.985,v,.067,.16,white,14,.136)
      m.post(x,2.976,v,.02,.139,0x858781,14)
      for(let k=0;k<3;k++)m.post(x,2.971-.013*k,v,.006,.143-k*.029,k%2?0x989792:white,14)
    }
  }
  gridLights(r,.88,2.402,7.18,11.831,4,6,0xfff8ef)
}

function vestibule(r:Room){
  const {m}=r,x=2.033,z=7.875
  m.box(x,1.694,z,.084,3.391,.087,0x2a2824,STEEL)
  m.box(x,2.802,8.508,.085,1.491,1.331,0xf2ede7,PLASTER)
  for(const v of [8.262,9.063])m.box(x,1.028,v,.056,2.056,.038,0x332e28)
  r.glass.face(x,1.027,8.518,1.263,2.028,0xb6c9d1,0,half)
  // Leave the sight line through the lower return clear.
  r.wall([x,z],[x,9.178],.057,2.371)
  m.box(3.267,2.807,z,2.491,1.493,.131,0xf2ede7,PLASTER)
  m.box(3.274,2.056,z,2.47,.041,.121,0x4e4338)
  r.label('EXIT',2.591,2.317,z-.081,.425,.224,pi,0xb2201c,ivory)
  r.plant(1.691,8.547,false,1.037)
  m.box(-1.452,2.776,9.136,1.663,.898,.103,0x242329)
  m.face(-1.452,2.776,9.078,1.621,.85,0x1d232a,0,pi)
  m.box(-1.444,2.354,9.111,6.117,.057,.092,ivory)
}

export function nuri(r:Room){
  const {m}=r
  const {left,front,span,z}=shopShell(r,3.635,-4.058,0xc8bdad,TILE,0xebe8df,0xf4f0e9,PLASTER)
  m.face(left+.098,1.815,z,span-.023,r.h,0x464344,PLASTER,half)
  rearWall(r)
  wallSeating(r)
  table(r,-.53,7.059,2.266,.77,4,taupe,4)
  table(r,-.496,4.721,1.898,.777,3,taupe,2)
  for(let j=0;j<2;j++){
    table(r,-.511+(j-.5)*.979,2.806,.841,.736,1,celadon,j===1?2:0)
    table(r,-.498+(j-.5)*.989,.904,.834,.731,1,celadon,j===0?1:0)
  }
  table(r,-.509,-.923,1.283,.725,2,taupe,0)
  hotPot(r)
  ledge(r,-.347,front-.402,pi,3.793,6,{top:0x755136,seat:0x2e2926,height:.757,back:'tub',dish:'soup'})
  counter(r)
  ceiling(r)
  vestibule(r)
}
