import {ink,ivory,half,pi} from './furniture.ts'
import {local,type Pt} from './geo.ts'
import {CARPET,STEEL,PAINT,WOOD,PLASTER,LIGHT,WHITEBOARD,TILE} from './mesh.ts'
import {presentation} from './lecture.ts'
import type {Room} from './room.ts'

type Studio={id:number,left:number,top:number,right:number,end:number,face:number,
  rows?:number,banks?:number[],clear?:number,pitch?:number,first?:number}
const flat=(id:number,b:[number,number,number,number],face:number,rows?:number,banks?:number[],first?:number,pitch?:number,clear?:number):Studio=>{
  const [left,top,right,end]=b
  return {id,left,top,right,end,face,rows,banks,clear,pitch,first}
}
// Axes are the room faces on the registered sheets. Movable tables use
// the bank counts in the overhead tour, fixed banks use chair outlines.
export const mcTeaching:Studio[]=[
  flat(1056,[-18.132,-29.821,-6.078,-18.771],pi,6,[8,8],3.06,1.374,1.112),
  flat(1085,[-5.59,5.653,11.418,19.469],0,8,[4,12,4],2.947,1.112,1.137),
  flat(2034,[-18.056,-41.79,-6.061,-30.587],0,6,[16],3.235,1.356),
  flat(2035,[-5.943,-41.79,5.836,-30.587],0,6,[8,8],3.235,1.356,1.075),
  flat(2038,[5.966,-41.79,17.898,-30.587],0,6,[16],3.235,1.356),
  flat(2017,[-11.85,-6.087,2.73,5.063],pi,6,[9,9],3.238,1.324,1.441),
  flat(2054,[2.84,-6.016,17.969,5.063],pi,6,[9,9],3.238,1.324,1.441),
  flat(4020,[-16.265,-29.523,.847,-18.672],-half),
  flat(4021,[1.026,-29.523,19.405,-18.672],half),
  flat(4040,[4.915,21.243,17.925,28.8],0,4,[18],2.751,1.168),
  flat(4041,[5.1,5.732,14.545,16.575],half,6,[12],2.485,1.113),
  flat(4042,[-4.484,5.732,4.939,16.565],-half,6,[11],2.57,1.063),
  flat(4044,[-8.195,20.369,-3.968,28.816],pi,4,[4],2.35,1.207),
  flat(4045,[-19.85,5.732,-4.656,16.564],-half),
  flat(4058,[-19.85,-2.689,-8.509,5.114],-half,6,[5,6],2.477,1.241,.977),
  flat(4059,[-19.85,-18.017,-5.113,-7.212],half),
  flat(4060,[-8.346,-2.689,3,5.114],-half,6,[5,6],2.477,1.241,1),
  flat(4061,[-2.738,-18.017,11.936,-7.212],-half),
  flat(4063,[8.058,-2.689,19.398,5.114],-half,6,[5,6],2.477,1.241,1),
  flat(4064,[12.114,-18.017,19.395,-7.212],half,4,[12],2.287,1.074)
]
export const classAt=(n:number,x:number,z:number)=>mcTeaching.find(s=>Math.floor(s.id/1000)===n&&x>s.left-.081&&x<s.right+.081&&z>s.top-.081&&z<s.end+.081)
const rail=0x646867,silver=0xb2b5b4

