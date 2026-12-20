const bound=x=>Math.max(0,Math.min(16,x))
export function expected(rgb,scale=1){
  let weight=0,sum=0
  for(let j=0,k=0;j<18;j++)for(let i=0;i<32;i++,k+=3){
    const [r,g,b]=rgb.slice(k,k+3).map(v=>v*scale)
    if(![r,g,b].every(Number.isFinite))continue
    const w=i>=8&&i<24&&j>=4&&j<14?2:1
    weight+=w
    const y=.2126*bound(r)+.7152*bound(g)+.0722*bound(b)
    sum+=w*Math.log2(Math.min(4,Math.max(1/16,y/.18)))
  }
  if(!weight)return null
  const L=sum/weight
  return [L,Math.min(1.5,Math.max(-1,-.5*L))]
}

export function adapt(old,T,d){
  if(old===undefined)return T
  return T+(old-T)*10**(-30*d/(T>old?14:7))
}

export function region(data,x,y,w,h){
  const values=[]
  let white=0
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const k=((539-j)*960+i)*4
    values.push(.2126*data[k]+.7152*data[k+1]+.0722*data[k+2])
    if(data[k]===255&&data[k+1]===255&&data[k+2]===255)white++
  }
  values.sort((a,b)=>a-b)
  const q=f=>values[Math.floor(f*(values.length-1))]
  return {x,y,w,h,median:q(.5),spread:q(.95)-q(.05),white}
}
