import {half,ink,ivory,pi,silver} from './furniture.ts'
import {LIGHT,PAINT,PLASTER,SLATS,STEEL,UPHOLSTERY,WOOD,type Batch} from './mesh.ts'
import type {Room} from './room.ts'
import {swingDoors} from './room-door.ts'
import {fitting} from './eng-hoodie.ts'
import {longLight} from './eng-atrium.ts'

const purple=0x553186,carbon=0x39383a,pearl=0xe8e5de,maple=0xb08357
const goods=[purple,0x1d3544,0x633b93,0xb0aeb1,0x27252c,0x573587]

// Quantities on the movable racks are approximate. The Society's store
// lists patches, hoodies, shirts, hats, and glassware in these colours.
function jumper(m:Batch,x:number,y:number,z:number,a:number,c:number){
  m.frame(x,y,z,a,()=>{
    for(const s of [-1,1]){
      m.tube([0,.367,0],[s*.227,.281,0],.01,.008,silver,6,STEEL)
      m.tube([s*.196,.226,0],[s*.293,-.256,.035],.076,.057,c,9,UPHOLSTERY)
      m.tube([s*.286,-.237,.034],[s*.297,-.287,.04],.057,.05,c,8,UPHOLSTERY)
      m.tube([s*.045,.233,.071],[s*.043,.102,.068],.004,.005,ivory,5)
    }
    m.post(0,.338,0,.137,.008,silver,6,.008,STEEL)
    m.box(0,.011,0,.417,.584,.104,c,UPHOLSTERY)
    m.box(0,-.269,0,.414,.049,.118,c,UPHOLSTERY)
    m.box(0,-.14,.051,.317,.139,.021,c,UPHOLSTERY)
    m.tube([0,.277,-.097],[0,.272,.059],.147,.073,c,10,UPHOLSTERY)
    m.tube([0,.264,.047],[0,.269,.073],.069,.047,carbon,10)
    m.box(.004,-.029,.067,.006,.496,.006,0xc3bfb3)
    m.tube([.107,.13,.048],[.107,.13,.058],.05,.048,pearl,11)
    m.tube([.107,.13,.058],[.107,.13,.061],.044,.043,c,11)
    for(const y of [.111,.129,.147])m.box(.109,y,.062,.033,.006,.005,ivory)
    m.box(.091,.129,.062,.006,.041,.005,ivory)
  })
}

function pile(m:Batch,x:number,y:number,z:number,color:number,count:number){
  for(let j=0;j<count;j++)m.box(x+.013*Math.cos(j),y+.033+j*.061,z,.293,.059,.336,color,UPHOLSTERY,j%2?.05:-.02)
  m.box(x+.106,y+.061*count,z-.077,.057,.01,.049,pearl)
}

// The rear and side display units stop short of the glass. The purple
// samples on the west rail are opposite the till, around the centre table.
function racks(r:Room){
  const {m}=r
  for(let k=0;k<2;k++){
    const x=5.823+k*2.275
    m.box(x,1.163,16.97,2.195,2.293,.173,carbon,PAINT)
    for(let j=0;j<5;j++){
      const y=.125+.449*j
      m.box(x,y,17.177,2.206,.042,.46,maple,WOOD)
      for(let i=0;i<6;i++){
        const u=x+(i-2.5)*.355
        if(j<4)pile(m,u,y+.021,17.194,goods[(i+j*3+k*2)%6],2+(i+k+2*j)%4)
        else{
          const shade=goods[(i+4*k)%6]
          m.post(u,y+.043,17.175,.113,.106,shade,10,.052,UPHOLSTERY)
          m.box(u,y+.056,17.284,.185,.022,.136,shade,UPHOLSTERY)
        }
      }
    }
    for(const d of [-1,1])m.box(x+d*1.091,1.166,17.164,.037,2.311,.491,carbon,STEEL)
    m.box(x,2.302,17.307,2.13,.025,.047,0xfff1de,LIGHT)
    r.block(x,17.185,2.217,.46,0,2.269)
  }
  m.box(4.176,1.213,19.651,.101,2.29,4.06,0x433944,SLATS)
  m.tube([4.485,1.754,17.758],[4.485,1.754,21.427],.025,.025,silver,8,STEEL)
  for(const z of [17.758,19.601,21.427]){
    m.tube([4.115,1.755,z],[4.509,1.755,z],.022,.021,silver,8,STEEL)
  }
  for(const [i,z]of [21.061,20.375,19.687,18.999,18.312].entries())jumper(m,4.48,1.292,z,half,goods[(i+2)%6])
  m.box(4.372,.65,19.634,.439,.081,3.913,maple,WOOD)
  for(let i=0;i<8;i++)pile(m,4.406,.693,18.023+i*.459,goods[i%6],2)
  r.block(4.395,19.621,.488,3.926,0,1.93)
  r.label('WATERLOO ENGINEERING',4.247,2.113,19.653,2.827,.245,half,0x433944,ivory)
  fitting(r,4.777,19.298)

  m.box(6.893,.392,19.421,1.157,.765,1.188,carbon,STEEL)
  m.box(6.893,.797,19.421,1.271,.06,1.292,maple,WOOD)
  for(let i=0;i<3;i++)for(let j=0;j<3;j++)
    pile(m,6.509+i*.38,.827,19.027+.398*j,goods[(i+2*j)%6],1+(i+j)%3)
  r.block(6.893,19.421,1.271,1.292,0,1.033,false)
}

