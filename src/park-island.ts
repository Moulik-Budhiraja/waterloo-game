import {action as boardAction} from './things/localized-text-system/controls.ts'
import {lerp,local,random,segments,type Pt,type Ring} from './geo.ts'
import {Batch,PAINT,SOIL,STEEL,STONE,tint,type Color,type V} from './mesh.ts'
import {fixture} from './park-kit.ts'
import {sculpt} from './park-play.ts'
import {blue,blueCorners,chutes,high,island,islandEdge,islandLevel,islandY,islandYaw,links,low,mid} from './park-island-plan.ts'
import type {CampusProps} from './site.ts'

const pi=Math.PI,post=0x751e2d,rail=0xf2ce72,red=0xc34537,ruby=0x8c2624
const blueGreen=0x137c92,beige=0xe2b65a,deck=0x593f3c,mat=0x4d4745,edge=0xbca58d
const at=([u,v]:Pt,y:number):V=>[u,y,v]
type Fence=[Pt,Pt,number,number]

function span(m:Batch,a:Pt,b:Pt,y:number,h:number,color:Color,r=.029){
  m.tube(at(a,y),at(b,h),r,r,color,7,STEEL)
}
function railings():Fence[]{
  const fences:Fence[]=[
    [[-.681,-.71],[-.681,.536],high,high],
    [[.681,-.71],[.681,.536],high,high],
    [[-.681,1.086],[-.681,1.283],mid,mid],
    [[-.681,2.308],[-.681,2.158],mid,mid],
    [[-.681,2.308],[.685,2.308],mid,mid],
    ...[1,2,4].map((i):Fence=>[blueCorners[i],blueCorners[(i+1)%6],low,low])
  ]
  for(const q of links){
    fences.push([q.p[0],q.p[3],q.a[2],q.b[2]],[q.p[1],q.p[2],q.a[2],q.b[2]])
  }
  return fences
}

function walkway(m:Batch,fences:Fence[]){
  m.box(0,high-.058,-.086,1.375,.113,1.253,deck,STEEL)
  m.box(0,mid-.058,1.701,1.373,.113,1.23,deck,STEEL)
  m.slab(blueCorners,low,deck,STEEL)
  m.slab(blueCorners,low-.106,deck,STEEL,[],true)
  for(const [a,b] of segments(blueCorners,true))span(m,a,b,low-.049,low-.049,deck,.064)
  for(const q of links){
    const n=q.treads||Math.ceil(q.length/.376)
    const pt=(j:number,i:number):Pt=>[lerp(q.p[i][0],q.p[3-i][0],j/n),lerp(q.p[i][1],q.p[3-i][1],j/n)]
    for(let j=0;j<n;j++){
      const y=islandLevel(q,j/n),h=islandLevel(q,(j+1)/n),s=q.treads?h:y
      const a=pt(j,0),b=pt(j,1),c=pt(j+1,1),d=pt(j+1,0)
      m.quad(at(a,s),at(b,s),at(c,h),at(d,h),j%2?0x735554:0x694a45,STEEL)
      m.quad(at(d,h-.103),at(c,h-.103),at(b,s-.103),at(a,s-.103),deck)
      m.quad(at(a,s),at(d,h),at(d,h-.107),at(a,s-.107),deck)
      m.quad(at(c,h),at(b,s),at(b,s-.107),at(c,h-.107),deck)
      m.quad(at(b,s),at(a,s),at(a,y-.106),at(b,y-.106),deck)
      span(m,a,b,s-.005,s-.005,q.treads?beige:deck,.012)
    }
  }
  const columns:Pt[]=[]
  for(const [a,b,start,end] of fences){
    const length=Math.hypot(a[0]-b[0],a[1]-b[1]),n=Math.ceil(length/1.864)
    const point=(t:number):Pt=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]
    const h=(t:number)=>lerp(start,end,t)
    for(let i=0;i<=n;i++){
      const t=i/n,p=point(t)
      if(columns.some(([x,z])=>Math.hypot(x-p[0],z-p[1])<.08))continue
      columns.push(p)
      const height=1.279+h(t)
      m.post(p[0],-.106,p[1],height+.117,.061,post,8,.061,STEEL)
      sculpt(m,at(p,height),[.072,.075,.072],post,STEEL,7)
    }
    if(length<.32)continue
    for(const y of [.107,.856,1.039])span(m,a,b,start+y,end+y,rail,.027)
    const count=Math.ceil(length/.11)
    for(let i=1;i<count;i++){
      const t=i/count,[x,z]=point(t)
      m.post(x,h(t)+.11,z,.931,.014,rail,6,.014,STEEL)
    }
    if(length>1.282&&length<1.41){
      const mid=point(.5)
      span(m,a,mid,start+1.068,(start+end)*.5+1.195,rail,.022)
      span(m,mid,b,(start+end)*.5+1.195,end+1.068,rail,.022)
    }
  }
}
function turret(m:Batch){
  const n=blueCorners.length
  const p=(i:number,r:number,y:number):V=>{
    const [u,v]=blueCorners[i%n]
    return [lerp(blue[0],u,r),y,lerp(blue[1],v,r)]
  }
  for(let i=0;i<n;i++){
    const [u,v]=blueCorners[i]
    m.post(u,low+.673,v,1.439,.06,post,9,.06,STEEL)
    for(const y of [low+.839,low+1.236,2.508])m.post(u,y,v,.074,.073,0x8e3342,10,.075,STEEL)
    const a=p(i,1.141,2.699),b=p(i+1,1.141,2.699),c=p(i+1,.154,3.384),d=p(i,.154,3.384)
    m.quad(a,b,c,d,tint(blueGreen,1+(i%3)*.069),PAINT)
    m.quad(d,c,b,a,0x10667a,PAINT)
    m.tube(a,b,.064,.064,0x155d71,8)
    m.tube(a,d,.039,.027,0x2391a6,7)
    const e=p(i,.243,3.575),f=p(i+1,.243,3.575)
    m.tri(e,f,at(blue,3.799),blueGreen)
    m.tri(f,e,at(blue,3.797),0x115267)
    m.tube(e,f,.028,.028,0x137188)
  }
  m.post(blue[0],3.366,blue[1],.209,.216,blueGreen,12,.203)
}

