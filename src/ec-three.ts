import {inRing,local,type Ring} from './geo.ts'

import {CARPET,LIGHT,PAINT,PANEL,PLASTER,STEEL,TERRAZZO} from './mesh.ts'
import {half,ink,ivory,pi,silver} from './furniture.ts'
import {lightGrid,partitions,perimeter} from './measured.ts'
import type {Room} from './room.ts'
import {ecThreeCuts,ecThreeStairs} from './ec-three-stairs.ts'
import {ecThreeRoof,ecThreeUpper} from './ec-three-plan.ts'
import {teachingLibrary} from './ec-three-library.ts'

const cream=0xe6e1d6,trim=0x61574c,marble=0xc7bdae,gold=0xffd34b
const gallery:Ring=[...ecThreeUpper.slice(0,9),[19.935,18.552],[19.935,12.694],
  [20.257,12.391],[25.539,12.391],...ecThreeUpper.slice(15)]

function visitors(r:Room){
  const ground=r.level===1
  perimeter(r)
  // Closed offices border the public route. Keep both circulation
  // doors from the front lobby and the branch to 2037 open.
  partitions(r,{color:cream,wood:0xb78d63,trim,cladding:.49,
    skip(x,z,w,d){
      if(x< -18.74&&z>16.69)return true
      if(x>=14.597&&x<18.033&&z>=12.22)return true
      if(x>21.57&&x<24.69&&z>5.121&&z<8.237)return true
      if(ground&&x>17.966&&z>14.918)return true
      if(ground&&x>21.663&&z>11.19)return true
      if(!ground&&x>18.99&&z>12.054)return true
      return w*d<.002
    },
    door(x,z){
      if(x< -18.64&&z>16.764)return 'omit'
      if(x>21.5&&z>6.92&&z<8.511)return 'omit'
      if(x>20.123&&x<20.908&&z>10.29&&z<11.357)return 'open'
      if(!ground&&(Math.hypot(x-2.51,z+14.188)<.356||
        Math.hypot(x-11.73,z-9.87)<.18||Math.hypot(x-20.51,z-7.93)<.18||
        Math.hypot(x-19.3,z+4.21)<.18))return 'open'
      if(ground&&z>12.288)return 'omit'
      return 'closed'
    }})
  const m=r.m
  if(ground){
    // The two first-floor approaches are separate. The east turn
    // feeds the public lift. The south foyer is a stair entrance only.
    r.divider(-22.711,16.932,6.681,0,cream)
    r.divider(-19.357,17.825,1.776,half,cream)
    r.divider(14.957,15.653,5.961,half,cream)
    r.divider(16.483,12.642,3.097,0,cream)
    r.divider(14.797,9.488,6.551,half,cream)
    r.divider(18.437,7.769,7.295,0,cream)
    r.divider(24.946,7.781,1.511,0,cream)
    // Two doors to the visitor lobby are offset. The angled screen
    // leaves a diagonal passage from the mat to the lift or stairs.
    m.frame(19.608,0,17.183,pi/4,()=>{
      for(const s of [-1,1]){
        m.box(.176+s*1.717,1.702,0,.109,3.405,.181,trim,STEEL)
        m.box(.176+s*.648,1.162,0,.071,2.324,.133,trim,STEEL)
        m.box(.176+s*1.223,1.221,.003,1.094,.032,.081,ivory,PAINT)
        r.glass.face(...m.world(.176+s*1.218,1.159,0),1.081,2.32,0x8f9b96,0,pi/4)
        r.wall(local(19.608,17.183,pi/4,.176+s*.668,0),local(19.608,17.183,pi/4,.176+s*1.772,0),.05,2.358)
      }
      m.box(.176,2.883,0,3.523,1.165,.124,cream,PLASTER)
      m.box(.176,2.366,.037,3.562,.114,.153,trim,STEEL)
      r.label('2    /    CTE    CEL',.176,2.697,.084,1.741,.277,0,ink,gold)
      r.label('EXIT',.176,2.624,-.081,.781,.246,pi,0x196957,ivory)
    })
    r.divider(22.768,14.292,2.391,-pi/4,cream,NaN,true)
    r.label('1801',22.717,1.592,14.422,.618,.271,-pi/4)
    r.plant(25.358,14.837)
    // The university places a defibrillator case at the main entrance.
    m.frame(21.572,0,12.145,-half,()=>{
      m.box(0,1.379,-.168,.602,.711,.25,0xc94b3a,STEEL)
      m.box(0,1.379,-.036,.498,.528,.035,ivory)
      m.box(0,1.388,-.008,.289,.263,.054,0x308575)
      r.label('AED',0,1.901,-.043,.528,.228,0,0x187964,ivory)
    })
    r.zone('Front lobby',21.865,15.667,9.364,8.434)
    return
  }
  // Stair 2821 meets the open south gallery through a single door.
  r.divider(-22.84,17.018,6.3,0,cream)
  r.divider(-19.704,17.731,1.48,half,cream,0)
  r.divider(-20.564,18.472,1.743,0,cream)
  r.divider(14.949,15.591,5.888,half,cream)
  r.divider(16.47,12.643,3.079,0,cream)
  r.divider(24.946,7.781,1.511,0,cream)
  // The public corridor runs beside the open office banks. Keep
  // the low screens off circulation and out of the door clearances.
  function edge(x:number,z:number,w:number,a=0){
    const h=1.646
    m.frame(x,0,z,a,()=>{
      m.box(0,h*.5,0,w,h,.086,0x877e73,PAINT)
      m.box(0,h-.969,0,w-.042,1.27,.097,0xbdb5a5)
      m.box(0,h+.018,0,w+.031,.046,.101,0x645953)
      const n=Math.ceil(w/1.612)
      for(let j=0;j<=n;j++)m.box((j/n-.5)*w,h/2,0,.034,h,.119,0x817970,STEEL)
    })
    r.wall(local(x,z,a,-w/2,0),local(x,z,a,w/2,0),.066,h,true)
  }
  // Drawn as dashed lines on EC3-02. Keep the full 2807 cross aisle,
  // twin side aisles 2814/2816 and the turns into 2805 and 2808.
  const along=(a:number,b:number,z:number)=>edge((a+b)/2,z,b-a)
  const across=(x:number,a:number,b:number)=>edge(x,(a+b)/2,b-a,half)
  // South stair, outer row and centre banks.
  for(const z of [1.611,6.724,11.828,16.9])along(-25.727,-17.851,z)
  across(-17.851,1.611,16.9)
  across(-16.518,13.226,18.527)
  along(-16.518,-6.724,13.226)
  for(const [left,right]of [[-15.819,-10.634],[-7.927,4.298]]){
    along(left,right,1.733)
    along(left,right,11.812)
    across(left,1.733,11.812)
    across(right,1.733,11.812)
  }
  across(-2.863,1.733,11.812)
  along(-2.863,4.298,3.099)
  across(-1.335,-4.357,.425)
  along(-10.795,-1.335,.425)
  across(4.298,-4.184,1.733)
  along(1.31,4.298,-4.184)
  // Centre gallery and lobby return.
  across(6.419,-4.184,.994)
  across(6.443,.994,9.081)
  along(6.419,11.614,.994)
  along(6.443,11.614,9.081)
  along(6.419,7.641,-4.184)
  across(21.586,-4.201,5.371)
  along(21.586,25.532,5.371)
  // North gallery terminates at the transverse walk to 2037.
  along(4.564,21.47,-16.79)
  across(4.564,-19.703,-16.79)
  across(3.379,-10.71,-5.598)
  along(3.379,4.712,-10.71)
  across(4.712,-12.731,-10.71)
  along(4.712,4.899,-12.731)
  across(4.899,-15.669,-12.731)
  along(4.899,8.508,-15.669)
  along(3.379,11.499,-5.598)
  across(11.499,-6.927,-5.598)
  for(const x of [12.938,19.676])across(x,-15.669,-5.598)
  for(const z of [-15.669,-5.598])along(12.938,19.676,z)
  r.zone('Centre for Extended Learning',14.483,-.872,13.894,15.786)
  r.zone('Centre for Teaching Excellence',-7.596,4.481,26.682,19.129)
}

