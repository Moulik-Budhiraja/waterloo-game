import {label as words} from './things/localized-text-system/city.ts'
import {notices} from './academic-space.ts'
import {fanRooms,opening} from './coutts-halls.ts'
import {axis,couttsBelow,couttsLevel,couttsLift,couttsOutline} from './coutts-plan.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {bounds,boxRing,inRing,local,segments,type Ring,type Pt} from './geo.ts'
import {lightGrid,partitions,perimeter,stripLight} from './measured.ts'
import {CARPET,CMU,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,STONE,TILE,WOOD} from './mesh.ts'
import type {Room} from './room.ts'
import {flight,guard,returnStair,radialStair,radialCut} from './stairs.ts'
import {computerRow} from './lab.ts'
import {couttsClass,teachingZone} from './coutts-classes.ts'
import {couttsReturns,rearSill} from './coutts-landing.ts'
import {fanLining} from './coutts-fan.ts'

const warm=0xebe3d5,trim=0x554b44,oak=0xb3895d
const diagonal=(s:number):[Pt,Pt]=>[[16.272,axis+s*9.048],[19.622,axis+s*14.885]]
const pair=(dir:number)=>({x:-24.24,z:axis+dir*8.408,a:dir>0?pi:0,w:1.582,run:1.81,rest:1.069})
const stairs12:Ring[]=[],stairs23:Ring[]=[]
for(const s of [1,-1]){
  const [p,q]=diagonal(s),length=Math.hypot(p[0]-q[0],p[1]-q[1])
  const a=Math.atan2(p[1]-q[1],q[0]-p[0])
  stairs12.push(boxRing((p[0]+q[0])/2,(p[1]+q[1])/2,length+.059,2.035,a))
  const W=pair(s),l=W.run+W.rest
  stairs23.push(boxRing(W.x,W.z+s*l/2,W.w*2+.044,l+.015,W.a))
}
const well:Ring=Array.from({length:8},(_,k)=>[-4.262+1.922*Math.cos((k+.5)*pi/4),axis+1.922*Math.sin((k+.5)*pi/4)])
const turn=(s:number)=>({x:9.894,z:axis+s*14.046,start:half*s,sweep:-s*pi,radius:2.806,
  width:1.091,steps:22,rise:-couttsLevel[2],lower:2,side:0xd9d2bf})
const floor3=[...stairs23,well,radialCut(turn(1)),radialCut(turn(-1))]
const raised:Ring=[[15.701,-9.537],[20.26,-18.004],[30.231,-9.203],[31.278,-7.492],
  [31.278,5.98],[30.231,7.691],[20.26,16.492],[15.701,8.025]]
