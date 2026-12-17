import {PAINT,BRICK,GLASS,ROOF,STEEL,STONE,LIGHT,WOOD,tint,type Batch,type V} from './mesh.ts'
import {distSq,random,type Pt,type Ring} from './geo.ts'
import {edgeFrame,type Layout,type Plan,type Edge} from './layout.ts'
import {physics,earthLocal,earthWorld,eastLevel} from './eng-east-plan.ts'
import {aperture} from './aperture.ts'
import {openings} from './joints.ts'
import {facadeOpenings} from './eng-windows.ts'
import {universityGlass} from './eng-court.ts'
import {annex,bridgePiers,linkRise,roofExit,domeCentre,roofLift,porchPiers,southPier} from './eng-physics-plan.ts'
import {half,pi} from './furniture.ts'
import {doorCanopy} from './eng-physics-canopy.ts'

const brown=0x9d765b,pale=0xd8d4c8,concrete=0xb4aaa0,iron=0x727574,light=0xf2ecde
const h=(n:number)=>physics.base+eastLevel(physics,n)
const near=(x:number,y:number)=>Math.abs(x-y)<.003

// Doors on the first-floor outline which end in utility rooms, or are
// the small outer doors of the two vestibules behind the lecture stage.
// Keep the solid shell and the interior leaf on these service openings.
const outerDoors=[
  [-62.81,170.5,.853,pi],[-54.8,170.5,.853,pi],
  [-13.405,174.02,1.65,pi],[-11.777,188.61,1.855,pi],[-11.67,151.523,.99,0],
  [-8.23,136.977,.84,0],[-4.25,118.26,.84,pi],
  [-10.914,146.645,2.47,half],[-1.849,217.855,2.47,half]
]
function service(m:Batch,detail:boolean){
  for(const [x,z,w,a] of outerDoors){
    const n=w>1.42?2:1,s=w/n,h=w>2?2.463:2.144
    m.frame(x,physics.base,z,a,()=>{
      m.box(0,h*.5,.132,w+.144,h+.165,.166,0x383d42,STEEL)
      for(let j=0;j<n;j++){
        const u=(j+.5)*s-w/2
        m.box(u,h*.5,.222,s-.024,h,.035,0x625e58,STEEL)
        if(!detail)continue
        const t=u+(j===0?1:-1)*(s/2-.118)
        m.box(t,1.059,.248,.063,.189,.036,pale,STEEL)
        m.box(t,1.036,.282,.125,.033,.035,iron,STEEL)
        m.box(u,.153,.246,s-.052,.256,.019,iron,STEEL)
        if(w>1.5){
          m.box(u,1.559,.252,s*.414,.248,.019,0xddd8cc,STEEL)
          m.box(u,1.641,.264,s*.378,.041,.013,0x963f30)
          for(const y of [1.58,1.537,1.502])m.box(u,y,.263,.151,.012,.013,0x605852)
        }
      }
      m.box(0,h+.102,.179,w+.211,.078,.315,concrete,STONE)
      m.box(0,-.08,.195,w+.226,.154,.411,concrete,STONE)
    })
  }
  // The south end of 2002 projects over the approach to room 111.
  // The step in this soffit follows the two different face positions.
  for(const [x,u,v] of [[-16.78,-13.113,224.359],[-13.113,-1.849,225.802]]){
    const d=v-221.411
    m.box((x+u)/2,7.102,v-d*.5,u-x+.031,.285,d+.049,pale,STONE)
    if(!detail)continue
    for(let t=x+.441;t<u;t+=1.218)m.box(t,6.958,v-d*.5,.014,.015,d,0x9a9083)
    m.box((x+u)/2,7.058,v,u-x,.332,.145,concrete,STONE)
  }
  if(detail)for(const x of [-15.731,-11.865,-7.911,-3.871]){
    m.box(x,6.929,222.961,1.223,.068,.261,iron,STEEL)
    m.box(x,6.887,222.961,1.115,.045,.217,0xfff7de,LIGHT)
  }
}

