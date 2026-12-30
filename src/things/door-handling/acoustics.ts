import type {Pt} from '../../geo.ts'
import {local} from '../../geo.ts'
import {northLeafWidth} from '../../buildings.ts'
import type {AudioService,Shape,Material} from '../audio-system/index.ts'
import type {Layout} from '../../layout.ts'
import {owner,width,type Leaf} from './hinge.ts'
import type {Telescope} from './telescope.ts'

// Replace the legacy whole-aperture fade with an opening at the sill
// and the actual glass and metal spans on their respective tracks.
export class Acoustics {
  private handles=new Map<string,ReturnType<AudioService['surface']>>()
  private revision=-1
  private service?:AudioService
  clear(){
    for(const h of this.handles.values())h.remove()
    this.handles.clear();this.revision=-1;this.service=undefined
  }
  update(service:AudioService|undefined,leaves:Leaf[],slide?:Telescope,arts?:Layout){
    if(!service||(!slide&&!leaves.length))return
    if(this.service!==service){this.clear();this.service=service}
    const revision=slide?.revision??leaves.reduce((sum,l)=>sum+l.revision,0)
    if(this.revision===revision)return
    this.revision=revision
    const span=(key:string,a:Pt,b:Pt,base:number,top:number,radius:number,kind:Material['kind'],replacement?:Shape['replacement'])=>{
      const shape={a:{x:a[0],y:base,z:a[1]},b:{x:b[0],y:base,z:b[1]},base,top,radius,replacement}
      const h=this.handles.get(key)
      if(h)h.update(shape,{kind})
      else this.handles.set(key,service.surface(owner,key,shape,{kind}))
    }
    const face=(i:number,point:(u:number)=>Pt,w:number,y:number,h:number,r:number,stile:number,rails:number[][])=>{
      span(i+'/glass',point(0),point(w),y,y+h,r,'glass')
      for(const [j,u] of [0,w-stile].entries())
        span(i+'/stile/'+j,point(u),point(u+stile),y,y+h,r,'solid door')
      for(const [j,[a,b]] of rails.entries())
        span(i+'/rail/'+j,point(0),point(w),y+a,y+b,r,'solid door')
    }
    if(slide&&arts){
      const d=slide.panel,door=arts.edges[4].door!,w=northLeafWidth(d.width)
      if(!this.handles.has('cut')){
        const end=(side:number)=>local(...d.center,d.yaw,side*d.width/2,0)
        span('cut',end(-1),end(1),d.y,d.y+d.height,.001,'opening',
          {layout:String(arts.b.id),level:1,edge:4,interval:[door.t-door.w/2,door.t+door.w/2]})
      }
      for(const [i,o] of d.parts!.entries()){
        const point=(u:number)=>local(o.position.x,o.position.z,d.yaw,u-w/2,0)
        face(i,point,w,d.y,d.height,.013,.056,[[0,.264],[.9405,1.0835],[2.4145,2.5155],[d.height-.074,d.height]])
      }
    }else for(const [i,l] of leaves.entries()){
      face(i,u=>l.point(u+.003),width-.006,l.at.y+.012,2.068,.0225,.1,[[0,.17],[1.938,2.068]])
    }
  }
}
