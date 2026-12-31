import type {Obstacle} from './occlusion.ts'
import type {Source} from './photometry.ts'
import type {Focus} from './cells.ts'

// A window sample at the plaza can reach more than sixty walls. Partition
// those references by ray direction once, then intersect the original shapes.
// Four horizontal faces, four wedges per face and eight slope intervals.
// The two end intervals include vertical rays.
const sides=4,slopes=8,rows=4*sides*slopes
const band=(s:number)=>Math.max(0,Math.min(7,Math.floor(s*4+4)))
type Sample={p:Source['position'],start:number,count:number}
function wedges(w:Obstacle,p:Source['position'],extent:number,local:number,masks:Uint32Array,counts:Int16Array){
  const px=p.x,py=p.y,pz=p.z
  let length=0
  const slab=!!w.slab
  const word=(local>>>5)*(rows+1),bit=1<<(local&31)
  const x=w.a[0]-px,z=w.a[1]-pz,X=w.b[0]-px,Z=w.b[1]-pz
  // Expand to cover rounding in texture storage, ray subtraction,
  // division and bin selection. A floor uses its whole bounding box.
  const pad=.002+.000001*Math.max(extent,Math.abs(x),Math.abs(z),Math.abs(X),Math.abs(Z),Math.abs(w.base),Math.abs(w.top))
  const r=w.r+pad,lo=w.base-py-pad,hi=w.top-py+pad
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
      if(first>last)continue
      // Toggle only the ends. Adjacent spans of the same obstacle
      // cancel at their common boundary, including across wedges.
      masks[word+begin+first]^=bit
      masks[word+begin+last+1]^=bit
      counts[begin+first]++
      counts[begin+last+1]--
      length+=last+1-first
    }
  }
  return length
}

export function directions(samples:Sample[],barriers:Map<Obstacle,number>,references:ArrayLike<number>,walls:number,base:number,limit:number,
  focus?:Focus,reserve=0){
  const offsets=new Map<number,number>()
  let data=new Float32Array(0),used=0
  const candidates=[]
  for(let i=0;i<samples.length;i++){
    const {p,count}=samples[i]
    // Include the short rows of walls and panes around shop lights.
    // Directional lookups for these rows share the same table budget.
    if(count>=8&&count<=1024)candidates.push({i,d:focus?(p.x-focus.x)**2+(p.z-focus.z)**2:0})
  }
  if(!candidates.length||limit-base<=1+rows)return {offsets,data}
  const shapes=Array.from(barriers.keys())
  // Each of the 1024 possible references gets one bit. The extra row
  // lets a vertical span end just beyond the final slope interval.
  const counts=new Int16Array(rows+1),masks=new Uint32Array((rows+1)*32)
  const keys=new Int32Array(1024),entries=new Int32Array(1024)
  // Many neighbouring directions meet exactly the same walls. A slot
  // points at a previous ordered row. Reuse it only after comparing every
  // signed reference, so collisions simply cost a little more space.
  const dictionary=new Uint32Array(16384)
  let touched:Uint16Array|undefined
  candidates.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0)
  candidate:for(let q=0;q<candidates.length;q++){
    const i=candidates[q].i
    const {p,start,count}=samples[i]
    const extent=Math.max(Math.abs(p.x),Math.abs(p.y),Math.abs(p.z))
    if(extent>1e5)continue
    let length=1+rows
    const available=limit-base-used
    if(length>=available)break
    const words=(count+31)>>>5
    masks.fill(0,0,(rows+1)*words)
    counts.fill(0)
    for(let j=start;j<start+count;j++){
      const ref=references[j],id=ref<0?~ref:ref,k=(ref<0?-1:1)*(walls+2*id)
      keys[j-start]=k
      length+=wedges(shapes[id],p,extent,j-start,masks,counts)
    }
    let size=0
    for(let j=0;j<rows;j++){
      size+=counts[j]
      counts[j]=size
      if(size)length++
    }
    if(Math.min(limit-base,used+length)>data.length){
      const next=new Float32Array(Math.min(limit-base,Math.max(used+length,4096,data.length*2,reserve)))
      next.set(data)
      if(data.length)data.buffer.transfer?.(0)
      data=next
    }
    // The leading count can restore the coarse list if the moving
    // lights ever need the last rows of the texture.
    let recorded=0
    const mark=used
    data[used++]=count
    const header=used
    used+=rows
    // If a single word is unchanged the preceding row is still in its
    // dictionary slot. Only bypass the float comparison for exact indices.
    const share=words===1&&walls>=0&&walls+2*shapes.length<=16777216
    for(let j=0;j<rows;j++){
      const n=counts[j],prev=j&&counts[j-1]
      if(!n){data[header+j]=0;continue}
      let hash=n,index=0
      if(share&&prev&&!masks[j]){
        masks[j]=masks[j-1]
        data[header+j]=data[header+j-1]
        continue
      }
      // Sweep set bits from low to high to preserve every reference's
      // original position, including repeated or signed addresses.
      for(let h=0;h<words;h++){
        const row=h*(rows+1)+j
        if(prev)masks[row]^=masks[row-1]
        for(let m=masks[row];m;m&=m-1){
          const k=keys[h*32+31-Math.clz32(m&-m)]
          entries[index++]=k
          hash=(Math.imul(hash,16777619)^k)|0
        }
      }
      const slot=hash&16383
      const prior=dictionary[slot]
      if(prior&&prior+n<used&&data[prior]===n){
        let k=0
        while(k<n&&entries[k]===data[prior+1+k])k++
        if(k===n){data[header+j]=base+prior;continue}
      }
      // Never publish half a table. Keep the coarse list for this light.
      if(used+n+1>limit-base){
        used=mark
        // The first rollback empties the dictionary. On consecutive
        // failures only this attempt's writes need clearing.
        if(touched)for(let i=0;i<recorded;i++)dictionary[touched[i]]=0
        else{
          dictionary.fill(0)
          touched=new Uint16Array(rows)
        }
        continue candidate
      }
      if(touched)touched[recorded++]=slot
      dictionary[slot]=used
      data[header+j]=base+used
      data[used++]=n
      for(let k=0;k<n;k++)data[used++]=entries[k]
    }
    touched=undefined
    offsets.set(i,base+header)
  }
  return {offsets,data:data.subarray(0,used)}
}

