import {swimplexRoofs} from './city-wmrc-vault.ts'
import {recreationPlazas} from './city-wmrc-forecourt.ts'
import {flags as fly} from './west-flags.ts'
import {wmrcPublic,wmrcOrigin,wmrcYaw,wmrcWorld,wmrcLocal,wmrcDeck,wpavId,wmrcRing,wpavRing,wmrcBase,wpavUpper,arenaTop,eastArc,westArc} from './city-wmrc-plan.ts'
import {local,segments,type Ring,type Pt} from './geo.ts'
import {GLASS,STEEL,SLATS,ROOF,STONE,PLASTER,LIGHT,WOOD,type Batch} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import type {Edge,Layout} from './layout.ts'
import type {CampusProps} from './site.ts'

const zinc=0xbabfc0,graphite=0x3c4145,ivory=0xdededa,bronze=0x49494a,wet=0x3d636c,light=0xfff3d8
const pi=Math.PI,half=pi*.5,fascia=0xb8ae9f,porcelain=0xe3e5e4
const W=wmrcDeck-wmrcBase
const pavilionPosts:Pt[]=[[-6.651,96.333],[-1.151,96.333],[-6.651,101.357],[-1.151,101.357]]
const flags:Pt[]=[[130.59,77.253],[130.59,83.841],[130.59,88.695]]
const bollards:Pt[]=[[132.976,80.524],[132.976,84.31],[131.662,88.331],[45.573,81.488],[45.573,88.91]]
class Envelope {
  m:Batch
  glass:Batch
  near:boolean
  l:Layout
  gfx:Graphics
  constructor(m:Batch,glass:Batch,l:Layout,gfx:Graphics,near:boolean){this.m=m;this.glass=glass;this.l=l;this.gfx=gfx;this.near=near}
  frame(x:number,z:number,yaw:number,draw:()=>void){
    this.m.frame(x,0,z,yaw,()=>this.glass.frame(x,0,z,yaw,draw))
  }
  // Glazing has a corresponding inside view. A small transom is left
  // above each of the independent doorways.
  strip(x:number,w:number,y:number,h:number,frame=graphite,pitch=1.71,rails:number[]=[],tint=0x9eafae){
    if(w<.02||h<.03)return
    const m=this.m,n=Math.max(1,Math.round(w/pitch))
    if(this.near)this.glass.face(x,y+h*.5,0,w,h,tint)
    else m.face(x,y+h*.5,0,w,h,wet,GLASS)
    for(let i=0;i<=n;i++)m.box(x-w/2+i*w/n,y+h*.5,0,.077,h+.028,.166,frame,STEEL)
    for(const sy of [y,...rails,y+h])if(sy>=y&&sy<=y+h)m.box(x,sy,0,w,.08,.173,frame,STEEL)
    if(this.near)for(let i=0;i<n;i++)m.box(x+(i+.5-n/2)*w/n,y+h-.076,-.102,w/n-.018,.081,.014,0x687477,STEEL)
  }
  // Main and bridge openings can occur in the same bay.
  cuts(e:Edge,fn:(u:number,w:number,y:number,h:number)=>void,y:number,top:number){
    const door=y>2?e.link:e.door
    if(!door)return fn(0,e.length,y,top-y)
    const x=door.t-e.length/2,left=door.t-door.w/2,right=e.length-door.t-door.w/2
    fn(-e.length/2+left/2,left,y,top-y)
    fn(e.length/2-right/2,right,y,top-y)
    const header=y+(door.height??2.768)+.059
    if(header<top)fn(x,door.w,header,top-header)
    this.m.box(x,header-.047,0,door.w+.104,.094,.228,bronze,STEEL)
    for(const side of [-1,1])this.m.box(x+side*(door.w/2+.043),(y+header)/2,0,.088,header-y,.233,bronze,STEEL)
  }
  edge(e:Edge,draw:(x:number,z:number,w:number)=>void){
    const [x,z]=wmrcLocal(e.x,e.z)
    this.frame(x,z,e.yaw-wmrcYaw,()=>draw(x,z,e.length))
  }
}

