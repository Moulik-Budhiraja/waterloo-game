// North is to the left in the published CANCOM floor plans. The two buildings
// share a coordinate frame, level elevations, an atrium wall and real doorways.
import type {Room} from './room.ts'
import {edgeFrame,strips} from './layout.ts'
import {flight,guard,stopAtEnd} from './stairs.ts'
import {local,boxRing,random,type Pt,type Ring} from './geo.ts'
import {Batch,GLASS,LIGHT,TILE,PANEL,CARPET,PAINT,PLASTER,STONE,STEEL,SLATS,WOOD,UPHOLSTERY,TERMINAL,tint,type V} from './mesh.ts'
import {pi,half,ivory,ink,amber,silver,oak,red,book,cup} from './furniture.ts'
import {prototype} from './exhibits.ts'
import {lecture,board} from './classroom.ts'

const smoke=0x414549,iron=0x282d30,metal=0xb3b9ba,paper=0xe5e4e0,raw=0xb6b4b2,charcoal=0x35383e
const scarlet=0xcf2334,carmine=0xb91d2b,cream=0xeae8df,led=0xfff7dc
const liftHeight=(n:number)=>n===1?0:4.48+4.43*(n-2)
const floorY=(r:Room,n:number)=>liftHeight(n)-liftHeight(r.level)
const cut=(left:number,top:number,right:number,bottom:number)=>boxRing((left+right)/2,(top+bottom)/2,right-left,bottom-top,0)
function longLight(r:Room,x:number,z:number,l:number,y=r.h-.143,a=0){
  const b=r.m
  b.box(x,y,z,l,.094,.154,0x767978,STEEL,a)
  b.box(x,y-.054,z,l-.05,.03,.11,led,LIGHT,a)
}
function perimeter(r:Room,seven:boolean){
  const {m,l,outer,level,h}=r
  const atrium=seven?cut(-32.9,23.87,level>=3?24.91:-5.59,35.79):cut(-4.07,46.42,3.91,59.89)
  const bottom=seven?1:2,top=seven?7:6
  const floating=level>bottom,overhead=level>=bottom
  const voids:Ring[]=floating?[atrium]:[]
  const open:Ring[]=overhead?[atrium]:[]
  if(seven&&level===2)open[0]=cut(-32.9,23.87,24.91,35.79)
  if(seven&&level===1)open.push(cut(-16.97,12.63,-5.7,23.65))
  if(seven&&level===2)voids.push(cut(-16.97,12.63,-5.7,23.65))
  const overlook=cut(-2.8,3.14,1.12,10.75)
  if(seven&&level===2)voids.push(overlook)
  if(seven&&level===1)open.push(overlook)
  if(!seven&&level===2)voids.push(cut(-48.5,52.24,-5.86,65.51))
  if(!seven&&level===1)open.push(cut(-48.5,52.24,-5.86,65.51))
  m.slab(outer,0,level===1?0xa3a09b:0xbebcb8,TILE,voids)
  m.slab(outer,h,0xd5d5d1,PANEL,open,true)
  for(const [i,e] of edgeFrame(outer).entries()){
    const out=l.edges[i],w=e.length
    const port=out.link?.level===level?out.link:undefined
    const door=r.ground?out.door:port
    if(out.common){
      if(!seven){
        for(const [a,b] of strips(out)){
          const s=local(...e.a,e.yaw,a,0),t=local(...e.a,e.yaw,Math.min(b,w),0)
          m.box((s[0]+t[0])/2,h/2,(s[1]+t[1])/2,b-a,h,.164,smoke,PLASTER,e.yaw)
          r.wall(s,t,.094)
        }
      }
      continue
    }
    m.frame(e.x,0,e.z,e.yaw,()=>{
      for(const [a,b] of strips(door?{...out,door}:e)){
        const d=b-a,x=(a+b-w)/2
        if(d<=.001)continue
        const solid=d<1.142||(!seven&&level===1&&i===6)||(!seven&&i===3&&level>3)
        const lower=r.ground?.104:.68
        if(solid)m.box(x,h/2,-.062,d,h,.115,0xdcd9d3,PLASTER)
        else{
          m.box(x,lower/2,-.059,d,lower,.133,raw,STONE)
          m.box(x,h-.226,-.108,d,.456,.218,0x888b8e,STEEL)
          m.box(x,lower+.029,-.117,d,.09,.28,metal,STEEL)
          const paneH=h-.43-lower,paneY=lower+paneH/2
          const count=Math.max(1,Math.round(d/1.563))
          for(let j=0;j<=count;j++){
            const u=x+d*(j/count-.5)
            m.box(u,paneY,-.062,.051,paneH,.14,0x676e72,STEEL)
          }
          m.box(x,2.763,-.058,d,.052,.128,0x676e72,STEEL)
          if(r.ground)r.glass.face(...m.world(x,paneY,-.046),d,paneH,0xbcd4de,0,e.yaw)
          else m.face(x,paneY,-.011,d,paneH,0xb0c9d5,GLASS,pi)
        }
        if(!r.ground)r.wall(local(...e.a,e.yaw,a,0),local(...e.a,e.yaw,b,0),.141)
      }
      if(door){
        const x=door.t-w/2
        m.box(x,(h+2.83)*.5,-.079,door.w,h-2.83,.113,0x60696c,STEEL)
        m.box(x,3.057,-.24,1.013,.292,.243,0x285e4e)
        r.label(port?.label||'EXIT',x,3.057,-.365,.896,.259,pi,0x216247,ivory)
        m.horizontal(x,.015,-1.07,door.w+.73,2.162,0x393b3b,CARPET)
      }
    })
  }
  const [x0,z0,x1,z1]=r.bounds
  for(let x=x0+3;x<x1;x+=5.32)for(let z=z0+2;z<z1;z+=3.876){
    if(!r.inside(x,z,1.71))continue
    if(seven&&z>=22&&x>-34&&x<-4||seven&&z<12&&x>-4.15&&x<2.4&&level===1)continue
    if(!seven&&level>1&&Math.abs(x)<4.9&&z>45&&z<61)continue
    if(!seven&&level===1&&x<-4.3&&z>51)continue
    longLight(r,x,z,3.25)
  }
}
// A full-height glazed partition with dry joints and a strip of manifestation.
function screen(r:Room,x:number,z:number,w:number,a=0,h=r.h,y=0,slab=.062){
  const m=r.m,panels=Math.max(1,Math.round(w/1.548))
  const pw=w/panels
  m.frame(x,y,z,a,()=>{
    for(const height of [slab*.5,h-.071])m.box(0,height,0,w,height<.4?slab:.142,.12,smoke,STEEL)
    for(let i=0;i<=panels;i++)m.box(i*pw-w*.5,h*.5,0,.031,h,.069,0x778287,STEEL)
    m.box(0,1.247,0,w,.038,.037,0xdfe5e4)
    for(let i=0;i<panels;i++)m.box((i+.5)*pw-w*.5,1.309,0,pw*.91,.014,.027,0xe4ebe9)
  })
  r.glass.face(x,y+h*.5,z,w,h,0xc2dce2,0,a)
  if(Math.abs(y)<.08)r.wall(local(x,z,a,-w*.5,0),local(x,z,a,w*.5,0),.053,h)
}
function cross(r:Room,seven:boolean) {
  // E7 controls this wall. Both sides use matching hit boxes at the join.
  const {h,m,level}=r
  const z=37.699
  const holes=level===1?[[-5.34,-1.03],[24.81,27.18]]:level<7?[[-5.57,4.13]]:[]
  const bars=[-38.69,...holes.flat(),27.517]
  for(let i=0;i<bars.length;i+=2){
    const x=(bars[i]+bars[i+1])/2,w=bars[i+1]-bars[i]
    r.wall([bars[i],z],[bars[i+1],z],.084,h)
    if(seven) {
      m.box(x,h/2,z,w,h+.006,.169,level===1?0xd0cdc7:0x959390,PLASTER)
      m.box(x,.077,z,w,.154,.215,iron)
    }
  }
  if(!seven){
    for(const [a,b] of holes)if(b-a>6.4){
      r.wall([a,z],[a+2.145,z],.067,2.88)
      r.wall([b-2.145,z],[b,z],.067,2.88)
    }
    return
  }
  for(const [a,b] of holes){
    const x=(a+b)/2,w=b-a
    m.box(x,(h+2.99)*.5,z,w,h-2.99,.28,raw,STONE)
    for(const side of [-1,1]){
      m.box(x+side*w/2,1.54,z,.095,3.08,.28,smoke,STEEL)
      m.box(x,3.011,z+side*.167,Math.min(w-.108,3.613),.413,.145,iron)
      r.label(side<0?'ENGINEERING 5':'PEARL SULLIVAN ENGINEERING',x,3.011,z+side*.249,Math.min(w-.22,3.29),.342,side<0?pi:0,iron,ivory,'uw')
    }
    m.box(x,-.047,z,w,.111,.446,metal,STEEL)
    if(w>6.4)for(const sign of [-1,1]){
      m.box(x+sign*(w/2-1.102),1.439,z,2.175,2.82,.048,0x98a6a5,GLASS)
      for(const d of [-1,1])m.box(x+sign*(w/2-1.102)+d*1.062,1.449,z,.073,2.91,.13,smoke)
      r.wall([x+sign*(w/2-2.145),z],[x+sign*(w/2),z],.067,2.88)
    }
  }
}
// The red stair first runs straight through the north atrium. The return
// flights then alternate sides of the cross bridges on levels 3 through 6.
const bridgeL=-1.38,bridgeR=4.06
type Turn={floor:number,at:number,sign:number,z0:number,z1:number}
const turns:Turn[]=[
  {floor:2,at:-5.59,sign:-1,z0:31.714,z1:34.091},
  {floor:3,at:bridgeR,sign:1,z0:34.091,z1:31.714},
  {floor:4,at:bridgeL,sign:-1,z0:34.091,z1:31.714},
  {floor:5,at:bridgeR,sign:1,z0:34.091,z1:31.714},
  {floor:6,at:bridgeR,sign:1,z0:27.642,z1:25.265}
]
function turningStair(r:Room,turn:Turn){
  const {m}=r,{floor,at,sign,z0,z1}=turn
  const y=floorY(r,floor),w=2.066,h=2.215,run=4.042,depth=2.214
  const X=at+run*sign,M=X+sign*depth*.5,Z=(z0+z1)/2
  const d=Math.abs(z0-z1)+w,far=X+sign*depth,side=Math.sign(z1-z0)
  flight(r,{from:[at,z0],to:[X,z0],width:w,lower:floor,y,rise:h,landing:0,steps:7,level:floor})
  flight(r,{from:[X,z1],to:[at,z1],width:w,lower:floor,y:y+h,rise:h,landing:0,steps:7,level:floor+1})
  m.box(M,y+h-.178,Z,depth,.358,d,scarlet,PAINT)
  m.box(M,y+h-.02,Z,depth-.068,.047,d-.134,0xa09e9d,TILE)
  m.box(M,y+h-.366,Z,depth-.285,.023,d-.41,led,LIGHT)
  m.box(far,y+h+.441,Z,.146,1.379,d+.239,scarlet,PAINT)
  m.box(far-sign*.156,y+h+.942,Z,.034,.037,d-.14,silver,STEEL)
  for(const j of [-1,1]){
    m.box(M,y+h+.444,Z+j*d/2,depth+.046,1.384,.155,scarlet,PAINT)
    m.box(M-sign*.029,y+h+.933,Z+j*(d/2-.153),depth-.112,.045,.049,silver,STEEL)
    m.box(M,y+h+.476,Z+j*(d/2+.074),.017,1.316,.021,0xa81822)
  }
  if(r.level!==floor&&r.level!==floor+1)return
  const abs=r.y+y+h
  const wall=(a:Pt,b:Pt,high=1.24)=>{
    r.barriers.line(r.world(...a),r.world(...b),.086,abs-.28,abs+high,true,r.l)
    r.marks.push([...r.world(...a),...r.world(...b),high])
  }
  wall([far,Z-d/2],[far,Z+d/2])
  for(const j of [-1,1])wall([far,Z+j*d/2],[X,Z+j*d/2])
  // The landing switches the detailed floor behind the player as they turn.
  // Keep the whole platform level, including each end beyond the handrail.
  r.stairs.push({bottom:r.world(M,Z-side*d/2),top:r.world(M,Z+side*d/2),width:depth+.003,lower:floor,y:abs,rise:0,landing:0})
  // Approaching the wrong flight at the switchback is prevented by the centre divider.
  const gap=Z+(r.level===floor?1:-1)*side
  wall([X,gap-.988],[X,gap+.988],1.19)
}
function e7Void(r:Room){
  const {m,level}=r,base=floorY(r,1)
  const north=-32.9,south=24.91,east=23.87,west=35.79,cx=(north+south)/2,cz=(east+west)/2
  const l=south-north,d=west-east,edge=0x303135
  const roof=base+31.06
  // Angled, north-facing roof lights from the longitudinal section.
  for(let i=0;i<8;i++){
    const x=north+i*l/8,dx=l/8,h=2.11
    m.quad([x,roof,east],[x+dx,roof+h,east],[x+dx,roof+h,west],[x,roof,west],0xf5f3eb,PANEL)
    m.quad([x,roof,east],[x,roof,west],[x,roof+h,west],[x,roof+h,east],0xc8deec,LIGHT)
    m.box(x,roof-.151,cz,.211,.423,d+.11,cream,STEEL)
    for(let j=0;j<4;j++)m.box(x,roof+h*.5,east+.059+j*d/3,.051,h,.086,smoke)
    for(const z of [east,west])m.box(x+dx/2,roof+.645,z,dx,3.341,.21,0xcfd7d9,STEEL)
  }
  // Room walls at upper storeys are seen from across the void.
  for(let f=1;f<=7;f++){
    const y=floorY(r,f),rise=f===7?4.661:f===1?4.48:4.43
    const left=north,right=f===2?-5.59:south
    const span=right-left,mid=(left+right)/2
    if(f===1){
      if(level>1){
        floorPattern(r,y)
        m.box(cx,y+1.943,east-.077,l,3.938,.122,0x6b757d,GLASS)
        m.box(cx,y+2.182,west+.15,l,4.436,.087,0xd9d7cf,PLASTER)
        m.box(north-.058,y+2.187,cz,.128,4.465,d,0x647581,GLASS)
        m.box(south+.073,y+2.187,cz,.128,4.465,d,0x737978,GLASS)
        m.box((south-5.59)*.5,y+4.368,cz,south+5.59,.233,d,0xd4d2cf,STEEL)
      }
      continue
    }
    for(const side of [-1,1]){
      const x=side===1?right:left
      m.box(x+side*.054,y-.253,cz,.246,.526,d+.19,0x6f7779,STEEL)
      if(side<0||f!==2)guard(r,x,y,cz,d,half)
      else {
        guard(r,x,y,27.22,6.704,half)
        guard(r,x,y,35.515,.55,half)
      }
      if(f!==level){
        m.box(x+side*1.89,y-.116,cz,3.78,.212,d,0xa6a9a7,TILE)
        m.box(x+side*3.72,y+rise*.5,cz,.13,rise,d,0x5d6569,GLASS)
        longLight(r,x+side*1.76,cz,7.53,y+rise-.621,half)
      }
    }
    if(f===2&&level!==2){
      m.box((south-5.59)*.5,y-.131,cz,south+5.59,.266,d,0xb2b5b3,TILE)
      for(const z of [east,west])m.box((south-5.59)*.5,y+2.222,z,south+5.59,4.521,.168,0x747e83,GLASS)
      m.box(south,y+2.222,cz,.134,4.49,d,0x8b98a0,GLASS)
    }
    // Wrap each end of the bridge with dark spandrels and luminous project rooms.
    for(const [z,side] of [[east,-1],[west,1]]){
      m.box(mid,y-.282,z,span,.565,.268,f===2&&side<0?raw:edge,f===2?STONE:PAINT)
      const parts=f===2?[[left,right]]:f===7&&side===1?[[left,right]]:[[left,bridgeL],[bridgeR,right]]
      for(const [lo,hi] of parts) {
        const size=hi-lo,X=(hi+lo)*.5
        const count=Math.round(size/1.59)
        if(f===level)screen(r,X,z+side*.103,size,0,Math.min(rise,r.h))
        else{
          m.box(X,y+.242,z+side*2.39,size,.493,4.676,0x9da09a,TILE)
          m.box(X,y+rise*.524,z+side*4.675,size,rise,.149,0x8c8680,PLASTER)
          for(let j=0;j<count;j++){
            const a=lo+(j+.5)*size/count
            if(j%4===1)longLight(r,a,z+side*2.143,3.13,y+rise-.691)
            if(j%3===1){
              m.box(a,y+.88,z+side*1.08,1.638,.721,.789,0xa19480,WOOD)
              m.box(a,y+1.431,z+side*1.053,.63,.39,.14,ink)
              m.box(a,y+1.437,z+side*.984,.576,.353,.051,0xc7b4a0,LIGHT)
              if(j%2===0)m.box(a+.72,y+1.45,z+side*2.11,.829,1.923,.228,smoke)
            }
          }
          r.glass.face(X,y+rise*.5,z+side*.343,size,rise,0xaabbc8,0,0)
        }
        if(f===2&&side===-1){
          for(let j=0;j<5;j++)m.box(lo+j*size/4,y+1.824,z,.426,4.813,.476,raw,STONE)
        }else{
          m.box(X,y+.59,z,size,1.201,.327,edge,PAINT)
          m.box(X,y+rise-.651,z,size,1.32,.322,edge,PAINT)
          for(let j=0;j<=count;j++) {
            const a=lo+j*size/count
            m.box(a,y+.637,z-side*.171,.019,1.289,.018,0x18191a)
            m.box(a,y+rise-.633,z-side*.171,.019,1.265,.018,0x18191a)
            if(j%4===0||j===count)m.box(a,y+rise*.51,z,.294,rise,.37,edge,PAINT)
          }
          if((f+side)%3===0)m.box(lo+size*.417,y+rise*.514,z,size*.165,rise*.562,.336,edge,PAINT)
        }
      }
      if(f!==level&&f>2&&!(f===7&&side>0))m.box((bridgeL+bridgeR)/2,y+rise*.5,z+side*1.22,bridgeR-bridgeL,rise,.138,0x606b71,GLASS)
    }
    if(f<3)continue
    const end=f===7?28.982:west
    const center=(end+east)/2,spanZ=end-east
    m.box((bridgeL+bridgeR)*.5,y-.322,center,bridgeR-bridgeL,.657,spanZ+.094,0xb0b7b7,STEEL)
    m.box((bridgeL+bridgeR)*.5,y-.669,center,bridgeR-bridgeL-.338,.04,spanZ-.283,0xe7ebf1,LIGHT)
    m.horizontal((bridgeL+bridgeR)*.5,y+.012,center,bridgeR-bridgeL,spanZ+.12,0xafaead,TILE)
    if(f===7)guard(r,(bridgeL+bridgeR)*.5,y,end,bridgeR-bridgeL)
    for(const [x,side] of [[bridgeL,-1],[bridgeR,1]]){
      const list:number[]=[]
      for(const tr of turns){
        if(tr.sign!==side)continue
        const z=tr.floor===f?tr.z0:tr.floor+1===f?tr.z1:0
        if(z)list.push(z)
      }
      let prev=east
      for(const z of list.sort((a,b)=>a-b)){
        if(z-1.033-prev>.03)guard(r,x,y,(z-1.033+prev)/2,z-1.033-prev,half)
        prev=z+1.033
      }
      if(end-prev>.036)guard(r,x,y,(end+prev)/2,end-prev,half)
    }
    if(f===3){
      const a=-5.59,b=bridgeL
      m.box((a+b)/2,y-.162,34.091,b-a,.339,2.141,scarlet,PAINT)
      for(const sign of [-1,1])guard(r,(a+b)/2,y,34.091+sign*1.034,b-a,0,scarlet,.144)
    }
  }
  flight(r,{from:[-16.725,34.091],to:[-5.59,34.091],width:2.212,lower:1,y:base,rise:4.48,edge:scarlet,steps:14,landing:1.853})
  for(const t of turns)turningStair(r,t)
  if(level===1){
    stopAtEnd(r,[-5.59,34.091],2.226,half)
    for(const x of [-32.64,-23.84,-14.81,-5.84]){
      m.box(x,2.222,23.696,.53,4.574,.51,raw,STONE)
      r.block(x,23.696,.564,.55,0,4.54)
    }
  }
}
function floorPattern(r:Room,y:number){
  const m=r.m
  // The entry floor has large inlaid letters, a rectilinear grey pattern and
  // small, contrasting inset tiles. Preserve the grid right across the hall.
  m.horizontal(-4.056,y+.005,29.79,61.868,12.881,0xb0adab,41)
  const letters:number[][][]=[
    [[0,0,.257,1],[.257,1,.5,.381],[.5,.381,.73,1],[.73,1,1,0]],
    [[0,1,.494,0],[.494,0,1,1],[.2,.617,.8,.617]],
    [[0,0,1,0],[.5,0,.5,1]],
    [[0,1,0,0],[0,0,1,0],[0,.492,.74,.492],[0,1,1,1]],
    [[0,1,0,0],[0,0,.776,0],[.776,0,1,.14],[1,.14,1,.421],[1,.421,.792,.547],[.792,.547,0,.547],[.498,.547,1,1]],
    [[0,0,0,1],[0,1,1,1]],
    [[0,.114,0,.884],[0,.884,.181,1],[.181,1,.819,1],[.819,1,1,.884],[1,.884,1,.114],[1,.114,.819,0],[.819,0,.181,0],[.181,0,0,.114]]
  ]
  letters.push(letters[6])
  let x=-30.121
  for(const [i,form] of letters.entries()){
    const w=i===0?3.121:2.153
    for(const [x0,z0,x1,z1] of form){
      const a=(x1-x0)*w,b=(z1-z0)*2.683,d=Math.hypot(a,b)
      m.horizontal(x+(x0+x1)*w*.5,y+.0093,28.172+(z0+z1)*1.342,d+.261,.37,0xbcb9b4,TILE,Math.atan2(-b,a))
    }
    x+=w+.571
  }
}
function robotArm(m:Batch,x:number,y:number,z:number,a:number,s=1){
  const orange=0xde5223
  m.frame(x,y,z,a,()=>{
    m.post(0,0,0,.176*s,.187*s,iron,12,.156*s,STEEL)
    m.post(0,.164*s,0,.248*s,.154*s,orange,12,.123*s,PAINT)
    const points:V[]=[[0,.37,0],[-.221,.882,0],[.357,1.086,0],[.551,.89,0],[.56,.73,0]]
    const p=points.map(q=>q.map(v=>v*s) as V)
    for(let i=0;i<p.length-1;i++){
      const [u,t,v]=p[i],rad=s*(.112-.017*i)
      m.tube(p[i],p[i+1],rad,rad*.736,i===3?iron:orange,9,PAINT)
      m.tube([u,t,v-.124*s],[u,t,v+.131*s],rad*1.2,rad*1.2,smoke,10,STEEL)
      m.tube([u,t,v+.132*s],[u,t,v+.151*s],rad*.75,rad*.75,orange,10,PAINT)
      const dest=p[i+1]
      m.tube([u,t+.118*s,v-.131*s],[dest[0],dest[1]+.118*s,dest[2]-.131*s],.019*s,.019*s,ink,6)
    }
    for(const j of [-1,1])m.box(s*(.56+j*.048),.684*s,0,.012*s,.154*s,.051*s,metal,STEEL)
  })
}
function rover(m:Batch,x:number,y:number,z:number,a:number,high=false){
  m.frame(x,y,z,a,()=>{
    if(high){
      m.box(0,.187,0,.614,.249,.754,0xe1aa1d,PAINT)
      m.box(0,.296,0,.596,.162,.814,iron)
      for(const s of [-1,1]){
        for(const i of [-1,1])m.tube([s*.251,.127,i*.269],[s*.371,.127,i*.269],.137,.137,ink,10)
        m.tube([s*.253,.32,.179],[s*.25,.809,-.035],.026,.026,iron,7)
      }
      m.box(0,.832,-.054,.565,.048,.446,smoke,STEEL)
      m.post(0,.868,-.059,.157,.126,ink,12)
      m.post(0,.973,-.059,.058,.119,0x283e4a,12,.119,GLASS)
    }else{
      m.post(0,.028,0,.119,.244,0x262625,14)
      m.post(0,.155,0,.045,.229,0x6e7676,14)
      m.post(.092,.183,.03,.129,.102,0x252627,12)
      for(const s of [-1,1]){
        m.post(-.126,.165,s*.139,.178,.02,ink,6)
        m.post(-.126,.336,s*.139,.027,.039,0xdaddd9,6)
      }
    }
  })
}
function roboHub(r:Room){
  const {m}=r
  const y=floorY(r,1),cx=-11.335,cz=18.14,w=11.27,d=11.02
  r.zone('Waterloo RoboHub',cx,22.86,w+2.617,7.11)
  if(r.level===2)m.horizontal(cx,y+.003,cz,w,d,0xd6d4cd,35)
  for(const i of [-1,1]){
    const x=cx+i*w*.5
    screen(r,x,cz,d,half,r.h)
    if(r.level===1)screen(r,x,cz,d,half,4.154,4.48)
    else screen(r,x,cz,d,half,4.351,y)
    for(let j=0;j<4;j++){
      const z=cz+(j-1.5)*d/4
      m.box(x-i*.17,y+7.41,z,.224,.122,.146,iron)
      m.box(x-i*.288,y+7.41,z,.043,.084,.077,0x8c927e,GLASS)
    }
  }
  screen(r,cx,cz+d*.5,w,0,r.h)
  if(r.level===1)screen(r,cx,cz+d*.5,w,0,4.328,4.323)
  else screen(r,cx,cz+d*.5,w,0,4.372,y)
  r.wall([-16.972,12.63],[-5.7,12.63],.062)
  m.box(cx,y+4.24,12.63,w,8.48,.192,0xd3d2ca,PLASTER)
  m.box(cx,y+8.547,cz,w,.098,d,0x353e47)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++){
    const x=cx+(i-2.5)*w/6,z=cz+(j-2.5)*d/6
    m.box(x,y+8.48,z,w/6-.071,.031,d/6-.08,0xe9ebef,LIGHT)
    if(i%2&&j%2)m.post(x,y+8.295,z,.203,.106,smoke,8)
  }
  for(const z of [12.928,23.363])m.box(cx,y+7.026,z,w-.132,.149,.294,0x879597,STEEL)
  m.box(-13.782,y+6.792,cz,.468,.252,d-.29,0x707273,STEEL)
  for(const s of [-1,1]){
    const x=cx+s*2.948
    m.box(x,y+.798,14.083,3.682,.078,1.127,oak,WOOD)
    for(const u of [-1,1])for(const v of [-1,1])m.box(x+u*1.657,y+.384,14.083+v*.43,.066,.773,.064,ink)
    m.box(x,y+2.56,12.821,2.741,1.609,.139,ink)
    m.face(x,y+2.54,12.902,2.632,1.475,0x2f6e9f,TERMINAL,0,[0,0,1,1])
    robotArm(m,x+s*.6,y+.851,14.122,s*.86)
  }
  m.box(cx,y+.015,19.144,2,.013,3,0x939696,STEEL)
  for(let j=0;j<5;j++)m.box(cx+(j-2)*.466,y+.027,19.144,.011,.004,3.011,iron)
  rover(m,cx-3.091,y,20.366,-.886,true)
  rover(m,cx+2.409,y,18.881,.313,true)
  rover(m,cx+.36,y+.024,19.922,.512)
  rover(m,cx-1.737,y,16.872,-1.093)
  rover(m,cx+3.161,y,21.915,.489)
  robotArm(m,cx-3.292,y,17.185,.3,2.03)
  // Humanoid research platform with a violet torso and white arm covers.
  m.frame(cx+.721,y,16.95,-.406,()=>{
    m.box(0,.966,0,.421,.434,.278,0x523264,PAINT)
    m.box(0,1.253,0,.132,.136,.138,ink)
    m.post(0,1.31,0,.185,.125,0xe8e6e0,12,.096,PAINT)
    m.box(0,1.405,.084,.177,.077,.122,0x242731)
    for(const j of [-1,1]){
      const s=j*.118
      m.box(s,.067,.055,.158,.117,.351,iron)
      m.tube([s,.096,0],[s,.753,0],.066,.082,ivory,8)
      m.box(s,.412,.056,.152,.133,.153,ink)
      m.tube([j*.236,1.072,0],[j*.32,.872,.051],.081,.058,ivory,9)
      m.tube([j*.32,.872,.051],[j*.285,.762,.275],.077,.044,ivory,9)
      m.box(j*.291,.746,.277,.091,.09,.127,ink)
    }
  })
  r.label('ROBOHUB',cx,y+2.514,23.76,2.404,.395,0,0x3c4043,ivory)
}
function roundSeats(r:Room,x:number,z:number,n=3,withTable=true){
  const b=r.m,a=r.rnd()*pi
  if(withTable){
    b.post(x,.011,z,.04,.29,smoke,13)
    b.post(x,.033,z,.731,.045,silver,8,.045,STEEL)
    b.post(x,.713,z,.055,.589,0xa5a5a5,17,.592,35)
    b.post(x,.754,z,.014,.572,0xc7c4bf,17,.572,35)
    if(r.rnd()<.54)cup(b,x+.261,.773,z-.184)
    if(r.rnd()<.17)r.prop('laptop',x,z,a,.774)
  }
  for(let j=0;j<n;j++){
    const ang=a+j*2*pi/n
    const [u,v]=local(x,z,ang,0,-.763)
    r.prop('chair-red',u,v,ang)
    if(j===0&&r.rnd()<.533)r.patron('study',u,v,ang)
  }
  r.barriers.circle(...r.world(x,z),.885,r.y-.13,r.y+.91,false)
}
function coffee(r:Room){
  const {m,h}=r
  r.zone('Engineering C&D',11.364,31.54,20.434,12.046)
  // Main service side faces the atrium. The store opens into the corridor
  // on the other side, with self-service urns along the glazed counter.
  const front=8.159,z=31.732
  m.box(15.851,h-.301,z,15.41,.582,11.47,0xf1f0eb,PLASTER)
  for(let i=0;i<5;i++)longLight(r,9.37+i*2.842,z,8.931,h-.687,half)
  m.box(3.29,h-.115,31.383,9.67,.204,11.642,iron)
  for(let j=0;j<6;j++){
    m.box(-1.042+j*1.632,h-.214,31.42,.118,.193,11.521,0x17191a)
    for(const k of [-1,1])longLight(r,-1.042+j*1.632,31.396+k*2.49,3.831,h-.337,half)
  }
  r.divider(15.493,36.882,14.636,0,0xeeeae2,NaN,false)
  r.divider(22.741,34.244,5.318,half,0xe8e6dd,-.22,true,h,'1416')
  screen(r,22.741,28.792,5.65,half)
  r.divider(17.896,26.003,9.684,pi,0xdfdcd6,-3.233,true,h,'Engineering C&D')
  screen(r,10.625,26.01,5.05,0)
  screen(r,front,31.483,10.925,half)
  m.frame(front+.492,0,z,-half,()=>{
    m.box(0,.539,0,10.322,1.078,.971,0x262426,PAINT)
    m.box(0,1.079,0,10.401,.081,1.017,0xece9df,35)
    m.box(0,.084,.496,10.322,.153,.052,silver,STEEL)
    m.box(0,3.147,.05,10.56,.971,.977,0xf6f2ea,PLASTER)
    m.box(0,2.634,.293,10.44,.036,.236,0xece8d5,LIGHT)
    for(let j=0;j<9;j++){
      const u=-4.551+j*.481
      m.post(u,1.11,.137,.46,.158,0x282729,10,.149,STEEL)
      m.post(u,1.207,.137,.246,.161,j%3===0?0x7b4b32:0x383030,10,.168)
      m.post(u,1.568,.137,.028,.169,silver,10,.157,STEEL)
      m.box(u,1.128,.371,.214,.061,.203,smoke)
      m.box(u,1.38,.307,.052,.141,.091,silver,STEEL)
      m.box(u,1.458,.303,.056,.069,.117,j===3?scarlet:iron)
    }
  })
  r.block(front+.49,z,.989,10.492,0,1.68)
  for(let j=0;j<4;j++){
    const x=10.61+j*1.188
    r.bench(j%2?'drinks':'vend',x,36.307,pi)
  }
  m.box(20.47,.516,32.26,1.01,1.031,5.421,0x30333a,PAINT)
  m.box(20.47,1.038,32.26,1.093,.082,5.492,paper,35)
  r.block(20.47,32.26,1.05,5.422,0,1.327)
  r.prop('register',20.622,32.204,half,1.075)
  r.counter('Order an Engineering C&D coffee',21.039,32.204,'coffee')
  r.patron('talk',19.684,32.212,half)
  r.label('Engineering C&D',20.309,2.423,30.514,3.47,.435,half,iron,paper)
  for(let i=0;i<2;i++){
    r.shelf(13.441+i*3.04,31.47,3,half,'market')
    r.prop('bin',13.52+i*2.93,29.451)
  }
  for(let i=0;i<2;i++)for(let j=0;j<3;j++)roundSeats(r,1.365+i*3.711,28.64+j*3.118,i===1?4:3)
  for(let j=0;j<2;j++)roundSeats(r,-2.136,27.45+j*3.421)
  for(const x of [11.256,16.122,20.813])r.bench('sofa-grey',x,24.417,0)
}
function cabinet(r:Room,x:number,z:number,w:number,a=0,front=0x3d4041){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    m.box(0,.421,0,w-.084,.851,.738,front,PAINT)
    m.box(0,.873,0,w,.083,.816,0xbab9ad,35)
    const n=Math.ceil(w/.82)
    for(let j=0;j<n;j++){
      const u=w*((j+.5)/n-.5)
      m.box(u,.447,.387,w/n-.051,.708,.037,tint(front,.815+.3*r.rnd()))
      m.box(u,.704,.426,.208,.034,.036,silver,STEEL)
    }
  })
  r.block(x,z,w,.76,a,.99)
}
function toolTable(r:Room,x:number,z:number,a=0,robot=false){
  const {m}=r
  m.frame(x,0,z,a,()=>{
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        m.box(1.43*s,.446,k*.561,.096,.845,.097,0x797d82,STEEL)
        m.post(1.43*s,.006,k*.561,.081,.079,ink)
      }
      m.box(0,.165,s*.565,2.93,.066,.097,metal,STEEL)
    }
    m.box(0,.861,0,3.116,.096,1.327,0xcdac7d,WOOD)
    m.box(-1.062,1.068,-.244,.526,.323,.361,0x373934)
    m.box(-1.062,1.119,-.056,.456,.15,.015,silver,STEEL)
    if(robot)robotArm(m,.497,.916,.01,-.21)
    else{
      m.box(.561,.931,-.068,.351,.049,.336,0x4f7352)
      for(let j=0;j<6;j++)m.box(.431+j*.045,.985,-.115,.024,.092,.059,0x333638)
      m.post(1.192,.921,-.373,.317,.108,0x5b93ad,9)
    }
    m.box(-.349,.967,.137,.427,.109,.32,0xffb426)
    for(let i=0;i<6;i++)m.box(-.531+i*.07,1.036,.103,.017,.035,.229,smoke)
  })
  for(const s of [-1,1])r.prop('stool',...local(x,z,a,s*.929,1.034),a)
  r.block(...local(x,z,a,0,.249),3.098,1.831,a,1.105)
}
function ideas(r:Room){
  const {m,h}=r
  const upper=r.level===2
  const dest=upper?'2409':'1427',left=14.41,right=upper?27.224:36.51
  const x=(left+right)*.5,w=right-left
  const front=upper?16.95:23.653
  r.zone('IDEAs Clinic',x,(front+.78)*.5,w+1.16,front+2.168)
  r.divider(x,.799,w,pi,0xf0eee7,2.434,true,h,dest)
  screen(r,left,(front+.8)*.5,front-.8,half)
  screen(r,right,(front+.8)*.5,front-.8,half)
  r.divider(x,front,w,0,paper,-w/2+3.961,true,h,dest+'   IDEAs Clinic')
  for(let j=0;j<(upper?2:4);j++)for(let i=0;i<(upper?2:4);i++)toolTable(r,left+3.246+i*(upper?5.036:4.942),4.621+4.416*j,0,(i+j)%3===0)
  for(let i=0;i<2;i++)cabinet(r,x+(i-.5)*w*.468,1.368,w*.386)
  for(let i=0;i<3;i++){
    const u=x+(i-1)*w*.315
    m.box(u,h-.307,(front+.8)*.5,.409,.619,front-.759,0xbbc2c3,STEEL)
    for(let j=0;j<4;j++)m.box(u,h-.652,2.406+j*(front-4.275)*.25,.356,.074,.577,smoke,SLATS)
    m.tube([u+.438,h-.639,.913],[u+.438,h-.639,front-.047],.053,.053,carmine,8)
    m.post(u,h-1.616,6.107,1.304,.016,ink)
    m.box(u,h-1.628,6.107,.432,.303,.183,amber)
    m.box(u,h-1.639,6.204,.301,.117,.036,smoke)
  }
  board(r,right-.194,(front+.8)*.5,-half,5.89)
  if(!upper){
    r.divider(40.911,.785,9.269,pi,paper,1.035,true,h,'1457')
    for(let i=0;i<4;i++)toolTable(r,41,4.263+i*4.523,0,i===1)
    cabinet(r,44.86,12.238,12.045,-half,0x854838)
    r.label('IDEAs Clinic',26.409,2.703,23.775,3.916,.399,0,0x354249,paper)
  }
}
// Seating bays and upper seminar rooms use the actual room rows visible on
// the faculty drawings. Office furniture away from them is representative.
function seminar(r:Room,left:number,top:number,w:number,d:number,name:string,front=0,n=2){
  const a=front,center:Pt=[left+w/2,top+d/2]
  const p=(x:number,z:number)=>local(...center,a,x,z)
  const c=0xd9d9d4
  r.divider(...p(0,d/2),w,a,c,-w/2+1.125,true,r.h,name)
  r.divider(...p(-w/2,0),d,half+a,c)
  r.divider(...p(w/2,0),d-.024,half+a,c)
  r.divider(...p(0,-d/2),w,a,c)
  const count=Math.min(n,Math.max(1,Math.floor((w-1.1)/1.83)))
  r.carpet(...center,w-.173,d-.164,0x5a6060,a)
  for(let j=0;j<count;j++){
    const u=(j-(count-1)/2)*1.806
    r.prop('longTable',...p(u,-.171),a)
    for(const i of [-1,1])for(const k of [1,-1])r.prop('chair-grey',...p(u+k*.416,i*.71-.167),i>0?a+pi:a)
  }
  r.block(...p(0,-.19),1.81*count,1.97,a,.932)
  board(r,...p(0,-d*.5+.124),a,Math.min(5.48,w-.776))
  if(w>5.32){
    r.prop('display',...p(w*.5-.186,-.139),a-half,1.32,1.21)
    r.prop('laptop',...p(.276,.047),a+pi,.771)
  }
}
function studyBay(r:Room,x:number,z:number,n=2,span=1.811){
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)*.5)*span
    r.prop('longTable',u,z)
    for(const a of [-1,1])for(const j of [-1,1])r.prop('chair-grey',u+j*.44,z+a*.72,a===1?pi:0)
    if(i%2)r.prop('laptop',u,z+.197,pi,.763)
  }
  r.block(x,z,n*span,1.885,0,.96)
}
function engLift(r:Room,x:number,z:number,a:number,w=9.712){
  r.elevator(x,z,a,true)
  const {m,h}=r
  m.frame(x,0,z,a,()=>{
    for(const i of [-1,1]){
      const X=i*(w+5.666)*.25
      m.box(X,h/2,-.894,(w-5.584)/2,h,1.862,raw,STONE)
      m.box(X,.076,.043,(w-5.584)/2,.151,.081,smoke)
    }
    m.post(0,2.45,-.878,.21,.061,ink,9)
    m.box(0,h-.098,.815,w-.49,.099,.068,led,LIGHT)
    const clock=(w/2-.852)
    m.tube([clock,2.39,.034],[clock,2.39,.253],.267,.267,smoke,25,PAINT)
    m.tube([clock,2.39,.258],[clock,2.39,.267],.247,.247,0xf8f3e8,25)
    for(let i=0;i<12;i++)m.box(clock+.217*Math.sin(i*pi/6),2.39+.217*Math.cos(i*pi/6),.277,.021,.027,.011,iron)
    m.tube([clock,2.396,.285],[clock+.086,2.504,.285],.014,.011,iron,5)
    m.tube([clock,2.396,.285],[clock-.159,2.31,.285],.011,.007,iron,5)
  })
  r.block(...local(x,z,a,0,-.926),w,1.914,a,h)
}
function core7(r:Room) {
  const {m,h,level}=r
  engLift(r,4.446,12.887,-half,10.573)
  m.box(10.416,h/2,9.43,7.316,h,16.896,0xbbbfbe,STONE)
  m.box(5.632,h/2,4.307,2.726,h,6.694,0xd0cdca,STONE)
  r.block(10.394,9.43,7.303,16.855,0,h)
  r.block(5.632,4.307,2.726,6.694,0,h)
  m.frame(14.04,0,10.224,half,()=>{
    m.box(0,h*.5,0,9.882,h,.136,0x8d3430,PLASTER)
    for(let j=0;j<3;j++)m.box(-3.131+j*3.081,.214,.382,2.481,.445,.521,0xc39368,WOOD)
  })
  if(level>2) {
    for(let j=0;j<3;j++)r.block(14.482,7.2+j*3.05,.654,2.51,0,.547)
  }
  m.box(3.82,2.521,5.777,.942,.708,1.17,iron)
  r.label('PSE   '+level,3.308,2.515,5.777,1.060,.571,-half,iron,ivory)
  if(level===1||level===2){
    for(let s of [-1,1]){
      const u=-.84+s*1.94
      m.box(u,level===1?4.247:-.245,6.945,.142,.521,7.541,smoke,STEEL)
      if(level===2)guard(r,u,0,6.945,7.58,half)
      if(level===2)guard(r,-.84,0,6.945+s*3.787,3.945)
    }
    if(level===1){
      m.box(-.84,8.614,6.945,4,.215,7.767,0xd7dadc)
      longLight(r,-.84,6.945,7.115,8.469,half)
      for(const s of [-1,1]) {
        m.box(-.84+s*1.974,6.576,6.945,.071,4.191,7.704,0x738590,GLASS)
        m.box(-.84,6.576,6.945+s*3.818,3.934,4.191,.081,0x818a91,GLASS)
      }
    }else{
      m.box(-.84,-4.614,6.945,3.964,.313,7.852,0x9f9e99,TILE)
      for(const s of [-1,1]){
        m.box(-.84+s*1.965,-2.302,6.945,.11,4.578,7.644,raw,STONE)
        m.box(-.84,-2.302,6.945+s*3.85,3.956,4.578,.124,0x7c8f9c,GLASS)
      }
    }
  }
}
function mainEntry(r:Room){
  const {m}=r
  const glassEdge=0xc2c5c7
  // The east approach enters through the glass vestibule below the E6 bridge.
  for(const s of [-1,1]){
    screen(r,-.819+s*4.384,-4.964,4.779,half)
    screen(r,-.819+s*3.051,-2.563,2.613)
    m.box(-.819+s*1.734,1.335,-2.523,.089,2.701,.158,glassEdge,STEEL)
  }
  m.box(-.819,2.799,-2.569,8.773,.126,.137,metal,STEEL)
  m.box(-.819,3.516,-2.569,8.773,1.331,.105,0xaebbbd,GLASS)
  m.box(-.819,3.124,-2.48,1.182,.335,.151,0x216e42)
  r.label('EXIT',-.819,3.116,-2.395,1.073,.292,0,0x216e42,paper)
  m.horizontal(-.819,.017,-4.999,8.512,4.771,0x393a3a,CARPET)
  // West wall below the bridges. Pale acoustic panels alternate with the
  // silver triangle pattern that repeats smaller versions of the glass frit.
  m.box(-19.424,4.216,35.694,26.992,8.454,.232,0xdddad6,PLASTER)
  r.wall([-32.92,35.694],[-5.874,35.694],.131,4.41)
  m.frame(-19.473,0,35.49,pi,()=>{
    for(let j=0;j<6;j++)for(let i=0;i<4;i++){
      const x=-11.191+j*4.476,y=1.019+i*2.069
      m.face(x,y,.022,4.437,2.051,(i+j)%2?0xbebfbe:0xe8e6e2,0)
      m.tri([x-2.219,y-1.025,.039],[x+2.218,y-1.025,.039],[x+2.219,y+1.026,.039],(i+j)%2?0xeaeae6:0xc4c4c4)
    }
    m.box(7.135,3.04,.119,11.458,6.088,.154,0xc5a984,39)
    m.box(7.134,1.462,.206,11.471,1.012,.094,0x555e62,GLASS)
    r.label('WATERLOO ENGINEERING',7.132,1.479,.281,6.787,.657,0,0x465055,paper)
    for(let i=0;i<8;i++)for(let j=0;j<5;j++)m.box(2.347+i*1.327,2.365+j*.196,.206,.872-.21*(j%2),.064,.037,led,LIGHT)
  })
  for(let i=0;i<4;i++)longLight(r,-29.107+i*6.871,24.751,6.354,4.091)
  // The coffee shop is beyond the first staircase and the atrium.
  r.patron('talk',-20.979,33.197,.736)
  r.patron('talk',-20.297,33.967,pi+.536)
  r.patron('browse',-11.607,25.365,pi)
  r.zone('Engineering 7 Atrium',-18.88,29.824,31.64,13.408)
}
function groundSeven(r:Room){
  floorPattern(r,0)
  mainEntry(r)
  roboHub(r)
  coffee(r)
  ideas(r)
  const {h,m}=r
  r.divider(-34.576,8.064,22.393,0,0xd1d1ce,-1.251,false,h,'Engineering Outreach')
  r.divider(-32.55,3.712,26.144,0,paper,-4.652,true,h,'1324')
  r.divider(-33.318,15.793,15.575,half,paper,3.509,true,h,'1326')
  r.divider(-39.428,15.706,12.204,0,paper,-1.316)
  for(let j=0;j<3;j++)studyBay(r,-39.554,-4.786+j*3.027)
  for(let i=0;i<2;i++){
    for(let k=0;k<2;k++)studyBay(r,-27.913,10.225+i*7.852+k*3.044,2)
  }
  r.divider(-27.451,14.964,8.343,0,paper)
  r.divider(-27.451,23.67,8.343,0,paper,NaN,true)
  r.divider(-31.628,15.893,15.806,half,paper,4.831)
  r.divider(-23.321,19.321,8.661,half,paper,-1.459,true,h,'1331')
  r.divider(-23.321,11.501,6.934,half,paper,1.142,true,h,'1327')
  r.divider(-18.459,3.685,25.824,0,paper,-.742,true,h,'1302')
  r.divider(-5.696,-1.875,10.968,half,paper,.428,true)
  for(let j=0;j<2;j++)for(let i=0;i<4;i++)toolTable(r,-27.986+i*6.525,-3.176+j*4.528,0,i===1)
  r.zone('Engineering Outreach',-27.92,14.187,9,17.081)
  r.divider(-11.613,10.405,11.379,0,0xd7d6d2,-1.732,true,h,'1339')
  for(let j=0;j<4;j++)r.bench('workstation',-14.557+j*2.325,11.839,pi)
  r.bench('drinks',-32.708,22.416,half);r.bench('vend',-32.708,21.146,half)
  for(let i=0;i<2;i++)studyBay(r,-38.751,10.191+i*3.27)
  m.box(5.252,1.961,20.716,1.67,3.969,5.095,raw,STONE)
  r.block(5.252,20.716,1.706,5.119,0,4.064)
  r.bench('sofa-red',4.056,20.221,-half)
  for(let j=0;j<3;j++)r.bench('workstation',10.824+j*2.362,-4.025,pi)
  r.divider(9.433,.767,9.576,0,paper,2.594,false,h,'1401')
  for(let j=0;j<2;j++)for(let k=0;k<4;k++)studyBay(r,19.534+k*6.91,-5.207+j*3.066,2)
}
function arcLecture(r:Room,x:number,z:number,w:number,d:number,name:string,cone=false){
  r.zone('Lecture Hall '+name,x,z,w,d)
  const {m,h}=r
  r.carpet(x,z,w-.248,d-.24,0x595e61)
  r.divider(x,z+d/2,w,0,paper,w/2-1.35,false,h,name)
  r.divider(x,z-d/2,w,pi,paper,w/2-1.195,false,h,name)
  for(const s of [-1,1])r.divider(x+s*w/2,z,d,half,0xdad7d3)
  const front=z+d/2-.282
  m.box(x,1.923,front,w-.415,3.713,.309,0xb2926e,WOOD)
  board(r,x,front-.262,pi,w*.619,true,1.637)
  for(const s of [-1,1]){
    const u=x+s*w*.316
    m.box(u,2.361,front-.486,w*.282,1.957,.094,smoke)
    m.box(u,2.362,front-.547,w*.271,1.81,.034,0xd9e5df,LIGHT)
    r.label('WATERLOO ENGINEERING',u,2.465,front-.571,w*.233,.546,pi,0xb8cfc8,ink)
    m.box(u,h-.33,z,.55,.246,.67,silver,STEEL)
    m.box(u,h-.328,z+.341,.158,.133,.034,0xbffffe,LIGHT)
  }
  m.box(x-1.86,.529,front-1.312,1.303,1.055,.677,0xa6aaa9,STEEL)
  m.box(x-1.86,1.076,front-1.312,1.377,.08,.768,iron)
  r.prop('laptop',x-1.916,front-1.318,0,1.123)
  r.block(x-1.86,front-1.312,1.391,.762,0,1.35)
  const n=Math.min(7,Math.floor((d-4.326)/1.255))
  for(let j=0;j<n;j++){
    const z0=front-3.594-j*1.272
    const sides=cone?5:6
    const segment=(w-3.331)/sides
    for(let k=0;k<sides;k++){
      const val=(k+.5-sides/2)*2/sides
      const u=x+segment*(k+.5-sides/2)+Math.sign(val)*.647
      const angle=-Math.atan(val*(cone?.57:.25))
      const v=z0+val*val*(cone?1.413:.684)
      const width=segment/Math.cos(angle)-.053
      m.frame(u,0,v,angle,()=>{
        m.box(0,.739,.087,width,.079,.453,0xb69471,WOOD)
        m.box(0,.526,.262,width-.019,.385,.068,0x888583)
        for(const side of [-1,1])m.box(side*width*.325,.359,.081,.055,.704,.213,0x41474a,STEEL)
        if((j+k)%4===1)book(m,.235,.791,.084,.018,0x754234)
      })
      const count=Math.max(1,Math.floor((width+.125)/.681))
      for(let i=0;i<count;i++){
        const [px,pz]=local(u,v,angle,width*((i+.5)/count-.5),-.414)
        r.prop(j%2?'chair-black':'chair-grey',px,pz,angle)
      }
      r.block(...local(u,v,angle,0,-.199),width,.96,angle,.961,false)
    }
  }
}
function southRooms(r:Room){
  const {level}=r
  const cells=level===7?4:6
  for(let i=0;i<cells;i++) {
    const w=21.63/cells
    seminar(r,4.49+i*w,18.208,w,5.397,String(level*1000+466-i*2),pi,1)
  }
  for(const [a,b] of [[-45.563,-5.684],[4.627,45.606]]){
    const n=Math.floor((b-a)/3.892),dx=(b-a)/n
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*dx
      r.divider(x,-1.638,dx,0,paper,-dx*.5+1.084,false)
      r.divider(x-dx*.5,-4.284,5.594,half,paper)
      r.bench('workstation',x+.473,-5.797)
      r.prop('chair-black',x+1.12,-2.723,pi-.405)
      r.block(x+1.12,-2.723,.532,.493,0,.932,false)
    }
    r.divider(b,-4.284,5.534,half,0xd8d9d5)
  }
}
function upperSeven(r:Room){
  const {m,level,h}=r
  southRooms(r)
  const level2=level===2
  if(level2){
    roboHub(r)
    ideas(r)
    for(let i=0;i<2;i++){
      const z=5.718+i*10.102,name=i?'2328':'2324'
      r.divider(-35.252,z,9.965,half,paper,3.576,true,h,name)
      r.divider(-40.34,z-4.99,10.251,0,paper)
      lecture(r,-40.284,z,half,9.259,9.719,name)
    }
    r.divider(-40.307,21.397,10.313,0,paper)
    r.divider(-27.178,11.126,13.572,0,paper,5.355,false,h,'2317')
    r.divider(-27.178,.791,13.572,pi,paper,5.073,false,h,'2317')
    for(const x of [-33.976,-20.313,-5.632])r.divider(x,5.941,10.285,half,paper)
    lecture(r,-27.077,6.061,0,13.319,9.894,'2317',true)
    r.divider(-12.934,11.126,14.645,0,paper,5.873,true,h,'2357')
    r.divider(-12.934,.791,14.645,pi,paper,5.323,true,h,'2357')
    r.zone('Conrad Hall',-12.934,6.096,14.306,10.234)
    for(let j=0;j<3;j++)for(let i=0;i<3;i++)studyBay(r,-17.423+i*4.435,2.983+2.848*j,1)
    for(let i=0;i<4;i++)seminar(r,-33.54+i*4.061,18.366,4.034,5.202,'23'+(42+i*2),pi,1)
    for(let i=0;i<2;i++)seminar(r,-33.64+i*7.91,11.996,7.908,4.906,i?'2349':'2343')
    for(let i=0;i<4;i++)for(let j=0;j<2;j++)seminar(r,28.251+i*4.29,1.019+j*8.522,4.285,6.639,'24'+(23+i*4+j*2),0,1)
    r.zone('Engineering 7 Event Space',14.667,30.928,22.817,12.934)
    for(let i=0;i<4;i++)for(let j=0;j<3;j++)roundSeats(r,8.866+i*4.126,26.635+j*3.793,4)
    r.bench('drinks',24.816,28.583,-half)
    r.bench('vend',24.817,29.771,-half)
    r.divider(-32.928,29.679,11.48,half,0xcccccb,NaN,true)
    r.label('2334',-36.437,2.645,24.063,1.092,.421,0,ink,ivory)
    r.zone('Pitch Space',-35.97,29.613,5.716,11.269)
    // A glazed passage below the offices leads to the western corridor.
    r.divider(-35.635,24.266,5.497,pi,paper,.733,true)
    for(let i=0;i<3;i++)r.bench('sofa-red',-37.468,26.89+i*3.21,half)
  }else{
    if(level<=5){
      const names=level===3?['3343','3353']:level===4?['4043','4053']:['5243','5253']
      for(let i=0;i<2;i++)arcLecture(r,-31.778+17.369*i,8.413,17.349,14.461,names[i],level===3)
      if(level===4){
        arcLecture(r,22.614,8.441,15.763,14.491,'4437')
        for(let i=0;i<2;i++){
          const z=4.377+7.641*i
          r.divider(31.64,z,7.27,half,paper,2.39,true,h,i?'4457':'4447')
          r.divider(38.499,z-3.625,13.719,0,paper)
          lecture(r,38.363,z,-half,6.841,13.141,i?'4457':'4447')
        }
      }else{
        for(let i=0;i<6;i++)for(let j=0;j<2;j++)seminar(r,16.306+i*4.565,1.106+j*8.048,4.555,6.483,String(level*1000+431+i*4+j*2))
      }
    }else{
      for(let i=0;i<5;i++)for(let j=0;j<2;j++){
        const num=level===7&&i===4?(j?'7363':'7303'):String(level*1000+328+i*3+j)
        seminar(r,-42.992+i*7.441,1.106+j*8.272,7.441,6.413,num)
      }
      for(let i=0;i<4;i++)for(let j=0;j<2;j++)seminar(r,16.336+i*6.947,1.113+j*8.058,6.924,6.473,String(level*1000+423+i*4+j*2))
      if(level===7)r.zone('Faculty Hall',-9.89,7.72,8.745,17.591)
    }
    for(let i=0;i<3;i++)seminar(r,-31.44+i*8.57,18.495,8.562,5.032,level+'3'+(54+i*4),pi)
    for(let i=0;i<5;i++)r.bench('seat-grey',-43.804,1.484+i*4.389,half)
    for(let i=0;i<3;i++){
      const u=11+i*5.688
      r.bench('sofa-'+(i===1?'red':'grey'),u,36.598,pi)
    }
  }
}
export function pearl(r:Room){
  perimeter(r,true)
  cross(r,true)
  e7Void(r)
  core7(r)
  if(r.level===1)groundSeven(r)
  else upperSeven(r)
}
function blackStair(r:Room){
  if(r.level===1)return
  const {m,level}=r
  const x0=-4.07,x1=3.91,z0=46.42,z1=59.89,zA=48.66,zB=57.69
  const a0=x0+.019,a1=x1-.019,lightFrame=0x28282b
  for(let f=2;f<=6;f++){
    const y=floorY(r,f)
    if(f!==level){
      m.box(-.08,y-.241,44.472,9.771,.47,3.921,raw,STONE)
      m.box(-.08,y-.241,61.776,9.742,.47,3.795,raw,STONE)
      for(const v of [-1,1]){
        const x=v<0?x0:x1
        m.box(x+v*1.634,y-.241,53.187,3.317,.47,13.531,raw,STONE)
        m.box(x+v*3.418,y+2.094,53.187,.11,4.563,14.04,0x718694,GLASS)
        m.box(-.08,y+2.094,53.187+v*10.58,8.149,4.555,.146,0x818691,GLASS)
        longLight(r,x+v*1.792,53.737,9.452,y+3.83,half)
      }
    }
    if(f>2){
      for(const x of [a0,a1]){
        m.box(x,y-.251,53.186,.251,.502,13.636,raw,STONE)
        guard(r,x,y,53.147,13.435,half)
      }
      const atNorth=f%2===1
      const pos=atNorth?zA:zB
      m.box(-.08,y-.156,(z0+zA)*.5,x1-x0,.316,zA-z0+.031,0xa7a49f,TILE)
      m.box(-.08,y-.156,(z1+zB)*.5,x1-x0,.316,z1-zB+.031,0xa7a49f,TILE)
      for(const z of [zA,zB]){
        const lo=-2.312
        const hi=f===6?-.055:2.342
        if(z!==pos)guard(r,-.079,y,z,x1-x0)
        else{
          guard(r,(lo+x0)*.5,y,z,lo-x0)
          guard(r,(hi+x1)*.5,y,z,x1-hi)
        }
      }
    }
    if(f<6){
      const north=f%2===0,x=north?1.193:-1.163
      flight(r,{from:[x,north?zB:zA],to:[x,north?zA:zB],width:2.092,lower:f,y,rise:4.43,edge:lightFrame,brushed:true,landing:1.323})
      for(let j=0;j<5;j++){
        const z=zA+(j+.5)*(zB-zA)/5
        const Y=y-.239+4.43*(north?1-(j+.5)/5:(j+.5)/5)
        m.box(x,Y,z,2.331,.047,.054,led,LIGHT)
      }
    }
  }
  if(level===2)stopAtEnd(r,[1.193,zA],2.142,0)
  const top=floorY(r,6)+4.08
  m.box(-.082,top,53.126,8.084,.138,13.824,paper)
  for(let j=0;j<4;j++)longLight(r,-2.88+j*1.918,53.14,12.918,top-.248,half)
}
function garage(r:Room){
  const {m}=r
  const y=floorY(r,1)
  const center=-27.18,span=42.64,back=65.51
  if(r.level===2){
    m.horizontal(center,y+.001,58.871,span,13.275,0x8b867e,35)
    m.box(center,y+2.137,52.223,span,4.343,.136,0x7b8484,GLASS)
    m.box(-5.843,y+2.214,58.731,.163,4.443,13.118,0xa2a09c,STONE)
    for(const [z,face] of [[52.24,1],[65.51,-1]])guard(r,center,0,z,span)
    for(const x of [-48.51,-5.849])screen(r,x,58.871,13.285,half,r.h)
    screen(r,center,65.5,span)
  }else{
    m.horizontal(center,.004,58.871,span,13.274,0x8b8787,35)
    m.box(center,6.677,52.263,span,4.42,.173,0x75858e,GLASS)
    m.box(-5.847,6.666,58.884,.157,4.564,13.61,0x617681,GLASS)
    m.box(-48.481,6.666,58.884,.108,4.564,13.61,0x72858c,GLASS)
    r.zone('Student Design Centre',-27.116,58.922,42.707,13.581)
    for(let j=0;j<6;j++) {
      const x=-45.065+j*7.079
      r.divider(x,52.294,7.083,0,0xbcbfbc,2.136,true,4.11,'10'+(14-2*j))
      cabinet(r,x,51.43,5.236,pi,smoke)
      toolTable(r,x,47.308,pi)
    }
    r.divider(-5.832,58.882,13.267,half,raw,2.271,true,4.363)
  }
  // Glazed workshop wall, the structural frame and continuous strip lighting.
  m.box(center,y+8.539,58.884,span,.178,13.431,0xcfcdca,PANEL)
  m.box(center,y+4.293,back,span,8.618,.193,0x77909a,GLASS)
  for(const z of [52.407,65.347])for(let j=0;j<=6;j++){
    const x=center+span*(j/6-.5)
    m.box(x,y+4.217,z,.493,8.536,.55,raw,STONE)
    if(j<6)m.box(x+span/12,y+4.222,z,span/6,.375,.438,raw,STONE)
    if(r.level===1)r.block(x,z,.536,.573,0,5)
  }
  for(let j=0;j<=27;j++)m.box(center+span*(j/27-.5),y+4.217,65.388,.071,8.544,.133,iron,STEEL)
  for(let j=0;j<5;j++){
    const z=53.712+j*2.504
    m.tube([-48.312,y+7.491,z],[-5.961,y+7.491,z],j===2?.212:.092,j===2?.212:.092,metal,10,STEEL)
    for(let k=0;k<4;k++)longLight(r,-43.123+k*10.641,z,10.447,y+6.972)
  }
  for(let j=0;j<5;j++){
    const x=-43.74+j*8.233
    if(j%2===1) {
      m.frame(x,y+.037,60.697,-.22,()=>prototype(m))
      if(r.level===1)r.block(x,60.697,3.71,2.191,-.22,1.445)
    }else{
      const col=j===2?0xd03137:0x1c3252
      m.frame(x,y+.193,60.497,pi*.333,()=>{
        m.box(0,.102,0,3.42,.151,1.349,iron)
        m.box(-.118,.286,0,3.944,.18,1.56,col,PAINT)
        m.tube([-1.286,.466,-.11],[.844,.465,-.11],.492,.147,col,18,PAINT)
        m.tube([-.621,.682,0],[.392,.678,0],.361,.146,0x1a232b,18,GLASS)
        for(const sx of [-1.225,1.205])for(const s of [-1,1]){
          m.tube([sx,.117,.626*s],[sx,.117,.754*s],.294,.291,ink,10)
          m.tube([sx,.117,.758*s],[sx,.117,.769*s],.189,.188,silver,9)
        }
        r.label('WATERLOO',0,.271,.791,1.326,.175,0,col,paper)
      })
      if(r.level===1)r.block(x,60.497,3.947,1.684,pi*.333,1.326)
    }
    if(j<4){
      m.frame(x+3.151,y,63.55,0,()=>{
        m.box(0,.442,0,1.586,.854,.815,smoke,STEEL)
        for(let i=0;i<5;i++)m.box(0,.13+i*.145,.41,1.476,.037,.069,metal,STEEL)
        m.box(0,.891,0,1.634,.099,.874,oak,WOOD)
        robotArm(m,-.296,.952,0,.173)
      })
      if(r.level===1)r.block(x+3.151,63.55,1.62,.824,0,1.47)
    }
  }
}
function fiveLobby(r:Room){
  const {m,level,h}=r
  engLift(r,7.39,49.76,-half,8.564)
  m.box(11.397,h/2,51.53,3.833,h,12.431,0xb7b5af,STONE)
  r.block(11.397,51.53,3.817,12.331,0,h)
  m.box(7.594,h/2,56.231,.142,h,4.697,0xd02d19,39)
  r.block(7.594,56.231,.146,4.695,0,h)
  for(const s of [-1,1]){
    m.box(s*4.38,2.084,45.27,.536,4.168,.513,raw,STONE)
    r.block(s*4.38,45.27,.553,.558,0,h)
  }
  if(level===2){
    for(const x of [-4.814,3.723])screen(r,x,62.624,6.449,half)
    for(const j of [-1,1])screen(r,-.525+2.967*j,59.564,2.483)
    r.carpet(-.356,63.003,8.238,5.407,0x413f3e)
    r.zone('Engineering 5 Atrium',-.421,54.327,11.81,24.027)
  }else if(level===1) {
    // Glazed room to one side of the lower corridor leaves a direct line
    // from PSE 1808 through to the lift bank and the working bay.
    r.divider(.104,42.708,6.407,0,raw,1.048,true,h,'1101')
    screen(r,3.303,40.205,5.063,half)
    studyBay(r,.091,40.193)
    r.divider(-.262,59.581,6.767,0,paper,-2.15,true,h,'1002')
    cabinet(r,1.013,58.954,3.586,pi)
    r.pod(-.346,55.113)
  }
}
export function five(r:Room){
  perimeter(r,false)
  cross(r,false)
  fiveLobby(r)
  blackStair(r)
  if(r.level<3)garage(r)
  const {level,h,m}=r
  if(level===2){
    r.divider(-26.825,48.412,42.27,0,paper,-8.157,true,h,'2002')
    for(let j=0;j<2;j++)for(let i=0;i<6;i++)studyBay(r,-44.516+i*6.736,40.614+j*4.054)
    for(let i=0;i<2;i++)r.divider(-35.261+14.301*i,43.023,10.375,half,paper,1.533)
    r.divider(-56.417,46.194,9.392,half,paper,-2.143,false,h,'2004')
    lecture(r,-61.208,45.21,half,11.157,9.61,'2004')
    r.bench('drinks',-46.448,48.884)
    r.bench('vend',-45.286,48.884)
    screen(r,-5.767,43.076,10.683,half)
    r.label('Student Design Centre',-31.886,3.293,48.537,5.884,.568,0,ink,paper,'uw')
  }else if(level>=3){
    for(let j=0;j<2;j++)for(let i=0;i<7;i++){
      const x=-49.866+i*6.184
      seminar(r,x,level===6?39.277+j*14.282:39.126+j*14.562,6.178,9.986,String(1000*level+11+i*2+j*39))
    }
    if(level===3)r.zone('Engineering 5',-6.114,46.132,14.213,17.624)
  }
  if(level>1){
    for(let j=0;j<2;j++)for(let i=0;i<2;i++){
      const x=15.178+i*10.441,z=39.194+j*14.121
      if(level===2)seminar(r,x,z,9.514,9.784,'21'+(j*2+i+1).toString().padStart(2,'0'))
      else if(level===3)toolTable(r,x+4.833,z+5.192,half,true)
      else seminar(r,x,z,9.514,9.722,String(level*1000+104+i+j*7))
    }
  }else{
    for(let j=0;j<3;j++)for(let i=0;i<2;i++)toolTable(r,17.521+i*5.23,47.041+j*5.925,half,j===0)
    r.divider(19.354,44.206,11.256,0,paper,2.866,true,h,'1101D')
    r.divider(25.166,52.612,16.849,half,paper,3.951,true)
  }
  for(let j=0;j<3;j++){
    r.pod(31.919,42.314+j*8.914)
    r.bench('sofa-grey',36.136,42.148+j*8.914,-half)
  }
  // Enclosed service end of the early E5 footprint.
  if(level<3)r.divider(-51.284,45.443,15.317,half,raw,level===2?-2.859:3.221)
  if(level===1)for(let j=0;j<2;j++)for(let i=0;i<2;i++)toolTable(r,-63.189+i*6.352,42.524+j*6.825,half)

}
