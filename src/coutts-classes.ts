import type {TeachingSpace} from './data.ts'
import {local,clamp,type Pt,type Ring} from './geo.ts'
import {half,pi,ink,ivory} from './furniture.ts'
import {insideDistance} from './layout.ts'
import {presentation} from './lecture.ts'
import {CARPET,CHALKBOARD,LIGHT,PAINT,PANEL,PLASTER,SLATS,STEEL,TILE,WHITEBOARD,WOOD,type Batch} from './mesh.ts'
import {raked,type Aisle,type Bank} from './raked.ts'
import type {Room} from './room.ts'
import {rearSill} from './coutts-landing.ts'

// The row positions are measured from the teaching wall in each
// classroom's local frame. A lectern alcove can extend past this line.
// Room 307 has a break at the pair of corridor doors.
type Rows={
  turn:number,rows:number[],span:number,
  x?:number,aisle?:number,sizes?:number[],firstSpan?:number,flat?:number,extra?:number,front?:number,offset?:number,console?:number
}
const pitch=(first:number,step:number,n:number)=>Array.from({length:n},(_,i)=>first+i*step)
export const couttsRows:Record<string,Rows>={
  103:{turn:-1,rows:pitch(2.25,.934,10),span:7.205,flat:3,extra:.59,front:5.238,offset:1.026,console:2.173},
  105:{turn:1,rows:pitch(2.191,.94,10),span:7.202,flat:3,console:-2.562},
  106:{turn:1,rows:[2.401,3.855,5.303,6.713],span:4.778,x:.562,console:1.587},
  109:{turn:1,rows:[2.384,3.751,5.113,6.441],span:4.797,x:-.564,console:-1.593},
  110:{turn:1,rows:pitch(3.079,.944,10),span:6.984,flat:4,console:2.934},
  112:{turn:-1,rows:pitch(2.08,.954,11),span:6.967,flat:4,extra:.598,front:5.238,offset:-1.026,console:-2.929},
  204:{turn:1,rows:[.838,1.995,3.19,4.412,5.638,6.829],span:7.143,firstSpan:5.419,sizes:[8,12,12,12,12,12],flat:1,extra:3.492,front:3.993,offset:.193,console:-.625},
  205:{turn:0,rows:[1.876,3.084,4.428,5.885,7.318],span:5.711,aisle:.949,extra:.943,front:4.623,offset:.547,console:1.446},
  206:{turn:0,rows:[1.43,2.946,4.392,5.833,7.287],span:4.849,x:-.347,extra:.933,front:4.531,offset:-.553,console:-1.404},
  207:{turn:-1,rows:[2.43,3.87,5.30,6.866],span:10.586,aisle:.89,console:-2.273},
  208:{turn:-1,rows:[2.032,3.588,4.902,6.321,7.896],span:3.564,x:-.581,extra:.897,front:3.425,offset:-.681,console:-1.135},
  209:{turn:-1,rows:[1.80,3.3625,5.017,6.487,8.05],span:3.566,x:.587,extra:.934,front:3.425,offset:.681,console:1.187},
  211:{turn:-1,rows:pitch(1.838,1.199,9),span:7.176,flat:4,extra:1.047,front:5.529,console:-2.071},
  212:{turn:2,rows:[1.63,3.13,4.48,6.005],span:4.808,front:5.673,offset:-.614,console:-1.926},
  305:{turn:1,rows:pitch(2.422,1.394,7),span:7.199,flat:1,extra:.817,front:5.31,offset:.28,console:-2.187},
  306:{turn:0,rows:[2.194,3.769,5.375,6.943,8.311],span:8.459,console:1.923},
  307:{turn:1,rows:[4.246,5.599,6.912,8.259,9.635,11.97,13.294,14.667,16.046],span:7.112,
    sizes:[12,12,13,13,12,12,13,13,12],flat:5,front:5.318,offset:-.48,console:-2.194},
  308:{turn:2,rows:[2.223,3.751,5.397,6.868,8.196],span:8.425,console:-1.922},
  309:{turn:1,rows:pitch(2.347,1.409,7),span:7.198,flat:1,extra:.817,front:5.31,offset:-.28,console:2.16}
}
const base=0x8d887e,ash=0x878a8d,cream=0xeae5d8,frame=0x4d5156
const face=0x302b29
type Place=(u:number,v:number)=>Pt
function desktop(m:Batch,at:Pt,a:number,w:number,y:number,depth:number,tone:number,qty:number,loose:boolean){
  m.frame(at[0],y,at[1],a,()=>{
    const n=Math.ceil(qty/(loose?3:4))
    m.box(0,.699,0,w-.013,.048,depth-.018,face,PAINT)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      m.box(u,.738,0,w/n-.005,.043,depth,tone,WOOD)
      if(loose)for(const s of [-1,1]){
        const x=u+s*(w/n-.217)*.5
        m.box(x,.366,0,.046,.702,.101,frame,STEEL)
        m.box(x,.046,0,.052,.055,depth-.067,ash,STEEL)
      }
    }
    if(loose)return
    for(let i=0;i<=n;i++){
      const u=(i/n-.5)*(w-.156)
      m.box(u,.36,0,.064,.702,.078,frame,STEEL)
      m.box(u,.045,0,.114,.061,.32,frame,STEEL)
    }
    m.box(0,.541,-depth*.32,w-.066,.346,.041,0xb6ac98,PLASTER)
  })
}

