import {aperture} from './aperture.ts'
import {pi,ivory,ink,half} from './furniture.ts'
import {boxRing,local,distSq,type Pt} from './geo.ts'
import type {Graphics} from './graphics.ts'
import {edgeFrame,type Edge,type Layout} from './layout.ts'
import {mcWell,mcCourt,mcSpan,mathWorld,mathLocal,mcHeights,mcOrigin,mcYaw,mcMiddle,mcThird} from './math-plan.ts'
import {approaches,stairRails} from './math-steps.ts'
import {Batch,GLASS,STEEL,STONE,ROOF,LIGHT,PAINT,BRICK,type V} from './mesh.ts'
import type {Physics} from './physics.ts'

const form=67,concrete=0xb6afa1,pillar=0xbeb9ab,bronze=0x49433d
const glazing=0x6f8185
const weather=0xa59d8d
const columns:Pt[]=[]
for(const s of [-1,1])for(let i=0;i<7;i++)columns.push([s<0?-28.48:28.328,-24.306+5.939*i])
export const mathFacade={soffit:14.327,ribbonEnd:39.696,
  upperRows:[[16.236,18.071],[19.809,21.726]],tie:[-35.229,24.259,17.87]}
const raises=[
  [-35.041,-28.587,14.599,20.814,28.083],[-30.754,-19.94,20.302,25.299,27.166],
  [28.577,36.023,-34.032,-27.77,28.084],[-29.505,-16.908,-38.411,-33.547,27.155],
  [19.858,29.127,21.809,26.917,27.158],[17.261,21.34,19.778,26.921,27.146],
  [20.551,31.879,-38.379,-33.469,27.145],[-16.965,-12.41,29.731,32.369,23.655]
]
const decks=[
  [-30.255,-24.192,-29.054,14.634],[24.072,30.091,-27.766,17.774],
  [-24.391,-20.452,25.298,42.327],[-20.452,20.534,41.961,42.327],
  [20.534,24.243,26.942,42.327],
  [-26.893,26.639,-45.112,-43.42],[-26.863,-23.766,-43.398,-38.351],
  [23.831,26.618,-43.403,-38.351]
]
function frames(m:Batch,g:Batch,e:Edge,i:number,y:number,h:number,floor:number,near:boolean){
  const w=e.length,tall=floor>4
  const front=tall?i===0||i===1||i===18||i===37:i===1||i===21||i===40||i===41
  const closed=tall?!front&&i!==7&&i!==27:(!front&&i!==10&&i!==30)||i===1&&(floor===1||floor===4)||i===40&&floor===1
  const low=!tall&&!front,opening=e.door&&floor===1
  const ledge=floor===2&&i===1
  const wall=closed||tall?concrete:low?0xa79683:0xbaafa0
  const kind=closed||tall?form:low?BRICK:STONE
  const panel=(x:number,v:number,a:number,d:number,b=.071)=>{
    m.box(x,v,b*.1,a,d,b*2,wall,kind)
  }
  if(closed||w<2.579){
    panel(0,y+h*.5,w+.023,h+.014,tall?.14:.106)
    if(near&&w>.375)m.face(0,y+.021,.162,w,.015,0x6e6963,STEEL)
    return
  }
  const start=-w/2
  const margin=tall?(i===37?42.327-mathFacade.ribbonEnd:1.824):low?.104:front?.617:.691
  const available=w-margin*2
  const sill=ledge?1.851:tall?mathFacade.upperRows[floor-5][0]-y:floor===1?.642:.846
  const lintel=tall?mathFacade.upperRows[floor-5][1]-y:ledge?3.198:floor===3&&i===1?2.536:2.743
  const n=Math.max(1,Math.round(available/(tall?1.545:low?1.529:1.478)))
  const pane=available/n
  if(available<=1.39){panel(0,y+h*.5,w+.011,h);return}
  panel(0,y+sill*.5,w+.022,sill,tall?.148:.156)
  panel(0,y+(h+lintel)*.5,w+.02,h-lintel,tall?.148:.121)
  for(const s of [-1,1])panel(s*(w-margin)*.5,y+(sill+lintel)/2,margin+.012,lintel-sill+.017,.149)
  const a=y+sill,b=y+lintel,L=b-a
  for(let k=0;k<n;k++){
    const x=start+margin+(k+.5)*pane
    const u=(19*floor+23*i+k)*1.613
    const bright=tall&&((k*13+i*17+floor)%11)<8
    const c=bright?0xdcded9:glazing
    m.face(x,(a+b)/2,-.013,pane+.002,L,c,bright?68:GLASS,0,[u,.26,u+1.61,3.624])
    if(!near)continue
    const [cx,cy,cz]=m.world(x,(a+b)/2,-.015)
    g.face(cx,cy,cz,pane,L,0x89abaf,0,e.yaw)
    if(bright&&k%4===1)m.box(x,b-.172,-.092,pane-.059,.343,.027,0xd2d2c7,68)
    const left=x-pane*.5
    m.box(left,(a+b)/2,.027,.069,L,.151,bronze,STEEL)
    if(tall){
      m.box(left,(a+b)/2,.162,.186,L+.059,.496,0xc3c0b8,form)
      m.box(left-.119,(a+b)/2,.064,.035,L,.211,0x777a78,STEEL)
    }else if(!front&&k%4===0)m.box(left,(a+b)/2,.048,.248,L,.391,wall,kind)
    if(low)m.box(x,b-.316,.04,pane,.051,.083,bronze,STEEL)
  }
  const louvre=tall?.502:.351
  for(const cut of [a,b])m.box(0,cut,louvre*.23,available+.179,.065,louvre,bronze,STEEL)
  if(!near)return
  m.box(0,y+.014,.149,w,.024,.039,0x948f85,STEEL)
  if(i===1&&floor===3){
    m.box(0,y+3.046,.861,w+.058,1.013,1.518,weather,form)
    m.box(0,y+2.585,1.606,w,.086,.054,0x645b52,STEEL)
  }
  if(ledge){
    m.box(0,y+.874,.726,w+.147,1.717,1.559,pillar,form)
    m.box(0,y+1.776,.768,w+.168,.103,1.612,0xc1bbae,form)
    m.box(0,y-.065,.774,w+.13,.076,1.49,0x6b6255,form)
  }
  if(opening)m.box(0,y+3.23,.14,w,.337,.074,0x918a7c,form)
}
function roof(m:Batch,l:Layout,near:boolean){
  const outer=l.b.survey!.map(p=>mathLocal(...p))
  const h=mcHeights[7]
  const court=boxRing(...mcCourt,mcSpan,mcSpan,0)
  const north=boxRing(...mcWell,10.063,10.132,0)
  const sky=boxRing(0,30.677,34.814,2.42,0)
  m.slab(outer,h,0x7d7972,ROOF,[court,north,sky])
  m.box(mcWell[0],20.877,mcWell[1],10.154,.127,10.25,0xe3e5da,GLASS)
  m.box(0,19.548,30.677,34.866,.165,2.53,0x8f9697,GLASS)
  for(const [x,z,w,d,bottom] of [[...mcWell,10.063,10.132,20.891],[0,30.677,34.806,2.437,19.568],[...mcCourt,mcSpan,mcSpan,h-.148]]){
    for(const s of [-1,1]){
      m.box(x+s*w/2,(bottom+h)*.5+.115,z,.107,h-bottom+.23,d+.105,concrete,form)
      m.box(x,(bottom+h)*.5+.115,z+s*d/2,w+.12,h-bottom+.23,.091,concrete,form)
    }
  }
  for(const e of edgeFrame(outer))m.box(e.x,h+.153,e.z,e.length+.137,.317,.178,0x989389,form,e.yaw)
  for(const [left,right,a,b,v] of raises){
    const x=(left+right)/2,z=(a+b)/2,w=right-left,d=b-a
    m.box(x,(v+h)/2,z,w,v-h+.083,d,concrete,form)
    m.box(x,v,z,w+.066,.082,d+.039,0xdedbd0,STEEL)
    m.horizontal(x,v+.052,z,w-.236,d-.249,0x7a7772,ROOF)
  }
  const rail=(a:number,b:number,c:number,d:number,y:number,v:number)=>{
    const x=(a+b)*.5,z=(c+d)*.5,h=v-y
    for(const s of [-1,1]){
      m.box(x,y+h*.5,s<0?c:d,b-a+.157,h,.145,pillar,form)
      m.box(s<0?a:b,y+h*.5,z,.145,h,d-c+.018,pillar,form)
      m.box(x,v,s<0?c:d,b-a+.166,.053,.206,0xd6d3cd,STEEL)
      m.box(s<0?a:b,v,z,.206,.053,d-c+.171,0xd6d3cd,STEEL)
    }
  }
  for(const [a,b,c,d,v] of raises)if(v>27)rail(a,b,c,d,v,v>28?v+.662:v+.195)
  rail(-36.662,-31.96,21.65,25.191,h,25.027)
  rail(31.925,37.248,-38.448,-34.775,h,25.033)
  rail(-30.639,-26.565,-32.551,-29.032,h,25.022)
  rail(26.679,30.445,17.267,21.123,h,25.013)
  for(const x of [-17.839,17.749])for(const z of [-24.301,11.307]){
    m.box(x,25.426,z,12.705,4.117,12.714,concrete,form)
    m.box(x,27.606,z,13.273,.329,13.063,0xd1cfc6,STEEL)
    m.horizontal(x,27.78,z,12.534,12.342,0x777675,ROOF)
    if(!near)continue
    for(const side of [-1,1]){
      m.box(x+side*6.373,25.425,z,.087,2.968,6.823,0x62655e,STEEL)
      for(let n=0;n<14;n++)m.box(x+side*6.428,24.051+.214*n,z,.096,.064,6.842,0x7b817d,STEEL)
      m.post(x-2.19*side,27.797,z-3.711,.449,.26,0x504e49,12)
      m.post(x-2.19*side,28.237,z-3.711,.046,.364,0xbbb9b4,12)
    }
  }
  for(let j=0;j<5;j++){
    const x=7.331+j*2.099
    m.box(x,24.108,-36.211,1.965,1.59,6.793,0xc5bfb0,STEEL)
    if(near)for(let k=0;k<3;k++){
      m.post(x,24.893,-38.335+k*2.164,.148,.748,0x575451,12)
      m.post(x,25.037,-38.335+k*2.164,.048,.547,0x99958d,12)
    }
  }
  if(!near)return
  for(let j=0;j<=16;j++)m.box((j-8)*2.16,19.691,30.677,.059,.213,2.449,0x585e60,STEEL)
}
function pinkTie(m:Batch,near:boolean){
  const [x,y,z]=mathFacade.tie
  m.frame(x,y,z,-half,()=>{
    const count=near?16:4
    const folds=(x:number,t:number)=>.107+.066*Math.sin(x*12+2*t)+Math.sin(t*pi)*.105
    const lines=[[0,1.057],[-1.117,.607],[-1.543,.663],[-10.646,1.528],[-12.192,0]]
    for(let n=0;n<lines.length-1;n++){
      const at=(i:number,x:number):V=>{
        const [h,d]=lines[i]
        return [x*d,h,folds(x,h/12.192)+(i<=1?.141:0)]
      }
      for(let j=0;j<count;j++){
        const x=j*2/count-1,y=x+2/count
        m.quad(at(n,x),at(n+1,x),at(n+1,y),at(n,y),n===0?0xd65585:0xef689d,PAINT)
      }
    }
    m.box(0,.026,.062,2.168,.065,.135,bronze,STEEL)
    for(let i=-1;i<=1;i++)m.tube([i*.99,0,.103],[i*1.248,4.487,-.167],.014,.014,bronze,5,STEEL)
  })
}
function approach(m:Batch,near:boolean){
  const top=mcHeights[5]
  for(const [x,z] of columns){
    m.box(x,top/2,z,.815,top,.773,pillar,form)
    m.box(x,top-.83,z,1.093,1.641,.982,pillar,form)
    if(!near)continue
    for(const y of [4.013,7.946,11.84,13.98])m.box(x,y,z,.831,.017,.788,0x797567,STEEL)
    m.box(x+(x>0?-2.143:2.143),top-.54,z,4.924,.727,.662,weather,form)
  }
  const soffit=mathFacade.soffit
  for(const [a,b,c,d] of decks)m.box((a+b)/2,(soffit+top)*.5,(c+d)/2,b-a,top-soffit,d-c,pillar,form)
  for(let j=0;j<25;j++){
    const x=(j-12)*1.664
    m.box(x,14.745,42.421,.194,1.984,1.073,pillar,form)
    if(near)m.box(x,14.222,42.968,.153,.321,.046,0x76716a,STEEL)
  }
  m.box(0,13.473,42.293,40.21,3.616,.749,weather,form)
  for(const [u,v,w,d] of [[-19.894,30.21,1.108,9.826],[-16.984,38.53,6.929,6.846],[2.854,41.583,32.755,.744],[19.879,33.684,1.299,16.542]]){
    m.box(u,mcHeights[3]-.136,v,w,.272,d,concrete,form)
  }
  m.box(-24.475,mcHeights[3]-.135,26.957,8.055,.273,3.326,concrete,form)
  m.box(-24.475,mcHeights[4]-.032,26.957,8.055,.109,3.326,weather,ROOF)
  approaches(m,near)
  pinkTie(m,near)
}
export function mathSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const base=l.b.base
  m.frame(mcOrigin[0],base,mcOrigin[1],mcYaw,()=>{
    approach(m,near)
    roof(m,l,near)
  })
  const middle=edgeFrame(mcMiddle.map(p=>mathWorld(...p)))
  const lobby=edgeFrame(mcThird.map(p=>mathWorld(...p)))
  const doors=l.edges.flatMap(e=>[e.link,e.upperLink])
  const bands=[l.edges,lobby,middle,edgeFrame(l.b.survey!)]
  for(const [j,edges] of bands.entries()){
    const lo=[1,3,4,5][j],hi=[2,3,4,6][j]
    for(const [i,e] of edges.entries()){
      const start=m.indices.length,clear=g.indices.length
      m.frame(e.x,base,e.z,e.yaw,()=>{
        if(!j)m.face(0,-2.044,0,e.length+.015,4.122,weather,STONE)
        for(let n=lo;n<=hi;n++)frames(m,g,e,i,mcHeights[n],mcHeights[n+1]-mcHeights[n],n,near)
      })
      // The south lecture halls cantilever over the two stair approaches.
      // Only the bridges pierce the middle plate. The outer doors are below.
      const gates=doors.filter(p=>p&&p.level>=lo&&p.level<=hi&&distSq(p.x,p.z,e.a,e.b)<.003)
      for(const p of [e.door?{...e.door,y:base}:undefined,...gates])if(p){
        aperture(m,start,p,1.039)
        aperture(g,clear,p,.188)
        if(!near)continue
        if('level'in p&&p.level===3)continue
        m.frame(p.x,p.y,p.z,p.yaw,()=>{
          gfx.poster.sign(m,'MC',p.w*.5+.371,1.874,.276,.484,.789,0,0x212022,ivory)
          m.box(p.w*.5+.371,1.874,.212,.509,.819,.096,ink)
          m.box(0,2.921,.145,p.w+.316,.204,.557,0x3a3836,STEEL)
          m.box(0,2.857,.349,p.w-.167,.084,.051,0xffefce,LIGHT)
        })
      }
    }
  }
}
export function mathEntrance(phy:Physics){
  for(const [x,z] of columns)phy.outdoor.box(...mathWorld(x,z),.773,.904,mcYaw,1.09,14.512)
  stairRails(phy)
}
