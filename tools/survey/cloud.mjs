// Stream individual returns, or extract a rotated local survey strip.
// The packed tile layout comes from laser.py. Positions use metres.
import {readFileSync,existsSync,readdirSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import {bounds,boxRing} from '../../src/geo.ts'
// Game elevations follow the national 1 m terrain mosaic. The median
// over 868,678 ground returns in this disc is 0.15 m below its datum.
export const correction=.15
export class Cloud {
  constructor(folder,capacity=4){this.folder=folder;this.capacity=capacity;this.cache=new Map()}
  tile(i,j){
    const name=i+'_'+j+'.bin.gz'
    let t=this.cache.get(name)
    if(!t){
      const path=join(this.folder,name)
      if(!existsSync(path))return
      const data=gunzipSync(readFileSync(path))
      if(data.length%12)throw Error('Truncated laser tile '+name)
      t={u:new Uint16Array(data.buffer,data.byteOffset,data.length/2),v:new Int16Array(data.buffer,data.byteOffset,data.length/2),b:data}
      if(this.cache.size>=this.capacity)this.cache.delete(this.cache.keys().next().value)
    }
    this.cache.delete(name)
    this.cache.set(name,t)
    return t
  }
  visit(tile,i,j,fn){
    if(!tile)return
    const {u,v,b}=tile
    const x0=i*256,z0=j*256
    for(let k=0;k<u.length;k+=6){
      fn(u[k]*.01+x0,u[k+1]*.01+z0,v[k+2]*.01+correction,b[k*2+8],u[k+3],b[k*2+9],b[k*2+10],b.readInt8(k*2+11))
    }
  }
  forEach(fn){
    for(const name of readdirSync(this.folder))if(name.endsWith('.bin.gz')){
      const [i,j]=name.split('.')[0].split('_').map(Number)
      this.visit(this.tile(i,j),i,j,fn)
    }
  }
  strip(x,z,w,d,yaw,fn){
    const [x0,z0,x1,z1]=bounds(boxRing(x,z,w,d,yaw)),c=Math.cos(yaw),s=Math.sin(yaw)
    for(let i=Math.floor(x0/256);i<=Math.floor(x1/256);i++)for(let j=Math.floor(z0/256);j<=Math.floor(z1/256);j++){
      this.visit(this.tile(i,j),i,j,(a,b,y,type,intensity,returns,strip,angle)=>{
        if(a<x0||b<z0||a>x1||b>z1)return
        const u=(a-x)*c-(b-z)*s,v=(a-x)*s+(b-z)*c
        if(Math.abs(u)<=w*.5&&Math.abs(v)<=d*.5)fn(u,v,y,type,intensity,returns,strip,angle)
      })
    }
  }
}
export function quantile(arr,q=.5){
  if(!arr.length)return NaN
  const a=arr.slice().sort((a,b)=>a-b)
  return a[Math.round(q*(a.length-1))]
}
