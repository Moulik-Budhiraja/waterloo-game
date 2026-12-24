import {overlaps,type Rect} from '../ui-framework/index.ts'

export const gap=8,target=44
export type Edges={left:number,top:number,right:number,bottom:number}
export const roles=['stick','radar','jump','sprint','phone','primary','interact','auxiliary','look'] as const
export type Role=typeof roles[number]
export type Boxes=Readonly<Record<Role,Rect>>
export type Row=Readonly<{stick:number,jump:number,radar:number,action:number}>

// Tried in order. Later rows give up label space before losing a button.
export const rows:readonly Row[]=Object.freeze([[114,68,100,120],[90,58,80,120],[90,58,80,96],[68,44,56,68],[44,44,44,44]]
  .map(([stick,jump,radar,action])=>Object.freeze({stick,jump,radar,action})))

// Edges use client coordinates. An env inset belongs to the layout edge only,
// while the 12 px margin also applies to a nearer visual or game edge.
export function safeEdges(layout:Edges,visual:Edges,game:Edges,inset:Edges):Edges|undefined{
  if(![layout,visual,game,inset].every(b=>[b.left,b.top,b.right,b.bottom].every(Number.isFinite)))return
  const near=(a:number,b:number,c:number,env:number)=>Math.ceil(Math.max(a+Math.max(12,env),b+12,c+12))
  const safe={left:near(layout.left,visual.left,game.left,inset.left),top:near(layout.top,visual.top,game.top,inset.top),
    right:-near(-layout.right,-visual.right,-game.right,inset.right),
    bottom:-near(-layout.bottom,-visual.bottom,-game.bottom,inset.bottom)}
  return safe.right>safe.left&&safe.bottom>safe.top?safe:undefined
}
export const boundary=(safe:Edges,credit?:Rect)=>
  credit&&credit.height>0?Math.min(safe.bottom,Math.floor(credit.y-gap)):safe.bottom

const square=(x:number,y:number,size:number):Rect=>({x,y,width:size,height:size})
export function boxes({stick:S,jump:J,radar:M,action:A}:Row,safe:Edges,D:number):Boxes{
  const L=safe.left,R=safe.right
  return {
    stick:square(L,D-S,S),radar:square(L,D-S-gap-M,M),jump:square(R-J,D-J,J),
    sprint:square(R-J-52,D-target,target),phone:square(R-J-104,D-target,target),
    primary:{x:R-A,y:D-J-52,width:A,height:target},interact:{x:R-A,y:D-J-104,width:A,height:target},
    auxiliary:square(R-A-52,D-96,target),look:square(R-A-52,D-J-104,target)
  }
}
export function top(safe:Edges){
  const [pause,audio,review]=[1,2,3].map(n=>square(safe.right-n*target-(n-1)*gap,safe.top,target))
  return {pause,audio,review}
}
export const aim=(game:Edges):Rect=>square((game.left+game.right-target)/2,(game.top+game.bottom-target)/2,target)

// The furthest requested centres from each lower grip corner.
export function reachable(b:Boxes,safe:Edges,D:number){
  return roles.every(role=>{
    const {x,y,width,height}=b[role],left=role==='stick'||role==='radar'
    const inward=left?x+width/2-safe.left:safe.right-x-width/2
    return inward<=152&&D-y-height/2<=172
  })
}
export type Query=Readonly<{safe:Edges,credit?:Rect,game:Edges,obstacles:readonly Rect[],landscape:boolean,height:number}>
const active=(r:Rect)=>r.width>0&&r.height>0

export function solve({safe,credit,game,obstacles,landscape,height}:Query,from=0){
  const D=boundary(safe,credit),centre=aim(game),blocks=obstacles.filter(active)
  for(let row=from;row<rows.length;row++){
    if(!row&&landscape&&height<=520)continue
    const b=boxes(rows[row],safe,D),list=roles.map(k=>b[k])
    if(list.some(r=>r.x<safe.left||r.y<safe.top||r.x+r.width>safe.right||r.y+r.height>D))continue
    if(list.some((r,i)=>list.slice(i+1).some(o=>overlaps(r,o,gap))))continue
    if(roles.some(k=>k!=='look'&&overlaps(b[k],centre,gap)||blocks.some(o=>overlaps(b[k],o,gap))))continue
    if(reachable(b,safe,D))return {row,boxes:b,limit:D}
  }
}