function sales(r:Room){
  const {m}=r
  // Fixed returns measured at the wall ends on PSE 1419. Leave 1.5 m
  // clear on the customer side, all the way to the door on 1849.
  for(const [x,z,w,d] of [[9.461,19.494,.764,1.85],[11.451,20.033,3.216,.772]]){
    m.box(x,.514,z,w,.98,d,0xbab5ac,PAINT)
    m.box(x,.08,z,w+.005,.136,d+.003,carbon,STEEL)
    m.box(x,1.014,z,w+.067,.066,d+.053,0x474344,PAINT)
    r.block(x,z,w+.067,d+.053,0,1.156,false)
  }
  m.box(11.468,.604,20.423,3.18,.728,.024,purple,PAINT)
  r.label('NOVELTIES',11.501,.593,20.44,1.941,.287,0,purple,ivory)
  r.prop('register',9.454,19.162,-half,1.056)
  r.patron('counter',10.365,19.037,-half)
  // Patches and small items in two divided trays and the wall case.
  for(let j=0;j<2;j++){
    const x=10.541+j*.882
    m.box(x,1.079,20.085,.801,.065,.493,maple,WOOD)
    for(let k=0;k<5;k++)for(let i=0;i<3;i++){
      const u=x+(k-2)*.152,v=20.089+(i-1)*.153
      m.post(u,1.108,v,.014,.058,0xf4d781,9)
      m.post(u,1.122,v,.009,.051,goods[(5*k+i)%6],9)
    }
  }
  m.box(11.286,1.406,16.988,3.457,2.512,.177,0x464142,SLATS)
  for(let j=0;j<4;j++){
    const h=.745+.384*j
    m.box(11.319,h,17.166,3.39,.035,.354,pearl)
    for(let i=0;i<12;i++){
      const x=9.855+i*.265
      const c=goods[(i+j*3)%6]
      m.post(x,h+.023,17.179,.164,.061,c,8,.064,STEEL)
      m.post(x,h+.177,17.179,.019,.068,silver,8,.068,STEEL)
      m.box(x,h+.105,17.245,.058,.034,.009,ivory)
    }
  }
  r.label('THE ENGINEERING SOCIETY',11.289,2.412,17.09,2.739,.218,0,0x464142,ivory)
}

export function novelties(r:Room){
  const {m,h}=r
  r.zone('EngSoc Novelties',8.573,19.415,8.934,5.078)
  m.horizontal(8.565,.013,19.415,8.964,5.051,0xa69988,WOOD)
  m.box(8.572,3.212,19.413,8.952,.153,5.128,pearl,PLASTER)
  for(const x of [5.246,7.75,10.666,12.317])longLight(r,x,19.326,4.441,3.099,half)
  m.box(8.598,(h+2.729)/2,22.01,8.925,h-2.729,.151,carbon,PAINT)
  m.box(7.188,2.706,22.135,4.241,.592,.124,purple,PAINT)
  r.label('NOVELTIES',7.235,2.731,22.206,2.654,.373,0,purple,ivory)
  r.label('ENGSOC',5.575,2.722,22.206,.506,.151,0,purple,ivory)
  r.label('1419',12.309,2.632,22.109,.632,.189,0,carbon,ivory)
  m.box(12.298,2.489,21.963,1.342,.478,.098,carbon,STEEL)
  swingDoors(r,12.29,21.96,0,1.174,{style:'glass',height:2.24,hinge:1,swing:-1,name:'Novelties'})
  racks(r)
  sales(r)
}
