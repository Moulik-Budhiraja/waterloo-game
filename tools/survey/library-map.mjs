// University of Waterloo Libraries' interactive floor maps separate
// furnishings (ochre fill), cores (brown), and inaccessible areas (grey).
// Preserve individual storeys. The study booths, group desks and shelving
// are not interchangeable with the ones on an adjacent floor.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'

export const planKey=n=>'dp-'+(n===1?'lower':n===2?'main':n)
function groups(coords,min=1){
  let out=[],row=[]
  for(const i of coords){
    if(row.length&&i>row.at(-1)+1){
      if(row.length>=min)out.push(row)
      row=[]
    }
    row.push(i)
  }
  if(row.length>=min)out.push(row)
  return out
}
export async function colourPlan(path){
  const img=await loadImage(path)
  const {width:w,height:h}=img
  const c=createCanvas(w,h),g=c.getContext('2d')
  g.drawImage(img,0,0)
  const pixels=g.getImageData(0,0,w,h).data
  const gold=new Uint8Array(w*h),wall=new Uint8Array(w*h),area=new Uint8Array(w*h)
  const columns=new Int32Array(w),lines=new Int32Array(h)
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
    const r=pixels[i*4],v=pixels[i*4+1],b=pixels[i*4+2]
    if(r>210&&v>178&&v-b>72&&b>65)gold[i]=1
    if(r>67&&r<140&&v<97&&v-b>43){wall[i]=1;columns[x]++;lines[y]++}
    if(r>=219&&r<244&&Math.abs(v-r)<=2&&Math.abs(b-r)<=2)area[i]=1
  }
  const dense=arr=>groups(Array.from(arr,(_,i)=>i).filter(i=>arr[i]>w*.321),2).map(a=>Math.round((a[0]+a.at(-1))/2))
  const boxes=[],visited=new Uint8Array(w*h),queue=new Int32Array(w*h)
  for(let i=0;i<gold.length;i++){
    if(visited[i]||!gold[i])continue
    queue[0]=i;visited[i]=1
    let a=w,b=h,d=0,e=0,t=1
    for(let j=0;j<t;j++){
      const k=queue[j],x=k%w,y=(k/w)|0
      if(x<a)a=x;if(x>d)d=x;if(y<b)b=y;if(y>e)e=y
      for(const m of [k-w,k+w,k+1,k-1])if(gold[m]&&!visited[m]){visited[m]=1;queue[t++]=m}
    }
    if(t>=25)boxes.push([a,b,d+1,e+1,t])
  }
  return {gold,wall,area,w,h,boxes,rows:dense(lines),cols:dense(columns)}
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
  for(const key of process.argv.slice(3)){
    const p=await colourPlan(join(process.argv[2],key+'.png'))
    const counts=new Map()
    for(const [a,b,d,e,c] of p.boxes){
      const tag=[d-a,e-b].join('x')
      counts.set(tag,(counts.get(tag)||0)+1)
    }
    console.log(key,p.boxes.length,p.cols.join('/'),p.rows.join('/'),[...counts].sort((a,b)=>b[1]-a[1]).slice(0,9).map(([k,n])=>k+':'+n).join(' '))
    writeFileSync(join(process.argv[2],key+'.boxes'),JSON.stringify(p.boxes))
  }
}
