import {clamp,COVER_HALF,COVER_SIDE} from './geo.ts'
export class Ground {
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
  surface(x:number,z:number) {
    if(!this.cover)return 0
    const u=Math.floor((x+COVER_HALF)*2),v=Math.floor((z+COVER_HALF)*2)
    if(u<0||v<0||u>=COVER_SIDE||v>=COVER_SIDE)return 0
    return this.cover[v*(COVER_SIDE/2)+(u>>1)]>>(4*(u&1))&15
  }
  at(x:number,z:number) {
    const w=this.width
    const u=clamp(x*.5+this.half,0,w-1.000001),v=clamp(z*.5+this.half,0,w-1.000001)
    const i=Math.floor(u),j=Math.floor(v),k=j*w+i,s=u-i,t=v-j,a=this.data
    // The rendered grid uses the same diagonal, even on steep banks.
    return (s+t<=1?a[k]*(1-s-t)+s*a[k+1]+t*a[k+w]:a[k+w+1]*(s+t-1)+(1-t)*a[k+1]+(1-s)*a[k+w])*.01
  }
}
