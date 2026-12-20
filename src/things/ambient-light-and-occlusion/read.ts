import {DataUtils} from 'three'
import {width,cells,span,step,scale,type Atlas} from './atlas.ts'
import {contact,type Point,type RGB} from './index.ts'
import {separation,type Segment} from './motion.ts'

const clamp=(v:number,hi=1)=>Math.max(0,Math.min(v,hi))
function smooth(lo:number,hi:number,v:number){
  const x=clamp((v-lo)/(hi-lo))
  return x*x*(3-2*x)
}

// Mirror the shader's footprint on the resident CPU copy. No readback,
// scene walk or worker dispatch on the synchronous consumer path.
export function sample(page:Atlas,p:Point,n:Point,segments:Segment[]){
  const u=p.x-page.x,v=p.z-page.z
  const edge=Math.min(u,v,span-u,span-v)
  if(edge<0)return
  const get=(i:number)=>DataUtils.fromHalfFloat(page.data[i])
  function taps(x:number,z:number,count:number,visit:(x:number,z:number,w:number)=>void){
    x=clamp(x-.5,count-1);z=clamp(z-.5,count-1)
    const i=Math.floor(x),j=Math.floor(z),s=x-i,t=z-j
    visit(i,j,(1-s)*(1-t))
    if(s)visit(i+1,j,s*(1-t))
    if(t)visit(i,j+1,(1-s)*t)
    if(s&&t)visit(i+1,j+1,s*t)
  }
  let y=0,fixed=0
  taps(u*scale,v*scale,width,(i,j,w)=>{
    const k=(i+j*width)*4
    y+=w*get(k);fixed+=w*get(k+1)
  })
  const dy=p.y-y
  if(y< -100||dy>=18||dy<=-.5)return
  const layer=n.y>.6?0:n.y<-.6?1:2,shift=layer===2?.5:0
  const a=[0,0,0,0],wall=[0,0,0,0]
  let weight=0
  taps((u+shift*n.x)/step,(v+shift*n.z)/step,cells,(i,j,w)=>{
    const base=4*((j+width)*width+i),k=base+layer*cells*4
    for(let s=0;s<4;s++)a[s]+=get(k+s)*w
    if(layer!==2)return
    const m=base+12*cells,x=get(m),y=get(m+1),z=get(m+2)
    if(x*n.x+y*n.y+z*n.z<.9||Math.abs(x*(u-(i+.5)*step)+y*p.y+z*(v-(j+.5)*step)-get(m+3))>.2)return
    weight+=w
    for(let s=0;s<4;s++)wall[s]+=get(k+s)*w
  })
  const t=smooth(0,.12,weight),coverage=smooth(0,4,edge)*(1-smooth(8,18,dy))*smooth(-.5,-.06,dy)
  const value=(i:number)=>coverage*(a[i]*(1-t)+wall[i]*t/Math.max(.00001,weight))
  const P:RGB=[value(0),value(1),value(2)]
  const C=layer===0?Math.abs(dy)<.048?Math.min(fixed,contact(separation(p,segments))):1:dy>=0?contact(dy):1
  return {A:1-coverage+value(3),P,C:1-coverage+coverage*C}
}
