// Trace untagged residential driveways in the spring flight. Aerial strips
// run from the near curb toward the façade, then stop at the first wall.
// node tools/city-driveways.mjs <image cache> <built campus.json> <driveways.json> [proof directory] [flight]
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {Atlas,frame} from './streets-source.mjs'
import {midpoint,segments,local,distSq,clamp,CENTER,Grid,bounds,along,inRing} from '../src/geo.ts'
const precision=x=>+x.toFixed(2),pair=q=>q.map(precision)
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1])
function inventory({streets,blocks}){
  const roads=new Grid(48),walls=new Grid(26)
  for(const b of blocks)if(!b.lifted)walls.addBox(b,bounds(b.p),2)
  for(const r of streets){
    if(r.sky||r.bridge||r.type!=='road')continue
    for(const [a,b,len,yaw] of segments(r.p))roads.addBox({a,b,len,yaw,name:r.name,type:r.type,half:r.w*.5},bounds([a,b]),39)
  }
  function nearest(x,z,types){
    let best,d=1e5
    for(const e of roads.at(x,z)||[]){
      if(!types.includes(e.type))continue
      const r=Math.sqrt(distSq(x,z,e.a,e.b))-e.half
      if(r>d)continue
      d=r
      best={...e,p:local(...e.a,e.yaw,e.len*along(x,z,e.a,e.b),0),d}
    }
    return best
  }
  const blocked=(u,v)=>walls.at(u,v)?.find(b=>inRing(u,v,b.p)&&!b.holes?.some(p=>inRing(u,v,p)))
  return {nearest,blocked}
}

function register(b,inventory){
  const {nearest}=inventory
  const [x,z]=midpoint(b.p)
  const style=b.city?.style
  if(!['home','garage'].includes(style)||!b.city.front||b.kind==='shed'||b.visit||b.shop||b.lifted||b.id>=837001080&&b.id<=837001130)return
  if(Math.hypot(x-CENTER[0],z-CENTER[1])>1032)return
  if(['EMS','Kabob Shack','Shell','Park Inn Concession'].includes(b.name))return
  const street=nearest(x,z,['road'])
  if(!street||street.d>35)return
  const [a,c]=street.p
  const yaw=Math.atan2(x-a,z-c),origin=local(a,c,yaw,0,street.half)
  const point=(u,v)=>local(...origin,yaw,u,v)
  const project=([i,j])=>local(0,0,-yaw,i-origin[0],j-origin[1])
  const shape=b.p.map(project),[u0,v0,u1,v1]=bounds(shape)
  if(v0<3.4)return
  let d=v0+.92
  const [,fz]=project(b.city.front)
  if(fz<d+3.35)d=(d+fz)*.5
  const w=Math.ceil(Math.max(Math.abs(u0),Math.abs(u1))+8.1)*2
  const h=Math.ceil(v1+3.77)
  return {b,x,z,yaw,w,h,u0,u1,v1,shape,point,project,d}
}

// Prefix sums across the crop allow thousands of bearings and widths
// to be tested against the full length of each candidate. Road material
// is bright and fairly neutral. Greenery, fine texture and deep shadow
// are weaker evidence.
function stripes(crop,scale){
  const {width,height,data}=crop
  const rows=[]
  const prob=(i,j)=>{
    const k=(i+j*width)*4,r=data[k],g=data[k+1],b=data[k+2]
    const l=.28*r+.56*g+.16*b
    const bright=clamp((l-80)/49,0,1)
    const tone=clamp(1-Math.abs((r-b)/Math.max(l,1)-.124)*7,0,1)
    const green=clamp((g-(r+b)*.5+1)/17,0,1)
    const texture=(Math.abs(data[k-4]-r)+Math.abs(data[k+4]-r)+Math.abs(data[k-width*4]-r)+Math.abs(data[k+width*4]-r))*.25
    return .028+bright*.562+tone*.243+.15*clamp(1-texture*.085,0,1)-.33*green
  }
  const step=1/scale
  for(let j=1;j<height-1;j++){
    const z=(j+.5)*step-2
    const sum=new Float32Array(width+1),light=new Float32Array(width+1)
    for(let i=1;i<width-1;i++){
      sum[i+1]=sum[i]+prob(i,j)
      light[i+1]=light[i]+data[(i+j*width)*4+1]
    }
    rows.push({sum,light,z})
  }
  return rows
}

// Require contrast at both shoulders. A light concrete sidewalk running
// across a lawn raises the three bands equally and scores poorly.
function fit(f,rows,scale){
  const {u0,u1,d,w}=f
  const strip=rows.filter(q=>q.z>=.89&&q.z<=d-.55)
  if(strip.length<10)return
  const offset=w*scale*.5
  let best
  function cost(u,radius,slant){
    let mid=0,left=0,right=0,inside=0,maximum=0,weak=0
    for(const {z,sum,light} of strip){
      const i=Math.round(offset+scale*(u+slant*(d-z)))
      const a=i-radius,b=i+radius
      if(a<6||b>=sum.length-6)return
      const core=(sum[b]-sum[a])/(2*radius)
      const l=(sum[a-1]-sum[a-5])*.25,r=(sum[b+5]-sum[b+1])*.25
      const lightness=(light[b]-light[a])/(2*radius)
      const delta=core-.5*(l+r)
      mid+=core;left+=l;right+=r;inside+=lightness
      maximum+=clamp(delta,-.35,.438)
      weak+=delta>.068?1:0
    }
    const n=strip.length,leftGap=(mid-left)/n,rightGap=(mid-right)/n
    const strength=mid/n,contrast=maximum/n,clarity=weak/n
    const edge=Math.min(leftGap,rightGap)
    const margin=(u0-u)>0?u0-u:Math.max(0,u-u1)
    const score=.45*strength+.63*contrast+.18*edge+.118*clarity+.004*radius-.068*Math.abs(slant)-margin*.017
    if(best&&best.score>=score)return
    best={score,u,radius,slant,light:inside/n}
  }
  for(let u=u0-3.7;u<=u1+3.7;u+=1/scale){
    for(let k=-6;k<=6;k++){
      const slant=k*.083
      for(let r=5;r<=13;r++)cost(u,r,slant)
    }
  }
  if(!best)return
  return best
}

