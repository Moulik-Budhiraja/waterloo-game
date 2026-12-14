import {Batch,GLASS,LIGHT,STEEL} from './mesh.ts'
import {engSeam} from './eng-plan.ts'

const half=Math.PI/2,frit=32,alloy=0xbac2c3,bright=0xd4d9d7
// Vertical laser profiles through the 13 horizontal joints on the E7
// courtyard elevation. Heights share the ground lobby as datum.
export const courses=[3.174,5.349,7.484,9.672,11.786,13.981,16.107,18.312,20.42,22.606,24.724,26.902,29.041,31.235]
export const courtGlass={front:-43.01,start:22.368,bottom:3.664,top:32.837}
export const fiveBands={left:39.773,right:58.928,clear:[[8.515,11.814],[12.808,16.201],[17.191,20.524]]}

function panels(m:Batch,near:boolean,x:number,u:number,lo:number,hi:number,centre:number,pitch:number){
  const w=u-x,t=(x+u)*.5
  const uv=(a:number)=>(a-centre)/pitch+.5
  for(let i=0;i+1<courses.length;i++){
    const base=courses[i],height=courses[i+1]-base
    const bottom=Math.max(lo,base),top=Math.min(hi,base+height)
    if(top<=bottom+.001)continue
    m.face(t,(bottom+top)*.5,.008,w,top-bottom,0xc6cdd0,frit,0,
      [uv(x),i+(bottom-base)/height,uv(u),i+(top-base)/height])
    const wide=i%2===1
    m.box(t,bottom+.009,.033,w,wide?.109:.049,.062,wide?bright:alloy,STEEL)
    if(near&&wide)m.box(t,bottom-.067,.043,w,.043,.069,0x879599,STEEL)
  }
  if(near)for(let j=Math.ceil(4*uv(x));j<4*uv(u);j++){
    m.box(x+(j*.25-uv(x))*pitch,(lo+hi)/2,.019,.019,hi-lo,.034,0xa0afb1,STEEL)
  }
  m.box(t,hi-.049,.044,w,.121,.118,alloy,STEEL)
}
function clearBand(m:Batch,lo:number,hi:number,x:number,u:number,n:number,near:boolean,kind=159){
  const w=u-x,h=hi-lo,y=(lo+hi)/2,t=(x+u)/2
  m.face(t,y,.009,w,h,0x253947,kind,0,[0,lo,n,hi])
  for(let i=0;i<=n;i++){
    const c=x+w*i/n
    m.box(c,y,.042,.065,h,.093,0x899c9f,STEEL)
    if(near)m.box(c-.015,y,.09,.038,h,.038,bright,STEEL)
  }
  for(const v of [lo,hi])m.box(t,v,.037,w,.076,.114,bright,STEEL)
}

export function fiveEnd(m:Batch,near:boolean){
  const {left,right,clear}=fiveBands
  // E5 sits one floor above the front court. Restore the continuous folded
  // bands between three thirteen-pane openings on the side over the workshop.
  m.frame(0,-4.48,engSeam,Math.PI,()=>{
    panels(m,near,43.01,52.438,8.913,26.982,48.103,5.879)
  })
  m.frame(-52.438,-4.48,0,-half,()=>{
    const screen=(x:number,u:number,lo:number,hi:number)=>panels(m,near,x,u,lo,hi,39.757,5.879)
    const cap=26.982
    screen(engSeam,left,8.641,cap)
    screen(right,64.205,7.591,cap)
    screen(left,right,clear[2][1],cap)
    for(let i=0;i<clear.length;i++){
      const [a,b]=clear[i]
      clearBand(m,a,b,left,right,13,near)
      if(i>0)screen(left,right,clear[i-1][1],a)
    }
    // A single white door looks out onto the sedum roof.
    if(near){
      m.face(40.477,9.802,.118,1.236,2.323,0xcad0c8,STEEL)
      m.face(40.447,9.749,.123,.824,1.981,0x253237,GLASS)
      m.box(40.778,9.64,.157,.033,.613,.043,bright)
    }
  })
}

export function sevenEnd(m:Batch,near:boolean){
  const [base]=courses,cap=courses[13]
  m.frame(-46.08,0,0,-half,()=>{
    panels(m,near,-7.465,22.368,base,cap,-3.036,6.012)
  })
  m.frame(0,0,-7.465,Math.PI,()=>{
    const screen=(x:number,u:number,lo=base,hi=cap)=>panels(m,near,x,u,lo,hi,32.923,5.963)
    // Two banks, a recessed vestibule and the dark stair window at J.
    screen(-45.948,-3.991)
    screen(-3.991,5.771,courses[8])
    screen(5.771,32.95)
    screen(32.95,35.846,courses[10])
    screen(35.846,46.08)
    clearBand(m,base,courses[10],32.95,35.846,2,near)
    for(const y of [7.469,11.792,16.107,20.418])m.box(34.398,y,.061,2.891,.083,.082,0x233035,STEEL)
  })
  m.frame(45.948,0,0,half,()=>{
    panels(m,near,-22.368,7.465,base,cap,-18.63,5.968)
  })
}

export function courtyardEnd(m:Batch,near:boolean){
  const {front,start,bottom,top}=courtGlass
  const centre=(start+engSeam)/2,w=engSeam-start
  m.frame(front,0,0,-half,()=>{
    // Behind the slightly reflective panes are the two bridge edges, the
    // horizontal trusses and the thin vertical grid, visible after dusk.
    m.face(centre,(bottom+top)*.5,.005,w,top-bottom,0x244354,160,0,[0,bottom,7,top])
    for(let i=0;i<=7;i++){
      const x=start+i*w/7
      m.box(x,(bottom+top)*.5,.069,.041,top-bottom,.099,0x607982,STEEL)
      if(near)m.box(x+.008,(top+bottom)/2,.121,.018,top-bottom,.017,alloy,STEEL)
    }
    for(const y of [bottom,5.204,9.469,13.8,18.094,22.397,26.713,30.956,top]){
      m.box(centre,y,.051,w,.073,.109,0x36535e,STEEL)
      if(near&&y>8&&y<28){
        m.box(centre,y-.074,.051,w,.055,.085,0x223b42,STEEL)
        for(let i=0;i<4;i++)m.box(start+1.203+i*3.146,y-.101,.087,.45,.042,.038,0xcbe8f1,LIGHT)
      }
    }
  })
}
