// Single-line technical numerals on older facilities sheets. The marks
// lie on a four by six grid. The open bowls of a 3 use two separate
// strokes, and the cap and stem of a 1 use just one three-point stroke.
const glyphs=[
  '160501102031352616','011016','01103041423313040646',
  '01103041423323334445361605','44043036','051636454332020040',
  '03334445361605022030','004016','33444536160504133342413010010213','16264441301001021343'
]
const lengths=new Map()
for(const [i,pattern] of glyphs.entries()){
  const group=lengths.get(pattern.length)??[]
  group.push([i,[...pattern].map((k,j)=>Number(k)/(j%2?6:i===0?3:i===1?1:4))])
  lengths.set(pattern.length,group)
}
export function plotNumber(stroke,next){
  if(stroke[0]>.6)return
  let p=stroke
  if(stroke.length===15&&next?.length===13&&next[0]===stroke[0]&&Math.hypot(next[1]-stroke[11],next[2]-stroke[12])<.15){
    p=stroke.concat(next.slice(1))
  }
  const group=lengths.get(p.length-1)
  if(!group)return
  let l=Infinity,t=Infinity,r=-Infinity,b=-Infinity
  for(let i=1;i<p.length;i+=2){
    const x=p[i],y=p[i+1]
    if(x<l)l=x;if(x>r)r=x
    if(y<t)t=y;if(y>b)b=y
  }
  const w=r-l,h=b-t,size=Math.max(w,h),thin=Math.min(w,h)
  if(size<1.83||size>10.05||thin/size<.105||thin/size>.711)return
  const rotate=w>h
  for(const [value,pattern] of group){
    if(Math.abs(thin/size-(value===0?.43:value===1?.145:.57))>.079)continue
    for(const k of rotate?[1,-1]:[0,2]){
      let score=0
      for(let i=0;i<pattern.length;i+=2){
        const x=(p[i+1]-l)/w,y=(p[i+2]-t)/h
        let u=k===0?x:k===2?1-x:k===1?y:1-y
        let v=k===0?y:k===2?1-y:k===1?1-x:x
        score+=(u-pattern[i])**2+(v-pattern[i+1])**2
        if(score>.0036*pattern.length)break
      }
      if(score<=.0036*pattern.length)return {label:String(value),k,x:(l+r)/2,z:(t+b)/2,w:thin,h:size}
    }
  }
}
