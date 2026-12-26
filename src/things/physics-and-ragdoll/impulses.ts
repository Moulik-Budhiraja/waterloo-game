import {Vector3 as V} from 'three'
import {axes,check,clamp,cross,delta,vec} from './shapes.ts'
import {angular,Body,dt,spinFromMomentum,type State} from './body.ts'
import {at,manifold,type Pair} from './collision.ts'

export type Material={friction:number,restitution:number}
export type Surface=Material|((states:readonly State[],step:number)=>Material)
export function valid(m:Material){
  check(m.friction>=0&&m.friction<=2&&m.restitution>=0&&m.restitution<=1,'invalid surface')
  return {friction:m.friction,restitution:m.restitution}
}
export const defaults=new Map<string,Material>(Object.entries({
  hard:[.6,.2],wall:[.6,.2],road:[.7,.14],turf:[.8,.1],flesh:[.8,.1],paper:[.5,.05],rubber:[.8,.8]
}).map(([key,[friction,restitution]])=>[key,{friction,restitution}]))
export function mix(a:Material,b:Material):Material{
  return {friction:Math.sqrt(a.friction*b.friction),restitution:Math.min(a.restitution,b.restitution)}
}
export function k(body:Body,point:V,n:V){
  if(!body.im)return 0
  const axis=cross(delta(point,body.p),n)
  return body.im+axis.dot(axis.clone().applyMatrix3(body.inverse))
}
export function transfer(a:Body,b:Body,pointA:V,pointB:V,j:V){
  b.apply(j,pointB)
  a.apply(j.clone().negate(),pointA)
}
export type Cache={normal:V,impulse:number,friction:V}
export type Contact={pair:Pair,point:V,n:V,armA:V,armB:V,imA:number,imB:number,
  closing:number,K:number,rebound:number,key:string,mu:number,friction:V,impulse:number,warm:number,
  incoming?:{va:V,vb:V,warmFriction:V,slip:number,energy:number}}
