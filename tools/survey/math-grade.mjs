import {clamp,local,smooth} from '../../src/geo.ts'
import {mathWorld,mathLocal,mcGrade,mcLevel,mathApproach,stairLocal} from '../../src/math-plan.ts'
import {Batch,STONE} from '../../src/mesh.ts'
import {approaches} from '../../src/math-steps.ts'
import {joinPavement} from './pavement.mjs'

// Test the actual tread tops, the extended aprons and the staff ramp,
// including their corners between vertices of the two-metre terrain.
export function approachSurfaces(){
  const m=new Batch(),triangles=[]
  approaches(m,false)
  for(let i=0;i<m.indices.length;i+=3){
    const a=m.indices[i]
    if(m.kinds[a]!==STONE)continue
    const tri=m.indices.slice(i,i+3).map(k=>{
      const [x,y,z]=m.positions.slice(k*3,k*3+3)
      return [...mathWorld(x,z),y+mcGrade]
    })
    const [[x,z],[u,v],[a0,b]]=tri
    if((v-z)*(a0-x)-(u-x)*(b-z)>.002)triangles.push(tri)
  }
  return triangles
}
export function approachJoints(){
  const edges=mathApproach.map(s=>[-1,1].map(sign=>[
    ...mathWorld(...stairLocal(s,sign*(s.span*.5-.073),s.top+s.run+1.118)),s.base]))
  edges.push([35.29,40.489].map(v=>[...mathWorld(-31.03,v),1.998]))
  return edges
}
export function mathGrade(field,ix){
  // Grade both sides of the ramp together, with a smooth shoulder
  // toward the lawn. A level plinth under the upper landing would
  // otherwise pass through the sloping access path.
  for(let i=-106;i< -47;i++)for(let j=-146;j< -80;j++){
    const [u,v]=mathLocal(i*2,j*2),k=ix(i,j)
    if(u< -40||u>38||v< -50||v>51)continue
    let h=field[k]
    for(const s of mathApproach){
      const [a,z]=local(0,0,-s.a,u-s.x,v-s.z),x=a-(s.offset??0)
      const d=Math.max(-z,z-s.run-s.top-.948,Math.abs(x)-s.span*.5)
      if(d>4.1)continue
      const t=clamp((z-s.top)/s.run,0,1),rise=s.base-mcLevel(s.n)
      const grade=mcLevel(s.n)+rise*t
      const cap=grade-(s.n===1&&t>0&&t<1?.138:.043)
      h+=smooth(4.1,.672,d)*(Math.min(h,cap)-h)
      // The plinth meets the ordinary pathway beyond the last riser.
      const base=Math.max(s.top+s.run-.113-z,z-s.run-s.top-1.509,Math.abs(x)-s.span*.5)
      h+=smooth(1.854,.422,base)*(s.base-.034-h)
    }
    const d=Math.max(-31.03-u,u+17.386,35.238-v,v-40.541)
    if(d<4){
      const t=clamp((-u-17.386)/13.644,0,1)
      h+=smooth(4,1.14,d)*(mcLevel(1)+(1.998-mcLevel(1))*t-.046-h)
    }
    field[k]=h
  }
  return joinPavement(field,ix,approachSurfaces(),approachJoints())
}
