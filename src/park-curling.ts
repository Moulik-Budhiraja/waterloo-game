import {label as words} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,BOARD,BRICK,CARPET,LIGHT,PANEL,ROOF,SLATS,STEEL,TILE,WOOD,tint,type V} from './mesh.ts'
import type {Room} from './room.ts'
import {clamp,lerp,smooth,type Ring} from './geo.ts'
import {graniteCenter,rinkSheet} from './park-club-plan.ts'
import {alum,clubWall,counter,iron,light,lockers,pi,table,walnut,white,type Skin} from './park-club-kit.ts'

const gold=0xefba32,red=0xcb332d,blue=0x374f7a,ice=0xe1edf1
const ridge=8.411,eaves=5.457,axis=7.997,half=17.267
const ceiling=(z:number)=>ridge-(ridge-eaves)*Math.abs(z-axis)/half
const tan=0xe0d5b6,brace=0xb7a485,cedar=0x9c744f
const x0=-31.737,x1=31.857,z0=axis-half,z1=axis+half
const glassLine=-20.913,threshold=graniteCenter-22.86
const main=0x173c52
function roof(m:Batch,inside:boolean,near:boolean){
  for(const s of [-1,1]){
    const point=(x:number,t:number):V=>[x,ceiling(axis+s*t*half)+(inside?-.146:.016),axis+s*t*half]
    const a=point(x0,1),b=point(x1,1),c=point(x1,0),d=point(x0,0)
    const col=inside?0xe7dec4:0xf3f1e9
    if(inside===(s>0))m.quad(d,c,b,a,col)
    else m.quad(a,b,c,d,col)
    for(const x of [x0,x1]){
      const v=point(x,1),w=point(x,0),p:V=[x,v[1],axis]
      if(inside!==((x===x0)===(s===1)))m.tri(v,w,p,col)
      else m.tri(p,w,v,col)
    }
    if(!near)continue
    const n=inside?11:86
    for(let i=0;i<=n;i++){
      const x=x0+(x1-x0)*i/n
      if(inside){
        m.tube(point(x,.993),point(x,0),.188,.188,tan,4)
        m.tube([x,eaves-.35,axis+s*16.95],[x,ridge-.731,axis],.149,.149,tan,4)
        m.post(x,-.047,axis+s*16.964,eaves+.249,.174,tan,6)
        for(let j=0;j<6;j++){
          const t=(j+.5)/6,q=point(x,t)
          m.post(x,q[1]-.611,q[2],.542,.037,alum,5)
        }
      }else m.tube(point(x,1),point(x,0),.026,.026,0xc7c7bb,5,STEEL,false)
    }
  }
}
export const graniteSkin:Skin=(m,w,l,gfx,near)=>{
  const [x,z]=l.origin
  m.frame(x,l.b.base,z,l.yaw,()=>{
    roof(m,false,near)
    const wing:Ring=l.b.p.slice(2,17).map(([u,v])=>{
      const c=Math.cos(l.yaw),s=Math.sin(l.yaw)
      return [(u-x)*c-(v-z)*s,(u-x)*s+(v-z)*c]
    })
    m.slab(wing,4.172,0x7c776f,ROOF)
    m.box(-.099,4.096,-9.024,61.64,.267,3.234,0x827b70,ROOF)
    m.box(-.24,3.744,-9.339,62.43,3.394,.179,0xb1a292)
    if(near)for(const [u,v,width,d] of [[-13.27,-20.276,3.34,1.63],[-3.32,-19.997,2.479,1.42],[14.925,-20.823,4.239,2.136]]){
      m.box(u,4.69,v,width,1.075,d,0xb9b6ab,STEEL)
      m.box(u,5.193,v,width+.137,.132,d+.116,0xd5d3c9)
      m.box(u,4.713,v-d*.5,width-.385,.645,.106,iron,SLATS)
    }
    for(const u of [-29.88,-21.15,-12.425,-3.689,5.12,13.856,22.618,30.852]){
      m.box(u,2.636,z1+.177,.296,5.411,.247,0xb4b0a7)
      m.box(u,1.029,z1+.253,.353,2.064,.261,0x9b887b,BRICK)
    }
    for(const side of [-1,1]){
      const end=side>0?x1:x0
      m.frame(end,0,axis,side*pi*.5,()=>{
        for(const v of [-8.33,7.794]){
          m.box(v,1.09,.102,1.474,2.21,.107,0x444b4c)
          m.box(v,2.417,.208,.537,.127,.227,0xefdfbb,LIGHT)
        }
        if(near){
          m.box(0,3.682,.18,8.133,1.046,.185,main)
          gfx.poster.sign(m,'KW GRANITE CLUB',0,3.695,.291,7.865,.848,0,main,white)
        }
      })
    }
    // Seagram frontage consists of a series of low, offset volumes.
    m.frame(-6.191,0,-22.258,pi,()=>{
      m.box(0,2.97,.086,7.073,.696,.216,main)
      gfx.poster.sign(m,'KITCHENER WATERLOO',0,3.016,.211,6.416,.56,0,main,white)
    })
    m.frame(-13.777,0,-25.402,pi,()=>{
      gfx.poster.sign(m,'99',0,2.28,.008,1.143,.843,0,main,white)
    })
  })
  for(const [i,e] of l.edges.entries()){
    const hall=i<2||i===17
    const glazed=i===4||i===6||i===8||i===14
    clubWall(m,w,l,e,gfx,near,hall?eaves:4.209,hall?0xb9b6a9:0x97614c,hall?53:BRICK,main,glazed)
  }
}

