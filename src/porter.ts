import {label as words} from './things/localized-text-system/city.ts'
import {pod} from './practice.ts'
import {half,pi,ink,ivory,oak,amber,book,silver,teal} from './furniture.ts'
import {BOARD,CARPET,GLASS,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import {boxRing,bounds,clamp,inRing,local,type Pt,type Ring} from './geo.ts'
import {hanging,desk,studyCluster} from './library.ts'
import {kiosk} from './venues.ts'
import {returnStair} from './stairs.ts'
import {partitions,perimeter} from './measured.ts'
import {porterLights} from './porter-lights.ts'
import {loungeCeiling,loungeFloor,loungeMural,loungeSeating,lowered,soffit} from './porter-lounge.ts'
import {notices,pane} from './academic-space.ts'
import {computerRow} from './lab.ts'
import {inside,libraryLevel,lobby,pitch,podium,deskRadius,porterDesk,porterStops,sill,tower} from './porter-plan.ts'
import {bookcase} from './field-guides.ts'
import {furnishings} from './library-map.ts'
import type {Room} from './room.ts'

const bronze=0x60453a,paint=0xece6db,liner=0x9e876d,trim=0x504641
const wash=(x:number,z:number)=>x> -6.56&&x<5&&z> -12.82&&z< -4.183
function core(r:Room) {
  const {m,level:n}=r,upper=n>5,main=n===2
  const low=n===1||n===6,high=n===3||n===10
  r.h=libraryLevel[n+1]-libraryLevel[n]-.231
  // Readings on the plotted stair flights at the west and east cores
  // fix the same origin on every level, including the smaller book tower.
  const side=n===2?inside:n===1?24.087:upper?tower-.125:podium-.119
  r.outer=main?lobby:boxRing(0,0,side*2,side*2,0).reverse()
  r.bounds=bounds(r.outer)
  const coreStairs=[[-10.623,-.318,-1],[10.623,-.318,1]]
  if(!upper)coreStairs.push([6.316,14.648,1])
  const cuts:Ring[]=[]
  for(const [cx,sz,dir] of coreStairs){
    const c=sz>10,sw=c?1.656:1.664,run=c?2.939:2.852,rest=c?1.545:1.527
    const length=run+rest
    const cut=boxRing(cx,sz+length/2,sw*2+.03,length+.013,0)
    cuts.push(cut)
    for(const level of [n-1,n]){
      if((level===n&&high)||(level===n-1&&low))continue
      returnStair(r,cx,sz,pi,sw,run,rest,libraryLevel[level+1]-libraryLevel[level],level,false,dir)
    }
    // At either limit a person should never step off an empty half flight.
    if(low||high){
      const x=cx+(high?dir:-dir)*sw*.5
      const top=low?r.h:1.122
      m.box(x,top/2,sz+.063,sw-.026,top,.131,low?paint:0xc2b9a6,PLASTER)
      if(!low)m.box(x,top,sz+.063,sw,.079,.166,bronze,WOOD)
      r.block(x,sz+.063,sw,.14,0,top)
    }
    m.box(cx,2.664,sz-.188,1.114,.324,.096,ink)
    r.label('STAIR '+(c?'C':dir>0?'A':'B'),cx,2.664,sz-.244,1.055,.237,pi,ink,ivory)
  }
  const holes=low?[]:cuts
  r.holes=holes;r.floorVoids=holes
  m.slab(r.outer,0,main?0xb8ab91:upper?0x6e6461:0x817366,main?TILE:CARPET,holes)
  const ceiling=high?[]:cuts
  m.slab(r.outer,r.h,0xe4dccf,PANEL,ceiling,true)
  for(const cut of ceiling){
    const [a,b,d,e]=bounds(cut)
    for(const u of [b,e])m.box((a+d)/2,r.h+.115,u,d-a,.232,.047,concrete,STONE)
    for(const u of [a,d])m.box(u,r.h+.115,(b+e)/2,.057,.232,e-b,concrete,STONE)
  }
  r.headroom=(x,z)=>ceiling.some(q=>inRing(x,z,q))?r.h+3.75:r.h
  perimeter(r,n===1)
  // Clear out symbols, the front desk and entrance glazing drawn separately.
  const skip=(x:number,z:number,w:number,d:number)=>{
    if(Math.abs(x)>side-.315||Math.abs(z)>side-.315)return true
    if(Math.abs(x+7.2)<1.436&&Math.abs(z-1.449)<2.824)return true
    if(Math.abs(Math.abs(x)-10.628)<1.738&&z>=-.452&&z<4.091)return true
    if(!upper&&Math.abs(x-6.316)<1.715&&z>=14.38&&z<19.089)return true
    if(main){
      if(Math.abs(x)<4.329&&z>12.214)return true
      if(x> -16.826&&x< -5.602&&z>4.48&&z<9.538)return true
      if(x>10.38&&x<17.887&&z>11.249&&z<17.756)return true
    }
    return false
  }
  partitions(r,{color:paint,wood:liner,trim,skip,
    paint:(x,z)=>Math.abs(x)>8.515&&Math.abs(x)<12.88&&Math.abs(z-1.215)<3.69?0xc4b49e:paint,
    door:(x,z)=>{
      if(skip(x,z,0,0))return 'omit'
      if(Math.abs(x+5.703)<.261&&Math.abs(z-1.43)<2.771)return 'omit'
      if(n===1&&(x< -12.949||z< -3.219&&x<5.462||z>=14.216&&x<4.028))return 'closed'
      if(main&&x< -6.249&&z< -4.532)return 'closed'
      if(n>=3&&wash(x,z))return 'closed'
      return 'open'
    }})
  const bank=n===1?1.617:1.435
  r.elevator(-5.645,bank,half,true,porterStops,'Dana Porter',1.026)
  // Put the call point alongside the door, aligned with the central aisle.
  const at=r.world(-4.601,.654)
  r.lift!.x=at[0];r.lift!.z=at[1]
  // Its back goes 10 mm into the stone, which stands at x -5.65.
  m.box(-5.5595,1.531,bank-.017,.201,2.14,.453,bronze,WOOD)
  r.label(String(n),-5.451,1.719,bank-.017,.399,.531,half,ink,amber)
  r.label('FLOOR',-5.451,1.165,bank-.017,.394,.201,half,ink,ivory)
  r.block(-5.5595,bank-.017,.201,.453,0,2.6)
  if(main)loungeCeiling(r)
  if(n>=3){
    const count=n===3?36:24
    for(let s=0;s<4;s++)m.frame(0,0,0,s*half,()=>{
      const height=main?.465:n===3?.204:.889
      m.box(0,height*.5,side-.102,side*2,height,.14,0xddcbb6,PLASTER)
      m.box(0,height,side-.194,side*2,.066,.38,liner,WOOD)
      for(let i=0;i<=count;i++){
        const x=(i/count-.5)*side*2
        m.box(x,(height+r.h)/2,side-.094,side*1.409/count,r.h-height,.149,paint,PLASTER)
      }
    })
  }
  // The stone lift shaft reaches the ceiling, from x -7.88 to -5.65. Leave out
  // any light whose housing would enter it, and light the doors from in front.
  const row=upper?2.91:3.229,long=1.671,shaft=(z:number)=>Math.abs(z-bank)<2.8+.051
  const extra=coreStairs.map(([x,z]):[number,number,number]=>[x,z-.55,2.513])
  for(let z=r.bounds[1]+row*.5;z<r.bounds[3];z+=row)if(shaft(z))extra.push([-4.69,z,long])
  porterLights(r,upper?3.272:4.096,row,long,(x,z)=>cuts.some(q=>inRing(x,z,q))||main&&x>4.1&&z>5||
    shaft(z)&&Math.abs(x+6.765)<1.115+.021,extra,main?lowered:undefined,soffit)
}

const concrete=0xbcb19e
function service(r:Room){
  const {m}=r
  // A double vestibule with separate inward and outward lanes.
  for(const s of [-1,1]){
    const w=1.499
    pane(r,s*pitch/2,(12.62+sill)/2,sill-12.62,half,[],'','full')
    pane(r,s*pitch/4,16.207,pitch/2,0,[s*(w-pitch/4)],'','full',1.812)
  }
  for(let i=0;i<7;i++){
    const x=(i-3)*1.004
    r.prop('gate',x,12.932)
    r.block(x,12.932,.108,.463,0,1.121,false)
  }
  r.carpet(0,15.823,7.943,5.771,0x595651)
  hanging(r,'DANA PORTER LIBRARY',0,12.773,0,5.373,3.086)
  r.zone('Library Help Desk',-11.432,8.11,12.608,7.381)
  // One dark counter, as in the 2008 and archived library desk photos. The
  // straight run continues the curve at the same height and depth.
  const counter=(x:number,z:number,w:number,a:number,lip=.019)=>{
    m.box(x,.549,z,w,1.103,.604,0x3b3534,WOOD,a)
    m.box(x,1.121,z,w+lip,.066,.787,0x463c38,WOOD,a)
    r.block(x,z,w-.017,.643,a,1.133,false)
  }
  // It ends against the wall to the west. The curve's flat sections meet
  // slightly outside its radius, so line up with that corner.
  const west=-17.19,start=porterDesk(0,deskRadius*(1/Math.cos(half/24)-1))
  const wide=start.x-west,mid=west+wide/2
  counter(mid,start.z,wide,0,0)
  r.label('Ask us',mid,.754,start.z+.315,3.4,.564,0,ink,ivory,'uw')
  hanging(r,'Ask us',mid,start.z,0,4.59,2.934,ink,0xffedbc)
  for(const u of [-1.583,1.583]){
    r.prop('display',mid+u,start.z,pi,1.136)
    r.prop('chair-grey',mid+u,start.z-.856,0)
  }
  for(const u of [-.58,1.39])r.patron('counter',mid+u,start.z-.802,0)
  for(let i=0;i<12;i++){
    const a=(i+.5)*half/12,{x,z}=porterDesk(a)
    counter(x,z,.681,a)
    if(i===3||i===7)r.prop('display',x,z,a+pi,1.136)
  }
  for(const x of [-11.8,-10.332,-8.833])r.shelf(x,5.751,2,half,'lowStack')
  // Computer banks and accessible study spaces in the south-west.
  computerRow(r,-19.853,15.118,half,7)
  for(let j=0;j<6;j++){
    const a=(j+.5)*half/6
    r.bench('workstation',-15.21-3.079*Math.cos(a),13.952+3.079*Math.sin(a),half+a)
  }
  for(const x of [-13.881,-10.667])studyCluster(r,x,12.37,3)
  r.plant(-18.606,18.287)
  for(let i=0;i<3;i++)r.bench('workstation',-5.241,12.889+1.813*i,-half)
  r.bench('carrel',-5.272,19.534,pi)
  // Browsers Café occupies the corner next to the IST service area.
  r.carpet(12.884,8.49,15.355,7.066,0xc79760,0,BOARD)
  r.zone('Browsers Café',12.081,8.362,13.173,7.13)
  kiosk(r,'Browsers Café',8.679,5.997,0,6.336,2.691,0x4f3528,false,true)
  for(let i=0;i<6;i++){
    const a=.389*Math.sin((i-2.5)*.719),x=7.336+i*.723,z=9.713+Math.cos((i-2.5)*.719)*.439
    m.box(x,.518,z,.777,1.046,.63,0xb0794d,WOOD,a)
    m.box(x,1.099,z,.858,.073,.766,0xe7dbbc,STONE,a)
    r.block(x,z,.774,.671,a,1.123,false)
    r.prop('stool',...local(x,z,a,0,.602),a)
    if(i%2===0)r.lamp(x,z,0xffdfae,.218,2.645)
  }
  for(let i=0;i<3;i++){
    const x=14.395+i*2.174
    studyCluster(r,x,7.571,2)
    r.lamp(x,7.571,0xffefbd,.27,2.53)
  }
  desk(r,13.432,13.237,5.747,pi,'IST Service Desk',0xb3957b)
  r.zone('IST Service Desk',13.1,14.04,7.27,5.237)
  for(let j=0;j<6;j++)r.bench('carrel',12.399+j*1.357,19.668,pi)
  for(let i=0;i<8;i++)r.bench('carrel',19.634,10.085+i*1.201,-half)
  for(let i=0;i<4;i++)r.lamp(16.5,12.28+i*2.1,0xffe8ac,.285,2.834)
  r.shelf(10.114,18.132,2,0,'lowStack')
  r.label('Waterloo Reads',10.113,1.431,18.152,2.164,.258,pi,ink,ivory)
  m.box(10.116,1.196,18.201,2.228,.733,.079,ink,WOOD)
  r.block(10.114,18.183,2.17,.111,0,1.564)
}
function main(r:Room){
  service(r)
  for(const x of [9.263,10.866,12.475,14.083,15.693,17.297])shelving(r,x,-15.297,.487,6.237)
  for(const x of [14.093,15.682,17.297])shelving(r,x,.046,.462,7.196)
  for(let i=0;i<10;i++)r.bench('carrel',19.727,-14.947+i*1.848,-half)
  for(let i=0;i<5;i++)r.bench('carrel',10.02+i*1.857,-19.811)
  for(const x of [7.095,10.76,15.343])computerRow(r,x,-7.854,half,x===10.76?2:3)
  for(let j=0;j<3;j++)r.bench('workstation',3.367,-17.067+j*1.338,-half)
  studyCluster(r,.768,-17.947,3,.079)
  loungeFloor(r)
  loungeMural(r.m)
  loungeSeating(r)
  r.zone('Library Accessibility Services',3.873,-16.237,7.729,7.994)
  r.zone('Reference collection',14.511,-9.471,11.541,21.074)
  notices(r,8.263,-4.581,pi,4.583,['Waterloo Reads','WATERLOO','Book a room','Workshops'],0x456557)
}


function shelving(r:Room,x:number,z:number,w:number,d:number,sides?:number[]){
  const a=w<d?half:0,length=Math.max(w,d),deep=clamp(Math.min(w,d),.409,.593)
  const count=Math.max(1,Math.round(length/1.16)),len=length/count
  for(let i=0;i<count;i++){
    const pos=local(x,z,a,(i-(count-1)/2)*len,0)
    const e=r.items.add('stack',pos[0],0,pos[1],a).elements
    for(let j=0;j<3;j++){
      e[j]*=len/1.204;e[8+j]*=deep/.603
    }
  }
  r.block(x,z,length,deep,a,2.235,true)
  bookcase(r,x,z,a,length,deep,sides)
}
function carrel(r:Room,x:number,z:number,a:number,w=.883){
  const e=r.items.add('carrel',x,0,z,a).elements
  for(let j=0;j<3;j++)e[j]*=w/1.035
  r.block(...local(x,z,a,0,.124),w-.018,1.018,a,1.296,false)
  const k=local(x,z,a,0,.547)
  if(r.rnd()<.24)r.patron('study',...k,a+pi)
  else r.seat(...k,a+pi)
}
function tableBank(r:Room,x:number,z:number,w:number,d:number){
  const a=d>w?half:0,length=Math.max(w,d),depth=Math.min(w,d),edge=Math.max(Math.abs(x),Math.abs(z))
  const single=edge>15.601&&depth<1.313
  const right=Math.abs(z)>Math.abs(x)?Math.sign(z):Math.sign(x)
  const count=Math.max(1,Math.round(length/.961))
  r.m.frame(x,0,z,a,()=>{
    r.m.box(0,.712,0,length,.086,depth,0xc09060,WOOD)
    r.m.box(0,.653,0,length-.053,.033,depth-.083,bronze,WOOD)
    for(const i of [-1,1])for(const s of [-1,1])
      r.m.box(i*(length/2-.071),.343,s*(depth/2-.074),.074,.669,.074,ink)
    if(count>=3)book(r.m,-.672,.771,-.09,.32,0x974d3e)
  })
  for(let i=0;i<count;i++)for(const j of single?[-right]:[1,-1]){
    const u=length*((i+.5)/count-.5)
    r.prop('chair-black',...local(x,z,a,u,(depth*.5+.209)*j),a+(j>0?pi:0))
  }
  r.block(x,z,length,depth+.037,a,.846,false)
}
const range:Record<number,string>={6:'AC1 – DS549',7:'DS550 – HE9999',8:'HF1 – NK3999',9:'NK4000 – PR6067',10:'PR6068 – ZZ'}
function stacks(r:Room){
  const n=r.level,raw=furnishings[n],m=r.m
  const wide=n===3
  for(const [x,z,w,d] of raw.shelves){
    // Perimeter tables use the same colour as books. Paired short leaves
    // at study rooms are labelled with the individual study markers instead.
    if(Math.min(w,d)>.674||Math.min(w,d)<.328)continue
    if(!wide&&x> -3&&x<5&&z< -4.63)continue
    if(!wide&&Math.abs(x)<6&&z< -1.959)continue
    if(wide&&Math.abs(x-6.312)<1.596&&z>12.236&&z<19.672)continue
    shelving(r,x,z,w,d)
  }
  if(wide)return
  for(const [x,z,w,d] of raw.desks){
    if(Math.max(Math.abs(x),Math.abs(z))<14.367)continue
    const a=Math.abs(x)>Math.abs(z)?(Math.abs(x)>15.42?pi:0):(z< -15.427?half:-half)
    carrel(r,x,z,a,Math.max(w,d)-.013)
  }
  for(const [x,z,w,d] of raw.tables){
    if(Math.max(Math.abs(x),Math.abs(z))<14.291)continue
    if(Math.max(w,d)<1.205)continue
    // A west window counter touches the end of a group table on the
    // sixth-floor map. A single bounding box would put seats in the glass.
    if(n===6&&x< -15&&d>2.3&&w>1.9){
      tableBank(r,x,z-.463,w,1.402)
      tableBank(r,x-.555,z+.703,.853,1.306)
    }else tableBank(r,x,z,w,d)
  }
  const tag=range[n]
  for(const x of [-4.78,4.74])hanging(r,tag,x,5.42,0,2.45,2.83,0x40433a)
  const zone=n===10?'Group study':n===6||n===9?'Quiet study':'Silent study'
  hanging(r,zone,-4.469,-2.519,pi,2.06,2.813,n===10?ink:0x40433a)
  r.zone('Dana Porter · '+n+' · '+tag,0,10.472,26.671,9.731)
  if(n===7){
    r.zone('Reflection Space',7.174,1.635,3.015,5.838)
    r.carpet(7.13,1.174,2.238,4.876,0x788983)
    r.bench('seat-blue',7.124,3.496,pi)
    r.plant(6.727,.493)
  }
  if(n===6){
    // Self-service locker run between the two shorter east stacks.
    for(let j=0;j<3;j++){
      const x=5.979+j*.838
      m.box(x,1.055,1.392,.828,2.123,.521,0x6292a8,STEEL)
      for(const y of [.534,1.552]){
        m.box(x,y,1.678,.807,1.008,.068,0x76a2b5,STEEL)
        m.box(x+.249,y+.22,1.714,.174,.197,.067,silver,STEEL)
        for(let k=0;k<4;k++)m.box(x,y+.27+k*.032,1.714,.26,.013,.035,ink)
      }
    }
    r.block(6.817,1.428,2.516,.611,0,2.188)
  }
  if(n===9){
    for(const z of [-.286,2.217])r.bench('sofa-blue',-15.566,z,half)
  }
  if(n===10){
    r.zone('Group study · 10B',.825,-4.719,4.517,3.636)
    r.pod(...pod)
  }
  if(n!==10)r.bench('workstation',.701,-4.406,0)
  for(const j of [-1,1]){
    const x=j>0?13.175:-13.495,z=j>0?9.467:-6.893
    if(n===7||n===10)r.patron('browse',x,z,j>0?-half:half)
  }
}

function readingFloor(r:Room){
  stacks(r)
  const {m}=r
  const desks=furnishings[3].desks
  for(const [x,z] of desks){
    if(z>23.3&&x<21.41)carrel(r,x,z,half,.913)
    else if(x< -23.17&&z>5.59)carrel(r,x,z,0,.882)
    else if(x>23.348&&z>11.64&&z<20.449){
      const second=desks.some(([u,v])=>Math.abs(u-x)<.1&&z-v>.85&&z-v<1.32)
      carrel(r,x,z,second?0:pi,.918)
    }
  }
  r.zone('Geospatial Centre',18.382,-14.832,12.568,17.801)
  r.zone('Learning Lab',8.087,-18.517,10.003,9.638)
  r.zone('Computer Lab',18.851,.404,11.724,8.837)
  r.zone('Government Publications',-16.326,-7.958,7.309,26.564)
  r.zone('Journals & Periodicals',-7.025,14.626,27.345,17.514)
  r.zone('Group Study',18.719,8.417,11.566,6.981)
  for(let z of [-1.824,.701,3.151])computerRow(r,19.339,z,0,6)
  for(let x of [16.187,19.295,22.403])studyCluster(r,x,8.502,4,.52)
  for(let z of [-20.72,-17.227,-13.734,-10.241])r.pod(17.718,z)
  for(let j=0;j<7;j++)r.bench('workstation',23.566,-21.721+j*1.694,-half)
  for(const z of [-22.214,-19.283,-16.352])computerRow(r,8.482,z,0,4)
  for(const z of [-1.332,.08,1.492,2.887])shelving(r,0,z,5.019,.47)
  for(const [x,z] of [[6.891,7.39],[10.86,9.618]])r.pod(x,z,.278)
  for(let j=0;j<4;j++){
    const z=-6.337+j*3.235
    r.pod(-22.198,z,half)
  }
  for(let j=0;j<4;j++){
    const a=.57+j*half
    r.bench('seat-blue',7.213+2.272*Math.sin(a),-7.743+2.272*Math.cos(a),pi+a)
  }
  hanging(r,'Geospatial Centre',12.606,-5.773,-half,2.577)
  r.bench('vend',8.011,-.164,-half)
  r.counter(words('porter.counter.get-a-snack'),7.489,-.164,'snack')
  for(let i=0;i<3;i++){
    const x=4.579+i*.965
    m.box(x,.538,2.479,.901,1.069,1.055,ivory,PLASTER)
    m.box(x,1.112,2.479,.913,.111,1.067,ink)
    m.box(x,1.225,2.611,.874,.153,.796,0xe5e7e7)
    m.box(x,.735,1.944,.626,.096,.023,ink)
    r.block(x,2.47,.915,1.068,0,1.317)
  }
}

function lower(r:Room){
  r.zone('Doris Lewis Rare Book Room',-.428,17.43,7.924,5.173)
  r.zone('Microform Room',15.14,-7.899,18.314,8.106)
  r.zone('Group Study',.116,8.81,7.411,8.861)
  for(const [x,z] of [[-.571,5.882],[2.257,8.773],[-.262,11.689]])studyCluster(r,x,z,4,.214)
  computerRow(r,3.338,1.228,-half,3)
  for(let j=0;j<3;j++)r.bench('seat-blue',-3.711,6.221+j*1.788,half)
  // 107A has a full wall at the north, two doors at the south. Put
  // the backs tight to the wall and stop before each jamb.
  shelving(r,14.608,-11.645,15.675,.47,[1])
  for(const z of [-9.232,-7.141])shelving(r,17.821,z,7.323,.511)
  shelving(r,16.512,-4.718,4.764,.511,[-1])
  shelving(r,22.076,-4.718,2.923,.511,[-1])
  r.pod(9.872,-7.092)
  desk(r,-1.299,18.896,3.057,pi,'Special Collections & Archives',0x7c4f3e,1)
  r.plant(2.58,17.282)
  hanging(r,'Lower floor',-4.364,-2.42,pi,2.332)
}

export function porter(r:Room){
  core(r)
  if(r.level===1)lower(r)
  else if(r.level===2)main(r)
  else if(r.level===3)readingFloor(r)
  else stacks(r)
}