function photovoltaic(m:Batch,x:number,z:number,w:number,d:number){
  const rows=Math.max(1,Math.round(d/3.155)),cols=Math.max(1,Math.round(w/1.223)),dx=w/cols,dz=d/rows
  for(let j=0;j<rows;j++)m.frame(x,0,z+(j+.5-rows/2)*dz,0,()=>{
    m.box(0,0,0,w,.072,1.867,0x35424d,STEEL)
    for(let i=0;i<cols;i++){
      const l=-w/2+dx*i+.016,r=l+dx-.032
      m.quad([l,.175,.92],[r,.175,.92],[r,.55,-.92],[l,.55,-.92],0x526374,STEEL)
    }
    for(const i of [-1,0,1])m.box((w*.5-.136)*i,.231,-.82,.095,.508,.094,zinc,STEEL)
  })
}
function trim(m:Batch,x:number,z:number,w:number,d:number,y:number,t=.215,col=ivory){
  m.box(x,y-.158,z,w,.275,d,0xc5c4bf,ROOF)
  for(const s of [-1,1]){
    m.box(x+s*w/2,y+.037,z,t,.413,d+t,col,STEEL)
    m.box(x,y+.037,z+s*d/2,w,.413,t,col,STEEL)
  }
}
function mainWall(s:Envelope,e:Edge){
  const {m,near}=s
  s.edge(e,(x,z,w)=>{
    const pool=z<70.014
    const arena=z>98.35&&x<116.2
    const upper=wmrcDeck-s.l.b.base
    const vestibule=x>121.95&&x<122.33&&z>76&&z<87.1
    const civic=x>=119.32&&x<134.24&&z>=70.01&&z<105.12
    const west=x>52.37&&x<52.62&&z>79&&z<91
    const top=pool?(x>105.22?8.032:x<53.71?(x<44.714?7.051:5.092):z<38.561?8.344:7.411):
      civic?7.4:arena?(z>182.264||x<49||x>112.4?8.25:10.338):x>124.88&&z<139?9.89:x>117.94?5.012:upper+4.204
    m.box(0,-1.54,0,w+.037,3.102,.229,0x96928e,STONE)
    if(civic||west||vestibule){
      if(e.door){
        s.cuts(e,(u,a,y,h)=>s.strip(u,a,y,h,bronze,1.73,[2.331]),0,upper)
        if(e.link)s.cuts(e,(u,a,y,h)=>m.box(u,y+h/2,0,a+.01,h,.222,zinc,STEEL),upper,top)
        else s.strip(0,w,upper,top-upper,bronze,1.73,[5.937])
      }else{
        s.strip(0,w,.197,top-.197,bronze,1.974,[2.348,3.333,4.386,5.937])
        m.box(0,.102,0,w,.218,.188,fascia,STONE)
      }
      m.box(0,top+.091,0,w+.111,.342,.259,graphite,STEEL)
      if(near&&z>87)m.box(0,2.279,.103,w+.01,.037,.095,0xc7c8bf,STEEL)
      return
    }
    if(arena){
      const outbuilding=z>182.24||x<49||x>112.39
      const end=z>181.997
      const at=end?8.413:6.748
      if(outbuilding){
        m.box(0,top/2,0,w+.084,top,.276,0xbab7af,STONE)
        m.box(0,4.27,.113,w,.271,.134,0x7e8683,STEEL)
        m.box(0,top-.341,.133,w,.34,.134,0x898e8d,SLATS)
      }else{
        m.box(0,2.668,0,w+.054,5.338,.254,fascia,STONE)
        s.strip(0,w,5.342,at-5.342,0x495a59,2.792,[],0x88aca9)
        m.box(0,(top+at)/2,0,w+.038,top-at,.214,ivory,STEEL)
        m.box(0,5.256,.134,w,.102,.104,graphite,STEEL)
        m.box(0,top-.17,.133,w,.286,.203,graphite,STEEL)
        if(near)for(let j=0;j<w-1.54;j+=3.026)m.box(j+1.516-w*.5,(top+at)/2,.112,.057,top-at,.059,0xb7b9b3,STEEL)
      }
      return
    }
    const gym=x>124.842&&z>=105.187&&z<139.498
    if(gym){
      s.strip(0,w,.201,2.772,graphite,1.961,[2.282])
      m.box(0,.078,0,w+.03,.187,.228,graphite,STEEL)
      m.box(0,5.516,0,w+.021,5.093,.231,0xc1c3c3,STEEL)
      s.strip(0,w,8.032,1.791,graphite,2.317)
      m.box(0,top-.046,0,w+.074,.127,.281,0x4e5356,STEEL)
      if(near)for(let u=.3;u<w;u+=1.209)m.box(u-w*.5,5.518,.123,.019,5.074,.018,0x889092,STEEL)
      return
    }
    const poolWindow=pool&&(x<44.739||x>54.2&&x<105&&z<39.22||x>116.82&&z<64)
    if(poolWindow){
      const low=x<44.739?.34:5.785,high=x<44.739?6.398:top-.719
      m.box(0,low/2,0,w+.03,low,.231,fascia,STONE)
      s.strip(0,w,low,high-low,bronze,1.898,x<44.739?[2.442,4.761]:[])
      m.box(0,(top+high)/2,0,w+.014,top-high,.249,ivory,STEEL)
      return
    }
    if(e.door){
      s.cuts(e,(u,a,y,h)=>m.box(u,y+h*.5,0,a+.014,h,.228,porcelain,STEEL),0,top)
    }else m.box(0,top/2,0,w+.035,top,.255,x>116.2?porcelain:fascia,x>116.2?STEEL:STONE)
    m.box(0,top-.081,.11,w+.027,.173,.124,graphite,STEEL)
    if(near&&w>4){
      m.box(0,top-2,.138,w,.308,.047,graphite,SLATS)
      for(let u=1.572;u<w;u+=1.572)m.box(u-w/2,top/2,.134,.018,top-.16,.014,0x797f80,STEEL)
    }
  })
}