// The post-and-beam frame has four identical windows per 12-foot bay.
// Independent precast fins pass both the sill and the brick spandrel.
function front(m:Batch,g:Batch,l:Layout,plan:Plan,e:Edge,n:number,detail:boolean){
  const {x,z,length:w,yaw:a}=e
  const gates=openings(l,n).filter(p=>distSq(...earthLocal(p.x,p.z),e.a,e.b)<.003)
  if(n===3&&x> -1.847)return
  const lecture=n===1&&x< -50.78&&z<187.051
  const west=n===1&&x< -38.571&&z>191.263
  const band=n>=2&&n<=3&&(w>11&&x< -14.362||w>8&&z>188.5)
  const lobby=west&&near(z,203.21)||west&&near(z,194.041)&&x> -52.5
  const study=n===1&&z>187&&z<194&&x< -51.6&&w>6
  const east=n===1&&x> -16.778
  const top=n===4?18.162:n>1?h(n+1)-.016:lecture?8.199:study?6.47:east&&z<138?6.477:east&&z<152?7.017:east&&z<185?x< -10?7.02:7.841:7.252
  const floor=h(n),bottom=n===1?floor-1.135:floor-.17
  const phase=m.indices.length,glass=g.indices.length
  const corner=n<4&&z<115&&x> -38.557&&x< -16.781
  const pattern=plan.data.assembly?.['PHY-'+n]
  const pitch=band?.918:west?1.834:1.223
  const mixed=band||lobby||study
  let panels:Pt[]=corner||lecture||w<1.203?[]:mixed?[[0,w]]:facadeOpenings(pattern,e,.246,.639)
  if(!panels.length&&n===1&&w>=14&&!lecture&&!corner&&x< -16.781)panels=[[.146,w-.146]]
  if(n===1)for(const [u,v,d] of outerDoors){
    if(distSq(u,v,e.a,e.b)>.017)continue
    const t=(u-x)*Math.cos(a)-(v-z)*Math.sin(a)+w/2
    const j=t-d/2-.144,k=t+d/2+.144
    panels=panels.flatMap(([s,t]):Pt[]=>s>=k||t<=j?[[s,t]]:[[s,Math.min(j,t)],[Math.max(k,s),t]])
  }
  const sill=floor+(lobby?.193:study?.755:band?.908:.874)
  // The south glass runs up behind the folded soffit.
  const head=Math.min(top-.134,floor+(lobby&&near(z,203.21)?3.58:lobby||study?3.133:band?2.787:2.516))
  const rnd=random(712+n*2717+Math.round(x*76+z*202))
  const wall=corner?0xc6c2b6:lecture?0x94684d:n===4?0xa68160:brown
  m.frame(x,0,z,a,()=>{
    const skin=(s:number,t:number,base:number,cap:number,c:number,kind=BRICK)=>{
      if(t-s<.012||cap<=base)return
      const u=(s+t-w)/2
      m.face(u,(base+cap)/2,.048,t-s+.014,cap-base+.012,c,kind)
      if(detail)m.face(u,(base+cap)/2,-.09,t-s+.014,cap-base+.012,corner?0xd8d3be:lecture?0x754d3d:pale,kind,pi)
    }
    let prior=0
    for(const [left,right] of panels){
      if(right-left<.174)continue
      skin(prior,left,bottom,top,wall)
      prior=right
      skin(left,right,bottom,sill,wall)
      skin(left,right,head,top,wall)
      const count=Math.max(1,Math.round((right-left)/pitch)),span=(right-left)/count
      const through=detail&&(lobby||study||n===1&&near(x,-38.56)&&z>130)
      for(let j=0;j<count;j++){
        const u=left+(j+.5)*span-w/2,y=(sill+head)/2
        const Z=z-Math.sin(a)*u,X=x+Math.cos(a)*u
        const classroom=n===2&&near(X,-38.56)&&Z>176&&Z<193.778||n===3&&near(X,-16.78)&&Z>201.91&&Z<213.83
        if(through||detail&&classroom)g.face(...m.world(u,y,.002),span,head-sill,0x87acb7,universityGlass,a+l.yaw)
        else m.face(u,y,.004,span+.006,head-sill+.007,tint(0x667a81,.594+rnd()*.631),GLASS,0,[0,0,span,head-sill])
        if(detail){
          m.box(u-span/2,y,.008,.055,head-sill,.127,light,STEEL)
          if(band&&n<=3){
            m.box(u-span/2,(bottom+top)/2,.162,.117,top-bottom+.019,.371,concrete,STONE)
            m.face(u-span/2,(bottom+top)/2,.352,.117,top-bottom,pale,STONE)
            if(rnd()<.25)m.face(u,head-.207,.021,span-.063,.401,0xb6b7b0,STEEL)
          }
        }
      }
      const mid=(left+right-w)/2
      if(detail){
        const len=right-left
        for(const Y of [sill,head,sill+(lobby?1.53:.342)])m.box(mid,Y,.025,len,.052,.132,pale,STEEL)
        m.box(mid,sill-.033,.064,len,.075,.139,iron,STEEL)
        m.box(right-w/2,(sill+head)/2,0,.071,head-sill,.135,pale,STEEL)
      }
    }
    skin(prior,w,bottom,top,wall)
    if(detail&&n===1)m.box(0,floor-.146,.027,w,.312,.142,concrete,STONE)
    if(n===3||n===4||lecture||east&&z<182){
      m.box(0,top+.063,.035,w+.023,.148,.284,iron,STEEL)
      if(detail)m.box(0,top+.134,.049,w+.056,.025,.328,0xced0cc,STEEL)
    }
  })
  for(const p of gates){
    aperture(m,phase,p,.34,2.782)
    aperture(g,glass,p,.34,2.782)
  }
  if(n===4&&near(z,roofExit[1])){
    const [x,z]=earthWorld(...roofExit)
    aperture(m,phase,{x,z,y:h(4)+.026,w:1.121,yaw:l.yaw},.314,2.364)
  }
}

