import {alHeights,west} from './arts-plan.ts'
import {board} from './classroom.ts'
import {half,pi,ink,ivory,silver} from './furniture.ts'
import {clamp,local,segments,type Pt,type Ring} from './geo.ts'
import {CARPET,LIGHT,PANEL,PAINT,PLASTER,STONE,STEEL,WOOD,SLATS} from './mesh.ts'
import {cropRow,intercept,raked,type Aisle,type Bank} from './raked.ts'
import type {Room} from './room.ts'
import {projection} from './theatre.ts'
import {stripLight} from './measured.ts'

const base=(r:Room)=>r.l.b.base+.025+alHeights[0]
const source=(r:Room)=>r.plan.data.assembly!['AL-1'][3]!
const dark=0x48433e,slate=0x5c554d,cream=0xe0d7c1,caramel=0xa57850

function screen(r:Room,x:number,z:number,angle:number,wide:number,H:number,capacity:number){
  const m=r.m
  const p=(u:number,v:number)=>local(x,z,angle,u,v)
  const size=wide*.76,h=size*.516
  const top=Math.min(H-.23,1.655+h)
  projection(r,x,z,angle,size,top-h*.5,h,'',p(-wide*.228,1.273))
  board(r,...p(-wide*.224,-.119),angle,wide*.422,true,1.49)
  board(r,...p(wide*.224,-.119),angle,wide*.422,true,1.49)
  const at=p(-wide*.327,1.362)
  const a=angle-.147
  m.frame(...[at[0],0,at[1],a] as const,()=>{
    m.box(0,.519,0,1.19,1.036,.681,0x4d4d4d,PAINT)
    m.box(0,1.063,0,1.29,.063,.73,0xc3ae86,WOOD)
    m.box(0,.461,.357,1.094,.736,.051,0x5d5e5d,STEEL)
    for(let i=0;i<4;i++)m.box(-.4+.26*i,.386,.393,.176,.205,.026,ink,SLATS)
    m.post(.422,1.086,-.09,.456,.018,ink,7)
    m.tube([.422,1.541,-.09],[.33,1.6,-.179],.013,.014,ink,7)
    m.tube([.33,1.6,-.179],[.31,1.62,-.206],.026,.026,ink,7)
  })
  r.block(...at,1.231,.703,a,1.12)
  r.prop('display',...local(...at,a,-.112,0),a+pi,1.09)
  r.patron('stand',...p(-.22*wide,.716),angle)
  const depth=capacity>200?8.516:5.358
  const [X,Z]=p(0,depth)
  m.frame(X,H,Z,angle,()=>{
    m.post(0,-.85,0,.849,.043,0x5a595a,9)
    m.box(0,-.905,0,.758,.272,.531,0xb5b8b5,STEEL)
    m.box(-.169,-.912,-.268,.273,.213,.071,0x3d3d3d)
    m.box(-.169,-.912,-.312,.14,.123,.016,0xf1f5ff,LIGHT)
    m.box(.126,-.911,.268,.265,.125,.013,0x232125,SLATS)
  })
}

export const bigEnd=(east:boolean):Ring=>east?
  [[4.494,-6.838],[5.075,-6.616],[8.102,-5.787],[10.492,-5.49],[11.802,-5.453],
   [13.112,-5.49],[15.502,-5.787],[18.529,-6.616],[19.115,-6.838]]:
  [[-18.781,-8.471],[-17.091,-7.485],[-14.08,-6.333],[-12.913,-6.014],[-9.976,-5.627],[-8.212,-5.453],
   [-6.451,-5.501],[-3.512,-6.014],[-2.345,-6.333],[.666,-7.485],[2.356,-8.471]]

export function artsVoids():Ring[]{
  return [
    [[-18.89,-20.699],[-2.557,-20.699],[-2.557,-18.878],[-1.074,-18.878],[-1.074,-17.255],[2.371,-13.12],...bigEnd(false).reverse()],
    [[4.473,-13.377],[7.6,-20.699],[15.974,-20.699],[19.179,-13.511],...bigEnd(true).reverse()],
    ...[-1,1].map(s=>[[19.31,7.316],[19.31,21.2],[12.894,20.47],[11.706,18.893],[10.27,18.499],[9.475,17.064],
      [9.088,14.258],[9.475,11.453],[10.27,10.017],[11.706,9.623],[12.894,8.071]].map(([x,z])=>[s===1?x:.355-x,z] as Pt))
  ]
}

