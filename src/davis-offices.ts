import {threshold as recordThreshold} from './things/room-plates/inventory.ts'
import type {Room} from './room.ts'
import {half,pi,ink,oak,red,ivory} from './furniture.ts'
import {PLASTER,PAINT,STEEL,WOOD,STONE,LIGHT,SLATS} from './mesh.ts'
import {local,type Pt} from './geo.ts'
import {board,lecture} from './classroom.ts'
import {hanging,core,studyCluster} from './library.ts'
const blue=0x185888,wall=0xd9d3c7,teal=0x187278,yellow=0xedb621

// The public corridors are continuous. The private offices retain their
// corridor frontage and a room number where the conference plan supplies one.
function row(r:Room,x:number,z:number,w:number,a:number,count:number,titles:string[]=[],c=wall) {
  const {m,h}=r
  r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0))
  m.frame(x,0,z,a,()=>{
    m.box(0,h*.5,0,w,h,.146,c,PLASTER)
    m.box(0,.085,0,w,.173,.166,0x353338)
    m.box(0,h-.117,0,w,.211,.185,0x95958a,STEEL)
    const width=w/count
    for(let j=0;j<count;j++){
      const u=width*(j-count*.5+.5)-.209
      m.box(u,1.176,.09,1.206,2.361,.101,0x163954,STEEL)
      m.box(u,1.124,.148,1.079,2.242,.033,c===blue?0x356985:0x8e5534,c===blue?PAINT:WOOD)
      m.box(u,.179,.169,1.064,.313,.046,0xa7a197,STEEL)
      m.box(u+.367,.993,.192,.073,.263,.062,0x958f80,STEEL)
      m.box(u+.337,1.047,.236,.173,.038,.044,0xbbbdbf,STEEL)
      if(width>2.66){
        m.box(u+.99,1.69,.087,.564,1.329,.099,0x314550)
        m.face(u+.99,1.706,.149,.477,1.158,0x557778,3)
        m.box(u+.99,1.05,.147,.59,.085,.129,0x89887b)
      }
      const title=titles[j]
      recordThreshold(r,'office',u,0,0,0,1.206,title,-1)
      if(title)r.label(title,u,1.683,.192,.4,.196,0,0x263645,ivory)
    }
  })
}
function lab(r:Room,x1:number,x2:number,z1:number,z2:number,name:string,front:boolean,meeting=false){
  const x=(x1+x2)*.5,z=(z1+z2)*.5,w=x2-x1,d=z2-z1
  const access=front?z2:z1,a=front?0:pi
  const door=w*.5-1.503
  r.divider(x,access,w,a,meeting?wall:blue,door,true,r.h,name)
  if(z1> -47.5||z2< -47.72)r.divider(x,front?z1:z2,w,a+pi,wall)
  for(const u of [x1,x2])r.divider(u,z,d,half,wall)
  if(name)r.zone(name,x,z,w,d)
  const {m}=r
  for(let i=0;i<Math.floor(w/3.1);i++){
    const u=x1+1.585+i*3.1
    for(let j=0;j<Math.floor(d/3.307);j++){
      const v=z1+1.622+j*3.267
      if(Math.abs(u-(x+(front?door:-door)))<1.751&&Math.abs(v-access)<2.787)continue
      if(meeting)r.pod(u,v)
      else{
        for(const s of [-1,1])r.bench('workstation',u+s*.687,v,a)
        m.box(u,1.021,v-(front?.392:-.392),2.742,.668,.049,0x7a7c7b,SLATS)
      }
    }
  }
  if(w>5.483)board(r,x,front?z1+.163:z2-.162,a,Math.min(5.731,w*.616))
}
function fascia(r:Room,x:number,z:number,length:number,a:number){
  const m=r.m
  m.frame(x,0,z,a,()=>{
    m.box(0,r.h-.421,0,length,.862,.201,0x176582,63)
    m.box(0,r.h-.941,.028,length,.181,.219,teal)
    m.box(0,r.h-.923,.142,length,.054,.041,yellow)
    const n=Math.ceil(length/3.486)
    for(let j=0;j<n;j++){
      const u=length*((j+.5)/n-.5)
      m.box(u,r.h-.939,.461,.083,.092,.772,teal)
      m.box(u,r.h-.88,.771,1.784,.073,.106,0x4f544f,STEEL)
      m.box(u,r.h-.921,.779,1.667,.036,.081,0xfff9df,LIGHT)
    }
  })
}
function overAtrium(r:Room){
  const {m,level}=r
  const left=level===2
  for(const s of [-1,1]){
    const x=s<0?7.563:36.409,a=-s*half
    fascia(r,x,-63.68,22.897,a)
    for(let j=0;j<6;j++){
      const v=-74.013+j*4.881
      m.box(x-.162*s,r.h*.5,v,.368,r.h+.31,.411,0xbdb9af,STONE)
    }
    const u=s<0?5.704:38.239
    for(const z of [-72.934,-58.969,-52.764]){
      m.box(u,r.h-.274,z,2.08,.088,.226,0x3e807e)
      m.box(u,r.h-.346,z,1.716,.065,.167,0xfff5d6,LIGHT)
    }
  }
  if(level===3){
    // The third story has an internal longitudinal hall (3841A) instead
    // of the second story's single deep office on the west.
    lab(r,7.813,14.187,-75.012,-69.156,'DC 3313',true,true)
    lab(r,16.162,21.561,-75.012,-69.132,'DC 3314',true)
    lab(r,22.144,36.092,-75.02,-70.073,'DC 3332',true)
    row(r,14.194,-59.515,14.373,half,4,['3304','3306','3308','3310'],blue)
    row(r,16.278,-60.032,13.363,-half,4,['3311','3309','3307','3305'],blue)
    for(const z of [-66.645,-52.342]){
      r.divider(10.981,z,6.367)
      r.divider(18.891,z,5.211)
    }
    r.divider(7.801,-59.511,14.286,half,wall)
    r.divider(21.586,-59.511,14.286,half,wall)
    lab(r,22.153,36.092,-67.868,-60.946,'DC 3334',false)
    lab(r,22.125,36.092,-58.856,-53.782,'DC 3335',false,true)
    row(r,29.167,-53.338,13.907,pi,2,['3336','3336A'],blue)
    // DC 3301A is entered through the west vestibule over the clock
    // atrium. Continue the glazed perimeter only on either side of it.
    r.divider(16.538,-52.188,10.074,0,wall)
    r.divider(11.717,-49.943,4.491,half,wall,.238,false,r.h,'DC 3301A')
    for(const u of [21.765,36.127])r.divider(u,-49.943,4.491,half,wall)
    r.zone('DC 3301A',16.574,-49.931,9.411,4.217)
    for(const x of [13.413,17.363,24.714,29.952,33.77])r.bench('workstation',x,-49.061,0)
    for(const z of [-58.335,-62.913])r.bench('seat-blue',38.086,z,half)
    hanging(r,'DC 3300',37.748,-56.921,0,1.592,2.633,ink)
    return
  }
  // Corridors 2840 and 2841 flank the 2300 block above the event rooms.
  lab(r,7.813,21.593,-75.02,-61.537,left?'DC 2305':'',true)
  lab(r,22.127,36.092,-75.02,-61.537,left?'DC 2303':'',true,true)
  lab(r,7.916,21.594,-59.597,-52.169,left?'DC 2306':'',false,true)
  lab(r,22.126,36.092,-59.597,-47.727,left?'DC 2302':'',false)
  row(r,13.387,-49.953,3.737,-half,1,left?['2306B']:[],blue)
  m.box(16.571,r.h/2,-52.199,9.901,r.h,.19,wall,PLASTER)
  r.divider(11.834,-49.91,4.581,half,blue)
  r.divider(21.613,-49.944,4.55,half,blue)
  for(const z of [-57.942,-63.579,-69.322]){
    for(const x of [5.961,37.694])r.bench('seat-red',x,z,x<10?half:-half)
  }
  hanging(r,'DC 2300',37.785,-57.459,0,1.553,2.718,ink)
}