// Laser profiles at 2 m intervals resolve the shallow barrel vault and
// its two low eaves. The north service mezzanine rises above the vault.
function arenaVault(s:Envelope){
  const {m,near}=s
  const n=near?34:14,start=93.215,end=183.129
  const run=64.043
  for(let i=0;i<n;i++){
    const x=48.46+i*run/n,t=x+run/n,y=arenaTop(x),h=arenaTop(t)
    m.quad([x,y,end],[t,h,end],[t,h,start],[x,y,start],0x999994,ROOF)
    m.quad([x,y-.254,start],[t,h-.254,start],[t,h-.254,end],[x,y-.254,end],0xd6d6cb,STEEL)
    for(const z of [end,start]){
      const lower=z===start?9.837:10.198
      m.quad([x,lower,z],[t,lower,z],[t,h,z],[x,y,z],0xd1d1c8,STEEL)
      m.quad([t,lower,z-.09],[x,lower,z-.09],[x,y-.18,z-.09],[t,h-.18,z-.09],0xd4d2ce,STEEL)
      m.tube([x,y,z],[t,h,z],.095,.095,graphite,5,STEEL,false)
    }
    if(near&&i>0)m.box(x,y+.017,(end+start)/2,.071,.057,end-start,0xb9b8b1,STEEL)
  }
  for(const x of [48.433,112.514]){
    m.box(x,10.291,(start+end)/2,.217,.259,end-start+.026,graphite,STEEL)
    m.box(x,10.062,(start+end)/2,.21,.226,end-start,0xc4c6be,STEEL)
  }
  for(const [x,z,w,d] of [[47.45,106.75,4.28,16.29],[114.2,106.75,4.14,16.29],
    [47.45,167.11,4.24,16.089],[114.2,167.11,4.14,16.089],[61.13,184.199,9.415,4.157],[100.38,184.19,9.38,4.164]]){
    trim(m,x,z,w,d,8.18,.137,zinc)
  }
  // Return the inside wall along the part now shared with the gym
  // addition. The original lower facade was removed at that level.
  s.frame(112.292,129.12,half,()=>{
    const w=28.587
    m.box(0,4.694,0,w,1.296,.254,fascia,STONE)
    s.strip(0,w,5.342,1.406,0x495a59,2.792,[],0x88aca9)
    m.box(0,8.522,0,w,3.55,.237,ivory,STEEL)
    m.box(0,5.256,.134,w,.102,.104,graphite,STEEL)
    m.box(0,9.972,.133,w,.286,.203,graphite,STEEL)
  })
  for(const x of [49.205,112.292]){
    for(const z of [106.495,167.037])m.box(x,9.007,z,.261,2.797,17.152,ivory,STEEL)
    m.box(x,9.132,178.999,.226,2.438,8.227,ivory,STEEL)
    m.box(x,8.688,95.911,.234,3.403,5.679,ivory,STEEL)
  }
  m.box(80.702,9.075,182.203,63.234,2.684,.254,ivory,STEEL)
  m.box(80.212,8.668,93.269,63.936,2.599,.258,ivory,STEEL)
  m.box(114.196,6.191,98.442,4.11,4.056,.23,ivory,STEEL)
  m.box(115.965,6.217,106.637,.24,4.088,16.444,ivory,STEEL)
  for(const [x,y,z,w,d] of [[100.25,4.7,184.461,6.137,1.4],[62.88,4.89,184.479,4.916,1.3]]){
    m.box(x,y,z+.61,w,1.05,d,zinc,STEEL)
    m.face(x,y,186.02,w-.186,.853,graphite,SLATS)
  }
}
function complexRoofs(s:Envelope){
  const {m,near}=s
  arenaVault(s)
  // Swimplex. The roof above the diving boards slopes toward the
  // spectators. The curved glazing encloses the separate swirl pool.
  trim(m,49.398,45.486,9.388,8.993,5.09,.15,zinc)
  trim(m,49.449,70.696,9.447,18.128,5.09,.15,zinc)
  const poolLip:Ring=[...westArc,[54.142,49.11],[54.142,62.731]]
  m.slab(poolLip,7.122,zinc,STEEL)
  m.slab(poolLip,6.955,porcelain,PLASTER,[],true)
  for(const [a,b,w,angle] of segments(westArc))m.box((a[0]+b[0])/2,7.126,(a[1]+b[1])/2,w+.043,.252,.204,graphite,STEEL,angle)
  for(const z of [49.784,62.059])m.box(49.462,6.018,z,9.438,2.171,.179,ivory,STEEL)
  swimplexRoofs(m,near)
  trim(m,111.471,55.602,13.113,29.394,7.913,.155,ivory)
  const lobby:Ring=[[104.715,70.014],[119.4,70.014],[120.746,73.872],[121.54,77.123],[122.192,77.123],[122.192,86.97],...eastArc,[134.03,105.358],[117.856,105.358],[117.856,99.18],[110.117,99.18],[104.715,92.36]]
  m.slab(lobby,7.46,zinc,ROOF)
  m.slab(lobby,7.293,0xd8d9d1,STEEL,[],true)
  for(const [a,b,w,angle] of segments(lobby,true))m.box((a[0]+b[0])/2,7.494,(a[1]+b[1])/2,w+.051,.183,.277,0x343e40,STEEL,angle)
  // The raised entrance fascia is visible across the turning circle.
  m.frame(102.879,0,84.436,half,()=>{
    // Flat light-coloured letters over the rising curved end wall.
    for(const [i,k] of ['WATERLOO','MEMORIAL','Recreation','Complex'].entries())s.gfx.poster.sign(m,k,-6.695,16.404-i*.687,.114,4.226,.68,0,porcelain,0x343632)
    s.gfx.poster.sign(m,'City of Waterloo',.49,15.37,.114,4.047,.872,0,porcelain,0x313b42)
  })
  trim(m,134.043,122.317,18.843,34.039,9.974,.195,graphite)
  trim(m,134.024,142.722,18.834,6.821,5.167,.176,porcelain)
  trim(m,120.26,124.188,9.572,37.902,5.167,.178,porcelain)
  trim(m,120.844,144.508,8.354,2.935,5.167,.178,porcelain)
  m.box(124.73,7.363,122.31,.212,4.947,33.999,ivory,STEEL)
  m.box(134.08,7.361,139.247,18.691,4.927,.217,ivory,STEEL)
  for(const x of [114.139,117.264])m.box(x,4.52,126.727,.331,.278,40.071,graphite,STEEL)
  m.box(117.171,7.221,102.181,2.129,.393,6.659,zinc,ROOF)
  m.box(114.142,4.428,132.777,4.947,.272,55.13,0xc5c7c1,ROOF)
  m.box(116.487,2.386,126.135,.25,4.78,39.623,porcelain,STEEL)
  if(near)m.frame(0,10.035,0,0,()=>photovoltaic(m,134.057,122.369,16.188,31.269))
}

