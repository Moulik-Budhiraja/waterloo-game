import {nearLanding,overheadLink,withLanding,withoutLanding} from './eng-three-service.ts'
import {buildNow,BRICK,GLASS,LIGHT,PLASTER,ROOF,STEEL,STONE,WATER,tint,type Batch,type V} from './mesh.ts'
import {distSq,random,type Ring} from './geo.ts'
import {edgeFrame,type Edge,type Layout,type Plan} from './layout.ts'
import {openings} from './joints.ts'
import {aperture} from './aperture.ts'
import {earthLocal,earthWorld,engineeringTwo} from './eng-east-plan.ts'
import {two,twoCasements,headhouse,dweLip,basins,courtHeight} from './eng-two-plan.ts'
import {facadeOpenings} from './eng-windows.ts'
import {universityGlass} from './eng-court.ts'
import {pi} from './furniture.ts'

const brick=0xb49777,clay=0x93745b,concrete=0xb8b8ad,pale=0xe9e7df,metal=0xc3c3bc,steel=0x6e7473
const floor=(n:number)=>two.base+two.stops[n]
const near=(v:number,t:number)=>Math.abs(v-t)<.017
const mainRoof=13.536,officeRoof=9.732,bayRoof=7.418,bridgeRoof=12.943

// University of Waterloo Engineering Virtual Tour, E2 at 1:48. The
// ground floor is a storey of dark glazing set back under the offices.
// A folded soffit joins each window's peaked head to a straight fascia.
function gallery(m:Batch,g:Batch,e:Edge,detail:boolean,yaw:number){
  const {x,z,yaw:a,length:w}=e
  const west=x<70,projection=west?1.649:1.554
  const sign=west?1:-1,span=3.669
  const x0=-w/2,mark=(234.318-z)*sign
  const y=two.base,head=5.043,peak=5.539
  const glass=(X:number,Y:number,width:number,height:number,clear:boolean)=>{
    if(clear)g.face(...m.world(X,Y,.013),width,height,0x91b3b8,universityGlass,a+yaw)
    else m.face(X,Y,.014,width,height,0x455964,GLASS)
  }
  m.frame(x,0,z,a,()=>{
    m.box(0,y-.14,0,w,.522,.283,concrete,STONE)
    m.box(0,5.66,projection/2,w,.253,projection+.078,pale,STONE)
    m.box(0,5.731,projection,w,.194,.148,pale,STEEL)
    const start=Math.floor((x0-mark)/span+.5)
    for(let j=start;j<=start+20;j++){
      const mid=mark+j*span,l=Math.max(x0,mid-span/2),r=Math.min(-x0,mid+span/2),u=(r+l)/2,b=r-l
      if(b<.002)continue
      const vestibule=west?j>=-2&&j<=0:j>=0&&j<=2
      const clear=vestibule&&detail
      glass(u,(head+y+.052)/2,b,head-y-.05,clear)
      const points:V[]=[[l,head,0],[r,head,0],[u,peak,0],[r,5.533,projection],[l,5.533,projection]]
      const [L,R,T,B,A]=points
      if(clear)g.tri(m.world(...L),m.world(...R),m.world(...T),0x91b3b8,universityGlass)
      else m.tri(L,R,T,0x586974,GLASS)
      m.tri(L,T,A,pale,STONE)
      m.tri(T,R,B,pale,STONE)
      m.tri(A,T,B,pale,STONE)
      m.box(l,3.491,0,.226,3.085,.397,pale,STONE)
      if(!detail)continue
      m.box(u,4.599,.058,b,.071,.123,metal,STEEL)
      if(!vestibule){
        m.box(u,y+.377,.049,b*.428,.699,.061,0x333b42,STEEL)
        m.box(u,y+.736,.104,b*.448,.08,.067,pale,STEEL)
        m.box(u,y+1.896,.104,b*.448,.079,.067,pale,STEEL)
        m.box(u,y+1.319,.102,.054,1.223,.073,metal,STEEL)
      }
      if(!j)m.box(u,4.642,.107,1.816,.289,.079,pale,STEEL)
      for(const s of [-1,1]){
        m.box(u+s*b*.214,3.665,.067,.075,3.239,.124,metal,STEEL)
        m.tube([u,peak,.059],[u+s*b*.5,head,.059],.046,.046,pale,5,STEEL)
        if(!j){
          m.post(u+s*.969,5.323,.611,.047,.066,0xfff7e4,8,.066,LIGHT)
          m.box(u+s*1.261,y+1.256,.073,.573,.384,.032,0xc6c3ad,STEEL)
        }
      }
    }
  })
}

