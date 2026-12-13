import {Batch,GLASS,WOOD,BOARD,STEEL,LIGHT,STONE,ROOF,PLASTER,UPHOLSTERY,type V} from './mesh.ts'
import {Room} from './room.ts'
import {local,lerp,type Pt,type Ring,segments} from './geo.ts'
import {circle} from './athletics.ts'
import {pi,half} from './furniture.ts'

const white=0xf5f4ef,wall=0xc7c6c0,black=0x191b1d,red=0xba2a2c,blue=0x285d98
const gold=0xe8aa15,grey=0x6e7374,silver=0xb9beb9,birch=0xa78467
const x0=-25.606,z0=-38.148
const w=30.563,d=12.987,round=6.492,dx=w-round,dz=d-round
const ice=0xe1e6e7
const rim:Ring=[[-52.86,-55.491],[-59.82,-48.411],[-59.704,-27.475],[-53.07,-20.681],[1.744,-20.681],[8.385,-27.395],[8.385,-48.598],[1.702,-55.493]]
const maxH=11.784,baseH=4.058
// Segmented glue-laminated ribs splay into the clipped end bays of the roof.
function arch([x,z]:Pt,t:number,exterior:boolean):V {
  const s=Math.sin(t*half)
  return [lerp(x,Math.max(-46.583,Math.min(-4.612,x)),s),lerp(baseH,maxH,Math.pow(s,.553))+(exterior?.154:0),lerp(z,z0,s)]
}
export function arenaRoof(m:Batch,exterior=true){
  for(const [a,b,len] of segments(rim,true)){
    const steps=14,n=Math.max(2,Math.round(len/2.962))
    const slat=(t:number):Pt=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
    const rib=(p:Pt,t:number,u:number)=>{
      const a=arch(p,t,exterior),b=arch(p,u,exterior)
      a[1]-=.246;b[1]-=.246
      const shape=(val:V,x:number,y:number,z:number):V=>[val[0]+x,val[1]+y,val[2]+z]
      const mag=Math.hypot(a[0]-b[0],a[2]-b[2])
      if(mag<1e-5)return
      const x=(a[2]-b[2])*.087/mag,z=(b[0]-a[0])*.087/mag
      const A=shape(a,x,.28,z),B=shape(b,x,.28,z),C=shape(b,x,-.29,z),D=shape(a,x,-.29,z)
      const E=shape(a,-x,.28,-z),F=shape(b,-x,.28,-z),G=shape(b,-x,-.29,-z),H=shape(a,-x,-.29,-z)
      m.quad(A,B,C,D,birch,WOOD)
      m.quad(H,G,F,E,birch,WOOD)
      m.quad(D,C,G,H,birch,WOOD)
      m.quad(C,D,H,G,birch,WOOD)
    }
    for(let i=0;i<steps;i++){
      const t=i/steps,u=(i+1)/steps
      const A=arch(a,t,exterior),B=arch(b,t,exterior),C=arch(b,u,exterior),D=arch(a,u,exterior)
      if(exterior){
        m.quad(A,B,C,D,0x746258,ROOF)
        m.tube(A,D,.064,.064,0x84776a,6,STEEL)
      }else{
        m.quad(D,C,B,A,0x9c8468,BOARD,[0,u*22.83,len,t*22.83])
        for(let j=0;j<n;j++)rib(slat(j/n),t,u)
      }
    }
    if(!exterior){
      for(let j=0;j<n;j++){
        const [x,z]=slat(j/n)
        m.box(x,1.91,z,.193,4.224,.223,0x8b6b51,WOOD)
        m.box(x,.821,z,.224,1.644,.253,0x626060,STEEL)
      }
    }
  }
  if(exterior)m.box(x0,maxH+.143,z0,42.175,.126,.113,0xada397,STEEL)
}
function boards(r:Room){
  const {m,glass}=r,iceOutline:Ring=[]
  function side(a:Pt,b:Pt,open=false,bench=false){
    iceOutline.push(a)
    if(open)return
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
    const len=Math.hypot(a[0]-b[0],a[1]-b[1]),yaw=Math.atan2(a[1]-b[1],b[0]-a[0])
    const transparent=bench?0:1.578
    const panels=Math.max(1,Math.round(len/2.138))
    const stride=len/panels
    m.frame(x,0,z,yaw,()=>{
      m.box(0,.557,0,len+.008,1.082,.142,white,PLASTER)
      m.box(0,.129,0,len+.009,.205,.16,gold)
      m.box(0,1.103,0,len+.007,.071,.173,0x35477a)
      if(transparent)glass.face(...m.world(0,1.9,0),len,transparent,0xbac6cc,0,yaw)
      for(let i=0;i<panels;i++){
        const u=i*stride-len/2
        m.box(u,.633,0,.014,.854,.149,0x92968d)
        if(transparent)m.box(u,1.911,0,.033,transparent,.053,silver,STEEL)
      }
      if(transparent)m.box(0,2.699,0,len+.005,.026,.032,silver)
    })
    r.wall([x0+a[0],z0+a[1]],[x0+b[0],z0+b[1]],.072,1.12+transparent,true)
  }
  for(let i=0;i<4;i++){
    const start=i*half
    const p=(j:number):Pt=>{
      const a=start+j*half/14
      return [(i<2?dx:-dx)+round*Math.sin(a),(i===0||i===3?dz:-dz)+round*Math.cos(a)]
    }
    for(let j=0;j<14;j++)side(p(j),p(j+1))
    if(i===0){
      side([w,dz],[w,2.066])
      side([w,2.066],[w,-2.066],true)
      side([w,-2.066],[w,-dz])
    }else if(i===1){
      const values=[dx,11.397,9.761,1.067,-1.067,-9.761,-11.397,-dx]
      for(let j=0;j<values.length-1;j++)side([values[j],-d],[values[j+1],-d],j===1||j===5,j===2||j===4)
    }else if(i===2)side([-w,-dz],[-w,dz])
    else{
      const values=[-dx,-13.351,-11.544,-7.33,7.33,11.544,13.351,dx]
      for(let j=0;j<values.length-1;j++)side([values[j],d],[values[j+1],d],j===1||j===5)
    }
  }
  m.slab(iceOutline,.025,ice,55)
  for(const s of [-1,1]){
    // Player benches with entries to either side of the centre line.
    for(const sign of [-1,1]){
      m.box(s*5.698,.539,sign*14.025,8.19,.103,.386,0xcaad87,WOOD)
      for(let i=0;i<5;i++)m.box(s*(1.923+i*1.883),.267,sign*14.025,.058,.547,.3,grey)
      r.block(x0+s*5.698,z0+sign*14.025,8.19,.413,0,.599,false)
    }
    m.box(0,.527,s*14.064,2.18,1.052,.596,wall,PLASTER)
    m.box(0,1.084,s*14.064,2.224,.068,.646,birch,WOOD)
    r.block(x0,z0+s*14.064,2.177,.575,0,1.124)
    for(let j=-1;j<2;j++){
      const x=j*6.27
      m.box(x,3.071,s*17.211,5.374,1.207,.066,white,PLASTER)
      r.label(['WATERLOO','imprint','Warrior Recreation'][j+1],x,3.086,s*17.17,5.313,1.166,s<0?0:pi,white,j===0?0x39432b:black)
    }
  }
}
function goal(r:Room,sign:number){
  const {m}=r,x=27.04*sign
  m.frame(x,0,0,-sign*half,()=>{
    for(const k of [-1,1]){
      m.post(k*.914,.036,0,1.208,.031,red,10)
      m.tube([k*.914,.046,0],[k*.96,.046,-.661],.028,.028,red,9)
      m.tube([k*.914,1.241,0],[k*.768,1.231,-.391],.024,.024,red)
      for(let i=0;i<9;i++)m.tube([k*.914,1.201,-.041*i],[k*.937,.051,-.069*i],.005,.005,white,4,0,false)
    }
    m.tube([-.927,1.24,0],[.927,1.24,0],.032,.032,red,11)
    const pt=(i:number,t:number):V=>{
      const a=i*pi/26
      return [Math.cos(a)*(.964-.187*t),.063+1.172*t,-(.672-.281*t+(.467-.236*t)*Math.sin(a))]
    }
    for(let i=0;i<26;i++){
      m.tube(pt(i,0),pt(i+1,0),.03,.03,red,6)
      m.tube(pt(i,1),pt(i+1,1),.023,.023,red,6)
      m.tube(pt(i,0),pt(i,1),.005,.005,white,4,0,false)
      for(let j=1;j<14;j++)m.tube(pt(i,j/14),pt(i+1,j/14),.005,.005,white,3,0,false)
    }
    m.tube(pt(13,0),pt(13,1),.035,.035,white,8)
  })
  r.block(x0+x+.482*sign,z0,1.1,1.968,0,1.282,false)
}
function clock(r:Room,x:number,z:number,yaw:number){
  const {m}=r
  m.frame(x,0,z,yaw,()=>{
    m.box(0,5.29,0,4.122,2.378,.345,black)
    r.label('Icefield clock',0,5.29,.179,4.052,2.299,0,black,gold,'art')
    m.box(0,3.705,0,.933,.807,.169,black)
    r.label('00',0,3.711,.094,.909,.746,0,black,0xfd3315)
    for(const s of [-1,1])m.post(1.329*s,6.42,0,1.56,.021,grey,5)
  })
}
function iceMarkings(r:Room){
  const {m,gfx}=r
  const print=(txt:string,x:number,z:number,sw:number,sh:number,angle:number)=>{
    if(!gfx.poster.tile){r.label(txt,0,0,0,sw,sh,0,ice,black,'art');return}
    m.horizontal(x,.041,z,sw,sh,ice,56,angle,gfx.poster.tile(txt,ice,black,'art'))
  }
  const stripe=(x:number,z:number,width:number,depth:number,color=red,y=.033)=>m.horizontal(x,y,z,width,depth,color,55)
  stripe(0,0,.282,d*2)
  circle(m,0,0,4.575,blue,.042,0,pi*2,.067)
  print('Warriors crest field',0,0,8.019,7.168,0)
  for(const k of [-1,1]){
    goal(r,k)
    stripe(9.129*k,0,.281,25.968,blue)
    stripe(27.04*k,0,.063,24.181)
    print('OUA on ice',4.998*k,8.811*k,3.331,2.023,k===1?0:pi)
    for(const l of [-1,1]){
      const x=k*20.76,z=l*6.279
      circle(m,x,z,4.576,red,.037)
      m.post(x,.031,z,.013,.304,red,15)
      m.post(k*7.65,.031,z,.013,.305,red,15)
      for(const t of [-1,1]){
        stripe(x+t*.881,z+l*.558,1.131,.059)
        stripe(x+t*.339,z+l*.812,.059,.547)
        stripe(x+t*.881,z-l*.558,1.131,.059)
        stripe(x+t*.339,z-l*.812,.059,.547)
        for(const p of [-1,1])stripe(x+t*.979,z+p*4.618,.066,.469)
      }
    }
    const pt=(j:number):Pt=>[27.04*k-1.833*k*Math.sin(j*pi/29),1.833*Math.cos(j*pi/29)]
    m.slab(Array.from({length:30},(_,i)=>pt(i)),.034,0x8bb9d7,55)
    circle(m,k*27.04,0,1.832,red,.036,k<0?0:pi,k<0?pi:2*pi)
  }
}
export function arena(r:Room){
  const {m}=r
  arenaRoof(m,false)
  m.frame(x0,0,z0,0,()=>{
    boards(r)
    iceMarkings(r)
    for(let i=0;i<11;i++)for(const k of [-1,0,1]){
      const x=(i-5)*5.147,z=k*8.319
      const y=k?7.801:9.331
      m.box(x,y+.043,z,1.67,.114,.505,grey,STEEL)
      m.box(x,y-.028,z,1.617,.057,.463,0xfff8ec,LIGHT)
      for(const t of [-1,1])m.post(x+t*.657,y+.056,z,Math.abs(x)>23?.697:1.817,.012,grey,5)
    }
    for(const z of [-10.396,10.396]){
      m.tube([-21.438,7.542,z],[21.468,7.542,z],.251,.251,silver,13,STEEL)
      for(let i=-10;i<=10;i++)m.tube([i*2.136,7.542,z],[i*2.136+.05,7.542,z],.266,.266,grey,11,STEEL)
    }
    for(const s of [-1,1]){
      clock(r,s*28.12,-s*8.554,-s*half)
      m.frame(s*32.812,0,0,-s*half,()=>{
        m.box(0,5.284,.062,4.654,2.309,.064,white)
        r.label('Canadian flag',0,5.276,.111,4.586,2.284,0,white,red,'art')
        for(const k of [-1,1])m.post(k*2.029,6.423,.064,1.248,.013,silver,6)
      })
      for(let j=0;j<4;j++){
        const x=s*(4.622+j*3.882)
        m.box(x,7.669,10.252,1.154,2.208,.043,black)
        r.label('Warriors crest black',x,7.97,10.219,1.117,1.109,pi,black,white,'art')
        r.label('WARRIORS',x,7.136,10.224,1.024,.356,pi,black,gold)
      }
    }
  })
  r.zone('Columbia Icefield Arena',x0,z0,68.192,34.996)
}