function banks(r:Room,space:TeachingSpace,name:string,row:Rows,w:number,d:number,a:number,p:Place){
  const {rows,span,x=0}=row
  const m=r.m,h=space.rise??0,total=space.capacity
  const qty=rows.map((_,j)=>row.sizes?.[j]??Math.round((j+1)*total/rows.length)-Math.round(j*total/rows.length))
  if(qty.reduce((a,b)=>a+b)!==total)throw Error('Classroom capacity mismatch in '+name)
  const tile=r.level===3,tone=tile?0xb6b4b7:r.level===2?0xe4e0d4:0xe2cda3
  if(!h){
    for(const [j,v]of rows.entries()){
      const count=row.aisle?2:1
      const width=(span-(row.aisle??0))/count
      for(let b=0;b<count;b++){
        const q=Math.floor((qty[j]+b)/count),side=count===1?0:b*2-1
        const u=x+side*(width+(row.aisle??0))/2
        desktop(m,p(u,v),a,width,.008,.598,tone,q,true)
        r.block(...p(u,v+.168),width,.907,a,.897,false)
        const aisle=side?0:x<-.191?w*.5:x>.191?-w*.5:undefined
        r.row(()=>{
          for(let k=0;k<q;k++){
            const off=u+((k+.5)/q-.5)*width
            r.prop(tile?'chair-black':'chair-blue',...p(off,v+.491),a+pi,0,1,name)
          }
        },aisle===undefined?undefined:p(aisle,v+.49))
      }
    }
    return
  }
  const cross=space.id==='307',flat=row.flat??0
  // The closely pitched pivot seats on floor one tuck further under
  // their tables, clear of the next writing surface even on the steps.
  const depth=tile?.598:r.level===1?.438:.469
  const setback=tile?.58:r.level===1?.438:.527
  for(const [from,until] of cross?[[0,5],[5,rows.length]]:[[0,rows.length]]){
    const at=rows.slice(from,until)
    const rear=at.at(-1)!+(tile?.917:r.level===1?.687:.821)
    const heights=at.map((_,j)=>h*clamp((from+j-flat+1)/(rows.length-flat),0,1))
    const depths=[...at.map(v=>v-(tile?.273:.232)),rear]
    // The shortened first desk in 204 opens both aisles around the
    // angled front walls. Its narrower shoulders apply to collision too.
    const width=(j:number)=>from+j===0?row.firstSpan??span:span
    const contours:Ring[]=depths.map((v,j)=>[p(x-width(j)/2,v),p(x+width(j)/2,v)])
    const fixed:NonNullable<Bank['fixed']>=at.map((v,j)=>{
      const count=qty[from+j]
      return Array.from({length:count},(_,i)=>[...p(x+((i+.5)/count-.5)*width(j),v+setback),a+pi])
    })
    const start=depths[Math.max(0,Math.min(flat-from,depths.length-2))]
    const margin=(w-span)*.5-.03
    const rise=heights.at(-1)!
    const aisles:Aisle[]=rise?[-1,1].map(s=>{
      const u=(w+span)*.25*s
      return {from:p(u,start),to:p(u,rear),width:margin,steps:Math.max(heights.filter(q=>q>0).length,Math.ceil(h/.177)),open:true,carpet:base}
    }):[]
    const chair=tile?'dc-swivel':r.level===1?'dc-swivel-coutts':'dc-swivel-blue'
    raked(r,{lower:r.level,upper:r.level,base:r.y+.016,rise,capacity:qty.slice(from,until).reduce((a,b)=>a+b),name,aisles,
      banks:[{contours,chair,scale:.954,table:true,fixed,heights,floor:base,floorKind:CARPET,
        desktop:(m,y,seats,j)=>desktop(m,p(x,at[j]),a,width(j),y,depth,tone,seats.length,false)}]})
    if(r.level===1)for(const aisle of aisles)for(let i=0;i<aisle.steps;i++){
      const u=(i+.5)/aisle.steps
      const x=aisle.from[0]*(1-u)+aisle.to[0]*u,z=aisle.from[1]*(1-u)+aisle.to[1]*u
      const [l,t]=local(x,z,a,0,-.5*(rear-start)/aisle.steps+.054)
      m.horizontal(l,.028+rise*(i+1)/aisle.steps,t,aisle.width-.026,.079,0xf8f6ee,PLASTER,a)
    }
    if(!rise)continue
    const back=d+(space.id==='309'||space.id==='305'?.555:0)
    const [X,Z]=p(0,(back+rear)*.5)
    const [F,G]=p(0,0)
    m.box(X,rise*.5+.01,Z,w,rise+.014,back-rear+.011,base,CARPET,a)
    r.decks.push((x,z)=>{
      const [i,j]=local(0,0,-a,x-F,z-G)
      if(Math.abs(i)<w/2+.071&&j>=rear-.028&&j<=back+.083)return rise+.016
    })
  }
}

