import {Batch,STEEL,STONE,WOOD,PAINT,LIGHT,TERMINAL,type V} from './mesh.ts'
import {busway,stops,plazaGrade,terminal} from './rail-line.ts'
import type {Layout} from './layout.ts'
import type {Physics} from './physics.ts'
import type {CampusProps} from './site.ts'
import type {Graphics} from './graphics.ts'
import {local} from './geo.ts'

const pi=Math.PI,half=pi*.5,grey=0xafb4b6,metal=0x959d9d,steel=0x4b565b
const snow=0xdddeda,white=0xf9f9f5,wood=0xa26b43,black=0x202b32,yellow=0xe7a723
// The crosswalks and bus bays widen the road beyond its mapped centreline.
function surface(m:Batch,start:number,end:number){
  const {x,z,a,y}=busway
  m.frame(x,0,z,a,()=>{
    const panel=(l:number,r:number,back:number,front:number,col:number,kind:number,h=0,walk=false)=>{
      const vertex=(u:number,v:number):V=>[u,(walk?plazaGrade(u,v):y(u,v)+.022)+h,v]
      m.quad(vertex(l,front),vertex(r,front),vertex(r,back),vertex(l,back),col,kind,[l,back,r,front])
    }
    panel(start,end,start< -21?-1.32:3.12,start< -21?10.8:17.71,0x625e5a,4)
    if(start>=-21)panel(start,end,10.351,10.458,0xdfb551,0,.009)
    for(const s of stops){
      const l=Math.max(s.left,start),r=Math.min(s.right,end)
      if(l>=r)continue
      const split=(b:number)=>s.edge-b*s.side
      const us=[l,...[s.left+3.34,s.right-3.34].filter(u=>u>l&&u<r),r]
      const offsets=[0,.119,.245,.86,6.269,7.476]
      for(let j=1;j<us.length;j++)for(let k=1;k<offsets.length;k++){
        const f=split(offsets[k-1]),b=split(offsets[k])
        const tactile=k===3&&s.id===6
        panel(us[j-1],us[j],Math.min(b,f),Math.max(b,f),tactile?yellow:k===1?0x99988f:0xbdbbb5,tactile?45:k<=2?STONE:43,0,true)
      }
      const p=s.edge+s.side*3.259
      for(const v of [p,p-s.side*3.232])panel(l,r,v-.059,v+.059,0xaaa7a0,0,.01)
      panel(l,r,Math.min(p,s.edge),Math.max(p,s.edge),0x95918a,43,.005)
    }
    if(start>=65&&end<=106){
      for(const u of [72.84,96.085]){
        panel(u-4.39,u+3.753,-1.95,22.68,0xaaa7a1,43,.007)
        for(let i=0;i<11;i++)panel(u-1.358,u+1.358,6.5+i*.739,6.839+i*.739,0xe2dfd3,0,.017)
      }
      for(const v of [-2.041,22.177]){
        for(let i=0;i<10;i++)panel(81.87+i*.728,82.222+i*.728,v-1.439,v+1.439,0xe8e2d2,0,.02)
      }
    }
  })
}
function waitingBench(m:Batch,width:number){
  for(const k of [-1,1]){
    const x=k*(width*.5-.152)
    m.box(x,.071,.02,.063,.074,.586,steel,STEEL)
    for(const z of [-.217,.26])m.box(x,.354,z,.063,.655,.059,steel,STEEL)
    m.box(x,.672,.019,.071,.052,.549,steel,STEEL)
    m.tube([x,.436,-.223],[x,1.068,-.334],.051,.051,steel,4,STEEL)
  }
  m.box(0,.386,0,width,.091,.416,steel,STEEL)
  m.box(0,.762,-.267,width,.082,.072,steel,STEEL)
  const count=Math.round(width/.087)
  for(let i=0;i<count;i++){
    const x=width*((i+.5)/count-.5)
    m.box(x,.448,0,.076,.061,.479,wood,WOOD)
    m.tube([x,.536,-.203],[x,1.047,-.299],.051,.05,wood,4,WOOD)
  }
}
type Action=(u:number,v:number,w:number,d:number,h:number,cam?:boolean)=>void
function shelter(l:Layout,graphics:Graphics,obstacle?:Action,m?:Batch,glass?:Batch){
  const [u,v]=busway.uv(...l.origin)
  const stop=stops.find(s=>s.left<u&&u<s.right&&s.side*(10-v)>0)!
  const rot=l.yaw+(l.yaw<0?pi:0)+(stop.side<0?pi:0)
  const width=l.size[0],depth=l.size[1],n=Math.round(width/10.12),b=width/n
  const ground=l.b.base,h=3.293
  const at=(x:number,z:number)=>busway.uv(...local(...l.origin,rot,x,z))
  const hh=(x:number,z:number)=>plazaGrade(...at(x,z))-ground
  const positions=Array.from({length:n},(_,i)=>b*(i+.5)-width*.5)
  const enclosed=n===6||stop.id===3&&u<30||stop.id===6&&u>159||stop.id===5&&u<142
  const pick=Math.floor((n-1)/2)
  const xc=positions[pick]
  for(const i of positions.keys()){
    const x=positions[i]
    if(obstacle)for(const k of [-1,1])for(const s of [-1,1]){
      const [px,pz]=local(...l.origin,rot,x+s*b*.25,k*(depth*.5-.209))
      graphics.air?.add(px,ground+h-.116,pz,7.34,.736)
    }
    if(i!==pick||!enclosed)obstacle?.(x,0,.726,.724,h)
    if(enclosed&&i===pick){
      obstacle?.(x,-.948,6.708,.124,h)
      obstacle?.(x-3.235,-.036,.37,1.917,h)
      obstacle?.(x+3.235,-.317,.283,1.346,h)
      obstacle?.(x-.157,-.568,3.437,.482,.978,false)
    }else if(i!==positions.length-1)obstacle?.(x+1.558,.121,1.873,.55,.997,false)
  }
  const pole=-width*.5+1.261
  obstacle?.(pole,.57,.541,.262,3.06)
  if(glass&&enclosed)glass.frame(...[l.origin[0],ground,l.origin[1],rot] as const,()=>{
    glass.face(xc,1.433,-.951,6.55,2.665,0xbcd7dc)
    glass.face(xc+3.225,1.442,-.09,1.713,2.679,0xbcd7dc,0,half)
    glass.face(xc+2.536,1.456,.856,1.349,2.694,0xbcd7dc)
  })
  if(!m)return
  m.frame(l.origin[0],ground,l.origin[1],rot,()=>{
    const bevel=.095
    m.box(0,h+.143,0,width,.283,depth,snow,STEEL)
    m.box(0,h+.288,0,width-.252,.035,depth-.3,0xdadada,4)
    for(const k of [-1,1]){
      m.box(k*(width/2-.061),h+.179,0,.127,.505,depth,grey,STEEL)
      m.box(0,h+.179,k*(depth*.5-.061),width,.509,.127,grey,STEEL)
      m.box(0,h-.078,k*(depth*.5-.127),width,.034,.108,steel,STEEL)
      for(let j=0;j<n*7;j++)m.box((j/(n*7)-.5)*width,h+.174,k*(depth*.5+.002),.012,.483,.01,steel,STEEL)
    }
    for(const [i,x] of positions.entries()){
      // Yellow standing-seam soffits fold down towards each square pier.
      for(const k of [-1,1]){
        const v=(depth*.5-.162)*k
        const l=x-b*.5,r=x+b*.5
        const a:V=[l,h-.049,v],d:V=[r,h-.043,v]
        const q:V=[x-.247,h-.341,k*.237],p:V=[x+.247,h-.341,k*.237]
        m.quad(k>0?d:a,k>0?a:d,k>0?q:p,k>0?p:q,0xf9b72d,39,[l,0,r,depth*.5])
        for(const side of [-1,1]){
          const t:V=[x+side*b*.5,h-.066,0]
          const outer=side>0?d:a,inner=side>0?p:q
          m.tri(t,side*k>0?outer:inner,side*k>0?inner:outer,0xe7a42e,39)
          m.tri(t,side*k>0?inner:[inner[0],inner[1],0],side*k>0?[inner[0],inner[1],0]:inner,yellow)
          m.tube(outer,inner,.025,.025,snow,5)
          m.tube(t,outer,.019,.019,snow,4)
        }
        m.box(x,h-.116,k*(depth*.5-.209),b-.125,.032,.046,0xfaf8e5,LIGHT)
      }
      if(enclosed&&i===pick){
        m.box(x,2.936,-.047,6.768,.401,1.991,snow,STEEL)
        m.box(x-3.245,1.413+hh(x,0)*.5,-.044,.339,2.822-hh(x,0),1.978,snow,STEEL)
        m.box(x+3.255,1.41,-.318,.296,2.731,1.356,snow,STEEL)
        for(let j=-2;j<=2;j++)m.box(x+j*1.509,1.407,-.949,.039,2.634,.058,metal,STEEL)
        for(const z of [.828,-.951]){
          m.box(x,2.789,z,6.74,.036,.165,metal,STEEL)
          if(z<0)m.box(x,hh(x,0)+.126,z,6.612,.16,.108,metal,STEEL)
          m.box(x,3.01,z+.119*Math.sign(z),3.318,.411,.057,black)
          graphics.poster.sign(m,'Platform '+stop.id,x,3.011,z+.153*Math.sign(z),2.747,.337,z<0?pi:0,black,white)
        }
        m.frame(x-.157,hh(x,-.568),-.568,0,()=>waitingBench(m,3.423))
        m.box(x,1.414,-.968,6.412,.051,.046,white)
        m.box(x+2.541,1.418,.851,1.407,.051,.046,white)
        continue
      }
      const y=hh(x,0)
      m.box(x,y+.087,0,.743,.227,.743,0xb4ada2,STONE)
      m.box(x,(h-.159+y)*.5,0,.591,h-.484-y,.586,snow,STEEL)
      m.box(x,h-.414,0,.747,.262,.735,grey,STEEL)
      for(const k of [-1,1])m.box(x+k*.226,1.575,k*.295,.017,2.741,.008,metal,STEEL)
      if(i<n-1)m.frame(x+1.558,hh(x+1.558,.121),.121,0,()=>waitingBench(m,1.873))
    }
    // Platform stops and timetables.
    const y=hh(pole,.57)
    m.post(pole,y,.57,.461,.161,grey,9,.155,STONE)
    m.post(pole,y+.222,.57,2.728,.048,metal,7,.047,STEEL)
    const go=stop.id===6&&u>153
    m.box(pole,1.855,.57,.633,1.939,.127,steel,STEEL)
    m.box(pole,1.721,.64,.603,1.361,.024,white)
    m.face(pole,1.479,.662,.557,.763,white,TERMINAL)
    m.box(pole,2.582,.649,.636,.478,.041,go?0x477342:0x12629e)
    graphics.poster.sign(m,go?'GO':'GRT',pole,2.683,.672,.554,.181,0,go?0x477342:0x12629e,white)
    graphics.poster.sign(m,'Platform '+stop.id,pole,2.472,.674,.604,.122,0,go?0x477342:0x12629e,white)
    const routes=['30   201','13    19','30   301R','9     30']
    graphics.poster.sign(m,go?'17   25   30':routes[stop.id-3],pole,2.138,.662,.563,.207,0,white,black)
  })
}

export function busTerminal(site:CampusProps,glass:Batch){
  const {physics,gfx}=site
  for(const [a,b] of [[-25,-1.56],[-1.56,33],[33,68.4],[68.4,101.86],[101.86,143.446],[143.446,198.56]]){
    site.add(...busway.world((a+b)*.5,10),m=>surface(m,a,b))
  }
  for(const l of site.plan.layouts)if(terminal(l.b.id)){
    const [u,v]=busway.uv(...l.origin),rot=l.yaw+(l.yaw<0?pi:0)+(v>10?pi:0)
    shelter(l,gfx,(x,z,w,d,h,cam=true)=>{
      const [px,pz]=local(...l.origin,rot,x,z)
      physics.outdoor.box(px,pz,w,d,rot,l.b.base-.315,h+.374,cam)
    },undefined,glass)
    site.add(...l.origin,m=>shelter(l,gfx,undefined,m))
  }
}
