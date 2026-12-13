// Infer occupiable regions from registered linework and independently
// detected labels. A corridor joins many doors, so a single connected
// component at one scale often combines several rooms. Test a succession
// of clearances and prefer a room that is stable at more than one scale.
import {createCanvas} from '@napi-rs/canvas'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {draft} from './draft.mjs'
import {structure} from './structure.mjs'
import {inRing,bounds,clamp} from '../../src/geo.ts'

const round=v=>Math.round(v*100)/100
export function field(box,marks,px=12,outline){
  const [x0,z0,x1,z1]=box,pad=1.5
  const w=Math.ceil((x1-x0+pad*2)*px),h=Math.ceil((z1-z0+pad*2)*px),count=w*h
  const x=i=>(i%w+.5)/px+x0-pad,z=i=>(Math.floor(i/w)+.5)/px+z0-pad
  const at=(u,v)=>clamp(Math.floor((v-z0+pad)*px),0,h-1)*w+clamp(Math.floor((u-x0+pad)*px),0,w-1)
  const c=createCanvas(w,h),g=c.getContext('2d')
  g.scale(px,px);g.translate(pad-x0,pad-z0)
  const path=(p,d,close=false)=>{
    g.beginPath();for(const v of p)g.lineTo(...v)
    if(close)g.closePath()
    g.lineWidth=d;g.stroke()
  }
  if(outline)path(outline,.173,true)
  for(const [a,b,u,v] of marks.rect)g.fillRect(a,b,u-a,v-b)
  g.lineCap='round'
  for(const [a,b,u,v,d] of marks.slants)path([[a,b],[u,v]],Math.max(.043,d))
  const pixels=g.getImageData(0,0,w,h).data,dist=new Uint16Array(count)
  for(let i=0;i<count;i++){
    if(i<w||i>=count-w||i%w===0||i%w===w-1||pixels[i*4+3]>48)continue
    dist[i]=65534
  }
  function propagate(d){
    // A separable chamfer transform in units of 1/(5*px) metres.
    for(let i=w+1;i<count-w-1;i++)if(d[i])d[i]=Math.min(d[i],Math.min(d[i-1],d[i-w])+5,Math.min(d[i-w-1],d[i-w+1])+7)
    for(let i=count-w-2;i>w;i--)if(d[i])d[i]=Math.min(d[i],Math.min(d[i+1],d[i+w])+5,Math.min(d[i+w+1],d[i+w-1])+7)
  }
  propagate(dist)
  const sealed=dist.slice()
  for(const [x,z,k,width] of marks.doors){
    // Close each doorway for segmentation only. Snapping both jambs
    // closes a retreat even if the drawing shows just one leaf open.
    const j=at(x,z),step=k?w:1
    if(!dist[j])continue
    for(const dir of [-1,1])for(let i=0;i<px*(width*.5+.265);i++){
      const v=j+step*i*dir
      if(!dist[v])break
      sealed[v]=0
    }
  }
  propagate(sealed)
  return {x,z,w,h,at,px,dist,sealed,count,c,g}
}
export function components(f,threshold){
  const {w,h,px,sealed:d,count}=f,min=threshold*px*5,mask=new Int32Array(count)
  const queue=new Int32Array(count),boxes=[undefined],steps=[-1,1,-w,w]
  for(let seed=w+1;seed<count-w;seed++){
    if(d[seed]<=min||mask[seed])continue
    let left=w,top=h,right=0,bottom=0,max=0,center=0
    const id=boxes.length
    mask[seed]=id
    let end=1
    queue[0]=seed
    for(let j=0;j<end;j++){
      const i=queue[j],x=i%w,z=Math.floor(i/w)
      if(x<left)left=x;if(x>right)right=x
      if(z<top)top=z;if(z>bottom)bottom=z
      if(d[i]>max){max=d[i];center=i}
      for(let k=0;k<4;k++){
        const p=i+steps[k]
        if(!mask[p]&&d[p]>min){mask[p]=id;queue[end++]=p}
      }
    }
    boxes.push({id,left,top,right,bottom,center,area:end,max,labels:[]})
  }
  return {mask,boxes}
}