function wayfinding(r:Room){
  const m=r.m,up=r.level===2
  r.label(up?'CTE     /     CEL':'2    /    CTE     CEL',20.483,2.546,10.986,2.12,.316,0,ink,gold)
  r.label('EXIT',20.57,2.462,10.668,.771,.241,pi,0x247254,ivory)
  m.frame(17.637,0,9.356,0,()=>{
    m.box(0,1.543,0,2.097,1.015,.062,ink,PAINT)
    m.box(-.964,1.543,.037,.083,1.017,.022,gold)
    r.label('EC3',-.574,1.826,.04,.537,.217,0,ink,gold)
    r.label('Teaching Excellence',.014,1.531,.04,1.7,.192)
    r.label('Extended Learning',.014,1.277,.04,1.698,.19)
  })
  if(!up)return
  const marker=(x:number,z:number,a:number,w:number,text:string)=>{
    m.frame(x,0,z,a,()=>{
      for(const s of [-1,1])m.post(s*w*.417,2.764,0,r.h-2.757,.018,silver,5)
      m.box(0,2.686,0,w,.342,.069,ink)
      r.label(text,0,2.691,.043,w-.076,.296,0,ink,gold)
      r.label(text,0,2.691,-.043,w-.076,.296,pi,ink,gold)
    })
  }
  marker(-17.215,15.136,0,1.603,'CTE    /    2')
  marker(5.384,9.68,0,1.921,'2037     Library')
  marker(11.236,-5.069,half,1.805,'CTE     Library')
  marker(2.732,-8.572,0,1.856,'Library    2037')
}
export function ecThreeRoom(r:Room){
  const up=r.level===2,m=r.m
  r.h=3.394
  if(up)r.outer=ecThreeUpper
  r.floorVoids=up?ecThreeCuts:[]
  // The survey only covers the two lower lobbies. Omit the adjoining
  // closed employment space from navigation without cutting the slab.
  r.holes=up?ecThreeCuts:[[[-26.4,-22],[28,-22],[28,5.274],[21.731,5.274],
    [21.731,7.622],[14.684,7.622],[14.684,20.3],[-19.269,20.3],
    [-19.269,16.75],[-26.4,16.75]]]
  m.slab(up?gallery:r.outer,0,up?0x787774:marble,up?CARPET:TERRAZZO,up?ecThreeCuts.slice(0,2):[])
  m.slab(up?ecThreeRoof:gallery,r.h,0xefece3,PANEL,up?[]:ecThreeCuts.slice(0,2),true)
  visitors(r)
  ecThreeStairs(r)
  wayfinding(r)
  if(up)teachingLibrary(r)
  lightGrid(r,3.047,3.046,1.222,(x,z)=>ecThreeCuts.some(p=>inRing(x,z,p))||
    x< -19&&z>16.892||!up&&(x<14.604||z<7.8))
  if(!up){
    m.box(22.091,6.749,15.967,1.26,.083,.494,0xfff5d8,LIGHT)
    m.box(16.382,7.477,14.277,1.496,.081,.511,0xfff4df,LIGHT)
  }
}