function front(r:Room,id:number,p:(u:number,v:number)=>Pt,a:number,width:number,depth:number){
  const m=r.m,name='MC '+id
  const small=width<5
  // 4040 has a recessed teaching wall between the two entrance lobbies.
  const inset=id===4040?.838:0
  const w=id===4040?10.164:Math.min(width-.544,13.591),screen=Math.min(small?2.41:5.821,w*.69)
  const y=Math.min(2.431,r.h-1.239)
  const h=Math.min(screen*.537,1.849)
  const peak=depth<12||id===1085?1.407:1.914
  const ctrl=small?.784:Math.min(3.496,w*.419)
  const side=id===4020?-1:1
  const at=p(side*ctrl,peak)
  const sw=p(0,.237-inset)
  presentation(r,...sw,a,screen,y,h,at,0,undefined,[],{retract:true})
  r.screens.at(-1)!.owner=name
  r.wall(p(-w/2,.178-inset),p(w/2,.178-inset),.086,2.586)
  m.frame(...xyz(p(0,.153-inset),0),a,()=>{
    const count=Math.ceil(w/2.917),length=w/count
    m.box(0,1.637,0,w+.067,1.565,.082,silver,STEEL)
    for(let j=0;j<count;j++){
      const u=(j+.5-count*.5)*length
      m.box(u,1.639,.043,length-.028,1.513,.014,0xf6f6ef,WHITEBOARD)
      m.box(u,.881,.082,length,.046,.152,silver,STEEL)
      m.box(u-.281,.921,.093,.124,.028,.024,[0x2674af,0x282c32,0xa83e3c][j%3],PAINT)
      if(j===0)m.box(u,.942,.081,.147,.069,.061,0x515958)
    }
    m.box(0,y+h*.5+.066,.082,screen+.189,.136,.182,0xe3e5e4,PAINT)
    m.box(0,y+h*.5,.126,screen+.028,.031,.041,0x333b42)
    if(!small){
      m.box(-w*.5-.067,2.591,.023,.407,.395,.062,rail,STEEL)
      m.box(-w*.5-.067,2.591,.061,.369,.356,.018,ivory)
      for(let j=0;j<12;j++){
        const t=j*pi/6
        m.box(-w*.5-.067+.145*Math.sin(t),2.59+.14*Math.cos(t),.078,.015,.021,.012,ink)
      }
      for(const [q,v] of [[.055,.072],[-.092,-.087]])
        m.tube([-w*.5-.067,2.591,.078],[-w*.5-.067+q,2.591+v,.078],.009,.009,ink,4)
    }
  })
  const size=small?.782:1.106
  m.frame(...xyz(at,0),a,()=>{
    m.box(0,.511,0,size-.031,.939,.541,0x4b535c,PAINT)
    m.box(0,.997,0,size,.063,.603,0xede5ce,PLASTER)
    m.box(0,.548,.279,size-.066,.712,.023,0x9f8974,WOOD)
    m.box(0,.582,-.278,size-.201,.602,.03,0x293439,STEEL)
    for(let i=0;i<5;i++){
      m.box(0,.747-i*.113,-.298,size-.249,.093,.015,0x19242a,STEEL)
      m.box(.188,.747-i*.113,-.307,.036,.015,.008,i===0?0x6bdd94:0x6f7377,LIGHT)
    }
    m.box(-.078,1.036,-.186,.346,.021,.115,rail)
    m.tube([size*.341,1.034,.177],[size*.336,1.273,.16],.013,.011,ink,6,STEEL)
    m.tube([size*.336,1.273,.16],[size*.331,1.332,-.09],.013,.022,ink,6)
  })
  r.prop('display',...p(side*ctrl-.083,peak+.078),a+pi,1.023,.665)
  r.block(...at,size,.611,a,1.057,false)
  const v=Math.min(depth*.545,6.902)
  m.frame(...xyz(p(0,v),r.h),a,()=>{
    m.post(0,-.379,0,.362,.032,silver,8)
    m.box(0,-.426,0,.526,.154,.411,ivory,PAINT)
    m.box(-.132,-.433,-.212,.119,.095,.033,ink)
    m.box(-.132,-.433,-.231,.082,.063,.022,0x87999e,STEEL)
    for(let j=0;j<6;j++)m.box(.243,-.472+j*.017,-.078,.043,.008,.184,rail)
  })
}
function xyz(p:Pt,y:number):[number,number,number]{return [p[0],y,p[1]]}
function table(r:Room,id:number,seats:Pt[],a:number,step:number,fixed:boolean,aisle?:Pt){
  const m=r.m
  const p=seats[0],q=seats.at(-1)!
  const [x,z]=local((p[0]+q[0])/2,(p[1]+q[1])/2,a,0,.485)
  const w=Math.hypot(q[0]-p[0],q[1]-p[1])+step-.033,d=fixed?.458:.477
  m.frame(x,0,z,a,()=>{
    const spans=Math.max(1,Math.round(w/(fixed?2.498:1.799)))
    const l=w/spans
    for(let i=0;i<spans;i++){
      const u=(i+.5-spans/2)*l
      const c=fixed?0xd6c7b8:id<2000?0xe9e9e7:id<3000?0xe3e1dc:0xeae7de
      m.box(u,.738,0,l-.009,.038,d,c,fixed?WOOD:PLASTER)
      m.box(u,.718,0,l-.008,.019,d+.007,fixed?0x4c463c:0x686e70,STEEL)
      m.box(u,.57,.134,l-.107,.261,.019,fixed?0xa3a29a:0x888e90,PAINT)
      for(const s of [-1,1]){
        const X=u+s*(l*.5-.131)
        m.box(X,.375,.053,.042,.686,.072,rail,STEEL)
        m.box(X,.04,0,.048,.053,d-.035,rail,STEEL)
      }
      if(fixed){
        m.box(u,.758,.104,.134,.012,.078,ink,STEEL)
        for(const s of [-1,1])m.box(u+s*.032,.765,.104,.02,.007,.025,silver,STEEL)
      }
    }
  })
  r.block(x,z,w,d,a,.768,false)
  r.row(()=>{for(const u of seats)r.prop(fixed?'chair-mc-pivot':'chair-black',...u,a,0,1,'MC '+id)},aisle)
}
function fixedRows(r:Room,id:number){
  const xyz=r.plan.data.assembly?.['MC-4']?.[8]?.[id]
  if(!xyz)throw Error('Missing MC swivel traces for '+id)
  const groups:[number,number,number][][]=[]
  for(const p of xyz){
    if(!groups.length||Math.abs(p[0]-groups.at(-1)![0][0])>35)groups.push([])
    groups.at(-1)!.push(p)
  }
  for(const row of groups){
    const banks:Pt[][]=[]
    for(const [x,z] of row.sort((a,b)=>a[1]-b[1])){
      if(!banks.length||z/1000-banks.at(-1)!.at(-1)![1]>1.036)banks.push([])
      banks.at(-1)!.push([x/1000,z/1000])
    }
    for(const pts of banks)table(r,id,pts,row[0][2]*half,.649,true)
  }
}
function flatRows(r:Room,s:Studio,p:(u:number,v:number)=>Pt,w:number){
  const {banks,rows,first,pitch,id,face,clear=0}=s
  if(!banks||!rows||!first||!pitch)return
  const n=banks.reduce((a,b)=>a+b)
  const split=[4058,4060,4063].includes(id)
  const step=Math.min(.712,(w-(split?.571:1.724)-clear*(banks.length-1))/n)
  const width=step*n+clear*(banks.length-1)
  for(let j=0;j<rows;j++){
    const v=first+pitch*j
    let x=-width/2
    for(const [index,count] of banks.entries()){
      let stops=count
      if((id===2054||id===2017)&&(j===0||j===rows-1))stops--
      if(id===1085&&j===rows-1&&index!==1)stops--
      if(id===4041&&(j===0||j===rows-1))stops-=2
      if(id===4064&&j===0)stops-=2
      const u=x+(count-stops)*step*.5
      const places=Array.from({length:stops},(_,i)=>p(u+(i+.5)*step,v))
      table(r,id,places,face+pi,step,false,split?p(-width/2+banks[0]*step+clear/2,v):undefined)
      x+=step*count+clear
    }
  }
}
export function mathTeaching(r:Room){
  for(const s of mcTeaching){
    const {id,left,top,right,end,face}=s
    if(Math.floor(id/1000)!==r.level)continue
    const x=(left+right)/2,z=(top+end)/2
    const side=Math.abs(Math.sin(face))>.92
    const w=side?end-top:right-left,d=side?right-left:end-top
    const p=(u:number,v:number)=>local(x,z,face,u,v-d*.5)
    r.zone('MC '+id,x,z,right-left,end-top)
    r.carpet(x,z,right-left-.067,end-top-.067,id>=4000?0xb99466:0xbfb8a4,0,id>=4000?TILE:CARPET)
    front(r,id,p,face,w,d)
    if(s.rows)flatRows(r,s,p,w)
    else fixedRows(r,id)
  }
}
