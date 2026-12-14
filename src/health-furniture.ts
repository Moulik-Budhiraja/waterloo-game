import {panelSpans} from './classroom.ts'
import {hallmanYaw} from './health-plan.ts'
import {cup,half,ink,ivory,oak,pi,silver} from './furniture.ts'
import {local} from './geo.ts'
import {CARPET,LIGHT,PAINT,PLASTER,STEEL,STONE,WOOD} from './mesh.ts'
import {frame,snow} from './health-structure.ts'
import {projection} from './theatre.ts'
import type {Room} from './room.ts'

// Furniture positions follow each wing's structural grid. The drawn mesh,
// the footprint and the interaction must use the same transformed point.
export function desks(r:Room,angle=0,height=0){
  const {m}=r
  const point=(u:number,v:number)=>local(0,0,angle,u,v)
  const inGrid=(x:number,z:number,a:number,draw:()=>void)=>{
    const [u,v]=point(x,z)
    m.frame(u,height,v,a+angle,draw)
  }
  const zone=(title:string,x:number,z:number,w:number,d:number,a=0)=>r.zone(title,...point(x,z),w,d,a+angle)
  const block=(x:number,z:number,w:number,d:number,a:number,h:number)=>{
    const [u,v]=point(x,z)
    const hold=()=>r.block(u,v,w,d,a+angle,h)
    if(height)frame(r,height,0,hold)
    else hold()
  }
  const prop=(name:string,x:number,z:number,a:number,h=0)=>{
    const [u,v]=point(x,z)
    r.items.add(name,u,height+h,v,a+angle)
  }
  const carpet=(x:number,z:number,w:number,d:number,color=0x797776,a=0)=>
    r.carpet(...point(x,z),w,d,color,a+angle,CARPET,height+.009)
  const tag=(name:string,x:number,z:number,a:number,w=.624,bg=0x3c494a,h=1.519)=>{
    inGrid(x,z,a,()=>{
      m.box(0,h,0,w,.189,.028,bg,PAINT)
      r.label(name,0,h,.018,w-.019,.159,0,bg,ivory)
    })
  }
  const chair=(x:number,z:number,a:number,c='black',collision=true)=>{
    const p=point(x,z)
    prop('chair-'+c,x,z,a)
    if(collision)block(x,z,.455,.467,a,.896)
    if(r.rnd()<.103)r.patron('study',...p,a+angle,height)
    else r.seat(...p,a+angle,height)
  }
  const sofa=(x:number,z:number,a:number,c='blue',wide=true)=>{
    prop((wide?'sofa-':'seat-')+c,x,z,a)
    block(x,z,wide?1.612:.909,.833,a,.961)
    const sitting=local(...point(x,z),a+angle,0,.139)
    if(r.rnd()<.38)r.patron('seated',...sitting,a+angle,height)
    else r.seat(...sitting,a+angle,height)
  }
  const whiteboard=(x:number,z:number,a:number,w:number,tv=false,y=1.628)=>{
    const spans=panelSpans(r,x,z,a,w,angle===hallmanYaw?'LHI':r.l.b.ref)
    for(const [l,h] of spans)whitePanel(...local(x,z,a,(l+h)*.5,0),a,h-l,tv,y)
  }
  const whitePanel=(x:number,z:number,a:number,w:number,tv:boolean,y:number)=>{
    const h=tv?w*.56:1.277
    if(y-h*.5<1.836)block(x,z,w+.09,.16,a,y+h*.5)
    r.sight.box(...r.world(...point(x,z)),w+.089,.171,r.yaw+angle+a,r.y+height+y-h/2-.271,h+.325,true,r.l)
    inGrid(x,z,a,()=>{
      m.box(0,y,0,w+.089,h+.08,.073,tv?ink:silver,STEEL)
      if(tv){
        m.face(0,y,.044,w,h,0x1d282e)
        m.face(w*.412,y-h/2-.014,.046,.02,.008,0xd96b49,LIGHT)
      }
      else{
        m.box(0,y,.045,w,h,.023,0xf1f0e9,PAINT)
        m.box(0,y-h/2-.059,.074,w+.072,.041,.18,silver,STEEL)
        m.box(w*.288,y-h/2-.023,.11,.15,.024,.034,ink)
      }
    })
  }
  const projector=(x:number,z:number,a:number,w:number,throwLength:number,control?:[number,number])=>{
    const h=w*.595
    projection(r,...point(x,z),angle+a,w,height+1.994,h,'',control&&point(...control),height)
    inGrid(x,z,a,()=>{
      const y=r.h-height-.454
      m.box(0,y+.213,throwLength,.073,.456,.078,silver,STEEL)
      m.box(0,y,throwLength,.406,.137,.322,0xf3eee6,PLASTER)
      m.tube([.088,y,throwLength-.161],[.088,y,throwLength-.208],.045,.056,ink,10)
      m.tube([.088,y,throwLength-.208],[.088,y,throwLength-.219],.038,.038,0xe9fcff,10,LIGHT)
    })
  }
  // The sidelights and glazed partitions are fine parallel strokes on
  // BMH-01. These have no solid fill in the partition layer.
  const pane=(x:number,z:number,a:number,w:number,frosted=false)=>{
    const [u,v]=point(x,z)
    const h=r.h-height,f=a+angle,n=Math.ceil(w/1.368)
    r.glass.face(u,height+h*.5,v,w,h,0xa0c1c0,0,f)
    inGrid(x,z,a,()=>{
      for(const k of [.047,h-.047,2.322])m.box(0,k,0,w,.061,.073,silver,STEEL)
      for(let j=0;j<=n;j++)m.box(w*(j/n-.5),h*.5,0,.042,h,.071,silver,STEEL)
      if(frosted){
        m.box(0,.827,0,w,1.494,.023,0xc8d4d3,PLASTER)
        m.box(0,1.66,0,w,.054,.024,0xc8d4d3,PLASTER)
      }
    })
    r.wall(local(u,v,f,-w/2,0),local(u,v,f,w/2,0),.048)
  }
  const table=(x:number,z:number,w:number,d:number,a=0,c=ivory,physical=true)=>{
    inGrid(x,z,a,()=>{
      m.box(0,.731,0,w,.053,d,c,c===oak?WOOD:PLASTER)
      m.box(0,.693,0,w-.042,.033,d-.037,0x605f5b,STEEL)
      for(const s of [-1,1])for(const t of [-1,1])
        m.box(s*(w/2-.085),.347,t*(d/2-.085),.047,.692,.047,0x515556,STEEL)
    })
    if(physical)block(x,z,w,d,a,.77)
  }
  const circle=(x:number,z:number,seats=4,radius=.543,a=0)=>{
    inGrid(x,z,a,()=>{
      m.post(0,.014,0,.068,radius*.49,ink,11,.221,STEEL)
      m.post(0,.071,0,.656,.039,silver,7,.039,STEEL)
      m.post(0,.718,0,.046,radius,ivory,16,radius,PLASTER)
      if(r.rnd()<.362)cup(m,.201,.766,.078)
    })
    block(x,z,radius*1.731,radius*1.731,a,.764)
    for(let i=0;i<seats;i++){
      const u=a+2*pi*i/seats
      chair(...local(x,z,u,0,-radius-.306),u,'grey')
    }
  }
  const meeting=(x:number,z:number,a:number,n:number,length:number,d=1.328,c=ivory,seat='black',sidesOnly=false,aisle?:number)=>{
    const count=n/2-(sidesOnly?0:1)
    const pieces=Math.max(1,Math.floor(length/1.362))
    for(let j=0;j<pieces;j++){
      const p=local(x,z,a,((j+.5)/pieces-.5)*length,0)
      table(...p,length/pieces-.01,d,a,c,false)
    }
    block(x,z,length,d,a,.774)
    for(const s of [-1,1]){
      r.row(()=>{
        for(let j=0;j<count;j++){
          const p=local(x,z,a,((j+.5)/count-.5)*length,s*(d/2+.299))
          chair(...p,a+(s>0?pi:0),seat)
        }
      },aisle===undefined?undefined:point(aisle,z))
      if(!sidesOnly)chair(...local(x,z,a,(length/2+.276)*s,0),a-s*half,seat)
    }
    if(n>=10){
      inGrid(x,z,a,()=>{
        for(let j=-1;j<=1;j++)m.box(j*length*.308,.765,0,.187,.016,.128,ink,STEEL)
      })
    }
  }
  const workstation=(x:number,z:number,a:number)=>{
    prop('workstation',x,z,a)
    block(...local(x,z,a,0,.217),1.331,1.228,a,1.192)
    const p=local(...point(x,z),a+angle,0,.615)
    if(r.rnd()<.16)r.patron('study',...p,a+angle+pi,height)
    else r.seat(...p,a+angle+pi,height)
  }
  const cabinets=(x:number,z:number,w:number,a:number,h=.879)=>{
    inGrid(x,z,a,()=>{
      m.box(0,h/2,0,w,h,.611,0xe8e8e1,PLASTER)
      m.box(0,h+.021,0,w+.028,.047,.654,0xf3eee3,STONE)
      m.box(0,.051,.306,w,.099,.017,0x858788,STEEL)
      const n=Math.max(1,Math.round(w/.537))
      for(let j=0;j<n;j++){
        const u=w*((j+.5)/n-.5)
        m.box(u,h*.562,.317,w/n-.013,h-.136,.024,snow,PLASTER)
        m.box(u-.116,h-.11,.342,.131,.016,.025,0x676968,STEEL)
      }
    })
    block(x,z,w,.639,a,h+.052)
  }
  const fountain=(x:number,z:number,a:number)=>{
    inGrid(x,z,a,()=>{
      m.box(0,.963,0,.667,1.731,.127,silver,STEEL)
      m.box(0,1.277,.072,.405,.652,.124,0x70757a,STEEL)
      m.box(0,1.315,.149,.337,.46,.033,0x3b4649)
      m.box(0,1.59,.149,.266,.046,.031,0x55cf92,LIGHT)
      m.box(0,.736,.18,.666,.298,.502,silver,STEEL)
      m.box(0,.897,.219,.527,.037,.358,0x535f65,STEEL)
      m.post(.227,.912,.221,.059,.032,ivory,6)
    })
    block(...local(x,z,a,0,.194),.65,.457,a,1.812)
    r.counter('Fill water bottle',...point(...local(x,z,a,0,.523)),'drink',height)
  }
  const row=(x:number,z:number,a:number,seats:number,pitch:number,leafs:number,tint:number,seat:string,aisle?:number,setback=.542)=>{
    const w=seats*pitch+.041
    for(let j=0;j<leafs;j++)table(...local(x,z,a,((j+.5)/leafs-.5)*w,0),w/leafs-.019,.549,a,tint,false)
    block(...local(x,z,a,0,.04-setback*.5),w,.5+setback,a,.933)
    r.row(()=>{
      for(let i=0;i<seats;i++)chair(...local(x,z,a,(i-(seats-1)/2)*pitch,-setback),a,seat,false)
    },aisle===undefined?undefined:point(x,aisle))
  }
  return {point,inGrid,zone,block,prop,tag,chair,sofa,carpet,whiteboard,projector,pane,table,circle,meeting,workstation,cabinets,fountain,row}
}
