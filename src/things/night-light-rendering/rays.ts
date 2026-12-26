import type {Obstacle} from './occlusion.ts'
import type {Source} from './photometry.ts'
import type {Focus} from './cells.ts'

// A window sample at the plaza can reach more than sixty walls. Partition
// those references by ray direction once, then intersect the original shapes.
// Four horizontal faces, four wedges per face and eight slope intervals.
// The two end intervals include vertical rays.
const sides=4,slopes=8
const band=(s:number)=>Math.max(0,Math.min(7,Math.floor(s*4+4)))
type Sample={p:Source['position'],start:number,count:number}
export function directions(samples:Sample[],barriers:Map<Obstacle,number>,references:number[],walls:number,base:number,limit:number,
  focus?:Focus){
  const shapes=Array.from(barriers.keys()),rows=4*sides*slopes
  const counts=new Uint16Array(rows)
  let entries=new Int32Array(0)
  const offsets=new Map<number,number>()
  let data=new Float32Array(0),used=0
  const candidates=[]
  for(let i=0;i<samples.length;i++){
    const {p,count}=samples[i]
    if(count>=12&&count<=1024)candidates.push({i,d:focus?(p.x-focus.x)**2+(p.z-focus.z)**2:0})
  }
  candidates.sort((a,b)=>a.d-b.d)
  candidate:for(const {i} of candidates){
    const {p,start,count}=samples[i]
    if(Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))>1e5)continue
    let length=1+rows
    const available=limit-base-used
    if(length>=available)break
    // Keep one scratch row per direction. Each obstacle can appear
    // at most once in a given direction, even for a full-height slab.
    counts.fill(0)
    if(entries.length<count*rows)entries=new Int32Array(rows*Math.min(1024,Math.max(count,64,entries.length/rows*2)))
    for(let j=start;j<start+count;j++){
      const ref=references[j],id=ref<0?~ref:ref,k=(ref<0?-1:1)*(walls+2*id)
      const w=shapes[id],slab=!!w.slab
      const x=w.a[0]-p.x,z=w.a[1]-p.z,X=w.b[0]-p.x,Z=w.b[1]-p.z
      // Expand to cover rounding in texture storage, ray subtraction,
      // division and bin selection. A floor uses its whole bounding box.
      const pad=.002+.000001*Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z),
        Math.abs(x),Math.abs(z),Math.abs(X),Math.abs(Z),Math.abs(w.base),Math.abs(w.top))
      const r=w.r+pad,lo=w.base-p.y-pad,hi=w.top-p.y+pad
      for(let f=0;f<4;f++){
        const sign=f%2?-1:1
        const a=sign*(f<2?x:z),b=sign*(f<2?X:Z),u=f<2?z:x,v=f<2?Z:X
        if(Math.max(a,b)< -r)continue
        for(let col=0;col<sides;col++){
          const left=col*.5-1,right=left+.5
          let near=0,far=Math.max(a,b)+r
          if(!slab){
            // Clip the centre segment against the wedge's two sides.
            // Moving each plane out by the radius contains the capsule.
            const l=r*Math.sqrt(1+left*left),h=r*Math.sqrt(1+right*right)
            const al=u-a*left+l,bl=v-b*left+l,ah=right*a-u+h,bh=right*b-v+h
            if(al<0&&bl<0||ah<0&&bh<0)continue
            const t0=Math.max(al<0?al/(al-bl):0,ah<0?ah/(ah-bh):0)
            const t1=Math.min(bl<0?al/(al-bl):1,bh<0?ah/(ah-bh):1)
            if(t1<t0)continue
            const d0=a+(b-a)*t0,d1=a+(b-a)*t1
            near=Math.max(0,Math.min(d0,d1)-r)
            far=Math.max(d0,d1)+r
          }else{
            near=Math.max(0,Math.min(a,b)-r)
            if(Math.max(u,v)+r<Math.min(left*near,left*far)||Math.min(u,v)-r>Math.max(right*near,right*far))continue
          }
          if(far<=0)continue
          const first=lo<=0&&near===0?0:band(lo/(lo<0?near:far))
          const last=hi>=0&&near===0?7:band(hi/(hi>0?near:far))
          const begin=(f*sides+col)*slopes
          for(let y=first;y<=last;y++){
            const row=begin+y,at=counts[row]++
            length+=at===0?2:1
            if(length>available)continue candidate
            entries[row*count+at]=k
          }
        }
      }
    }
    if(used+length>data.length){
      const next=new Float32Array(Math.min(limit-base,Math.max(used+length,4096,data.length*2)))
      next.set(data)
      if(data.length)data.buffer.transfer?.(0)
      data=next
    }
    // Keep the original reference count so all extra tables can be
    // reclaimed if the moving page needs the texture's final rows.
    data[used++]=count
    offsets.set(i,base+used)
    const header=used
    used+=rows
    for(let j=0;j<rows;j++){
      const n=counts[j]
      if(!n)continue
      data[header+j]=base+used
      data[used++]=n
      for(let k=j*count,end=k+n;k<end;k++)data[used++]=entries[k]
    }
  }
  return {offsets,data:data.subarray(0,used)}
}

export const rayLookup=`
float nightScalar(int i){return nightRead(i>>2,false)[i&3];}
vec2 rayList(vec3 d,int base){
  vec2 size=abs(d.xz);
  bool x=size.x>=size.y;
  float major=x?d.x:d.z;
  int face=(x?0:2)+(major<0.?1:0);
  vec2 slope=vec2(x?d.z:d.x,d.y)/max(abs(major),1.e-20);
  int col=int(clamp(slope.x*2.+2.,0.,3.));
  int band=int(clamp(slope.y*4.+4.,0.,7.));
  int row=int(nightScalar(base+(face*4+col)*8+band));
  if(row==0)return vec2(0.);
  return vec2(float(row+1),nightScalar(row));
}
`
