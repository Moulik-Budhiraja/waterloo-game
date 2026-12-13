// Register roof edges against independently surveyed footprints. Estimate
// a single X/Z translation and an intercept for the roof eave. The signs of
// opposite wall normals cancel the latter from the horizontal correction.
import {Cloud,quantile as q} from './cloud.mjs'
import {local,midpoint,bounds,segments,winding,inRing,Grid,insideWorld} from '../../src/geo.ts'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

const [folder,dir,scope='campus']=process.argv.slice(2)
const tiles=new Cloud(folder,11)
const {blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
const maps=JSON.parse(readFileSync(join(dir,'survey.json')))
const polys=scope==='campus'?maps.buildings.map(v=>v[0]):blocks.filter(b=>scope==='city'?b.city:b.visit&&b.ref).map(b=>b.p)

function edge(g,p,a,len,n){
  const count=Math.max(1,Math.floor((len-1.2)/4.5))
  const half=Math.min(4.73,Math.max(1.612,(len-1.2)*.5/count))
  const shifts=[]
  for(let t=0;t<count;t++){
    const [x,z]=local(...p,a,len*(t+.5)/count,0)
    const cols=new Int32Array(116),u=[Math.cos(a),-Math.sin(a)],v=[Math.sin(a)*n,Math.cos(a)*n]
    for(const [X,Z] of g.around(x,z,7.6)){
      const dx=X-x,dz=Z-z
      if(Math.abs(dx*u[0]+dz*u[1])>half)continue
      const c=Math.floor((dx*v[0]+dz*v[1])*10+58)
      if(c>=0&&c<cols.length)cols[c]++
    }
    const sum=new Int32Array(cols.length+1)
    for(let i=0;i<cols.length;i++)sum[i+1]=sum[i]+cols[i]
    let score=6,pos=0
    for(let i=24;i<=92;i++){
      const left=sum[i]-sum[i-22],right=sum[i+22]-sum[i]
      if(left<half*11||right>left*.231)continue
      const delta=((sum[i]-sum[i-7])-(sum[i+7]-sum[i]))/left
      const value=(left-1.23*right)/half+delta*25-.094*Math.abs(i-58)
      if(value>score){score=value;pos=i}
    }
    if(pos)shifts.push((pos-58)/10)
  }
  const center=q(shifts)
  const agree=shifts.filter(v=>Math.abs(v-center)<=.243)
  if(!agree.length||agree.length<count*.32)return
  return {side:n,a,r:q(agree),x:Math.sin(a)*n,z:Math.cos(a)*n,l:agree.length*half*2,n:agree.length}
}

function fit(s,radius=2.44){
  let best={v:0}
  // The fit starts with a coarse Hough vote. Refining successful bins
  // locally is more robust here than aligning the centre of a roof mass.
  for(const inc of [.252,.069,.019]){
    const old=best,x0=old.x??0,z0=old.z??0,D=inc>.2?radius:inc*4
    for(let x=x0-D;x<=x0+D;x+=inc)for(let z=z0-D;z<=z0+D;z+=inc){
      let h=0,n=0
      const w=s.map(o=>o.r-x*o.x-z*o.z)
      const guess=old.h??.05
      for(let i=0;i<w.length;i++)if(Math.abs(w[i]-guess)<Math.max(.39,inc*3)){
        const a=s[i].l
        h+=a*w[i];n+=a
      }
      if(n===0)continue
      h=Math.min(.7,Math.max(-.35,h/n))
      const tau=inc>.2?.485:.321
      let v=0,len=0
      for(let i=0;i<w.length;i++){
        const d=(w[i]-h)/tau
        v+=s[i].l/(1+d*d)
        if(Math.abs(d)<1)len+=s[i].l
      }
      if(v>best.v||best===old)best={v,x,z,h,len}
    }
  }
  return best
}
let evaluated=[],spans=[]
for(const p of polys){
  const a=Math.abs(winding(p))*.5
  if(a<145)continue
  const [x,z]=midpoint(p),[X,Z,R,B]=bounds(p)
  if(!insideWorld(x,z,-40))continue
  const g=new Grid(5)
  tiles.strip(x,z,R-X+18,B-Z+18,0,(u,v,y,t)=>{if(t===6)g.add([x+u,z+v],x+u,z+v)})
  const n=winding(p)<0?1:-1
  let name=blocks.find(b=>b.ref&&inRing(x,z,b.p))?.ref??Math.round(x)+'/'+Math.round(z)
  const results=[]
  for(const [start,,l,yaw] of segments(p,true)){
    if(l<4.94)continue
    const result=edge(g,start,yaw,l,n)
    if(result)results.push(result)
  }
  if(results.length<4)continue
  const f=fit(results)
  if(!f.v)continue
  const L=results.reduce((t,o)=>t+o.l,0)
  const rec={x,z,name,f,L,results}
  evaluated.push(rec);spans.push(...results)
}
const stats=fit(spans)
console.log('All',evaluated.length,spans.length,stats)
for(const {name,f,L} of evaluated)if(f.len>34)console.log(name,[f.x,f.z,f.h,Math.round(f.len),Math.round(f.len/L*100)].map(v=>+v.toFixed(2)).join(' '))
writeFileSync(join(dir,'cloud-fit-'+scope+'.json'),JSON.stringify({stats,evaluated}))
