import {ShapeUtils,Vector2} from 'three'
import {inRing,local,segments,winding,type Pt,type Ring} from './geo.ts'
import {BRICK,ROOF,SLATS,STONE,type Batch,type V} from './mesh.ts'
import type {RoofForm,CityBlock} from './city-data.ts'
import type {Block} from './data.ts'
import type {Plan} from './layout.ts'

type Plane=[number,number,number]
function planes({d,w,hip}:RoofForm){
  const sections:Plane[]=[[0,2/d,1],[0,-2/d,1]]
  if(hip>0)sections.push([1/hip,0,w*.5/hip],[-1/hip,0,w*.5/hip])
  return sections
}
const height=(q:Pt,f:Plane)=>q[0]*f[0]+q[1]*f[1]+f[2]
const below=(a:Plane,b:Plane):Plane=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
function cut(p:Ring,f:Plane){
  if(!p.length)return p
  const out:Ring=[]
  let a=p[p.length-1],u=height(a,f)
  for(const b of p){
    const v=height(b,f)
    if(u*v<0){
      const ratio=u/(u-v)
      out.push([a[0]+(b[0]-a[0])*ratio,a[1]+(b[1]-a[1])*ratio])
    }
    if(v<=0)out.push(b)
    a=b;u=v
  }
  return out
}
export function roofLift(x:number,z:number,form:RoofForm){
  const q=local(0,0,-form.yaw,x-form.origin[0],z-form.origin[1])
  return form.rise*Math.max(0,Math.min(...planes(form).map(f=>height(q,f))))
}

// Extend the roof past the wall line with mitred corners. Intersect the
// two normal offsets at each corner. A party wall or very short return
// gets no offset, so a lower hip can meet an upper brick gable.
function eaveOffsets(p:Ring,b:Block,c:CityBlock,plan?:Plan){
  const {origin,yaw}=c.form!
  const normals=[...segments(p,true)].map(([a,,len,angle])=>{
    const u=Math.sin(angle),v=Math.cos(angle)
    const sample=(t:number)=>{
      const q=local(...a,angle,len*t,.424)
      const [x,z]=local(...origin,yaw,...q)
      if(c.wing&&inRing(x,z,b.p===c.wing.p?c.wing.main:c.wing.p))return true
      return !!plan?.at(x,z)
    }
    const d=len<=.84||sample(.12)||sample(.5)||sample(.88)?0:c.style==='garage'?.173:.294
    return {u,v,d}
  })
  const offsets=normals.map(({u,v,d},i):Pt=>{
    const a=normals[(i+normals.length-1)%normals.length],det=u*a.v-v*a.u
    if(Math.abs(det)<.19)return [u*Math.min(d,a.d),v*Math.min(d,a.d)]
    const x=(d*a.v-a.d*v)/det,z=(u*a.d-a.u*d)/det
    return Math.hypot(x,z)<.593?[x,z]:[0,0]
  })
  return offsets
}

