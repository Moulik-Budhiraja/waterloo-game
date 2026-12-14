import {boxRing,inRing,local,type Ring} from './geo.ts'
import {half,pi} from './furniture.ts'
import {LIGHT,PAINT,STONE,WOOD,FORMWORK,TERRAZZO,type V} from './mesh.ts'
import {pasY} from './psychology-plan.ts'
import {flight,returnStair} from './stairs.ts'
import {armPoint,angle,hub,low,high,lowHeight,stage,sill,starCut,recess,toHall} from './psychology-section.ts'
export {star,armPoint,lowerArms,upperArms} from './psychology-section.ts'
import type {Room} from './room.ts'

// Mouth of the two runs, facing the common corridor. The same well
// bounds are used to cut both adjacent slabs and to trim partition fills.
export const pasCores=[
  {letter:'A',x:41.936,z:-18.822,a:0,width:1.245,run:2.492,pad:1.083,top:4},
  {letter:'C',x:6.126,z:17.158,a:half,width:1.252,run:2.537,pad:1.179,top:4},
  {letter:'B',x:44.525,z:19.875,a:-pi*.75,width:1.125,run:2.159,pad:.943,top:4},
  {letter:'F',x:-3.715,z:-28.461,a:pi*.25,width:1.267,run:2.871,pad:1.146,top:4},
  {letter:'D',x:-57.215,z:5.832,a:pi,width:1.295,run:1.54,pad:1.083,top:2}
]
const wells=pasCores.map(({x,z,a,width,run,pad,top})=>({
  top,p:boxRing(...local(x,z,a,0,-(run+pad)/2),width*2+.044,run+pad+.041,a)
}))
// On the uphill side stair F also has an outdoor approach. It joins
// the back of the first half-landing below the teaching floor.
const f=pasCores[3]
const rampF=(d:number)=>local(f.x,f.z,f.a,0,d)
const approach=boxRing(...rampF(-5.566),1.23,3.011,f.a)
const part=pasY(2)-pasY(1)
export function pasCuts(n:number){
  const holes=wells.filter(q=>n>=1&&q.top>n).map(q=>q.p)
  if(n===1)holes.push(recess,approach)
  return holes
}

export function inCore(x:number,z:number,n:number,margin=.16){
  if(n<=2&&inRing(x,z,starCut))return true
  if(n===2){
    const [u,v]=toHall(x,z)
    if(Math.abs(u)<5.052&&v>1.255&&v<2.966)return true
  }
  for(const c of pasCores){
    if(n>c.top)continue
    const [u,v]=local(0,0,-c.a,x-c.x,z-c.z)
    // End the little diagonal returns at the stair wall, clear of
    // the shared turning space between both runs and the double doors.
    if(c.letter==='B'&&n===2&&Math.abs(u)<1.171&&v>0&&v<.691)return true
    if(c===f&&n===2&&Math.abs(u)<.54&&v< -3.72&&v> -8.35)return true
    if(Math.abs(u)<c.width+margin&&v<margin&&v> -c.run-c.pad-margin)return true
  }
  return false
}
export function soar(x:number,z:number,n:number){
  return n===1&&(inRing(x,z,starCut)||inRing(x,z,approach))||wells.some(q=>q.top>n&&inRing(x,z,q.p))
}

