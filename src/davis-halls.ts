import {vestibule} from './things/room-plates/inventory.ts'
import {type Pt,type Ring,clamp} from './geo.ts'
import {CARPET,LIGHT,PAINT,PANEL,PLASTER,STEEL,STONE,TILE,WOOD,type V} from './mesh.ts'
import {dais,deskRadius,deskLimit,deskRear,hallZ,hallX,hallMid} from './davis-plan.ts'
import type {Room} from './room.ts'
import {half,pi,ivory,ink} from './furniture.ts'
import {raked,type Aisle,type Bank} from './raked.ts'
import {presentation} from './lecture.ts'

const {pole,front,landing,foot,depth,rear,aisle}=dais
const gray=0x535356,trim=0x263548,red=0xc82d32,blue=0x365d80,skin=0xe7e2db
const offsets=[...deskRadius,deskRear]
const rearAt=(r:number,z:number)=>pole-Math.sqrt(r*r-z*z)
const wing=(x:number)=>12.482-.19595*(x-45.604)
const frontAt=(z:number)=>front-Math.max(0,Math.abs(z)-1.995)*.1772
const vertical=(x:number,z:number)=>{
  const t=Math.abs(z)
  if(x>frontAt(t))return -depth*clamp((t-landing)/(foot-landing),0,1)
  const R=Math.hypot(pole-x,z)
  return -depth*clamp((deskRear-R)/(deskRear-deskRadius[0]),0,1)
}
function face(r:Room,s:number,a:Pt,b:Pt,base:number,top:number,d:number,color:number,kind=PAINT,wall=true){
  const p:Pt=[hallX(a[0],s),hallZ+a[1]],q:Pt=[hallX(b[0],s),hallZ+b[1]]
  const x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,w=Math.hypot(p[0]-q[0],p[1]-q[1]),angle=Math.atan2(p[1]-q[1],q[0]-p[0])
  r.m.box(x,(base+top)/2,z,w+.009,top-base,d,color,kind,angle)
  if(wall){
    const left=r.world(...p),right=r.world(...q)
    r.barriers.line(left,right,d*.5,r.y+base-.186,r.y+top,true,r.l)
    r.marks.push([...left,...right,top])
  }
}
function banking(r:Room,s:number,name:string){
  const X=(x:number)=>hallX(x,s)
  const P=(x:number,z:number):Pt=>[X(x),hallZ+z]
  const banks:Bank[]=[]
  for(const dir of [-1,1]){
    const contours:Ring[]=offsets.map((radius,j)=>{
      const end=deskLimit[Math.min(j,deskLimit.length-1)]
      const start=aisle*.5
      const near=Math.asin(start/radius),far=Math.asin(end/radius)
      const n=Math.ceil(radius*(far-near)/.641)
      const line=Array.from({length:n+1},(_,i)=>{
        const a=near+(far-near)*(i/n)
        return P(pole-radius*Math.cos(a),radius*Math.sin(a)*dir)
      })
      return s*dir<0?line.reverse():line
    })
    banks.push({contours,table:true,trim:0xf7f6ef,chair:s>0?'dc-swivel':'dc-swivel-blue',
      floor:s<0?0x807362:0x686865,floorKind:CARPET})
  }
  const aisles:Aisle[]=[{from:P(rearAt(offsets[0],aisle/2),0),to:P(rearAt(deskRear,aisle/2),0),width:aisle,steps:11,plant:true,open:true}]
  for(const dir of [-1,1])aisles.push({
    from:P(dais.edge,dir*foot),to:P(dais.edge,dir*landing),width:1.757,steps:10,open:true
  })
  raked(r,{name,lower:1,upper:1,capacity:s>0?252:250,banks,aisles,base:r.y-depth,rise:depth})

  // Carpet follows the aisle beside the banks. The short stair flights
  // behind the board share their upper landing with the outside doors.
  const m=r.m
  r.decks.push((x,z)=>{
    if((x-hallMid)*s<=rear-hallMid||Math.abs(z-hallZ)>12.52)return
    return vertical(hallX(x,s),z-hallZ)
  })
  const rearEdge=45.907
  for(const dir of [-1,1]){
    // Separate the lower stage from the rising floor in the two stair
    // enclosures. Nothing behind the board should occlude the stage.
    const vertex=(u:number,v:number,back:boolean):V=>{
      const t=v*(back?8.468:12.353)
      let x=back?frontAt(t)+u*(65.999-frontAt(t)):rearEdge+u*(Math.min(65.99,frontAt(t)+.042,(12.423-t)/.19595+45.604)-rearEdge)
      const y=back?-depth*clamp((t-landing)/(foot-landing),0,1):vertical(Math.min(x,frontAt(t)),t)
      return [X(x),y-(back?.011:y<-.001&&y> -depth+.001?.028:.008),hallZ+t*dir]
    }
    for(const back of [false,true]){
      const N=back?2:43,D=back?45:34
      for(let i=0;i<N;i++)for(let j=0;j<D;j++){
        const p=(a:number,b:number)=>vertex((i+a)/N,(j+b)/D,back)
        const a=p(0,0),b=p(0,1),c=p(1,1),d=p(1,0)
        const color=back?0x958e80:i<N*.76?(s>0?0x716d69:0x877663):0xb3a996
        const kind=back?STONE:i<N*.76?CARPET:TILE
        const uv:[number,number,number,number]=[a[0],a[2],c[0],c[2]]
        if(s*dir>0)m.quad(a,b,c,d,color,kind,uv)
        else m.quad(d,c,b,a,color,kind,uv)
      }
    }
    // The upper landing and the doorway remain flat across the jambs.
    m.horizontal(X(65.164),.008,hallZ+dir*.766,1.887,1.552,0x787575,CARPET)
    const leg=dir*landing,end=dir*foot
    for(const x of [64.296,65.805]){
      m.tube([X(x),.904,hallZ+leg],[X(x),.904-depth,hallZ+end],.036,.036,trim,8,PAINT)
      for(let i=0;i<=2;i++){
        const t=i/2
        m.post(X(x),-depth*t,hallZ+leg+(end-leg)*t,.902,.024,trim,7)
      }
    }
  }
}

