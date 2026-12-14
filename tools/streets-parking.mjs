// Trace parking banks from the public municipal orthophotography. Keep the
// derived metres and counts in the build inputs so the map can also be built
// offline. The summer and following spring flights are reserved for testing.
// node tools/streets-parking.mjs <cache> <campus.json> <out.json> [proof-dir]
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {insideWorld,local,bounds,midpoint,Grid,segments,inRing,distSq,winding,boxRing} from '../src/geo.ts'
import {Atlas} from './streets-source.mjs'
import {traces,rotated} from './streets-lots.mjs'
import {PHILLIP_SHELL,PETRO_TIMS} from '../src/city-retail-plan.ts'

const precision=(v,n=2)=>+v.toFixed(n)
const pi=Math.PI

// A thin bright stripe has darker material on both sides. Average the
// lateral response along the depth of a space using a vertical prefix sum.
// Cars and shadows may hide several of the expected dividers.
function lines(image,vert=false){
 const {data,width,height}=image,w=vert?height:width,h=vert?width:height
 const raw=new Float32Array(w*h),grey=new Float32Array(w*h),score=new Float32Array(w*h),total=new Float32Array(w*h)
 for(let i=0;i<h;i++)for(let j=0;j<w;j++){
   const k=(vert?(j*width+i):(i*width+j))*4
   grey[i*w+j]=data[k]*.55+data[k+1]*.4+data[k+2]*.05
 }
 for(let k=5;k<grey.length-5;k++){
   const c=grey[k],left=(grey[k-2]+grey[k-3]*2+grey[k-4])*.25,right=(grey[k+2]+grey[k+3]*2+grey[k+4])*.25
   const a=c-.75*Math.max(left,right)-.25*Math.min(left,right)
   raw[k]=Math.min(1,Math.max(0,(a-4)/21))*Math.min(1,Math.max(0,(c-76)/54))
 }
 for(let k=2;k<grey.length-2;k++)score[k]=Math.max(raw[k],raw[k-1]*.92,raw[k+1]*.92)
 for(let k=0;k<grey.length;k++)total[k]=score[k]+(total[k-w]||0)
 return {w,h,raw,score,total,grey}
}
function scan({w,h,total},v){
 const row=new Float32Array(w),y0=Math.max(0,v-23)*w,y1=Math.min(h-1,v+23)*w
 for(let j=6;j<w-6;j++){
  const k=y1+j,i=y0+j
  row[j]=(total[k]-total[i]+.34*(total[k-1]+total[k+1]-total[i-1]-total[i+1]))/77.28
 }
 const peaks=[]
 for(let j=6;j<w-6;j++){
  if(row[j]<.145||row[j-1]>row[j]||row[j+1]>=row[j])continue
  const t=peaks.at(-1)
  if(t&&j-t.x<6){if(row[j]<t.s)continue;peaks.pop()}
  peaks.push({x:j,s:row[j]})
 }
 return {peaks,row}
}
function seedRows({peaks},v){
 const arr=[]
 const visited=new Set()
 for(let i=0;i<peaks.length;i++){
  let {s,x}=peaks[i]
  if(s<.204||visited.has(i))continue
  let best=null
  for(let j=i+1;j<peaks.length;j++){
   let w=(peaks[j].x-x)
   if(w<47)continue
   if(w>64)break
   w/=2
   let u=x,P=[]
   const fit=()=>{
    let sx=0,sy=0,sxx=0,sxy=0,n=0
    for(let p of P){let l=p.s**.7;sx+=p.k*l;sy+=p.x*l;sxx+=p.k*p.k*l;sxy+=p.k*p.x*l;n+=l}
    w=(sxy-sx*sy/n)/(sxx-sx*sx/n);u=(sy-w*sx)/n
   }
   for(let side of [1,-1]){
    let miss=0,r=side===1?i:i-1
    for(let k=side===1?0:-1;k*side<180;k+=side){
     const target=u+k*w
     let p
     while(r>=0&&r<peaks.length&&(peaks[r].x-target)*side<3.5){
      const a=peaks[r],d=Math.abs(a.x-target)
      if(d<3.5&&(!p||a.s-.062*d>p.s-.062*Math.abs(p.x-target)))p={...a,k,r}
      r+=side
     }
     if(p){P.push(p);miss=0;if(P.length>=3){fit();if(w<23.5||w>31.7)break}}
     else if(++miss>1)break
    }
   }
   if(P.length<4)continue
   P.sort((a,b)=>a.k-b.k)
   fit()
   if(w<23.5||w>31.7)continue
   let n=P.at(-1).k-P[0].k,L=P.reduce((s,p)=>s+p.s-.072*Math.abs(u+p.k*w-p.x),0)
   if(L/(n+1)<.195)continue
   let R={v,u:u+w*P[0].k,n,w,L,P}
   if(!best||R.L>best.L)best=R
  }
  if(best){arr.push(best);for(let p of best.P)visited.add(p.r)}
 }
 return arr.sort((a,b)=>b.L-a.L)
}
function refine(row,img){
 let {v,u,n,w,L}=row,{h,w:W,score}=img
 const hist=new Float32Array(h)
 for(let k=0;k<=n;k++){
   const x=Math.round(u+k*w)
   for(let y=Math.max(0,v-110);y<Math.min(v+110,h);y++){
    let i=y*W+x
    hist[y]+=Math.max(score[i],score[i-1]*.85,score[i+1]*.85,score[i-2]*.65,score[i+2]*.65)/(n+1)
   }
 }
 const sum=(a,b)=>{let s=0;for(let i=Math.max(0,a);i<Math.min(h,b);i++)s+=hist[i];return s}
 let best=null
 for(let len of [54,109]){
  for(let a=v-len+19;a<=v-18;a++){
   const b=a+len
   if(a<11||b>=h-11)continue
   let q=(sum(a,b)-.83*(sum(a-11,a)+sum(b,b+11)))/(Math.sqrt(len)*6)
   if(!best||q>best.q)best={u,n,w,L,q,a,b}
  }
 }
 if(!best)return
 const {a,b}=best
 if(b-a>100&&Math.min(sum(a,a+54),sum(a+54,b))<.181*54)return
 return best
}
function detect(img){
 const list=[]
 for(let v=31;v<img.h-30;v+=6){
   const all=seedRows(scan(img,v),v)
   for(let row of all){
    const p=refine(row,img)
    if(p&&p.q>.143)list.push(p)
   }
 }
 const banks=[]
 for(let r of list.sort((a,b)=>b.q**.63*b.L-a.q**.63*a.L)){
  const {u,n,w,a,b}=r
  if(banks.some(t=>Math.min(b,t.b)-Math.max(a,t.a)>16&&Math.min(u+n*w,t.u+t.n*t.w)-Math.max(u,t.u)>24))continue
  banks.push(r)
 }
 return banks
}