const tee=17.3735,hog=tee-6.401
const highlights=[0x297f62,0xb93e31,0xd89326,0x369285,0xbc3d39,0x346486]
function sheet(r:Room,index:number,z:number){
  const m=r.m,u=graniteCenter
  const w=4.75,d=45.72
  m.horizontal(u,.013,z,d,w,ice,55)
  m.horizontal(u,.014,z+w/2,d,.072,0x7f8996,55)
  const col=highlights[index]
  for(const s of [-1,1]){
    const x=u+tee*s
    for(const [j,radius] of [1.829,1.219,.61,.1524].entries()){
      m.post(x,.016+.004*j,z,.004,radius,[col,ice,blue,ice][j],48,radius,55)
    }
    m.horizontal(x,.035,z,.022,w,iron)
    m.horizontal(u+s*(tee+1.829),.021,z,.021,w,iron)
    m.horizontal(u+s*hog,.018,z,.102,w,0x9a3a3d)
    m.horizontal(u+s*7.551,.019,z,1.623,.91,0xf1f2ec,55)
    m.horizontal(u+s*7.551,.022,z,.997,.619,col,55)
    for(const v of [-1,1]){
      m.horizontal(u+s*(hog+1.219),.021,z+v*(w*.5-.113),.023,.191,iron)
      m.box(u+s*(tee+3.658),.039,z+v*.155,.168,.076,.176,iron)
    }
    for(let j=0;j<4;j++){
      const v=z+(j-1.5)*.349
      const x=u+s*(d*.5+.471)
      granite(m,x,.016,v,j%2?gold:red)
    }
  }
  m.horizontal(u,.037,z,42.817,.017,0x3c4246)
  r.zone('Sheet '+(index+1),u,z,45.72,5.11)
  delivery(r,index,z)
}
function granite(m:Batch,x:number,y:number,z:number,color:number){
  m.post(x,y,z,.039,.113,0x534f49,12,.133)
  m.post(x,y+.034,z,.039,.132,0x736d65,12,.147)
  m.post(x,y+.072,z,.059,.147,0x8a8883,12,.128)
  m.post(x,y+.129,z,.035,.126,0x7b7774,12,.081)
  m.post(x,y+.157,z,.031,.086,color,12,.065)
  m.post(x+.041,y+.183,z,.029,.019,color,7)
  m.tube([x+.048,y+.209,z],[x-.062,y+.221,z],.015,.016,color,8)
}
const rockShapes=new Map<number,T.BufferGeometry>()
const graniteMat=new T.MeshLambertMaterial({vertexColors:true})
function stone(color:number){
  let shape=rockShapes.get(color)
  if(!shape){
    const m=new Batch()
    granite(m,0,0,0,color)
    rockShapes.set(color,shape=m.geometry())
  }
  const q=new T.Mesh(shape,graniteMat)
  q.castShadow=true
  q.receiveShadow=true
  q.userData.shared=true
  return q
}