// Maximum inscribed rectangle. The OCR anchor need not be in the exact
// centre and can even be overprinted on a column or a symbol.
export function rectangle(f,mask,r,anchor){
  const {w}=f,{left,top,right,bottom,id}=r,x=anchor%w,z=Math.floor(anchor/w)
  const high=new Int32Array(right-left+2),stack=new Int32Array(high.length)
  let max=0,best
  for(let row=top;row<=bottom;row++){
    let n=0
    for(let j=0;j<high.length;j++){
      const i=left+j
      high[j]=(mask[i+row*w]===id&&i<=right)?high[j]+1:0
      while(n&&high[stack[n-1]]>high[j]){
        const t=stack[--n],l=n?stack[n-1]+1:0
        const dx=Math.max(0,x-i+1,left+l-x),dz=Math.max(0,z-row,row-high[t]+1-z)
        const score=(j-l)*high[t]/(1+(dx*dx+dz*dz)/(f.px*f.px))
        if(score<=max)continue
        max=score;best=[left+l,row-high[t]+1,i-1,row]
      }
      stack[n++]=j
    }
  }
  return best
}
export function spaces(f,marks,labels=marks.text){
  const {px,w,at,x,z}=f
  const words=labels.filter(q=>/^\d{2,5}[A-Z]?$|^ELV$/.test(q.word))
    .map(t=>({...t,seed:at(t.x,t.z),choices:[]}))
  const grades=[.021,.16,.342,.563,.76,1.03,1.36,1.82]
  const nearest=(i,n,mask)=>{
    if(mask[i])return i
    let best,d=Infinity
    for(let j=-n;j<=n;j++)for(let k=-n;k<=n;k++){
      if(j*j+k*k>=d)continue
      const p=i+j*w+k
      if(mask[p]){d=j*j+k*k;best=p}
    }
    return best
  }
  // Keep the first sealed map for resolving doors on recessed jambs.
  // A room's largest rectangle can fall short of the actual entrance,
  // and a close line on the other side of a wall may be a different room.
  let entries
  for(const m of grades){
    const {mask,boxes}=components(f,m)
    if(!entries)entries=mask
    const reach=Math.ceil((m+.32)*px)
    for(const word of words){
      const i=nearest(word.seed,reach,mask)
      if(i===undefined)continue
      boxes[mask[i]].labels.push({i,word})
    }
    for(const r of boxes.slice(1)){
      if(!r.labels.length||r.area<.091*px*px||r.labels.length>9||!r.left||r.left===1||r.top===1)continue
      for(const {i,word} of r.labels){
        const bx=rectangle(f,mask,r,i)
        if(!bx)continue
        const [a,b,u,v]=bx
        const side=m+.5/px
        const box=[x(a)-side,z(b*w)-side,x(u)+side,z(v*w)+side].map(round)
        const wide=box[2]-box[0],deep=box[3]-box[1],area=wide*deep
        const fill=(u-a+1)*(v-b+1)/r.area
        const other=r.labels.filter(t=>t.word!==word&&t.word.word!==word.word&&t.word.word!=='ELV')
        const config=area<1||wide<.62||deep<.62
        const purity=1/(1+other.length)
        const score=purity*4+Math.min(.95,fill)*1.72+Math.min(1.43,Math.log(area+1)*.314)-m*.91-(config?2:0)
        word.choices.push({box,score,fill,area,other:other.map(t=>t.word.word),m})
      }
    }
  }
  const nearby=(a,b)=>Math.max(...a.box.map((x,i)=>Math.abs(x-b.box[i])))<.28
  return words.map(({word,x,z,k,choices})=>{
    for(const c of choices)c.score+=.258*choices.filter(a=>nearby(a,c)).length
    choices.sort((p,q)=>q.score-p.score)
    const best=choices[0]
    if(!best)return {id:word,x,z,k,issue:'unplaced'}
    const {box,score,fill,area,other,m}=best
    const [l,t,r,d]=box
    const doors=[],key=entries[at((l+r)/2,(t+d)/2)]
    for(const [i,[u,v,axis,width]] of marks.doors.entries()){
      if(u<l-1.28||u>r+1.28||v<t-1.28||v>d+1.28)continue
      const left=axis?u-l:v-t,right=axis?r-u:d-v
      const depth=Math.min(Math.abs(left),Math.abs(right)),side=Math.abs(left)<Math.abs(right)?-1:1
      if(depth>1.28)continue
      const yaw=axis?side:side<0?2:0
      const visit=(step,shift)=>axis?at(u-side*step,v+shift):at(u+shift,v-side*step)
      const same=key&&[0,-.18,.18].some(dx=>entries[visit(.296,dx)]===key&&f.dist[visit(0,dx)]>.105*px*5)
      if(!same&&(depth>.38||u<l-.24||u>r+.24||v<t-.24||v>d+.24||!f.dist[at(u,v)]))continue
      doors.push([i,yaw])
    }
    const issue=other.length?'shared':area<1?'small':m>=1.36?'uncertain':undefined
    return {id:word,x:round(x),z:round(z),k,box,doors,area:round(area),fill:round(fill),score:round(score),other,separation:m,issue}
  })
}

