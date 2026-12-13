import {Batch,STEEL} from './mesh.ts'
import type {Signs} from './graphics.ts'
import type {Layout} from './layout.ts'
import {edgeFrame} from './layout.ts'
import {along,distSq,clamp,lerp,type Ring} from './geo.ts'

// Wayfinding blades have a sloped crown above a short band of triangles.
// Project the fixing to the surveyed wall, so the plaque stays flush when
// a neighbouring plate changes the number of edges in the outline.
export function buildingPlate(m:Batch,signs:Signs,l:Layout,p:Ring,x:number,z:number,h=.972){
  const e=edgeFrame(p).filter(e=>e.length>.77).sort((a,b)=>distSq(x,z,a.a,a.b)-distSq(x,z,b.a,b.b))[0]
  const t=clamp(along(x,z,e.a,e.b),.385/e.length,1-.385/e.length)
  const u=lerp(e.a[0],e.b[0],t),v=lerp(e.a[1],e.b[1],t)
  const black=0x161618,gold=0xffd411,a=.333
  m.frame(u,l.b.base+h,v,e.yaw,()=>{
    m.box(0,.729,.107,2*a,1.458,.085,black,STEEL)
    for(const side of [-1,1])m.box(side*a,.81+side*.049,.116,.013,1.625+side*.093,.087,black)
    const strip=(y:number,t:number,d:number,col:number)=>{
      m.quad([-a,y,d],[a,y+.186,d],[a,t+.186,d],[-a,t,d],col)
    }
    strip(1.355,1.687,.153,black)
    strip(1.441,1.667,.157,gold)
    for(let i=0;i<12;i++)for(let j=0;j<4;j++){
      const x=i*(2*a/12)-a,y=1.441+j*.0565+.186*i/12,d=.0555
      const p:[number,number,number]=[x+d,y+.0155,.159]
      const q:[number,number,number]=[x,y+.0565,.159]
      const r:[number,number,number]=[x+d,y+.072,.159]
      const s:[number,number,number]=[x,y,.159]
      const ink=(2*i+j)%3===0?black:0xd3a80b
      if((j+i)%2)m.tri(s,p,q,ink)
      else m.tri(p,r,q,ink)
    }
    signs.sign(m,l.b.ref||'',0,1.101,.154,.632,.597,0,black,gold,'blade',l.b.name)
  })
}
