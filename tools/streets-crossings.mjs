// Measure each crosswalk in its own road frame. Inputs are the cached
// flight from streets-source.mjs and a map with OSM crossings. Rebuilding
// the corridor guides first makes this independent of prior fitted paint.
// node tools/streets-crossings.mjs <cache> <campus.json> <output.json> [proof directory]
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {createCanvas} from '@napi-rs/canvas'
import {north} from './world/findings/lester-north-crossing/survey.mjs'
import {Atlas} from './streets-source.mjs'
import {reconstruct} from './streets.mjs'
import {midpoint,clamp} from '../src/geo.ts'

const scale=10
const cm=v=>Math.round(v*100)/100
const median=a=>a.length?a.slice().sort((a,b)=>a-b)[a.length>>1]:0
export function candidates(map){
  const survey=[]
  const streets=map.streets.filter(s=>!s.outline)
  reconstruct({streets,blocks:[],props:[],ways:new Map(),nodes:new Map(),survey})
  return survey.map(({id,a,b,yaw,style})=>({id,yaw,style,p:midpoint([a,b]),d:Math.hypot(a[0]-b[0],a[1]-b[1])}))
}

// Positive lateral contrast detects white or yellow bars both in direct
// sun and under tree shadows. Use the weaker flank to reject one-sided
// changes of surface, and cap the influence of an isolated bright car.
function ridges({data,width:w,height:h}){
  const grey=new Float32Array(w*h),out=new Float32Array(w*h),prefix=new Float32Array(w*h)
  for(let i=0;i<grey.length;i++)grey[i]=.36*data[i*4]+.52*data[i*4+1]+.12*data[i*4+2]
  for(let j=7;j<h-7;j++){
    let sum=0
    for(let i=j*w;i<(j+1)*w;i++){
      const a=.5*(grey[i-5*w]+grey[i-6*w]),b=.5*(grey[i+5*w]+grey[i+6*w])
      const signal=.5*grey[i]+.25*(grey[i+w]+grey[i-w])-.8*Math.max(a,b)-.2*Math.min(a,b)
      out[i]=clamp(signal-6,0,75)
      sum+=out[i];prefix[i]=sum
    }
  }
  return {w,h,out,prefix}
}
function band(image,d){
  const {prefix,w,h}=image
  const limit=Math.round(d*scale*.5)
  // Search centre, skew across the street, and painted length separately.
  // Reward continuous contrast inside the band and subtract nearby marks.
  let best={score:-Infinity}
  function test(centre,skew,half){
    let sum=0
    const edge=half+7
    for(let v=-limit;v<limit;v++){
      const col=Math.round(w/2-.5+centre+v*skew)
      if(col<edge||col+edge>=w)continue
      const i=(h/2+v)*w+col
      const inside=prefix[i+half]-prefix[i-half]
      const side=prefix[i+edge]-prefix[i+half]+prefix[i-half]-prefix[i-edge]
      sum+=Math.min(inside,half*105)-Math.min(side,540)*.52
    }
    const score=sum/Math.pow(2*half,.57)-Math.abs(centre)*3-Math.abs(skew)*134
    if(score>best.score)best={score,centre,skew,half}
  }
  for(const half of [9,12,15,19,24])for(let j=-19;j<=19;j++)for(let i=-59;i<=59;i+=2)test(i,j*.023,half)
  const {centre,skew,half}=best
  for(let k=-3;k<=3;k++)for(let j=-6;j<=6;j++)for(let i=-3;i<=3;i++)test(centre+i,skew+j*.0035,half+k)
  return best
}