function officeGalleries(r:Room){
  const {level,m}=r
  for(const s of [-1,1]){
    const end=level===2?-17.342:-6.223
    const x=s<0?-11.096:55.218
    // Split the outer rows at each cross corridor and at the C2 bridge.
    const seg=(a:number,b:number,n:number)=>{
      if(b-a<1.735)return
      const z=(a+b)*.5,d=b-a
      for(const i of [0,1]){
        const u=x-s*(4.776+i*2.171)
        const yaw=(i===0?-s:s)*half
        row(r,u,z,d,yaw,n)
        m.box(u+.184*s,r.h/2,z,.161,r.h,d,0xbdbbb1,PLASTER)
      }
      for(const v of [a,b]){
        r.divider(x-2.387*s,v,4.77,0,wall)
        const inner=s>0?42.969:.801
        r.divider((x-6.887*s+inner)/2,v,Math.abs(x-6.887*s-inner),0,wall)
      }
    }
    if(level===2&&s>0)seg(end,-5.294,4)
    if(level===2&&s<0)seg(-11.763,-5.294,2)
    seg(-2.485,7.165,4)
    seg(9.363,29.702,8)
    const side=s<0?7.822:36.14,sign=s<0?-half:half
    const walkX=s>0?38.981:4.9
    for(const z of [-30.901,-22.481,-15.385,-8.779,1.378,8.542,15.387,22.113,28.097]){
      if(r.inside(walkX,z,1.147))r.bench('sofa-blue',walkX,z,sign)
    }
    for(const z of [-22.199,7.693,23.776])fascia(r,side,z,z<0?20.117:z>20?10.633:17.977,sign)
    for(const z of [-29.6,-24.671,-19.763,-14.837,-9.842,-5.047,.3,5.12,9.916,14.493,19.281,24.264,29.193]){
      const u=s<0?7.534:36.466
      m.box(u,r.h*.5,z,.398,r.h+.259,.384,0xb8bab3,STONE)
      if(level!==3)continue
      const upr=s<0?1.423:42.35
      m.box(u,r.h+1.166,z,.344,3.16,.33,0xb9b7a8,STONE)
      m.box((u+upr)/2,4.067,z,Math.abs(u-upr),.191,.202,0x668e8d,STEEL)
      m.tube([u,4.001,z],[u-1.212*Math.sign(u-upr),5.551,z],.067,.067,teal,6)
      m.box(u,3.047,z,.147,.121,4.956,teal)
    }
  }
  if(level===3){
    lab(r,7.916,21.672,-34.884,-29.44,'DC 3540',true,true)
    lab(r,22.062,36.041,-34.884,-29.44,'DC 3546',true,true)
    lab(r,7.916,21.672,-27.579,-18.872,'DC 3540C',false)
    lab(r,22.062,36.041,-27.579,-18.872,'DC 3548',false)
    lab(r,7.916,21.672,-16.977,-10.234,'DC 3594',false,true)
    lab(r,22.062,36.041,-16.977,-10.234,'DC 3549',false,true)
    lab(r,7.916,14.679,-9.944,-.41,'DC 3562',true)
    lab(r,14.679,21.672,-9.944,-.41,'DC 3558',true)
    lab(r,22.062,36.041,-9.944,-.41,'DC 3552',true)
    row(r,21.858,1.437,28.193,pi,9,['3550','3551','3553','3554','3555','3556','3557','3559','3561'])
    row(r,21.858,11.249,28.193,0,10,['3582','3580','3579','3578','3576','3574','3573','3572','3571','3570'])
    for(const x of [7.778,35.955])r.divider(x,6.345,9.833,half,wall,1.113,true)
    r.divider(21.856,6.412,28.174,0,blue,.16,true)
    lab(r,7.916,21.672,13.041,19.803,'DC 3577',false,true)
    lab(r,22.062,36.041,13.041,19.803,'DC 3583',false)
    lab(r,7.916,21.672,21.756,30.958,'DC 3587',false)
    lab(r,22.062,36.041,21.756,30.958,'DC 3584',false,true)
    return
  }
  const n=level===2
  const area=(x1:number,x2:number,z1:number,z2:number,no:string,front:boolean,meeting=false)=>lab(r,x1,x2,z1,z2,n?'DC '+no:'',front,meeting)
  area(7.895,21.622,-34.846,-29.777,'2553',true,true)
  area(22.111,36.028,-34.846,-29.777,'2546',true,true)
  area(7.892,21.615,-27.62,-15.189,'2551',false)
  area(22.096,36.028,-27.62,-15.189,'2544',true)
  area(7.892,21.615,-13.072,-.557,'2560',false)
  area(22.096,36.028,-13.072,-.557,'2557',true,true)
  area(7.892,21.615,1.454,16.296,'2565',false,true)
  area(22.096,36.028,1.454,16.296,'2577',true)
  area(7.892,21.615,18.579,31.332,'2564',false)
  area(22.096,36.028,18.579,31.332,'2582',false)
}
function north(r:Room){
  const ground=r.ground
  if(!ground){
    const n=r.level===2
    row(r,20.274,-82.235,28.577,0,10,n?['2325','2324','2323','2321','2319','2317','2315','2313','2311']:[])
    row(r,20.254,-80.549,25.565,pi,6,n?['2310','2314','2320','2326A','2326','2326B']:[])
    r.divider(7.47,-78.002,5.041,half,wall)
    r.divider(33.036,-78.002,5.041,half,wall)
    row(r,53.246,-82.284,20.781,0,8)
    row(r,53.246,-80.219,20.771,pi,8)
    for(const x of [7.021,34.682,42.987])r.divider(x,-84.751,4.978,half,wall)
    row(r,-32.217,-82.4,64.709,0,19)
    row(r,-31.855,-80.173,63.701,pi,18)
    return
  }
  for(const [x,w] of [[-7.982,14.096],[-27.483,18.198]]){
    row(r,x,-82.393,w,0,Math.ceil(w/3.8))
    row(r,x,-79.686,w,pi,Math.ceil(w/4.372))
    for(const side of [-1,1]){
      const u=x+side*w/2
      r.divider(u,-84.766,4.932,half,wall)
      r.divider(u,-77.32,4.762,half,wall)
    }
  }
}
export function upperDavis(r:Room){
  north(r)
  overAtrium(r)
  officeGalleries(r)
  if(r.level===2){
    hanging(r,'Chemistry 2   ↑',-8.289,-13.905,half,2.281,2.749)
    hanging(r,'CIM   →',38.336,31.795,-half,2.123,2.68)
  }
}
export function westWing(r:Room){
  north(r)
  const {m}=r
  // Access to the former Bytes outlet ends at the construction hoarding.
  r.divider(-40.799,-81.114,10.157,half,0xc9c7bd)
  for(const v of [-85.738,-83.71,-81.679,-79.65,-77.621]){
    m.box(-40.682,1.656,v,.099,3.276,.104,0xb6afa7,STEEL)
  }
  r.label('CONSTRUCTION',-40.642,1.743,-81.208,1.687,.317,half,0xe9b61f,ink)
  for(const v of [-83.264,-78.376])r.bench('sofa-blue',-38.611,v,half)
  for(let j=0;j<3;j++)r.bench(j===0?'drinks':'vend',-16.525,-86.153+j*1.236,half)
  hanging(r,'Atrium   ↑',-5.217,-81.128,-half,1.815,2.897)
}
export function cimStudios(r:Room){
  const {level,m}=r
  const label=level===1?'Davis Centre · CIM':'CIM · Level '+level
  r.zone(label,38.014,74.591,33.467,31.521)
  for(const z of [63.742,70.073,76.434,82.783,89.134]){
    for(const x of [27.668,33.17,42.819]){
      if(x<35&&level>1&&z>78)continue
      if(x<35&&level===1&&z>75.886)continue
      r.column(x,z,0xc9c6bb,.339)
    }
    m.box(41.694,r.h-.174,z,2.076,.094,.188,teal)
    m.box(41.694,r.h-.237,z,1.919,.068,.119,0xfffedb,LIGHT)
  }
  if(level===1){
    lab(r,42.956,54.925,59.162,69.684,'DC 1708',true)
    r.divider(42.958,74.852,9.819,half,wall)
    r.divider(49.017,79.78,12.137,0,blue)
    for(const x of [45.229,50.271])for(const z of [72.589,76.972])r.pod(x,z)
    row(r,48.951,84.301,12.166,0,2,['1702','1702A'])
    row(r,40.367,77.118,14.167,half,4,['1703A','1703','1703B','1705'])
    r.divider(38.198,84.201,4.406,0,blue)
    r.divider(36.173,77.081,14.205,half,wall)
    r.divider(34.362,82.371,3.71,0,wall)
    r.divider(32.51,85.616,6.738,half,wall)
    r.divider(40.428,64.399,10.794,half,blue,.371,true,r.h,'DC 1709')
    r.divider(38.355,69.854,4.162,0,wall)
    r.divider(28.861,68.886,13.673,0,wall,3.219,true)
    for(const x of [24.168,30.624,37.518])for(const z of [62.429,65.74])r.pod(x,z)
    for(const i of [0,1])for(let j=0;j<3;j++){
      r.bench('workstation',24.336+i*6.221,71.311+3.532*j,half)
      r.pod(27.217+i*6.487,71.322+3.469*j)
    }
    board(r,26.672,88.929,pi,6.526)
    hanging(r,'Engineering 3   ↑',56.364,88.384,-half,1.542,2.839)
  }else{
    row(r,49.562,74.34,21.586,-half,8)
    row(r,47.547,74.324,21.599,half,8)
    row(r,42.813,74.198,21.448,-half,7)
    for(const z of [63.543,85.102]){
      r.divider(45.131,z,4.621,0,wall)
      r.divider(52.204,z,5.401,0,wall)
    }
    if(level===3){
      row(r,35.147,71.885,22.086,half,5,['3709','3707','3705','3702','3701B'])
      row(r,30.438,71.899,21.956,-half,4,['3701A','3701C','3701D','3701F'])
      r.divider(32.843,82.937,4.914)
      r.divider(25.912,82.921,8.978,0,blue,1.225)
      r.divider(32.843,60.881,4.914)
      for(const v of [62.324,67.752,74.237,79.161,86.712])r.bench('workstation',25.962,v,half)
      for(const z of [65.283,72.014,77.209])r.pod(28.435,z,half)
      for(const v of [64.38,73.776,80.421])r.bench('sofa-red',39.464,v,half)
      return
    }
    row(r,35.144,72.61,14.598,half,4)
    row(r,26.979,72.626,14.566,half,4)
    row(r,29.389,79.788,4.611,0,2)
    r.divider(31.716,72.611,14.618,half,wall)
    for(const z of [65.175,79.853])r.divider(32.932,z,6.094,0,wall)
    for(const x of [24.991,30.843])r.pod(x,61.423)
    r.bench('drinks',39.814,66.129,pi)
    hanging(r,'Engineering   ↑',24.35,81.183,half,1.97,2.851)
  }
  for(const v of [64.38,73.776,80.421]){
    if(level>1)r.bench('sofa-red',39.464,v,half)
    else r.patron('browse',41.525,v,pi)
  }
}
