import type {Point} from '../interaction-arbitration/geometry.ts'

// A flat rectangle that a hand or a cursor works on. `u` runs from the
// player's left to right and `v` from the near edge to the far one.
export type Patch=Readonly<{corner:Point,across:Point,away:Point}>
export type Cursor=Readonly<{u:number,v:number}>
const dot=(a:Point,b:Point)=>a.x*b.x+a.y*b.y+a.z*b.z
const less=(a:Point,b:Point):Point=>({x:a.x-b.x,y:a.y-b.y,z:a.z-b.z})
const cross=(a:Point,b:Point):Point=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x})

export function at({corner,across,away}:Patch,u:number,v:number):Point{
  return {x:corner.x+u*across.x+v*away.x,y:corner.y+u*across.y+v*away.y,z:corner.z+u*across.z+v*away.z}
}
export const corners=(p:Patch)=>[at(p,0,0),at(p,1,0),at(p,1,1),at(p,0,1)]
// Away from the player and to their right, so this points out of the work surface.
export function facing(p:Patch):Point{
  const n=cross(p.across,p.away),d=Math.hypot(n.x,n.y,n.z)
  return {x:n.x/d,y:n.y/d,z:n.z/d}
}
export function valid({corner,across,away}:Patch){
  return [corner,across,away].every(q=>[q.x,q.y,q.z].every(Number.isFinite))&&
    Math.abs(dot(across,away))<1e-6&&dot(across,across)>1e-6&&dot(away,away)>1e-6
}

// `inverse` takes clip space back to the world, column first like a three.js matrix.
// Nothing here clamps: a ray beside, behind or along the surface is a miss.
export function hit(p:Patch,eye:Point,inverse:readonly number[],x:number,y:number):Cursor|undefined{
  const m=inverse,w=m[3]*x+m[7]*y+m[11]+m[15]
  if(!w)return
  const far={x:(m[0]*x+m[4]*y+m[8]+m[12])/w,y:(m[1]*x+m[5]*y+m[9]+m[13])/w,z:(m[2]*x+m[6]*y+m[10]+m[14])/w}
  const ray=less(far,eye),n=facing(p),toward=dot(n,ray)
  if(!(toward<-1e-9*Math.hypot(ray.x,ray.y,ray.z)))return
  const t=dot(n,less(p.corner,eye))/toward
  if(!(t>0))return
  const q=less({x:eye.x+t*ray.x,y:eye.y+t*ray.y,z:eye.z+t*ray.z},p.corner)
  const u=dot(q,p.across)/dot(p.across,p.across),v=dot(q,p.away)/dot(p.away,p.away)
  return inside({u,v})?{u,v}:undefined
}
const inside=({u,v}:Cursor)=>u>=0&&u<=1&&v>=0&&v<=1

// One unit per second. Diagonals are no faster, and only the cursor stops at the edges.
export function steer({u,v}:Cursor,x:number,y:number,dt:number):Cursor{
  const k=dt/Math.max(1,Math.hypot(x,y)),clamp=(n:number)=>Math.max(0,Math.min(1,n))
  return {u:clamp(u+x*k),v:clamp(v+y*k)}
}
