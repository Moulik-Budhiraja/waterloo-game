// Run from the game root with the original shopBusUW/images directory and an output path.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {align,intersect} from '../../../survey/bundle.mjs'
import {project,ray} from '../../../survey/pose.mjs'
import {busTerminal as rig} from '../../../survey/photos/bus-terminal.mjs'
import {plazaGrade} from '../../../../src/rail-line.ts'

const [dir,out]=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const model=JSON.parse(readFileSync(join(dir,'..','tracks-0.json')))
const {poses}=align(model,rig)
const times=Object.keys(poses).map(Number).filter(t=>t>=94794&&t<=104287)
assert.equal(times.length,20)
const round=n=>+n.toFixed(3),xy=p=>p.slice(0,2).map(round)
const avg=a=>a.reduce((n,x)=>n+x,0)/a.length
const rms=a=>Math.sqrt(avg(a.map(x=>x*x)))
const median=a=>[...a].sort((a,b)=>a-b)[Math.floor(a.length/2)]
const diff=(a,b)=>a.map((x,i)=>x-b[i])
const norm=a=>Math.hypot(...a)
const stats=a=>({mean:round(avg(a)),sd:round(rms(a.map(x=>x-avg(a)))),n:a.length})
const frame=new Map()
for(const t of [59292,59793,86786,91291,...times]){
  const img=await loadImage(join(dir,String(t).padStart(8,'0')+'.jpg'))
  assert.equal(img.width,1280);assert.equal(img.height,720)
  const g=createCanvas(1280,720).getContext('2d')
  g.drawImage(img,0,0)
  const d=g.getImageData(0,0,1280,720).data
  const L=(x,y)=>{
    const i=4*(Math.round(y)*1280+Math.round(x))
    return .299*d[i]+.587*d[i+1]+.114*d[i+2]
  }
  frame.set(t,{img,L})
}
function pix(t,u,v,h=plazaGrade(u,v)){return project(poses[t],[u,h,v]).slice(0,2)}
function uv(t,p){
  const {eye:[a,b,c]}=poses[t],r=ray(poses[t],p)
  const k=(6.551+.00205*a-.01217*c-b)/(r[1]-.00205*r[0]+.01217*r[2])
  return [a+r[0]*k,c+r[2]*k].map(round)
}
// Order follows increasing u and v. The controls share a nominal footprint.
const quads=[
  [59292,[[1086,555],[1052,569],[971,555],[1000,544]]],
  [59292,[[987,545],[952,557],[873,545],[909,535]]],
  [99799,[[917,565],[951,604],[811,597],[797,564]]]
]
const N=64
const samples=quads.map(([t,[a,b,c,d]])=>{
  const L=frame.get(t).L
  return Array.from({length:N*N},(_,i)=>{
    const u=(i%N+.5)/N,v=(Math.floor(i/N)+.5)/N
    const [x,y]=a.map((z,j)=>(z*(1-u)+b[j]*u)*(1-v)+(d[j]*(1-u)+c[j]*u)*v)
    return [u-.5,v-.5,L(x,y)]
  })
})
const raw=samples.map(q=>q.map(p=>p[2]))
const controls=quads.map(([t,q],i)=>({t,seconds:rig.offset+t/1000,q,uv:q.map(p=>uv(t,p)),...stats(raw[i])}))
// Negative control with the same outline and tone. Remove short-period detail
// by smoothing the rectified source, renormalizing the kernel at its boundary.
const smooth=raw[0].map((_,i)=>{
  const x=i%N,y=Math.floor(i/N)
  let s=0,w=0
  for(let j=Math.max(0,y-6);j<=Math.min(N-1,y+6);j++)for(let k=Math.max(0,x-6);k<=Math.min(N-1,x+6);k++){
    const a=Math.exp(-((x-k)**2+(y-j)**2)/8)
    s+=a*raw[0][j*N+k];w+=a
  }
  return s/w
})
raw.push(smooth)
controls.push({derived:'Inset smoothed at sigma 2 of 64 texels',...stats(smooth)})
const point=(t,u,v,obs)=>({t,obs,projected:xy(pix(t,u,v)),delta:xy(diff(obs,pix(t,u,v)))})
const piers=[[86786,983,382],[91291,1033,383],[94794,1110,386],[96296,1159,387],[98298,1255,390]]
const sign=[[86786,972,381],[91291,1019,382],[94794,1095,385],[96296,1139,386],[98298,1232,389]]
const black=[[86786,960,380],[91291,997,381],[94794,1061,384],[96296,1098,386],[98298,1174,389],[99799,1226,389]]
const tie=(p,u,v)=>({picks:p.map(([t,x,y])=>point(t,u,v,[x,y])),rays:intersect(poses,p)})
const checks={
  inset:uv(59292,[1020,555]),repeat:point(59793,61.81,19.249,[1026,568]),
  nearPole:point(59292,63.163,21.642,[715,533]),nearPier:point(59292,59.2132,21.8566,[923,504]),
  pier:tie(piers,-17.409,.841),signCandidate:tie(sign,-21.484,.618),blackPost:tie(black,-21.484,.618),
  nearWest:point(99799,3.658,21.8566,[443,563])
}
const held=t=>times.indexOf(t)%2===1
// Locate the dark curb mouth below the walking surface. Use alternate frames to fit its rays.
function aperture(t){
  const [x,y]=pix(t,-25,2.36).map(Math.round),{L}=frame.get(t)
  let best=Infinity,X,Y
  for(let i=x+6;i<Math.min(1278,x+75);i++)for(let j=y+3;j<=y+13;j++){
    const l=(L(i-2,j)+L(i,j)+L(i+2,j))/3
    if(l<best){best=l;X=i;Y=j}
  }
  if(best>25||X>1270)return null
  const line=Array.from({length:11},(_,i)=>L(X,Y-9+i))
  const hi=Math.max(...line.slice(0,8)),lo=Math.min(...line.slice(7))
  const cross=f=>{
    const edge=hi-f*(hi-lo)
    for(let j=8;j>=0;j--)if(line[j]>=edge&&line[j+1]<edge)
      return j+(line[j]-edge)/(line[j]-line[j+1])
  }
  return {t,X,Y,profile:line.map(round),step:round(hi-lo),sigma:round((cross(.9)-cross(.1))/2.563)}
}
const slots=times.map(aperture).filter(Boolean)
const train=slots.filter(s=>!held(s.t))
const fit=intersect(poses,train.map(({t,X,Y})=>[t,X,Y]))
checks.curb={xyz:fit.xyz,trainRms:fit.rms,slots:slots.map(s=>({...s,held:held(s.t),error:xy(diff([s.X,s.Y],project(poses[s.t],fit.xyz)))}))}
const sigma=median(train.map(s=>s.sigma))

