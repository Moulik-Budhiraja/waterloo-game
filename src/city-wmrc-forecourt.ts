import {wmrcWorld as W,wmrcYaw} from './city-wmrc-plan.ts'
import {paint} from './streets-paint.ts'
import {STONE,STEEL,WOOD,type Batch,type V} from './mesh.ts'
import type {CampusProps} from './site.ts'
import {segments,type Pt,type Ring} from './geo.ts'

const pi=Math.PI,stone=0x9a958a,concrete=0xb7b3a8,painted=0xe7c364

// The centre of the turning circle is landscaped with a granite boulder
// group. Keep the different split planes on each stone in the model.
function granite(m:Batch,u:number,v:number,r:number,h:number,a:number,col:number){
  const n=9
  const ring=(i:number,t:number,y:number):V=>{
    const k=i%n,q=k*2*pi/n+a
    const d=r*t*(1+.117*Math.sin(1.742*k+a))
    return [u+d*Math.sin(q)+.184*y,h*y+h*.085*Math.sin(1.87*k-a),v+d*Math.cos(q)*.839]
  }
  const top:V=[u+.12,h,v-.102]
  for(let i=0;i<n;i++){
    const b=ring(i,.97,-.238),c=ring(i+1,.97,-.238)
    const d=ring(i+1,1.005,.371),e=ring(i,1.005,.371)
    const f=ring(i+1,.631,.819),g=ring(i,.631,.819)
    m.quad(b,c,d,e,col,STONE)
    m.tri(e,d,f,col,STONE)
    m.tri(e,f,g,col,STONE)
    m.tri(g,f,top,col,STONE)
  }
}

function island(m:Batch){
  const r=4.223
  m.post(0,-.27,0,.406,r,concrete,42,r,STONE)
  m.post(0,.137,0,.042,r-.173,0x93806a,42,r-.204,STONE)
  m.frame(0,.181,0,0,()=>{
    for(const [x,z,w,h,a] of [[-.171,-.182,1.049,1.585,.903],[-.788,.672,.764,.869,1.314],
      [.823,.251,.516,.731,1.853],[.404,-1.025,.559,.461,2.318],
      [-2.738,.132,.771,.512,1.417],[.366,-3.102,.926,.414,.581],
      [1.975,2.197,.848,.383,.619],[-1.419,2.214,.52,.253,.918]]){
      granite(m,x,z,w,h,a,h>1?stone:0xb7ae9e)
    }
    for(let i=0;i<52;i++){
      const t=2*pi*i/52,d=1.407+(i%9)*.267,r=.091+.033*(i%4)
      const x=Math.cos(t)*d,z=Math.sin(t)*d
      m.post(x,-.022,z,.157,r,i%2?0xa79c8a:0x7e796f,6,r*.55,STONE)
      if(i%7===6)for(let j=0;j<9;j++){
        const a=j*.697
        m.tube([x,.024,z],[x+.164*Math.cos(a),.357+.38*Math.sin(j*1.076)**2,z+.164*Math.sin(a)],.032,.011,0x746242,4,WOOD)
      }
    }
  })
}
function hatch(m:Batch,site:CampusProps,p:Ring,slope:number,spacing=1.074){
  const g=site.plan.terrain
  const edge=(a:Pt,b:Pt,w:number)=>paint(m,g,W(...a),W(...b),w,painted,.023)
  for(const [a,b] of segments(p,true))edge(a,b,.122)
  const intercept=([u,v]:Pt)=>u-slope*v,rows=p.map(intercept)
  for(let k=Math.min(...rows)+spacing;k<Math.max(...rows);k+=spacing){
    const cuts=[]
    for(const [a,b] of segments(p,true)){
      const lo=intercept(a),hi=intercept(b)
      if((lo<k)===(hi<k))continue
      cuts.push(a[1]+(b[1]-a[1])*(k-lo)/(hi-lo))
    }
    cuts.sort((a,b)=>a-b)
    for(let i=1;i<cuts.length;i+=2)edge([k+slope*cuts[i-1],cuts[i-1]],[k+slope*cuts[i],cuts[i]],.109)
  }
}
export function recreationPlazas(site:CampusProps){
  const terrain=site.plan.terrain,out=site.physics.outdoor
  const [x,z]=W(143.012,83.327),y=terrain.at(x,z)
  site.add(x,z,m=>{
    m.frame(x,y,z,wmrcYaw,()=>island(m))
    hatch(m,site,[[146.378,80.811],[151.956,87.332],[151.373,88.684],[143.474,87.613],
      [145.412,86.891],[146.869,85.142],[147.324,83.425]],-1,1.643)
  })
  const d1=W(117.348,148.953),d2=W(143.718,148.953)
  site.add(...d1,m=>{
    hatch(m,site,[[117.348,149.812],[144.013,149.812],[149.114,152.459],[117.348,152.459]],-.733,1.582)
    paint(m,terrain,d1,d2,.593,0x9c6553,.017)
    paint(m,terrain,W(151.913,151.112),W(153.948,149.508),.593,0x9c6553,.017)
  })
  out.circle(x,z,1.263,y-.365,2.024)
  for(const [u,v] of [[140.274,83.459],[143.378,80.226],[144.987,85.524],[141.593,85.541]]){
    out.circle(...W(u,v),.603,y-.071,.622,false)
  }
  const [sx,sz]=W(-4.019,103.104)
  site.add(sx,sz,m=>{
    hatch(m,site,[[-13.448,105.351],[-10.073,102.454],[12.919,102.454],[14.872,102.843],[17.291,105.351]],.843,1.32)
    hatch(m,site,[[-8.587,105.41],[-6.225,105.41],[-6.225,111.781],[-8.587,111.781]],.236,1.037)
  })
  for(const [u,v,a] of [[132.395,76.457,wmrcYaw+.124],[127.583,70.392,wmrcYaw+.468],[4.991,101.683,wmrcYaw]]){
    const [X,Z]=W(u,v),h=terrain.at(X,Z)
    site.add(X,Z,m=>m.frame(X,h,Z,a,()=>{
      m.box(0,.365,0,.723,.713,.721,0x363e42,STEEL)
      m.box(0,.75,0,.823,.096,.822,0x596769,STEEL)
      for(let i=0;i<9;i++)m.post(.201*Math.sin(1.23*i),.782,.219*Math.cos(1.23*i),.133+(i%3)*.081,.144,
        i%3===0?0x8ca344:0x38582d,7,.092)
    }))
    out.box(X,Z,.761,.752,a,h-.129,1.093,false)
  }
}
