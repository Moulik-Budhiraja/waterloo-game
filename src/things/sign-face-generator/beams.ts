import * as T from 'three'
import type {Face} from './catalogue.ts'
import {unit} from './condition.ts'

type Triple=[number,number,number]
/** Delivered lux at the receiver, including incidence, falloff and path transmission once. */
export type Spot={
  key:string,revision:number,world:string,position:Triple,axis:Triple,range:number,halfAngle:number,
  tint:Triple,enabled:boolean,incidentLux:number|((point:Triple,normal:Triple)=>number)
}
export type Snapshot={revision:number,spots:Spot[]}
const capacity=8,grid=8
function valid(n:number){return Number.isSafeInteger(n)&&n>=0}
function same(a:Spot,b:Spot){
  return a.incidentLux===b.incidentLux&&a.world===b.world&&a.enabled===b.enabled&&
    a.range===b.range&&a.halfAngle===b.halfAngle&&['position','axis','tint'].every(k=>{
      const key=k as 'position'|'axis'|'tint'
      return a[key].every((v,i)=>v===b[key][i])
    })
}
export function snapshots(){
  let current:Snapshot={revision:-1,spots:[]}
  return {current:()=>current,clear(){current={revision:-1,spots:[]}},setBeams({revision,spots}:Snapshot){
    if(!valid(revision)||revision<=current.revision)throw Error('Stale beam snapshot')
    const latest=new Map<string,Spot>(),seen=new Map<string,Spot>()
    for(const s of spots){
      if(!s.key||!valid(s.revision)||!s.world||typeof s.enabled!=='boolean'||
        ![s.axis,s.position,s.tint].every(v=>v.length===3&&v.every(Number.isFinite))||
        !Math.hypot(...s.axis)||s.tint.some(v=>v<0)||!(s.range>0&&Number.isFinite(s.range))||
        !(s.halfAngle>0&&s.halfAngle<=90)||
        !(typeof s.incidentLux==='function'||Number.isFinite(s.incidentLux)&&s.incidentLux>=0))
        throw Error('Invalid headlamp '+s.key)
      const id=JSON.stringify([s.key,s.revision]),prior=seen.get(id)
      if(prior&&!same(prior,s))throw Error('Conflicting headlamp '+s.key)
      seen.set(id,s)
      if((latest.get(s.key)?.revision??-1)<s.revision)
        latest.set(s.key,{...s,axis:[...s.axis],position:[...s.position],tint:[...s.tint]})
    }
    const active=[...latest.values()].filter(s=>s.enabled&&Math.max(...s.tint)>0)
    if(active.length>capacity)throw Error('Too many active sign beams')
    current={revision,spots:active}
  }}
}

// Sample the lighting owner's bounded delivery field once per revision or move.
// All directions, cone and range tests remain per fragment. Never trace gameplay rays.
export function receiver(face:Face,world:string){
  const origin=new Float32Array(capacity*4),axis=origin.slice(),colour=origin.slice()
  const gains=new Float32Array(capacity*grid*grid)
  const width=face.layout.width*.001,height=face.entry.height*.001
  const basis=new T.Matrix3(),normalMatrix=new T.Matrix3()
  const uniforms={sfBasis:{value:basis},sfNormals:{value:normalMatrix},sfOrigin:{value:origin},sfAxis:{value:axis},sfTint:{value:colour},
    sfGain:{value:gains},sfSize:{value:[width,height]},sfCount:{value:0}}
  let revision=-1
  const pose=new T.Matrix4()
  function update(snapshot:Snapshot,mount:T.Matrix4){
    if(snapshot.revision===revision&&mount.equals(pose))return
    const inverse=mount.clone().invert(),centre=new T.Vector3().setFromMatrixPosition(mount)
    basis.setFromMatrix4(mount);normalMatrix.getNormalMatrix(mount)
    const radius=(Math.hypot(width,height)*.5+.01)*mount.getMaxScaleOnAxis()
    let n=0
    for(const s of snapshot.spots){
      const peak=Math.max(...s.tint)
      if(!s.enabled||s.world!==world||!peak)continue
      const p=new T.Vector3(...s.position)
      if(p.distanceTo(centre)>s.range+radius)continue
      p.applyMatrix4(inverse)
      const dir=new T.Vector3(...s.axis).normalize()
      origin.set([...p.toArray(),s.range],4*n)
      axis.set([...dir.toArray(),Math.cos(s.halfAngle*Math.PI/180)],4*n)
      colour.set(s.tint.map(v=>v/peak),4*n)
      const front=p.z>0,normal=new T.Vector3(0,0,front?1:-1).applyNormalMatrix(normalMatrix).toArray()
      const z=front?(face.entry.family==='cw-611'?.002:.003):0
      const offset=n*grid*grid
      if(typeof s.incidentLux==='number')gains.fill(unit(s.incidentLux/10),offset,offset+grid*grid)
      else for(let i=0;i<grid*grid;i++){
        const q=new T.Vector3(((i%grid+.5)/grid-.5)*width,((Math.floor(i/grid)+.5)/grid-.5)*height,z)
        const lux=s.incidentLux(q.applyMatrix4(mount).toArray(),normal)
        gains[offset+i]=Number.isFinite(lux)?unit(lux/10):0
      }
      n++
    }
    uniforms.sfCount.value=n
    revision=snapshot.revision;pose.copy(mount)
  }
  return {uniforms,update}
}

export const reflection=`
uniform int sfCount;
uniform mat3 sfBasis,sfNormals;
uniform vec4 sfOrigin[${capacity}],sfAxis[${capacity}],sfTint[${capacity}],sfGain[${capacity*grid*grid/4}];
uniform vec2 sfSize;
float angular(float a,float b){
  if(a>=6.||b>=80.)return 0.;
  vec3 low=vec3(250.,150.,110.),middle=vec3(180.,100.,95.),high=vec3(5.,2.5,1.5);
  vec3 row=a<=.33?mix(low,middle,clamp((a-.2)/.13,0.,1.)):
    a<=2.?mix(middle,high,(a-.33)/1.67):high*((6.-a)*.25);
  return (b<=30.?mix(row.x,row.y,clamp((b-5.)/25.,0.,1.)):
    b<=40.?mix(row.y,row.z,(b-30.)*.1):row.z*((80.-b)*.025))/250.;
}
// atan of cross and dot retains sub-degree resolution near alignment.
float degreesBetween(vec3 u,vec3 v){
  return degrees(atan(length(cross(u,v)),clamp(dot(u,v),-1.,1.)));
}
vec3 retro(vec3 point,vec3 N,vec3 eye){
  N=normalize(sfNormals*N);
  vec3 V=sfBasis*(eye-point),energy=vec3(0.);
  if(dot(V,V)<1.e-12||dot(V,N)<=0.)return energy;
  V=normalize(V);
  ivec2 ij=ivec2(clamp((point.xy/sfSize+.5)*${grid}.,0.,${grid-1}.));
  int cell=ij.y*${grid}+ij.x;
  for(int i=0;i<sfCount;i++){
    vec3 L=sfBasis*(sfOrigin[i].xyz-point);
    float dist=length(L);
    if(dist<1.e-6||dist>sfOrigin[i].w||dot(L,N)<=0.)continue;
    L/=dist;
    if(dot(-L,sfAxis[i].xyz)<sfAxis[i].w)continue;
    float gain=sfGain[i*${grid*grid/4}+cell/4][cell%4];
    energy+=gain*angular(degreesBetween(L,V),degreesBetween(L,N))*sfTint[i].rgb;
  }
  return min(vec3(1.),energy);
}`