function teachingWall(r:Room,s:TeachingSpace,name:string,row:Rows,a:number,w:number,d:number,p:Place){
  const {m}=r,extra=row.extra??0,breadth=row.front??w-.384,green=r.level===2&&s.layout==='STC'
  const retract=r.level===1&&w>8
  const wall=-extra+.152,offset=row.offset??0
  r.block(...p(offset,wall+.025),breadth-.062,.149,a,2.156,true)
  m.frame(...position(p(offset,wall),0,a),()=>{
    const width=breadth-.163
    m.box(0,1.469,0,width+.057,1.296,.064,ash,STEEL)
    const panels=Math.ceil(width/2.448)
    for(let i=0;i<panels;i++){
      m.box(width*((i+.5)/panels-.5),1.469,.046,width/panels-.023,1.245,.037,
        green?0x363d3d:0xe8e6e1,green?CHALKBOARD:WHITEBOARD)
    }
    m.box(0,.865,.104,width+.042,.048,.142,ash,STEEL)
    m.box(0,2.116,.071,width+.045,.072,.126,cream,PAINT)
    if(retract){
      m.box(0,2.655,.007,width,.995,.067,0xf2f1ec,WHITEBOARD)
      m.box(0,.526,.01,width,.611,.055,0xf2f1ec,WHITEBOARD)
      m.box(0,.218,.04,width,.063,.116,ash,STEEL)
    }
    for(let i=-1;i<2;i++){
      m.box(i*width*.277,.914,.117,.172,.054,.057,face,PAINT)
      m.box(i*width*.29+.238,.902,.129,.122,.024,.028,i===0?0x577d99:ink,PAINT)
    }
  })
  const tall=Math.min(r.h-.17,3.191),width=Math.min(3.211,breadth*.707),height=width*.533
  const up=tall-height*.5-.148
  const q=clamp(row.console??-w*.291,offset-breadth*.5+.744,offset+breadth*.5-.744)
  const v=Math.min(row.rows[0]-.958,(s.id==='204'?2.018:1.273)-extra)
  const [x,z]=p(offset,wall+.172)
  m.frame(x,up,z,a,()=>{
    if(!retract){
      m.box(0,0,0,width+.062,height+.051,.042,frame,STEEL)
      m.box(0,0,.035,width,height,.031,0xeeeae3)
    }
    m.box(0,height*.5+.029,.083,width+.111,.113,.159,ivory,STEEL)
  })
  presentation(r,x,z,a,width,up,height,extra+v<1.06?p(q-Math.sign(q)*.826,v):p(q,v-.431),0,undefined,[],{retract})
  r.screens.at(-1)!.owner=name
  const equip=Math.min(1.451,breadth*.237)
  m.frame(...position(p(q,v),0,a),()=>{
    m.box(0,.517,0,equip,.942,.58,0x9a9995,STEEL)
    m.box(0,.543,.293,equip-.074,.83,.034,0x817e7a,PAINT)
    m.box(0,.99,0,equip+.052,.063,.663,0xd2c3ae,WOOD)
    m.box(0,.108,0,equip+.042,.134,.609,frame,STEEL)
    m.post(-.391,1.02,.125,.207,.013,ink,8)
    m.tube([-.391,1.225,.125],[-.413,1.247,-.138],.014,.019,ink,7)
    m.box(.452,1.081,0,.209,.131,.254,ink,PAINT)
    m.box(.448,1.163,0,.121,.037,.159,0x80c3cc,LIGHT)
  })
  r.block(...p(q,v),equip+.028,.591,a,1.037,false)
  r.prop('display',...p(q-.103,v),a+pi,1.024,.558)
  if(extra+v>1.092&&s.capacity>58)r.patron('stand',...p(q+.255,v-.537),a)
  m.frame(...position(p(0,Math.min(4.437,d*.451)),tall,a),()=>{
    m.box(0,-.088,0,.055,.327,.074,ink,STEEL)
    m.box(0,-.309,0,.567,.201,.428,ivory,PAINT)
    m.box(.126,-.306,-.219,.108,.086,.071,ink,PAINT)
  })
}
function position([x,z]:Pt,y:number,a:number):[number,number,number,number]{
  return [x,y,z,a]
}