// The double doors at grade are separated from the stage by a concrete
// wall, two stair flights and side doors. Keep the stage clear across all
// three boards, including the trims, chalk rails and lectern returns.
function stage(r:Room,s:number){
  const X=(x:number)=>hallX(x,s),m=r.m
  const wall=(a:number,b:number,base=-depth,solid=true,finish=0xddd8cb)=>{
    face(r,s,[frontAt(a),a],[frontAt(b),b],base,3.751,.172,finish,PLASTER,solid)
    if(solid)face(r,s,[frontAt(a),a],[frontAt(b),b],-depth,-depth+.121,.202,trim,PAINT,false)
  }
  wall(-1.995,1.995)
  for(const t of [-1,1]){
    wall(t*1.995,t*4.393);wall(t*4.393,t*5.538,2.176-depth,false);wall(t*5.538,t*8.987)
    const yaw=-s*half-t*.1754
    const frame=(z:number)=>m.frame(X(frontAt(z)),0,hallZ+z,yaw,()=>{
      for(const k of [-1,1])m.box(k*.584,1.069-depth,0,.078,2.138,.231,0x36373a,STEEL)
      m.box(0,2.154-depth,0,1.248,.094,.253,0x36373a,STEEL)
      m.box(0,2.418-depth,.117,.47,.173,.101,0x247349,PAINT)
      r.label('EXIT',0,2.418-depth,.174,.457,.174,0,0x247349,ivory)
    })
    frame(4.966*t)
    const z=6.673*t
    face(r,s,[frontAt(z),z],[65.995,z],-depth,3.741,.104,skin)
    m.box(X(64.759),1.053-depth,hallZ+z-t*.063,.959,2.106,.039,trim)
    m.box(X(64.759),1.028-depth,hallZ+z-t*.094,.843,2.055,.031,0x898774,PAINT)
    m.box(X(64.59),3.741,hallZ+t*4.217,2.73,.085,8.445,skin,PANEL)
    for(const h of [2.774,5.745]){
      m.box(X(65.014),3.659,hallZ+h*t,.341,.068,.782,ivory,LIGHT)
    }
    for(let i=0;i<3;i++){
      // Steel face guards and handrail brackets on exposed concrete.
      const v=t*(2.363+i*.813)
      m.box(X(frontAt(v)-.132),.292,hallZ+v,.118,.081,.08,trim,STEEL)
    }
  }
  const y=1.441-depth
  for(const k of [-1,0,1]){
    const z=k*3.157,w=k?2.251:3.78,a=-s*half-k*.1754
    m.frame(X(frontAt(z)),y,hallZ+z,a,()=>{
      m.box(0,0,.112,w+.081,1.354,.101,0xafafa9,STEEL)
      m.box(0,.013,.165,w,1.235,.021,0x2c3239,PAINT)
      m.box(0,-.671,.191,w+.104,.052,.17,0x878886,STEEL)
      for(let i=0;i<5;i++)m.box((i*.313-.417)*w*.45,-.627,.205,.132,.022,.011,i===1?0xedd095:ivory)
    })
  }
  m.box(X(front-.151),3.213,hallZ,.181,.176,4.389,0xccc9c0,STEEL)
  const base=-depth,z=hallZ+.597*s,x=X(61.61)
  // Project into the central teaching surface. When the projector is
  // off, the three adjacent blackboards are visible again.
  presentation(r,X(front-.204),hallZ,-s*half,3.84,y+1.411,2.052,[x,z],base)
  r.screens.at(-1)!.owner=s>0?'DC 1350':'DC 1351'
  r.barriers.box(x,z,.801,2.683,0,r.y+base,1.073,true,r.l)
  m.frame(x,base,z,-s*half,()=>{
    m.box(0,.483,0,2.684,.967,.816,0xc1ad96,WOOD)
    m.box(0,.971,0,2.802,.059,.875,0xc9c3b8,STONE)
    for(const q of [-1,1])m.box(q*1.357,.499,0,.028,.997,.84,0xada699,STEEL)
    m.box(-.646,1.113,-.102,.043,.23,.072,ink)
    m.box(-.646,1.287,-.102,.518,.309,.057,ink)
    m.box(-.646,1.291,-.138,.487,.273,.017,0x426d84,LIGHT)
    m.box(-.652,1.014,-.271,.429,.029,.111,gray)
    m.box(.594,1.027,0,.306,.064,.257,ink)
    for(let i=0;i<3;i++)m.box(.501+i*.093,1.067,-.011,.063,.016,.118,i===1?0x6bd5e8:ivory,LIGHT)
    m.tube([.989,1,0],[.989,1.298,-.151],.012,.012,ink)
    m.tube([.989,1.298,-.151],[.989,1.361,-.243],.021,.021,ink)
  })
}
function vestibules(r:Room,s:number,name:string){
  const m=r.m,X=(x:number)=>hallX(x,s),tint=s>0?0x66758c:0xd2d1cc
  const side=(a:number,b:number,x=rear,h=5.392,low=0,solid=true,color=tint)=>face(r,s,[x,a],[x,b],low,h,.146,color,PLASTER,solid)
  // Projection room and return walls. Booth glass looks into the hall.
  side(-2.911,2.911,rear,1.323)
  side(-2.911,2.911,rear,5.392,2.407,false)
  side(-4.246,4.246,42.726,3.645)
  m.box(X(44.241),2.362,hallZ,3.109,.042,5.971,0xc2beb0,PANEL)
  m.box(X(44.54),1.197,hallZ,1.201,.184,5.711,0x605e57,STEEL)
  r.glass.face(X(rear),1.866,hallZ,5.829,1.183,0x768496,0,half)
  for(let i=-2;i<=2;i++)m.box(X(rear),1.857,hallZ+i*1.428,.16,1.134,.073,trim,PAINT)
  for(const y of [1.325,2.428])m.box(X(rear),y,hallZ,.172,.067,5.858,trim,PAINT)
  for(const d of [-1,1]){
    const edge=(v:number,a:number,b:number)=>face(r,s,[a,v*d],[b,v*d],0,3.609,.149,tint,PLASTER)
    edge(4.246,42.726,43.774);edge(2.911,43.774,rear);side(d*2.911,d*6.541,43.774,3.625)
    side(d*2.911,d*4.523);side(d*6.545,d*12.384)
    side(d*4.523,d*6.545,rear,5.396,2.174,false)
    const z=hallZ+d*dais.entry
    // Two pairs of doors along the vestibule and a red frame into the hall.
    for(const dz of [4.512,6.55]){
      const v=hallZ+d*dz,u=X(44.776)
      m.box(u,2.945,v,2.094,1.461,.138,trim)
      for(const k of [-1,1])m.box(u+k*.923,1.093,v,.117,2.188,.187,trim,PAINT)
      vestibule(r,()=>{
        m.box(u,2.59,v+d*.11,1.332,.364,.099,trim)
        r.label(name,u,2.59,v+d*.172,1.223,.321,d>0?0:pi,trim,ivory)
      })
      m.box(u,2.187,v,.597,.187,.327,0x9c9998,STEEL)
    }
    const color=s<0?0x1c3556:red
    for(const sign of [-1,1]){
      m.box(X(rear),1.087,z+sign*.958,.25,2.174,.129,color,PAINT)
      m.box(X(rear+.127),1.087,z+sign*.968,.05,2.174,.038,0x977268,STEEL)
    }
    m.box(X(rear),2.241,z,.26,.183,2.144,color,PAINT)
    m.box(X(rear+.156),2.435,z,.124,.19,.442,trim)
    r.label('EXIT',X(rear+.231),2.435,z,.421,.188,s*half,0x236244,ivory)
    m.post(X(rear+.126),1.674,z-d*1.236,2.093,.036,trim,8)
    m.box(X(rear+.121),1.496,z-d*1.236,.146,.184,.142,red)
    m.box(X(44.842),3.578,hallZ+8.503*d,1.95,.079,4.022,skin,PANEL)
    m.box(X(44.855),3.565,hallZ+7.996*d,1.055,.116,.287,ivory,LIGHT)
    // Fixed demonstration tables on raised returns near the side walls.
    m.frame(X(46.509),0,hallZ+d*8.719,s*half,()=>{
      const length=3.096
      m.box(0,.1,0,length,.2,1.048,s===1?0x6b6364:0x998574,CARPET)
      m.box(0,.947,-.109,length,.054,.462,0xd1c8b5,WOOD)
      for(const j of [-1,0,1]){
        m.post(j*1.289,.21,-.115,.694,.046,gray,9)
        m.box(j*.959,.542,.216,.427,.064,.351,s===1?ink:blue,PAINT)
        m.box(j*.959,.395,.141,.048,.287,.066,gray,STEEL)
        m.box(j*.959,.719,.364,.396,.328,.062,s===1?ink:blue,PAINT)
      }
    })
    r.block(X(46.509),hallZ+d*8.719,1.072,3.119,0,.974)
    // Concrete upstands at the rear corners stop the arcade cladding.
    face(r,s,[rear,10.433*d],[43.024,d*10.433],0,3.571,.149,skin,PLASTER)
  }
  for(const t of [-1,1]){
    m.box(X(46.074),.507,hallZ+t*2.192,.411,1.014,.86,0x595b5e,STEEL)
    m.box(X(46.092),1.061,hallZ+t*2.192,.401,.089,.838,t>0?0x619caf:gray)
  }
}
function soffit(r:Room,s:number){
  const m=r.m,X=(x:number)=>hallX(x,s)
  const y=(x:number)=>5.397-.08121*(x-45.604)
  const point=(x:number,z:number,h:number):V=>[X(x),y(x)+h,hallZ+z]
  const side=(x:number,t:number,h:number):V=>point(x,t*(wing(x)-.079),h)
  for(const t of [-1,1]){
    const a=side(45.684,t,0),b=side(65.991,t,0),c=side(65.991,t,-5.622),d=side(45.684,t,-7.272)
    const pane=(a:V,b:V,c:V,d:V,col:number)=>{
      if(t*s===-1)m.quad(b,a,d,c,col,PLASTER)
      else m.quad(a,b,c,d,col,PLASTER)
    }
    // Render the light acoustic lining above a cast concrete plinth.
    const midA:V=[a[0],1.038,a[2]],midB:V=[b[0],-.502,b[2]]
    pane(a,b,midB,midA,s===1?0x647c97:skin)
    pane(midA,midB,c,d,0xbbae96)
    const rim=(x:number,height:number)=>point(x,t*(wing(x)-.136),height)
    m.tube(rim(45.831,-4.34),rim(65.861,-4.34),.036,.036,trim,7,STEEL)
    for(const x of [48.26,52.46,56.73,60.956]){
      const z=t*(wing(x)-.159)
      m.tube(point(x,z,-2.383),point(x+1.393,z-t*.273,-2.383),.029,.029,ivory,6,STEEL)
    }
  }
  const back=45.729,far=65.994
  const a=side(back,-1,0),b=side(far,-1,0),c=side(far,1,0),d=side(back,1,0)
  if(s===1)m.quad(a,b,c,d,0x417e75,PAINT)
  else m.quad(b,a,d,c,0x417e75,PAINT)
  for(let i=0;i<133;i++){
    const x=back+i*.152
    m.box(X(x),y(x)-.037,hallZ,.051,.072,wing(x)*2-.176,0x386b65,PAINT)
  }
  for(const x of [46.394,50.61,54.918,59.291,63.785]){
    const w=2*wing(x)-.239
    m.box(X(x),y(x)-.162,hallZ,.098,.322,w,red,PAINT)
    m.box(X(x),y(x)-.298,hallZ,.27,.064,w,0x9f1f2f,PAINT)
  }
  for(const j of [-3,-2,-1,0,1,2,3]){
    const pos=(x:number,h:number)=>point(x,j*.289*(wing(x)-.338),h)
    if(Math.abs(j)===2){
      const metal=0xb9b9b7
      m.tube(pos(45.978,-.73),pos(63.725,-.73),.346,.346,metal,16,STEEL)
      for(let i=0;i<24;i++){
        const x=46.208+i*.727
        m.tube(pos(x,-.73),pos(x+.036,-.73),.354,.354,0x838585,14,STEEL)
        if(i%5===3){
          const p=pos(x,-.73)
          m.box(p[0],p[1]-.311,p[2],.681,.121,.329,0xc0c1c1,STEEL)
          m.box(p[0],p[1]-.381,p[2],.537,.03,.28,0x464b4d,STEEL)
        }
      }
    }else{
      m.tube(pos(back,-.392),pos(63.8,-.392),.097,.097,0x912533,7,STEEL)
      for(let i=0;i<10;i++){
        const x=46.244+i*1.718
        m.tube(pos(x,-.493),pos(x+1.581,-.493),.057,.057,0xfff8e8,6,LIGHT)
      }
    }
  }
}
export function davisHalls(r:Room){
  for(const s of [-1,1]){
    const name=s<0?'DC 1351':'DC 1350'
    r.zone(name,hallX(55,s),hallZ,19,22)
    vestibules(r,s,name);banking(r,s,name);stage(r,s);soffit(r,s)
  }
}
