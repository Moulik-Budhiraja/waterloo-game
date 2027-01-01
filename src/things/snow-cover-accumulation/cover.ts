import {suns} from '../../shelter.ts'
import {type Budget,type Row,type Stock,bare,depth,reduce,solar,thaw} from './index.ts'

// One table serves every static face: the share of the sky it catches
// against how strongly it takes direct sun. The stock is piecewise linear
// in both, so a coarse grid follows it. Contacts and shaders read the same.
export const across=9,along=17
export const faces=Array.from({length:across*along},(_,i)=>({B:i%across/(across-1),g:2*Math.floor(i/across)/(along-1)}))

// Snow remembers the whole thaw, not just the present sun. Group every
// warm sunny hour since the ground was last bare into a few directions,
// from morning to evening, each with its share of the heat.
export function sunlight(rows:readonly Row[],first:number){
  const hours=[]
  let total=0
  for(let i=first;i<rows.length;i++){
    const r=rows[i],[x,y,z]=r.sun,heat=r.celsius>0&&y>0?thaw(r)*solar(r):0
    if(heat)hours.push({heat,x,y,z,turn:Math.atan2(-x,z)})
    total+=heat
  }
  hours.sort((a,b)=>a.turn-b.turn)
  const result:number[]=[]
  let x=0,y=0,z=0,heat=0
  for(const [i,h] of hours.entries()){
    x+=h.heat*h.x;y+=h.heat*h.y;z+=h.heat*h.z;heat+=h.heat
    if(i<hours.length-1&&(heat<total/suns||result.length===4*(suns-1)))continue
    const n=Math.hypot(x,y,z)
    result.push(x/n,y/n,z/n,heat/total)
    x=y=z=heat=0
  }
  return result
}

export class Cover{
  readonly depths=new Float32Array(faces.length)
  private stocks:Stock[]=[]
  private closed:Stock[]=[]
  private count=0
  private last?:Row
  private origin?:Budget
  update(b:Budget){
    const {rows,first,initial}=b
    // The final interval can still grow. Keep the checkpoint before it.
    const end=Math.max(first,rows.length-1)
    if(this.origin!==b||this.count<first||this.count>end||this.count&&rows[this.count-1]!==this.last){
      this.origin=b
      this.count=first
      this.closed=faces.map(({B})=>first?bare:{L:initial.L*B,P:initial.P*B})
    }
    for(;this.count<end;this.count++)this.closed=this.step(this.closed,rows[this.count])
    this.last=rows[this.count-1]
    this.stocks=end<rows.length?this.step(this.closed,rows[end]):this.closed
    for(let i=0;i<faces.length;i++)this.depths[i]=depth(this.stocks[i])
  }
  private step(stocks:Stock[],r:Row){
    return stocks.map((s,i)=>{
      const {L,P}=reduce(s,r,faces[i].B,faces[i].g)
      return {L,P}
    })
  }
  sample(B:number,g:number):Stock{
    if(!this.stocks.length)return bare
    const x=B*(across-1),y=g*(along-1)/2
    const i=Math.min(across-2,Math.floor(x)),j=Math.min(along-2,Math.floor(y)),u=x-i,v=y-j,k=i+across*j
    const a=this.stocks[k],b=this.stocks[k+1],c=this.stocks[k+across],d=this.stocks[k+across+1]
    const blend=(f:'L'|'P')=>(a[f]*(1-u)+b[f]*u)*(1-v)+(c[f]*(1-u)+d[f]*u)*v
    return {L:blend('L'),P:blend('P')}
  }
}
