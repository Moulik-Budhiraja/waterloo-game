import {edgeFrame,type Layout} from './layout.ts'
import {openings} from './joints.ts'
import {along,distSq,type Ring} from './geo.ts'
import {marker} from './arts-skin.ts'
import {Batch,BRICK,GLASS,LIGHT,PAINT,ROOF,SLATS,STEEL,STONE,WOOD} from './mesh.ts'
import {ivory} from './furniture.ts'
import type {Graphics} from './graphics.ts'
import {optOrigin,optYaw,optLocal,optPlate,optSection,optGrade,optPiers} from './optometry-plan.ts'

const clay=0x895449,lintel=0x573b32,anodized=0xc7c6bc,grey=0x747a78,mullion=0x323b3f
const zinc=0x515858,reflection=0x769497,concrete=0xc4bdae,back=0x344549
type Context={m:Batch,g:Batch,near:boolean,gfx:Graphics}

function wall(ctx:Context,n:number,x:number,z:number,left:number,right:number,h:number){
  const {m,g,near}=ctx,u=(left+right)/2,w=right-left
  if(w<.007)return
  const modern=x>42.71&&z>=-15.154
  const entrance=z>25.971||z>24.301&&x< -7.32
  const louvre=z>51.252||x< -44.46&&z>30.29
  const screen=entrance&&!louvre&&z>31.43&&x>2.76
  const ribbon=n===3||z< -27.83
  const window=entrance&&!screen||modern||(!ribbon&&n<=2&&z>17.62&&x>10.2)
  const glass=window&&(entrance||!modern&&z>18.04)
  const frame=entrance?anodized:modern?mullion:lintel
  const exterior=entrance?0xa39e91:modern?n===2?0xd3d8cf:0x494f4c:clay
  const kind=entrance||modern?STEEL:BRICK
  const strip=(a:number,b:number,k:number,c:number,y0=0,d=.229)=>{
    if(b<=a)return
    if(near)m.box(u,(a+b)/2,y0,w+.025,b-a+.012,d,c,k)
    else m.face(u,(a+b)/2,y0+d*.5,w+.035,b-a+.026,c,k)
  }
  if(n===1)strip(-2.172,.02,STONE,0x8e8b80)
  if(n===4||w<.62||n===3&&z>12.76&&x<5.977){
    strip(0,h,kind,exterior)
    if(n===4)strip(h-.029,h+.292,STEEL,lintel,.03,.312)
    return
  }
  const lo=window?entrance?.086:modern?n===2?1.654:.203:.175:ribbon?1.096:.955
  const hi=window?h-(modern?.464:.216):ribbon?h-1.173:h-.729
  strip(0,lo,kind,exterior);strip(hi,h,kind,exterior)
  if(!near){
    strip(lo,hi,GLASS,window?reflection:back,.021,.07)
    return
  }
  if(!glass)strip(lo,hi,GLASS,window?0x577778:back,-.024,.079)
  const count=Math.max(1,Math.round(w/(entrance?1.561:modern?1.324:ribbon?1.417:1.238)))
  const bay=w/count
  for(let j=0;j<=count;j++){
    const a=left+j*bay
    const pier=!window&&!ribbon&&j%3===0
    m.box(a,(hi+lo)/2,.035,pier?.243:.069,hi-lo+.09,pier?.202:.132,pier?clay:frame,pier?BRICK:STEEL)
    if(j===count)continue
    if(glass)g.box(a+bay/2,(lo+hi)/2,.008,bay+.006,hi-lo+.036,.039,entrance?0x9ebabe:0x6e8f91,GLASS)
    if(entrance&&j%2===0)m.box(a,h*.5,.162,.109,h,.194,0xc6c9bf,STEEL)
  }
  if(window){
    m.box(u,hi,.071,w+.118,.078,.231,frame,STEEL)
    m.box(u,lo,.071,w+.118,.09,.226,frame,STEEL)
    if(hi-lo>2.3)m.box(u,hi-.598,.063,w,.068,.155,frame,STEEL)
  }else{
    strip(lo-.092,lo+.023,STEEL,lintel,.101,.14)
    strip(hi-.025,hi+.084,STEEL,lintel,.101,.14)
  }
  if(louvre){
    // The laminated horizontal fins are carried outside the continuous
    // glass wall, so they shade both the classroom and the corridor.
    for(let y=.31;y<h-.091;y+=.421){
      m.box(u,y,.326,w+.051,.048,.433,0xdadbd4,STEEL)
      m.box(u,y+.016,.546,w+.051,.081,.025,0xbbbfb5,STEEL)
    }
    for(let j=0;j<=count;j+=2)m.box(left+j*bay,h*.5,.544,.054,h+.155,.111,anodized,STEEL)
  }
}