const overhang=(x:number,z:number)=>x>15.95&&Math.abs(z-axis)<(x-16)*1.451+5.963
function slabs(r:Room){
  const {m,level:n}=r
  r.outer=n===3?couttsOutline:couttsBelow
  r.bounds=bounds(r.outer)
  r.h=couttsLevel[n+1]-couttsLevel[n]-.217
  const floor2=[...stairs12,opening(r)]
  const lower=n===1?[]:n===2?floor2:floor3,upper=n===1?floor2:n===2?floor3:[]
  r.holes=lower
  m.slab(r.outer,0,n===3?0xbeb29d:0xc6bfb4,TILE,lower)
  if(n===3){
    const left:Ring=[...couttsOutline.slice(0,33),[15.809,17.126],[15.809,-18.638],...couttsOutline.slice(-7)]
    const arch:Ring=[[15.809,17.126],...couttsOutline.slice(33,-7),[15.809,-18.638]]
    m.slab(left,r.h,0xe6ddce,PANEL,[],true)
    m.slab(arch,6.326,0xddd5c7,PANEL,[],true)
    m.box(15.806,(6.33+r.h)/2,axis,.156,6.33-r.h+.11,35.771,0xe1dace,PLASTER)
    r.headroom=(x,z)=>x>15.805?6.326:r.h
  }else{
    m.slab(r.outer,r.h,0xe5dfd3,PANEL,upper,true)
    for(const h of upper)for(const [p,q,w,a] of segments(h,true)){
      m.box((p[0]+q[0])/2,r.h+.102,(p[1]+q[1])/2,w+.011,.224,.037,0xdad6ce,STONE,a)
    }
    r.headroom=(x,z)=>upper.some(h=>inRing(x,z,h))?r.h+couttsLevel[n+2]-couttsLevel[n+1]:r.h
  }
  perimeter(r,n<3)
}
function access(r:Room){
  const {m,level:n}=r
  for(const s of [-1,1]){
    const [from,to]=diagonal(s)
    if(n!==3){
      const y=couttsLevel[1]-couttsLevel[n]
      flight(r,{from,to,width:1.931,lower:1,y,rise:couttsLevel[2]-couttsLevel[1],
        draw:n===1,landing:1.008,steps:10,brushed:true,edge:0x6d6155})
    }
    radialStair(r,turn(s))
    const q=pair(s)
    returnStair(r,q.x,q.z,q.a,q.w,q.run,q.rest,-couttsLevel[2],2,false,-s)
    if(n===3){
      const x=-7.775,z=axis+s*19.03
      r.label('EXIT',x,2.498,z,1.107,.303,s>0?pi:0,0x225d42,ivory)
      r.carpet(x,axis+s*20.266,3.769,2.129,0x494440)
      notices(r,s>0?-9.303:-6.234,axis+s*14.203,s*half,3.385,['ENGINEERING','Events','WATERLOO'],0x862b67)
    }
    if(n===2){
      r.label('201',21.576,2.584,axis+s*14.756,.867,.28,s<0?-.58:pi+.58,0x493126)
      const txt=s<0?'Engineering 2':'Douglas Wright'
      const u=s<0?-.626:-7.764,v=axis+s*11.888
      m.box(u,2.591,v,2.637,.386,.123,ink)
      r.label(txt,u,2.59,v-.071*s,2.543,.298,s>0?pi:0,0x275c4d)
    }
  }
  r.elevator(...couttsLift,0,false,[1,2,3],'Coutts',.823)
  if(n===3){
    for(const [a,b,w,yaw] of segments(well,true))guard(r,(a[0]+b[0])/2,0,(a[1]+b[1])/2,w+.019,yaw,0x9a734c,.179)
  }
  if(n===2){
    for(const s of [-1,1]){
      for(let j=0;j<4;j++){
        const x=-6.501+j*1.467,z=axis+s*2.996
        r.bench('seat-'+(j%2?'yellow':'blue'),x,z,s>0?0:pi)
      }
      for(const x of [-9.62,1.306]){
        m.post(x,0,axis+s*4.84,r.h,.233,0x9e9388,16,.233,STONE)
        r.wall([x,axis+s*4.84],[x,axis+s*4.84],.225)
      }
    }
    for(let i=0;i<8;i++){
      const a=i*pi*.25
      m.post(-4.262+1.669*Math.sin(a),3.717,axis+1.669*Math.cos(a),3.452,.026,silver,6)
      m.post(-4.262+1.669*Math.sin(a),3.591,axis+1.669*Math.cos(a),.137,.211,0xffda97,16,.211,LIGHT)
    }
    r.zone('Coutts · Concourse',-4.233,axis,11.557,10.387)
  }
  if(n===1){
    for(const [j,type] of ['vend','drinks','vend','drinks'].entries()){
      const x=10.564+j*.883
      r.bench(type,x,4.849,0)
      r.counter(type==='vend'?words('coutts.counter.get-a-snack'):words('coutts.counter.get-a-drink'),x,5.451,type==='vend'?'snack':'drink')
    }
    helix(r)
    notices(r,-12.287,4.356,0,4.479,['ENGINEERING','ENGSOC','Co-op','Events'],0x802c79)
    notices(r,-12.287,-5.884,pi,4.478,['Lectures','WATERLOO','Orientation'],0x765d4a)
  }
}
function helix(r:Room){
  // RCH 108 occupies the full bay behind both doors on the west side
  // of passage 123. The position counts are published, the rows inferred.
  r.zone('Helix · RCH 108',-12.474,axis,10.931,9.502)
  r.carpet(-12.474,axis,10.352,9.491,0x635f5b)
  for(const s of [-1,1]){
    const n=s<0?4:3
    computerRow(r,-12.786,axis+s*4.198,s<0?0:pi,n,false,2)
    computerRow(r,-12.786,axis+s*.415,s<0?pi:0,n,true,n)
    const z=axis+s*4.011
    r.label('108   HELIX',-6.983,2.202,z,.947,.231,half,0x492f41)
  }
  notices(r,-17.742,axis,half,2.918,['Engineering Computing','Help desk','WATERLOO'],0x703066)
  r.zone('RCH 123B',-4.857,axis,2.183,6.871)
  r.zone('RCH 123A',.27,axis,2.475,9.47)
  for(const x of [-1.087,-5.709])for(const z of [-2.701,1.193]){
    r.m.post(x,0,z,r.h,.191,0xbeb8ad,12,.191,STONE)
    r.wall([x,z],[x,z],.189)
  }
  for(const x of [-5.207,-.392])for(let j=-2;j<=2;j++){
    r.bench('carrel',x,axis+1.065*j,x< -3?half:-half)
  }
}
function structure(r:Room){
  const n=r.level
  const skip=(x:number,z:number,w:number,d:number)=>{
    const t=Math.abs(z-axis)
    if(n>=2&&x>9.483&&x<13.87&&t>10.068&&t<17.878&&Math.hypot(x-9.894,t-14.046)<4.127)return true
    if(n===2&&x>8.83&&x<10.18&&t>16.139)return true
    if(x>=5.862&&x<8.727&&z>1.222&&z<4.386)return true
    if(n===1){
      if(x>14.001&&t<5.907)return true
      if(x>14.81&&x<23.187&&t>7.392&&t<17.679&&t>(x-14.8)*.947+5.351)return true
    }else if(n===2){
      // The black silhouettes of concrete stair flights were hatched
      // in the plot. Replacing them by vertical walls would hide the run.
      if(x>14.46&&t>7.027&&x<23.814&&t<18.008)return true
      if(x>15.149&&x<21.637&&t<5.186)return true
      if(x<(z<axis?-21.69:-19.75)&&x> -27.26&&t>5.957&&t<11.223)return true
    }else{
      if(fanLining(x,z,d))return true
      if(x< -19.639&&x> -27.05&&t>6.157&&t<11.223)return true
      if(x>14&&t>6.996&&x<19.12&&t<13.758&&Math.min(w,d)<.131)return true
    }
    return false
  }
  partitions(r,{skip,color:warm,trim,wood:oak,
    sill:(x,z)=>rearSill(r,x,z),
    finish:(x,z)=>n===1&&x<10.2&&Math.abs(z-axis)>5.935?CMU:PLASTER,
    paintDoor:(x,z)=>n===1&&z< -11.83&&x> -8.06&&x< -4.93?0xaf4e31:undefined,
    top:(x,z,w,d)=>n===3&&x>15.76?6.326:n===1&&x>13.31&&x<15.21&&Math.abs(z-axis)<4.06?6.888:r.h,
    paint:(x,z,w,d)=>n===1&&x>13.794||n===3&&x>=15.6?0xddd2bc:
      n===2&&Math.abs(x-3)<2.145&&Math.abs(z-axis)<4.99?0x9c754e:warm,
    door:(x,z,vertical)=>{
      if(skip(x,z,.91,.136))return 'omit'
      if(n===3&&(Math.abs(z-axis)>18.39||x< -24.717||Math.abs(z-axis)>8.612&&x>8.924&&x<14.77))return 'omit'
      if(n===3&&x< -9&&Math.abs(z-axis)>15.57&&Math.abs(z-axis)<17.54&&x< -15)return 'omit'
      if(n===1&&(x>5.43&&x<14.132&&z> -6&&z<4.478||x> -19.7&&x< -17.105))return 'closed'
      if(n===1&&x> -8.06&&x< -4.93&&z< -11.83)return 'closed'
      // The arrows through the short flights on RCH-02 have straight
      // tread marks but no hinge or swing arc.
      if(n===2&&(Math.abs(x+19.9)<.061&&z> -9.781&&z< -8.341||
        Math.abs(x-6.75)<.051&&Math.abs(z-7.79)<.056))return 'omit'
      if(n===2&&x>2.983&&x<13.981&&z<4.478&&z>-6)return 'closed'
      return 'open'
    }
  })
}
export function coutts(r:Room){
  slabs(r)
  structure(r)
  access(r)
  fanRooms(r)
  couttsReturns(r)
  for(const room of r.plan.data.assembly?.['RCH-'+r.level]?.[4]||[])couttsClass(r,room)
  const n=r.level
  lightGrid(r,3.328,3.07,1.276,(x,z)=>teachingZone(r,x,z)||r.headroom(x,z)>r.h+.139||n===2&&x>15||n===1&&x>14)
  for(const s of [-1,1])for(const x of [-18.922,-13.482,-7.264,-2.106,3.967,9.764,14.511]){
    stripLight(r,x,axis+s*6.415,1.83)
  }
}