const start=graniteCenter-20.824,release=.25
export const drawDuration=12.63
// An offset delivery starts curling most noticeably near the end of the
// slide. The deceleration integrates to zero speed exactly at the button.
export function drawPosition(time:number,side:number){
  const t=clamp((time-release)/drawDuration,0,1)
  const f=1-(1-t)**2
  const x=lerp(start+.62,graniteCenter+tee,f)
  const z=side*.872*(f-f**4)
  return {x,z,spin:side*14.886*(1-(1-t)**1.51)}
}
function delivery(r:Room,index:number,z:number){
  const ball=stone(index%2===0?gold:red)
  ball.name='Curling stone '+(index+1)
  r.group.add(ball)
  const side=index%2===0?1:-1
  let t=-1
  const place=()=>{
    const q=drawPosition(t,side)
    ball.position.set(q.x,.041,z+q.z)
    ball.rotation.y=q.spin
  }
  place()
  const [x,v]=r.world(start,z-.24)
  const point=r.activity.interact(x,r.y,v,words('park-curling.action.draw-to-the-button'),()=>{t=0;place()},2.245,'curl',r.yaw+pi*.5)
  point.available=()=>t<0||t>=release+drawDuration
  r.activity.animate(dt=>{
    if(t<0)return
    t+=dt
    if(t>drawDuration+3.5)t=-1
    place()
  })
}

function score(r:Room,z:number,index:number){
  const m=r.m
  r.block(x1-.19,z,.332,4.448,0,2.361)
  m.frame(x1-.239,0,z,-pi*.5,()=>{
    m.box(0,1.713,0,4.448,1.291,.11,iron)
    m.face(0,1.713,.061,4.378,1.232,0xe3e2cf)
    for(let j=0;j<12;j++){
      const x=(j-5.5)*.29
      m.box(x-.144,1.713,.069,.014,1.22,.012,0x545853)
      r.gfx.poster.sign(m,String(j+1),x,1.713,.083,.218,.302,0,0xe3e2cf,iron)
    }
    m.box(0,1.471,.069,4.355,.025,.013,iron)
    m.box(0,1.963,.069,4.355,.025,.013,iron)
    for(const s of [-1,1]){
      m.box(-1.946,1.705+s*.414,.068,.272,.272,.014,s===1?red:gold)
      m.box(s*2.026,1.733,.068,.022,1.221,.017,iron)
    }
    r.gfx.poster.sign(m,String(index+1),0,2.928,.089,.656,.815,0,tan,iron)
    for(const [x,h,c] of [[-1.321,2.151,red],[.445,1.246,gold],[.737,2.146,red]])m.box(x,h,.092,.263,.281,.034,c)
  })
}