export function diagnose(f,areas,dest){
  const {c,g,px}=f
  g.globalCompositeOperation='destination-over'
  g.fillStyle='#faf9f5';g.fillRect(f.x(0)-1,f.z(0)-1,f.w/px+2,f.h/px+2)
  g.globalCompositeOperation='source-over'
  g.font='bold .78px Arial';g.textAlign='center';g.textBaseline='middle'
  for(const {id,x,z,box,issue} of areas){
    if(box){
      const [l,t,r,b]=box
      g.fillStyle=issue?'#de533f42':'#27a37433'
      g.fillRect(l,t,r-l,b-t)
      g.lineWidth=.064;g.strokeStyle=issue?'#bd342a':'#177158'
      g.strokeRect(l,t,r-l,b-t)
    }
    g.fillStyle=issue?'#8c1c0e':'#05102f'
    g.fillText(id,x,z)
  }
  writeFileSync(dest,c.toBuffer('image/png'))
}
export function discover(source,stacks,fits,output,keys){
  mkdirSync(output,{recursive:true})
  for(const ref of keys){
    const code=ref.split('-')[0]
    const read=(folder,key)=>JSON.parse(readFileSync(join(folder,key+'.json')))
    const placements=read(stacks,code),flags=read(stacks,code+'-stats')
    for(const [key,b] of Object.entries(placements)){
      if(ref.includes('-')&&ref!==key)continue
      const {outline}=read(fits,code)
      const [x,z,u,v]=bounds(outline),pad=3.2,box=[x-pad,z-pad,u+pad,v+pad]
      const clip=(a,c)=>a>=box[0]&&a<=box[2]&&c>=box[1]&&c<=box[3]
      const page=draft(join(source,key+'.pdf'))
      const marks=structure(page,b,{gaps:true,clip,weights:flags[key]?.cover<=1.65?[.72]:[]})
      const f=field(box,marks,12),areas=spaces(f,marks)
      const ls=areas.filter(a=>a.box&&!a.issue)
      writeFileSync(join(output,key+'.json'),JSON.stringify({areas,treads:marks.treads,doors:marks.doors,measured:marks.observed}))
      diagnose(f,areas,join(output,key+'.png'))
      console.log(key,ls.length+'/'+areas.length,ls.filter(a=>a.doors.length).length+' with opening',marks.observed+' swings',marks.treads.length+' stair runs')
    }
  }
}
if(process.argv[1]===fileURLToPath(import.meta.url))discover(...process.argv.slice(2,6),process.argv.slice(6))