function slides(site:CampusProps){
  for(const chute of chutes){
    const {at,start,yaw,length,level,lanes,rise}=chute
    const half=lanes.length>1?.627:.319
    fixture(site,start,yaw,m=>{
      for(const lane of lanes){
        const profile=[[-.312,.209],[-.267,.195],[-.239,.052],[-.183,.009],[0,0],
          [.183,.009],[.239,.052],[.267,.195],[.312,.209],[.312,-.036],[0,-.073],[-.312,-.036]]
        const pt=(i:number,d:number):V=>{
          const [x,h]=profile[i%profile.length]
          return [x+lane,level(d)-islandY+h*(1-.451*Math.pow(d/length,4)),d]
        }
        for(let i=0;i<profile.length;i++){
          const c=i<2||i===7?0xd6533e:i<8?red:ruby
          for(let j=0;j<21;j++){
            const a=length*j/21,b=length*(j+1)/21
            m.quad(pt(i,a),pt(i,b),pt(i+1,b),pt(i+1,a),c,PAINT)
          }
          m.tri([lane,level(length)-islandY+.017,length],pt(i+1,length),pt(i,length),red)
        }
      }
      for(const s of [-1,1]){
        const x=s*(half+.011)
        m.post(x,-.118,0,rise+1.168,.053,post,9,.054,STEEL)
        m.post(x*.721,-.107,length-.254,.271,.049,post,8,.052,STEEL)
        m.tube([x,rise+.79,-.012],[x,rise+.623,.289],.021,.021,rail)
        m.tube([x,rise+.623,.289],[x,rise+.094,.489],.027,.026,rail)
      }
    },islandY)
    // The high lip is entered by sitting, never by walking off an open
    // edge. At the bottom keep the runout clear for the dismount.
    site.physics.outdoor.line(at(-half,0),at(half,0),.043,islandY-.147,islandY+rise+.584,false)
    for(const s of [-1,1]){
      site.physics.outdoor.line(at(s*half,0),at(s*half,length),.041,islandY-.125,islandY+rise+.161,false)
    }
    site.physics.outdoor.line(at(-half,length),at(half,length),.045,islandY-.131,islandY+.391,false)
    for(const lane of lanes){
      const [x,z]=at(lane,-.39)
      const slide=chute.ride(lane)
      const radius=1.123
      site.points.add({x,y:islandY+rise,z,radius,...boardAction('city.prompt.slide-down'),slide},x,z,radius)
    }
  }
}