function hall(r:Room){
  const m=r.m
  m.horizontal(0,0,axis,63.578,2*half,0x4a5258)
  m.horizontal(graniteCenter,.008,axis,46.236,30.727,ice,55)
  m.horizontal(graniteCenter,.027,axis,46.146,.291,0x44515a)
  roof(m,true,true)
  for(const s of [-1,1]){
    const z=axis+s*16.736
    // Leave the passage between the lobby and viewing lounge clear on
    // the entrance side. Only the beam and one roof post span that gap.
    const start=s>0?-31.52:glassLine,end=31.62
    m.box((start+end)*.5,2.551,z,end-start,5.197,.148,s>0?cedar:tan,s>0?WOOD:0)
    if(s<0){
      m.box((x0+start)*.5,4.373,z,start-x0,1.549,.148,tan)
      r.block(x0+(x1-x0)/11,axis-16.964,.344,.344,0,3.631)
    }
    m.box(4.947,.711,z-s*.118,50.861,.159,.261,walnut,BOARD)
    m.box(4.947,.137,z-s*.119,50.861,.267,.159,iron)
    if(s>0){
      for(let i=0;i<48;i++){
        const u=i*1.063-19.181
        m.tube([u-.841,.136,z-.143],[u+.811,3.89,z-.143],.023,.023,0xbf9366,5)
      }
    }
    for(let i=0;i<8;i++){
      const u=i*6.31-15.722
      m.box(u,2.332,z-.227*s,2.493,1.4,.146,walnut)
      m.box(u,2.336,z-.307*s,2.326,1.244,.043,0xedecdc)
      m.frame(u,2.318,z-.34*s,s>0?pi:0,()=>{
        const color=[main,0x385246,0x6f3d39,0x363133][(i+1)%4]
        r.gfx.poster.sign(m,['GRANITE CLUB','WATERLOO','KITCHENER','CURLING'][i%4],0,.137,.023,1.989,.344,0,white,color)
        m.face(0,-.244,.028,1.513,.057,color)
      })
      m.box(u,.376,z-.685*s,2.574,.716,.077,walnut,BOARD)
      m.box(u,.48,z-.863*s,2.627,.072,.376,0x2f3641)
      r.block(u,z-.845*s,2.609,.413,0,.651,false)
      r.seat(u,z-.851*s,s>0?pi:0)
    }
    r.wall([start,z],[end,z],.099,5.314)
  }
  m.box(x1-.132,2.597,axis,.157,5.321,34.223,tan)
  m.box(x1-.213,.426,axis,.076,.124,31.741,0x625344)
  for(let i=0;i<rinkSheet.length;i++){
    const z=rinkSheet[i]
    sheet(r,i,z)
    score(r,z,i)
  }
  for(const x of [threshold-.177,threshold+45.939]){
    m.box(x,.091,axis,.178,.141,30.816,0x262c31)
    m.box(x,.126,axis,.183,.046,30.825,0x485157)
  }
  for(const x of [-23.789,-1.797,18.514]){
    for(const z of [-5.378,21.367]){
      const h=ceiling(z)-.544
      m.tube([x,h,z],[x+13.269,h,z],.314,.314,0xdcdac7,12)
      for(let k=0;k<=5;k++)m.tube([x+2.64*k,h,z],[x+2.64*k+.05,h,z],.329,.329,alum,12)
    }
  }
  for(let i=0;i<9;i++){
    const u=-18.384+5.961*i
    for(const z of [-3.512,2.241,7.952,13.646,19.352]){
      m.post(u,5.121,z,ceiling(z)-5.154,.016,0x656462,5)
      light(m,u,5.016,z,2.519,.537)
    }
  }
  // Suspended displays and the flags above the far scoreboards.
  for(const z of [-3.215,7.966,19.139]){
    const h=ceiling(z)-1.484
    m.post(27.417,h,z,1.462,.044,iron)
    m.box(27.417,h,z,.173,.971,1.793,0x242422)
    r.label('GRANITE CLUB',27.317,h,z,1.631,.704,-pi*.5,main,white)
  }
  m.frame(31.433,4.169,7.867,-pi*.5,()=>{
    m.box(0,0,0,4.82,1.572,.069,main)
    r.gfx.poster.sign(m,'KW GRANITE CLUB',0,.174,.051,4.477,.702,0,main,white)
    r.gfx.poster.sign(m,'WATERLOO',0,-.412,.051,2.218,.291,0,main,white)
  })
  for(const s of [-1,1])m.frame(31.44,4.019,7.93+6.189*s,-pi*.5,()=>{
    m.face(0,0,0,2.842,1.42,s>0?red:blue)
    if(s>0){
      m.face(0,0,.01,1.493,1.42,white)
      for(let i=0;i<7;i++){
        const a=(i-3)*.457
        m.tri([-.046,-.322,.023],[.58*Math.sin(a-.23),.18+.409*Math.cos(a-.23),.023],[.58*Math.sin(a),.18+.409*Math.cos(a),.023],red)
      }
      m.face(0,-.381,.028,.051,.463,red)
    }else r.gfx.poster.sign(m,'ONTARIO',0,0,.015,1.925,.449,0,blue,white)
  })
}

