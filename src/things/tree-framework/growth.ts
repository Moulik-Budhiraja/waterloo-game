import {Vector3 as V,BufferGeometry,Float32BufferAttribute} from 'three'

export type Knot={dbh:number,height:number,x:number,z:number,base:number}
export type Species={key:string,kind:number,knots?:Knot[],profile?:number[],blade?:[number,number],aliases?:string[]}
export type Axis={parent:number,t:number,a:number,r:number,p:number[],m:number[],q:number[]}
export const habits=['spreading','upright','tiered']
export const outlines=[[.45,.93,1,.84,0],[.30,.70,1,.78,0],[1,.83,.57,.30,0]]
export const blades:[[number,number],[number,number],[number,number]]=[[.11,.1],[.08,.045],[.04,.002]]
const clamp=(x:number,a:number,b:number)=>Math.min(b,Math.max(a,x))
const positive=(v:number)=>Number.isFinite(v)&&v>0
export function validateGraph(axes:Axis[]){
  if(!axes.length)throw Error('Missing leader')
  axes.forEach(({parent,t,a,r,p,m,q},i)=>{
    if(!Number.isInteger(parent)||(i?parent<0||parent>=i:parent!==-1))throw Error('Cyclic or unknown parent')
    if(!positive(r)||t<0||t>1||[p,m,q].some(v=>v.length!==3)||![t,a,...p,...m,...q].every(Number.isFinite))throw Error('Invalid rest frame')
  })
}
export function catalogue(){
  const names=new Map<string,Species>()
  const normalize=(s:string)=>s.trim().toLowerCase().replace(/\s+/g,' ')
  function registerSpecies(profile:Species){
    const copy=structuredClone(profile),{key,kind,knots,blade}=copy
    const keys=[key,...copy.aliases??[]].map(normalize)
    if(!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(key)||!habits[kind]||keys.some(k=>!k||names.has(k))||new Set(keys).size!==keys.length)throw Error('Duplicate or invalid species')
    if(knots&&(knots[0]?.dbh!==3||knots.at(-1)?.dbh!==90||knots.some(({dbh,height,x,z,base},i)=>
      ![dbh,height,x,z].every(positive)||!(base>=0&&base<height)||i>0&&dbh<=knots[i-1].dbh)))throw Error('Invalid growth knots')
    if(blade&&!blade.every(positive)||copy.profile&&(copy.profile.length!==5||copy.profile.some(v=>!(v>=0&&v<=1))))throw Error('Invalid crown')
    keys.forEach(k=>names.set(k,copy))
    return ()=>keys.forEach(k=>{if(names.get(k)===copy)names.delete(k)})
  }
  habits.forEach((key,kind)=>registerSpecies({key,kind}))
  return {registerSpecies,resolve:(name:string)=>structuredClone(names.get(normalize(name)))}
}
export function dimensions(species:Species,diameter?:number,height?:number){
  if(diameter!==undefined&&!positive(diameter)||height!==undefined&&!positive(height))throw Error('Invalid dimension')
  const dbh=diameter??clamp(((height??7)-2.36)/.332,3,90),d=clamp(dbh,3,90)
  const {kind,knots}=species
  let h=height??clamp(2.36+.332*d,3.65,22),x=h*[.38,.28,.21][kind],z=x,base=h*[.30,.34,.10][kind]
  if(knots){
    const i=Math.max(1,knots.findIndex(k=>k.dbh>=d)),a=knots[i-1],b=knots[i],t=(d-a.dbh)/(b.dbh-a.dbh)
    const at=(k:keyof Knot)=>t===1?b[k]:a[k]+t*(b[k]-a[k])
    h=height??at('height');x=at('x');z=at('z');base=at('base')*h/at('height')
  }
  return {kind,dbh,lookup:d,inferred:diameter===undefined,h,x,z,base,ring:h>1.3?1.3:h/2,r:dbh/200,
    profile:species.profile??outlines[kind],blade:species.blade??blades[kind]}
}
const vertical=new V(0,1,0)
const dir=(a:number)=>new V(Math.cos(a),0,Math.sin(a))
type Frame={p:V,m:V,q:V,r:number,reach:number,depth:number,a:number}
function along(f:Frame,t:number){
  const l=f.p.distanceTo(f.m),s=l/(l+f.m.distanceTo(f.q))
  return t<s?f.p.clone().lerp(f.m,t/s):f.m.clone().lerp(f.q,(t-s)/(1-s))
}
export function pose(axes:Axis[],d:ReturnType<typeof dimensions>,wood:BufferGeometry,leaves:BufferGeometry,
  sx=Infinity,sz=Infinity,foot=Infinity){
  validateGraph(axes)
  const {r,h,base,profile,ring,kind,blade:[length,width]}=d
  if(r>Math.min(sx,sz,foot))throw Error('Stem outside fitted outline')
  const flare=Math.min(1.3*r,foot),evergreen=kind===2
  const taper=(y:number)=>y<ring?r+(flare-r)*(1-Math.max(0,y)/ring):r*(1-.94*(y-ring)/(h-ring))
  const frames:Frame[]=[]
  for(const {parent,t,a} of axes){
    if(parent<0){frames.push({p:new V(),m:vertical.clone().multiplyScalar(h/2),q:vertical.clone().multiplyScalar(h),r,reach:0,depth:0,a});continue}
    const f=frames[parent],depth=f.depth+1,y=base+t*(h-base),j=Math.min(3,Math.floor(t*4))
    const p=parent?along(f,t):new V(0,y,0)
    const reach=parent?f.reach:(profile[j]+(profile[j+1]-profile[j])*(4*t-j))*Math.min(d.x,d.z,sx,sz)
    const span=reach*[0,.75,.25,.1][depth],q=p.clone().addScaledVector(dir(a),span)
    q.y=Math.min(h,p.y+(parent?span*(depth===2?.24:.45):.25*(h-base)/(evergreen?8:12)))
    const m=p.clone().lerp(q,.5)
    if(!parent)m.y=clamp(m.y+(evergreen?-.08:.08)*span,base,h)
    frames.push({p,m,q,r:.35*(parent?f.r*(1-.8*t):taper(y)),reach,depth,a})
  }
  let maxEllipse=0
  for(const geometry of [wood,leaves]){
    const pos=geometry.getAttribute('position'),uv=[]
    for(let i=0;i<pos.count;i++){
      const id=geometry.getAttribute('_axis').getX(i),t=geometry.getAttribute('_arc').getX(i),u=geometry.getAttribute('_ring').getX(i)
      const f=frames[id]
      let v:V
      if(geometry===wood){
        const y=t===1.3||Math.abs(t-1.3)<1e-5?ring:t>1.31?h:t
        const radius=id?f.r*(1-.8*t):taper(y),angle=u*Math.PI*2
        v=id?along(f,t):new V(0,y,0)
        const right=id?dir(f.a+Math.PI/2):new V(1,0,0)
        v.addScaledVector(right,radius*Math.cos(angle)).addScaledVector(id?vertical:new V(0,0,1),radius*Math.sin(angle))
        uv.push(u*2*Math.PI*f.r,id?f.p.distanceTo(v):y)
      }else{
        const side=Math.floor(u/2),row=u-side*2,a=f.a+t*Math.PI/2
        const extent=Math.max(length,.18*f.reach),cols=Math.floor(2*extent/width),rows=Math.floor(2*extent/length)
        const w=width*cols*.5,l=length*rows*.5,tilt=.37+.19*t
        v=along(f,(t+1)/4).addScaledVector(dir(a),side*w).addScaledVector(dir(a+Math.PI/2),(row*2-1)*l*Math.cos(tilt))
        v.y=clamp(v.y+(row*2-1)*l*Math.sin(tilt)-Math.abs(side)*w*.18,base,h)
        uv.push((side+1)*cols/2,row*rows)
      }
      const norm=Math.hypot(v.x/sx,v.z/sz)
      if(norm>1){v.x/=norm;v.z/=norm}
      maxEllipse=Math.max(maxEllipse,Math.hypot(v.x/sx,v.z/sz))
      pos.setXYZ(i,v.x,v.y,v.z)
    }
    geometry.setAttribute('uv',new Float32BufferAttribute(uv,2));geometry.computeVertexNormals();geometry.computeBoundingSphere();geometry.computeBoundingBox()
  }
  return {frames,maxEllipse,clusters:leaves.getAttribute('position').count/6}
}
