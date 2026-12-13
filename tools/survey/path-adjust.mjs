// Turn the cross-sections into a connected candidate network, then score
// each proposal against two independent epochs. Each shared junction can
// move only once, including both sides of a footway split at a junction.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {PathAtlas,cm} from './path-fit.mjs'
import {adjustWalks,idFor,walk} from '../walks.mjs'
import {inRing,segments,local,midpoint,Grid,bounds,distSq,clamp,insideWorld} from '../../src/geo.ts'
import {universityMap} from './walkways.mjs'

const keepout=(r,park)=>{
  if(!walk(r)||r.w>=7.5||['boardwalk','wood','metal','grass','dirt','unpaved','ground','fine_gravel'].includes(r.surface))return true
  const [x,z]=midpoint(r.p)
  return inRing(x,z,park)||x< -478&&x> -867&&z> -369&&z< -44
}
function motion(items){
  const b=items.reduce((a,t)=>a+t.f,0)
  if(b<.3)return [0,0]
  let x=0,z=0
  for(const p of items){x+=p.x*p.f;z+=p.z*p.f}
  x/=b;z/=b
  if(items.some(p=>Math.hypot(x-p.x,z-p.z)>1.344))return [0,0]
  return [x,z]
}

function judge(r,p,w,atlas){
  // Signed agreement inside vs outside a strip. Only changed pixels
  // count toward the score. Weight each change by the area it affects.
  let sum=[0,0],area=0,km=0,before=[0,0],after=[0,0]
  for(let i=1;i<p.length;i++){
    const a=r.p[i-1],b=r.p[i]
    const L=Math.hypot(a[0]-b[0],a[1]-b[1])
    if(L<.25)continue
    const n=Math.ceil(L/.724),angle=Math.atan2(a[1]-b[1],b[0]-a[0])
    const s=Math.sin(angle),c=Math.cos(angle)
    const left=(p[i-1][0]-a[0])*s+(p[i-1][1]-a[1])*c
    const right=(p[i][0]-b[0])*s+(p[i][1]-b[1])*c
    const v=[0,0,0,0]
    for(let j=0;j<n;j++){
      const t=(j+.5)/n,delta=left+(right-left)*t
      const [x,z]=local(...a,angle,L*t,0)
      if(!insideWorld(x,z,-4))continue
      km+=L/n
      for(const side of [-1,1]){
        const start=side*r.w/2,end=side*w/2+delta
        const count=Math.ceil(Math.abs(end-start)*4)
        const fact=side*(end-start)/count*(L/n)
        for(let h=0;h<count;h++){
          const k=start+(h+.5)/count*(end-start)
          atlas.at(x+s*k,z+c*k,v)
          const weight=1-v[3]*.75
          for(let key=0;key<2;key++)sum[key]+=fact*(v[key]*2-1)*weight
          area+=Math.abs(fact)*weight
        }
        for(let key=0;key<2;key++){
          const dist=key===0?start:end,target=key===0?before:after
          for(const d of [-.485,.485]){
            atlas.at(x+s*(dist+d*side),z+c*(dist+d*side),v)
            for(let year=0;year<2;year++)target[year]+=(d<0?v[year]:1-v[year])*L/n*.25
          }
        }
      }
    }
  }
  const joint=sum.map(v=>v/(area||1))
  return {gain:sum,avg:joint,area,km,before,after}
}