function candidate(frame,id,r,vertical,manual=false){
  const {u,n,w,a,b}=r
  const paired=b-a>82
  const start=u/10,mid=(a+b)/20
  const p=vertical?frame.point(mid,start):frame.point(start,mid)
  const yaw=frame.yaw-(vertical?pi/2:0)
  return {
    bank:{p:p.map(v=>precision(v)),a:precision(yaw,6),n,w:precision(w/10,5),d:precision((b-a)/(paired?20:10)),lot:id,paired:paired||undefined},
    quality:manual?3:r.q,strength:manual?100:r.L,manual
  }
}
function manual(frame,id,trace){
  return [false,true].flatMap(vertical=>(trace[vertical?'vertical':'rows']||[]).map(([u,end,a,b,n,flags={},bearing=0])=>{
    const row=candidate(frame,id,{u:u*10,n,w:(end-u)*10/n,a:a*10,b:b*10},vertical,true)
    row.bank.a=precision(row.bank.a-bearing,6)
    Object.assign(row.bank,flags)
    return row
  }))
}

function inventory(data){
  const obstacles=new Grid(18)
  for(const b of data.blocks)if(!b.lifted)obstacles.addBox(b,bounds(b.p),.1)
  for(const l of data.streets)if(['road','service','aisle'].includes(l.type))for(const [a,b] of segments(l.p)){
    obstacles.addBox({a,b,line:l},bounds([a,b]),l.w*.5)
  }
  return obstacles
}
function clear(area,obstacles,p,a,quality){
  if(!inRing(...p,area.p)||area.holes?.some(h=>inRing(...p,h)))return false
  const corners=boxRing(...p,1.69,4.16,a)
  if(corners.filter(q=>!inRing(...q,area.p)||area.holes?.some(h=>inRing(...q,h))).length>1)return false
  for(const b of obstacles.at(...p)||[]){
    if(b.line){
      const width=b.line.type==='road'?b.line.w*.53:b.line.type==='service'?2.12:quality>.546?.575:1.712
      if(distSq(...p,b.a,b.b)<width*width)return false
    }else if(inRing(...p,b.p)||corners.some(q=>inRing(...q,b.p)))return false
  }
  return true
}

