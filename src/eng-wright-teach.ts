import {half,ivory,pi,silver} from './furniture.ts'
import {avDesk,looseBank,roll,tileCeiling,wallClock} from './eng-instruction.ts'
import {clamp,local,type Pt,type Ring} from './geo.ts'
import {CMU,CHALKBOARD,WHITEBOARD,CARPET,LIGHT,PAINT,PLASTER,STEEL,TILE,UPHOLSTERY} from './mesh.ts'
import type {Room} from './room.ts'
import type {TeachingSpace} from './data.ts'

const iron=0x494b4b,paper=0xe9e6df,cream=0xf3ebd5,felt=0xc3b6b2
function panel(r:Room,x:number,z:number,a:number,w:number,y=1.624,h=1.268,white=false){
  const {m}=r
  m.frame(x,y,z,a,()=>{
    m.box(0,0,0,w,.077+h,.047,silver,STEEL)
    m.box(0,0,.026,w-.057,h,.023,white?paper:0x47494b,white?WHITEBOARD:CHALKBOARD)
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

const front=-.524,step=1.115,first=5.361,back=first+step*10+.447,ramp=first+step*5+.447
const north=305.795,south=313.855,end=18.953,deck=first+step*6-.32,centre=310.146
export const hallBowl:Ring=[
  [1.972,north],[end,north],[end,south],[2.917,south],[2.917,307.648],[1.972,307.648]
]

// The rear doors meet the corridor, while the Coutts vestibule comes
// down the side of the board. The central carpet has no stair nosings.
// Flat plinths under each row rise to meet that grade at the chair leg.
function section(r:Room){
  const {m}=r,shade=0x827d76
  const incline=(x:number)=>front*(1-clamp((x-ramp)/(back-ramp),0,1))
  const west=(x:number)=>front*clamp((x-2.162)/2.024,0,1)
  const tread=(l:number,u:number,t:number,v:number,y0:number,y1=y0)=>{
    m.quad([l,y0+.006,t],[l,y0+.006,v],[u,y1+.006,v],[u,y1+.006,t],shade,CARPET)
  }
  tread(1.972,2.162,north,307.648,0)
  tread(2.162,4.186,north,307.648,0,front)
  tread(4.186,deck,north,307.648,front)
  tread(2.917,deck,307.648,309.674,front)
  tread(2.917,deck,310.621,south,front)
  tread(2.917,ramp,309.674,310.621,front)
  tread(ramp,back,309.674,310.621,front,0)
  tread(back,end,309.674,310.621,0)
  m.box(2.932,-.326,310.749,.085,.688,6.207,cream,CMU)
  m.box(3.566,-.326,307.632,1.298,.664,.061,iron,PAINT)
  for(const z of [north+.027,south-.032]){
    m.box(9.567,-.28,z,13.239,.653,.083,cream,CMU)
    for(let j=0;j<7;j++){
      const x=j===0?2.98:deck+(j-1)*step,u=j===0?deck:x+step
      const y=j===0?front:incline(x+.887)
      if(z>310&&x>14.95)continue
      m.box((x+u)/2,y+.042,z+(z<310?.051:-.051),u-x,.09,.023,0x3b3530,PAINT)
    }
  }
  // Landing widens by the last two rows on the exit side.
  for(const side of [-1,1]){
    const t=side===1?310.621:north,v=side===1?south:309.674
    let previous=front
    for(let k=6;k<=11;k++){
      const x=first+step*k,b=x-.32,u=k===11?end:b+step
      const y=side===1&&k>=10?0:incline(x+.447)
      tread(b,u,t,v,y)
      if(y>previous+.001)m.box(b,(y+previous)/2,(t+v)/2,.041,.019+y-previous,v-t,shade,CARPET)
      const edge=side===1?t:v
      if(k<=10){
        m.quad([b,y,edge],[u,y,edge],[u,incline(u),edge],[b,incline(b),edge],shade,CARPET)
        m.quad([b,incline(b),edge],[u,incline(u),edge],[u,y,edge],[b,y,edge],shade,CARPET)
      }
      previous=y
    }
  }
  r.decks.push((x,z)=>{
    if(x<1.972||x>end||z<north||z>south)return
    if(z<307.648&&x<4.186)return west(x)
    if(x<2.917)return
    if(z>=309.674&&z<=310.621)return incline(x)
    if(x<=deck)return front
    const k=clamp(Math.floor((x+.32-first)/step),6,11)
    return z>310&&k>=10?0:incline(first+k*step+.447)
  })
  return incline
}

function row1501(r:Room,name:string,x:number,z:number,count:number,index:number,y:number){
  const pitch=.61,w=count*pitch,{m}=r
  m.box(x,y+.72,z,.421,.046,w,iron,STEEL)
  m.box(x,y+.748,z,.421,.032,w-.011,0xbeb4a8,PAINT)
  r.block(x+.218,z,.914,w,0,.836+y)
  r.row(()=>{
    for(let j=0;j<count;j++){
      const Z=z+(j-(count-1)/2)*pitch,u=x+.447
      r.prop('dc-swivel-wright',u,Z,-half,y,1,name)
      if((index*31+j*7+count)%13===4)r.patron('study',u,Z,-half,y)
      else r.seat(u,Z,-half,y)
      if(index%5===2&&j===2)r.prop('laptop',x,Z,-half,y+.766,.855)
    }
  },[x,centre])
}

function hall(r:Room,name:string,box:number[]){
  const [l,t]=box,v=south-.047,{m}=r,h=2.667
  tileCeiling(r,[l,t,end,v],h)
  const grade=section(r)
  // The chalkboards stack in two independent pairs, clear of the vestibule.
  for(const z of [308.946,311.336])for(const y of [.794,1.934])
    panel(r,3.026,z,half,2.381,y,1.061)
  for(let k=0;k<3;k++)m.box(3.026,1.007,307.747+k*2.395,.117,3.133,.059,silver,STEEL)
  // The deep return around each of the two windows and the vertical
  // blinds behind the last benches follow the 12-foot pier spacing.
  r.wall([1.918,305.816],[end,305.816],.063,h)
  for(const [x,u] of [[1.923,12.648],[14.322,16.304],[17.978,end]])
    m.box((x+u)/2,h/2,305.631,u-x,h,.421,cream,CMU)
  for(const X of [13.485,17.142]){
    m.box(X,.459,305.633,1.681,.979,.427,cream,CMU)
    m.box(X,.961,305.624,1.731,.058,.498,0xc6baa6,PAINT)
    m.box(X,h-.099,305.743,1.69,.086,.058,silver,STEEL)
    for(let i=-8;i<=8;i++)
      m.box(X+i*.096,(h+.851)/2,305.748,.103,h-1.128,.009,i%2?0xd4d5d5:0xdfdedc,PAINT,.637)
  }
  for(const x of [5.513,8.11,10.717,13.321,15.331]){
    if(x<12||x>15)m.box(x,1.471,t+.112,1.361,x<9?2.063:1.687,.046,0xbfbabb,UPHOLSTERY)
    if(x<15)m.box(x,1.472,v-.02,1.389,x<9?2.088:1.67,.054,0xc9c4bf,UPHOLSTERY)
  }
  for(const z of [306.988,309.024,311.048,312.844])
    m.box(end-.031,1.587,z,.064,1.631,1.342,0xc5beb9,UPHOLSTERY)
  avDesk(r,4.243,312.941,half,1.431,front)
  roll(r,name,3.181,310.213,half,3.265,1.791,1.425,h,[3.677,312.941],front,ivory,false,true)
  const rail=(x:number,y:number,z:number,X:number,Y:number)=>{
    m.tube([x,y+.872,z],[X,Y+.872,z],.026,.026,iron,8,STEEL)
    for(let k=0;k<=6;k++){
      const u=k/6,base=y+u*(Y-y)
      if(z>307)m.box(x+(X-x)*u,base+.443,z,.021,.864,.021,iron,STEEL)
      else m.box(x+(X-x)*u,base+.838,z-.053,.031,.075,.118,iron,STEEL)
    }
  }
  rail(2.162,0,305.987,4.186,front)
  rail(4.186,front,305.987,8.284,front)
  rail(2.953,0,307.644,4.127,front*.059)
  r.wall([2.921,307.644],[4.127,307.644],.031,.884)
  for(let k=0;k<12;k++){
    const x=first+step*k,y=grade(x+.447)
    row1501(r,name,x,307.868,6,k,y)
    if(k<10)row1501(r,name,x,k===9?311.886:312.191,k===9?4:5,k,y)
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

// Depths from the teaching wall to each worktop. Flexible tables drift
// a little between the two halves, particularly in 3516 and 3518.
const depths:Record<string,number[]>={
  '1502':[1.939,3.275,4.623,5.937,7.224],
  '1515':[2.26,3.551,4.795,6.041],
  '2527':[3.108,4.481,5.916,7.298,8.591,9.936,11.393,12.804],
  '3516':[2.126,3.652,5.06,6.476,7.817,9.285],
  '3517':[2.407,3.934,5.435,6.959],
  '3518':[2.652,4.227,5.654,7.094,8.57],
  '3519':[2.087,3.336,4.585,5.941],
  '3522':[2.614,4.052,5.423,6.778,8.128,9.482,10.729,11.932,13.158],
  '3522A':[2.038,3.392,4.773,6.306]
}

function seminar(r:Room,space:TeachingSpace,name:string){
  const {m}=r,{box,id}=space,[l,t,u,v]=box
  const narrow=id==='1502',pattern=id==='2527',blue=id==='3516',west=id==='1515'
  // In the two end rooms the board is on the opposite wall from the
  // projection assumed by the original room inventory.
  const a=(id==='1502'||space.a===2&&id!=='3522A')?pi:0,F=(u+l)/2,Z=a===0?t:v,D=v-t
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
  const d=narrow?1.858:pattern?-2.257:id==='3522A'?2.246:-2.399
  panel(r,...p(narrow?.381:0,.067),a,narrow?5.232:7.53,1.649,1.307,pattern)
  if(narrow){
    // The shared stair core stops at the masonry behind the last row.
    m.box(.183,1.723,317.21,5.641,3.446,.193,cream,CMU)
    m.box(.183,.051,317.316,5.641,.101,.031,iron,PAINT)
    r.wall([-2.636,317.21],[3.003,317.21],.193,3.446)
    panel(r,u-.077,321.262,-half,6.775,1.628,1.353)
    m.box(l+.055,1.038,321.248,.073,2.071,.909,0x26629d,PAINT)
    m.box(u-.069,1.127,318.199,.072,2.24,.646,0xe3e0d7,STEEL)
    m.box(u-.128,1.103,318.451,.062,.034,.105,silver,STEEL)
    for(const x of [l,u])m.box(x+(x===u?-.279:.279),2.844,(t+v)/2,.591,.357,D,cream,PLASTER)
  }else{
    sound(r,box,a,pattern)
    if(pattern)panel(r,u-.086,320.429,-half,2.612,1.596,1.288,true)
  }
  wallClock(r,...p(0,D-(narrow?.349:.116)),a+pi,2.549)
  avDesk(r,...p(d,1.19),a,narrow?1.141:1.372)
  roll(r,name,...p(narrow?-.112:0,.272),a,narrow?2.525:2.928,narrow?1.427:1.672,1.717,y,p(d,.598),0,ivory,false,true)
  const chair=narrow?'chair-wright-blue':pattern?'chair-wright-navy':west?'chair-wright-dark':'chair-wright'
  for(const [i,z]of depths[id].entries()){
    if(narrow){
      looseBank(r,name,p(.438,z),a+pi,8,.582,true,p(-2.638,z),chair)
      continue
    }
    const aisle=pattern?-.193:id==='3516'?-.368:id==='3518'?-.124:id==='3522'?-.229:id==='3522A'?.359:-.168
    const split=id==='3518'?.701:pattern?.512:id==='3522'?.563:.564
    for(const side of [-1,1]){
      if(id==='3519'&&i===0&&side===1||id==='3522'&&i===8&&side===-1)continue
      const count=id==='3519'&&i===0?4:id==='3519'&&i===3?5:6
      const pitch=west?(side===1?.609:.533):pattern?.601:id==='3522'?.593:.581
      const x=aisle+side*(split+count*pitch/2)
      looseBank(r,name,p(x,z),a+pi,count,pitch,false,p(aisle,z+.393),chair)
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