function pavilion(s:Envelope){
  const {m,gfx,near}=s,H=wmrcDeck-s.l.b.base
  for(const e of s.l.edges)s.edge(e,(x,z,w)=>{
    m.box(0,-1.497,0,w+.033,3.014,.239,0x98978f,STONE)
    if(e.door){
      s.cuts(e,(u,w,y,h)=>s.strip(u,w,y,h,graphite,1.341,[2.299]),0,H)
      gfx.poster.sign(m,'C',0,2.64,.174,.348,.346,0,graphite,porcelain)
      return
    }
    const clear=z>93||z<66||x>22
    if(clear){
      const sill=z>93?.648:.334,head=z>93?2.816:3.524
      m.box(0,sill*.5,0,w+.009,sill,.229,porcelain,STEEL)
      s.strip(0,w,sill,head-sill,graphite,1.651,[],0x829891)
      m.box(0,(head+H)/2,0,w+.014,H-head,.213,porcelain,STEEL)
    }else m.box(0,H*.5,0,w+.042,H,.227,porcelain,STEEL)
  })
  // A perforated gold screen spans two storeys beside Entrance C.
  m.box(8.392,H-.021,98.052,6.431,2*H-.711,.106,0xb7904c,SLATS)
  for(const u of [5.177,11.601]){
    m.box(u,H-.034,98.045,.099,2*H-.466,.221,graphite,STEEL)
    m.box(u,H-.04,97.922,.073,2*H-.538,.311,0xaf843d,STEEL)
  }
  for(let i=0;i<6;i++){
    const x=5.7+1.075*i
    m.box(x,5.018,98.164,1.061,9.54,.044,i%2?0xdbad59:0xcf9f4c,SLATS)
    if(near)for(let j=0;j<7;j++)m.box(x,1.48+j*1.363,98.193,1.066,.018,.018,0xa37b3e,STEEL)
  }
  m.box(8.4,4.674,98.211,6.422,.091,.152,graphite,STEEL)
  for(const [a,b,w,angle] of segments(wpavUpper,true)){
    const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
    s.frame(x,z,angle,()=>{
      const top=9.867
      if(x>22.69){
        const centre=86.97-z
        for(const [lo,hi] of [[-w/2,centre-1.276],[centre+1.276,w/2]])m.box((lo+hi)/2,(H+top)/2,0,hi-lo,top-H,.235,porcelain,STEEL)
        m.box(centre,(top+H+2.935)/2,0,2.554,top-H-2.935,.234,porcelain,STEEL)
      }else if(z>94&&w>4.22||z<65&&w>4){
        const front=z>94.425,left=front&&x<6
        const inset=left?5.814:.509,right=left?.13:.642
        const glassX=(inset-right)/2
        s.strip(glassX,w-inset-right,H+.674,2.808,graphite,1.392,[],0x8aa09f)
        for(const [u,len] of [[(inset-w)/2,inset],[(w-right)/2,right]])m.box(u,H+2.059,0,len,2.826,.254,porcelain,STEEL)
        m.box(0,H+.317,0,w+.057,.709,.271,porcelain,STEEL)
        m.box(0,(top+H+3.473)/2,0,w+.035,top-H-3.473,.274,porcelain,STEEL)
        if(left){
          gfx.poster.sign(m,'Community Pavilion',-w/2+4.511,H+3.905,.163,7.136,.648,0,porcelain,graphite)
          m.box(-w/2+4.511,H+3.537,.178,7.121,.043,.038,0x5f605b,STEEL)
        }
      }else m.box(0,(top+H)/2,0,w+.073,top-H,.237,porcelain,STEEL)
      m.box(0,H-.063,0,w+.042,.13,.321,zinc,STEEL)
      m.box(0,top-.038,0,w+.054,.078,.302,graphite,STEEL)
      if(near)for(let i=1.294;i<w-.105;i+=1.294)m.box(i-w/2,9.263,.14,.014,1.147,.019,0xbdc3c4,STEEL)
    })
  }
  m.box(8.274,H-.21,96.323,6.339,.296,2.921,zinc,ROOF)
  m.box(-13.301,H-.23,81.971,5.531,.316,1.177,zinc,ROOF)
  m.slab(wpavUpper,H-.306,0xc4c6c2,STEEL,[],true)
  m.slab(wpavUpper,9.863,0xc4c5c1,ROOF)
  m.slab(wpavUpper,9.603,0xddddda,PLASTER,[],true)
  m.box(5.016,10.34,81.342,24.41,1.014,18.204,0xc1c4c3,SLATS)
  trim(m,5.016,81.342,24.64,18.522,10.817,.165,zinc)
  m.face(-1.397,10.36,90.494,5.705,.568,graphite,SLATS)
  if(near)m.frame(0,10.914,0,0,()=>photovoltaic(m,5.002,84.711,21.224,9.305))
  // The white porch overhang folds back to the lobby, lit from below.
  m.box(-1.404,3.882,98.293,12.688,.537,7.391,porcelain,STEEL)
  m.box(-1.446,3.588,98.345,12.415,.067,7.12,0xa57e51,WOOD)
  for(const [x,z] of pavilionPosts){
    m.box(x,1.693,z,.395,3.896,.411,porcelain,STEEL)
    m.box(x,.171,z,.438,.471,.461,0x93908a,STONE)
  }
  for(const x of [-5.131,-2.061,1.128,3.314])for(const z of [96.97,100.413])m.post(x,3.524,z,.049,.087,light,8,.09,LIGHT)
  if(near){
    for(let i=0;i<21;i++)m.box(-7.323+i*.593,3.558,98.364,.018,.018,7.031,0x8e613b,WOOD)
    for(const z of [95.003,97.497])m.box(5.062,1.202,z,.147,.216,.148,graphite,STEEL)
    m.box(.364,.057,96.112,6.279,.027,.347,0xc0a366,STEEL)
  }
}
function entrancePlaza(s:Envelope){
  const {m,gfx,near}=s
  m.box(124.61,3.356,82.093,5.435,.381,15.222,porcelain,STEEL)
  m.box(124.561,3.13,82.139,5.271,.092,15.041,0xbcb9b2,STEEL)
  for(const z of [76.358,79.141,82.039,84.857,87.819]){
    m.box(124.543,3.056,z,2.514,.077,.106,light,LIGHT)
    m.box(124.434,3.448,z,5.367,.342,.103,zinc,STEEL)
  }
  for(const [i,[x,z]] of flags.entries()){
    m.post(x,-.527,z,9.872,.089,zinc,10,.063,STEEL)
    m.post(x,9.318,z,.149,.086,0xcda469,9,.069,STEEL)
    m.post(x,-.181,z,.38,.218,fascia,12,.243,STONE)
    if(near){
      m.tube([x+.081,.944,z],[x+.081,9.111,z],.011,.011,bronze,4,STEEL)
      m.box(x+.081,1.319,z,.089,.31,.169,0x686968,STEEL)
    }
  }
  for(const [x,z] of bollards){
    m.post(x,-.329,z,1.111,.109,graphite,11,.109,STEEL)
    m.post(x,.736,z,.14,.108,light,11,.108,LIGHT)
    m.post(x,.873,z,.046,.106,graphite,11,.099,STEEL)
  }
  for(const [x,z,angle,code] of [[122.192,82.065,half,'A'],[52.495,82.171,-half,'B'],[122.993,146.018,0,'D']] as const){
    s.frame(x,z,angle,()=>{
      gfx.poster.sign(m,'101',-.597,2.701,.157,.733,.376,0,graphite,porcelain)
      gfx.poster.sign(m,code,.601,2.695,.157,.432,.441,0,graphite,porcelain)
      gfx.poster.sign(m,'EXIT',0,2.668,-.128,.828,.271,pi,0x206646,0xf2f0e8)
      m.box(0,.009,1.083,2.344,.016,.38,0xd0ac64,STEEL)
    })
  }
  // Solar shade and prefinished truss cladding down the south side of
  // the Promenade. The north glazing remains open to the playing fields.
  if(near){
    const len=52.495-22.741
    for(let k=0;k<10;k++){
      const a=22.741+k*len/10,b=a+len/10
      m.box((a+b)*.5,W+1.504,89.084,len/10-1.062,3.727,.15,porcelain,STEEL)
      const y=k%2?W:W+2.943,t=k%2?W+2.943:W
      for(const z of [85.125,88.817])m.tube([a,y,z],[b,t,z],.158,.158,porcelain,4,STEEL)
    }
    for(const y of [W-.231,W+3.024])m.box(37.619,y,89.08,len,.505,.216,porcelain,STEEL)
  }
}

