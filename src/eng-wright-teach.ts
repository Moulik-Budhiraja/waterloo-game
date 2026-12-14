import {half,ivory,pi,silver} from './furniture.ts'
import {avDesk,looseBank,roll,tileCeiling,wallClock} from './eng-instruction.ts'
import {local,type Pt} from './geo.ts'
import {CARPET,LIGHT,PAINT,PLASTER,STEEL,TILE,UPHOLSTERY} from './mesh.ts'
import type {Room} from './room.ts'
import type {TeachingSpace} from './data.ts'

const iron=0x494b4b,paper=0xe9e6df,cream=0xf3ebd5,felt=0xc3b6b2
function panel(r:Room,x:number,z:number,a:number,w:number,y=1.624,h=1.268,white=false){
  const {m}=r
  m.frame(x,y,z,a,()=>{
    m.box(0,0,0,w,.077+h,.047,silver,STEEL)
    m.box(0,0,.026,w-.057,h,.023,white?paper:0x47494b,PLASTER)
    m.box(0,-h/2-.02,.056,w,.043,.131,silver,STEEL)
    for(const dx of [-.38,-.34,.41])m.box(dx*w,-h/2+.023,.079,.097,.024,.037,dx<.39?ivory:0x868989)
    for(let j=0;j<w/2.7-1;j++)m.box((j+1)*2.7-w/2,0,.047,.012,h,.016,iron)
  })
}
function exposed(r:Room,box:number[],height:number){
  const [l,t,u,v]=box,x=(l+u)/2,z=(v+t)/2,w=u-l,d=v-t,{m}=r
  m.box(x,height+.234,z,w,.107,d,paper,PAINT)
  const count=Math.round(w/.587)
  for(let i=0;i<count;i++)
    m.box(l+(i+.5)*w/count,height+.063,z,.139,.277,d,0xe0e0db,PAINT)
  // The two red pipes run at right angles to the exposed ribs.
  for(let j=0;j<2;j++){
    const Z=t+.407+.213*j
    m.tube([l,height-.146,Z],[u,height-.146,Z],.077,.077,0xa23c33,11)
    for(let X=l+.851;X<u;X+=3.971)m.tube([X,height-.146,Z],[X+.063,height-.146,Z],.086,.086,iron,11)
  }
  for(let X=l+1.14;X<u-.63;X+=2.312){
    m.box(X,height-.158,z,.256,.087,d-.273,0xbcb5a9,STEEL)
    m.box(X,height-.208,z,.172,.029,d-.347,0xfff9eb,LIGHT)
    for(let j=1;j<d/1.222;j++)m.box(X,height-.223,t+j*1.222,.219,.022,.015,iron)
  }
}

function row1501(r:Room,name:string,x:number,z:number,count:number,index:number){
  const pitch=.604,w=count*pitch,{m}=r
  m.box(x,.734,z,.424,.052,w,iron,STEEL)
  m.box(x,.759,z,.423,.032,w-.011,paper,PAINT)
  r.block(x+.197,z,.879,w,0,.836)
  r.row(()=>{
    for(let j=0;j<count;j++){
      const Z=z+(j-(count-1)/2)*pitch,u=x+.439
      r.prop('swivel',u,Z,-half,0,1,name)
      if((index*31+j*7+count)%13===4)r.patron('study',u,Z,-half)
      else r.seat(u,Z,-half)
      m.box(u,.493,Z,.439,.066,.441,0xd7d4c9,UPHOLSTERY)
      m.box(u+.21,.711,Z,.069,.368,.461,0x46474a,PAINT)
      for(let k=0;k<4;k++)m.box(u+.246,.759+.031*k,Z,.009,.015,.311,0x2c2c2a)
      if(index%5===2&&j===2)r.prop('laptop',x,Z,-half,.775,.855)
      if(!(j%2)){
        const c=Z+(j<count-1?.31:0)
        m.box(x,.365,c,.174,.718,.072,iron,STEEL)
        m.box(x,.032,c,.418,.061,.17,iron,STEEL)
        m.box(x+.238,.244,c,.411,.08,.065,iron,STEEL)
      }
    }
  },[x,310.29])
}

function hall(r:Room,name:string,box:number[]){
  const [l,t,u,v]=box,{m}=r,h=3.044
  tileCeiling(r,box,h)
  m.horizontal((u+l)/2,.009,(v+t)/2,u-l,v-t,0x827b71,CARPET)
  // A clear aisle continues across the front from the west vestibule
  // and into the eleven-row hall, where the centre aisle is offset.
  for(const z of [308.916,311.336])for(const y of [1.121,2.286])
    panel(r,2.991,z,half,2.417,y,1.101)
  for(let k=0;k<3;k++)m.box(3.055,1.782,307.699+k*2.421,.103,2.487,.068,0x717574,STEEL)
  for(const x of [5.83,8.723,11.616,14.509,17.402]){
    if(x<12||x>16)m.box(x,1.957,t+.028,1.477,1.718,.056,0xcfcbc4,UPHOLSTERY)
    if(x<17)m.box(x,1.957,v-.001,1.477,1.718,.056,0xd5d1cc,UPHOLSTERY)
  }
  for(const z of [307.864,310.247,312.639])
    m.box(u-.067,1.957,z,.084,1.718,1.515,0xd2cdc6,UPHOLSTERY)
  wallClock(r,17.931,310.174,-half,2.546)
  avDesk(r,4.438,313.031,half,1.574)
  roll(r,name,3.173,310.239,half,3.347,1.829,1.818,h,[3.727,313.093])
  m.tube([2.909,.845,305.962],[9.181,.845,305.962],.028,.028,iron,8,STEEL)
  for(let x=3.132;x<9.3;x+=1.174)m.box(x,.819,305.896,.047,.068,.126,iron,STEEL)
  m.tube([2.909,.843,307.644],[4.397,.843,307.644],.03,.03,iron,8,STEEL)
  for(let x=2.949;x<4.458;x+=.205)m.box(x,.425,307.644,.025,.85,.018,iron,STEEL)
  r.wall([2.928,307.644],[4.392,307.644],.028,.842)
  for(let k=0;k<11;k++){
    const x=6.19+1.022*k
    row1501(r,name,x,307.868,6,k)
    row1501(r,name,x,312.345,5,k)
  }
}

