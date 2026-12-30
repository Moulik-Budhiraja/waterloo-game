import {Batch,GLASS} from '../../mesh.ts'
import {lerp,type Pt} from '../../geo.ts'
import type {Portal} from '../../links.ts'
export type Pane={a:Pt,b:Pt,base:number,top:number}
// `of` counts the faces as drawn. Saved damage names a window by it, so the
// pieces left around a doorway share one and the next window keeps its own.
export type Drawn=Pane&{of:number}
const drawn=new WeakMap<Drawn[],number>()
export function windows<T extends Drawn>(panes:readonly T[]){
  const list=new Map<number,T[]>()
  for(const p of panes){
    const parts=list.get(p.of)
    if(parts)parts.push(p)
    else list.set(p.of,[p])
  }
  return list
}
// Keep only material-tagged vertical faces, in the producer's coordinates.
export class Envelope extends Batch {
  panes:Drawn[]
  glazed:boolean
  private own:{pane:Drawn,from:number}[]=[]
  constructor(panes:Drawn[],glazed=false,buffered=false){super(buffered);this.panes=panes;this.glazed=glazed}
  override face(...args:Parameters<Batch['face']>){
    const from=this.indices.length
    super.face(...args)
    const [x,y,z,w,h,,kind,yaw=0]=args
    if(!this.glazed&&kind!==GLASS)return
    const end=(u:number):Pt=>{
      const [a,,b]=this.world(x+Math.cos(yaw)*u,y,z-Math.sin(yaw)*u)
      return [a,b]
    }
    const mid=this.world(x,y,z)[1]
    const of=drawn.get(this.panes)??0,pane={a:end(-w/2),b:end(w/2),base:mid-h/2,top:mid+h/2,of}
    drawn.set(this.panes,of+1)
    this.panes.push(pane);this.own.push({pane,from})
  }
  // Take the hole aperture() has just cut in the triangles since `start` out
  // of their panes too. Physics, sound and light would keep the glass there.
  open(start:number,{x,z,y,yaw,w}:Pick<Portal,'x'|'z'|'w'|'y'|'yaw'>,range:number,height:number){
    const c=Math.cos(yaw),s=Math.sin(yaw),last=this.indices.length-1
    this.own=this.own.flatMap(row=>{
      const {pane:p,from}=row
      if(from<start)return row
      // Later faces reuse the indices this cut freed.
      const kept={pane:p,from:Math.min(from,last)}
      const [u,v]=[p.a,p.b].map(q=>(q[0]-x)*c-(q[1]-z)*s)
      if([p.a,p.b].every(q=>Math.abs((q[0]-x)*s+(q[1]-z)*c)>range))return kept
      const cross=[-w/2,w/2].map(e=>v===u?(e<u?-Infinity:Infinity):(e-u)/(v-u))
      const left=Math.max(0,Math.min(...cross)),right=Math.min(1,Math.max(...cross))
      const low=Math.max(p.base,y-.061),high=Math.min(p.top,y+height)
      if(right<=left||high<=low)return kept
      const at=(t:number):Pt=>[lerp(p.a[0],p.b[0],t),lerp(p.a[1],p.b[1],t)]
      const parts=([[0,left,p.base,p.top],[right,1,p.base,p.top],[left,right,p.base,low],[left,right,high,p.top]] as const)
        .filter(([a,b,base,top])=>b-a>1e-6&&top-base>1e-6)
        .map(([a,b,base,top]):Drawn=>({a:at(a),b:at(b),base,top,of:p.of}))
      this.panes.splice(this.panes.indexOf(p),1,...parts)
      return parts.map(pane=>({pane,from:kept.from}))
    })
  }
}
export const exterior=new WeakMap<object,Drawn[]>()
