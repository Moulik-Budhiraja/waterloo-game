// Energy of a recording by frequency, and a WAV of it to listen to.
export function spectrum(x){
  let n=1
  while(n<x.length)n*=2
  const re=Float64Array.from({length:n},(_,i)=>x[i]??0),im=new Float64Array(n)
  for(let i=1,j=0;i<n;i++){
    let bit=n>>1
    for(;j&bit;bit>>=1)j^=bit
    j^=bit
    if(i<j)[re[i],re[j]]=[re[j],re[i]]
  }
  for(let size=2;size<=n;size*=2)for(let k=0;k<size/2;k++){
    const c=Math.cos(2*Math.PI*k/size),s=-Math.sin(2*Math.PI*k/size)
    for(let p=k;p<n;p+=size){
      const q=p+size/2,u=re[q]*c-im[q]*s,v=re[q]*s+im[q]*c
      re[q]=re[p]-u;im[q]=im[p]-v;re[p]+=u;im[p]+=v
    }
  }
  return {power:Array.from({length:n/2+1},(_,i)=>re[i]**2+im[i]**2),length:n}
}
export function share(x,rate,from,to){
  const {power,length}=spectrum(x)
  let all=0,part=0
  power.forEach((e,i)=>{const hz=i*rate/length;all+=e;if(hz>=from&&hz<=to)part+=e})
  return part/all
}
// Shares in the octaves that tell the grounds apart, and the whole level.
export function bands(x,rate){
  const edges=[0,200,400,800,1600,3200,6400,rate/2],{power,length}=spectrum(x)
  const sums=edges.slice(1).map((to,k)=>power.reduce((s,e,i)=>{const hz=i*rate/length;return hz>=edges[k]&&hz<to?s+e:s},0))
  const all=sums.reduce((a,b)=>a+b,0)
  return {shares:sums.map(s=>+(s/all).toFixed(3)),db:+(10*Math.log10(x.reduce((s,v)=>s+v*v,0)/x.length)).toFixed(1)}
}
export function wav(x,rate=48000){
  const b=Buffer.alloc(44+2*x.length)
  b.write('RIFF');b.writeUInt32LE(36+2*x.length,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
  b.writeUInt32LE(rate,24);b.writeUInt32LE(2*rate,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(2*x.length,40)
  x.forEach((v,i)=>b.writeInt16LE(Math.round(32767*Math.max(-1,Math.min(1,v))),44+2*i))
  return b
}
