import {ShapeUtils,Vector2} from 'three'
import {inRing,local,segments,winding,type Pt,type Ring} from './geo.ts'
import {BRICK,ROOF,SLATS,STONE,type Batch,type V} from './mesh.ts'
import type {RoofForm,CityBlock} from './city-data.ts'
import type {Block} from './data.ts'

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

// Split each original footprint triangle against the inclined roof planes.
// This retains notches, party walls and setbacks without spanning a hip
// across the whole bounding rectangle of a row of houses.
export function pitchedRoof(m:Batch,b:Block,c:CityBlock,near:boolean){
  const form=c.form!
  const {origin:[x,z],yaw,rise,d,w}=form,y=b.base+b.h-rise
  const outline=b.p.map(([u,v])=>local(0,0,-yaw,u-x,v-z))
  const faces=ShapeUtils.triangulateShape(outline.map(([u,v])=>new Vector2(u,v)),[])
  const fields=planes(form)
  const alt=(q:Pt)=>rise*Math.max(0,Math.min(...fields.map(f=>height(q,f))))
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
    for(const [a,b,len,angle] of segments(outline,true)){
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
        if(Math.max(h,k)<.008)continue
        const siding=c.style==='courtyards'
        m.quad([p[0],-.001,p[1]],[q[0],-.001,q[1]],[q[0],k,q[1]],[p[0],h,p[1]],siding?0xc5bbab:c.wall,siding?SLATS:BRICK,
          [u,0,v,Math.max(h,k)],[Math.sin(angle),0,Math.cos(angle)])
      }
      if(near&&len>1.3&&Math.max(alt(a),alt(b),alt(local(...a,angle,len*.5,0)))<.084){
        const [u,v]=local(...a,angle,len*.5,.066)
        m.box(u,-.06,v,len+.039,.17,.223,0xd3caba,0,angle)
      }
    }
    if(!near||c.style==='garage'||w<5||d<4)return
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