export function constraints(pair:Pair,s:ReturnType<typeof at>,m:Material,report=true,rows:Contact[]=[],slots:Contact[]=[]){
  const {a,b,witness}=pair,{n}=s
  const keys=witness&&(witness.keys??=new Map())
  const points=manifold(pair,s)
  for(let i=0;i<points.length;i++){
    const {point,id}=points[i]
    const row=slots[rows.length]
    const armA=(row?.armA??new V()).subVectors(point,a.p),armB=(row?.armB??new V()).subVectors(point,b.p)
    const u=a.w,v=b.w
    const ax=u.y*armA.z-u.z*armA.y+a.v.x,ay=u.z*armA.x-u.x*armA.z+a.v.y,az=u.x*armA.y-u.y*armA.x+a.v.z
    const bx=v.y*armB.z-v.z*armB.y+b.v.x,by=v.z*armB.x-v.x*armB.z+b.v.y,bz=v.x*armB.y-v.y*armB.x+b.v.z
    const x=ax-bx,y=ay-by,z=az-bz
    const speed=x*n.x+y*n.y+z*n.z,closing=Math.max(0,speed)
    const K=tangentK(a,armA,n,a.im)+tangentK(b,armB,n,b.im)
    const rebound=closing>=.5?closing*m.restitution:0
    let key=keys?.get(id)
    if(key===undefined){
      key=pair.key+'/'+id
      // Reuse common feature keys without retaining a hull's entire
      // edge cross-product as it tumbles against another hull.
      if(keys&&keys.size<32)keys.set(id,key)
    }
    // Ongoing supports still solve all twelve sweeps. Only a potential
    // impact needs its original velocities after other rows have run.
    const incoming=report?{va:new V(ax,ay,az),vb:new V(bx,by,bz),warmFriction:new V(),
      slip:rel.set(x,y,z).addScaledVector(n,-speed).length(),energy:K?closing*closing/(2*K):0}:undefined
    // The warm-start cache retains the normal and friction after the
    // row is recycled. Give each new solve its own friction vector.
    if(row){
      row.pair=pair;row.point=point;row.n=n;row.imA=a.im;row.imB=b.im
      row.closing=closing;row.K=K;row.rebound=rebound;row.key=key;row.mu=m.friction
      row.friction=new V();row.impulse=row.warm=0;row.incoming=incoming
      rows.push(row)
    }else{
      const fresh={pair,point,n,armA,armB,imA:a.im,imB:b.im,closing,K,rebound,key,mu:m.friction,
        friction:new V(),impulse:0,warm:0,incoming}
      slots[rows.length]=fresh
      rows.push(fresh)
    }
  }
  return rows
}
// A later contact can release the whole skeleton, changing other rows'
// moment arms and inverse masses. From here through all twelve sweeps
// only velocities and momentum change.
export function prepareContact(c:Contact){
  const {a,b}=c.pair
  c.armA.subVectors(c.point,a.p);c.armB.subVectors(c.point,b.p)
  c.imA=a.im;c.imB=b.im
}
// The resultant of a symmetric, closing face contact passes through both
// centres. Start the iterations at that exact solution. A corner, a rotating
// face or tangential approach still needs the general point solve.
export function centredFace(cs:Contact[]){
  if(cs.length!==4||cs.some(c=>c.pair!==cs[0].pair))return
  const {pair:{a,b},closing,n,rebound}=cs[0]
  if(!closing||a.group!=='car'||b.group!=='car'||a.w.lengthSq()+b.w.lengthSq()>1e-16||
    cs.some(c=>c.incoming!.slip>1e-8||Math.abs(c.closing-closing)>1e-8))return
  const centre=new V()
  for(const c of cs)centre.addScaledVector(c.point,.25)
  for(const body of [a,b])if(delta(centre,body.p).projectOnPlane(n).lengthSq()>1e-16)return
  const impulse=(closing+rebound)/(a.im+b.im)
  for(const c of cs)c.impulse=impulse/4
  transfer(a,b,centre,centre,n.clone().multiplyScalar(impulse))
}
export function warmStart(c:Contact,cache?:Cache){
  if(!cache||cache.normal.dot(c.n)<.99||c.closing>=.5||!c.K)return
  c.impulse=c.warm=cache.impulse
  c.friction.copy(cache.friction).projectOnPlane(c.n)
  c.incoming?.warmFriction.copy(c.friction)
  const {a,b}=c.pair,j=work.copy(c.friction).addScaledVector(c.n,c.impulse)
  if(c.imB){b.v.addScaledVector(j,c.imB);b.twist(rel.crossVectors(c.armB,j))}
  if(c.imA){a.v.addScaledVector(j,-c.imA);a.twist(rel.crossVectors(j,c.armA))}
}
// Contact rows are solved serially. Reuse scratch vectors in the twelve
// sweeps without retaining mutable references in the cache or event.
const rel=new V(),work=new V()
function tangentK(b:Body,arm:V,n:V,im:number){
  if(!im)return 0
  const x=arm.y*n.z-arm.z*n.y,y=arm.z*n.x-arm.x*n.z,z=arm.x*n.y-arm.y*n.x
  const e=b.inverse.elements
  return im+(x*(e[0]*x+e[3]*y+e[6]*z)+y*(e[1]*x+e[4]*y+e[7]*z)+z*(e[2]*x+e[5]*y+e[8]*z))
}
export function solve(c:Contact){if(c.K)solveRows([c],0)}
// Consecutive contacts often share the first body. Keep its velocity
// and momentum in locals until another body takes its place. Apply each
// impulse to the other side immediately and flush both before any joint.
export function solveRows(rows:Contact[],first:number,count=1){
  if(!rows.length)return
  let a=rows[first&1?rows.length-1:0].pair.a,e=a.inverse.elements
  let {x:vx,y:vy,z:vz}=a.v,{x:wx,y:wy,z:wz}=a.w,{x:mx,y:my,z:mz}=a.momentum
  for(let i=first;i<first+count;i++)for(let j=0;j<rows.length;j++){
    const c=rows[i&1?rows.length-1-j:j]
    if(!c.K)continue
    if(a!==c.pair.a){
      a.v.set(vx,vy,vz);a.momentum.set(mx,my,mz);a.w.set(wx,wy,wz)
      a=c.pair.a;e=a.inverse.elements
      vx=a.v.x;vy=a.v.y;vz=a.v.z
      wx=a.w.x;wy=a.w.y;wz=a.w.z
      mx=a.momentum.x;my=a.momentum.y;mz=a.momentum.z
    }
    const b=c.pair.b,{n,armA:r,armB:s,friction:f}=c
    const dynamic=b.mode!=='static'
    // The friction pass sees the velocity after the normal impulse.
    for(let pass=0;pass<2;pass++){
      if(pass&&!c.mu)break
      let x=wy*r.z-wz*r.y+vx,y=wz*r.x-wx*r.z+vy,z=wx*r.y-wy*r.x+vz
      if(dynamic){
        x-=b.w.y*s.z-b.w.z*s.y+b.v.x
        y-=b.w.z*s.x-b.w.x*s.z+b.v.y
        z-=b.w.x*s.y-b.w.y*s.x+b.v.z
      }
      let dx:number,dy:number,dz:number
      if(!pass){
        const speed=x*n.x+y*n.y+z*n.z
        const next=Math.max(0,c.impulse+(speed+c.rebound)/c.K)
        const previous=c.impulse
        c.impulse=next
        if(next===previous)continue
        const scale=next-previous
        dx=n.x*scale;dy=n.y*scale;dz=n.z*scale
      }else{
        const d=(n.x*x+n.y*y+n.z*z)/n.lengthSq()
        x-=n.x*d;y-=n.y*d;z-=n.z*d
        const length=Math.sqrt(x*x+y*y+z*z)
        if(length<1e-12)break
        const scale=1/length
        x*=scale;y*=scale;z*=scale
        const ax=r.y*z-r.z*y,ay=r.z*x-r.x*z,az=r.x*y-r.y*x
        let K=c.imA?c.imA+(ax*(e[0]*ax+e[3]*ay+e[6]*az)+ay*(e[1]*ax+e[4]*ay+e[7]*az)+az*(e[2]*ax+e[5]*ay+e[8]*az)):0
        if(c.imB)K+=tangentK(b,s,rel.set(x,y,z),c.imB)
        const change=length/K
        x=f.x+x*change;y=f.y+y*change;z=f.z+z*change
        // Preserve the separate normalization and Coulomb clamp.
        const size=Math.sqrt(x*x+y*y+z*z),unit=1/(size||1),force=Math.max(0,Math.min(c.mu*c.impulse,size))
        x=x*unit*force;y=y*unit*force;z=z*unit*force
        dx=x-f.x;dy=y-f.y;dz=z-f.z;f.set(x,y,z)
      }
      if(c.imB){
        const {v,momentum:m}=b
        v.x+=dx*c.imB;v.y+=dy*c.imB;v.z+=dz*c.imB
        m.x+=s.y*dz-s.z*dy;m.y+=s.z*dx-s.x*dz;m.z+=s.x*dy-s.y*dx
        spinFromMomentum(b)
      }
      if(c.imA){
        vx-=dx*c.imA;vy-=dy*c.imA;vz-=dz*c.imA
        mx+=dy*r.z-dz*r.y;my+=dz*r.x-dx*r.z;mz+=dx*r.y-dy*r.x
        wx=e[0]*mx+e[3]*my+e[6]*mz;wy=e[1]*mx+e[4]*my+e[7]*mz;wz=e[2]*mx+e[5]*my+e[8]*mz
      }
    }
  }
  a.v.set(vx,vy,vz);a.momentum.set(mx,my,mz);a.w.set(wx,wy,wz)
}
export function separate(p:Pair,initial=false){
  const {a,b,witness:w}=p
  if(!initial&&w?.result&&a.q.equals(w.qa)&&b.q.equals(w.qb)){
    // Translation alone preserves every separating axis. The old one
    // bounds penetration from above, even when a new face wins.
    const {n,gap}=w.result
    if(gap+work.subVectors(b.p,w.pb).dot(n)-work.subVectors(a.p,w.pa).dot(n)>=-.001)return
  }
  const {gap,n}=at(p,0,!initial),sum=a.im+b.im
  if(!sum||gap>=0)return
  const distance=initial?-gap:Math.min(.005,Math.max(0,-gap-.001)*.25)
  a.p.addScaledVector(n,-distance*a.im/sum)
  b.p.addScaledVector(n,distance*b.im/sum)
}