function ceiling(r:Room,w:number,d:number,a:number,p:Place){
  const {m}=r,pipes=r.level===1&&w>8,tall=Math.min(r.h-.13,3.306)
  if(pipes){
    // The basement's poured perimeter is lined on the room side.
    const side=Math.sign(-p(0,0)[1]*Math.sin(a))
    const [x,z]=p(side*(w/2-.044),d/2)
    m.face(x,tall/2,z,d,tall,0xeee9d6,PLASTER,a-side*half)
    r.wall(p(side*(w/2-.044),0),p(side*(w/2-.044),d),.024,tall,true)
    m.box(x,.062,z,.03,.114,d,0x495579,PAINT,a)
  }
  const bays=Math.max(3,Math.round(w/2.167)),rows=Math.max(3,Math.round(d/2.196))
  m.frame(...position(p(0,d/2),tall,a),()=>{
    m.box(0,.045,0,w-.045,.091,d-.05,0xebe8e1,PANEL)
    for(let j=0;j<rows;j++){
      const v=d*((j+.5)/rows-.5)
      if(pipes&&j>0){
        const at=v-d*.462/rows
        m.box(0,-.094,at,w-.14,.214,.133,0xd6bd83,PLASTER)
        m.box(0,-.185,at,w-.14,.062,.228,0xdcbb76,PLASTER)
        if(j===rows-1||j===1)for(let k=0;k<4;k++)
          m.tube([-.48*w,-.261,at+.153*k],[.48*w,-.261,at+.153*k],.049,.049,0xe3c686,8,STEEL)
      }
      for(let i=0;i<bays;i++){
        const u=w*((i+.5)/bays-.5)
        m.box(u,-.015,v,1.25,.049,.511,ash,STEEL)
        if(pipes){
          m.box(u,-.043,v,1.197,.012,.457,0xe5e4de,LIGHT)
          for(let j=0;j<5;j++)m.box(u,-.051,v+(j-2)*.083,1.185,.012,.012,0xd4d0cc,PLASTER)
          if(i%2===0)m.box(u,-.037,v+.563,1.11,.021,.409,0x4b493e,SLATS)
        }else for(const t of [-1,1])m.box(u,-.041,v+.099*t,1.174,.017,.162,0xfffbec,LIGHT)
      }
    }
    for(const s of [-1,1]){
      const x=(w/2-.172)*s
      m.box(x,-.073,0,.246,.172,d-.081,pipes?0xcdab73:0xd6d0c6,PLASTER)
      if(pipes){
        const u=x-.466*s
        m.box(u,-.169,0,.62,.331,d-.157,0xe9dcbf,PLASTER)
        m.box(u,-.337,0,.179,.026,d-.175,0x625d58,SLATS)
      }
      if(pipes)for(const h of [.312,.408]){
        m.tube([x,-h,-d*.489],[x,-h,d*.489],.039,.039,0xe0be83,8,STEEL)
      }
      for(let t=-1;t<=1;t++){
        m.box(s*(w/2-.071),-.347,t*d*.311,.081,.272,1.168,0x5b5855,SLATS)
      }
    }
  })
}

