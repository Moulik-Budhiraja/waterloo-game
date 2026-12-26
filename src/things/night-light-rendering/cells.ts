import type {Source} from './photometry.ts'

// One district tile can include windows and fixtures from many storeys.
// Refine dense tiles in three dimensions. Retain the original tile and
// order for ties, large lens searches, and any tile we can't subdivide.
type Spot={s:Source,p:Source['position']}
export type Focus={x:number,z:number}
const rise=4,lensRadius=5
export function refine(bins:Map<number,number[]>,samples:Spot[],left:number,front:number,nx:number,cell:number,
    start:number,limit:number,focus?:Focus){
  const cells=new Map<number,number>()
  const extent=Math.max(Math.abs(left),Math.abs(front),cell*257)
  if(extent>1e5||start>=limit)return {cells,extra:new Float32Array()}
  let extra=new Float32Array(0),used=0
  // Positions, radii and grid coordinates are rounded to highp floats on
  // the GPU. Include cells on both sides of a possible rounded boundary.
  const pad=.005+extent*1e-6
  const dense=[]
  for(const [key,list] of bins)if(list.length>=16&&list.length<=4096){
    const x=left+(key%nx+.5)*cell,z=front+(Math.floor(key/nx)+.5)*cell
    let day=0
    for(const i of list){
      const s=samples[i/4].s
      if(s.gate==='owner'&&s.effectiveCandela>0)day++
    }
    const d=focus?(x-focus.x)**2+(z-focus.z)**2:0
    // Rank by the approximate screen area of a tile and the number of
    // candidates it covers. Unswitched lamps also compete for daylight.
    dense.push({key,list,d,priority:(list.length+3*day)/(d+1024)})
  }
  dense.sort((a,b)=>b.priority-a.priority)
  candidate:for(const {key,list,d} of dense){
    const across=d<=1600?4:2,stride=cell/across
    if(start+used+64>=limit)break
    let bottom=Infinity,top=-Infinity
    for(const k of list){
      const {p,s}=samples[k/4],r=Math.max(lensRadius,s.rangeM)+pad
      bottom=Math.min(bottom,Math.floor((p.y-r)/rise))
      top=Math.max(top,Math.floor((p.y+r)/rise))
    }
    const height=top-bottom+1
    if(height>64||Math.abs(bottom)>1e4)continue
    const ox=left+(key%nx)*cell,oz=front+Math.floor(key/nx)*cell
    let required=used+1+height*across*across
    if(start+required>limit)continue
    const groups:number[][]=Array.from({length:height*across*across},()=>[])
    const daylight=new Uint16Array(groups.length)
    for(const k of list){
      const {p,s}=samples[k/4],r=Math.max(lensRadius,s.rangeM)+pad
      const day=s.gate==='owner'&&s.effectiveCandela>0
      const cx=p.x-ox,cz=p.z-oz
      const xmin=Math.max(0,Math.floor((cx-r)/stride)),xmax=Math.min(across-1,Math.floor((cx+r)/stride))
      const zmin=Math.max(0,Math.floor((cz-r)/stride)),zmax=Math.min(across-1,Math.floor((cz+r)/stride))
      for(let y=Math.floor((p.y-r)/rise);y<=Math.floor((p.y+r)/rise);y++){
        const dy=Math.max(0,y*rise-p.y,p.y-(y+1)*rise)
        for(let z=zmin;z<=zmax;z++){
          const dz=Math.max(0,z*stride-cz,cz-(z+1)*stride)
          const remain=r*r-dy*dy-dz*dz
          if(remain<0)continue
          for(let x=xmin;x<=xmax;x++){
            const dx=Math.max(0,x*stride-cx,cx-(x+1)*stride)
            if(dx*dx>remain)continue
            const j=((y-bottom)*across+z)*across+x,row=groups[j]
            if(row.length%4===0)required++
            if(start+required>limit)continue candidate
            row.push(k)
            if(day)daylight[j]++
          }
        }
      }
    }
    for(let j=0;j<groups.length;j++){
      const day=daylight[j]
      if(day!==groups[j].length)required+=Math.ceil(day/4)
    }
    if(start+required>limit)continue
    if(required*4>extra.length){
      const next=new Float32Array(Math.min((limit-start)*4,Math.max(required*4,extra.length*2,4096)))
      next.set(extra)
      if(extra.length)extra.buffer.transfer?.(0)
      extra=next
    }
    cells.set(key,start+used)
    extra[used*4]=bottom
    extra[used*4+1]=height
    extra[used*4+2]=across
    let header=4*(++used)
    used+=groups.length
    for(let j=0;j<groups.length;j++){
      const row=groups[j],day=daylight[j]
      extra[header]=start+used
      extra[header+1]=row.length
      extra.set(row,used*4)
      used+=Math.ceil(row.length/4)
      extra[header+2]=day===row.length?extra[header]:start+used
      extra[header+3]=day
      if(day&&day!==row.length){
        let dest=used*4
        for(const k of row){
          const {s}=samples[k/4]
          if(s.gate==='owner'&&s.effectiveCandela>0)extra[dest++]=k
        }
        used+=Math.ceil(day/4)
      }
      header+=4
    }
  }
  return {cells,extra:extra.subarray(0,used*4)}
}

export const lookup=`
ivec2 nightBin(vec3 p,bool moving,bool lighting,float radius){
  vec4 grid=moving?motionGrid:nightGrid;
  vec2 coord=(p.xz-grid.xy)/(moving?motionCell:nightCell);
  vec2 tile=floor(coord);
  if(any(lessThan(tile,vec2(0.)))||any(greaterThanEqual(tile,grid.zw)))return ivec2(0);
  if(moving)return ivec2(movingBin(ivec2(tile)).xy);
  vec4 bin=nightRead(nightHeaders+int(tile.y)*int(grid.z)+int(tile.x),false);
  bool day=lighting&&nightGate==0.;
  if(day&&bin.w==0.)return ivec2(0);
  if(bin.z==0.||radius>${lensRadius}.)return ivec2(bin.xy);
  int base=int(bin.z);
  vec3 stack=nightRead(base,false).xyz;
  float level=floor(p.y/${rise}.)-stack.x;
  if(level<0.||level>=stack.y)return ivec2(0);
  int span=int(stack.z);
  ivec2 cell=ivec2((coord-tile)*stack.z);
  vec4 row=nightRead(base+1+(int(level)*span+cell.y)*span+cell.x,false);
  return ivec2(day?row.zw:row.xy);
}
`
