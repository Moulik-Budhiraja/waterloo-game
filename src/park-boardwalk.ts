import {clamp,lerp,local,midpoint,segments,type Pt,type Ring} from './geo.ts'
import {Batch,STEEL,STONE,WOOD,span,tint,type V} from './mesh.ts'
import {deckY,lakeCrossings,lookout,mill,millDeck,millPier,silverDeck,silverLevel,type Crossing} from './park-lake-plan.ts'
import type {CampusProps} from './site.ts'

const steel=0x76402c,iron=0x572f23,timber=0xbe8755,plank=0xd3a970

// Preserve each bend of the centreline. The cross-section at a corner
// bisects both deck normals, so even the outside railing meets flush.
export function* boardwalkSpans(q:Crossing){
  const path=[...segments(q.p)],length=path.reduce((s,p)=>s+p[2],0)
  let offset=0
  for(const [i,[a,b,d,yaw]] of path.entries()){
    const from=offset
    offset+=d
    const k=Math.tan(((path[i-1]?.[3]??yaw)-yaw)*.5),l=Math.tan(((path[i+1]?.[3]??yaw)-yaw)*.5)
    const xy=(u:number,v:number)=>local(...a,yaw,u+v*lerp(k,l,u/d),v)
    const pt=(u:number,v:number,h=0):V=>{
      const [x,z]=xy(u,v)
      return [x,deckY(q,(from+u)/length,v)+h,z]
    }
    const hw=q.w*.5,truss=q.kind==='mill'||q.kind==='truss',mill=q.kind==='mill'
    const count=Math.ceil(d/(mill?.135:.165))
    function panel(j:number):[V,V,V,V]{
      const u=d*j/count,t=d*(j+1)/count-.004
      return [pt(u,hw,.012),pt(t,hw,.012),pt(t,-hw,.012),pt(u,-hw,.012)]
    }
    yield {i,path,length,from,d,yaw,xy,pt,hw,truss,mill,count,panel}
  }
}
function gangway(site:CampusProps,m:Batch,q:Crossing){
  for(const {i,path,length,from,d,yaw,xy,pt,hw,truss,mill,count,panel} of boardwalkSpans(q)){
    const sideColor=truss?iron:timber
    const start=clamp(q.entry-from,0,d),end=clamp(length-q.exit-from,0,d)
    const surface=mill?0x995b3c:truss?0xcaa374:0xdac29c
    m.quad(pt(0,hw,-.026),pt(d,hw,-.026),pt(d,-hw,-.026),pt(0,-hw,-.026),0x715840)
    for(let j=0;j<count;j++){
      m.quad(...panel(j),
        tint(surface,.927+.019*((j*7+i)%9)),WOOD,[0,0,.165,q.w])
    }
    for(const side of [1,-1]){
      const edge=side*hw,v=edge-side*.074
      const p=(u:number,y:number,across=0)=>pt(u,v-across*side,y)
      const beam=(u:number,y:number,z:number,t:number,h:number,w:number,r:number,c=sideColor,mat=STEEL)=>
        m.tube(p(u,y,z),p(t,h,w),r,r,c,4,mat,false)
      beam(0,-.128,.112,d,-.128,.112,.2,sideColor,truss?STEEL:WOOD)
      m.quad(pt(0,edge,-.211),pt(d,edge,-.211),pt(d,edge,.012),pt(0,edge,.012),sideColor,truss?STEEL:WOOD)
      if(end-start<.12)continue
      const forward=mill?2.481:truss?1.65:1.076
      site.physics.outdoor.line(xy(start,v),xy(end,v),.069,Math.min(p(start,0)[1],p(end,0)[1])-.21,
        Math.max(p(start,0)[1],p(end,0)[1])+forward)
      if(truss){
        const n=mill?10:12,degree=(end-start)/n
        const y=(i:number)=>mill?1.283+1.806*Math.sin(Math.PI*i/n):1.438
        for(let j=0;j<n;j++){
          const u=start+j*degree,t=u+degree
          beam(u,.071,0,t,.071,0,.107,steel)
          beam(u,y(j),0,t,y(j+1),0,.096,steel)
          beam(u,.084,0,u,y(j),0,.07)
          if(mill){
            if(j%2===0)beam(u,.088,0,t,y(j+1),0,.091,steel)
            else beam(u,y(j),0,t,.088,0,.091,steel)
          }else{
            beam(u,.128,0,t,1.379,0,.047)
            beam(u,1.394,0,t,.091,0,.047)
          }
          beam(u,.125,.093,t,.125,.093,.041)
          beam(u,1.092,.093,t,1.092,.093,.049)
          const posts=Math.ceil(degree/.145)
          for(let r=0;r<posts;r++){
            const x=u+degree*r/posts
            beam(x,.128,.094,x,1.09,.094,.0149)
          }
        }
        beam(end,.051,0,end,y(n),0,.076)
      }else{
        const n=Math.ceil((end-start)/1.914)
        beam(start,1.067,0,end,1.067,0,.083,timber,WOOD)
        beam(start,1.128,0,end,1.128,0,.058,0xd5a571,WOOD)
        const balusters=q.y>silverDeck+.2
        for(const y of balusters?[.164]:[.163,.645])beam(start,y,.082,end,y,.082,.065,timber,WOOD)
        for(let j=0;j<=n;j++){
          const u=lerp(start,end,j/n),[x,y,z]=p(u,.011)
          m.box(x,y+.482,z,.103,1.164,.106,timber,WOOD,yaw)
          if(j===n)continue
          const step=(end-start)/n
          if(balusters){
            const r=Math.ceil(step/.137)
            for(let h=1;h<r;h++){
              const a=u+h*step/r
              beam(a,.155,.049,a,1.097,.049,.026,timber,WOOD)
            }
          }
          if(j%2===0){
            const [a,h,b]=p(u,-.039,.172)
            m.post(a,silverLevel-.468,b,h-silverLevel+.434,.093,0x624d36,8,.097,WOOD)
            beam(u,-.177,.17,u+step,-.757,.17,.047,0x704c34,WOOD)
            beam(u,-.757,.17,u+step,-.18,.17,.047,0x704c34,WOOD)
            if(side>0)m.tube(pt(u,hw,-.259),pt(u,-hw,-.259),.101,.101,0x715336,4,WOOD)
          }
        }
      }
    }
    if(i===0||i===path.length-1){
      const at=i===0?0:d
      const [x,y,z]=pt(at,0,-.27)
      m.box(x,y,z,.31,.53,q.w+.093,0xb0a591,STONE,yaw)
    }
  }
}
function platform(m:Batch,site:CampusProps,p:Ring,y:number,mill=false){
  m.slab(p,y+.018,plank,WOOD,[],false,mill?-1.274:-.651)
  for(const [i,[a,b,d,angle]] of [...segments(p,true)].entries()){
    const {x,z}=span(a,b)
    m.box(x,y-.077,z,d+.012,.182,.097,timber,WOOD,angle)
    const handrail=mill?i===0||i===4||i===5||i===7:i===3||i===5||i===6
    if(!handrail)continue
    const u0=!mill&&i===5?1.195:0,u1=!mill&&i===3?1.129:0
    const t0=local(...a,angle,u0,0),t1=local(...a,angle,d-u1,0),length=d-u0-u1
    site.physics.outdoor.line(t0,t1,.066,y-.16,y+1.109)
    const point=(u:number,h:number):V=>{
      const [x,z]=local(...t0,angle,u,0)
      return [x,y+h,z]
    }
    const n=Math.ceil(length/1.774)
    for(const [h,w] of [[1.072,.112],[.208,.105],[.581,.09]]){
      const [x,,z]=point(length*.5,h)
      m.box(x,y+h,z,length+.026,.109,w,h>1?0xdba669:timber,WOOD,angle)
    }
    for(let j=0;j<=n;j++){
      const [x,,z]=point(length*j/n,0)
      m.box(x,y+.462,z,.114,1.142,.106,timber,WOOD,angle)
      if(j%2===0)m.post(x,silverLevel-.242,z,y-silverLevel+.261,.11,0x795939,7,.103,WOOD)
    }
    if(mill)for(let i=.117;i<length;i+=.131){
      m.tube(point(i,.157),point(i,1.048),.027,.027,timber,4,WOOD,false)
    }
  }
}