// Bars may run parallel to the traffic, or perpendicular to the crossing.
// Project along both possibilities and intermediate angles. A coherent
// run of stripes has much larger between-row variance than the background.
function bearings(image,b){
  const {out,w,h}=image,{centre,skew,half}=b
  let best={score:-Infinity}
  for(let j=-27;j<=27;j++){
    const slope=j*.015
    const profile=new Float32Array(h)
    let score=0
    for(let r=8;r<h-8;r++){
      let total=0
      for(let i=1-half;i<half;i++){
        const x=Math.round(w/2+centre+(r-h/2)*skew)+i
        const z=r+slope*i
        if(x<0||x>=w||z<0||z>=h-1)continue
        const k=Math.floor(z),f=z-k
        total+=out[k*w+x]*(1-f)+out[(k+1)*w+x]*f
      }
      profile[r]=total/(2*half-1)
      score+=profile[r]**2
    }
    if(score>best.score)best={score,profile,slope}
  }
  return best
}
function stripes({profile:g},d){
  const h=g.length,mid=h/2,peaks=[]
  for(let i=8;i<h-8;i++)if(g[i]>g[i-1]&&g[i]>=g[i+1]&&g[i]>5.1)peaks.push(i)
  const ranked=peaks.sort((a,b)=>g[b]-g[a])
  const top=median(ranked.slice(0,Math.max(3,Math.round(d*.65))).map(i=>g[i]))
  const threshold=Math.max(5,top*.238)
  const accept=[]
  for(const i of ranked){
    if(g[i]<threshold||Math.abs(i-mid)>d*5+20||accept.some(j=>Math.abs(j-i)<7))continue
    accept.push(i)
  }
  const rows=accept.sort((a,b)=>a-b).map(i=>{
    let strength=0,sum=0,wide=0
    for(let j=i-4;j<=i+4;j++){
      sum+=g[j]*(j-mid+.5)
      strength+=g[j]
      if(g[j]>g[i]*.48)wide++
    }
    return {v:cm(sum/strength/scale),w:wide/scale,score:g[i]}
  })
  return rows
}