export function wmrcSkin(m:Batch,glass:Batch,l:Layout,gfx:Graphics,near:boolean){
  const {base,id}=l.b
  const [x,z]=wmrcOrigin
  m.frame(x,base,z,wmrcYaw,()=>glass.frame(x,base,z,wmrcYaw,()=>{
    const shell=new Envelope(m,glass,l,gfx,near)
    if(id===wpavId)pavilion(shell)
    else{
      for(const e of l.edges)mainWall(shell,e)
      complexRoofs(shell)
      entrancePlaza(shell)
    }
    if(!near)m.slab(id===wpavId?wpavRing:wmrcRing,-.029,0xb1a899,STONE)
  }))
}
export function wmrcSite(site:CampusProps){
  const l=site.plan.layouts.find(l=>wmrcPublic(l.b)&&l.b.id===wpavId)
  if(!l)return
  recreationPlazas(site)
  const out=site.physics.outdoor
  fly(site,wmrcWorld(130.59,82.474),wmrcBase,wmrcYaw,flags.map(([x,z],i)=>({
    x:x-130.59,y:9.179,z:z-82.474,design:([5,1,4] as const)[i],w:i===1?2.577:2.312,a:.923
  })),flags.map(([x,z])=>({x:x-130.59,z:z-82.474,base:-.527,h:9.872,r:.089,top:.063})))
  for(const p of pavilionPosts){
    const [x,z]=wmrcWorld(...p)
    out.box(x,z,.402,.422,wmrcYaw,l.b.base-.378,4.124)
    site.gfx.air?.add(x,l.b.base+3.54,z,5.903,.74,false)
  }
  for(const p of [...flags,...bollards]){
    const [x,z]=wmrcWorld(...p)
    const high=flags.includes(p)
    out.line([x,z],[x+.008,z],.112,wmrcBase-.443,wmrcBase+(high?9:.838),high)
    if(!high)site.gfx.air?.add(x,wmrcBase+.809,z,3.739,.544,false)
  }
  for(const z of [76.358,82.039,87.819]){
    const [x,t]=wmrcWorld(124.543,z)
    site.gfx.air?.add(x,wmrcBase+3.021,t,6.918,.74,false)
  }
}
