import {ArtsFurniture,places,spacing,type Piece} from './arts-furniture.ts'
import {local,type Pt} from './geo.ts'
import type {Prop} from './data.ts'
import {PLASTER} from './mesh.ts'
import type * as T from 'three'
import type {CampusProps} from './site.ts'

// Two slatted tables end to end with a bench along each side, on the concrete
// strip north of South Campus Hall. Read from the city's spring 2026 10 cm
// image to about .1 m. The tables are the ones beside the Pride path. Nothing
// from ground level shows the frames here, so their yellow is an inference.
// See tools/world/findings/model-campus-table/README.md.
export const mapped:Pt=[129.63,113.82]
export const centre:Pt=[130.17,114.63]
export const yaw=.4555
export const pitch=2.524 // centre to centre along the boards
const pad={w:6,d:2.43,lift:.008}
const turn=(side:number)=>side>0?yaw+Math.PI:yaw
export const layout:Piece[]=[-1,1].flatMap(end=>[0,-1,1].map((side):Piece=>{
  const [x,z]=local(...centre,yaw,end*pitch/2,side*spacing)
  return [side?'Backless':'Table','yellow',x,z,turn(side),side!==0,pad.lift]
}))
// The map holds one picnic table here.
export const replaced=(x:number,z:number,type:string)=>type==='table'&&x===mapped[0]&&z===mapped[1]

// The map puts the rack of ten places against the bench ends, on paving that
// is bare in the 2025 and 2026 images. The university's inventory (record 42)
// has it under cover further east, so it stands along the wall.
export const beside=(p:Prop):Prop=>p[2]==='rack'&&p[0]===132.77&&p[1]===111.58?
  [...local(...centre,yaw,4.1,-4.2),'rack',yaw-Math.PI/2]:p

// Two people at lunch across one table. The other ten places stay free.
export const diners=[[2,0],[1,2]].map(([piece,i])=>{
  const [,,u,v,a]=layout[piece],[x,z]=local(u,v,a,places[i],-.125)
  return {x,z,a:a+Math.PI}
})

export function southCampusTables(site:CampusProps,material:T.Material){
  const {terrain}=site.plan
  site.add(...centre,m=>{
    const at=(u:number,v:number,dy:number=pad.lift):[number,number,number]=>{
      const [x,z]=local(...centre,yaw,u,v)
      return [x,terrain.at(x,z)+dy,z]
    }
    // Follow the ground.
    const nu=24,nv=10,du=pad.w/nu,dv=pad.d/nv,tone=0xd3ccba
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
      const u=-pad.w/2+i*du,v=-pad.d/2+j*dv
      m.quad(at(u,v+dv),at(u+du,v+dv),at(u+du,v),at(u,v),tone,PLASTER,[u,v+dv,u+du,v])
    }
    for(let i=0;i<nu;i++)for(const s of [-1,1]){
      const a=-s*pad.w/2+s*i*du,b=a+s*du,v=s*pad.d/2
      m.quad(at(a,v,-.06),at(b,v,-.06),at(b,v),at(a,v),tone,PLASTER)
    }
    for(let j=0;j<nv;j++)for(const s of [-1,1]){
      const a=s*pad.d/2-s*j*dv,b=a-s*dv,u=s*pad.w/2
      m.quad(at(u,a,-.06),at(u,b,-.06),at(u,b),at(u,a),tone,PLASTER)
    }
  })
  return new ArtsFurniture(site,material,layout)
}