// Patterned acoustic panels and the two blue sets of doors in 2527
// are visible in both the aerial room tour and the view from the aisle.
function sound(r:Room,box:number[],a:number,pattern:boolean){
  const [l,t,u,v]=box,F=(l+u)*.5,Z=a===0?v-.066:t+.066
  const {m}=r
  m.frame(F,0,Z,a,()=>{
    const dx=pattern?1.319:2.026
    for(const j of pattern?[-2,-1,0,1,2]:[-1.5,-.5,.5,1.5]){
      const X=dx*j,w=pattern?1.211:1.347,h=pattern?2.158:1.729
      const c=pattern?[0xc2c1d0,0x233c77,0x5cabb4,0x28396a,0xc1bfc4][j+2]:felt
      m.box(X,1.826,0,w,h,.077,c,UPHOLSTERY)
      if(pattern)for(let k=0;k<8;k++)for(let i=0;i<4;i++){
        const s=.065+r.rnd()*.141
        m.box(X+(i-1.5)*.298,.893+k*.259,-.046,s,s,.012,r.rnd()<.6?0xdedddc:0x7f899f,PAINT)
      }
    }
  })
}

function seminar(r:Room,space:TeachingSpace,name:string){
  const {m}=r,{box,id,capacity,rows=4}=space,[l,t,u,v]=box
  const narrow=id==='1502',pattern=id==='2527',blue=id==='3516'
  const a=space.a===2?pi:0,F=(u+l)/2,Z=a===0?t:v,D=v-t
  const p=(x:number,z:number):Pt=>local(F,Z,a,x,z)
  const y=narrow?2.941:3.083
  const carpet=blue||pattern
  m.horizontal(F,.008,(v+t)/2,u-l,D,pattern?0x9b6751:blue?0x485571:0xe2d9c0,carpet?CARPET:TILE)
  if(narrow)tileCeiling(r,box,y,false)
  else exposed(r,box,y)
  if(pattern){
    for(let i=0;i<17;i++)for(let k=0;k<7;k++){
      const tint=(i*17+k)%3===2?0xb08b67:0x83523d
      m.horizontal(l+.613+k*1.31,.011,t+.441+i*.815,.31,.217,tint,CARPET)
    }
  }
  const d=narrow?-2.257:-2.517
  panel(r,...p(narrow?-.488:0,.052),a,narrow?5.131:7.53,1.729,1.384,pattern)
  if(narrow)panel(r,l+.077,321.262,half,6.775,1.692,1.413)
  else sound(r,box,a,pattern)
  wallClock(r,...p(0,D-.116),a+pi,2.549)
  avDesk(r,...p(d,1.211),a,narrow?1.141:1.372)
  roll(r,name,...p(narrow?-.112:0,.257),a,narrow?2.525:2.928,narrow?1.427:1.672,1.717,y,p(d,.593))
  const start=narrow?2.461:Math.min(3.121,Math.max(2.182,D-1.357-(rows-1)*1.405))
  const end=D-(narrow?.967:1.353)
  for(let i=0;i<rows;i++){
    const z=start+(end-start)*(i/(rows-1))
    if(narrow){
      looseBank(r,name,p(-.517,z),a+pi,8,.595,true,p(2.597,z))
      continue
    }
    const desk=capacity===38?(i===3?8:10):capacity===102?(i<6?12:10):12
    const n=desk/2,breadth=.569
    for(const s of [-1,1]){
      const x=s*(.562+n*breadth*.5)-.178
      looseBank(r,name,p(x,z),a+pi,n,breadth,false,p(-.178,z+.393))
    }
  }
}

export function teachingDoor(r:Room,space:TeachingSpace,name:string){
  const {m}=r,used:Pt[]=[]
  for(const [x,z,side] of space.doors){
    const a=half*side
    const aligned=space.doors.filter(([u,v])=>Math.hypot(u-x,v-z)<1.177)
    const X=aligned.reduce((s,[u])=>s+u,0)/aligned.length
    const Z=aligned.reduce((s,[,v])=>s+v,0)/aligned.length
    if(used.some(([u,v])=>Math.hypot(u-X,v-Z)<.285))continue
    used.push([X,Z])
    const [px,pz]=local(X,Z,a,0,.147)
    r.label(name,px,2.473,pz,1.012,.257,a,0x2f4251,ivory)
    m.frame(X,0,Z,a,()=>{
      m.box(0,2.458,-.167,.363,.177,.072,0x356853,PAINT)
      m.box(.021,2.458,-.218,.191,.033,.041,0xddffec,LIGHT)
      for(const s of [-1,1])m.box(s*(.41*aligned.length+.038),1.124,-.08,.052,2.248,.069,0x245f90,PAINT)
    })
  }
}

export function wrightTeach(r:Room){
  const spaces=r.plan.data.assembly?.['DWE-'+r.level]?.[4]||[]
  for(const space of spaces){
    const {id,box}=space,[l,t,u,v]=box,name='DWE '+id
    r.zone(name,(l+u)/2,(t+v)/2,u-l,v-t)
    if(id==='1501')hall(r,name,box)
    else seminar(r,space,name)
    teachingDoor(r,space,name)
  }
}
