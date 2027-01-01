import * as T from 'three'
import {Batch,GLASS,LIGHT,PAINT,PLASTER,STEEL,STONE,type V} from './mesh.ts'
import {clamp,local,segments,type Pt} from './geo.ts'
import type {Room} from './room.ts'
import {circle} from './athletics.ts'
import {shootout} from './city-wmrc-puck.ts'
import {arenaTop} from './city-wmrc-plan.ts'
import {bowl,roundBand} from './city-wmrc-curve.ts'

const pi=Math.PI,half=pi*.5,red=0xc32632,blue=0x4072ac,white=0xededea
const midnight=0x223344,rim=0xbcc6be,truss=0x659392,gold=0xe3a53d
export const ice={x:79.679,z:136.904,xRun:6.674,zRun:21.815}
const boardR=8.38
export const goalLine=26.137

function net(r:Room,side:number){
  const {m}=r
  const x=ice.x,z=ice.z+goalLine*side
  m.frame(x,0,z,side>0?pi:0,()=>{
    for(const s of [-1,1]){
      const u=s*.914
      m.post(u,.025,0,1.228,.028,red,9,.028,STEEL)
      m.tube([u,1.241,0],[s*.858,1.24,-.528],.026,.026,red,7,STEEL)
      m.tube([u,.051,0],[s*.867,.051,-.837],.042,.042,red,8,STEEL)
      for(let i=1;i<=7;i++){
        m.tube([u,1.239,-.531*i/7],[u,.071,-.83*i/7],.008,.008,0xf2f1e6,4,PAINT)
      }
    }
    for(const y of [1.241,.048]){
      const v=y>1?-.522:-.851
      m.tube([-.884,y,v],[.884,y,v],.032,.032,red,8,STEEL)
    }
    for(let i=0;i<17;i++){
      const u=(i-8)*.107
      m.tube([u,1.236,-.524],[u,.069,-.85],.008,.008,white,4)
      m.tube([u,1.236,-.524],[u,1.233,0],.008,.008,white,4)
    }
    for(let i=1;i<11;i++){
      const y=.063+.106*i,v=-.851+i*.0295
      m.tube([-.896,y,v],[.896,y,v],.007,.007,white,4)
      for(const s of [-1,1])m.tube([s*.912,y,v],[s*.911,y,0],.007,.007,white,4)
    }
    m.tube([-.92,1.241,0],[.92,1.241,0],.029,.029,red,10,STEEL)
    m.box(.04,.079,-.92,1.717,.108,.145,red)
  })
  r.block(x,z+side*.424,1.88,.972,0,1.26,true)
}
function frozenSurface(r:Room){
  const {m}=r,p=roundBand(ice,boardR,17)
  r.zone('Sun Life Financial Arena',ice.x,ice.z,31.04,61.28)
  m.slab(p,.016,0xe5eae9)
  m.frame(ice.x,0,ice.z,0,()=>{
    m.horizontal(0,.021,0,30.068,.317,0xc55662)
    m.horizontal(0,.024,0,30.008,.148,0xe7ebea)
    for(let i=0;i<53;i++)m.horizontal((i-26)*.571,.029,0,.283,.182,0xc55662)
    circle(m,0,0,4.55,blue,.033,0,2*pi,.072)
    m.post(0,.033,0,.006,.183,blue,15)
    for(const side of [-1,1])m.frame(0,0,0,side<0?pi:0,()=>{
      m.horizontal(0,.027,8.889,30.061,.305,blue)
      m.horizontal(0,.027,goalLine,27.571,.055,red)
      circle(m,0,goalLine,1.83,red,.039,half,pi*1.5,.061)
      for(let j=-17;j<=17;j++){
        const x=j*.102,z=Math.sqrt(1.796**2-x*x)
        m.horizontal(x,.032,goalLine-z/2,.104,z,0xa3cde1)
      }
      for(const j of [-1,1]){
        const u=j*6.984
        m.post(u,.027,7.289,.007,.302,red,16)
        m.post(u,.029,20.18,.007,.302,red,16)
        circle(m,u,20.18,4.55,red,.03,0,2*pi,.061)
        for(const sign of [-1,1])for(const dir of [-1,1]){
          m.horizontal(u+dir*.476,.033,20.18+.413*sign,.702,.048,red)
          m.horizontal(u+dir*.861,.033,20.18+.693*sign,.048,.616,red)
          m.horizontal(u+dir*4.697,.033,20.18+.861*sign,.473,.063,red)
        }
      }
    })
    for(let i=0;i<233;i++){
      const x=(r.rnd()-.5)*25.2,z=(r.rnd()-.5)*51.379
      m.horizontal(x,.031,z,r.rnd()*.908+.417,.013,i%3===0?0xd8e0e3:0xf1f4f3,0,(r.rnd()-.5)*pi)
    }
  })
  for(const [a,b,w,angle] of segments(p,true)){
    const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5
    const wall=(x:number,len:number)=>{
      if(len<.152)return
      const [X,Z]=local(u,v,angle,x,0)
      m.frame(X,0,Z,angle,()=>{
        m.box(0,.554,0,len+.024,1.111,.107,white,PLASTER)
        m.box(0,.123,0,len+.042,.214,.133,gold,PAINT)
        m.box(0,1.101,0,len+.031,.092,.147,blue,PAINT)
        m.box(0,2.695,0,len+.016,.041,.046,rim,STEEL)
        const n=Math.max(1,Math.round(len/1.432))
        for(let i=0;i<n;i++){
          const x=-len/2+i*len/n
          m.box(x,1.909,0,.031,1.574,.042,rim,STEEL)
          m.box(x,.59,0,.008,.795,.117,0xbdc8c9)
        }
      })
      r.glass.face(X,1.912,Z,len+.014,1.53,0xaabec0,0,angle)
      r.wall(local(X,Z,angle,-len/2,0),local(X,Z,angle,len/2,0),.062,2.69)
    }
    if(v<106.787&&w>4){
      const len=w*.5-1.317
      for(const d of [-1,1])wall(d*(len*.5+1.317),len)
    }else wall(0,w)
  }
  // Seal the plinth beneath the first seats. The only connection
  // between rink and concourse is the 4.1 metre players' tunnel.
  const ring=roundBand(bowl,9.723,16)
  const north=ring[0][1]
  for(const [a,b,w,angle] of segments([ring[0],[77.581,north],[81.721,north],...ring.slice(1)],true)){
    if(a[0]===77.581&&b[0]===81.721)continue
    const u=(a[0]+b[0])*.5,v=(a[1]+b[1])*.5
    m.box(u,.502,v,w+.048,1.009,.177,0x517475,STEEL,angle)
    r.wall(a,b,.081,1.016)
  }
  for(const side of [-1,1]){
    net(r,side)
    for(const k of [-1,1]){
      const x=ice.x+side*16.077,z=ice.z+k*5.451
      m.box(x,.389,z,.498,.186,8.431,0xcda266,PAINT)
      m.box(x+.197*side,.783,z,.092,.717,8.333,0x6e8589,PAINT)
      for(let i=-2;i<=2;i++)m.box(x,.175,z+1.811*i,.339,.351,.126,midnight,STEEL)
    }
  }
}

