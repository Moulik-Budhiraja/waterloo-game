export {bed,fixture,rpc} from './stencil.ts'
import {offset,stocks,type Loop,type Stock} from './stencil.ts'
// Millimetres in the drawing, metres in the installation. The part lies on
// the inside of the tool's swept disc, including at all four tangent joins.
export const route=JSON.stringify(['dough-scraper','laser'])
export const drawing=Object.freeze({version:1,product:'dough-scraper',route:'laser',width:150,depth:110,
  opening:Object.freeze([]),material:'acrylic-sheet',variant:'rpc-1',process:1,kerf:.2})
export const sheet=Object.freeze([600,400,3])
export const canonical=(station:string,stock:string)=>JSON.stringify({...drawing,station,stock})
export const top=.9785
export function fits(size:readonly number[],limit:readonly number[]){
  return size.length===limit.length&&size.every((n,i)=>n>0&&n<=limit[i])
}
const a=drawing.width/2000,b=drawing.depth/2000,r=drawing.kerf/2000
const arc=Math.PI*r/2
export const perimeter=4*(a+b+arc)
const rectangle=(a:number,b:number)=>[
  [-a,-b,1,0,2*a],[a,-b,0,1,2*b],[a,b,-1,0,2*a],[-a,b,0,-1,2*b]
]
const scraper=rectangle(a,b)
export type Point={x:number,z:number}
export function trace(distance:number,stencil=false,width?:number,depth?:number,r=.0001){
  const a=width??(stencil?.08:.075),b=depth??(stencil?.05:.055),arc=Math.PI*r/2
  const sides=stencil||width?rectangle(a,b):scraper
  const inner:Point[]=[],outer:Point[]=[]
  let x=-a,z=-b-r
  const vertex=(u:number,v:number,nx:number,nz:number)=>{
    x=u+r*nx;z=v+r*nz
    const prev=inner.at(-1)
    if(!prev||prev.x!==u||prev.z!==v)inner.push({x:u,z:v})
    outer.push({x:u+2*r*nx,z:v+2*r*nz})
  }
  vertex(-a,-b,0,-1)
  for(const [u,v,dx,dz,length] of sides){
    if(distance<=1e-12)break
    const step=Math.min(length,distance),cx=u+dx*step,cz=v+dz*step
    vertex(cx,cz,dz,-dx)
    distance-=length
    if(distance<=1e-12)break
    // Four chords approximate each waste corner. The tip is analytic.
    for(let i=1;i<=4;i++){
      const theta=Math.min(distance,arc*i/4)/r,c=Math.cos(theta),s=Math.sin(theta)
      vertex(cx,cz,dz*c+dx*s,-dx*c+dz*s)
      if(distance<=arc*i/4)break
    }
    distance-=arc
  }
  return {x,z,inner,outer}
}
const fromMM=(x:number,z:number)=>({x:(x-80)/1000,z:(z-50)/1000})
const lerp=(a:Point,b:Point,t:number)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
function aperture(p:Loop){
  const {segments,total}=offset(p)
  const inner=offset(p,.2).points.map(([x,y])=>fromMM(x,y))
  const rim:Point[]=[]
  function at(f:number,geometry=false){
    let distance=f*total
    const waste=[inner[0]]
    for(let i=0;i<segments.length;i++){
      const {a,b,length,normal:[x,z]}=segments[i]
      const t=f===1?1:Math.max(0,Math.min(distance/length,1)),u=a[0]+(b[0]-a[0])*t,v=a[1]+(b[1]-a[1])*t
      if(geometry){
        if(i===0)rim.push(fromMM(a[0]-.1*x,a[1]-.1*z))
        if(t>0){
          rim.push(fromMM(u-.1*x,v-.1*z))
          waste.push(t===1?inner[(i+1)%p.length]:fromMM(u+.1*x,v+.1*z))
        }
        if(t===1){
          const [nx,nz]=segments[(i+1)%p.length].normal
          const start=Math.atan2(-z,-x),angle=Math.atan2(x*nz-z*nx,x*nx+z*nz)
          for(let j=1;j<=4;j++){
            const theta=start+j*angle/4
            rim.push(fromMM(b[0]+.1*Math.cos(theta),b[1]+.1*Math.sin(theta)))
          }
        }
      }
      if(f<1&&distance<=length||i===segments.length-1){
        const hole=f===1?rim.slice(0,-1):f===0?[]:[...rim,...waste.reverse()]
        return {...fromMM(u,v),hole}
      }
      distance-=length
    }
    throw Error('Empty aperture')
  }
  return at
}
export function sample(seconds:number,running:boolean,opening?:Loop,stock:Stock=stocks[1]){
  const s=Math.round(Math.max(0,Math.min(30,seconds))*1e9)/1e9
  const cut=opening&&aperture(opening),start=cut?10:1
  const length=cut?.52+2*Math.PI*r:perimeter
  const outside=(t:number)=>trace(t*length,!!cut)
  const fraction=Math.min(1,Math.max(0,(s-start)/(29-start))),path=outside(fraction)
  const inside=cut?.(Math.max(0,Math.min(1,(s-1)/8)),true)
  const pos=inside&&s<10?lerp(inside,path,Math.max(0,s-9)):path
  const travel=Math.min(1,s,30-s),contact=running&&s>=1&&s<29&&(!cut||s<9||s>=10)
  const y=.9755+stock.size[2]/1000
  const wisps:{x:number,y:number,z:number,diameter:number,alpha:number}[]=[]
  const emit=(from:number,to:number,at:(t:number)=>Point)=>{
    const rate=stock.rate
    for(let i=Math.min((to-from)*rate-1,Math.floor((s-from)*rate+1e-8));i>=0;i--){
      const age=Math.max(0,(s-from-i/rate)*2)
      if(age>=1-1e-9)break
      const {x,z}=at(i/(rate*(to-from)))
      wisps.push({x,y:y+.05*age,z:z-.07*age,diameter:.006+.024*age,alpha:stock.alpha*(1-age)})
    }
  }
  if(running){
    if(cut)emit(1,9,cut)
    emit(start,29,outside)
  }
  return {...path,x:pos.x*travel,z:pos.z*travel,y,contact,wisps,fraction,gain:running?(contact?.22:.11):0,
    stock,hole:inside?.hole??[],opened:!!cut&&s>=9,phase:cut&&s<10?s:10}
}
