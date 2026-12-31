import type {Environment} from '../environment-state/index.ts'

export const clamp=(n:number)=>Math.min(1,Math.max(0,n))
// A field pin is a final override. Keep the underlying precipitation
// estimate advancing while it is hidden, including a provider's fade.
export function incoming(rate:number,amount:number,base:number){
  const strength=Math.min(1,Math.max(.27,.204+.342*Math.sqrt(rate)))
  return clamp(amount/strength*Math.min(1,base+strength))
}
export function supply(s:Pick<Environment,'precipitation'|'wetness'|'origins'|'rateMmH'|'rain'>){
  if(!['drizzle','rain','mixed','freezingRain'].includes(s.precipitation))return 0
  return s.origins?.wetness==='pin'?incoming(s.rateMmH,s.rain,.24):s.wetness
}
export const catchment=(E:number,up:number)=>E*clamp(.25+.75*up)
export const retention=(distance:number)=>120+480*clamp(1-distance)

// Continue the material library's FNV-1a state with NUL-separated decimal
// indices. Both axes use the same cell, but different suffix bytes.
const byte=(h:number,b:number)=>Math.imul(h^b,16777619)>>>0
function index(h:number,n:number){
  h=byte(h,0)
  for(const c of String(n))h=byte(h,c.charCodeAt(0))
  return h
}
export function centre(i:number,j:number,seed=17){
  const h=byte(index(index(seed,i),j),0)
  return [2*i+.6+.8*byte(h,120)/4294967296,2*j+.6+.8*byte(h,122)/4294967296]
}
// A moving foot or wheel queries the same few cells many times. Validate
// all three keys so a slot collision can only cause a fresh centre lookup.
const centres=new Float64Array(1024*5).fill(NaN)
export function distance(x:number,z:number,seed=17){
  const a=Math.floor(x/2),b=Math.floor(z/2)
  // The centre lies .6 to 1.4 metres into each two-metre cell. At a
  // local coordinate d in [0,1] the far neighbour is at least 2.6-d
  // away. The home centre's squared distance is at most
  // (1.4-d)^2+1.4^2, smaller by at least .44. Mirror on both axes.
  // Keep all nine candidates beyond the game world for rounding safety.
  const local=Math.max(Math.abs(x),Math.abs(z))<65536
  const left=local&&x>=2*a+1?0:-1,right=local&&x<2*a+1?0:1
  const back=local&&z>=2*b+1?0:-1,front=local&&z<2*b+1?0:1
  let best=Infinity
  for(let dx=left;dx<=right;dx++)for(let dz=back;dz<=front;dz++){
    const i=a+dx,j=b+dz,k=((((i&31)*32+(j&31))^seed)&1023)*5
    if(centres[k]!==i||centres[k+1]!==j||centres[k+2]!==seed){
      const [u,v]=centre(i,j,seed)
      centres[k]=i;centres[k+1]=j;centres[k+2]=seed
      centres[k+3]=u;centres[k+4]=v
    }
    best=Math.min(best,(x-centres[k+3])**2+(z-centres[k+4])**2)
  }
  return Math.sqrt(best)
}

export function approach(w:number,target:number,seconds:number,T:number){
  return target>w?Math.min(target,w+seconds/30):Math.max(target,w-seconds/T)
}

// Keep the deposit at the start of an interval. The open interval is
// always replayed whole, even after several visits at different times.
// New rows append to the log. Seeking or revising an earlier front
// discards its suffix, so the row identity also identifies its prefix.
type Entry<R,T>={a:number,b:number,start:number,end:number,row:R,value:T}
export class Checkpoints<R,T>{
  private values=new Map<number,Entry<R,T>>()
  private keys:number[]=[]
  private next=0
  get(rows:R[],start:number,a:number,b:number){
    // A sum collision can evict a result, never return a different pair.
    const hit=this.values.get(a+b)
    if(hit&&Object.is(hit.a,a)&&Object.is(hit.b,b)&&hit.start===start&&rows[hit.end]===hit.row)return hit
  }
  put(rows:R[],start:number,a:number,b:number,value:T){
    const key=a+b,end=rows.length-1
    if(!this.values.has(key)){
      if(this.keys.length===2048)this.values.delete(this.keys[this.next])
      this.keys[this.next]=key
      this.next=(this.next+1)%2048
    }
    this.values.set(key,{a,b,start,end,row:rows[end],value})
  }
}

