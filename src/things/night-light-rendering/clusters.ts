import type {Obstacle} from './occlusion.ts'
import type {Source} from './photometry.ts'

type Emitter={s:Source,p:Source['position']}

// Wet pavement, long lens searches and moving lights use the broad grid.
// Keep a separate short lens list, including even disabled sockets since
// a dark lens can be nearer than a lit one. Direct light only reaches
// the emitter range and the forward half-space for spots and rectangles.
// Store an optional finer grid in the unused static header channels. Each
// list is a subsequence of the original, preserving addition order.
const sides=4,layer=sides*sides
export function clusters(bins:Map<number,number[]>,samples:Emitter[],left:number,front:number,nx:number,cell:number,base:number){
  const heads=new Map<number,number>(),data:number[]=[]
  const pitch=cell/sides
  // Bound optional storage and construction work even on artificial stress
  // grids. An unindexed cell always uses the complete original list.
  let budget=14_000_000
  const limit=Math.min(2_600_000,4*(256*12000-base))
  if(cell>64||Math.max(Math.abs(left),Math.abs(front))>1e4)return {heads,data}
  for(const [key,list] of bins){
    if(list.length<5||list.length>1024)continue
    let low=Infinity,high=-Infinity
    for(const k of list){
      const {p,s}=samples[k/4]
      low=Math.min(low,p.y-Math.max(5,s.rangeM))
      high=Math.max(high,p.y+Math.max(5,s.rangeM))
    }
    const bottom=Math.floor((low-.02)/pitch),top=Math.floor((high+.02)/pitch)
    const count=(top-bottom+1)*layer
    if(Math.abs(bottom)>1e5||count*list.length>budget||data.length+4*(count+1)>limit)continue
    budget-=count*list.length
    const start=data.length
    data.push(bottom,top,0,0)
    data.length+=4*count
    const x0=left+(key%nx)*cell,z0=front+Math.floor(key/nx)*cell
    // Pad the CPU bounds for rounding of coordinates in the Float32 texture.
    const half=pitch*.5+.02
    const lenses:number[]=[]
    for(let i=0;i<count;i++){
      const x=x0+(i%sides+.5)*pitch,z=z0+(Math.floor(i/sides)%sides+.5)*pitch
      const y=(bottom+Math.floor(i/layer)+.5)*pitch
      const index=start+4*(1+i)
      data[index]=base+data.length/4
      lenses.length=0
      let n=0
      for(const k of list){
        const {p,s}=samples[k/4]
        const dx=x-p.x,dy=y-p.y,dz=z-p.z
        const a=Math.max(0,Math.abs(dx)-half),b=Math.max(0,Math.abs(dy)-half),c=Math.max(0,Math.abs(dz)-half)
        const distance2=a*a+b*b+c*c
        if(distance2<=25)lenses.push(k)
        if(distance2>s.rangeM*s.rangeM||!s.effectiveCandela)continue
        if(s.kind!=='point'){
          const v=s.axis!
          if(dx*v.x+dy*v.y+dz*v.z+half*(Math.abs(v.x)+Math.abs(v.y)+Math.abs(v.z))<0)continue
        }
        data.push(k);n++
      }
      data[index+1]=n
      while(data.length%4)data.push(0)
      data[index+2]=base+data.length/4
      data[index+3]=lenses.length
      for(const k of lenses)data.push(k)
      while(data.length%4)data.push(0)
    }
    if(data.length>limit){data.length=start;break}
    heads.set(key,base+start/4)
  }
  return {heads,data}
}

// A ray from a fixed lamp can only intersect obstacles in its own octant
// of the horizontal plane and on its side of the lamp's elevation. Keep
// straddling capsules in every touched sector. The shader still performs
// the original finite segment, slab and window tests in original order.
export function sectors(samples:(Emitter&{start:number,count:number})[],references:number[],
  obstacles:Obstacle[],walls:number,base:number){
  const heads=new Map<number,number>(),data:number[]=[]
  const limit=Math.min(900000,4*(256*13000-base))
  for(const {p,start,count} of samples){
    if(count<10||count>1024||Math.max(Math.abs(p.x),Math.abs(p.z),Math.abs(p.y))>1e4)continue
    const offset=data.length
    if(offset+64+count*16>limit)break
    data.length+=64
    for(let i=0;i<16;i++){
      const index=offset+4*i
      data[index]=4*base+data.length
      const sx=i&1?-1:1,sz=i&2?-1:1
      for(let j=start;j<start+count;j++){
        const ref=references[j],w=obstacles[ref<0?~ref:ref]
        if(i&8?w.base>p.y+.02:(w.slab?w.base:w.top)<p.y-.02)continue
        if(!w.slab){
          const x0=sx*(w.a[0]-p.x),z0=sz*(w.a[1]-p.z)
          const x1=sx*(w.b[0]-p.x),z1=sz*(w.b[1]-p.z)
          const pad=w.r+.02
          if(Math.max(x0,x1)<-pad||Math.max(z0,z1)<-pad)continue
          if((i&4?Math.max(z0-x0,z1-x1):Math.max(x0-z0,x1-z1)) < -1.415*pad)continue
        }
        data.push(ref<0?-(walls+2*(~ref)):walls+2*ref)
      }
      data[index+1]=4*base+data.length-data[index]
      data[index+2]=data[index+3]=0
    }
    while(data.length%4)data.push(0)
    data[offset+2]=count // Restore the full list if the moving page grows.
    heads.set(start,base+offset/4)
  }
  return {heads,data}
}
