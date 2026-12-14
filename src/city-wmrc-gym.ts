import {local,type Pt} from './geo.ts'
import {STEEL,STONE,PLASTER,PAINT,SLATS,PANEL} from './mesh.ts'
import type {Room} from './room.ts'
import {basketOffset} from './park-plan.ts'
import {practice} from './park-games.ts'
import {circle} from './athletics.ts'
import {lockers} from './icefield.ts'
import {across,along,passage,window,bench,closed,lightGrid,ink,white,ivory,iron,teal,half,pi,alloy,ocean} from './city-wmrc-kit.ts'

const red=0x8f2727,floor=0xd7ab70
export const court:Pt=[134.006,122.25]
function markings(r:Room){
  const {m}=r
  m.frame(court[0],0,court[1],0,()=>{
    m.horizontal(0,.026,0,18.079,33.307,floor,PAINT)
    m.horizontal(0,.033,0,15.022,.056,white)
    circle(m,0,0,1.803,white,.041,0,pi*2,.054)
    for(const s of [-1,1])m.frame(0,0,0,s>0?0:pi,()=>{
      m.horizontal(0,.039,14,15.04,.054,ivory)
      m.horizontal(7.5,.039,0,.054,28.04,ivory)
      m.horizontal(0,.039,8.18,4.923,.054,ivory)
      for(const side of [-1,1]){
        m.horizontal(side*2.45,.039,11.09,.053,5.865,ivory)
        m.horizontal(side*6.619,.039,12.528,.053,2.94,ivory)
      }
      circle(m,0,8.18,1.8,ivory,.043,half,1.5*pi,.055)
      circle(m,0,basketOffset,6.754,ivory,.043,1.773,2*pi-1.773,.06)
      for(let i=0;i<9;i++)circle(m,0,8.18,1.799,ivory,.042,-half+i*pi/9,-half+(i+.53)*pi/9,.045)
    })
    // Three transverse badminton and pickleball courts share the floor.
    for(const y of [-9.446,0,9.446]){
      for(const k of [-1,1]){
        for(const t of [3.056,2.618])m.horizontal(0,.049,y+k*t,13.465,.032,red)
        for(const t of [6.717,5.947,1.978])m.horizontal(k*t,.049,y,.034,6.128,red)
        m.horizontal(k*4.356,.05,y,4.777,.037,red)
      }
      for(const dir of [-1,1])m.post(0,.036,y+dir*3.244,.023,.096,iron,10,.094,STEEL)
    }
  })
}
function hoop(r:Room,side:number){
  const x=court[0],z=court[1]+side*basketOffset,a=side===1?0:pi,{m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,5.872,.996,.142,5.246,.143,ink,STEEL)
    for(const k of [-1,1]){
      m.tube([k*1.255,8.708,2.549],[0,6.711,1.043],.061,.061,ink,6,STEEL)
      m.tube([k*.716,3.792,.427],[0,4.859,1.018],.042,.042,iron,6,STEEL)
      m.box(k*.902,3.487,.416,.048,1.176,.122,white,STEEL)
      m.box(k*.294,3.255,.367,.043,.489,.045,white,PAINT)
    }
    for(const y of [2.894,4.08])m.box(0,y,.411,1.852,.052,.137,y<3?ink:white,STEEL)
    for(const y of [3.036,3.484])m.box(0,y,.368,.624,.052,.055,ivory,PAINT)
    m.box(0,3.053,.322,.137,.086,.176,red,STEEL)
    const at=(t:number,y:number,d:number):[number,number,number]=>[Math.cos(t)*d,y,Math.sin(t)*d]
    for(let j=0;j<16;j++){
      const t=j*pi/8
      m.tube(at(t,3.05,.228),at(t+pi/8,3.05,.228),.012,.012,0xe0470e,5,STEEL)
      for(const k of [-1,1])m.tube(at(t,3.041,.222),at(t+k*.503,2.658,.143),.005,.005,white,4)
    }
  })
  r.glass.face(x,3.494,z+side*.413,1.811,1.107,0xa5b8b9,0,a)
  const origin:Pt=[x,court[1]+side*8.021],yaw=side<0?pi:0
  practice(r.activity,r.group,{kind:'basketball',origin,yaw,range:basketOffset-8.021,flight:1.028,side},
    ()=>.04,r.world(...origin),r.y+.04,r.yaw+yaw)
}