function elevations(ctx:Context,l:Layout){
  const {m,g,gfx,near}=ctx
  for(let n=1;n<=4;n++){
    const p=optPlate(n),doors=openings(l,n)
    const y=optGrade+optSection[n-1],h=optSection[n]-optSection[n-1]
    for(const e of edgeFrame(p)){
      const gates=doors.filter(d=>distSq(...optLocal(d.x,d.z),e.a,e.b)<.003)
        .map(d=>({...d,t:along(...optLocal(d.x,d.z),e.a,e.b)*e.length})).sort((a,b)=>a.t-b.t)
      m.frame(e.a[0],y,e.a[1],e.yaw,()=>g.frame(e.a[0],y,e.a[1],e.yaw,()=>{
        let cursor=0
        for(const gate of gates){
          const x=gate.t,w=gate.w,v=gate.height??2.36
          wall(ctx,n,e.x,e.z,cursor,x-w*.5,h)
          m.box(x,(v+h)*.5,0,w+.063,h-v+.04,.227,mullion,STEEL)
          m.box(x,v+.312,.129,w+.042,.367,.024,0x78857f,GLASS)
          m.box(x,v+.532,.172,w+.114,.074,.147,anodized,STEEL)
          if(near){
            marker(m,gfx,'OPT','Optometry',x+w/2+.539,1.707,.236)
            m.box(x,v+.803,.491,w+.886,.146,1.121,anodized,STEEL)
            m.box(x,v+.716,.73,w-.19,.04,.074,0xfff4c5,LIGHT)
            gfx.poster.sign(m,n===2?'SCHOOL OF OPTOMETRY':e.x<24?'EYE OPENER CAFÉ':'OPTOMETRY',x,v+.326,.148,w-.05,.296,0,mullion,ivory)
          }
          cursor=x+w/2
        }
        wall(ctx,n,e.x,e.z,cursor,e.length,h)
      }))
    }
  }
}
const south:Ring=[[-48.899,24.496],[-7.266,24.496],[-7.266,25.787],[25.821,25.787],
  [25.821,32.389],[27.464,32.389],[27.464,52.902],[-44.927,52.902],[-44.927,30.247],[-48.899,30.247]]
const main:Ring=[[-7.226,-22.416],[-6.785,-23.514],[-5.691,-23.966],[41.102,-23.966],[42.189,-23.516],[42.59,-22.501],
  [42.59,24.214],[42.157,25.347],[41.028,25.814],[-5.691,25.814],[-6.751,25.361],[-7.226,24.208]]