// North of the lobby the colonnade stands two metres outside the glazing and
// a folded capital on each pier flares to meet the next at the slab.
// The south piers are in the wall. From each one the soffit folds up to the
// edge of the overhang and to a ridge over the middle of both bays beside it.
const white=0xe9e7e0
function portico(m:Batch,detail:boolean){
  for(const z of [193.04,204.21])m.box(-64.411,7.145,z,44.333,.216,2.05,pale,STONE)
  m.box(-85.529,7.145,198.615,2.071,.216,9.163,pale,STONE)
  for(const [x,z] of porchPiers){
      if(z>200){
        const {w,d,top,ridge}=southPier,a=w/2,near=z-.02,face=z+d/2,edge=205.225,half=1.834
        m.box(x,(3.29+top)/2,z,w,top-3.29,d,white,PAINT)
        m.quad([x+a,top,face],[x+half,ridge,edge],[x-half,ridge,edge],[x-a,top,face],white,PAINT)
        m.quad([x+half,ridge,near],[x+half,ridge,edge],[x+a,top,face],[x+a,top,near],white,PAINT)
        m.quad([x-half,ridge,edge],[x-half,ridge,near],[x-a,top,near],[x-a,top,face],white,PAINT)
        continue
      }
      m.box(x,4.963,z,.325,3.344,.31,pale,STONE)
      const capital=()=>{
        const row=(y:number,a:number,b:number):V[]=>[[x-a,y,z-b],[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b]]
        const low=row(6.604,.161,.151),high=row(7.102,1.829,.169)
        for(let k=0;k<4;k++){
          const p=(k+1)%4
          m.quad(low[p],low[k],high[k],high[p],pale,STONE)
        }
      }
      capital()
      if(detail){
        m.box(x,3.531,z,.363,.395,.337,concrete,STONE)
        m.box(x,6.986,z+.832,.251,.057,.694,0xfff2d8,LIGHT)
      }
  }
  m.box(-15.879,6.142,153.197,1.852,.191,3.395,iron,STEEL)
  m.box(-15.872,6.051,153.197,1.837,.063,3.417,pale,STONE)
}

