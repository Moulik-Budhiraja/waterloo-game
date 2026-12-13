import {Room} from './room.ts'
import {Batch,BRICK,BOARD,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,STEEL,STONE,TILE,UPHOLSTERY,WOOD,tint} from './mesh.ts'
import {amber,book,cup,half,ink,ivory,mahogany,oak,pi,red,silver,teal} from './furniture.ts'
import {kiosk} from './venues.ts'
import {local,type Pt} from './geo.ts'

export function hanging(r:Room,title:string,x:number,z:number,a:number,w=3.62,y=2.88,bg=ink,fg=ivory){
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,y,0,w,.465,.085,bg)
    r.label(title,0,y,.046,w-.08,.42,0,bg,fg)
    r.label(title,0,y,-.046,w-.08,.42,pi,bg,fg)
    for(const dir of [-1,1])r.m.post(dir*w*.381,y+.221,0,Math.max(.02,r.headroom(x,z)-y-.221),.012,0x3e4541,5)
  })
}
export function core(r:Room,x:number,z:number,w:number,d:number,a=0,title='STAIRS',col=0xbdb4a6){
  const {m,h}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,h/2,0,w,h,d,col,PLASTER,0,.56)
    m.box(0,.086,0,w+.058,.172,d+.058,ink)
    m.box(0,h-.085,0,w+.077,.17,d+.077,tint(col,.68))
    for(const side of [0,pi])m.frame(0,0,0,side,()=>{
      m.box(0,1.122,d/2,1.29,2.244,.153,ink)
      m.box(0,1.073,d/2+.093,1.152,2.14,.097,0x875936,WOOD)
      m.box(-.17,1.564,d/2+.146,.43,.724,.016,ink)
      m.face(-.17,1.564,d/2+.158,.374,.654,0x475867,GLASS)
      m.box(.41,1.016,d/2+.183,.158,.429,.033,silver,STEEL)
      m.box(.34,1.06,d/2+.222,.222,.039,.049,ink)
      m.box(0,.14,d/2+.154,1.159,.257,.016,0x999993,STEEL)
      r.label(title,0,2.48,d/2+.044,Math.min(w-.23,2.12),.364,0,ink,ivory)
    })
  })
  r.block(x,z,w+.05,d+.05,a,h);r.reserve(x,z,w+.35,d+.34,a)
}
export function studyCluster(r:Room,x:number,z:number,count=4,a=0){
  r.prop('round',x,z,a)
  r.block(x,z,1.73,1.73,a,.92,false)
  for(let i=0;i<count;i++){
    const b=a+i*2*pi/count
    r.prop('chair-'+(i===1?'yellow':'blue'),...local(x,z,b,0,-.71),b)
  }
  if(r.rnd()>.36)book(r.m,x,.773,z,a+.16,teal)
  cup(r.m,x+.22,.782,z+.134)
}
export function desk(r:Room,x:number,z:number,w:number,a:number,title:string,c=oak,persons=1){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.463,0,w,.921,.887,c,WOOD)
    m.box(0,.102,0,w+.022,.204,.922,ink)
    m.box(0,1.033,.316,w,.313,.248,c,PLASTER)
    m.box(0,1.206,.334,w+.111,.047,.382,0xcbcbc5,STONE)
    m.box(0,.921,-.196,w,.066,.713,ivory,PLASTER)
    m.box(0,.693,.456,w-.084,.021,.016,0xffdc89,LIGHT)
    r.label(title,0,.754,.481,Math.min(3.4,w-.136),.564,0,ink,ivory,'uw')
    m.box(w*.38,1.318,.286,.238,.188,.098,0x7d3230)
    book(m,w*.31,1.229,.344,-.08,red)
    book(m,w*.306,1.274,.344,-.03,teal)
  })
  r.block(x,z,w,.937,a,1.27,false)
  const n=Math.max(1,Math.floor(w/2.417))
  for(let j=0;j<n;j++){
    const u=(j-(n-1)/2)*w/n
    r.prop('display',...local(x,z,a,u,-.185),a+pi,.969)
    r.prop('chair-grey',...local(x,z,a,u,-.848),a)
  }
  for(let i=0;i<persons;i++)r.patron('counter',...local(x,z,a,(-.58+i*1.97),-.794),a)
  hanging(r,title,x,z,a,Math.min(4.59,w),Math.min(r.h-.594,2.934),ink,0xffedbc)
}
function porterCore(r:Room) {
  const y=1.36
  r.elevator(-6.53,y,half,true)
  core(r,-11.075,y,4.56,6.82,0,'WEST STAIR')
  core(r,9.99,y,6.325,6.88,0,'EAST STAIR')
  r.m.box(-7.612,r.h*.5,1.444,2.15,r.h,6.52,0xd2c9b8,PLASTER)
  r.m.box(-6.419,1.598,-2.49,.218,1.92,.855,ink)
  r.label(String(r.level),-6.296,1.918,-2.49,.693,.78,half,ink,amber)
  r.label('FLOOR',-6.297,1.332,-2.49,.661,.246,half,ink,ivory)
  r.block(-7.612,1.444,2.15,6.52,0,r.h)
  r.block(-6.419,-2.49,.218,.855,0,2.558)
  for(const x of [-6.525,6.357])r.block(x,5.13,.435,.411,0,3.04)
  r.m.box(-6.525,1.52,5.132,.435,3.04,.411,0xb7ac90,STONE)
  r.m.box(6.357,1.52,5.13,.435,3.04,.411,0xb7ac90,STONE)
}
function porterMain(r:Room){
  const {m,h}=r
  porterCore(r)
  r.carpet(0,14.65,10.186,20.61,0xc3b9a9,0,TILE)
  r.carpet(0,-2.18,11,14.28,0x837368)
  for(const i of [-1,1]){
    r.divider(i*5.041,20.34,9.35,half,ivory,NaN,true)
    r.block(i*5.04,20.34,.15,9.32,0,h)
    for(const z of [18.64,22.453]){
      m.box(i*3.87,1.263,z,2.215,2.528,.158,ink)
      m.face(i*3.872,1.26,z+.089,2.057,2.399,0x557b7b,GLASS)
      m.face(i*3.872,1.26,z-.089,2.057,2.399,0x557b7b,GLASS,pi)
      r.block(i*3.87,z,2.231,.161,0,2.6)
    }
  }
  for(let i=-3;i<=3;i++){
    r.prop('gate',i*1.305,16.87)
    r.block(i*1.305,16.87,.114,.451,0,1.126,false)
  }
  hanging(r,'DANA PORTER LIBRARY',0,16.87,0,5.779,3.004)
  // Curved service island and the IT counter on the west side of the foyer.
  desk(r,-14.26,10.39,5.44,0,'Ask us',0xb87941)
  for(let j=0;j<8;j++){
    const a=(j+.5)*pi/16,x=-11.587+4.686*Math.sin(a),z=5.708+4.686*Math.cos(a)
    m.box(x,.562,z,.986,1.125,.611,0xbc854e,WOOD,a)
    m.box(x,1.15,z,1.025,.073,.821,ivory,STONE,a)
    r.block(x,z,.962,.651,a,1.171,false)
  }
  r.divider(-20.317,7.13,5.32,half,ivory);r.divider(-16.82,4.68,7.1,0,ivory)
  r.shelf(-17.52,5.319,4,0,'lowStack')
  r.plant(-18.176,10.58)
  for(const x of [-9.277,-6.15])for(const z of [17.21,20.535])r.bench('workstation',x,z,half)
  for(let i=0;i<6;i++)r.bench('workstation',-23.35,14.356+i*1.711,half)
  for(let j=0;j<6;j++){
    const a=(j+.5)*pi/12
    r.bench('workstation',-15.365-5.849*Math.cos(a),16.03+5.849*Math.sin(a),half+a)
  }
  r.pod(-14.36,16.31)
  r.bench('vend',-5.993,23.762,pi)
  r.plant(-12.372,23.803)
  r.zone('Library Help Desk',-14,11.23,13.04,7.62)
  // Browsers Café has its own wood floor, a curved island and window seats.
  r.carpet(15.454,15.154,17.95,19.322,0xc09567,0,BOARD)
  r.zone('Browsers Café',15.42,14.9,18.35,19.4)
  kiosk(r,'Browsers Café',11.143,7.453,0,8.366,3.42,0x4f3528,false,true)
  for(let k=0;k<7;k++){
    const x=8.6+k*.721,z=11.831+Math.cos(k*.81)*.45,a=.409*Math.sin(k*.81)
    m.box(x,.524,z,.797,1.041,.693,0xb8824d,WOOD,a)
    m.box(x,1.084,z,.887,.078,.812,0xe1d4bc,STONE,a)
    r.block(x,z,.831,.732,a,1.11,false)
    r.prop('stool',...local(x,z,a,0,.611),a)
    if(k%2===0)r.lamp(x,z,0xffedbc,.297,2.69)
  }
  for(let j=0;j<5;j++){
    const z=6.85+j*3.46
    studyCluster(r,20.19,z)
    r.lamp(20.19,z,0xffdf9f,.336,2.89)
  }
  m.box(23.511,.968,15.064,.714,.128,17.733,oak,WOOD)
  r.block(23.511,15.064,.724,17.733,0,1.025,false)
  for(let j=0;j<14;j++)r.prop('stool',22.881,6.91+j*1.234,-half)
  r.divider(12.545,17.62,4.612,half,0x835736,NaN,true)
  r.divider(15.082,15.364,5.02,0,0x835736,NaN,true)
  r.divider(15.082,19.874,5.02,0,0x835736,NaN,true)
  r.pod(14.879,17.63)
  r.plant(11.58,15.837);r.plant(17.993,12.698)
  for(let j=0;j<4;j++)r.bench('seat-green',8.615+j*2.244,23.097,pi)
  core(r,7.886,18.751,4.321,5.482,0,'STAIRS')
  r.bench('drinks',15.87,6.499);r.prop('bin',17.583,6.018)
  // Rear reading hall, microforms, photocopiers and group work areas.
  for(const x of [-5,5])for(const z of [-15.01,-4.917,14.997])r.column(x,z,0xd5cbba,.471)
  for(const x of [-1.38,2.664,6.652])for(const z of [-21.39,-18.416])r.pod(x,z)
  for(const x of [-3.328,1.827])for(const z of [-9.46,-5.873])studyCluster(r,x,z,3,.29)
  for(const x of [11.027,16.363,21.226])for(const z of [-12.308,-8.69])r.pod(x,z,half)
  for(let u=0;u<6;u++)r.shelf(9.837+u*1.864,-20.253,6,half)
  for(let u=0;u<3;u++)r.shelf(15.559+u*1.89,-.215,7,half)
  for(let u=0;u<15;u++)r.bench('carrel',23.567,-23.194+u*1.869,-half)
  for(let u=0;u<6;u++)r.bench('carrel',11.18+u*1.886,-24.021)
  r.divider(9.304,-5.27,5.707,0,0xc3ac8e)
  r.divider(12.813,-.448,9.171,half,0xc3ac8e)
  r.divider(-10.82,-5.238,8.142,0,ivory)
  r.divider(-10.829,-10.012,8.142,0,ivory)
  r.divider(-14.823,-5.17,20.35,half,ivory,1.687)
  r.divider(-.879,-15.28,27.868,0,ivory,6.613,true)
  r.divider(-.993,-19.984,9.94,half)
  core(r,-9.661,-13.54,6.159,2.984,0,'LIBRARY SERVICES',0xb19b87)
  r.zone('Group Study',-17.6,-7.11,14.12,30)
  for(const x of [-21.713,-17.97])for(const z of [-20.65,-15.66,-10.77,-5.759,.151])r.pod(x,z,half)
  for(const z of [-20.65,-16.47])r.pod(-6.54,z)
  hanging(r,'Study spaces    ↑',.13,-1.948,0,3.12,3.12,0x343d42,ivory)
  hanging(r,'Collections    →',4.62,-13.31,0,3.31,3.03)
  hanging(r,'EXIT     ↓',0,12.121,pi,2.631,2.911,0x135a43)
  for(let i=0;i<3;i++)r.patron('browse',13.134+3*i,-15.457,pi)
}
function porterStudy(r:Room) {
  const floor=r.level,wide=floor===3
  porterCore(r)
  const {m}=r
  const sx=wide?23.458:15.23,sz=wide?23.876:15.553
  const count=wide?23:15
  for(let i=0;i<count;i++)for(const dir of [-1,1]){
    const x=(i/(count-1)-.5)*(sx*2-4.581)
    if((floor===6||floor===10)&&i%3===0)continue
    r.bench('carrel',x,sz*dir,dir===-1?0:pi)
  }
  for(const dir of [-1,1])for(let i=0;i<(wide?20:13);i++){
    const z=1.917*(i-(wide?9.5:6))
    r.bench('carrel',sx*dir,z,dir===-1?half:-half)
  }
  core(r,0,-9.495,9.082,5.352,0,'WASHROOMS',0xccc0a8)
  desk(r,0,-6.302,3.778,0,'Catalogue',0xb88853,0)
  const tag=floor===3?'Study & collections':floor===6?'Research collections':floor===10?'Silent study':'Quiet study'
  hanging(r,tag,-4.251,.892,half,3.096,2.83)
  const spans=wide?[-16.67,-8.84,0,8.772,16.631]:[-9.136,0,9.136]
  for(const u of spans){
    const n=u===0?5:wide?5:5
    const start=u===0?-3.21:5.837
    const stop=wide?21.284:13.401
    for(let z=start;z<stop;z+=1.468)r.shelf(u,z,n)
    if(u!==0)for(let z=-13.14;z< -3.876;z+=1.479)r.shelf(u,z,n)
  }
  if(wide){
    for(const x of [-17.924,-6.295,4.127,15.444])for(const z of [-21.089,-17.327])r.pod(x,z)
    for(const dir of [-1,1])for(let j=0;j<3;j++)studyCluster(r,dir*18.475,-2.417+j*2.899)
  }
  for(const dir of [-1,1]){
    r.column(dir*4.048,4.926,0xa49b8b,.428)
    r.column(dir*4.048,-4.123,0xa49b8b,.428)
    r.bench('workstation',dir*1.893,-5.132)
    if(floor===6||floor===10)r.patron('browse',dir*6.681,8.084,pi)
  }
  // A continuous perimeter plinth follows the punched windows in the tower.
  for(let j=0;j<4;j++)m.frame(0,0,0,j*half,()=>{
    const dep=wide?24.208:16.053
    m.box(0,.599,dep,dep*2,.078,.337,oak,WOOD)
  })
}
function porterLower(r:Room) {
  porterCore(r)
  r.divider(-4.49,-3.882,40.19,0,0xc5b59a,-1.123)
  r.divider(5.478,-10.44,12.773,half,0xb5a38a,-2.277)
  r.divider(15.041,-15.31,18.691,0,ivory)
  for(let x=-20.458;x<5;x+=2.157)r.shelf(x,-14,12,half)
  for(let x=8.355;x<23.16;x+=4)for(let z=-12.34;z< -4.229;z+=3.71)r.pod(x,z)
  for(const x of [-2.181,2.118])for(const z of [-1.392,2.371,6.161,10.17])studyCluster(r,x,z)
  for(const x of [-19.36,-10.78,-1.124,8.773,16.856])for(let z=14;z<21.934;z+=1.664)r.shelf(x,z,5)
  for(const x of [-19.199,19.265])for(let z=-.94;z<12;z+=3.303)r.pod(x,z)
  core(r,-10.23,9.212,6.244,6.978,0,'WASHROOMS')
  core(r,10.111,9.414,6.248,7.486,0,'STORAGE')
  hanging(r,'LOWER LEVEL',0,4.418,0,3.053,3.083)
}
export function porter(r:Room){
  if(r.level===2)porterMain(r)
  else if(r.level===1)porterLower(r)
  else porterStudy(r)
}