function viewingRoom(r:Room){
  const m=r.m
  const opening=[[-7.993,-6.118],[8.134,10.143],[22.018,23.827]]
  let start=z0
  for(const [a,b] of [...opening,[z1,z1]]){
    const span=a-start,z=(start+a)*.5
    m.box(glassLine,.482,z,.182,.968,span,walnut,BOARD)
    m.box(glassLine,3.168,z,.187,.926,span,0xbda88f)
    m.box(glassLine-.161,.945,z,.53,.095,span,walnut,WOOD)
    if(span>1){
      const n=Math.ceil(span/4.948)
      r.glass.face(glassLine,1.838,z,span,1.839,0xb1c1c8,0,-pi*.5)
      for(let j=0;j<=n;j++)m.box(glassLine,1.834,start+span*j/n,.174,1.897,.104,iron)
      for(const h of [.971,2.711])m.box(glassLine,h,z,.174,.109,span,iron)
      for(let j=0;j<n;j++){
        const x=start+span*(j+.5)/n
        m.box(glassLine-.303,3.188,x,.268,.701,1.138,iron)
        r.label('KW GRANITE',glassLine-.451,3.185,x,1.031,.55,-pi*.5,main,white)
      }
    }
    r.wall([glassLine,start],[glassLine,a],.118,3.633)
    m.box(glassLine,2.978,(a+b)*.5,.204,1.278,b-a,0x413933)
    start=b
  }
  m.box(glassLine,4.45,axis,.148,1.808,34.381,0xada492)
  m.horizontal(-26.361,.012,axis,10.951,34.463,0x5f4a40,CARPET)
  m.box(-26.298,3.668,axis,10.955,.181,34.601,0xd1caba,PANEL)
  for(const z of [-4.279,.791,5.983,12.514,17.672]){
    for(const u of [-1.64,-.817,0,.817,1.64]){
      if(z+u< -5.67||z+u>7.484&&z+u<10.992)continue
      r.prop('chair-red',glassLine-.818,z+u,pi*.5)
      r.block(glassLine-.818,z+u,.491,.441,pi*.5,.877,false)
    }
    table(r,-24.962,z,pi*.25)
    table(r,-29.408,z,pi*.25)
  }
  for(const z of [-5.828,-1.967,1.964,6.012,9.953,13.889,17.781,21.768]){
    for(const u of [-23.11,-27.618])light(m,u,3.467,z,1.642,.443)
  }
  for(const z of [-5.58,1.61,12.572,20.327]){
    r.prop('sofa-red',-30.963,z,pi*.5)
    r.block(-30.963,z,1.686,.826,pi*.5,.91)
  }
  r.zone('Viewing lounge',-26.122,7.71,11.4,34.422)
}
function entranceWing(r:Room){
  const m=r.m
  const front:Ring=[[-30.03,-9.087],...r.outer.slice(2,17).reverse(),[30.491,-9.087]]
  m.slab(front,.012,0xb5aa95,TILE)
  m.slab(front,3.794,0xe7e2cf,PANEL,[],true)
  const w=52.697
  m.box(5.433,2.218,-9.349,w,4.619,.215,0xd7d0b7)
  r.wall([-20.911,-9.349],[31.697,-9.349],.119,4.921)
  for(let i=0;i<10;i++)for(const v of [-11.957,-16.757]){
    light(m,-26.957+i*5.923,3.644,v,2.1,.456)
  }
  counter(r,-14.872,-15.423,-pi*.5,4.248,walnut,'CLUB OFFICE')
  r.patron('standing',-14.137,-15.417,-pi*.5)
  lockers(r,-29.56,-16.722,pi*.5,19,0x777b82)
  lockers(r,-25.741,-14.743,-pi*.5,18,0x7c8389)
  lockers(r,-25.128,-14.743,pi*.5,18,0x918979)
  m.box(-22.813,1.451,-17.419,.132,2.902,7.29,0x9b7549,WOOD)
  r.block(-22.813,-17.419,.12,7.264,0,2.92)
  r.label('LOCKERS',-22.741,1.713,-16.537,1.649,.326,pi*.5,main,white)
  m.box(-10.334,1.759,-18.046,.183,3.521,8.156,0xe4d8bd)
  r.block(-10.334,-18.046,.19,8.157,0,3.502)
  r.label('WELCOME',-10.432,2.01,-17.924,2.448,.549,-pi*.5,main,white)
  r.label('ICE   /   LOUNGE',-17.232,2.416,-9.48,3.54,.468,pi,main,white)
  m.box(-17.147,.681,-9.764,6.586,1.32,.669,walnut,BOARD)
  r.block(-17.147,-9.764,6.586,.669,0,1.338)
  for(let i=0;i<8;i++){
    const u=-19.949+i*.774
    m.post(u,1.346,-9.755,.134,.109,iron)
    m.post(u,1.482,-9.755,.18,.051,gold)
    m.post(u,1.637,-9.755,.263,.059,gold,8,.176,STEEL)
  }
  r.zone('Club entrance',-16.82,-15.731,12.033,11.14)
  r.zone('Lockers',-26.597,-16.824,7.339,13.434)
  r.zone('Banquet room',10.87,-15.72,39.667,11.823)
  for(const v of [-13.421,-18.891])for(const x of [-6.08,-.673,4.619,10.176,15.432])table(r,x,v,pi*.25,4,'red')
  counter(r,24.811,-14.347,-pi*.5,6.741,walnut,'CLUB BAR')
  r.patron('standing',25.665,-14.115,-pi*.5)
  // The till is between the stools, on the front edge of the bar.
  r.counter(words('park-curling.counter.get-a-drink'),23.748,-14.003,'drink')
  for(const v of [-11.36,-13.121,-14.884,-16.648]){
    r.prop('stool',23.639,v)
    r.block(23.639,v,.342,.353,0,.614,false)
    r.seat(23.639,v,pi*.5,.176)
  }
  for(const u of [-7.343,7.254,14.621,21.098])r.prop('green',u,-10.11)
}
export function graniteInterior(r:Room){
  r.h=ridge-.172
  r.headroom=(x,z)=>z<z0?3.721:x<glassLine?3.546:ceiling(z)-.544
  hall(r)
  viewingRoom(r)
  entranceWing(r)
}