// Field adjustments for occluded paint, interrupted medians and crossing
// types that share one OSM tag. All distances use the local approach frame.
// A crossride may have white elephant's feet alone or a green centre, or both.
const ride={
  'columbia/7/-1':[[1.5,0,-11.46,11.3,1.79,1]],
  'columbia/7/1':[[2,-.03,-11,11.7,1.79,1]],
  'columbia/36/-1':[[2.26,-.03,-10,10,3.37,0],[7.67,0,-8.34,8.16,1.48,1]],
  'columbia/36/1':[[-.18,.064,-10.35,10.3,3.37,0],[7.21,.03,-8.58,8.52,1.49,1]],
  'hagey/7/-1':[[5.2,0,-12.25,12.6,1.78,1]],
  'hagey/7/1':[[3.5,0,-13.5,13.53,1.78,1]],
  'university/12/-1':[[.37,-.086,-9.72,9.41,5.64,0]],
  'university/1239':[[4.63,-.012,-11.28,10.2,3.37,0]],
  'phillip/36/-1':[[.45,.022,-6.37,6.76,3.29,0],[5.38,-.078,-8.19,8.11,1.42,1]],
  'phillip/36/1':[[1.82,.016,-8.61,8.51,3.24,0],[5.78,-.036,-8.18,8.1,1.42,1]],
  'phillip/39/1':[[3.02,-.04,-9.17,8.86,1.64,1]],
  'keats/12/-1':[[6.54,-.02,-8.74,8.8,1.79,1]],
  'lester/15/-1':[[1.48,-.251,-6.22,6.2,1.62,1]],
  'lester/15/1':[[3.83,-.094,-5.93,6.51,1.62,1]],
  'albert/31/1':[[6.67,0,-10.3,10.3,1.52,1]],
  'albert/116.15':[[3.71,-.02,-8.3,8.14,1.62,1]],
  'local/-10/-704':[[-5,.03,-12,9,1.64,1]],
  'local/469/-216':[[3.4,0,-7.28,8.14,1.58,1]],
  'local/283/-542':[[.11,0,-5.7,6,2.96,0]],
  'local/301/177':[[.05,-.054,-6.3,5.74,2.72,0]]
}
const lines={
  // [centre, skew, left edge, right edge, width]
  'columbia/7/-1':[[-2.18,0,-11.04,11.2,2.61]],
  'columbia/7/1':[[-1.33,0,-10.84,11.4,2.48]],
  'columbia/1144.7':[[.08,.012,-10.12,-2.07,2.26],[.12,.012,2.31,9.87,2.26]],
  'columbia/1250':[[-11.65,.158,-11.12,10.62,2.26],[8.98,.158,-11.12,10.61,2.24]],
  'hagey/7/-1':[[-1.44,-.018,-12.04,12.31,2.65]],
  'hagey/7/1':[[.87,0,-13.2,13.34,2.49]],
  'westmount/10/-1':[[-2.31,.382,-10.72,8.82,2.49]],
  'westmount/10/1':[[.63,.647,-8.46,9.13,2.74]],
  'westmount/1027.3':[[.07,.016,-10.76,-3.16,2.73],[.05,.018,3.89,11.05,2.73]],
  'bauer/10/-1':[[.38,-.489,-9.22,8.79,2.71]],
  'local/-10/-704':[[-2.15,0,-10.41,8.68,2.38]],
  'local/-805/613':[[.28,-.061,-4.83,4.28,2.47]],
  'local/228/843':[[.83,.018,-4.31,5.44,2.53]],
  'local/-67/811':[[.56,.035,-4.3,4.3,2.45]],
  'local/-256/947':[[.25,-.024,-4.53,4.7,2.34]],
  'local/-645/884':[[-.18,.025,-3.85,3.72,2.42]],
  'local/-243/964':[[.19,.062,-4.48,4.2,2.37]],
  'local/1046/-166':[[.12,-.04,-4.49,4.51,2.59]],
  'local/-811/653':[[-.04,.007,-4.7,4.61,2.4]],
  'local/-790/115':[[-.14,-.025,-4.8,4.85,2.46]],
  'local/-923/228':[[1.32,.019,-4,4,2.41]],
  'local/-995/360':[[.76,.019,-4,4,2.36]]
}
const unmarked=new Set(['university/15/-1','local/174/-426','local/-327/1006','local/-984/297','local/328/988'])
const stripesUnderCover={
  // [u, skew, slope, length, ink, first, last, pitch, optional unpainted span]
  'university/4/-1':[-1.42,-.01,0,2.63,.493,-9.9,10.52,1.2,[-5.9,-3.01]],
  'university/4/1':[.28,.014,0,2.58,.497,-2.83,10.43,1.2],
  'university/15/1':[12.87,.382,-.383,2.49,.422,-8.26,8.28,.858],
  'university/31/-1':[-2.14,.041,-.037,2.54,.446,-7.53,8.7,.911],
  'university/31/1':[-.48,.329,-.302,2.61,.439,-3.96,8.19,.866],
  'university/1239':[-.04,-.018,0,4.72,.434,-10.7,9.78,.913,[-1.8,2.5]],
  'mainEntry/4/1':[-.55,-.013,0,2.48,.483,-10.71,10.61,1.19,[-4.8,-1.8]],
  'albert/31/-1':[1.69,.08,-.09,2.37,.445,-6.43,6.35,.914],
  'ring/13.5':[1.091,.16,-.15,2.559,.431,-4.72,5.41,.907],
  'ring/615.9':[-.657,-.127,0,2.576,.493,-3.06,4.32,1.226],
  'ring/628.6':[-.88,-.015,0,2.641,.487,-3.06,4.32,1.226],
  'ring/839.2':[-.39,.013,0,3.774,.417,-3.29,3.25,1.63],
  'ring/860.4':[-.723,-.007,0,3.57,.417,-3.244,3.222,1.608],
  'ring/1118':[.1,-.023,0,4.844,.433,-3.32,3.10,1.589],
  'ring/1777.8':[-.27,0,0,2.443,.381,-3.21,3.25,1.08],
  'ring/1956.8':[.21,-.01,0,2.5,.367,-3.11,3.13,1.04],
  'ring/1970.9':[.01,-.025,0,2.5,.368,-3.08,3.18,1.046],
  'ring/2179.5':[-.06,-.053,0,2.14,.459,-4.01,3.11,1.78],
  'ring/2337.4':[.694,-.03,0,2.49,.431,-3.10,4.34,.932],
  'ring/2392.4':[.909,.201,-.192,2.461,.412,-3.71,3.22,.867],
  'local/54/667':[.022,0,0,2.43,.515,-.599,1.778,1.193],
  'local/69/634':[-.19,0,0,2.38,.517,-1.708,.688,1.19],
  'local/94/-264':[0,0,0,2.62,.507,-3.98,3.44,1.235],
  'local/14/-400':[-1.71,0,0,2.41,.481,2.85,7.7,1.219],
  'local/364/-122':[0,0,0,3.09,.49,-2.25,3.89,1.23]
}
const hatch={
 'local/308/265':[.03,0,-5.35,5.3,3.11],
 'local/-549/-253':[0,0,-4.1,4.09,1.91],
 'local/-527/-253':[.01,0,-3.75,3.87,1.91],
 'local/529/12':[1.21,-.373,-4.53,4.5,1.894],
 'local/258/828':[.26,0,-3.04,4.02,2.057]
}
const worn=new Set(['ring/1777.8','ring/1956.8','ring/1970.9','ring/2392.4','local/14/-400'])