function walls(r:Room){
  const {m}=r
  r.zone('Activity court',...court,18.112,33.27)
  window(r,[124.925,105.493],[124.925,106.682],9.83,.152,2.788)
  passage(r,124.925,107.707,2.056,-half,'ACTIVITY COURT',9.823)
  window(r,[124.925,108.741],[124.925,119.073],9.83,.152,2.788)
  passage(r,124.925,120.091,2.036,-half,'Activity court',9.823)
  window(r,[124.925,121.109],[124.925,136.025],9.83,.152,2.788)
  passage(r,124.925,136.998,1.942,-half,'Activity court',9.823)
  window(r,[124.925,137.963],[124.925,139.047],9.83,.152,2.788)
  window(r,[124.925,105.476],[125.643,105.476],9.831,.146,3.176)
  passage(r,126.749,105.476,2.242,pi,'Activity court',9.83)
  window(r,[127.861,105.476],[134.054,105.476],9.83,.146,3.176)
  across(r,124.912,140.172,139.104,white,9.68)
  across(r,140.172,142.164,139.104,teal,9.68)
  closed(r,141.169,138.966,pi,'EXIT',1.855,ink)
  across(r,142.163,143.204,139.104,white,9.68)
  for(const side of [-1,1]){
    const x=court[0]+side*8.893
    m.box(x,5.637,court[1],.148,5.34,33.209,0x484851,PLASTER)
    for(let i=0;i<7;i++){
      const z=108.045+i*4.741
      m.box(x-side*.122,5.45,z,.072,4.871,1.067,i%3?0x414555:ocean,PAINT)
      m.box(x-side*.125,7.499,z,.123,.133,1.175,alloy,STEEL)
    }
    const z=court[1]+side*16.594
    m.box(court[0],5.483,z,17.941,4.874,.154,0x40434c,PAINT)
    for(const k of [-1,1]){
      m.box(court[0]+k*5.988,5.484,z-side*.102,2.951,4.844,.071,0x2556a2,PAINT)
      m.box(court[0]+k*4.265,5.484,z-side*.112,.045,4.861,.083,0xaaa6a2,STEEL)
    }
    hoop(r,side)
  }
  for(let i=0;i<8;i++){
    const z=108.25+4*i
    for(const y of [8.515,9.443])m.box(134,y,z,18.172,.094,.116,white,STEEL)
    for(let k=0;k<12;k++){
      const x=125.042+k*1.493
      m.tube([x,k%2?9.43:8.541,z],[x+1.493,k%2?8.541:9.43,z],.041,.041,white,4,STEEL)
    }
  }
  lightGrid(r,...court,17.686,32.594,8.304,4,7)
}
function lowerPassage(r:Room){
  const {m}=r
  r.zone('Activity court corridor',122.839,123.317,4.287,42.428)
  m.box(122.753,3.407,123.474,4.182,.126,36.937,white,PANEL)
  lightGrid(r,122.881,122.541,4.192,36.573,3.331,1,10)
  for(const x of [121.091,124.526])m.box(x,2.556,122.753,.069,.239,34.703,iron,STEEL)
  window(r,[120.267,142.347],[121.628,142.347],3.2,.104,2.685)
  passage(r,122.993,142.347,2.711,0,'D    Activity court',3.207)
  window(r,[124.345,142.347],[124.916,142.347],3.2,.104,2.685)
  m.horizontal(122.99,.029,144.192,2.757,3.273,0x5a5953,SLATS)
  m.box(122.672,3.278,144.042,5.228,.152,3.788,white,PANEL)
  along(r,120.886,104.866,121.683)
  along(r,120.886,123.417,135.015)
  along(r,120.886,136.65,142.423)
  for(const v of [107.716,111.268,127.187,131.326])closed(r,121.015,v,half,'Storage',1.052,0x8b9092)
  for(const v of [122.543,135.836]){
    const name=v<125?'Washrooms':'Change rooms'
    passage(r,120.886,v,1.628,half,name)
    r.zone(name,118.324,v,4.853,4.732)
    for(const s of [-1,1])across(r,116.637,120.887,v+s*2.932)
    lockers(r,117.06,v,14,half)
    bench(r,118.659,v-1.416,0,2,true,birchColour)
    r.m.box(119.265,.861,v+2.418,2.69,.149,.712,white,STONE)
    r.block(119.265,v+2.418,2.69,.722,0,1)
    for(const x of [118.49,120.032]){
      r.m.post(x,.923,v+2.401,.049,.232,alloy,13)
      r.m.post(x,.956,v+2.563,.176,.031,alloy,7)
      r.m.face(x,1.579,v+2.807,1.152,1.091,0x88999c,3,pi)
    }
  }
  across(r,124.874,134.819,142.346,white)
  along(r,124.914,139.071,145.988)
  closed(r,124.778,141.047,-half,'Staff')
}
const birchColour=0xb68755
export function activityCourt(r:Room){
  markings(r)
  walls(r)
  lowerPassage(r)
}
