// One bit per moving object in the cell's ordered list. For each axis,
// prefix and suffix masks give every box that could touch the ray's span.
// The original capsule test decides all hits, including grazing contacts.
const steps=16
export const maskStride=1+steps*2
const bucket=(v:number)=>Math.min(steps-1,Math.max(0,Math.floor(v)))

function interval(data:Float32Array,offset:number,bit:number,lo:number,hi:number){
  for(let i=bucket(lo);i<steps;i++)data[offset+4*i]|=bit
  for(let i=bucket(hi);i>=0;i--)data[offset+4*i+1]|=bit
}

export function buildMasks(data:Float32Array,start:number,count:number,nx:number,cell:number,left:number,front:number){
  const step=steps/cell
  for(let t=start;t<start+count*maskStride;t+=maskStride){
    const i=t*4,key=data[i],header=data[i+3],address=data[header-1],n=data[header]
    const x=left+(key%nx)*cell,z=front+Math.floor(key/nx)*cell
    let low=Infinity,high=-Infinity
    for(let j=0;j<n;j++){
      const k=data[address+j]*4
      low=Math.min(low,data[k+4])
      high=Math.max(high,data[k+5])
    }
    const vertical=steps/Math.max(.5,high-low)
    // Bound rounding of the stored origin, normalized ray endpoints and
    // cell coordinates. The shader uses the original list outside the city.
    const pad=.01+.000002*Math.max(Math.abs(x),Math.abs(z),Math.abs(low),Math.abs(high),cell)
    for(let j=0;j<n;j++){
      const k=data[address+j]*4,bit=1<<j,r=data[k+6]+pad
      const a=data[k]-x,b=data[k+1]-z,c=data[k+2]-x,d=data[k+3]-z
      interval(data,i+4,bit,(Math.min(a,c)-r)*step,(Math.max(a,c)+r)*step)
      interval(data,i+6,bit,(Math.min(b,d)-r)*step,(Math.max(b,d)+r)*step)
      interval(data,i+4+4*steps,bit,(data[k+4]-pad-low)*vertical,(data[k+5]+pad-low)*vertical)
    }
    data[i]=low;data[i+1]=vertical;data[i+2]=n
    data[header]=-t
  }
}

export function restoreMasks(data:Float32Array,start:number,count:number){
  for(let t=start;t<start+count*maskStride;t+=maskStride)data[data[t*4+3]]=data[t*4+2]
}

export const maskLookup=`
int movingCandidates(int b,vec2 start,vec2 finish,ivec2 cell,vec2 heights){
  vec2 scale=nightRead(b,true).xy;
  ivec2 lo=ivec2(clamp((min(start,finish)-vec2(cell))*${steps}.,0.,${steps-1}.));
  ivec2 hi=ivec2(clamp((max(start,finish)-vec2(cell))*${steps}.,0.,${steps-1}.));
  ivec2 y=ivec2(clamp((heights-scale.x)*scale.y,0.,${steps-1}.));
  return int(nightRead(b+1+hi.x,true).x)&int(nightRead(b+1+lo.x,true).y)&
    int(nightRead(b+1+hi.y,true).z)&int(nightRead(b+1+lo.y,true).w)&
    int(nightRead(b+${steps+1}+max(y.x,y.y),true).x)&int(nightRead(b+${steps+1}+min(y.x,y.y),true).y);
}
`