// Recover a missing stripe behind a car by fitting the measured pitch,
// keeping disconnected banks apart. Reject isolated peaks on the curb.
function periodic(rows,d){
  if(rows.length<4)return rows.map(q=>q.v)
  let best={score:-Infinity}
  for(let step=.796;step<1.751;step+=.0075){
    for(let origin=0;origin<step;origin+=.047){
      let score=-.087*d/step
      for(const {v,score:s} of rows){
        const error=Math.abs(v-origin-step*Math.round((v-origin)/step))
        score+=Math.max(0,1-error*error*17)*(.68+Math.min(1,s/43))
      }
      if(score>best.score)best={score,step,origin}
    }
  }
  const {step,origin}=best
  const series=[]
  let last
  for(const q of rows){
    const n=Math.round((q.v-origin)/step),estimate=n*step+origin
    if(Math.abs(q.v-estimate)>.232||Math.abs(q.v)>d*.5+1.142)continue
    if(last&&n>last.n+1&&n<=last.n+4)
      for(let j=last.n+1;j<n;j++)series.push(cm(origin+j*step))
    if(!last||last.n!==n)series.push(cm(.728*q.v+.272*estimate))
    last={n}
  }
  return series
}
function select(way,crop){
  const {id}=way
  // Needles Hall drive flares well beyond the service lane. Spring 2026
  // ortho (Waterloo layer 44), measured across both mouths and the island.
  if(id==='local/-183/-35')return {
    u:-.67,skew:.02,slope:0,length:2.02,ink:.52,
    rows:[-8.12,-6.64,-5.24,-3.9,-2.41,-.84,.55,2.01,3.47,4.91,6.37,7.84],
    lines:[[-.67,.02,-8.38,8.1,2.02]]
  }
  if(unmarked.has(id))return {omit:true}
  if(hatch[id])return {hatch:hatch[id]}
  if(id==='local/474/704')return {rainbow:[.11,.024,-3.07,3.31,3.011]}
  if(id==='ring/1514.8'||id==='ring/1563.8')return {brick:[.166,0,-4.45,4.476,2.62]}
  const info={ride:ride[id],lines:lines[id],worn:worn.has(id)||undefined}
  if(id==='lester/15/1')return {...info,...north}
  if(stripesUnderCover[id]){
    const [u,skew,slope,length,ink,a,b,step,hole]=stripesUnderCover[id]
    const n=Math.round((b-a)/step)
    const rows=Array.from({length:n+1},(_,i)=>cm(a+(b-a)*i/n)).filter(v=>!hole||v<hole[0]||v>hole[1])
    return {...info,u,skew,slope,length,ink,rows}
  }
  if(info.lines||['local/283/-542','local/301/177'].includes(id))return info
  const detected=fit(way,crop)
  if(!detected)return
  const {u,skew,slope,length,ink,rows}=detected
  return {...info,u,skew,slope,length,ink,rows}
}