const cap:Ring=[[14.16,-11.374],[21.239,-11.374],[30.061,-2.564],[30.061,4.382],[21.239,13.185],[14.16,13.185],[5.282,4.382],[5.282,-2.564]]
// The four short faces of the raised theatre roof terminate in round
// ventilation towers. The winter study-centre clerestory is a separate roof.
function roof(ctx:Context){
  const {m,near}=ctx
  const edge=(p:Ring,base:number,top:number,c:number,d:number,k:number)=>{
    for(const e of edgeFrame(p))m.box(e.x,(base+top)/2,e.z,e.length+.069,top-base,d,c,k,e.yaw)
  }
  m.slab(south,15.693,0x817f79,ROOF)
  edge(south,15.43,15.928,anodized,.289,STEEL)
  m.box(-29.236,16.067,27.316,39.23,.743,5.473,0xb2b2a8,STEEL)
  m.box(-29.236,16.483,27.316,39.531,.142,5.555,0x939893,ROOF)
  m.box(14.642,17.365,43.61,6.21,3.373,10.575,0xaca99e,SLATS)
  m.box(14.642,19.157,43.61,6.53,.29,10.849,0xa2a09a,ROOF)
  m.box(-30.195,17.393,42.949,20.346,3.406,15.371,0x557375,GLASS)
  m.box(-30.195,19.154,42.949,20.87,.248,15.71,0x84877e,ROOF)
  if(near){
    for(let i=0;i<=12;i++)for(const v of [35.197,50.717])m.box(-40.371+i*1.697,17.34,v,.076,3.645,.177,grey,STEEL)
    for(const v of [35.191,50.713])for(const y of [15.967,17.06,18.811])m.box(-30.202,y,v,20.426,.082,.203,grey,STEEL)
  }
  // Upper south and west corners of the bronze cube project beyond
  // the lower teaching floor. Close the soffits but keep the porch clear.
  for(const side of [
    [[-7.22,12.746],[-2.39,12.746],[-2.39,14.98],[5.82,23.19],[5.82,25.814],[-7.22,25.814]],
    [[26.776,20.899],[34.555,20.899],[34.555,20.393],[41.134,20.393],[42.568,19.048],[42.568,25.813],[26.776,25.813]]
  ] as Ring[]){
    m.slab(side,15.631,concrete,STONE,[],true)
    m.slab(side,19.321,concrete,STONE)
    for(const e of edgeFrame(side))if(Math.abs(e.z-25.814)<.003||e.x>42.51||e.x< -7.2)
      m.frame(e.x,0,e.z,e.yaw,()=>{
        m.box(0,16.079,0,e.length+.04,.903,.251,clay,BRICK)
        m.box(0,17.226,-.042,e.length+.026,1.444,.117,back,GLASS)
        m.box(0,18.671,0,e.length+.04,1.484,.251,clay,BRICK)
        if(near)for(let j=0;j<=e.length;j+=1.527)m.box(j-e.length/2,17.219,.033,.069,1.504,.138,lintel,STEEL)
      })
  }
  m.slab(main,23.082,0x808078,ROOF)
  edge(main,23.034,23.413,clay,.319,BRICK)
  edge(main,23.381,23.464,lintel,.348,STEEL)
  const north=optPlate(3).filter(p=>p[1]< -14.76)
  north.push([-7.221,-23.976],[42.581,-23.976])
  m.slab(north,19.398,0x83827e,ROOF)
  edge(north,19.319,19.746,clay,.24,BRICK)
  m.slab(cap,27.251,0x92918a,ROOF)
  edge(cap,23.019,27.488,0x795147,.281,BRICK)
  for(const [x,z] of [[6.947,.93],[28.414,.93],[17.699,-9.624],[17.699,11.349]]) {
    m.post(x,23.039,z,6.412,1.899,0x795b50,20,1.899,BRICK)
    m.post(x,29.387,z,.105,1.953,0x393c3b,20,1.953,STEEL)
  }
  m.post(17.724,27.201,.947,4.386,3.15,0x715449,24,3.15,BRICK)
  m.post(17.724,31.576,.947,.121,3.187,0x444543,24,3.187,STEEL)
  for(const [x,z] of [[7.174,-18.927],[24.685,-32.628],[14.329,-44.022],[7.358,16.117],[25.41,13.047]]){
    const y=z< -23?19.413:23.095
    m.box(x,y+.379,z,2.736,.758,1.827,0xa4a59c,SLATS)
    if(near)for(let i=-1;i<=1;i++)m.post(x+i*.767,y+.722,z,.115,.303,0x4b514e,9,.303,STEEL)
  }
  if(!near)return
  for(const s of [-1,1]){
    m.tube([16.43,32.139,.947+s*.826],[19.019,32.139,.947+s*.826],.021,.021,grey,5)
    for(const u of [16.43,17.724,19.019])m.post(u,31.657,.947+s*.826,.492,.025,grey,5)
  }
}