// Calibrate transfer of contrast by the upper edge of each open curb mouth.
const reference=frame.get(59292).L
const srcStep=avg([1033,1036,1039,1042].map(x=>reference(x,574)-reference(x+27,574)))
const gain=median(train.map(s=>s.step))/srcStep
const size=.75
const vectors=(t,flat,angle=0)=>{
  const center=pix(t,-25,2.36)
  const f=(a,b)=>pix(t,-25+a*Math.cos(angle)-b*Math.sin(angle),2.36+a*Math.sin(angle)+b*Math.cos(angle),flat?plazaGrade(-25,2.36):undefined)
  const u=diff(f(size/2,0),f(-size/2,0)),v=diff(f(0,size/2),f(0,-size/2))
  const area=Math.abs(u[0]*v[1]-u[1]*v[0])
  return {center,u,v,area,normal:area/norm(v)}
}
// Integrate an affine ground patch into a Gaussian edge spread measured in output pixels.
// Subtract each control mean for the texture test. Retain it for the separate tone test.
function warp({center:[x,y],u,v,area},phase,blur=sigma,scale=gain){
  const width=65,height=13,n=width*height
  const planes=Array.from({length:5},()=>new Float64Array(n))
  const ox=32+x-Math.round(x),oy=6+y-Math.round(y)+phase
  const normalizer=area/(N*N*2*Math.PI*blur*blur),k=-.5/(blur*blur)
  for(let i=0;i<N*N;i++){
    const [a,b]=samples[0][i]
    const X=ox+a*u[0]+b*v[0],Y=oy+a*u[1]+b*v[1]
    for(let j=Math.max(0,Math.floor(Y)-3);j<=Math.min(height-1,Math.ceil(Y)+3);j++){
      for(let l=Math.max(0,Math.floor(X)-3);l<=Math.min(width-1,Math.ceil(X)+3);l++){
        const s=normalizer*Math.exp(k*((X-l)**2+(Y-j)**2)),id=j*width+l
        planes[4][id]+=s
        for(let z=0;z<4;z++)planes[z][id]+=s*scale*(raw[z][i]-controls[z].mean)
      }
    }
  }
  return planes
}

