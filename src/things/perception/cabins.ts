import {cars,cabWall} from '../../light-rail.ts'
import {widths,lengths,roofs} from '../../road-contact.ts'
import {worlds} from '../resident-model/bodies.ts'
import {links} from '../game-clock/live.ts'
import type {Driver} from '../../traffic.ts'
import type {Lrv} from '../../transit.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Vec,Layer} from './senses.ts'

const sills=[.944,1.089,.972,.917]

function shell(a:Vec,b:Vec,q:{x:number,z:number,a:number},u:number,v:number,hit:(side:boolean,x:number,z:number,y:number)=>void){
 // Transform both endpoints with the same inverse rotation. Keep the
 // order of the four faces, including two coincident hits at a corner.
 const c=Math.cos(-q.a),s=Math.sin(-q.a)
 const ax=a.x-q.x,az=a.z-q.z,bx=b.x-q.x,bz=b.z-q.z
 const x=c*ax+s*az,z=c*az-s*ax
 const dx=c*bx+s*bz-x,dz=c*bz-s*bx-z
 for(let k=-1;k<=1;k+=2){
  const t=(k*u-x)/dx,f=(k*v-z)/dz
  if(t>0&&t<1&&Math.abs(z+t*dz)<=v)hit(true,k*u,z+t*dz,a.y+t*(b.y-a.y))
  if(f>0&&f<1&&Math.abs(x+f*dx)<=u)hit(false,x+f*dx,k*v,a.y+f*(b.y-a.y))
 }
}

function road(ctx:Context,a:Vec,b:Vec,layers:Layer[],d:Driver){
 const base=ctx.ground.at(d.x,d.z),k=d.body
 shell(a,b,d,widths[k],lengths[k],(side,x,z,y)=>{
  const h=y-base
  if(h<0||h>roofs[k])return
  const glass=h>sills[k]&&h<roofs[k]-.105&&(!side||Math.abs(z)<1.31&&Math.abs(z-.21)>.065)
  layers.push({id:'car/'+d.id+'/'+side+'/'+Math.sign(side?x:z),kind:glass?'clear':'panel'})
 })
}

function rail(a:Vec,b:Vec,layers:Layer[],train:Lrv,i:number){
 const q=train.poses[i]
 const {half,door,gap}=cars[i]
 shell(a,b,q,half,1.252,(end,x,z,y)=>{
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

// Trace each side of a cabin once. The movement capsules fill the entire
// vehicle, so using them here would blind even a passenger beside glass.
export function cabins(ctx:Context,a:Vec,b:Vec,layers:Layer[]){
 const l=Math.min(a.x,b.x),r=Math.max(a.x,b.x),t=Math.min(a.z,b.z),bottom=Math.max(a.z,b.z)
 const drivers=worlds.get(ctx.people)?.traffic?.cars
 if(drivers)for(let i=0;i<drivers.length;i++){
  const d=drivers[i]
  if(!(d.x>=l-3&&d.x<=r+3&&d.z>=t-3&&d.z<=bottom+3))continue
  road(ctx,a,b,layers,d)
 }
 const trains=links.get(ctx.city)?.transit.trains
 if(!trains)return
 for(let j=0;j<trains.length;j++){
  const train=trains[j]
  if(train.run&&!train.run.active)continue
  for(let i=0;i<train.poses.length;i++){
   const q=train.poses[i]
   if(!(q.x>=l-5&&q.x<=r+5&&q.z>=t-5&&q.z<=bottom+5))continue
   rail(a,b,layers,train,i)
  }
 }
}
