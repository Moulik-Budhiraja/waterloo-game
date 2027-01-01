// Give every source outline exactly one disposition. Shared area is measured on
// the filled polygons, never on distance or a street number.
import fs from 'node:fs'
import {join} from 'node:path'
import {createInterface} from 'node:readline'
import {ShapeUtils,Vector2} from 'three'

const doubled=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.y-b.x*a.y},0)
function clip(poly,a,b){
  const side=p=>(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x),out=[]
  for(let i=0;i<poly.length;i++){
    const p=poly[i],q=poly[(i+1)%poly.length],u=side(p),v=side(q)
    if(u>=0)out.push(p)
    if((u<0)!==(v<0)){const t=u/(u-v);out.push({x:p.x+t*(q.x-p.x),y:p.y+t*(q.y-p.y)})}
  }
  return out
}
// Two cities of triangles would take gigabytes, so cut each outline when an
// overlap needs it and keep only the recent ones.
const recent=new Map()
function triangles(item){
  const held=recent.get(item)
  if(held)return held
  const list=item.parts.flatMap(rings=>{
    const [shell,...holes]=rings.map(r=>r.slice(0,-1).map(([x,y])=>new Vector2(x,y))),points=[shell,...holes].flat()
    return ShapeUtils.triangulateShape(shell,holes).map(t=>{
      const tri=t.map(i=>points[i])
      return doubled(tri)<0?tri.reverse():tri
    })
  })
  recent.set(item,list)
  if(recent.size>4000)recent.delete(recent.keys().next().value)
  return list
}
export const largest=item=>triangles(item).reduce((a,b)=>doubled(b)>doubled(a)?b:a)
const loop=r=>r.reduce((s,[x,y],i)=>i?s+r[i-1][0]*y-x*r[i-1][1]:s,0)/2
export function prepare(parts){
  let [x0,y0,x1,y1]=[Infinity,Infinity,-Infinity,-Infinity],area=0
  for(const rings of parts)for(const [i,r] of rings.entries()){
    area+=(i?-1:1)*Math.abs(loop(r))
    for(const [x,y] of r){x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y)}
  }
  return {box:[x0,y0,x1,y1],area}
}
const apart=(a,b)=>a[0]>=b[2]||b[0]>=a[2]||a[1]>=b[3]||b[1]>=a[3]
const limits=t=>[Math.min(t[0].x,t[1].x,t[2].x),Math.min(t[0].y,t[1].y,t[2].y),Math.max(t[0].x,t[1].x,t[2].x),Math.max(t[0].y,t[1].y,t[2].y)]
export function shared(a,b){
  if(apart(a.box,b.box))return 0
  let sum=0
  const right=triangles(b).map(t=>[t,limits(t)])
  for(const t of triangles(a)){
    const l=limits(t)
    if(apart(l,b.box))continue
    for(const [u,m] of right){
      if(apart(l,m))continue
      const c=clip(clip(clip(t,u[0],u[1]),u[1],u[2]),u[2],u[0])
      if(c.length>2)sum+=Math.abs(doubled(c))/2
    }
  }
  return sum
}
const pitch=4000
export class Index{
  cells=new Map()
  add(item){
    const [x,y,X,Y]=item.box
    for(let i=Math.floor(x/pitch);i<=Math.floor(X/pitch);i++)for(let j=Math.floor(y/pitch);j<=Math.floor(Y/pitch);j++){
      const k=i+','+j
      if(!this.cells.has(k))this.cells.set(k,[])
      this.cells.get(k).push(item)
    }
  }
  near([x,y,X,Y],grow=0){
    const found=new Set()
    for(let i=Math.floor((x-grow)/pitch);i<=Math.floor((X+grow)/pitch);i++)for(let j=Math.floor((y-grow)/pitch);j<=Math.floor((Y+grow)/pitch);j++)
      for(const item of this.cells.get(i+','+j)??[])if(!apart(item.box,[x-grow,y-grow,X+grow,Y+grow]))found.add(item)
    return [...found]
  }
}
// Links of `items` onto `targets`: [{target, a: share of item, b: share of target}],
// largest first. Under 1% of both is a shared wall, not a shared building.
export function link(items,index){
  const out=new Map()
  for(const item of items){
    const list=[]
    for(const t of index.near(item.box)){
      if(t===item)continue
      const s=shared(item,t),a=Math.min(1,s/item.area),b=Math.min(1,s/t.area)
      if(Math.max(a,b)>=.01)list.push({target:t,a,b})
    }
    out.set(item,list.sort((p,q)=>Math.max(q.a,q.b)-Math.max(p.a,p.b)||(p.target.key<q.target.key?-1:1)))
  }
  return out
}
// One outline against the surveyed footprints it touches.
//   same      unique pair, each covers at least 80% of the other
//   offset    unique pair under 80%: one building drawn twice with a displaced edge
//   part      most of this outline lies inside one larger footprint
//   coarse    this outline spans several footprints
//   conflict  overlaps too much to be a neighbour, too little to be the same outline
//   separate  nothing but a shared wall, or nothing at all
export function relate(list,inverse){
  const strong=list.filter(l=>l.a>=.5||l.b>=.5)
  if(!strong.length)return list.some(l=>Math.max(l.a,l.b)>=.2)?'conflict':'separate'
  if(strong.length>1){
    if(strong[0].a>=.5&&strong.slice(1).every(l=>l.b<.5))return 'part'
    return 'coarse'
  }
  const [l]=strong,only=inverse.get(l.target)===1
  if(only&&l.a>=.8&&l.b>=.8)return 'same'
  if(l.a>=.5&&l.b<.5)return only?'offset':'part'
  if(l.a<.5)return 'coarse'
  return only?'offset':'part'
}
export function inverse(links){
  const n=new Map()
  for(const list of links.values())for(const l of list)if(l.a>=.5||l.b>=.5)n.set(l.target,(n.get(l.target)??0)+1)
  return n
}
export async function load(dir,name){
  const rows=[]
  for await(const line of createInterface({input:fs.createReadStream(join(dir,name+'.ndjson'))})){
    const row=JSON.parse(line)
    row.key=name+'/'+row.id
    if(row.parts)Object.assign(row,prepare(row.parts))
    rows.push(row)
  }
  return rows
}
const median=list=>list.sort((a,b)=>a-b)[list.length>>1]
const centre=b=>[(b[0]+b[2])/2,(b[1]+b[3])/2]
// Web-map outlines are traced over imagery that sits up to a few metres off the
// survey grid, by an amount that changes from one tile of imagery to the next.
// Measure it from neighbouring one-to-one pairs of similar size, leaving the
// outline itself out so that it can never vote for its own match.
export function displacement(links,reach=25000){
  const inv=inverse(links),pairs=new Index(),moves=new Map()
  for(const [item,list] of links){
    const strong=list.filter(l=>l.a>=.5||l.b>=.5),l=strong[0]
    if(strong.length!==1||inv.get(l.target)!==1)continue
    const ratio=item.area/l.target.area
    if(ratio<.7||ratio>1.43)continue
    const [x,y]=centre(item.box),[u,v]=centre(l.target.box)
    pairs.add({box:[x,y,x+1,y+1],item,dx:u-x,dy:v-y})
  }
  for(const item of links.keys()){
    const [x,y]=centre(item.box)
    const near=pairs.near([x,y,x,y],reach).filter(p=>p.item!==item)
      .map(p=>[Math.hypot(p.box[0]-x,p.box[1]-y),p]).filter(([d])=>d<=reach).sort(([a,p],[b,q])=>a-b||(p.item.key<q.item.key?-1:1)).slice(0,25).map(([,p])=>p)
    // Stored outlines are whole centimetres, and centres can lie halfway between.
    if(near.length>=5)moves.set(item,[median(near.map(p=>p.dx)),median(near.map(p=>p.dy))].map(Math.round))
  }
  return moves
}
export const shift=(parts,[dx,dy])=>parts.map(g=>g.map(r=>r.map(([x,y])=>[x+dx,y+dy])))
