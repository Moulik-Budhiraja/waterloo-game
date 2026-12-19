import {local} from '../../geo.ts'
import {cars,cabWall} from '../../light-rail.ts'
import {widths,lengths,roofs} from '../../road-contact.ts'
import {worlds} from '../resident-model/bodies.ts'
import {links} from '../game-clock/live.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Vec,Layer} from './senses.ts'

// Trace each side of a cabin once. The movement capsules fill the entire
// vehicle, so using them here would blind even a passenger beside glass.
export function cabins(ctx:Context,a:Vec,b:Vec,layers:Layer[]){
 const traffic=worlds.get(ctx.people)?.traffic
 const near=(x:number,z:number,r:number)=>x>=Math.min(a.x,b.x)-r&&x<=Math.max(a.x,b.x)+r&&z>=Math.min(a.z,b.z)-r&&z<=Math.max(a.z,b.z)+r
 function shell(q:{x:number,z:number,a:number},u:number,v:number,hit:(side:boolean,x:number,z:number,y:number)=>void){
  const [x,z]=local(0,0,-q.a,a.x-q.x,a.z-q.z),[X,Z]=local(0,0,-q.a,b.x-q.x,b.z-q.z)
  for(const k of [-1,1]){
   const t=(k*u-x)/(X-x),s=(k*v-z)/(Z-z)
   if(t>0&&t<1&&Math.abs(z+t*(Z-z))<=v)hit(true,k*u,z+t*(Z-z),a.y+t*(b.y-a.y))
   if(s>0&&s<1&&Math.abs(x+s*(X-x))<=u)hit(false,x+s*(X-x),k*v,a.y+s*(b.y-a.y))
  }
 }
 for(const d of traffic?.cars??[]){
  if(!near(d.x,d.z,3))continue
  const base=ctx.ground.at(d.x,d.z),k=d.body
  shell(d,widths[k],lengths[k],(side,x,z,y)=>{
   const h=y-base
   if(h<0||h>roofs[k])return
   const glass=h>[.944,1.089,.972,.917][k]&&h<roofs[k]-.105&&(!side||Math.abs(z)<1.31&&Math.abs(z-.21)>.065)
   layers.push({id:'car/'+d.id+'/'+side+'/'+Math.sign(side?x:z),kind:glass?'clear':'panel'})
  })
 }
 for(const train of links.get(ctx.city)?.transit.trains??[]){
  if(train.run&&!train.run.active)continue
  for(const [i,q] of train.poses.entries()){
   if(!near(q.x,q.z,5))continue
   const {half,door,gap}=cars[i]
   shell(q,half,1.252,(end,x,z,y)=>{
    const h=y-q.y-x*q.grade
    if(h<0||h>3.33||end&&(i!==0||x>0)&&(i!==4||x<0))return
    const width=z*train.dir<0?(gap-(gap>1.15?.074:.037))*train.state.open:0
    const mid=door+(gap<1.15?(i===0?-1:1)*(gap-width)*.5:0)
    if(!end&&gap&&Math.abs(x-mid)<width/2&&h>=.31&&h<2.46)return
    let glass=h>1.1&&h<2.38
    if(!end&&Math.abs(x-door)>=gap/2){
     const u=i===0?-x:x,l=-half,r=i===0||i===4?cabWall+.039:half
     const lo=gap&&u>Math.abs(door)?Math.abs(door)+gap/2:l,hi=gap&&u<Math.abs(door)?Math.abs(door)-gap/2:r
     const span=(hi-lo)/Math.ceil((hi-lo)/1.679)
     if(u<=hi&&Math.abs(u-lo-Math.round((u-lo)/span)*span)<.059)glass=false
    }
    layers.push({id:'rail/'+train.dir+'/'+i+'/'+end+'/'+Math.sign(end?x:z),kind:glass?'tinted':'panel'})
   })
  }
 }
}
