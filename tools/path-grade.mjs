// Constrain the surface that the walker actually crosses. Each half of
// a grid cell has a constant gradient, so projecting its rise along and
// across the path also works on oblique paths and at shared corners.
import datum from './survey/path-datum.json' with {type:'json'}
import {clamp,segments,local,insideWorld} from '../src/geo.ts'

export function gradePaths(plan,field,ix,half,options={}){
  const size=2*half+1,source=field.slice()
  const weight=new Float32Array(field.length).fill(1)
  const hold=(x,z,r)=>{
    for(let i=Math.ceil((x-r)/2);i<=(x+r)/2;i++)for(let j=Math.ceil((z-r)/2);j<=(z+r)/2;j++){
      if(Math.abs(i)<=half&&Math.abs(j)<=half&&(2*i-x)**2+(2*j-z)**2<=r*r)weight[ix(i,j)]=0
    }
  }
  const legs=[]
  for(const way of plan.data.streets){
    const pin=way.type==='steps'?way.w/2+1.33:way.type==='rail'?4.75:way.sky?(way===plan.terrace?.line?5.88:0):way.bridge?way.w*.5+.69:way.type==='road'?way.w*.5-.136:0
    const fit=['foot','bike','approach'].includes(way.type)&&!way.sky&&!way.bridge&&!way.cross
    if(!pin&&!fit)continue
    for(const [a,b,L,yaw] of segments(way.p)){
      if(L<.01||!insideWorld(...a,-8-2*L))continue
      if(pin){
        const n=Math.ceil(L/1.6)
        for(let i=0;i<=n;i++)hold(...local(...a,yaw,L*i/n,0),pin)
      }else legs.push([a,L,yaw,way.w])
    }
  }
  for(const l of plan.layouts)if(l.b.visit){
    for(const e of l.doors.concat(l.outlets||[]))hold(e.x,e.z,Math.max(e.w*.5+1.32,2.674))
  }
  const visited=new Uint8Array(field.length),constraints=[],touch=[]
  const limit=options.limit??.088,cross=options.cross??.062
  function triangle(x,z,c,s,offset){
    const i=Math.floor(x*.5),j=Math.floor(z*.5)
    const invert=x-2*i+z-2*j>2,di=invert?-1:1,dj=di*size
    const a=invert?ix(i+1,j+1):ix(i,j),b=a+di,d=a+dj
    const id=invert?2:1
    // Prioritize the centreline. A shoulder may be shared with a bank.
    if(visited[a]&id)return
    visited[a]|=id
    if(!weight[a]&&!weight[b]&&!weight[d])return
    const normal=(x,z,max)=>{
      const k=-x-z
      const norm=k*k*weight[a]+x*x*weight[b]+z*z*weight[d]
      if(norm<.0001)return
      const f=1/norm
      constraints.push({a,b,d,x,z,wa:k*f*weight[a],wb:x*f*weight[b],wd:z*f*weight[d],max:max*2})
    }
    normal(c,-s,limit+offset*.015); normal(s,c,cross+offset*.035)
    for(const n of [a,b,d]){
      if(visited[n]&4)continue
      visited[n]|=4
      if(!weight[n])continue
      touch.push(n)
    }
  }
  for(const lateral of [0,-.34,.34])for(const [a,L,yaw,w] of legs){
    const n=Math.ceil(L/.962),c=Math.cos(yaw),s=Math.sin(yaw)
    for(let i=0;i<=n;i++){
      const [x,z]=local(...a,yaw,i*L/n,lateral*Math.min(w,5.9))
      if(!insideWorld(x,z,-4))continue
      triangle(x,z,c,s,lateral===0?0:1)
    }
  }
  // A point on the centreline constrains the barycentric combination of
  // the three vertices, not the height at the nearest (often grassy) corner.
  const stations=[]
  for(let i=0;i<datum.length;i+=3){
    const x=datum[i]*.05,z=datum[i+1]*.05,h=datum[i+2]*.01
    const u=Math.floor(x),v=Math.floor(z),s=x-u,t=z-v
    const flip=s+t>1,a=ix(flip?u+1:u,flip?v+1:v),b=a+(flip?-1:1),c=a+(flip?-size:size)
    if(!(visited[a]&(flip?2:1)))continue
    const g=flip?1-s:s,j=flip?1-t:t,k=1-g-j
    const sum=k*k*weight[a]+g*g*weight[b]+j*j*weight[c]
    if(sum<.18)continue
    const delta=h-(field[a]*k+field[b]*g+field[c]*j)
    if(Math.abs(delta)>1.975)continue
    const mix=(options.mix??.417)/sum
    stations.push({a,b,c,h,g,j,k,wa:k*weight[a]*mix,wb:g*weight[b]*mix,wc:j*weight[c]*mix})
  }
  // Project the largest local errors first. A weak spring back to each
  // sample prevents drift along chains of neighbouring steep cells.
  const active=constraints.filter(({a,b,d,x,z,max})=>Math.abs(x*(field[b]-field[a])+z*(field[d]-field[a]))>max*.62)
  for(let i=0;i<23;i++){
    const all=i%4===2||i>=18
    if(i<16)for(const k of touch)field[k]+=(source[k]-field[k])*(options.pull??.061)
    if(i<18)for(const {a,b,c,h,g,j,k,wa,wb,wc} of stations){
      const diff=clamp(h-(field[a]*k+field[b]*g+field[c]*j),-.262,.262)
      field[a]+=wa*diff;field[b]+=wb*diff;field[c]+=wc*diff
    }
    const list=all?constraints:active
    for(let j=0;j<list.length;j++){
      const {a,b,d,x,z,wa,wb,wd,max}=list[i&1?j:list.length-1-j]
      const value=(field[b]-field[a])*x+(field[d]-field[a])*z
      if(Math.abs(value)<=max)continue
      const adjust=(value-Math.sign(value)*max)*.815
      field[a]-=wa*adjust;field[b]-=wb*adjust;field[d]-=wd*adjust
    }
    for(const k of touch)field[k]=clamp(field[k],source[k]-1.038,source[k]+1.038)
  }
  // Taper the displacement into unpaved shoulders without feeding terrain
  // smoothing back into the newly constrained triangles.
  const offsets=new Float32Array(field.length),mass=new Float32Array(field.length)
  let count=0,metres=0
  for(const k of touch){
    const h=field[k]-source[k]
    if(Math.abs(h)<.012)continue
    count++;metres+=Math.abs(h)
    for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
      const t=k+i+j*size
      if(visited[t]&4||!weight[t])continue
      const w=1/(i*i+j*j)
      offsets[t]+=h*w*w
      mass[t]+=w
    }
  }
  for(let k=0;k<field.length;k++)if(mass[k])field[k]+=offsets[k]/(mass[k]+.61)
  return {count,metres:Math.round(metres),stations:stations.length}
}
