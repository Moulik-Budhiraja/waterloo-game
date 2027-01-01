import {clayfieldSurface} from './clayfield.ts'
import {graduateCover} from './graduate-steps.ts'
import {lazaridisSurface} from './lazaridis-walk.ts'
import {onBrickerDrive} from './bricker.ts'
import {clamp,COVER_HALF,COVER_SIDE} from './geo.ts'
// A finished surface laid over the surveyed grid: a landing, a walk, a court.
// It must return y unchanged on and beyond the edge of its box. fine is the
// number of facets along each two metre cell of the drawn terrain.
export type Grade={box:[number,number,number,number],at:(x:number,z:number,y:number)=>number,fine:(x:number,z:number)=>number}
export class Ground {
  surfaces?:import('./things/ground-surfaces/index.ts').Surfaces
  fine?:Uint8Array|Record<number,number>
  private grades=new Map<number,Grade[]>()
  private named:Record<string,Grade[]>={}
  data:Int16Array
  half:number
  width:number
  cover?:Uint8Array
  constructor(buffer:ArrayBuffer,cover?:ArrayBuffer){
    if(cover)this.cover=new Uint8Array(cover)
    this.data=new Int16Array(buffer)
    this.width=Math.sqrt(this.data.length)
    if(this.width%2!==1)throw Error('Invalid terrain dimensions')
    this.half=(this.width-1)/2
  }
  // Whether the height here can be read now. A streamed ground holds only part.
  known(_x:number,_z:number){return true}
  // Overview reads stop with the flight that asked for them, so a flight that
  // is abandoned in an outage doesn't wait for the network first.
  flight?:AbortSignal
  async sampleView(points:[number,number][]){return points.map(([x,z])=>this.at(x,z))}
  surface(x:number,z:number) {
    if(!this.cover&&this.code===Ground.prototype.code)return 0
    const resolved=this.surfaces?.surface(x,z)
    if(resolved)return resolved
    return this.baseSurface(x,z)
  }
  finished(x:number,z:number){
    return this.surfaces?.height(x,z)??this.at(x,z)
  }
  baseSurface(x:number,z:number){
    const corner=graduateCover(x,z)??lazaridisSurface(x,z)
    if(corner)return corner
    if(onBrickerDrive(x,z))return 3
    const crossing=clayfieldSurface(x,z)
    if(crossing)return crossing
    const u=Math.floor((x+COVER_HALF)*2),v=Math.floor((z+COVER_HALF)*2)
    if(u<0||v<0||u>=COVER_SIDE||v>=COVER_SIDE)return 0
    return this.code(u,v)>>(4*(u&1))&15
  }
  code(u:number,v:number){return this.cover![v*(COVER_SIDE/2)+(u>>1)]}
  grade(list:Grade[],named:Record<string,Grade[]>={}){
    const w=this.width
    this.named=named
    this.fine=undefined;this.grades.clear()
    const fine:Uint8Array|Record<number,number>=this.data.length===w*w?new Uint8Array(w*w):Object.create(null)
    for(const g of list){
      const [x,z,X,Z]=g.box
      for(let j=Math.floor(z*.5+this.half);j<=Math.floor(Z*.5+this.half);j++)for(let i=Math.floor(x*.5+this.half);i<=Math.floor(X*.5+this.half);i++){
        if(i<0||j<0||i>=w-1||j>=w-1)continue
        let moved=false
        for(let a=0;a<=8&&!moved;a++)for(let b=0;b<=8;b++){
          const u=(i-this.half+a/8)*2,v=(j-this.half+b/8)*2,y=this.raw(u,v)
          if(g.at(u,v,y)!==y){moved=true;break}
        }
        if(!moved)continue
        const k=j*w+i,n=g.fine((i-this.half+.5)*2,(j-this.half+.5)*2),held=this.grades.get(k)
        fine[k]=Math.max(fine[k]??0,n)
        if(held)held.push(g);else this.grades.set(k,[g])
      }
    }
    this.fine=fine
  }
  at(x:number,z:number){
    let y=this.raw(x,z)
    if(!this.fine)return y
    const w=this.width,k=Math.floor(clamp(z*.5+this.half,0,w-1.000001))*w+Math.floor(clamp(x*.5+this.half,0,w-1.000001))
    if(this.fine[k])for(const g of this.grades.get(k)!)y=g.at(x,z,y)
    return y
  }
  private cell(x:number,z:number){
    const w=this.width
    return Math.floor(clamp(z*.5+this.half,0,w-1.000001))*w+Math.floor(clamp(x*.5+this.half,0,w-1.000001))
  }
  facets(x:number,z:number){return this.fine?.[this.cell(x,z)]||1}
  // The grades that move this point, in the order they apply.
  passes(x:number,z:number){
    const names=new Set<string>()
    let y=this.raw(x,z)
    for(const g of this.grades.get(this.cell(x,z))??[]){
      const next=g.at(x,z,y)
      if(next!==y)names.add(Object.keys(this.named).find(id=>this.named[id].includes(g))??'grade')
      y=next
    }
    return [...names]
  }
  // The surveyed grid on its own.
  raw(x:number,z:number) {
    const w=this.width
    const u=clamp(x*.5+this.half,0,w-1.000001),v=clamp(z*.5+this.half,0,w-1.000001)
    const i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j
    return this.interpolate(i,j,s,t)
  }
  interpolate(i:number,j:number,s:number,t:number){
    const w=this.width,k=j*w+i,a=this.data
    return this.triangle(s,t,a[k],a[k+1],a[k+w],a[k+w+1])
  }
  triangle(s:number,t:number,a:number,b:number,c:number,d:number){
    // The rendered grid uses the same diagonal, even on steep banks.
    return (s+t<=1?a*(1-s-t)+s*b+t*c:d*(s+t-1)+(1-t)*b+(1-s)*c)*.01
  }
}