function overhead(m:Batch,g:Batch,e:Edge,detail:boolean,yaw:number){
  const {x,z,yaw:a,length:w}=e
  const y=(u:number)=>9.68-.427*(z-u*Math.sin(a)-296.936)/8.184
  m.frame(x,0,z,a,()=>{
    const side=w/2,low=(u:number,d:number):V=>[u,y(u)+d,0],top=(u:number):V=>[u,bridgeRoof,0]
    const lo=low(-side,.046),hi=low(side,.046)
    m.quad(low(-side,-.248),low(side,-.248),hi,lo,0x797d7c,STEEL)
    if(detail)g.quad(m.world(...lo),m.world(...hi),m.world(...top(side)),m.world(...top(-side)),0x7ea4af,universityGlass)
    else m.quad(lo,hi,top(side),top(-side),0x4c626e,GLASS)
    m.box(0,bridgeRoof-.097,0,w+.046,.245,.259,steel,STEEL)
    for(let j=0;j<=7;j++){
      const u=(j/7-.5)*w
      m.box(u,(bridgeRoof+y(u))/2,0,.075,bridgeRoof-y(u)+.027,.146,metal,STEEL)
    }
    m.tube(low(-side,.063),low(side,.063),.066,.066,metal,6,STEEL)
  })
}

// The south wing's concrete fins run across both upper floors, four
// panes to each structural bay. The original bar uses white paired
// casements with a narrower return at its end walls.
function wall(m:Batch,g:Batch,e:Edge,n:number,plan:Plan,detail:boolean,yaw:number,court:boolean){
  const {x,z,length:w,yaw:a}=e
  const east=near(x,121.795)
  const arm=n>1&&z>226.971&&w>40
  const bar=w>35&&Math.abs(Math.sin(a))<.01&&(near(z,224.841)||near(z,203.034))
  const north=z<203.026,service=north&&x>80
  const west=near(x,4.009)
  const under=near(z,224.841)&&x>7.695&&x<11.7
  const end=n===3&&near(z,305.12)
  if(n===1&&z>225&&w>65)return gallery(m,g,e,detail,yaw)
  if(n===3&&z>297&&!end)return overhead(m,g,e,detail,yaw)
  const floorY=floor(n),base=n===1?under?3.109:floorY-1.185:floorY-.207
  const low=court&&n===1&&nearLanding(x,z)
  const top=low?4.461:end?bridgeRoof:n===3?mainRoof:service?bayRoof:n===2&&north?officeRoof:floor(n+1)-.015
  const assembly=plan.data.assembly?.['E2-'+n]
  const plain=low||w<1.408||end||east||near(z,161.988)||n===1&&near(x,4.925)
  const rooms=n===1&&bar&&near(z,203.034)&&x<34
  const windows=rooms?[[0,e.a[0]-30.315],...twoCasements.slice().reverse().map(t=>[e.a[0]-t-.806,e.a[0]-t+.806])]:
    arm||bar?[[0,w]]:plain?[]:facadeOpenings(assembly,e,west?.167:.281,.694)
  const randomShade=random(Math.round(x*211+z*761+n*372))
  const sill=floorY+(service?1.877:arm?.813:n===1?1.092:.904)
  const head=floorY+(service?4.432:arm?2.754:2.911)
  const passage=z>295&&z<297&&n===3
  m.frame(x,0,z,a,()=>{
    const panel=(s:number,t:number,low:number,high:number,c:number,kind=BRICK)=>{
      const X=(s+t-w)/2,Y=(low+high)/2
      if(t-s<.006||high-low<.003)return
      m.face(X,Y,.057,t-s+.009,high-low+.015,c,kind)
      if(detail)m.face(X,Y,-.095,t-s+.009,high-low+.015,pale,PLASTER,pi)
    }
    let last=0
    for(const [from,to] of windows){
      panel(last,from,base,top,service?clay:brick)
      last=to
      const width=to-from
      panel(from,to,base,sill,brick)
      panel(from,to,head,top,brick)
      const casement=rooms&&width<2
      const count=casement?1:arm?Math.round(width/3.672)*4:bar?Math.max(2,Math.round(width/3.671)*2):Math.max(1,Math.round(width/1.297))
      const pitch=width/count
      for(let i=0;i<count;i++){
        const L=from+pitch*i,R=L+pitch,U=(L+R-w)/2,Y=(sill+head)/2
        const X=x+U*Math.cos(a),Z=z-U*Math.sin(a)
        const open=west&&Z>213.91&&Z<220.24||bar&&n===1&&X<30.746&&Z<204||n===2&&x<58.388&&north&&z<185
        const gap=arm||casement?0:bar?.264:0
        if(gap){
          panel(L,L+gap,sill,head,brick)
          panel(R-gap,R,sill,head,brick)
        }
        const pane=pitch-2*gap
        if(detail&&open)g.face(...m.world(U,Y,.003),pane,head-sill,0x8cafbc,universityGlass,a+yaw)
        else m.face(U,Y,.004,pane+.013,head-sill+.01,tint(0x71868e,.627+randomShade()*.543),GLASS)
        if(arm)m.box(L-w/2,(base+top)/2+(n===2?.23:-.116),.135,.134,top-base-(n===2?.438:.231),.401,concrete,STONE)
        if(!detail)continue
        for(const k of [-1,1])m.box(U+k*(pane*.5-.023),Y,.017,.055,head-sill,.122,metal,STEEL)
        if(!arm)m.box(U,Y,.022,.052,head-sill,.104,pale,STEEL)
        for(const y of [sill,sill+.413,head-.271,head])m.box(U,y,.035,pane,.054,.144,metal,STEEL)
        if(bar&&n===1&&X<30.746&&Z<204)m.box(U,head-.218,-.087,pane-.044,.445,.059,0xd6d2be,STEEL)
        else if(!open&&randomShade()<.28&&!passage)m.face(U,head-.415,.049,pane-.047,.823,0xb8b6ae,STEEL)
      }
    }
    panel(last,w,base,top,brick)
    if(n===3||north&&n===2||service){
      m.box(0,top+.025,.013,w+.084,.187,.319,steel,STEEL)
      if(detail)m.box(0,top+.123,.034,w+.104,.033,.361,0xd8d8d2,STEEL)
    }else if(detail&&!arm)m.box(0,top-.07,.028,w,.158,.146,concrete,STONE)
  })
}