function large(r:Room,east:boolean){
  const m=r.m,code=east?'113':'116',count=east?222:357,centre=east?11.802:-8.212
  const rows=[...source(r).find(b=>b.length===10&&(b[0][0][0]>0)===east)!,bigEnd(east)]
  const pitch=east?1.167:1.093
  const back=east?4.075:5.289,front=east?2.16:2.971
  const L:Ring[]=[],C:Ring[]=[],R:Ring[]=[]
  const aisles:Aisle[]=[]
  for(const [i,row] of rows.entries()){
    const x=centre-(front+(back-front)*i/10),u=2*centre-x
    const s=pitch*.52
    L.push(cropRow(row,row[0][0],x-s))
    C.push(cropRow(row,x+s,u-s))
    R.push(cropRow(row,u+s,row.at(-1)![0]))
    if(i===0)for(const dir of [-1,1]){
      const from=intercept(row,centre+dir*front),to=intercept(rows[10],centre+dir*back)
      aisles.push({from,to,width:pitch,steps:20})
    }
  }
  const w=east?14.597:21.036
  r.zone('Arts Lecture Hall · '+code,centre,-12.329,w,16.822)
  const banks=[L,C,R].map((contours,i)=>({contours,chair:i===1?'al-seat':'al-tablet',scale:east?1:.981}))
  raked(r,{lower:0,base:base(r),rise:-alHeights[0],banks,aisles,capacity:count,name:'AL '+code})
  if(r.level===0){
    const h=alHeights[3]-alHeights[0]-.4
    screen(r,centre,-20.291,0,east?7.789:8.562,h,count)
    // The fanned cast panels continue down into the stage, with the
    // front walls staggered on both sides of the board.
    for(const s of [-1,1]){
      let prev:Pt=[centre+s*(east?3.969:3.88),-20.669]
      const a:Pt=[s<0?rows[0][0][0]:rows[0].at(-1)![0],rows[0][0][1]]
      for(let j=1;j<=4;j++){
        const x=prev[0]+(a[0]-prev[0])/(5-j),z=prev[1]+(a[1]-prev[1])/(5-j)
        const theta=Math.atan2(prev[1]-z,x-prev[0])
        const d=Math.hypot(x-prev[0],z-prev[1]),X=(x+prev[0])/2,Z=(z+prev[1])/2
        if(j!==3||s!==(east?-1:1)){
          m.box(X,h/2,Z,d+.045,h,.122,cream,PLASTER,theta)
          r.wall(prev,[x,z],.069,h)
        }
        prev=[x,z]
      }
    }
    return
  }
  for(const [a,b,l,yaw] of segments(rows[10])){
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    m.frame(x,0,z,yaw,()=>{
      m.box(0,.134,0,l,.263,.069,caramel,WOOD)
      if(Math.abs(x-centre)>w*.29)return
      m.box(0,4.132,.022,l+.032,2.744,.211,dark,WOOD)
      m.box(0,3.478,-.098,l-.037,.782,.068,0x262522,STEEL)
      m.box(0,3.46,-.141,l-.102,.67,.012,0x424041)
      m.box(0,2.966,-.074,l+.033,.103,.229,0x926744,WOOD)
      const n=Math.round(l/.554)
      for(let i=0;i<=n;i++)m.box((i/n-.5)*l,3.491,-.152,.046,.976,.064,0x87715a,STEEL)
    })
  }
  for(let j=0;j<5;j++){
    const v=-18.848+j*2.955
    const length=(w-4.271)*(.682+.318*j*.25)
    const ceiling=alHeights[3]-.408
    m.box(centre,ceiling-.077,v,length,.135,2.859,0xede9dc,PANEL)
    for(const t of [-.31,0,.31])stripLight(r,centre+t*length,v,1.337,0,ceiling-.224)
  }
}

function small(r:Room,east:boolean){
  const m=r.m,side=east?1:-1,code=east?'105':'124'
  const mirror=(x:number,z:number):Pt=>[east?x:.355-x,z]
  const rows=source(r).find(b=>b.length===5&&(b[0][0][0]>0)===east)!
  const C=east?rows.slice().reverse():rows.map(q=>q.slice().reverse())
  const rear:Ring=C[4].map(([x,z])=>[x-side*.648,z])
  const banks:Bank[]=[{contours:[...C,rear],chair:'swivel',table:true,front:0}]
  const aisles:Aisle[]=[]
  for(const s of [-1,1]){
    // Single straight stretches past each staircase are also table edges.
    // Their seats must face the board, not the centre of the fan.
    const v=(z:number)=>s<0?z:28.516-z
    const seats:Ring[]=[[15.279,11.943,17.311,9.295],[14.385,11.362,16.315,8.85],[13.49,10.78,15.471,8.203],
      [12.595,10.204,14.627,7.556],[11.706,9.623,12.894,8.071]].map(([x,z,u,t])=>{
        const p:Ring=[mirror(x,v(z)),mirror(u,v(t))]
        return side*s===-1?p.reverse():p
      })
    const from=mirror(14.556,v(12.138)),to=mirror(10.988,v(9.82))
    aisles.push({from,to,width:1.071,steps:16})
    banks.push({contours:seats,chair:'swivel',table:true,spacing:1.031})
  }
  const height=west-alHeights[0]
  raked(r,{lower:0,base:base(r),rise:height,banks,aisles,capacity:89,name:'AL '+code})
  r.zone('Arts Lecture Hall · '+code,...mirror(13.169,14.258),12.21,13.809)
  if(r.level===0){
    screen(r,...mirror(18.952,14.258),-side*half,5.763,6.264,89)
    const low=mirror(18.722,14.258)
    for(const dir of [-1,1]){
      const x=mirror(16.628,0)[0],z=14.26+dir*5.969
      m.box(x,3.13,z,3.652,6.269,.125,cream,PLASTER,dir*side*.626)
      r.wall(local(x,z,dir*side*.626,-1.826,0),local(x,z,dir*side*.626,1.826,0),.064,6.269)
    }
  }else{
    for(let j=0;j<3;j++){
      const [x,z]=mirror(11.335+j*2.699,14.258)
      for(const v of [-2.42,.02,2.42])stripLight(r,x,z+v,1.416,half,r.h-.193)
      m.box(x,r.h-.076,z,2.618,.122,10.52,0xeae7dc,PANEL)
    }
    const [x,z]=mirror(8.939,14.258)
    for(const [a,b,w,yaw] of segments(rear)){
      const X=(a[0]+b[0])*.5,Z=(a[1]+b[1])*.5
      m.box(X,west+.313,Z,w+.047,.627,.082,slate,STEEL,yaw)
      m.box(X,west+.636,Z,w+.06,.043,.124,caramel,WOOD,yaw)
    }
  }
}
export function halls(r:Room){
  for(const east of [true,false]){
    large(r,east)
    small(r,east)
  }
}