// Suppress competing rows after sorting both orientations together.
// Narrow banks on the perpendicular ends of a lot are retained where they
// do not intersect a longer, more certain bank.
function choose(rows,area,obstacles){
  const placed=new Grid(15),out=[]
  for(const row of rows.sort((a,b)=>b.quality**.61*b.strength-a.quality**.61*a.strength)){
    const {bank,quality,manual}=row,{p,a,n,w,d,paired}=bank
    if(manual){out.push(bank);continue}
    if(quality<(n>8?.284:n>4?.344:.486))continue
    const headings=paired?[-1,1]:[0]
    const valid=Array.from({length:n},(_,i)=>headings.map(side=>{
      const q=local(...p,a,(i+.5)*w,side*d/2)
      if(!clear(area,obstacles,q,a,quality))return
      if((placed.at(...q)||[]).some(([x,z,yaw])=>{
        const [du,dv]=local(0,0,-yaw,q[0]-x,q[1]-z)
        const c=Math.abs(Math.cos(yaw-a)),s=Math.abs(Math.sin(yaw-a))
        return Math.abs(du)<.98+.99*c+2.314*s&&Math.abs(dv)<2.196+2.211*c+1.014*s
      }))return
      return q
    }))
    for(let i=0;i<n;){
      const mask=valid[i].map(Boolean)
      let j=i+1
      while(j<n&&mask.every((ok,k)=>ok===!!valid[j][k]))j++
      const count=j-i
      if(mask.some(Boolean)&&(count>=3||count>=2&&quality>.62)){
        const single=paired&&mask[0]!==mask[1]
        const start=local(...p,a,i*w,single?(mask[1]?1:-1)*d/2:0).map(v=>precision(v))
        out.push({...bank,p:start,n:count,paired:single?undefined:bank.paired})
        for(let k=i;k<j;k++)for(const q of valid[k])if(q)placed.add([...q,a],...q,6)
      }
      i=j
    }
  }
  return out
}
function preview(crop,f,area,banks,dir){
  const {ctx:g,width,height,canvas}=crop
  g.save();g.translate(width/2,height/2);g.scale(10,10);g.rotate(f.yaw);g.translate(-f.x,-f.z)
  g.beginPath();for(const p of area.p)g.lineTo(...p);g.closePath();g.strokeStyle='#0bffb6';g.lineWidth=.114;g.stroke()
  for(const {p,a,w,d,n,paired} of banks){
    const half=paired?d:d/2
    const place=(u,v)=>local(...p,a,u,v)
    g.beginPath();for(const [u,v] of [[0,-half],[w*n,-half],[w*n,half],[0,half]])g.lineTo(...place(u,v))
    g.closePath();g.fillStyle='#13baff48';g.fill()
    for(let j=0;j<=n;j++){
      g.beginPath();g.moveTo(...place(w*j,-half));g.lineTo(...place(w*j,half));g.strokeStyle='#ff4475';g.stroke()
    }
  }
  g.restore()
  for(let i=0;i<f.w;i+=5){g.fillStyle='#0005';g.fillRect(i*10,0,1,height);g.fillStyle='black';g.fillRect(i*10-12,0,24,16);g.fillStyle='white';g.font='12px Arial';g.textAlign='center';g.fillText(i,i*10,12)}
  for(let i=0;i<f.h;i+=5){g.fillStyle='#0005';g.fillRect(0,i*10,width,1);g.fillStyle='black';g.fillRect(0,i*10-7,24,16);g.fillStyle='white';g.font='12px Arial';g.textAlign='center';g.fillText(i,12,i*10+5)}
  writeFileSync(join(dir,area.lot+'.jpg'),canvas.toBuffer('image/jpeg',93))
}

export async function survey(dir,data,proof){
  if(proof)mkdirSync(proof,{recursive:true})
  const atlas=new Atlas(dir,42,4),obstacles=inventory(data)
  const result=[],report=[]
  // Custom forecourts are drawn from separately measured shop plans,
  // including clearances at pumps and striped access aisles.
  const forecourts=new Set([194640137,PHILLIP_SHELL,PETRO_TIMS])
  const areas=data.areas.filter(a=>a.type==='parking'&&a.lot&&!forecourts.has(a.lot)&&(a.surface!=='gravel'||traces[a.lot])&&a.p.some(p=>insideWorld(...p,-60)))
  // Neighbouring lots share a few tiles. Traverse by block to avoid
  // repeatedly decoding the same image while keeping the cache bounded.
  areas.sort((a,b)=>Math.floor(midpoint(a.p)[0]/300)-Math.floor(midpoint(b.p)[0]/300)||midpoint(a.p)[1]-midpoint(b.p)[1])
  for(const area of areas){
    const id=area.lot,t=traces[id],square=Math.round(Math.abs(winding(area.p)))
    if(square<73&&!t)continue
    const f=rotated(area,t?.yaw)
    const crop=!t||proof?await atlas.crop(f.x,f.z,f.w,f.h,f.yaw,10):undefined
    const candidates=t?manual(f,id,t):[false,true].flatMap(vert=>detect(lines(crop,vert)).map(r=>candidate(f,id,r,vert)))
    const banks=choose(candidates,area,obstacles)
    const count=banks.reduce((s,o)=>s+o.n*(o.paired?2:1),0)
    result.push(...banks)
    report.push({id,square,count,rate:precision(count/square*27,3),name:area.name,frame:{x:f.x,z:f.z,yaw:f.yaw,w:f.w,h:f.h}})
    if(proof)preview(crop,f,area,banks,proof)
  }
  if(proof)writeFileSync(join(proof,'report.json'),JSON.stringify(report))
  console.log('Lots surveyed',areas.length,'with rows',report.filter(r=>r.count).length,'banks',result.length,'stalls',report.reduce((s,q)=>s+q.count,0))
  return result.sort((a,b)=>a.lot-b.lot)
}
if(import.meta.main){
  const [dir,path,file,proof]=process.argv.slice(2)
  const data=JSON.parse(readFileSync(path))
  const result=await survey(dir,data,proof)
  writeFileSync(file,JSON.stringify(result)+'\n')
}