function pass(m:Batch,g:Batch,l:Layout,detail:boolean){
  const start=annex[0][0],end=annex[1][0]
  const Y=(x:number)=>h(3)+linkRise(x)
  const panel=(x:number,d:number,z:number):V=>[x,Y(x)+d,z]
  for(const y of [-.261,3.887]){
    const p=panel(start,y,213.719),q=panel(start,y,216.261),r=panel(end,y,216.261),t=panel(end,y,213.719)
    if(y<0)m.quad(p,t,r,q,concrete,STONE)
    else m.quad(p,q,r,t,iron,ROOF)
  }
  // Both raised parapets are level in the graduate studies courtyard
  // photograph. The laser sweep also records the falling roof behind.
  for(const s of [-1,1]){
    const z=214.99+s*1.226,n=7,top=15.388
    const cap=(x:number,y:number):V=>[x,y,z]
    const sheet=(a:number,b:number,lo:(x:number)=>V,hi:(x:number)=>V,c:number,kind:number)=>{
      if(s>0)m.quad(lo(a),lo(b),hi(b),hi(a),c,kind)
      else m.quad(lo(b),lo(a),hi(a),hi(b),c,kind)
    }
    const low=(x:number)=>panel(x,.036,z),high=(x:number)=>cap(x,top-.148)
    sheet(start,end,x=>panel(x,-.303,z),low,0x999997,STEEL)
    sheet(start,end,high,x=>cap(x,top),0xb3b1aa,STEEL)
    if(detail){
      m.box((start+end)/2,top-.063,z,end-start+.056,.143,.196,pale,STEEL)
      m.box((start+end)/2,top-.794,z-s*.204,end-start,1.504,.172,0x687479,STEEL)
    }
    for(let j=0;j<n;j++){
      const a=start+(end-start)*j/n,b=start+(end-start)*(j+1)/n
      if(detail){
        const panel=[low(a),low(b),high(b),high(a)]
        g.quad(...(panel.map(t=>m.world(...t)) as [V,V,V,V]),0x7497a0,universityGlass)
        m.tube(low(a),low(b),.052,.052,0xbab9b7,5,STEEL)
      }else sheet(a,b,low,high,0x5d757e,GLASS)
      for(const t of j===n-1?[a,b]:[a]){
        const y=Y(t)-.206
        m.box(t,(top+y)*.5,z,.058,top-y,.127,0xcbccc8,STEEL)
      }
    }
  }
  for(const [x,z] of bridgePiers){
    m.box(x,3.546,z,.512,2.299,.511,concrete,STONE)
    m.box(x,4.698,z,.567,.088,.547,pale,STONE)
    m.box(x,7.108,z,.251,4.891,.242,0xa39e94,STEEL)
    if(detail){
      m.box(x,4.777,z,.299,.156,.282,0x69655d,STEEL)
      m.box(x,9.326,z,.429,.341,.318,0x918d82,STEEL)
    }
  }
  for(const s of [-1,1]){
    m.tube([3.227,5.229,214.99+s*.891],[3.227,9.287,214.99-s*.87],.047,.047,0xbdb6a9,6,STEEL)
  }
  if(!l.joints?.some(j=>j.peer.b.ref==='E2'))m.box(end,Y(end)+1.749,214.992,.211,3.98,2.547,brown,BRICK)
}

function summit(m:Batch,detail:boolean){
  const plated:Ring=physics.outline(2)
  m.slab(plated,15.032,0xa4a099,ROOF,[physics.outline(4)])
  m.slab(physics.outline(4),18.156,0xaba9a2,ROOF)
  const lower=physics.outline(1)
  m.slab(lower.slice(3,19),8.191,0x8f8e89,ROOF)
  m.box(-58.815,6.402,189.425,12.579,.135,5.414,0x9e9e99,ROOF)
  m.box(-14.943,7.181,201.349,3.754,.18,25.377,0x999891,ROOF)
  m.box(-9.842,6.412,127.621,13.902,.126,18.733,0xa5a29b,ROOF)
  m.box(-13.83,6.922,144.227,5.873,.177,14.584,0xa4a196,ROOF)
  m.box(-13.395,6.908,177.838,6.794,.192,7.634,0x99998f,ROOF)
  m.box(-6.643,7.741,175.971,6.818,.151,11.284,0xa4a39f,ROOF)
  const plant=(x:number,z:number,w:number,d:number,y:number,face=false)=>{
    const b=14.942
    m.box(x,(y+b)*.5,z,w,y-b,d,face?brown:0x908f88,face?BRICK:STEEL)
    m.box(x,y-.041,z,w+.136,.118,d+.132,0x939088,ROOF)
    if(!detail)return
    for(const s of [-1,1]){
      m.box(x,(b+y)/2,z+s*d/2,w*.773,(y-b)*.583,.073,0x5e6162,STEEL)
      for(let t=b+(y-b)*.226;t<y-(y-b)*.21;t+=.198)
        m.box(x,t,z+s*d/2,w*.802,.033,.106,0x999996,STEEL)
    }
  }
  // The ventilation deck over the E2 junction reaches both outer
  // walls. Five pairs of shorter roof fans flank the raised masonry.
  plant(-7.461,209.121,11.162,10.426,18.932,true)
  for(const z of [193.555,196.025,198.514])for(const x of [-8.311,-5.784])
    plant(x,z,2.257,1.838,16.114)
  for(const z of [217.538,220.064])for(const x of [-9.031,-6.658])
    plant(x,z,2.207,1.803,16.017)
  plant(-33.433,168.38,4.394,8.392,17.832)
  plant(-29.614,169.789,3.044,5.734,16.478)
  for(const z of [165.643,168.027,172.018])plant(-33.131,z,4.662,1.677,18.961)
  plant(-25.823,174.829,3.088,3.657,16.571)
  plant(-21.129,172.134,4.751,8.27,18.967,true)
  plant(-21.637,174.951,3.889,3.215,19.26)
  if(detail){
    for(const e of edgeFrame(physics.outline(4))){
      m.box(e.x,18.232,e.z,e.length,.18,.254,concrete,STONE,e.yaw)
    }
    for(const x of [-11.19,-8.466,-6.756]){
      m.box(x,18.953,214.294,1.512,.371,2.233,concrete,STEEL)
      m.box(x,19.148,214.294,1.48,.071,2.219,iron,STEEL)
    }
  }
}