function support(r:Room){
  const {m}=r
  for(let j=0;j<11;j++){
    const z=96.456+j*8.243
    const at=(i:number,top=true):V=>{
      const x=49.477+i*3.868
      return [x,top?arenaTop(x)-.489:9.017,z]
    }
    for(let i=0;i<16;i++){
      m.tube(at(i),at(i+1),.115,.115,truss,5,STEEL,false)
      m.tube(at(i,i%2===0),at(i+1,i%2!==0),.073,.073,truss,5,STEEL,false)
      if(i%2===0)m.tube(at(i,false),at(i),.067,.067,truss,5,STEEL,false)
    }
    m.box(80.426,9.043,z,61.923,.217,.242,truss,STEEL)
    for(const x of [56.425,64.392,72.356,88.511,96.491,104.479]){
      const y=x<61||x>101?8.721:8.358
      m.post(x,y+.036,z,9.047-y,.071,midnight,6,.038,STEEL)
      m.post(x,y-.107,z,.192,.342,0x7d807d,10,.124,STEEL)
      m.post(x,y-.124,z,.037,.326,0xeef7ff,10,.335,LIGHT)
    }
  }
  for(const side of [-1,1]){
    const x=80.416+side*22.5
    m.tube([x,8.706,95.047],[x,8.706,181.625],.494,.494,0xd5d9d7,10,STEEL)
    for(let j=0;j<24;j++){
      const z=96.234+j*3.637
      m.tube([x,8.706,z],[x,8.706,z+.083],.52,.52,rim,8,STEEL)
      m.box(x+.44*side,8.608,z+.75,.224,.257,.995,0x879290,STEEL)
    }
    for(let i=0;i<6;i++){
      const z=104.299+12.19*i,X=bowl.x+side*26.266
      m.tube([X,7.83,z],[X,9.349,z],.027,.027,midnight,5)
      m.box(X,7.332,z,.156,.994,1.063,0x245263,STEEL)
      for(const dir of [-1,1])r.label(String(i+1),X+dir*.088,7.336,z,.856,.87,half*dir,0x245263,white)
    }
  }
  m.box(80.107,8.224,107.768,4.726,2.364,.028,white,PAINT)
  r.label('Canadian flag',80.107,8.223,107.786,4.727,2.365,0,white,red,'art')
}

