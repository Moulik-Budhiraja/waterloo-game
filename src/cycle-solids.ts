import {Vector3,type Matrix4} from 'three'

// Round-ended rods around the parts of a parked bicycle and its rack. Every
// new bicycle is compared with the whole row, including the next module.
export type Rod={a:Vector3,b:Vector3,r:number}
type P=[number,number,number]
const tau=Math.PI*2
const v=(p:P)=>new Vector3(...p)
const rod=(a:P,b:P,r:number):Rod=>({a:v(a),b:v(b),r})
const chain=(p:P[],r:number)=>p.slice(1).map((q,i)=>rod(p[i],q,r))
function wheel(z:number):Rod[]{
  const at=(i:number,r:number):P=>[0,.35+r*Math.cos(tau*i/16),z+r*Math.sin(tau*i/16)]
  const rim=Array.from({length:17},(_,i)=>at(i,.334))
  return [...chain(rim,.02),...Array.from({length:8},(_,i)=>rod(at(i,.32),at(i+8,.32),.006)),rod([-.07,.35,z],[.07,.35,z],.024)]
}
// Headset axis from tools/racks.py. The fork, wheel and bar turn about it.
const head=new Vector3(0,.72,-.522+.37*.3443),axis=new Vector3(0,1,.3443).normalize()
const front=[
  ...wheel(-.57),
  ...[-1,1].flatMap(s=>chain([[s*.044,.708,-.4],[s*.053,.41,-.517],[s*.053,.35,-.57]],.016)),
  ...[-1,1].flatMap(s=>[...chain([[0,1.018,-.352],[s*.15,1.06,-.328],[s*.247,1.06,-.288],[s*.362,1.06,-.24]],.0195),
    ...chain([[s*.225,1.056,-.311],[s*.24,1.048,-.333],[s*.343,1.04,-.3]],.008),
    ...chain([[s*.213,1.056,-.313],[s*.165,1.04,-.418],[s*.085,.985,-.448],[s*.03,.89,-.435]],.004)]),
  rod([0,.72,-.395],[0,1.0,-.305],.0235),rod([0,.965,-.372],[0,.965,-.418],.024),
  ...chain([[0,.71,-.49],[0,.716,-.55],[0,.688,-.71],[0,.6,-.838]],.025)
]
const bar=(s:number):P=>[s*.058,.757,0]
const fixed=[
  ...wheel(.57),
  rod([0,.772,-.377],[0,.31,.1],.019),rod([0,.842,-.353],[0,.755,.228],.0165),rod([0,.31,.1],[0,.89,.266],.0175),
  ...[-1,1].flatMap(s=>[
    rod([s*.034,.322,.22],[s*.064,.35,.57],.0115),rod([s*.0335,.7,.27],[s*.064,.36,.57],.0115),
    ...chain([[bar(s)[0],.757,.375],[bar(s)[0],.757,.735]],.008),rod([s*.07,.368,.572],[s*.058,.757,.6],.007),
    rod([s*.066,.31,.1],[s*.084,.31+s*.15,.1],.0125),
    rod([s*.112,.31+s*.15,.068],[s*.18,.31+s*.15,.068],.0135),rod([s*.112,.31+s*.15,.132],[s*.18,.31+s*.15,.132],.0135)
  ]),
  ...[-.12,-.03,.06,.14].map(z=>rod([-.058,.757,.57+z],[.058,.757,.57+z],.006)),
  ...chain([[0,.9,.09],[0,.915,.2],[0,.915,.3]],.028),
  ...[-1,1].flatMap(s=>chain([[s*.022,.914,.14],[s*.052,.916,.28],[s*.048,.916,.36]],.032)),
  ...chain([[0,.532,.252],[0,.69,.44],[0,.72,.6],[0,.66,.78]],.025),
  rod([-.034,.735,.742],[.034,.735,.742],.018),
  rod([.0445,.31,.1],[.0445,.31,.18],.09),rod([.046,.35,.57],[.05,.21,.57],.035),
  rod([-.03,.302,.178],[-.178,.012,.262],.016)
]
// The ring lock: both legs, the closed end and the bar.
const lock=[...chain([[.098,0,-.047],[-.098,0,-.047],[-.098,0,.047],[.098,0,.047]],.0065),rod([.098,0,-.084],[.098,0,.084],.0172)]
const move=(r:Rod,m:Matrix4):Rod=>({a:r.a.clone().applyMatrix4(m),b:r.b.clone().applyMatrix4(m),r:r.r})
export function bikeSolids(matrix:Matrix4,steer:number):Rod[]{
  const turn=(q:Vector3)=>q.clone().sub(head).applyAxisAngle(axis,steer).add(head).applyMatrix4(matrix)
  return [...front.map(r=>({a:turn(r.a),b:turn(r.b),r:r.r})),...fixed.map(r=>move(r,matrix))]
}
export const lockSolids=(matrix:Matrix4)=>lock.map(r=>move(r,matrix))
export const steelSolids=(matrix:Matrix4,path:Vector3[],r:number)=>path.slice(1).map((b,i)=>move({a:path[i],b,r},matrix))

const d=new Vector3(),e=new Vector3(),w=new Vector3()
export function clearance(p:Rod,q:Rod){
  // Closest approach of two segments, less both radii.
  d.subVectors(p.b,p.a);e.subVectors(q.b,q.a);w.subVectors(p.a,q.a)
  const a=d.dot(d),c=e.dot(e),b=d.dot(e),f=d.dot(w),g=e.dot(w),n=a*c-b*b
  const hold=(t:number)=>Math.max(0,Math.min(1,t))
  let s=n>1e-10?hold((b*g-c*f)/n):0,t=c>1e-10?(b*s+g)/c:0
  if(t<0){t=0;s=a>1e-10?hold(-f/a):0}
  else if(t>1){t=1;s=a>1e-10?hold((b-f)/a):0}
  return w.addScaledVector(d,s).addScaledVector(e,-t).length()-p.r-q.r
}
export function closest(p:Rod[],q:Rod[],limit=-Infinity){
  let best=Infinity
  for(const a of p)for(const b of q){
    best=Math.min(best,clearance(a,b))
    if(best<limit)return best
  }
  return best
}
