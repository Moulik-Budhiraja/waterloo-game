import * as T from 'three'
import {Grid,bounds,type Pt} from '../../geo.ts'
import {boardwalkSpans} from '../../park-boardwalk.ts'
import {lakeCrossings} from '../../park-lake-plan.ts'
import type {V} from '../../mesh.ts'

type Panel={vertices:V[],level:string,id:number}
let decks:Grid<Panel>|undefined
function compile(){
 const grid=new Grid<Panel>(1)
 let id=0
 for(const [i,q] of lakeCrossings.entries()){
  const level='deck-'+i
  for(const span of boardwalkSpans(q))for(let j=0;j<span.count;j++){
   const [a,b,c,d]=span.panel(j)
   for(const vertices of [[a,b,c],[a,c,d]]){
    const plan=vertices.map(([x,,z]):Pt=>[x,z])
    grid.addBox({level,id:id++,vertices},bounds(plan))
   }
  }
 }
 return grid
}
// Only the planks, never the guardrails or the ground under the span. Use
// the same diagonal as Batch.quad. The existing bridge owner handles gaps.
export function deckAt(x:number,z:number,revision:number,level?:string){
 if(x<878||z<420||x>1306||z>500)return null
 decks??=compile()
 for(const panel of decks.at(x,z)??[]){
  if(level&&level!==panel.level)continue
  const [a,b,c]=panel.vertices
  const area=(a:V,b:V)=>(a[0]-x)*(b[2]-z)-(a[2]-z)*(b[0]-x)
  const total=area(a,b)+area(b,c)+area(c,a)
  if(!total)continue
  const u=area(b,c)/total,v=area(c,a)/total,w=1-u-v
  if(Math.min(u,v,w)< -1e-8)continue
  const normal=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).cross(new T.Vector3().fromArray(c).sub(new T.Vector3().fromArray(a))).normalize()
  if(normal.y<0)normal.negate()
  return {x,y:u*a[1]+v*b[1]+w*c[1],z,normal,revision,code:3,level:panel.level,part:panel.level,run:panel.level,
   slope:Math.acos(Math.min(1,normal.y))*180/Math.PI,owner:'park-boardwalk',triangle:panel.level+'/'+panel.id,
   vertices:panel.vertices.map(v=>v.slice()),material:'wood'}
 }
 return null
}
