// Fixed Lake Erie tile only. Adapted from ring-station-curb-profiles.
import {createHash} from 'node:crypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const pts=[]
class Reader{
 constructor(b){this.b=b;this.val=b.readUInt32BE(0);this.pos=4;this.range=4294967295;this.models={}}
 pick(a,b){this.val-=a;this.range=b-a;assert(this.range>0)
 while(this.range<16777216){this.val=this.val*256+this.b[this.pos++];this.range*=256}}
 sym(id,n){
 const bit=n===0; if(bit)n=2
 let m=this.models[id]
 if(!m){const count=new Uint32Array(n).fill(1),cdf=new Uint32Array(n)
 m=this.models[id]={count,cdf,period:bit?4:(n+6)>>1,left:0,total:n}
 }
 const {count,cdf}=m,S=bit?8192:32768
 if(!m.left){
 if(m.total>S){
 if(bit){m.total=(m.total+1)>>1;count[0]=(count[0]+1)>>1;if(m.total===count[0])m.total++}
 else{m.total=0;for(let i=0;i<n;i++)m.total+=count[i]=(count[i]+1)>>1}
 }
 const scale=Math.floor(2147483648/m.total)
 for(let i=0,sum=0;i<n;i++){cdf[i]=Math.floor(scale*sum/(2147483648/S));sum+=count[i]}
 m.left=m.period;m.period=Math.min(m.period*5>>2,(n+6)*8)
 }
 let l=0,h=n,unit=Math.floor(this.range/S)
 while(l+1<h){const mid=(l+h)>>1;if(cdf[mid]*unit<=this.val)l=mid;else h=mid}
 this.pick(cdf[l]*unit,h===n?this.range:cdf[h]*unit)
 count[l]++;m.total++;m.left--;return l
 }
 raw(n){if(n>19){let a=this.raw(16);return a+65536*this.raw(n-16)}
 const u=Math.floor(this.range/2**n),v=Math.floor(this.val/u);this.pick(v*u,(v+1)*u);return v}
 delta(axis,context){
 const k=this.k=this.sym(axis+context,axis==="i"||axis==="p"?17:33)
 if(!k)return this.sym(axis+'b',0)
 if(k===32)return -2147483648
 let v=this.sym(axis+'c'+k,2**Math.min(k,8))
 if(k>8)v=v*2**(k-8)+this.raw(k-8)
 return v+1-(v<2**(k-1)?2**k:0)
 }
}
function median(){return Array.from({length:12},()=>Object.assign([0,0,0,0,0],{hi:true}))}
function step(m,d){
 d+=m[2]
 if(m.hi){m[4]=d;if(d>=m[2])m.hi=false}
 else{m[0]=d;if(d<=m[2])m.hi=true}
 m.sort((a,b)=>a-b);return d
}
function chunk(b,num,box){
 assert.equal(b.readUInt32LE(30),num)
 let x=b.readInt32LE(0),y=b.readInt32LE(4),z=b.readInt32LE(8),cl=b[16],r=b[14]&15,n=b[14]>>4,g=0
 const zs=Array(8).fill(z),mx=median(),my=median()
 let o=70,p=b.readUInt16LE(20),I=b.readUInt16LE(12),ii=Array(8).fill(I)
 const [A,B,C,D,E,F,G,H]=[34,38,42,46,50,54,58,62].map(i=>{const size=b.readUInt32LE(i),s=b.subarray(o,o+size);o+=size;return size?new Reader(s):null})
 for(let i=0;i<num;i++){
 if(i){
 const f=A.sym((r===1)|((r>=n)<<1)|(g<<2),128)
 assert(!(f&64),'channel')
 g=(f>>4)&1
 if(f&4)n=A.sym('n'+n,16)
 if((f&3)===3)r=g?A.sym('r'+r,16):(r+2+A.sym('s',13))%16
 else r=(16+r+[0,1,-1][f&3])%16
 assert(n>=r&&r>0,'return '+[i,r,n,x,y,z])
 const ctx=2*(n===1?0:n===2?r:r===1?3:r===n?5:4)+g
 x+=step(mx[ctx],A.delta('x',+(n===1)))
 const k=A.k
 y+=step(my[ctx],A.delta('y',(Math.min(k,20)&~1)|(n===1)))
 const j=Math.min(7,n-r)
 if(B)z=zs[j]+=B.delta('z',(Math.min(18,(k+A.k)>>1)&~1)|(n===1))
 if(f&32)p=(p+H.delta('p',0))&65535
 const ci=g|((r>=n)<<1)|((r===1)<<2)
 if(E)I=ii[ci]=(ii[ci]+E.delta('i',ci>>1))&65535
 if(C)cl=C.sym(((cl&31)<<1)|(n===1),256)
 }
 if(!(x/100>=box[0]-.02&&x/100<=box[1]+.02&&y/100>=box[2]-.02&&y/100<=box[3]+.02))throw Error([i,x,y,z,box])
 if(x>=53800000&&x<=53812000&&y>=481240000&&y<=481252000)pts.push([x/100,y/100,z/100,cl,r,n,p,I])
 }
 for(let u of [A,B,C,E,H])if(u)assert(Math.abs(u.pos-u.b.length)<=4,[u.pos,u.b.length].join())
}
const file=process.argv[2]
const d=fs.readFileSync(file),f=i=>d.readDoubleLE(i),big=i=>Number(d.readBigUInt64LE(i)),int=i=>d.readInt32LE(i)
assert.equal(createHash('sha256').update(d).digest('hex'),'22155cea94b6c4ce702d268cf22b349c431926253cd3badea2e35a3bcaf2903e')
function page(start,size){
 for(let i=start;i<start+size;i+=32){
 const depth=int(i),span=2*f(453)/2**depth,west=f(429)-f(453)+int(i+4)*span,south=f(437)-f(453)+int(i+8)*span
 if(west>538120||west+span<538000||south>4812520||south+span<4812400)continue
 const p=big(i+16),s=int(i+24),num=int(i+28)
 if(num===-1)page(p,s)
 else if(num>0)chunk(d.subarray(p,p+s),num,[west,west+span,south,south+span])
 }}
page(big(469),big(477))
assert.equal(pts.length,279638)
process.stdout.write(JSON.stringify(pts))