// Keep one compiled inner loop across the repeated district surveys.
function mark(data:Float32Array,bounds:Uint8Array,walls:number,i:number,n:number,dense:boolean){
  const x=data[i],y=data[i+1],z=data[i+2]
  const magnitude=Math.max(Math.abs(x),Math.abs(y),Math.abs(z))
  // Allow for float32 interpolation and the radius addition at either
  // endpoint. A zero code leaves the original intersection test in charge.
  const pad=.01+magnitude*.000002
  for(let k=Math.abs(data[i+13]),end=k+n;k<end;k++){
    const address=data[k],wall=Math.abs(address),p=4*wall
    const a=data[p]-x,b=data[p+1]-z,c=data[p+2]-x,d=data[p+3]-z
    // A negative address tests only height. For ordinary walls, expand
    // the same box as nightMask by its radius before rounding down.
    const horizontal=address<0||data[p+6]>1e5?0:
      Math.max(Math.min(a,c),-Math.max(a,c),Math.min(b,d),-Math.max(b,d))-data[p+6]
    const vertical=Math.max(data[p+4]-y,y-data[p+5])
    const step=Math.min(31,Math.floor(4*(Math.max(horizontal,vertical)-pad)))
    const code=step>0&&wall<262144&&magnitude<=1e5?step+(vertical>horizontal?32:0):0
    if(dense)bounds[(wall-walls)>>1]=code
    else data[k]=address+(address<0?-code:code)/64
  }
}

// A signed blocker address below 2^18 has six spare fractional bits in
// float32. Store a lower bound on horizontal or vertical reach in quarter
// metres. The integer part remains the original signed texel address.
export function indexReach(data:Float32Array,samples:number,walls:number,count:number,first:number,
  rays:ReturnType<typeof directions>){
  if(!count||walls>=262144)return
  // The directional table is already copied into data. Reuse its staging
  // storage to visit each shared row once per lamp. The 262144-scalar
  // budget holds at most 2032 directional tables.
  const scratch=rays.data
  const seen=new Uint16Array(scratch.buffer,0,scratch.length).fill(0)
  const bounds=scratch.byteLength>=seen.byteLength+count?
    new Uint8Array(scratch.buffer,seen.byteLength,count):new Uint8Array(rays.offsets.size?count:0)
  let visit=0
  // Leave singletons and the coarse backups of indexed lights intact.
  for(let i=0;i<samples*16;i+=16)if(data[i+14]>1)mark(data,bounds,walls,i,data[i+14],false)
  // Visit in publication order. References to a row before this header
  // are shared with earlier lamps. Keep only a bound valid for all of them.
  rays.offsets.forEach((start,i)=>{
    visit++
    mark(data,bounds,walls,16*i,data[start-1],true)
    for(let j=0;j<rows;j++){
      const row=data[start+j]
      if(!row||seen[row-first]===visit)continue
      seen[row-first]=visit
      for(let k=row+1,end=k+data[row];k<end;k++){
        const entry=data[k],address=Math.trunc(entry),wall=Math.abs(address)
        let code=bounds[(wall-walls)>>1]
        if(row<start){
          // A bound on one axis cannot replace a bound on the other.
          const old=Math.abs(entry-address)*64
          code=(old^code)&32?0:Math.min(old,code)
        }
        data[k]=address+(address<0?-code:code)/64
      }
    }
  })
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