// Restrict to the narrow slab below the tower foot and above the dark curb face.
// Avoid road reflections, bright glints, the foreground bin and the aperture.
function mask(t){
  const [x,y]=pix(t,-25,2.36).map(Math.round),{L}=frame.get(t)
  const slot=slots.find(s=>s.t===t)
  const left=x-28,right=Math.min(x+28,1278,slot?slot.X-9:1278)
  const ok=(i,j)=>i>=left&&i<=right&&j>=y+(t>=101785?1:0)&&j<=y+3&&!(t>=103787&&j>=396)&&L(i,j)>=75&&L(i,j)<=125
  const real=[],noise=[]
  for(let i=left;i<=right;i++)for(let j=y;j<=y+3;j++)if(ok(i,j)){
    real.push(L(i,j))
    if(ok(i-1,j)&&ok(i+1,j))noise.push((2*L(i,j)-L(i-1,j)-L(i+1,j))/Math.sqrt(6))
  }
  return {x,y,ok,real:stats(real),floor:round(rms(noise)),left,right}
}
const extent=[-40,-28,-14,-6,0,6,14,28,40],heights=[-6,-3,0,1,2,3,6]
const phases=[-.5,-.25,0,.25]
const pairs=[[0,1],[0,2],[1,2],[0,3]]
const result=[]
const pattern=[]
for(let lag=2;lag<=14;lag++){
  const a=[],b=[]
  for(let j=550;j<=554;j++)for(let i=987;i<=1013-lag;i++){
    a.push(reference(i,j));b.push(reference(i+lag,j))
  }
  const ma=avg(a),mb=avg(b)
  pattern.push({lag,r:round(avg(a.map((v,i)=>(v-ma)*(b[i]-mb)))/rms(a.map(v=>v-ma))/rms(b.map(v=>v-mb))),
    ground:round(norm(diff(uv(59292,[1000+lag,552]),uv(59292,[1000,552]))))})
}
// Test pairwise recognition with the exact placement supplied to the decoder.
// Use horizontal second differences from each actual held frame as a noise sample.
// A score >0 classifies the first of two equal-prior templates.
function discriminate(planes,a,b,visible,dx,dy,t,masking){
  const {x,y,ok}=masking,{L}=frame.get(t)
  let power=0,background=0
  for(const id of visible){
    const i=x+id%65-32+dx,j=y+Math.floor(id/65)-6+dy
    if(!ok(i-1,j)||!ok(i+1,j))continue
    const delta=planes[a][id]-planes[b][id]
    power+=delta*delta
    background+=delta*(2*L(i,j)-L(i-1,j)-L(i+1,j))/Math.sqrt(6)
  }
  return power>1e-8&&Math.abs(background)<power/2
}
// Place the synthetic difference only on unmasked samples. Count distinct
// pixels with separation above three times local high-frequency variation.
function evaluate(t,flat,angle=0){
  const geom=vectors(t,flat,angle),masking=mask(t),{x,y,ok,floor}=masking
  const metrics=pairs.map(()=>({peak:0,tonePeak:0,passes:0,tonePasses:0,recognized:0,visible:0,attempts:0,central:[]}))
  for(const phase of phases){
    const planes=warp(geom,phase)
    const ids=[]
    planes[4].forEach((a,i)=>{if(a>.00001)ids.push(i)})
    for(const dx of extent)for(const dy of heights){
      const visible=ids.filter(i=>ok(x+i%65-32+dx,y+Math.floor(i/65)-6+dy))
      const coverage=visible.reduce((a,i)=>a+planes[4][i],0)/geom.area
      for(const [z,[a,b]] of pairs.entries()){
        const m=metrics[z]
        m.attempts++
        if(coverage<.5)continue
        m.visible++
        if(discriminate(planes,a,b,visible,dx,dy,t,masking))m.recognized++
        let peak=0,tone=0,n=0,nTone=0
        for(const i of visible){
          const delta=planes[a][i]-planes[b][i]
          const full=delta+gain*planes[4][i]*(controls[a].mean-controls[b].mean)
          peak=Math.max(peak,Math.abs(delta));tone=Math.max(tone,Math.abs(full))
          if(Math.abs(delta)>3*floor)n++
          if(Math.abs(full)>3*floor)nTone++
        }
        if(n>=2)m.passes++
        if(nTone>=2)m.tonePasses++
        m.peak=round(Math.max(m.peak,peak));m.tonePeak=round(Math.max(m.tonePeak,tone))
        if(!dx&&!phase&&dy===1)m.central=[round(peak),round(tone),round(coverage)]
      }
    }
  }
  return {u:xy(geom.u),v:xy(geom.v),normal:round(geom.normal),area:round(geom.area),metrics}
}
for(const t of times){
  const {x,y,real,floor,left,right}=mask(t)
  const target=pix(t,-25,2.36)
  result.push({t,seconds:rig.offset+t/1000,held:held(t),target:xy(target),stop:xy(pix(t,-21.484,.618)),
    pier:xy(pix(t,-17.409,.841)),curb:xy(project(poses[t],fit.xyz)),mask:[left,y+(t>=101785?1:0),right,t>=103787?395:y+3],
    real,floor,grade:evaluate(t,false),flat:evaluate(t,true),diagonal:evaluate(t,true,-Math.atan(.45))})
}
const heldRows=result.filter(r=>r.held)
const summarize=k=>pairs.map((p,i)=>{
  const rows=heldRows.map(r=>r[k].metrics[i])
  return {p,maxPeak:Math.max(...rows.map(m=>m.peak)),maxTone:Math.max(...rows.map(m=>m.tonePeak)),
    ...Object.fromEntries(['visible','recognized','attempts','passes','tonePasses'].map(name=>[name,rows.reduce((a,m)=>a+m[name],0)]))}
})
const summary={srcStep,gain,sigma,grade:summarize('grade'),flat:summarize("flat"),diagonal:summarize("diagonal")}
console.log(summary)
console.log(result.map(r=>[r.t,r.real.n,r.floor,r.grade.normal,r.flat.normal]))
writeFileSync(join(out,'measurements.json'),JSON.stringify({pattern,controls,checks,summary,result},null,2)+'\n')
const cyan='#50efff',yellow='#ffe560',pink='#ff91b3'
function sheet(name,w,h){
  const c=createCanvas(w,h),g=c.getContext('2d')
  g.imageSmoothingEnabled=false
  g.fillStyle='#111821';g.fillRect(0,0,w,h)
  const label=(x,y,text,col='white',font=17)=>{
    g.fillStyle=col;g.font=font+'px Arial';g.fillText(text,x,y)
  }
  function crop(t,x,y,width,height,k,X,Y){
    g.drawImage(frame.get(t).img,x,y,width,height,X,Y,width*k,height*k)
    const pos=([i,j])=>[X+(i-x+.5)*k,Y+(j-y+.5)*k]
    function poly(q,color,closed=true){
      g.beginPath();g.strokeStyle=color;g.lineWidth=1.5
      q.forEach((p,i)=>g[i?'lineTo':'moveTo'](...pos(p)))
      if(closed)g.closePath()
      g.stroke()
    }
    return {poly,pos,mark:(p,col)=>{
      const [a,b]=pos(p)
      g.beginPath();g.strokeStyle=col;g.lineWidth=2
      g.arc(a,b,7,0,2*Math.PI);g.stroke()
    }}
  }
  return {g,label,crop,save:()=>writeFileSync(join(out,name+'.png'),c.toBuffer('image/png'))}
}
{
  const {crop,label,save}=sheet('controls',1120,812)
  label(16,27,'Platform 4   /   2:03:20.292      Route 201 at the Phillip Street end',cyan)
  const a=crop(59292,666,213,550,390,1,16,40)
  a.mark([715,533],yellow);a.mark([923,504],yellow);a.mark([1020,555],cyan)
  label(588,27,'Platform 3   /   2:03:47.786      Across Transit Plaza Road',cyan)
  crop(86786,870,235,405,178,1.27,588,40)
  label(588,290,'2:03:20.793      Same inset half a second later',cyan)
  crop(59793,924,530,171,46,3,588,302)
  label(16,465,'Inset and adjacent joint   /   2:03:20.292',cyan)
  label(589,465,'Western grate on Platform 4   /   2:04:00.799',cyan)
  const b=crop(59292,856,497,270,132,2,16,480)
  b.poly(quads[0][1],cyan);b.poly(quads[1][1],yellow)
  const d=crop(99799,758,520,226,110,2.3,588,480)
  d.poly(quads[2][1],pink)
  label(16,777,'Yellow circles locate the stop and pier. The curb opening below the inset is visible in both early frames.')
  label(16,800,'Outlines show the source patches. The two patterned covers have central ovals. Their relief is unknown.')
  save()
}
{
  const {crop,label,save}=sheet('registration',1140,858)
  label(16,27,'Platform 3 west    /    Yellow marks the projected stop, cyan the bend and pink the observed features.')
  const a=crop(94794,968,254,204,154,3,16,44)
  a.mark(pix(94794,-25,2.36),cyan);a.mark(pix(94794,-21.484,.618),yellow)
  for(const p of [[1020,390],[1061,384],[1095,385],[1110,386]])a.mark(p,pink)
  label(646,82,'2:03:55.794',cyan,21)
  label(646,119,'From left to right the pink circles mark')
  label(646,145,'the curb opening, black post, pale signpost')
  label(646,171,'and first pier. I can’t read 1260 on either post.')
  label(646,221,'2:04:00.799',cyan,21)
  label(646,251,'The fitted target is at (1150, 389).')
  const b=crop(99799,1080,314,200,98,2.35,646,270)
  b.mark(pix(99799,-25,2.36),cyan);b.mark(pix(99799,-21.484,.618),yellow)
  b.mark([1189,399],pink);b.mark([1226,389],pink)
  label(16,537,'Nearest-neighbour crops   /   Cyan ticks bracket the predicted centre. Yellow pixels show retained pavement samples.')
  for(const [index,t] of [94794,98298,99799,101785,103286,104287].entries()){
    const {x,y,ok}=mask(t),X=16+560*(index%2),Y=570+101*Math.floor(index/2)
    const offset=Math.min(x-55,1172)
    label(X,Y-5,String(t).padStart(8,'0')+'.jpg    ('+x+', '+y+')',cyan,15)
    const r=crop(t,offset,y-7,108,16,5,X,Y)
    for(const d of [-1,1])r.poly([[x,y+3*d],[x,y+6*d]],cyan,false)
    for(let i=offset;i<offset+108;i++)for(let j=y;j<=y+3;j++)if(ok(i,j))
      r.poly([[i-.2,j],[i+.2,j]],yellow,false)
  }
  save()
}
{
  const {g,crop,label,save}=sheet('transfer',1110,616)
  label(16,28,'Measured frames above each simulation   /   Full tone retained   /   8× nearest neighbour')
  for(const [i,t] of [99799,104287].entries()){
    const X=16+i*550,{x,y,real}=mask(t)
    label(X,60,'Frame '+t+'    •    Original pixels',cyan)
    crop(t,Math.min(x-32,1215),y-6,65,13,8,X,72)
    const planes=warp(vectors(t,true),0)
    for(let z=0;z<3;z++){
      const Y=204+z*132
      label(X,Y,['Inset','Plain joint','Grate'][z]+' on a level surface',cyan)
      for(let id=0;id<65*13;id++){
        const b=Math.round(real.mean+planes[z][id]+gain*planes[4][id]*(controls[z].mean-real.mean))
        g.fillStyle='rgb('+[b,b,b].join(',')+')';g.fillRect(X+id%65*8,Y+6+Math.floor(id/65)*8,8,8)
      }
    }
  }
  label(16,605,'Simulations use uniform grey at the local mean. A dark line can survive after the repeating detail disappears.',yellow,16)
  save()
}
assert.ok(Math.abs(result[10].target[0]-1150)<1)
assert.ok(checks.curb.slots.filter(s=>s.held).every(s=>norm(s.error)<3))
assert.ok(heldRows.every(r=>r.real.n>50&&r.floor>0))
assert.ok(summary.flat[0].tonePasses>0)
assert.ok(summary.grade[3].passes===0&&summary.flat[3].passes===0)
assert.equal(pattern.find(p=>p.lag===5).ground,.044)
assert.ok(pattern.find(p=>p.lag===5).r>.5)
assert.ok(summary.diagonal[3].passes===0)
assert.ok(summary.diagonal[0].passes>0)