// WEI construction update, looking NW from Columbia. The split head
// above the drop-off and the ribbed setback are distinct volumes.
function institute({m,gfx,near}:Context){
  const fascia=0xc6c9be,wrap=0xb9c4c2
  m.box(59.631,15.751,4.131,33.89,.312,30.581,zinc,STEEL)
  m.box(59.631,17.002,4.131,33.961,.419,30.589,0x72746c,ROOF)
  m.box(58.336,18.872,1.103,16.436,5.99,17.83,0x514c44,SLATS)
  m.box(58.336,21.959,1.103,16.632,.222,17.977,mullion,ROOF)
  m.box(62.821,22.422,-1.906,6.075,.851,6.817,0x858784,SLATS)
  // The canopy tapers back towards the glass junction with the old
  // building. The driver can see through to the lit entrance beneath.
  m.box(67.369,16.529,20.293,15.837,2.053,5.596,wrap,STEEL)
  m.box(67.369,15.506,20.293,15.957,.121,5.706,0xab894e,WOOD)
  m.box(75.137,16.223,4.263,.283,2.192,25.609,0x71675a,SLATS)
  m.box(75.209,13.084,4.263,.389,2.103,25.601,fascia,STEEL)
  m.box(64.603,13.08,17.358,21.293,2.114,.329,wrap,STEEL)
  m.box(64.603,14.722,17.311,21.223,1.178,.251,0x698e8d,GLASS)
  m.box(75.163,14.722,4.284,.211,1.178,25.741,0x678681,GLASS)
  m.box(52.834,15.136,19.264,13.847,.229,.531,mullion,STEEL)
  const panels=(n:number,from:number,to:number,z:number,y:number,h:number,a:number)=>{
    m.frame(0,y,z,a,()=>{
      for(let i=0;i<=n;i++)m.box(from+(to-from)*i/n,0,.025,.094,h,.177,mullion,STEEL)
    })
  }
  if(near){
    for(let x=60;x<74.9;x+=1.516){
      m.box(x,16.547,23.103,.035,2.052,.041,grey,STEEL)
      m.box(x,15.412,20.306,.09,.15,5.588,fascia,STEEL)
      m.box(x,15.326,20.307,.037,.017,3.766,0xffedc3,LIGHT)
    }
    panels(14,54.301,75.084,17.461,14.674,1.122,0)
    for(let j=0;j<18;j++)m.box(75.311,15.911,-8.433+j*1.497,.145,3.044,.086,mullion,STEEL)
    for(let x=50.362;x<66.319;x+=.569)m.box(x,19.941,10.143,.108,3.958,.244,mullion,STEEL)
    for(let x=43.1;x<58.97;x+=1.363)m.box(x,14.559,19.286,.095,5.077,.153,0x292f33,STEEL)
    for(let x=43.241;x<58.206;x+=3.241){
      m.tube([x,12.133,19.361],[x+1.665,14.558,19.361],.069,.069,grey,5,STEEL)
      m.tube([x+1.665,14.558,19.361],[x+3.241,12.133,19.361],.069,.069,grey,5,STEEL)
    }
    m.box(38.193,20.453,26.017,5.618,2.962,.134,0x393a38,STEEL)
    gfx.poster.sign(m,'WATERLOO',39.027,20.779,26.092,3.476,.796,0,0x393a38,ivory)
    gfx.poster.sign(m,'EYE INSTITUTE',39.028,19.914,26.092,3.644,.571,0,0x393a38,ivory)
    for(let i=0;i<4;i++)m.box(35.957+i*.307,20.396+i*.089,26.105,.315,.645,.053,[0xfff69b,0xffe766,0xffd43b,0xffb821][i],PAINT)
    for(const [x,z,a] of [[29.56,21.121,0],[20.798,26.012,0],[55.335,17.638,0]]){
      m.frame(x,9.698,z,a,()=>{
        m.box(0,0,0,2.457,1.084,.132,0x303e46,STEEL)
        gfx.poster.sign(m,'WATERLOO EYE INSTITUTE',0,.301,.079,2.274,.211,0,0x303e46,0xffdf72)
        gfx.poster.sign(m,'TEMPORARY CLINIC',0,.022,.079,1.979,.212,0,0x303e46,ivory)
        gfx.poster.sign(m,'419 Phillip St · Unit C',0,-.281,.079,2.261,.245,0,0x303e46,ivory)
      })
    }
  }
  for(const [x,z,r,h] of optPiers){
    m.post(x,7.175,z,h-7.001,r,concrete,16,r,STONE)
    m.post(x,h-.25,z,.34,r+.046,grey,16,r+.046,STEEL)
  }
}

export function optSkin(m:Batch,g:Batch,l:Layout,gfx:Graphics,near:boolean){
  const [x,z]=optOrigin
  m.frame(x,0,z,optYaw,()=>g.frame(x,0,z,optYaw,()=>{
    const ctx={m,g,gfx,near}
    elevations(ctx,l)
    roof(ctx)
    institute(ctx)
  }))
}