// One mesh carries the seven-segment digits on all four scoreboard
// faces. The pose is only rebuilt when the clock or either score changes.
export function scoreboard(r:Room){
  const {m}=r,{x,z}=ice
  const y=7.303
  for(let i=0;i<4;i++)m.frame(x,y,z,half*i,()=>{
    m.box(0,0,1.443,3.137,1.976,.248,0x252b29,STEEL)
    m.box(0,-.79,1.602,3.051,.339,.061,0x433533,STEEL)
    r.label('SUN LIFE',0,-.772,1.644,2.385,.341,0,0x433533,0xf3d58a)
    for(const side of [-1,1]){
      r.label(side<0?'HOME':'GUESTS',side*1.014,.274,1.581,.707,.213,0,0x252b29,white)
      m.tube([side*1.173,1.008,1.435],[side*1.103,6.873,1.126],.028,.028,midnight,6,STEEL)
    }
    for(const j of [-1,1])m.face(0,.637+j*.065,1.596,.039,.046,gold,LIGHT)
  })
  m.box(x,y-.979,z,3.076,.082,3.076,midnight,STEEL)
  const matrix=new T.Matrix4(),pos=new T.Vector3(),scale=new T.Vector3(),rotation=new T.Quaternion(),axis=new T.Vector3(0,1,0)
  const digits=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshBasicMaterial({color:0xffb54f}),4*7*10)
  digits.name='Arena score and clock'
  digits.frustumCulled=false
  r.group.add(digits)
  r.cleanup.push(()=>{digits.dispose();digits.geometry.dispose();digits.material.dispose()})
  const masks=[63,6,91,79,102,109,125,7,127,111]
  const score=[0,0],pitch=.306
  let remaining=1200,shown=-1
  const update=()=>{
    const sec=Math.ceil(remaining)
    if(shown===sec)return
    shown=sec
    let count=0
    const value=[Math.floor(sec/600),Math.floor(sec/60)%10,Math.floor(sec%60/10),sec%10].map((v,j)=>[v,[-.537,-.231,.231,.537][j],.647])
    // Each score is centred under its name, and its digits stand as close as those of the clock.
    for(const [i,n] of score.entries())for(const [j,v] of [...String(n)].entries())
      value.push([Number(v),(i?1.022:-1.022)+(j-(String(n).length-1)*.5)*pitch,-.246])
    for(let i=0;i<4;i++){
      const a=i*half
      rotation.setFromAxisAngle(axis,a)
      for(const [v,X,Y] of value){
        for(let k=0;k<7;k++){
          if(!(masks[v]&(1<<k)))continue
          const u=[0,1,1,0,-1,-1,0][k],h=[2,1,-1,-2,-1,1,0][k]
          const q=local(x,z,a,X+u*.108,1.604)
          pos.set(q[0],y+Y+h*.108,q[1]);scale.set(u?.038:.195,u?.179:.038,.024)
          digits.setMatrixAt(count++,matrix.compose(pos,rotation,scale))
        }
      }
    }
    digits.count=count
    digits.instanceMatrix.needsUpdate=true
  }
  update()
  r.activity.animate(dt=>{remaining-=dt;if(remaining<=0)remaining=1200;update()})
  return (side:number)=>{
    const i=side>0?0:1
    score[i]=Math.min(999,score[i]+1);shown=-1;update()
  }
}

export function arena(r:Room){
  frozenSurface(r)
  support(r)
  shootout(r,ice.x,ice.z,goalLine,scoreboard(r))
}