// Split each original footprint triangle against the inclined roof planes.
// This retains notches, party walls and setbacks without spanning a hip
// across the whole bounding rectangle of a row of houses.
export function pitchedRoof(m:Batch,b:Block,c:CityBlock,near:boolean,plan?:Plan){
  const form=c.form!
  const {origin:[x,z],yaw,rise,d,w}=form,y=b.base+b.h-rise
  const outline=b.p.map(([u,v])=>local(0,0,-yaw,u-x,v-z))
  const faces=ShapeUtils.triangulateShape(outline.map(([u,v])=>new Vector2(u,v)),[])
  const fields=planes(form)
  const alt=(q:Pt)=>rise*Math.max(0,Math.min(...fields.map(f=>height(q,f))))
  const soffit=near&&c.style!=='courtyards'?eaveOffsets(outline,b,c,plan):undefined
  m.frame(x,y,z,yaw,()=>{
    for(const f of fields){
      const nx=-f[0]*rise,nz=-f[1]*rise,r=1/Math.hypot(nx,1,nz)
      const normal:V=[nx*r,r,nz*r]
      for(const face of faces){
        let p=face.map(i=>outline[i])
        for(const g of fields)if(g!==f)p=cut(p,below(f,g))
        if(p.length<3||Math.abs(winding(p))<.0001)continue
        if(winding(p)>0)p.reverse()
        const start=m.kinds.length
        for(const [u,v] of p)m.add([u,alt([u,v]),v],normal,c.roof,ROOF,u,v)
        for(let i=2;i<p.length;i++)m.indices.push(start,start+i-1,start+i)
      }
    }
    for(const [i0,[a,b,len,angle]] of [...segments(outline,true)].entries()){
      // A clipped eave follows a piecewise linear envelope. Insert every
      // change of face so the gable closes even on a stepped side wall.
      const breaks=[0,len]
      for(let i=0;i<fields.length;i++)for(let j=i+1;j<fields.length;j++){
        const f=below(fields[i],fields[j]),u=height(a,f),v=height(b,f)
        if(u*v<0)breaks.push(u*len/(u-v))
      }
      breaks.sort((a,b)=>a-b)
      for(let i=1;i<breaks.length;i++){
        const u=breaks[i-1],v=breaks[i]
        if(v-u<.001)continue
        const p=local(...a,angle,u,0),q=local(...a,angle,v,0)
        const h=alt(p),k=alt(q)
        if(soffit){
          const a0=soffit[i0],a1=soffit[(i0+1)%soffit.length]
          const outside=(t:number,p:Pt,h:number):V=>{
            const x=p[0]+a0[0]*(1-t)+a1[0]*t,z=p[1]+a0[1]*(1-t)+a1[1]*t
            const pitch=rise*Math.min(...fields.map(f=>height([x,z],f)))
            return [x,Math.max(h-.14,Math.min(h,pitch)),z]
          }
          const l=outside(u/len,p,h),r=outside(v/len,q,k)
          const width=(a:V,b:Pt)=>(a[0]-b[0])*Math.sin(angle)+(a[2]-b[1])*Math.cos(angle)
          if(Math.min(width(l,p),width(r,q))>.026){
            const a:V=[p[0],h,p[1]],b:V=[q[0],k,q[1]],drop=(p:V):V=>[p[0],p[1]-.112,p[2]]
            m.quad(a,l,r,b,c.roof,ROOF)
            m.quad(drop(l),drop(r),r,l,0xdcd7c9)
            m.quad(drop(a),drop(b),drop(r),drop(l),0xc3beb0)
          }
        }
        if(Math.max(h,k)<.008)continue
        const siding=c.style==='courtyards'
        m.quad([p[0],-.001,p[1]],[q[0],-.001,q[1]],[q[0],k,q[1]],[p[0],h,p[1]],siding?0xc5bbab:c.wall,siding?SLATS:BRICK,
          [u,0,v,Math.max(h,k)],[Math.sin(angle),0,Math.cos(angle)])
      }
      if(near&&len>1.3&&Math.max(alt(a),alt(b),alt(local(...a,angle,len*.5,0)))<.084){
        const gutter=soffit&&Math.hypot(...soffit[i0])>.2&&Math.hypot(...soffit[(i0+1)%soffit.length])>.2
        const [u,v]=local(...a,angle,len*.5,gutter?.326:.066)
        m.box(u,gutter?-.154:-.06,v,len+.039,gutter?.123:.17,gutter?.138:.223,0xd3caba,0,angle)
      }
    }
    if(!near||c.style==='garage'||b.p===c.wing?.p||w<5||d<4)return
    for(const u of [w*.281,-w*.281,0]){
      const v=d*.21
      if(![[-.58,-.55],[-.58,.55],[.58,-.55],[.58,.55]].every(([i,j])=>inRing(u+i,v+j,outline)))continue
      const h=alt([u,v])+.79
      if(b.id%3!==1){
        m.box(u,h*.5,v,.89,h,.67,0x8d533d,BRICK)
        m.box(u,h+.056,v,.97,.112,.75,0xab9c8a,STONE)
        m.post(u,h+.109,v,.208,.157,0x554942,9)
      }else{
        m.post(u,h-.98,v,.79,.128,0x494b4b,8)
        m.post(u,h-.19,v,.104,.221,0x7d7e7a,9)
      }
      break
    }
  })
}