// The centreline continues over the wide mill overlook. It is all one
// timber floor. In particular, there is no railing down its middle.
function overlook(m:Batch){
  const p=(u:number,v:number,y=millDeck+.018):V=>{
    const [x,z]=mill(u,v)
    return [x,y,z]
  }
  const strip=(from:number,to:number,low:(u:number)=>number,high:(u:number)=>number)=>{
    const n=Math.ceil((to-from)/.14)
    for(let j=0;j<n;j++){
      const u=lerp(from,to,j/n),t=u+.007
      m.quad(p(u,high(u),millDeck+.022),p(t,high(t),millDeck+.022),
        p(t,low(t),millDeck+.022),p(u,low(u),millDeck+.022),0x77563c)
    }
  }
  m.quad(p(-8.932,-6.036),p(-5.787,-6.22),p(-5.921,-8.954),p(-8.861,-8.771),plank,WOOD)
  strip(-8.832,-5.923,()=>-8.75,u=>-6.09-.048*(u+8.932))
  strip(-5.808,9.941,u=>-12.262-.041*(u+5.808),u=>-6.259-.041*(u+5.808))
  strip(10.251,13.552,u=>-11.414-.041*(u-10.251),u=>-8.72-.041*(u-10.251))
}

export function boardwalk(site:CampusProps){
  // The long sight line across Silver Lake exceeds the ordinary street
  // furniture stream radius. Keep each section independently cullable.
  for(const q of lakeCrossings){
    const m=new Batch(true)
    if(q===lakeCrossings[7])overlook(m)
    else gangway(site,m,q)
    const obj=m.mesh(site.gfx.walls)
    m.discardVertices()
    obj.name='Silver Lake '+q.kind
    site.group.add(obj)
  }
  for(const [index,p] of [lookout,millPier].entries()){
    const m=new Batch(true)
    platform(m,site,p,index===1?millDeck:silverDeck,index===1)
    const obj=m.mesh(site.gfx.walls)
    m.discardVertices()
    obj.name='Lake lookout '+Math.round(midpoint(p)[0])
    site.group.add(obj)
  }
}
