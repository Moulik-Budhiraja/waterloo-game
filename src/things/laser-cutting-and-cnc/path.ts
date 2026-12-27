// Millimetres in the drawing, metres in the installation. The part lies on
// the inside of the tool's swept disc, including at all four tangent joins.
export const fixture='sedra-fixture-laser',rpc='waterloo/rpc/2/2002/laser-1'
export const route=JSON.stringify(['dough-scraper','laser'])
export const drawing=Object.freeze({version:1,product:'dough-scraper',route:'laser',width:150,depth:110,
  opening:Object.freeze([]),material:'acrylic-sheet',variant:'rpc-1',process:1,kerf:.2})
export const bed=Object.freeze([736.6,431.8])
export const sheet=Object.freeze([600,400,3])
export const canonical=(station:string,stock:string)=>JSON.stringify({...drawing,station,stock})
export const top=.9785
export function fits(size:readonly number[],limit:readonly number[]){
  return size.length===limit.length&&size.every((n,i)=>n>0&&n<=limit[i])
}
const a=drawing.width/2000,b=drawing.depth/2000,r=drawing.kerf/2000
const arc=Math.PI*r/2
export const perimeter=4*(a+b+arc)
const sides=[
  [-a,-b,1,0,2*a],[a,-b,0,1,2*b],[a,b,-1,0,2*a],[-a,b,0,-1,2*b]
]
export type Point={x:number,z:number}
export function trace(distance:number){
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
export function sample(seconds:number,running:boolean){
  const s=Math.round(Math.max(0,Math.min(30,seconds))*1e9)/1e9
  const fraction=Math.min(1,Math.max(0,(s-1)/28)),path=trace(perimeter*fraction)
  const travel=Math.min(1,s,30-s),contact=running&&s>=1&&s<29
  const wisps=[]
  if(running)for(let i=Math.min(111,Math.floor((s-1)*4));i>=0;i--){
    const age=(s-1-i/4)*2
    if(age>=1)break
    const {x,z}=trace(perimeter*i/112)
    wisps.push({x,y:top+.05*age,z:z-.07*age,diameter:.006+.024*age,alpha:.06*(1-age)})
  }
  return {...path,x:path.x*travel,z:path.z*travel,contact,wisps,fraction,gain:running?(contact?.22:.11):0}
}