function roofs(m:Batch,detail:boolean,court:boolean){
  const upper=two.outline(3)
  const bar:Ring=[...upper.slice(0,6),...upper.slice(10)]
  m.slab(bar,mainRoof,0x777875,ROOF)
  m.slab(dweLip,bridgeRoof,0xa2a49d,ROOF)
  const grade=two.grade
  const bay=grade.slice(17,30)
  m.slab(court?withoutLanding(bay):bay,bayRoof,0x797874,ROOF)
  m.box(68.253,officeRoof-.101,182.511,19.755,.198,41.076,0x9b9a93,ROOF)
  for(const [x,w] of [[64.821,1.663],[75.862,1.568]]){
    m.box(x,5.731,261.969,w,.232,69.902,0xdfdfd9,STONE)
  }
  m.box(70.34,5.731,296.017,12.489,.231,1.897,pale,STONE)
  m.box(68.277,5.722,182.498,19.556,.239,3.423,pale,STONE)
  // The canopy above the recessed west doors is much higher than the
  // soffit over the gallery, independent of the sloping Physics link.
  m.box(1.087,9.198,223.393,5.894,.202,4.916,0x808681,ROOF)
  for(const z of [220.967,225.854])m.box(1.087,9.319,z,5.916,.456,.152,metal,STEEL)
  m.box(4.45,6.639,222.819,.96,.218,2.732,pale,PLASTER)
  const top=two.roof
  m.slab(headhouse,top,0x82817b,ROOF)
  for(const e of edgeFrame(headhouse))m.frame(e.x,0,e.z,e.yaw,()=>{
    const p=e.length
    m.box(0,(top+mainRoof)/2,0,p+.051,top-mainRoof,.167,brick,BRICK)
    m.box(0,top+.026,0,p+.108,.132,.256,metal,STEEL)
    if(!detail||p<6)return
    const count=Math.round(p/1.283)
    for(let i=0;i<count;i++){
      const u=(i+.5)*p/count-p/2
      m.face(u,15.434,.095,p/count,1.917,0x51616a,GLASS)
      m.box(u-p/count*.5,15.434,.126,.089,2.043,.135,pale,STEEL)
    }
    m.box(0,14.463,.141,p,.09,.181,pale,STEEL)
  })
  m.box(61.873,17.024,213.594,5.917,.668,4.284,metal,STEEL)
  if(detail){
    for(let i=0;i<5;i++)m.box(58.056+i*.795,10.032,173.738,.483,.63,4.003,steel,STEEL)
    for(let j=0;j<13;j++){
      const z=230.097+5.009*j
      m.post(66.469,mainRoof,z,.239,.163,metal,9,.297,STEEL)
    }
    for(const z of [222.411,224.382])m.box(1.082,9.076,z,1.361,.077,.257,0xfff5db,LIGHT)
  }
}

