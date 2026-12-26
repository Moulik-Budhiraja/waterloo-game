import {buildMasks,maskStride} from './mask-intervals.ts'

// Moving lights and occluders cover a few streets of a campus-wide grid.
// Count the incidences, then fill contiguous lists in source order. The
// counters double as write cursors and belong to the builder, never the page.
export class MovingCells {
  private nx=0
  private size=0
  private starts=new Int32Array(0)
  private keys=new Int32Array(0)
  private spans=new Int32Array(0)
  private spanEnd=0
  private split=0
  private bins=0
  private masks=0
  private cells=0
  texels=0
  links=0
  dense=0

  begin(nx:number,nz:number,count:number){
    this.nx=nx
    this.size=nx*nz
    this.bins=this.masks=this.cells=this.spanEnd=this.split=this.links=this.texels=this.dense=0
    if(this.starts.length<this.size*2){
      this.starts=new Int32Array(this.size*2)
      this.keys=new Int32Array(this.size*2)
    }else this.starts.fill(0,0,this.size*2)
    if(this.spans.length<count*4)this.spans=new Int32Array(count*4)
  }

  add(left:number,right:number,front:number,back:number,value:number,mask:boolean){
    const {nx,spans,keys,starts}=this
    const base=mask?this.size:0
    const first=front*nx+left,last=back*nx+left,width=right-left
    const i=this.spanEnd
    spans[i]=first;spans[i+1]=last;spans[i+2]=width;spans[i+3]=value
    this.spanEnd+=4
    if(mask)this.links+=(width+1)*(back-front+1)
    else this.split=this.spanEnd
    for(let row=first;row<=last;row+=nx)for(let key=row;key<=row+width;key++){
      const count=starts[base+key]++
      // Exact integer masks fit up to 24 bits in a float texel.
      if(mask&&count===2)this.dense++
      if(mask&&count===24)this.dense--
      if(!mask&&!(count&3))this.texels++
      if(!count){
        if(mask)keys[base+this.masks++]=key
        else keys[this.bins++]=key
        if(!mask||!starts[key])this.cells++
      }
    }
  }

  // A directory entry contains the occupancy bits of a 4x2 tile and
  // the starting rank of its headers. All 24 bits are exact in float32.
  // Fall back to dense addressing for small or densely covered grids.
  private directory(){
    const tiles=Math.ceil(this.nx/4)*Math.ceil(this.size/this.nx/2)
    return Math.ceil(tiles/4)
  }
  layout(offset:number){
    const compact=this.directory()+this.cells
    const sparse=this.size>=4096&&compact*2<this.size&&this.cells<=65535
    return {headers:sparse?~offset:offset,lists:offset+(sparse?compact:this.size)}
  }

  write(data:Float32Array,headers:number,lists:number,maskStart:number,walls:number,
    extra:number,tables:number,cell:number,left:number,front:number){
    const {nx,size,keys,starts,spans,bins,masks}=this
    const stride=Math.ceil(nx/4)
    const start=(~headers)*4,first=(~headers)+this.directory()
    if(headers<0){
      for(let i=0;i<bins+masks;i++){
        const key=i<bins?keys[i]:keys[size+i-bins]
        if(i>=bins&&starts[key])continue
        const z=(key/nx)|0,x=key-z*nx
        const group=(z>>1)*stride+(x>>2),bit=(z&1)*4+(x&3)
        data[start+group]+=256+(1<<bit)
      }
      let rank=0
      for(let i=start;i<first*4;i++){
        const entry=data[i]
        if(!entry)continue
        data[i]=(rank<<8)|(entry&255)
        rank+=entry>>8
      }
    }
    let used=0
    for(let i=0;i<bins+masks;i++){
      const mask=i>=bins
      const key=mask?keys[size+i-bins]:keys[i]
      let address=headers+key
      if(headers<0){
        const z=(key/nx)|0,x=key-z*nx
        const group=(z>>1)*stride+(x>>2),bit=(z&1)*4+(x&3)
        const entry=data[start+group]
        let below=entry&((1<<bit)-1)
        below-=(below>>1)&85
        below=(below&51)+((below>>2)&51)
        address=first+(entry>>8)+((below+(below>>4))&15)
      }
      const slot=key+(mask?size:0),count=starts[slot],header=address*4+(mask?2:0)
      data[header+1]=count
      if(mask){
        data[header]=starts[slot]=maskStart
        maskStart+=count
        if(used<tables&&count>=3&&count<=24){
          const table=(extra+used++*maskStride)*4
          data[table]=key
          data[table+3]=header+1
        }
      }else{
        data[header]=lists
        starts[slot]=lists*4
        lists+=(count+3)>>2
      }
    }
    for(let i=0;i<this.spanEnd;i+=4){
      const mask=i>=this.split,base=mask?size:0
      const end=base+spans[i+1],width=spans[i+2]
      const value=mask?walls+2*spans[i+3]:spans[i+3]
      for(let row=base+spans[i];row<=end;row+=nx)
        for(let k=row;k<=row+width;k++)data[starts[k]++]=value
    }
    if(used)buildMasks(data,extra,used,nx,cell,left,front)
  }
}

export const movingLookup=`
vec4 movingBin(ivec2 cell){
  int nx=int(motionGrid.z);
  if(motionHeaders>=0)return nightRead(motionHeaders+cell.y*nx+cell.x,true);
  int stride=(nx+3)>>2;
  int group=(cell.y>>1)*stride+(cell.x>>2);
  int directory=~motionHeaders;
  int entry=int(nightRead(directory+(group>>2),true)[group&3]);
  int bit=1<<((cell.y&1)*4+(cell.x&3));
  if((entry&bit)==0)return vec4(0.);
  // WebGL 2 has no bitCount. Count occupied cells preceding this one.
  int below=entry&(bit-1);
  below-=(below>>1)&85;
  below=(below&51)+((below>>2)&51);
  int rank=(below+(below>>4))&15;
  int first=directory+((stride*((int(motionGrid.w)+1)>>1)+3)>>2);
  return nightRead(first+(entry>>8)+rank,true);
}
`