export function teachingZone(r:Room,x:number,z:number){
  return (r.plan.data.assembly?.['RCH-'+r.level]?.[4]||[]).some(({box:[l,t,u,v]})=>x>l&&x<u&&z>t&&z<v)
}

export function couttsClass(r:Room,space:TeachingSpace){
  const {id,box:[l,t,u,v]}=space,row=couttsRows[id]
  if(!row)throw Error('Missing classroom registration RCH '+id)
  const name='RCH '+id
  const a=row.turn*half,w=(row.turn%2?v-t:u-l),d=row.turn%2?u-l:v-t,x=(u+l)*.5,z=(v+t)*.5
  const p:Place=(i,j)=>local(x,z,a,i,j-d*.5)
  r.zone(name,x,z,w,d,a)
  r.carpet(x,z,w-.077,d-.064,id==='106'?0x577589:r.level===3?0xbfbbb2:base,a,
    !space.rise&&id!=='106'?TILE:CARPET,.011)
  banks(r,space,name,row,w,d,a,p)
  teachingWall(r,space,name,row,a,w,d,p)
  ceiling(r,w,d,a,p)
  const prior=r.headroom
  r.headroom=(x,z,feet)=>x>=l&&x<=u&&z>=t&&z<=v?Math.min(r.h-.13,3.306):prior(x,z,feet)
  const labels:Pt[]=[]
  for(const [dx,dz,q] of space.doors){
    if(insideDistance(dx,dz,r.outer)<.584||labels.some(([X,Z])=>Math.hypot(dx-X,dz-Z)<1.382))continue
    const yaw=q*half
    const [U,V]=local(dx,dz,yaw,0,.141)
    r.label(name,U,2.457+rearSill(r,dx,dz),V,.963,.247,yaw,0x4b3830,ivory)
    labels.push([dx,dz])
  }
}
