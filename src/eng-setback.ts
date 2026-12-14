import {inRing,segments,type Pt,type Ring} from './geo.ts'
import {ROOF,STONE,type Batch,type V} from './mesh.ts'

// Split two storey footprints on all cross-sections where the order of
// their edges changes. This also handles a detached stair, a shared edge
// and diagonal walls. Only the exposed pieces get a roof or a soffit.
export function exposedPlates(below:Ring[],above:Ring[]){
  const p=[...above,...below],zs=new Set(p.flat(1).map(q=>q[1]))
  const cuts=p.flatMap(r=>Array.from(segments(r,true),([a,b])=>{
    const dz=b[1]-a[1],k=dz?(b[0]-a[0])/dz:0
    return {lo:Math.min(a[1],b[1]),hi:Math.max(a[1],b[1]),k,x:(z:number)=>a[0]+k*(z-a[1])}
  })).filter(e=>e.hi-e.lo>.0001)
  for(let j=1;j<cuts.length;j++)for(let i=0;i<j;i++){
    const a=cuts[i],b=cuts[j],lo=Math.max(a.lo,b.lo),hi=Math.min(a.hi,b.hi)
    if(hi<=lo||Math.abs(a.k-b.k)<.00001)continue
    const z=lo+(b.x(lo)-a.x(lo))/(a.k-b.k)
    if(z>lo&&z<hi)zs.add(z)
  }
  const lines=[...zs].sort((a,b)=>a-b),patches:{roof:boolean,p:Ring}[]=[]
  for(let i=1;i<lines.length;i++){
    const t=lines[i-1],b=lines[i],z=(t+b)/2
    if(b-t<.0001)continue
    const edges=cuts.filter(e=>e.lo<z&&e.hi>z).sort((a,b)=>a.x(z)-b.x(z))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j]
      if(r.x(z)-l.x(z)<.0001)continue
      const x=(r.x(z)+l.x(z))/2
      const roof=below.some(r=>inRing(x,z,r))
      if(roof===above.some(r=>inRing(x,z,r)))continue
      patches.push({roof,p:[[l.x(b),b],[r.x(b),b],[r.x(t),t],[l.x(t),t]]})
    }
  }
  return patches
}

export function setback(m:Batch,below:Ring[],above:Ring[],roofY:number,soffitY:number){
  for(const {roof,p} of exposedPlates(below,above)){
    const y=roof?roofY:soffitY
    const v=([x,z]:Pt):V=>[x,y,z]
    const [a,b,c,d]=(roof?p:p.reverse()).map(v)
    m.quad(a,b,c,d,roof?0x8b8b84:0xcec5b6,roof?ROOF:STONE,[a[0],a[2],b[0],d[2]],[0,roof?1:-1,0])
  }
}
