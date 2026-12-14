// Exact clearance between a piecewise planar walkway and the triangulated
// two-metre ground grid. The maximum difference on a clipped face must
// occur at a corner, including intersections on the cell diagonal.
function clip(polygon,coord){
  const out=[]
  for(let i=0;i<polygon.length;i++){
    const a=polygon[i],b=polygon[(i+1)%polygon.length],t=coord(a),u=coord(b)
    if(t>=0)out.push(a)
    if(t*u<0)out.push(a.map((v,k)=>v+(b[k]-v)*t/(t-u)))
  }
  return out
}
export function pavementConstraints(triangles,ix,clearance=.018){
  const terms=[]
  for(const triangle of triangles){
    const bounds=k=>triangle.map(p=>p[k]*.5)
    const X=bounds(0),Z=bounds(1)
    for(let i=Math.floor(Math.min(...X));i<=Math.floor(Math.max(...X));i++){
      for(let j=Math.floor(Math.min(...Z));j<=Math.floor(Math.max(...Z));j++){
        for(const d of [1,-1]){
          const x0=d>0?i:i+1,z0=d>0?j:j+1
          const s=p=>(p[0]*.5-x0)*d,t=p=>(p[1]*.5-z0)*d
          const corners=clip(clip(clip(triangle,s),t),p=>1-s(p)-t(p))
          for(const p of corners){
            const a=1-s(p)-t(p),b=s(p),c=t(p)
            terms.push({i:ix(x0,z0),j:ix(x0+d,z0),k:ix(x0,z0+d),a,b,c,
              at:p,target:p[2]-clearance,norm:a*a+b*b+c*c,offset:0})
          }
        }
      }
    }
  }
  return terms
}
export const excess=(field,{i,j,k,a,b,c,target})=>a*field[i]+b*field[j]+c*field[k]-target
export function cutPavement(field,ix,triangles,clearance=.018){
  const constraints=pavementConstraints(triangles,ix,clearance)
  const active=constraints.filter(c=>excess(field,c)>0)
  const worst=active.reduce((s,c)=>Math.max(s,excess(field,c)),0)
  // Minimize squared changes to the survey, returning any excess correction
  // once a neighbouring constraint comes into play. Then enforce strictly
  // before roundoff. Only vertices touching the surface can change.
  for(let n=0;n<64;n++){
    let change=0
    for(const c of active){
      const delta=Math.max(-c.offset,excess(field,c)/c.norm)
      c.offset+=delta
      field[c.i]-=c.a*delta;field[c.j]-=c.b*delta;field[c.k]-=c.c*delta
      change=Math.max(change,Math.abs(delta))
    }
    if(change<.00001)break
  }
  for(const c of active){
    const d=Math.max(0,excess(field,c)/c.norm)
    field[c.i]-=c.a*d;field[c.j]-=c.b*d;field[c.k]-=c.c*d
  }
  return {corners:constraints.length,raised:active.length,worst:+worst.toFixed(3)}
}

export function stripMesh(strips,world){
  const triangles=[]
  for(const route of strips)for(let i=1;i<route.length;i++){
    const [x,a,b,y]=route[i-1],[u,p,q,h]=route[i]
    const A=[...world(x,b),y],B=[...world(u,q),h],C=[...world(u,p),h],D=[...world(x,a),y]
    triangles.push([A,B,C],[A,C,D])
  }
  return triangles
}

// A cut alone can leave a lip where the avatar walks off the final slab.
// Constrain both sides of that seam, then recheck every intersected tread.
// A zero-area triangle is intentional. Clipping the segment at grid lines
// tests every possible change of slope on the joint itself.
export function joinPavement(field,ix,triangles,seams,clearance=.017,limit=.04){
  const top=pavementConstraints(triangles,ix,clearance)
  const ends=pavementConstraints(seams.map(([a,b])=>[a,b,b]),ix,limit)
  const terminal=new Set(ends.flatMap(c=>[c.i,c.j,c.k]))
  const local=top.filter(c=>[c.i,c.j,c.k].some(k=>terminal.has(k)))
  for(let n=0;n<110;n++){
    let change=0
    for(const set of [ends,local]){
      const sign=set===ends?-1:1
      for(const c of set){
        const e=sign*excess(field,c)
        if(e<=.000003)continue
        change=Math.max(change,e)
        const d=sign*e/c.norm
        field[c.i]-=c.a*d;field[c.j]-=c.b*d;field[c.k]-=c.c*d
      }
    }
    if(change<.000005)break
  }
  const out=cutPavement(field,ix,triangles,clearance)
  return {...out,seams:ends.length,drop:+Math.max(...ends.map(c=>limit-excess(field,c))).toFixed(4)}
}