// D opens directly into the stairwell. The first and last runs are
// vertically superposed. Their rails leave clearance for the lower run.
const left=-57.84,right=-56.546
function wingStair(r:Room){
  const base=pasY(1),diff=base-r.y,a=1.413,b=part-a*2
  const one=r.level===1
  const up=(x:number,z:number,d:number,y:number,rise:number,level:number)=>{
    flight(r,{from:[x,z],to:[x,d],width:1.159,lower:1,level,y:y+diff,rise,landing:0,
      steps:4,pair:true,draw:one,clearUnder:true,edge:0x939691})
  }
  up(left,7.135,5.884,0,a,1)
  up(right,5.884,7.463,a,b,1)
  up(left,7.463,5.884,a+b,a,2)
  for(const [start,end,y] of [[5.89,4.819,a],[7.454,8.506,a+b]]){
    const x=(left+right)/2,z=(start+end)/2
    r.stairs.push({bottom:r.world(x,start),top:r.world(x,end),level:1,lower:1,y:base+y,width:2.602,rise:0,landing:0})
    // The upper landing must not catch a player standing directly below it.
    r.stairs.push({bottom:r.world(x,y>a?7.128:start),top:r.world(x,end),level:y>a?1:2,lower:1,y:base+(y>a?0:part),width:2.602,rise:0,landing:0})
    r.barriers.line(r.world(x-1.292,end),r.world(x+1.292,end),.081,base+y-.136,base+y+1.188,true,r.l)
    if(one){
      r.m.box(x,y-.084,z,2.628,.168,Math.abs(start-end)+.01,0xb9b4ac,STONE)
      r.m.box(x,y+.483,end,2.628,1.034,.136,0x92928b,STONE)
      r.m.box(x,y+1.021,end,2.628,.079,.168,0x8a5833,WOOD)
    }
  }
}