function dome(m:Batch,x:number,y:number,z:number,r:number,h:number,detail:boolean,entry=false){
  const n=detail?44:16,k=detail?11:6
  const shell=(i:number,j:number):V=>{
    const a=(i-.5)*2*pi/n,b=j*half/k
    return [x+Math.sin(a)*r*Math.cos(b),y+h+r*Math.sin(b),z+Math.cos(a)*r*Math.cos(b)]
  }
  for(let i=0;i<n;i++){
    const p=shell(i,0),q=shell(i+1,0),key=Math.min(i,n-i)*2*pi/n
    const gap=entry&&key<.293
    const a:V=[p[0],y,p[2]],b:V=[q[0],y,q[2]]
    if(!gap){
      m.quad(a,b,q,p,0xcac8c2,STEEL)
      if(detail){
        m.tube(a,p,.019,.019,pale,5,STEEL)
        m.tube(p,q,.045,.045,iron,5,STEEL)
      }
    }
    for(let j=0;j<k;j++){
      const l=shell(i,j),t=shell(i+1,j),u=shell(i+1,j+1),v=shell(i,j+1)
      if(!entry||Math.abs((l[0]+t[0])/2-x)>.483||l[2]>z)m.quad(l,t,u,v,0xd3d3d2,STEEL)
      if(detail&&i%2===0&&(!entry||Math.abs(l[0]-x)>.478||l[2]>z))m.tube(l,v,.027,.027,0xb8b8bc,5,STEEL)
    }
  }
  if(entry){
    for(const s of [-1,1]){
      m.box(x+s*.753,y+1.121,z+r,.135,2.242,.712,light,STEEL)
      m.box(x+s*r,y+h+.104,z,.235,.273,.923,iron,STEEL)
    }
    m.box(x,y+2.37,z+r,1.626,.247,.681,0xc6c5c0,STEEL)
    const point=(s:number,i:number):V=>[x+s*.559,y+h+Math.sin(pi*i/24)*(r+.027),z+Math.cos(pi*i/24)*(r+.027)]
    for(let i=0;i<24;i++){
      if(i<11)m.quad(point(-1,i),point(1,i),point(1,i+1),point(-1,i+1),0xbdbec0,STEEL)
      for(const s of [-1,1])m.tube(point(s,i),point(s,i+1),.057,.057,iron,6,STEEL)
    }
  }
}
export function physicsSkin(m:Batch,g:Batch,l:Layout,plan:Plan,detail:boolean){
  m.frame(l.origin[0],0,l.origin[1],l.yaw,()=>{
    for(const n of [1,2,3,4])
      for(const e of edgeFrame(physics.outline(n)))front(m,g,l,plan,e,n,detail)
    portico(m,detail)
    doorCanopy(m,g,detail)
    service(m,detail)
    pass(m,g,l,detail)
    summit(m,detail)
    dome(m,domeCentre[0],h(4)+roofLift,domeCentre[1],2.103,2.486,detail,true)
    dome(m,-27.36,15.053,223.583,1.281,.821,detail)
  })
}
