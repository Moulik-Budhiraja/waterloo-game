import {GLASS,PLASTER,BRICK,STONE,STEEL,SLATS,LIGHT,type Batch} from './mesh.ts'
import {pi} from './furniture.ts'
import {letters} from './letters.ts'
import {universityGlass} from './eng-court.ts'
import {northEntry,offices,topOffice} from './eng-three-plan.ts'

export const clay=0xc89f73,concrete=0xbab6aa,rim=0xb6b6af
const frame=0xdddeda,dark=0x333537,glass=0x778d93
export const parapet=17.868

// A face uses metres along the edge, starting at its first corner.
export function facing(m:Batch,g:Batch,yaw:number,detail:boolean,length:number){
  function panel(a:number,b:number,y:number,t:number,c=clay,k=BRICK){
    if(b<=a+.005||t<=y+.005)return
    // Carry the two skins through the end of each return. Without the
    // overlap, sunlight can leak through the setback beside the entrance.
    if(a<.002)a-=.112
    if(b>length-.002)b+=.112
    const w=b-a+.014,h=t-y+.014,x=(a+b)/2,v=(t+y)/2
    m.face(x,v,.095,w,h,c,k)
    if(detail)m.face(x,v,-.109,w,h,0xe3dfd4,PLASTER,pi)
  }
  function line(a:number,b:number,y:number,c=frame,height=.048){
    m.box((a+b)/2,y,.013,b-a+.01,height,.164,c,STEEL)
  }
  function post(x:number,y:number,t:number,w=.048,c=frame){
    m.box(x,(t+y)/2,.013,w,t-y+.019,.161,c,STEEL)
  }
  function glasswork(a:number,b:number,y:number,t:number,count:number,colour=glass){
    const x=(a+b)*.5,v=(y+t)*.5
    if(detail)g.face(...m.world(x,v,.019),b-a,t-y,colour,universityGlass,yaw)
    else m.face(x,v,.018,b-a,t-y,0x425661,GLASS)
    if(!detail)return
    for(let i=0;i<=count;i++)post(a+(b-a)*i/count,y,t)
    for(const h of [y,t])line(a,b,h)
  }
  // UW Engineering Virtual Tour 2:24. Infill spandrels separate banks
  // of three lights, each with a high opening sash on alternate panes.
  function casements(a:number,b:number,sill:number,top:number,banks:number,lower=false){
    const pitch=(b-a)/banks
    for(let i=0;i<banks;i++){
      const l=a+i*pitch,u=l+pitch,x=l+.139,v=u-.139
      panel(l,x,sill,top,dark,STEEL)
      panel(v,u,sill,top,dark,STEEL)
      glasswork(x,v,sill,top,3)
      if(detail){
        const dx=(v-x)/3
        line(x,v,lower?top-1.259:sill+.976,frame,.031)
        if(!lower)for(let j=i%2;j<3;j+=2){
          const start=x+j*dx,end=start+dx
          for(const side of [start,end])post(side,sill+.968,top,.079)
          line(start,end,top-.578,frame,.093)
          line(start,end,top-.028,frame,.063)
        }
      }
    }
  }
  function bank(a:number,b:number,bayCount:number,y:number,next:number,lower=false){
    const sill=lower?4.032:y+.898,head=lower?8.049:y+3.597
    panel(a,b,lower?-.548:y,sill,lower?concrete:clay,lower?STONE:BRICK)
    casements(a,b,sill,head,bayCount,lower)
    panel(a,b,head,next)
    if(detail)m.box((a+b)*.5,sill-.04,.029,b-a,.086,.362,0xc6c3b7,STONE)
  }
  return {m,g,detail,panel,line,post,glasswork,casements,bank}
}

type Facing=ReturnType<typeof facing>

export function northWall(f:Facing,length:number){
  f.bank(0,length,7,northEntry,offices,true)
  f.bank(0,length,7,offices,topOffice)
  f.bank(0,length,7,topOffice,parapet)
}

export function northLobby(f:Facing){
  const {m,detail,panel,post,line,glasswork,bank}=f
  const from=(x:number)=>72.929-x
  // The service grille and the recessed entry are separated by a
  // full-height brick pier. A shallow aluminium hood spans the entry.
  const left=from(69.301),right=from(66.35),end=from(62.684)
  panel(0,left,-.548,offices,dark,SLATS)
  bank(0,left,1,offices,topOffice)
  bank(0,left,1,topOffice,parapet)
  if(detail){
    m.box(1.345,4.373,.115,2.017,2.714,.127,0x272e32,STEEL)
    for(const x of [.865,1.825]){
      m.box(x,4.377,.183,.946,2.59,.058,0x888e91,STEEL)
      m.box(x<1.34?1.219:1.481,4.171,.244,.045,.402,.077,rim,STEEL)
    }
    m.box(1.351,6.017,.178,1.18,.299,.064,0xf2f3f1,STEEL)
    letters(m,'SERVICE',1.351,6.016,.212,1.011,.158,.015,dark,0,STEEL,.016)
  }
  panel(left,right,-.548,parapet)
  m.box((left+right)/2,(parapet+northEntry)*.5,.156,right-left,parapet-northEntry+.173,.258,clay,BRICK)
  panel(right,end,-.548,northEntry,concrete,STONE)
  const side=end-.351,door=from(64.617)
  panel(side,end,northEntry,parapet)
  glasswork(right,side,northEntry,6.303,1)
  glasswork(right,side,6.302,parapet,4)
  post(side,6.302,parapet,.212,dark)
  post(right,6.302,parapet,.202,dark)
  if(detail){
    for(const y of [7.518,8.996,11.785,13.393,16.061])line(right,side,y)
    line(right,side,northEntry+2.762,rim,.092)
    m.box(door,6.331,1.088,4.717,.284,2.383,0xc3c7c4,STEEL)
    m.box(door,6.507,1.089,4.758,.092,2.416,0x656e73,STEEL)
    m.box(door,6.178,1.041,1.215,.051,.281,0xfbfadf,LIGHT)
    m.box(right-.466,4.761,.321,.331,.278,.027,0xe4e2d6,STEEL)
    letters(m,'E3',right-.466,4.761,.339,.229,.131,.019,dark,0,STEEL,.017)
  }
}

export function westRamp(f:Facing){
  const {m,detail,panel,glasswork,post}=f
  const start=63.833-57.412,end=81.117-57.412
  panel(0,start,-.548,offices)
  for(let j=0;j<5;j++){
    const l=start+(end-start)*j/5,r=start+(end-start)*(j+1)/5
    const sill=4.094+.317*j
    panel(l,r,-.548,sill,concrete,STONE)
    glasswork(l,r,sill,8.238,3)
    post(l,4.032,8.238,.151,dark)
    panel(l,r,8.238,offices)
    if(detail)m.box((l+r)/2,sill-.067,-.056,r-l,.143,.541,0xbdb8aa,STONE)
  }
}

export function industrialBay(f:Facing,a:number,b:number,top:number,door:boolean){
  const {m,panel,glasswork,detail}=f
  const h=door?5.839:6.401,t=door?6.744:8.347
  panel(a,b,-.548,door?3.941:h,door?concrete:clay,door?STONE:BRICK)
  if(door)panel(a,b,3.941,h,0x888883,SLATS)
  glasswork(a,b,h,t,Math.max(2,Math.round((b-a)/.837)),0x617b7c)
  if(door)panel(a,b,t,8.758,0x888883,SLATS)
  panel(a,b,door?8.758:t,top)
  if(detail&&door)for(const x of [a,b])m.box(x,6.249,.103,.161,5.004,.352,0x857962,STEEL)
}