type Interval={from:number,supply:number,above:number,below:number,checkpoint:number}
// One timeline for every static face, including pages outside the renderer.
// The starting film is separate from the current input: rain can end or
// resume at exactly the instant of a checkpoint without changing its value.
export class Film {
  instant:number
  initial:number
  absolute:boolean
  rows:Interval[]
  private saved?:Checkpoints<Interval,number>
  constructor(instant:number,value:number,deposit?:number){
    if(!Number.isFinite(instant)||![value,deposit??0].every(n=>Number.isFinite(n)&&clamp(n)===n))
      throw RangeError('Invalid initial film')
    this.instant=instant
    this.initial=deposit??value
    this.absolute=deposit!==undefined
    this.rows=[this.first(instant,value)]
  }
  private first(from:number,value:number):Interval{
    return {from,supply:value,checkpoint:-1,
      above:this.absolute?this.initial:Math.max(0,this.initial-value),
      below:Math.max(0,value-this.initial)}
  }
  copy(){
    const h=new Film(this.instant,this.initial)
    h.absolute=this.absolute
    h.rows=this.rows.slice()
    return h
  }
  set(time:number,value:number){
    if(!Number.isFinite(time)||!Number.isFinite(value)||value<0||value>1)throw RangeError('Invalid film interval')
    if(time<this.rows[0].from){
      this.initial=value
      this.absolute=false
      this.rows=[this.first(time,value)]
    }
    this.instant=time
    while(this.rows.length>1&&this.rows.at(-1)!.from>=time)this.rows.pop()
    const last=this.rows.at(-1)!
    if(last.supply===value)return
    if(last.from===time){this.rows[0]=this.first(time,value);return}
    const d=(time-last.from)/1000
    const above=Math.max(0,last.above-d/600),below=Math.max(0,last.below-d/30)
    this.rows.push({from:time,supply:value,
      checkpoint:above||below?last.checkpoint:this.rows.length-1,
      above:Math.min(1,above+Math.max(0,last.supply-value)),
      below:Math.min(1,below+Math.max(0,value-last.supply))})
  }
  // Bound the distance to target over ALL exposures and drying times.
  // Once even the slowest hit has caught up, the old history is needed
  // only for a backward seek. This includes slowly changing natural rain.
  start(){
    const i=this.rows.length-1,last=this.rows[i],dt=this.duration(i)
    return dt>=last.above*600&&dt>=last.below*30?i:last.checkpoint
  }
  duration(i:number){return ((this.rows[i+1]?.from??this.instant)-this.rows[i].from)/1000}
  sample(A:number,T:number){
    const start=this.start(),last=this.rows.length-1
    if(start===last)return this.rows[last].supply*A
    const saved=last-start>32?(this.saved??=new Checkpoints<Interval,number>()):undefined
    const hit=saved?.get(this.rows,start,A,T)
    let wet=hit?.value??(start<0?this.initial*(this.absolute?1:A):this.rows[start].supply*A)
    for(let i=hit?.end??start+1;i<last;i++)wet=approach(wet,this.rows[i].supply*A,this.duration(i),T)
    if(hit?.end!==last)saved?.put(this.rows,start,A,T,wet)
    return approach(wet,this.rows[last].supply*A,this.duration(last),T)
  }
}

export type Crown={x:number,y:number,z:number,row:number,sx:number,sz:number,turn:number,type:number,h:number,
  foliage?:number,crown?:{rx:number,rz:number,throughfall?:number}}
// The longest semiaxis bounds a rotated crown on both axes. Only
// shortcut ordinary map coordinates, with room for rounding. Tiny
// radii and extreme coordinates retain the full projection.
function footprint(t:Crown,p?:Position){
  const width=t.type===2?2:3
  const rx=t.crown?.rx??width*t.sx,rz=t.crown?.rz??width*t.sz
  if(!(rx>0&&rz>0))return
  const turn=t.turn,h=t.h,x=t.x,y=t.y,z=t.z,foliage=t.foliage??1,through=t.crown?.throughfall??.25
  if(!Number.isFinite(rx)||!Number.isFinite(rz)||!Number.isFinite(turn)||!Number.isFinite(h)||
     !Number.isFinite(x)||!Number.isFinite(y)||!Number.isFinite(z)||!Number.isFinite(foliage)||!Number.isFinite(through))return
  const dx=p?p.x-x:0,dz=p?p.z-z:0
  if(p&&Math.abs(turn)<1e4&&rx>1e-8&&rz>1e-8&&Math.max(rx,rz)<1e8){
    const gap=Math.max(Math.abs(dx),Math.abs(dz))
    if(gap<1e9&&gap>1.01*Math.max(rx,rz))return 1
  }
  const cos=Math.cos(turn),sin=Math.sin(turn)
  const a=cos/rx,b=-sin/rx,c=sin/rz,d=cos/rz,loss=(1-clamp(through))*clamp(foliage)
  if(!p)return {x,z,top:y+h,a,b,c,d,loss}
  const q=(a*dx+b*dz)**2+(c*dx+d*dz)**2
  return 1-loss*clamp(1-q)
}
export function ellipse(t:Crown){
  const shape=footprint(t)
  if(typeof shape!=='number')return shape
}
export type Position={x:number,y:number,z:number}
export function transmission(p:Position,trees:Iterable<Crown>,self?:number,invalid?:(row:number)=>void,through=1){
  for(const t of trees){
    if(t.row===self||p.y>=t.y+t.h)continue
    const gain=footprint(t,p)
    if(typeof gain!=='number'){invalid?.(t.row);continue}
    through*=gain
  }
  return through
}