const extraLadders=new Set(['local/-272/-21','local/-286/-14','local/-264/8','local/463/889','local/475/692','local/497/730','local/289/864'])
function fit(way,crop){
  if(way.style!=='ladder'&&way.style!=='skew'&&!extraLadders.has(way.id))return
  const image=ridges(crop),b=band(image,way.d),projection=bearings(image,b)
  const rows=stripes(projection,way.d)
  const u=cm(b.centre/scale),skew=cm(b.skew),slope=cm(projection.slope)
  const length=clamp(b.half*.2-.083,1.581,2.953),ink=cm(clamp(.118+median(rows.map(r=>r.w)),.383,.577))
  return {u,skew,slope,length:cm(length),ink,rows:periodic(rows,way.d)}
}
function checkDrawing(ctx,item){
  if(!item?.rows)return
  const {u,skew,slope,length,rows}=item
  ctx.strokeStyle='#e83c36';ctx.lineWidth=.137
  for(const v of rows){
    ctx.beginPath()
    for(const s of [-1,1]){
      const x=s*length/2
      ctx.lineTo(u+skew*v+x,v+slope*x)
    }
    ctx.stroke()
  }
}
export async function surveyCrossings(dir,map,out,proof){
  const atlas=new Atlas(dir,42,5)
  const list=candidates(map),results={}
  if(proof)mkdirSync(proof,{recursive:true})
  const cols=7,rows=4,perSheet=cols*rows,W=201,H=301
  const sheet=createCanvas(W*cols,H*rows),ctx=sheet.getContext('2d')
  for(const [j,way] of list.entries()){
    const crop=await atlas.crop(...way.p,22,Math.ceil(way.d+8),way.yaw,scale)
    const item=select(way,crop)
    if(item){
      results[way.id]=item
      const {u,skew,slope,length,ink,rows}=item
      if(rows)console.log(j,way.id,u,skew,slope,length,ink,rows.length,rows.join(' '))
    }
    if(!proof)continue
    const k=j%perSheet
    if(!k){ctx.fillStyle='#151718';ctx.fillRect(0,0,W*cols,H*rows)}
    const x=k%cols*W,z=Math.floor(k/cols)*H
    ctx.fillStyle='white';ctx.font='bold 13px Arial';ctx.fillText(j+' '+way.id,x+4,z+17)
    ctx.save();ctx.translate(x+W/2,z+(H+22)/2)
    const zoom=Math.min((W-3)/crop.width,(H-25)/crop.height)
    ctx.scale(zoom,zoom)
    ctx.drawImage(crop.canvas,-crop.width/2,-crop.height/2)
    ctx.scale(scale,scale);checkDrawing(ctx,item);ctx.restore()
    if(k===perSheet-1||j===list.length-1)writeFileSync(join(proof,'sheet-'+(j-k)+'.jpg'),sheet.toBuffer('image/jpeg',95))
  }
  writeFileSync(out,JSON.stringify(results))
}
if(import.meta.main){
  const [dir,map,out,proof]=process.argv.slice(2)
  if(!out)throw Error('Pass a source directory, map JSON and output JSON')
  await surveyCrossings(dir,JSON.parse(readFileSync(map)),out,proof)
}
