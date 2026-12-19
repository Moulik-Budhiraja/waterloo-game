import {catalogue} from '../../../src/things/material-library/catalog.ts'
import {decode} from '../../../src/things/material-library/codec.ts'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const path='public/assets/things/material-library/',size=512,N=size*size,byte=v=>Math.min(255,Math.max(0,Math.round(v)))
const linear=Array.from({length:256},(_,i)=>((i/255+.055)/1.055)**2.4)
let seed=713
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function field(period){
 const s=size/period,a=Float32Array.from({length:s*s},()=>rand()-.5)
 return (x,y)=>{
  const u=x/period,v=y/period,i=Math.floor(u),j=Math.floor(v),r=u-i,t=v-j
  const row=k=>a[k*s+i]*(1-r)+a[k*s+(i+1)%s]*r
  return row(j)*(1-t)+row((j+1)%s)*t
 }
}
function layer(r,a,b){
 const {layer:l,hex,tilt,scale,roughness,metalness}=r
 const h=new Float32Array(N),tone=new Float32Array(N),wear=new Float32Array(N)
 const grain=field(4),cloud=field(32),broad=field(64),sin=x=>Math.sin(x*Math.PI*2)
 let mean=0
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const k=y*size+x,m=cloud(x,y),f=grain(x,y),u=rand()-.5
  const pattern=[
   .6*f+u*.26, m+f+u*.33, f+u*.54, .6*f+.4*u,
   .28*sin(x/13+m*.4)+.6*m+.33*f,
   sin(y/3)*.14+grain(Math.floor(x/16),y)+.16*u,
   sin(y/6+m*.78)*.35+.33*f+.18*u,
   (sin(x/8)+sin(y/8))*.22+.16*u,
   .36*Math.max(0,sin(x/4)+sin(y/4))+.24*u,
   .42*sin(y/8+Math.abs(x-256)/16)+m*.42+.2*f
  ][l]
  h[k]=pattern;tone[k]=pattern+.36*m;wear[k]=broad(x,y)+m*.37;mean+=tone[k]/N
 }
 const mark=(l===0||l===2)
 if(mark)for(let j=0;j<(l===0?1250:6100);j++){
  const x=Math.floor(rand()*512),y=Math.floor(rand()*512),radius=(l===0?4+8*rand():5+11*rand())*.256
  for(let v=-4;v<=4;v++)for(let u=-4;u<=4;u++){
   const d=Math.hypot(u,v)/radius
   if(d>=1)continue
   const k=((y+v)&511)*512+((x+u)&511),delta=(1-d*d)*(l===0?-.74:.48)
   h[k]+=delta;tone[k]+=delta;mean+=delta/N
  }
 }
 const rank=Uint32Array.from({length:N},(_,i)=>i).sort((i,j)=>wear[i]-wear[j])
 for(let i=0;i<N;i++)wear[rank[i]]=i/N
 const dx=k=>h[k&~511|(k-1)&511]-h[k&~511|(k+1)&511],dy=k=>h[(k-512)&(N-1)]-h[(k+512)&(N-1)]
 let energy=0
 for(let i=0;i<N;i++)energy+=(dx(i)**2+dy(i)**2)/N
 const gain=tilt*Math.PI/180/Math.sqrt(energy)*(l===7?1.34:l===8?1.18:1.045)
 for(let i=0;i<N;i++){
  const k=4*(l*N+i),d=tone[i]-mean,nx=dx(i)*gain,ny=dy(i)*gain,q=127.5/scale/Math.hypot(nx,ny,1)
  for(let c=0;c<3;c++)a[k+c]=byte(parseInt(hex.slice(c*2,c*2+2),16)+d*(l===4?14:32))
  a[k+3]=byte(wear[i]*255)
  b[k]=byte(127.5+nx*q);b[k+1]=byte(127.5+ny*q);b[k+2]=byte(255*(roughness+.17*d-(l===8?.034:0)));b[k+3]=metalness*255
 }
}
function mip(src,n,colour){
 const out=new Uint8Array(src.length/4)
 for(let i=0;i<out.length;i+=4){
  const x=(i/4)%n,k=(i/4-x)*16+x*8,scale=catalogue[Math.floor(i/(4*n*n))].scale
  let variance=0
  for(let c=0;c<4;c++){
   let sum=0,sq=0
   for(const p of [k,k+4,k+n*8,k+n*8+4]){
    const v=src[p+c]
    sum+=colour&&c<3?linear[v]:v;sq+=v*v
   }
   if(!colour&&c<2)variance+=(sq/4-(sum/4)**2)*(scale/127.5)**2
   out[i+c]=byte(colour&&c<3?255*(1.055*(sum/4)**(1/2.4)-.055):!colour&&c===2?255*Math.sqrt((sum/1020)**2+variance):sum/4)
  }
 }
 return out
}
function encode(src,n){
 const out=Buffer.alloc(Math.ceil(n/4)**2*160),p=new Uint32Array(16),indices=new Uint8Array(16)
 let o=0
 for(let l=0;l<10;l++)for(let y=0;y<n;y+=4)for(let x=0;x<n;x+=4){
  for(let i=0;i<16;i++)p[i]=4*((l*n+y+(i>>2)%n)*n+x+(i%4)%n)
  let a=p[0],b=a,max=0
  for(let j=0;j<16;j++)for(let i=0;i<j;i++){
   let d=0
   for(let c=0;c<4;c++)d+=(src[p[i]+c]-src[p[j]+c])**2
   if(d>max){a=p[i];b=p[j];max=d}
  }
  for(let i=0;i<16;i++){
   let dot=0
   for(let c=0;c<4;c++)dot+=(src[p[i]+c]-src[a+c])*(src[b+c]-src[a+c])
   indices[i]=Math.min(15,Math.max(0,Math.round(15*dot/(max||1))))
  }
  if(indices[0]>=8){[a,b]=[b,a];for(let i=0;i<16;i++)indices[i]=15-indices[i]}
  out[o]=64
  let bit=7
  function put(v,bits){
   const j=o+(bit>>3),s=bit&7
   out[j]|=v<<s
   if(s+bits>8)out[j+1]|=v>>(8-s)
   bit+=bits
  }
  for(let c=0;c<4;c++){put(src[a+c]>>1,7);put(src[b+c]>>1,7)}
  put(src[a+3]&1,1);put(src[b+3]&1,1)
  for(let i=0;i<16;i++)put(indices[i],i?4:3)
  o+=16
 }
 return out
}
const maps=[new Uint8Array(N*40),new Uint8Array(N*40)]
for(const r of catalogue)layer(r,...maps)
const manifest={version:1,families:catalogue.map(r=>r.family),files:[]}
for(const [channel,base] of maps.entries()){
 const header=Buffer.alloc(368)
 header.set([171,75,84,88,32,50,48,187,13,10,26,10])
 ;[channel?145:146,1,512,512,0,10,1,10,0,320,44].forEach((v,i)=>header.writeUInt32LE(v,12+i*4))
 header.writeUInt32LE(44,320);header.set([2,0,40,0,134,1,channel?1:2,0,3,3,0,0,16],328)
 header[350]=127;header.writeUInt32LE(0xffffffff,360)
 let src=base
 const levels=[]
 for(let n=512;n;n>>=1){
  const data=encode(src,n)
  levels.push(data)
  if(n>1)src=mip(decode(data,n),n/2,!channel)
 }
 let offset=header.length
 for(let i=9;i>=0;i--){
  const size=levels[i].length
  ;[offset,size,size].forEach((v,j)=>header.writeBigUInt64LE(BigInt(v),80+i*24+j*8))
  offset+=size
 }
 const bytes=Buffer.concat([header,...levels.reverse()]),name=channel?'detail.ktx2.bin':'base.ktx2.bin'
 writeFileSync(path+name,bytes)
 manifest.files.push({name,bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')})
}
writeFileSync(path+'manifest.json',JSON.stringify(manifest,null,2)+'\n')
