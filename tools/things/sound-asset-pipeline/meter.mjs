// ITU-R BS.1770-5 (Nov 2023), Annex 1 tables 1 and 2 and Annex 2
// four-phase FIR. Planar float PCM, 48 kHz. No dual-mono compensation.
export const targets=Object.freeze({speech:-20,effects:-24,ambience:-21,music:-23,radio:-22,interface:-28,vehicles:-23})
export function passes(bus,{lufs,dbtp},limit=1){
  return Object.hasOwn(targets,bus)&&Number.isFinite(lufs)&&Number.isFinite(dbtp)&&
    Math.abs(lufs-targets[bus])<=limit&&dbtp<=-2
}

const a=[.001708984375,.010986328125,-.0196533203125,.033203125,-.0594482421875,.1373291015625,
  .97216796875,-.102294921875,.047607421875,-.026611328125,.014892578125,-.00830078125]
const b=[-.0291748046875,.029296875,-.0517578125,.089111328125,-.16650390625,.465087890625,
  .77978515625,-.2003173828125,.1015625,-.0582275390625,.0330810546875,-.0189208984375]
const phases=[a,b,b.toReversed(),a.toReversed()]
function peak(samples){
  let maximum=0
  const padded=new Float32Array(samples.length+22)
  padded.set(samples,11)
  for(const taps of phases)for(let i=0;i<samples.length+11;i++){
    let v=0
    for(let j=0;j<12;j++)v+=taps[j]*padded[i+j]
    maximum=Math.max(maximum,Math.abs(v))
  }
  return maximum
}
const mean=values=>values.reduce((s,v)=>s+v,0)/values.length
const loudness=power=>-.691+10*Math.log10(power)
export function measure(pcm){
  const n=pcm[0]?.length
  if(!n||pcm.length>2||pcm.some(c=>c.length!==n))throw Error('Expected mono or stereo PCM')
  const copies=Math.ceil(19200/n),frames=n*copies
  const hops=new Float64Array(Math.floor(frames/4800))
  let maximum=0
  for(const channel of pcm){
    const samples=copies===1?channel:new Float32Array(frames)
    if(copies>1)for(let i=0;i<frames;i+=n)samples.set(channel,i)
    let x1=0,x2=0,z1=0,z2=0,y1=0,y2=0
    for(let i=0;i<frames;i++){
      const x=samples[i]
      if(!Number.isFinite(x))throw Error('Nonfinite sample')
      const z=1.53512485958697*x-2.69169618940638*x1+1.19839281085285*x2+1.69065929318241*z1-.73248077421585*z2
      const y=z-2*z1+z2+1.99004745483398*y1-.99007225036621*y2
      x2=x1;x1=x;z2=z1;z1=z;y2=y1;y1=y
      if(i<hops.length*4800)hops[Math.floor(i/4800)]+=y*y
    }
    maximum=Math.max(maximum,peak(samples))
  }
  const absolute=[]
  for(let i=3;i<hops.length;i++){
    const power=(hops[i]+hops[i-1]+hops[i-2]+hops[i-3])/19200
    if(loudness(power)>-70)absolute.push(power)
  }
  if(!absolute.length||!Number.isFinite(maximum))throw Error('Silence or empty loudness gate')
  const threshold=mean(absolute)/10
  const lufs=loudness(mean(absolute.filter(value=>value>threshold)))
  return {lufs,dbtp:20*Math.log10(maximum),frames,copies}
}

export function concat(events){
  const length=events.reduce((n,pcm)=>n+pcm[0].length,0)
  if(!length||events.some(p=>p.length!==events[0].length||p.some(c=>c.length!==p[0].length)))throw Error('Incompatible event lengths')
  return events[0].map((_,c)=>{
    const joined=new Float32Array(length)
    let at=0
    for(const event of events){joined.set(event[c],at);at+=event[c].length}
    return joined
  })
}
export function levels(bus,events){
  const ordered=events.toSorted((a,b)=>a.id<b.id?-1:a.id>b.id?1:0)
  const takes=ordered.map(({id,pcm})=>({id,...measure(pcm)}))
  const set=measure(concat(ordered.map(e=>e.pcm)))
  return {set,takes,correction:targets[bus]-set.lufs,pass:passes(bus,set)&&takes.every(t=>passes(bus,t,3))}
}