function pools(m:Batch,detail:boolean){
  // The paved approach has a pair of shallow basins, one much longer
  // than the other. The low lip encloses each pool without crossing the path.
  const x=61.783,width=3.743
  for(const [t,b] of basins){
    const z=(t+b)/2,d=b-t
    m.horizontal(x,2.026,z,width,d,0x36999d,WATER)
    for(const s of [-1,1]){
      const u=x+s*width/2
      m.box(u,1.929,z,.194,.351,d+.159,0xbfb4a1,STONE)
      m.box(x,1.929,z+s*d/2,width,.351,.19,0xbfb4a1,STONE)
      if(!detail)continue
      const count=Math.round(d/1.138)
      for(let i=0;i<count;i++)m.box(u,2.107,t+d*(i+.5)/count,.223,.055,d/count-.009,0xcec6b6,STONE)
      for(let j=0;j<4;j++)m.box(x+(j-1.5)*.877,2.107,z+s*d/2,.869,.055,.218,0xcec6b6,STONE)
    }
    if(detail)for(let v=t+2.117;v<b-.398;v+=4.472){
      m.post(x,2.018,v,.022,.089,steel,12,.091,STEEL)
      m.post(x,2.04,v,.023,.041,metal,9,.044,STEEL)
    }
  }
  const ramp=(l:number,u:number,t:number,b:number,y:number,Y:number,c:number)=>{
    m.quad([l,y,t],[l,y,b],[u,Y,b],[u,Y,t],c,STONE)
    m.quad([l,y,b],[l,y,t],[l,y-.177,t],[l,y-.177,b],c,STONE)
    for(const z of [t,b]){
      const L:V=[l,y,z],U:V=[u,Y,z],A:V=[u,Y-.17,z],B:V=[l,y-.17,z]
      if(z===t)m.quad(L,U,A,B,c,STONE)
      else m.quad(U,L,B,A,c,STONE)
    }
  }
  const run=(u:number)=>courtHeight(u)+.018
  for(let j=0;j<6;j++){
    const l=56.37+j*1.549,u=l+1.549
    ramp(l,u,232.594,236.02,run(l),run(u),j%2?0xd6cdbb:0xd1c8b6)
  }
  ramp(1.637,4.927,221.491,224.125,3.544,3.617,0xd2c8b6)
}

export function engineeringTwoSkin(m:Batch,g:Batch,l:Layout,plan:Plan,detail:boolean){
  buildNow(engineeringTwoSteps(m,g,l,plan,detail))
}
export function* engineeringTwoSteps(m:Batch,g:Batch,l:Layout,plan:Plan,detail:boolean){
  const gates=[1,2,3].flatMap(n=>openings(l,n)),court=withLanding(l)
  for(const n of [1,2,3])for(const e of edgeFrame(engineeringTwo.outline(n))){
    m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
      const a=m.indices.length,b=g.indices.length
      wall(m,g,e,n,plan,detail,l.yaw,court)
      const cut=(p:{x:number,z:number,y:number,w:number,yaw:number},height:number)=>{
        aperture(m,a,p,.461,height)
        aperture(g,b,p,.461,height)
      }
      for(const gate of gates){
        if(distSq(...earthLocal(gate.x,gate.z),e.a,e.b)<.003)cut(gate,gate.height?gate.height+.074:2.793)
      }
      if(n<3&&near(e.x,4.009)){
        const [x,z]=earthWorld(4.009,222.815)
        cut({x,z,y:5.332,w:2.613,yaw:e.yaw+l.yaw},1.219)
      }
    })
    yield
  }
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    roofs(m,detail,court)
    if(court)overheadLink(m,g,l.yaw,detail)
    pools(m,detail)
  })
  yield
}