export function pasStairs(r:Room){
  const {m,level:n}=r
  for(const {x,z,a,width,run,pad,letter,top} of pasCores){
    if(n>top)continue
    if(letter==='D'){wingStair(r);continue}
    for(let i=1;i<top;i++)returnStair(r,x,z,a,width,run,pad,pasY(i+1)-pasY(i),i,false,1,letter==='F'&&i===1?1.291:0,letter==='F'&&i===2)
    if(letter==='F'&&n<=2){
      flight(r,{from:rampF(-4.01),to:rampF(-7.088),width:1.168,lower:1,level:2,y:pasY(1)-r.y+part/2,
        rise:part/2,steps:6,landing:0,pair:true,draw:n===1,edge:0xb8ab91})
      if(n===2)continue
    }
    const p=(u:number,v:number)=>local(x,z,a,u,v)
    const [i,j]=p(0,-run-pad+.15)
    m.frame(i,1.552,j,a,()=>{
      m.box(0,0,0,.483,.711,.041,0x363636,PAINT)
      r.label(letter+'  '+n,0,.074,.022,.396,.231,0,0x363636,0xf2ce56)
      m.box(0,1.201,.156,1.179,.079,.293,0xfbf5e3,LIGHT)
    })
  }
  if(n>2)return
  const base=pasY(1),rise=stage-lowHeight
  const centre:Ring=Array.from({length:8},(_,i)=>armPoint(i*angle,hub,-hub*Math.tan(angle/2)))
  if(n===1){
    m.slab(centre,lowHeight,0x9d9182,TERRAZZO)
    m.slab(centre,lowHeight-.212,0xafa18b,STONE,[],true)
    r.decks.push((x,z)=>inRing(x,z,centre)?lowHeight:undefined)
  }
  // Wedge treads grow wider toward the outside. Use the same taper
  // for walkable width, concrete fins, handrails and the nosings.
  const at=(i:number)=>i*Math.tan(angle/2)
  for(let j=0;j<8;j++){
    const a=j*angle,down=[0,2,5].includes(j),up=[3,4,6,7].includes(j)
    const point=(d:number,h:number,u:number):V=>{
      const [x,z]=armPoint(a,d,u)
      return [x,h,z]
    }
    if(n===1){
      // The fins are shared. At a high/low pair the two railings run
      // down different sides. The narrow ends all meet at the hub.
      const sign=j===0||j===1?-1:1
      const length=(sign===1?high:low)/Math.cos(angle/2),begin=hub/Math.cos(angle/2)
      const yaw=-a-angle/2,[x,z]=armPoint(-yaw,begin)
      const A=lowHeight+.754,B=(sign===1?stage:0)+.754,L=length-begin,h=.085
      m.frame(x,0,z,yaw,()=>{
        const cement=0xb8ad9e
        m.quad([0,0,h],[L,0,h],[L,B,h],[0,A,h],cement,FORMWORK)
        m.quad([L,0,-h],[0,0,-h],[0,A,-h],[L,B,-h],cement,FORMWORK)
        m.quad([0,A,h],[L,B,h],[L,B,-h],[0,A,-h],0xd2c8b8,FORMWORK)
        m.quad([0,0,-h],[0,0,h],[0,A,h],[0,A,-h],cement,FORMWORK)
        m.quad([L,0,h],[L,0,-h],[L,B,-h],[L,B,h],cement,FORMWORK)
        for(const t of [.108,.591,.943])m.box(L*t,A+(B-A)*t+.054,0,.061,.131,.072,0x211e21)
        const l:V=[0,A+.131,0],q:V=[L,B+.131,0]
        m.tube(l,q,.081,.081,0xedaa45,4,WOOD)
      })
      if(j===1){
        const [px,pz]=armPoint(a,hub)
        m.box(px,A/2,pz,1.258,A,.145,0xb7ac99,FORMWORK,half-a)
        r.wall(armPoint(a,hub,-at(hub)),armPoint(a,hub,at(hub)),.07,A)
      }
      r.wall(armPoint(a,hub,at(hub)),armPoint(a,low,at(low)),.074,stage+.934)
    }
    if(n===2&&up){
      for(const s of [-1,1])r.wall(armPoint(a,hub,at(hub)*s),armPoint(a,high,at(high)*s),.071,1.248)
    }
    if(n===2&&!up){
      const [x,z]=armPoint(a,high)
      const w=2*at(high)
      r.wall(armPoint(a,high,-w/2),armPoint(a,high,w/2),.076,1.19)
      if(j===5)continue
      m.box(x,sill+.383,z,w+.117,1.122,.157,0xb8af9e,FORMWORK,half-a)
      m.box(x,sill+.971,z,w+.124,.077,.214,0xcf9542,WOOD,half-a)
    }
    if(!up&&!down||n===2&&down)continue
    const from=up?hub:low,to=up?high:hub,y=up?lowHeight:0,dY=up?rise:lowHeight
    const plank=(r:number)=>r*Math.tan(angle/2)
    r.stairs.push({bottom:r.world(...armPoint(a,from)),top:r.world(...armPoint(a,to)),
      width:2*plank(from)+.017,endWidth:2*plank(to)+.017,lower:1,level:down?1:undefined,y:y+base,rise:dY,landing:0})
    if(n!==1)continue
    const steps=down?10:7
    for(let i=0;i<steps;i++){
      const d=from+(to-from)*i/steps,e=from+(to-from)*(i+1)/steps,H=y+dY*(i+1)/steps
      const l=plank(d),k=plank(e)
      m.slab([armPoint(a,d,-l),armPoint(a,d,l),armPoint(a,e,k),armPoint(a,e,-k)],H,0x8a7d73,TERRAZZO)
      m.box(...point(d,H-dY/steps*.505,0),l*2+.031,dY/steps+.018,.034,0x74655a,TERRAZZO,half-a)
      m.box(...point(d,H-.002,0),l*2,.017,.053,0xdedccc,PAINT,half-a)
    }
    if(down)for(const s of [-1,1]){
      if(j===0&&s===1||j===2&&s===-1)continue
      for(const f of [.077,.52,.918]){
        const d=from+(to-from)*f
        const h=y+dY*f+.896
        m.tube(point(d,h,s*(plank(d)-.13)),point(d,h,s*(plank(d)-.035)),.028,.028,0x382824,6)
      }
      const c=point(from,y+.896,s*(plank(from)-.132))
      const d=point(to,y+dY+.896,s*(plank(to)-.132))
      m.tube(c,d,.046,.046,0xe6a23c,6,WOOD)
    }
  }
}
