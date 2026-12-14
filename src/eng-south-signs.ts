import {half,ink,ivory,pi} from './furniture.ts'
import {PAINT,STEEL} from './mesh.ts'
import type {Room} from './room.ts'

function way(r:Room,x:number,z:number,a:number,text:string,other:string,w=1.844){
  const h=Math.min(r.h-.211,2.636)
  r.m.frame(x,h,z,a,()=>{
    for(const s of [-1,1])r.m.box(s*w*.388,(r.h-h)*.5,0,.021,r.h-h,.021,ink,STEEL)
    r.m.box(0,0,0,w,.337,.079,ink,PAINT)
    r.label(text,0,.012,.042,w-.096,.216,0,ink,ivory)
    r.label(other,0,.012,-.042,w-.096,.216,pi,ink,ivory)
  })
}

// The University accessibility listing places the payphone beside the
// west stairs into the passage to Coutts.
function telephone(r:Room){
  const x=-2.557,z=306.422,m=r.m,blue=0x145094
  m.frame(x,0,z,half,()=>{
    m.box(0,1.523,0,.637,1.389,.138,blue,PAINT)
    for(const s of [-1,1])m.box(s*.298,1.524,.237,.044,1.412,.484,blue,PAINT)
    m.box(0,2.201,.229,.637,.068,.526,blue)
    m.box(0,.836,.227,.636,.053,.508,ink)
    r.label('Bell',0,2.054,.077,.322,.132,0,blue,ivory)
    m.box(0,1.367,.136,.402,.895,.157,0x8f999b,STEEL)
    m.box(0,1.457,.216,.326,.237,.035,ink)
    m.box(.045,1.462,.236,.198,.079,.012,0x87b797)
    m.box(0,1.156,.224,.216,.221,.023,ink)
    for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)m.box(.061*i,1.226-.048*j,.244,.051,.037,.023,0xbbc1c4,STEEL)
    m.box(-.17,1.313,.291,.057,.224,.061,ink)
    for(const y of [1.181,1.442])m.box(-.17,y,.283,.081,.066,.118,ink)
    m.tube([-.17,1.184,.32],[-.224,.954,.356],.011,.011,ink,6)
    m.tube([-.224,.954,.356],[.172,1.183,.247],.011,.011,ink,6)
  })
  r.block(x+.192,z,.562,.659,0,2.227)
}

export function southSigns(r:Room){
  const n=r.level
  if(r.l.b.ref==='DWE'){
    if(n===1){
      telephone(r)
      way(r,-1.207,304.818,0,'RCH','DOUGLAS WRIGHT')
    }
    if(n<3){
      way(r,148.333,303.981,0,'CPH','DOUGLAS WRIGHT',1.326)
      way(r,41.876,315.773,half,'1501  /  ELEVATOR','NORTH WING')
    }
    if(n===3)way(r,71.76,307.411,0,'ENGINEERING 2','DOUGLAS WRIGHT')
    return
  }
  if(n<4)way(r,127.763,214.854,half,'ENGINEERING 2','CARL POLLOCK')
  if(n===1){
    way(r,137.212,227.521,0,'STUDY ROOMS','ENGSOC  /  1346')
    way(r,138.816,261.398,0,'1346  /  ELEVATOR','P.O.E.T.S.  /  C&D')
  }
  if(n>=3){
    way(r,147.812,291.072,0,'CARL POLLOCK','DWE  /  STAIRS')
    r.zone('Wright stair link',147.947,293.435,3.912,12.341)
    if(n===3){
      r.m.box(150.241,1.726,302.563,.057,.424,1.058,0x913e21)
      r.label('BRIDGE CLOSED',150.207,1.726,302.563,.984,.179,-half,0x913e21,ivory)
      r.label('BRIDGE CLOSED',159.636,1.856,304.408,1.42,.264,pi,0x913e21,ivory)
    }
  }
}
