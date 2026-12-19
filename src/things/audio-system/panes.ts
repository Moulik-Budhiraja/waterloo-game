import {Batch,GLASS} from '../../mesh.ts'
import type {Pt} from '../../geo.ts'
export type Pane={a:Pt,b:Pt,base:number,top:number}
// Keep only material-tagged vertical faces, in the producer's coordinates.
export class Envelope extends Batch {
  panes:Pane[]
  glazed:boolean
  constructor(panes:Pane[],glazed=false){super();this.panes=panes;this.glazed=glazed}
  override face(...args:Parameters<Batch['face']>){
    super.face(...args)
    const [x,y,z,w,h,,kind,yaw=0]=args
    if(!this.glazed&&kind!==GLASS)return
    const end=(u:number):Pt=>{
      const [a,,b]=this.world(x+Math.cos(yaw)*u,y,z-Math.sin(yaw)*u)
      return [a,b]
    }
    const mid=this.world(x,y,z)[1]
    this.panes.push({a:end(-w/2),b:end(w/2),base:mid-h/2,top:mid+h/2})
  }
}
export const exterior=new WeakMap<object,Pane[]>()
