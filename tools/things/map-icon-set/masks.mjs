// Each mask is a 16 by 16 crop of a real drawing on black. Count the symmetric
// difference via intersection, retaining pixels translated outside the crop.
export function mask(pixels){
  const on=[]
  let block=false
  for(let i=0;i<256;i++)if(pixels[i]>=128){
    on.push(i)
    if(i%16&&i>=16&&[1,16,17].every(d=>pixels[i-d]>=128))block=true
  }
  return {on,block}
}
export function compare(masks){
  let closest={score:Infinity},comparisons=0
  for(let i=0;i<masks.length;i++)for(let j=i+1;j<masks.length;j++){
    const a=masks[i].on,b=masks[j].on,points=new Set(b)
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
      let score=a.length+b.length
      for(const p of a){
        const x=p%16+dx,y=(p>>4)+dy
        if(x>=0&&x<16&&y>=0&&y<16&&points.has(16*y+x))score-=2
      }
      if(score<closest.score)closest={i,j,dx,dy,score}
      comparisons++
    }
  }
  return {closest,comparisons}
}