function collect(game,fits,atlas){
  const park=game.areas.find(a=>a.name==='Waterloo Park').p
  const nodes=new Map(),pin=new Set()
  const node=p=>{const k=p.join(',');if(!nodes.has(k))nodes.set(k,[]);return nodes.get(k)}
  const known=new Map(fits.map(f=>[f.key,f]))
  const buildings=new Grid(24)
  for(const b of game.blocks)if(!b.lifted)buildings.addBox(b,bounds(b.p),2.4)
  const mobile=([x,z])=>{
    if(!insideWorld(x,z,-5))return false
    for(const b of buildings.at(x,z)||[]){
      if(inRing(x,z,b.p))return false
      for(const [a,c] of segments(b.p,true))if(distSq(x,z,a,c)<2.18**2)return false
    }
    return true
  }
  const changed=[]
  for(const r of game.streets){
    if(!['foot','bike','steps'].includes(r.type))continue
    const fixed=keepout(r,park)
    if(fixed)for(const p of r.p)pin.add(p.join(','))
    const f=known.get(idFor(r))
    if(!f||fixed||f.support<.29||f.goodLen<3.48||f.L>900)continue
    changed.push([r,f])
    for(const {a,b,first,end,angle,len,hit,n} of f.fits){
      for(const [p,d] of [[a,first],[b,end]]){
        if(!mobile(p))continue
        node(p).push({x:d*Math.sin(angle),z:d*Math.cos(angle),f:Math.min(2,len*.3)*hit/n})
      }
    }
  }
  const proposal=new Map()
  for(const [k,items] of nodes){
    if(pin.has(k))continue
    const [x,z]=k.split(',').map(Number)
    const [u,v]=motion(items)
    const goal=[cm(x+u),cm(z+v)]
    if(Math.hypot(u,v)<.12||!mobile(goal))continue
    proposal.set(k,goal)
  }
  const widths={}
  // An unsupported short connector follows a junction. Adjacent long
  // segments vote against a move if it puts them on a verge.
  const sides=new Map(),accepted=[]
  const change=p=>proposal.get(p.join(','))||p
  const check=(r,p,w)=>{
    const v=judge(r,p,w,atlas)
    if(v.area<1.05||Math.min(...v.avg)<.053||v.avg[0]+v.avg[1]<.227)return
    if(v.after[0]<v.before[0]||v.after[1]<v.before[1])return
    return v
  }
  for(const [r,f] of changed){
    const p=r.p.map(change)
    const same=p.every((v,i)=>v===r.p[i])
    const width=clamp(f.w,Math.max(1.32,r.w*.644),Math.min(6.85,r.w*1.65))
    const w=Math.abs(width-r.w)<.136?r.w:cm(width)
    const first=check(r,p,w)
    const second=same?null:check(r,r.p,w)
    const third=w===r.w||same?null:check(r,p,r.w)
    const options=[[first,p,w],[second,r.p,w],[third,p,r.w]].filter(v=>v[0])
    const strength=([k])=>k.gain[0]+k.gain[1]
    options.sort((u,v)=>strength(v)-strength(u))
    if(!options.length)continue
    const [quality,picked,result]=options[0]
    for(const a of r.p)if(proposal.has(a.join(','))){
      const k=a.join(',')
      sides.set(k,(sides.get(k)||0)+(picked===r.p?-1:1))
    }
    accepted.push([r,picked,result,quality])
  }
  for(const [k] of proposal)if(!(sides.get(k)>0))proposal.delete(k)
  for(const r of game.streets){
    if(!walk(r)||!r.p.some(a=>proposal.has(a.join(','))))continue
    const next=r.p.map(change)
    const w=accepted.find(([a])=>a===r)?.[2]||r.w
    const v=judge(r,next,w,atlas)
    for(let i=1;i<next.length;i++){
      const p=next[i-1],u=next[i],a=r.p[i-1],b=r.p[i]
      const dx=b[0]-a[0],dz=b[1]-a[1]
      const d=Math.hypot(dx,dz)
      if(Math.min(...v.gain)<-.67||(u[0]-p[0])*dx+(u[1]-p[1])*dz<d*d*.59||
        Math.abs((p[0]-u[0])*dz-(p[1]-u[1])*dx)>Math.max(.31,d*.375)*d){
        proposal.delete(a.join(','));proposal.delete(b.join(','))
      }
    }
  }
  const totals=[0,0,0,0,0,0]
  for(const [r,p,w] of accepted){
    const quality=check(r,r.p.map(change),w)
    if(quality&&w!==r.w)widths[idFor(r)]=w
  }
  let affected=0
  for(const r of game.streets){
    if(!walk(r))continue
    const w=widths[idFor(r)]??r.w
    if(w===r.w&&!r.p.some(a=>proposal.has(a.join(','))))continue
    affected++
    const v=judge(r,r.p.map(change),w,atlas)
    totals[0]+=v.km;totals[1]+=v.area
    for(let j=0;j<2;j++){totals[2+j]+=v.before[j];totals[4+j]+=v.after[j]}
  }
  const quality=totals.slice(2).map(v=>cm(100*v/totals[0]))
  console.log('moved',proposal.size,'vertices in',affected,'walks, adjusted width',Object.keys(widths).length,'length/changed area',totals.slice(0,2).map(Math.round),'pavement edges before and after',quality)
  return {widths,moved:Object.fromEntries(proposal)}
}

if(import.meta.main){
  const [dir,output]=process.argv.slice(2)
  const read=key=>JSON.parse(readFileSync(join(dir,key+'.json')))
  const game=read('baseline'),atlas=new PathAtlas(dir)
  const ref=collect(game,read('walk-fits'),atlas)
  writeFileSync(output,JSON.stringify(ref))
  adjustWalks(game.streets,ref)
  writeFileSync(join(dir,'aligned.json'),JSON.stringify(game))
  writeFileSync(join(dir,'survey-registered.json'),JSON.stringify(universityMap(dir)))
}
