import {Batch,STEEL,STONE,PAINT,FORMWORK,type V} from './mesh.ts'
import {mathApproach,mathWorld,mcGrade,mcLevel,stairLocal,type Approach} from './math-plan.ts'
import type {Physics} from './physics.ts'

const bronze=0x59504a,face=0xb4aea8,cast=0xb3ac9e
const highSlope=(s:Approach,v:number)=>mcLevel(s.n)+(s.base-mcLevel(s.n))*Math.max(0,Math.min(1,(v-s.top)/s.run))
const wide=(s:Approach)=>s.span>6
function rail(m:Batch,s:Approach,x:number,mid:boolean,near:boolean){
  const a=s.top,b=a+s.run,high=s.n===2
  const height=(v:number)=>highSlope(s,v)-mcGrade
  const ends:V[]=[[x,height(a)+.982,a],[x,height(b)+.982,b]]
  const fill=mid?.044:.157
  const c=mid?0xa6a291:bronze
  if(!mid)for(let i=0;i<2;i++){
    const first=i?a:b,last=i?b:a,X=x+(i?fill:-fill)
    const point=(v:number,h:number):V=>[X,height(v)+h,v]
    m.quad(point(first,-.637),point(last,-.637),point(last,.663),point(first,.663),cast,FORMWORK)
  }
  if(!mid){
    const point=(u:number,v:number):V=>[x+u,height(v)+.663,v]
    m.quad(point(-fill,b),point(fill,b),point(fill,a),point(-fill,a),0xc5beb0,STONE)
    m.box(x,height(b)-.028,b,.313,1.397,.148,cast,FORMWORK)
    const gap=wide(s)&&x>0?1.226:0
    if(high){
      m.box(x,(height(a)+.658)*.5-.098,(a+gap)/2,.312,height(a)+.858,a-gap+.034,cast,FORMWORK)
      m.box(x,height(a)+.608,(a+gap)*.5,.327,.109,a-gap+.039,0xc7c1b1,STONE)
    }
  }
  if(!near)return
  for(const offset of mid?[0,.547]:[0]){
    const p=(v:number):V=>[x,height(v)+.982-offset,v]
    for(const [u,v] of [[a-.411,a],[a,b],[b,b+.356]])m.tube(p(u),p(v),.027,.027,c,9,STEEL)
  }
  for(let i=0;i<=4;i++){
    const v=a+s.run*i*.25
    m.post(x,height(v)+(mid?-.083:.66),v,mid?1.064:.322,.024,c,8,.024,STEEL)
  }
  if(!mid&&high&&a>.79){
    m.tube([x,height(0)+.982,.443],ends[0],.027,.027,bronze,8,STEEL)
    for(let u=.443;u<a;u+=1.315)m.post(x,height(a)+.637,u,.343,.022,bronze,8,.022,STEEL)
  }
}
function flight(m:Batch,s:Approach,near:boolean){
  const {top:t,span:w,run,steps,offset=0}=s
  const y=mcLevel(s.n)-mcGrade
  const dz=run/steps,dh=(s.base-mcLevel(s.n))/steps
  const high=s.n===2
  const [x,z]=stairLocal(s,0,0)
  m.frame(x,0,z,s.a,()=>{
    m.box(0,y-.181,t*.5,w,.357,t+.078,face,STONE)
    if(high)m.box(0,y*.5-.327,t*.5,w-.161,y-.272,t-.04,cast,FORMWORK)
    for(let i=0;i<steps;i++){
      const v=t+dz*(i+.5),h=y+dh*(i+.519)
      m.box(0,h-.153,v,w,.313,dz+.013,i%2?face:0xbcb8af,STONE)
      if(near)m.box(0,h+.006,v+(high?1:-1)*(dz*.5-.038),w-.03,.008,.037,0x695d4f,STEEL)
    }
    if(wide(s))for(let i=-1;i<=1;i++)rail(m,s,i*2.214-.206,true,near)
    for(const sign of [-1,1])rail(m,s,sign*w*.5,false,near)
    m.box(0,s.base-mcGrade-.183,t+run+.634,w+.27,.361,1.298,face,STONE)
    if(near){
      for(let v=.634;v<t;v+=1.265)m.box(0,y-.0013,v,w,.006,.014,0x847e74,PAINT)
      m.box(-offset,y+.006,.659,s.w+.175,.014,1.316,0x413f3d,STEEL)
      for(let i=0;i<11;i++)m.box(-offset,y+.017,.1+i*.105,s.w+.125,.011,.018,0x858481,STEEL)
    }
  })
}
// The sidewalk continues to the recessed ground-floor door below
// the west landing. It joins the same apron as the shorter south stair.
const x0=-31.03,x1=-17.386,z0=35.238,z1=40.541,upper=1.998-mcGrade,low=.025
export function approaches(m:Batch,near:boolean){
  for(const s of mathApproach)flight(m,s,near)
  const p=(x:number,z:number,y:number):V=>[x,low+(x1-x)/(x1-x0)*(upper-low)+y,z]
  m.quad(p(x0,z1,0),p(x1,z1,0),p(x1,z0,0),p(x0,z0,0),face,STONE)
  for(const z of [z0,z1]){
    const [x,y]=z===z1?[x0,x1]:[x1,x0]
    m.quad(p(x,z,-1.669),p(y,z,-1.669),p(y,z,0),p(x,z,0),cast,FORMWORK)
    if(near){
      for(const h of [.15,.845])m.tube(p(x,z,h),p(y,z,h),.036,.036,bronze,7,STEEL)
      for(let i=0;i<=10;i++){
        const x=x0+(x1-x0)*i/10
        m.tube(p(x,z,-.064),p(x,z,.853),.024,.024,bronze,6,STEEL)
      }
    }
  }
}
export function stairRails(phy:Physics){
  for(const s of mathApproach){
    const point=(x:number,v:number)=>mathWorld(...stairLocal(s,x,v))
    const low=Math.min(mcLevel(s.n),s.base),high=Math.max(mcLevel(s.n),s.base)+.977
    for(const d of [-1,1]){
      const x=d*s.span*.5
      phy.outdoor.line(point(x,s.n===2?.031:s.top),point(x,s.top+s.run),.158,low-.788,high,false)
    }
    if(wide(s))for(let i=-1;i<=1;i++)phy.outdoor.line(point(2.214*i-.206,s.top-.411),point(2.214*i-.206,s.top+s.run+.356),.027,low-.075,high,false)
  }
  for(const z of [z0,z1])phy.outdoor.line(mathWorld(x0,z),mathWorld(x1,z),.05,-.1,3.002,false)
}