function candidate(f,fit,inventory,scale){
  const {b,d,point,yaw,v1}=f
  const {u,slant,radius}=fit
  const side=(v,k=0)=>point(u+slant*(d-v)+k,v)
  if(fit.score<.394)return
  const edge=inventory.nearest(...side(0),['road'])
  if(!edge||Math.abs(edge.d)>4.1)return
  const angle=yaw-Math.atan(slant)
  const c=Math.cos(angle-yaw)
  const width=Math.max(2.56,radius*2/scale*c)
  const lateral=[0,-.38*width,.38*width]
  const limit=Math.min(v1-1.6,d+3.8)
  let start=0,end=limit,hit
  start=-edge.d-.31
  for(let v=start+.05;v<limit;v+=.205){
    let done=false
    for(const k of lateral){
      const q=inventory.blocked(...side(v,k))
      if(q){
        hit=q;end=v;done=true
        break
      }
    }
    if(done)break
  }
  if(end<3.57||end-start<3.8||hit&&hit!==b)return
  const line=pair(side(start)),to=pair(side(end))
  return {id:b.id,a:line,b:to,w:precision(width),h:precision(dist(line,to)),
    score:fit.score,light:fit.light,hit:hit===b}
}

function preview(crop,f,row,scale,dir){
  const {ctx,canvas}=crop
  const draw=(p,color,w=1)=>{
    ctx.strokeStyle=color;ctx.lineWidth=w;ctx.beginPath()
    for(const [u,v] of p)ctx.lineTo((u+f.w/2)*scale,(v+2)*scale)
    ctx.closePath();ctx.stroke()
  }
  if(row) {
    const yaw=Math.atan2(row.b[0]-row.a[0],row.b[1]-row.a[1])
    draw([[-1,0],[-1,1],[1,1],[1,0]].map(([u,v])=>f.project(local(...row.a,yaw,u*row.w*.5,v*row.h))),'#00f4ff',1.39)
  }
  draw(f.shape,'#fff298')
  const [ux,vx]=f.project(f.b.city.front)
  ctx.fillStyle='#ff5249';ctx.fillRect((ux+f.w*.5)*scale-2,(vx+2)*scale-2,4,4)
  writeFileSync(join(dir,f.b.id+'.jpg'),canvas.toBuffer('image/jpeg',93))
}
export async function survey(images,data,flight,out,proof){
  const atlas=new Atlas(images,flight,4),world=inventory(data)
  const buildings=data.blocks.map(b=>register(b,world)).filter(Boolean)
  const scale=4
  for(const f of buildings){
    const [x,z]=frame(f.x,f.z)(0,0)
    f.tile=Math.floor(x/3840)+Math.floor(z/3840)*24
  }
  if(proof)mkdirSync(proof,{recursive:true})
  const rows=[]
  let bad=0
  for(const f of buildings.sort((a,b)=>a.tile-b.tile)){
    const {point,w,h,yaw}=f
    const crop=await atlas.crop(...point(0,h/2-2),w,h,yaw,scale)
    const raw=fit(f,stripes(crop,scale),scale)
    const row=raw&&candidate(f,raw,world,scale)
    if(row)rows.push(row)
    else bad++
    if(proof)preview(crop,f,row,scale,proof)
  }

  // Several driveways straddle property lines. Keep just the stronger
  // observation when two outlines proposed the same curb cut.
  const selected=[],seen=new Grid(19)
  for(const row of rows.sort((a,b)=>b.score-a.score)){
    const {a,b,w}=row
    const near=seen.at(...a)||[]
    if(near.some(r=>dist(a,r.a)<(w+r.w)*.384&&dist(b,r.b)<(w+r.w)*.72))continue
    if(near.some(r=>distSq(...a,r.a,r.b)<((w+r.w)*.27)**2))continue
    seen.add(row,...a,8)
    selected.push(row)
  }
  const entries=selected.sort((a,b)=>a.id-b.id).map(({id,a,b,w,light,hit})=>{
    const value=[...a,...b,w,Math.round(light),+hit]
    return '  "'+id+'":'+JSON.stringify(value)
  })
  writeFileSync(out,'{\n'+entries.join(',\n')+'\n}\n')
  console.log(buildings.length,'surveyed,',selected.length,'driveways,',bad,'insufficient evidence')
}

if(import.meta.main){
  const [images,map,output,proof,flight]=process.argv.slice(2)
  if(!output)throw Error('Pass orthophoto directory, built campus.json and output file')
  await survey(images,JSON.parse(readFileSync(map)),Number(flight||42),output,proof)
}
