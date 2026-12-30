import {createCanvas} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
const canvas=createCanvas(512,512),g=canvas.getContext('2d')
for(let i=0;i<16;i++){
 g.save()
 g.translate(i%4*128,Math.floor(i/4)*128)
 g.fillStyle=i<4?'#121819':i<8?'#15232b':i<12?'#e4e6df':'#84918e'
 g.fillRect(0,0,128,128)
 g.strokeStyle='#121819';g.lineWidth=8
 function line(...points){g.beginPath();for(const p of points)g.lineTo(...p);g.stroke()}
 function circle(x,y,r){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()}
 if(i<4){
  g.fillStyle='#e1b438';g.fillRect(9,8,110,112)
  if(i===0){circle(42,63,18);circle(86,63,18);line([22,50],[106,50]);line([60,61],[68,61])}
  if(i===1){g.lineWidth=10;circle(64,64,39);line([36,36],[92,92]);circle(64,48,7);line([47,84],[47,68],[81,68],[81,84])}
  if(i===2)line([76,22],[43,65],[79,65],[48,106])
  if(i===3){circle(64,64,23);circle(64,64,5);for(let j=0;j<8;j++){let a=j*Math.PI/4;line(...[22,37].map(r=>[64+r*Math.cos(a),64+r*Math.sin(a)]))}}
 }else if(i<8){
  g.strokeStyle='#365660';g.lineWidth=1.5
  for(let j=0;j<=8;j++)line([4+j*15,4],[4+j*15,124])
  for(let j=0;j<=6;j++)line([4,4+j*20],[124,4+j*20])
  g.strokeStyle='#7ee9bb';g.lineWidth=3
  if(i===4)line(...Array.from({length:121},(_,x)=>[4+x,64+33*Math.sin(x*Math.PI/30)]))
  if(i===5){circle(63,64,38);circle(48,55,9);circle(72,73,13);circle(81,48,5)}
  if(i===6)line([10,75],[40,75],[47,32],[57,87],[66,58],[80,75],[118,75])
 }else if(i<12){
  for(let y=24;y<110;y+=14)line([18,y],[64+(y*i)%44,y])
 }else{
  g.lineWidth=1;g.strokeStyle='#c8d3d4'
  for(let j=0;j<50;j++)line([i*j%100,j*17%120],[i*j%100+12,j*17%120+1])
 }
 g.restore()
}
// Single-layer version of the material library's BC7 mode 6 encoder.
function encode(src,n){
 const out=Buffer.alloc(Math.ceil(n/4)**2*16),p=new Uint32Array(16),indices=new Uint8Array(16)
 let o=0
 for(let l=0;l<1;l++)for(let y=0;y<n;y+=4)for(let x=0;x<n;x+=4){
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
for(const [i,name] of ['base','normal','orm'].entries()){
 const header=Buffer.alloc(368)
 header.set([171,75,84,88,32,50,48,187,13,10,26,10])
 ;[i?145:146,1,512,512,0,0,1,10,0,320,44].forEach((v,k)=>header.writeUInt32LE(v,12+k*4))
 header.writeUInt32LE(44,320);header.set([2,0,40,0,134,1,i?1:2,0,3,3,0,0,16],328)
 header[350]=127;header.writeUInt32LE(0xffffffff,360)
 const levels=[]
 let offset=368
 for(let j=9;j>=0;j--){
  const n=512>>j,c=createCanvas(n,n),ctx=c.getContext('2d')
  ctx.drawImage(canvas,0,0,n,n)
  const pixels=ctx.getImageData(0,0,n,n).data
  for(let k=0;k<pixels.length;k+=4){
   const tone=pixels[k]
   if(i)pixels.set(i===1?[128,124+tone%8,255,255]:[255,98+tone%43,35,255],k)
   else pixels[k+3]=pixels[k+1]>190&&tone<160?255:0
  }
  const data=encode(pixels,n)
  levels.push(data)
  ;[offset,data.length,data.length].forEach((v,k)=>header.writeBigUInt64LE(BigInt(v),80+j*24+k*8))
  offset+=data.length
 }
 writeFileSync('public/assets/things/teaching-lab-kit/'+name+'.ktx2.bin',Buffer.concat([header,...levels]))
}