// Suspended grips above the two low steps on the north side of the pad.
function grips(site:CampusProps){
  const a=.161,axis:Pt=[1111.39,322.31]
  fixture(site,axis,a,m=>{
    for(const s of [-1,1]){
      const x=1.748*s
      for(const k of [-1,1]){
        m.post(x,-.056,k*.51,2.346,.057,post,9,.057,STEEL)
        sculpt(m,[x,2.286,k*.51],[.062,.069,.062],post,STEEL,7)
      }
      m.box(x,.108,0,.083,.179,.924,rail)
      m.box(s*2.341,.169,0,1.112,.107,1.099,deck,STEEL)
      m.box(s*2.341,.211,0,1.055,.056,1.069,mat,STEEL)
      for(const k of [-1,1])m.post(s*2.734,-.11,k*.42,.28,.074,post)
    }
    for(const s of [-1,1])m.tube([-1.749,2.075,s*.449],[1.749,2.075,s*.449],.034,.034,post,7,STEEL)
    for(let j=-5;j<=5;j++){
      const x=j*.313
      m.tube([x,2.071,-.45],[x,2.071,.45],.027,.027,rail,8,STEEL)
      if(j%2){
        for(const k of [-1,1])m.tube([x,2.077,k*.135],[x,1.901,k*.113],.016,.016,post,6,STEEL)
        m.tube([x,1.901,-.122],[x,1.901,.122],.019,.019,beige,8,STEEL)
      }
    }
  },islandY)
  for(const side of [-1,1]){
    for(const k of [-1,1])site.physics.outdoor.circle(...local(...axis,a,side*1.748,k*.51),.065,islandY-.1,2.44)
    site.physics.outdoor.box(...local(...axis,a,side*2.341,0),1.111,1.095,a,islandY-.043,.291)
  }
}
function islandGround(site:CampusProps){
  site.add(...island(...blue),m=>{
    const rnd=random(326319)
    m.slab(islandEdge,islandY+.008,0xc8ac8a,SOIL)
    for(const [a,b,len] of segments(islandEdge,true)){
      const intervals=a[0]>1119&&b[0]>1119?[[0,.418],[.595,1]]:[[0,1]]
      for(const [lo,hi] of intervals){
        const n=Math.ceil(len*(hi-lo)/3.66)
        for(let i=0;i<n;i++){
          const p=(j:number):Pt=>[lerp(a[0],b[0],lerp(lo,hi,j/n)),lerp(a[1],b[1],lerp(lo,hi,j/n))]
          span(m,p(i),p(i+1),islandY-.042,islandY-.042,tint(edge,.867+rnd()*.202),.109)
        }
      }
    }
    // Short golden panels seen at either side of the opening to the park.
    for(const [x,z] of [[1120.984,325.911],[1121.823,330.91]]){
      const angle=-1.391
      m.frame(x,islandY,z,angle,()=>{
        for(let i=-1;i<=1;i++){
          m.box(i*.976,.447,0,.947,.729,.081,beige,PAINT)
          for(let j=-4;j<=4;j++)m.box(i*.976+j*.099,.469,0,.078,.815-.096*(j/4)**2,.103,rail,PAINT)
          m.post(i*.976-.492,-.101,0,1.116,.045,post,9)
        }
        m.post(1.46,-.101,0,1.116,.045,post,9)
      })
    }
    for(const [x,z] of [[1121.303,326.984],[1121.735,329.821]]){
      sculpt(m,[x,islandY+.106,z],[.659,.447,.511],0xafa192,STONE,7)
    }
  })
  for(const p of [[1120.984,325.911],[1121.823,330.91]] as Ring)
    site.physics.outdoor.box(...p,2.893,.115,-1.391,islandY-.117,1.151)
  for(const [x,z] of [[1121.303,326.984],[1121.735,329.821]])
    site.physics.outdoor.circle(x,z,.493,islandY-.109,.677)
}
export function playIsland(site:CampusProps){
  const fences=railings()
  for(const [a,b,y,h] of fences)
    site.physics.outdoor.line(island(...a),island(...b),.056,islandY-.143,islandY+Math.max(y,h)+1.132)
  fixture(site,island(0,0),islandYaw,m=>{
    walkway(m,fences)
    turret(m)
  },islandY)
  islandGround(site)
  slides(site)
  grips(site)
}