export type JointDef={
  id:string,kind:'fixed'|'ball'|'hinge'|'distance'|'rope',a:Body['handle'],b:Body['handle'],
  anchorA?:[number,number,number],anchorB?:[number,number,number],axis?:[number,number,number],
  length?:number,min?:number,max?:number,target?:number,maxForce?:number,breakImpulse?:number,collide?:boolean
}

export function joint(def:JointDef,a:Body,b:Body){
  const {kind,min=-Infinity,max=Infinity,breakImpulse=Infinity,maxForce=Infinity}=def
  const axis=vec(def.axis??[0,1,0]).normalize()
  const la=vec(def.anchorA),lb=vec(def.anchorB)
  const rest=a.q.clone().invert().multiply(b.q)
  const rope=kind==='rope',line=kind==='distance'||rope
  const length=def.length??0
  check(['rope','fixed','hinge','distance','ball'].includes(kind)&&a!==b&&def.id&&axis.lengthSq()>0&&min<=max&&length>=0&&Number.isFinite(length)&&
    (def.target===undefined||Number.isFinite(def.target))&&maxForce>=0&&breakImpulse>=0,'invalid joint')
  const cap=Math.min(maxForce*dt,breakImpulse)
  const total=new V(),torque=new V()
  let broken=false
  function anchors(t=0){
    const l=t?a.predicted(t):a,r=t?b.predicted(t):b
    const p=la.clone().applyQuaternion(l.q).add(l.p),q=lb.clone().applyQuaternion(r.q).add(r.p)
    return {p,q,d:delta(q,p)}
  }
  function limit(sum:V,change:V){
    const next=sum.clone().add(change)
    if(next.length()>=breakImpulse-1e-10&&breakImpulse<=cap&&change.lengthSq())broken=true
    next.clampLength(0,cap)
    change.subVectors(next,sum)
    sum.copy(next)
    return change
  }
  function solve(){
    if(broken)return
    const {p,q,d}=anchors(),distance=d.length()
    if(rope&&distance<length-1e-7)return
    const n=distance?d.normalize():axes[0]
    for(const u of line?[n]:axes){
      const K=k(a,p,u)+k(b,q,u)
      if(!K)continue
      const relative=delta(a.pointVelocity(p),b.pointVelocity(q)).dot(u)
      const speed=line?(def.target??0):0
      const j=(relative+speed)/K
      transfer(a,b,p,q,limit(total,u.clone().multiplyScalar(rope?Math.min(j,-total.dot(u)):j)))
      if(broken)return
    }
    if(kind!=='fixed'&&kind!=='hinge')return
    const spinAxis=axis.clone().applyQuaternion(a.q)
    const theta=angular(a.q.clone().multiply(rest),b.q,1)
    const angle=theta.dot(spinAxis)
    const u=cross(spinAxis,Math.abs(spinAxis.x)<.9?axes[0]:axes[1]).normalize()
    for(const v of [u,cross(spinAxis,u),spinAxis]){
      const relative=delta(b.w,a.w).dot(v)
      let goal=0
      if(v===spinAxis&&kind==='hinge'){
        goal=clamp(def.target??relative,Math.min(0,(min-angle)/dt),Math.max(0,(max-angle)/dt))
      }
      const K=v.dot(v.clone().applyMatrix3(a.inverse))+v.dot(v.clone().applyMatrix3(b.inverse))
      if(!K)continue
      const impulse=limit(torque,v.clone().multiplyScalar((goal-relative)/K))
      b.twist(impulse);a.twist(impulse.negate())
      if(broken)return
    }
  }
  return {
    a,b,def,solve,get broken(){return broken},get impulse(){return Math.max(total.length(),torque.length())},
    reset(){total.setScalar(0);torque.setScalar(0)},
    taut(t:number){
      if(broken||!rope||anchors().d.length()>=length-1e-7||anchors(t).d.length()<length-1e-9)return
      let left=0,right=t
      for(let i=0;i<20;i++){
        const mid=(left+right)/2
        if(anchors(mid).d.length()>=length)right=mid
        else left=mid
      }
      return right
    },
    correct(){
      if(broken||!(a.im+b.im)||Number.isFinite(maxForce))return
      const {d}=anchors(),e=d.length()-(line?length:0)
      if(rope&&e<=0)return
      d.normalize().multiplyScalar(clamp(e*.25,-.005,.005)/(a.im+b.im))
      a.p.addScaledVector(d,a.im)
      b.p.addScaledVector(d,-b.im)
    }
  }
}
export type Joint=ReturnType<typeof joint>&{prepare?:()=>void,aligned?:()=>boolean}
