// Compile solid CAD bands, edged walls, door arcs and stair treads in
// the same metre frame. Only pair paths that share their actual diagonal.
// An oblique strip's enclosing rectangle can cut right through an aisle.
import {leaders,arrowBands} from './annotations.mjs'
import {sectorDoors} from './eng-doors.mjs'
import {basis} from './register.mjs'
import {extent,massing,placement,swings} from './fitments.mjs'
import {bounds,clamp,distSq,inRing,winding,local} from '../../src/geo.ts'
import {numbers} from './lettering.mjs'

const round=v=>Math.round(v*100)/100
const sorted=(a,b)=>a-b
const near=(a,b,t)=>Math.abs(a-b)<t
const keyFor=(a,b)=>a[0]<b[0]||a[0]===b[0]&&a[1]<=b[1]?a+'/'+b:b+'/'+a
export function bands(page,b,clip){
  const toLocal=placement(b)
  const rect=[],slants=[],work=new Map,rest=new Set,seen=new Set
  for(const raw of page.walls){
    const p=toLocal(raw)
    const [x,z,u,v]=extent(p),w=u-x,d=v-z
    if(clip&&!clip((x+u)/2,(z+v)/2)||Math.min(w,d)<.005||Math.max(w,d)<.034)continue
    const amount=Math.abs(winding(p))
    if(p.length!==3){
      if(amount>w*d*.92)rect.push([x,z,u,v])
      continue
    }
    // Axis-aligned fills have all three corners on the enclosing box.
    // A single very long diagonal cap is a taper, so retain it as well.
    if(p.every(([a,c])=>Math.min(a-x,u-a)<.016&&Math.min(c-z,v-c)<.016)){
      if(Math.min(w,d)<1.85)rect.push([x,z,u,v])
      continue
    }
    // Several plots paint an identical fill again on a second layer.
    // Pairing these copies on their short edge blows up the thickness
    // of a diagonal wall, sometimes by more than a metre.
    const face=p.map(q=>q.join(',')).sort().join('/')
    if(seen.has(face))continue
    seen.add(face)
    rest.add(p)
    for(let i=0;i<3;i++){
      const a=p[i],c=p[(i+1)%3]
      if(Math.min(Math.abs(a[0]-c[0]),Math.abs(a[1]-c[1]))<.008)continue
      const key=keyFor(a,c)
      if(!work.has(key))work.set(key,[])
      work.get(key).push([p,a,c,p[(i+2)%3]])
    }
  }
  function segment(a,c,width){
    const L=Math.hypot(a[0]-c[0],a[1]-c[1])
    if(width<.024||L<.043||width>2.5)return
    const dx=Math.abs(c[0]-a[0]),dz=Math.abs(c[1]-a[1])
    if(Math.min(dx,dz)<.027){
      const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,w=dx>dz?dx:width,d=dx>dz?width:dz
      rect.push([x-w/2,z-d/2,x+w/2,z+d/2])
    }else slants.push([...a,...c,width].map(round))
  }
  for(const group of work.values()){
    if(group.length!==2)continue
    const [[p,a,c,d],[q,,,e]]=group
    if(!rest.has(p)||!rest.has(q))continue
    if(winding([a,c,d])*winding([a,c,e])>=0)continue
    const middle=(a,c)=>[(a[0]+c[0])/2,(a[1]+c[1])/2]
    const choices=[[middle(a,d),middle(c,e)],[middle(a,e),middle(c,d)]]
    const amounts=Math.abs(winding(p))+Math.abs(winding(q))
    const lengths=choices.map(([x,z])=>Math.hypot(x[0]-z[0],x[1]-z[1]))
    const k=+(lengths[1]>lengths[0])
    const [a0,a1]=choices[k]
    if(amounts<.0007||lengths[k]<.02)continue
    segment(a0,a1,amounts/lengths[k])
    rest.delete(p);rest.delete(q)
  }
  let isLeader
  for(const p of rest){
    const edges=p.map((a,i)=>[a,p[(i+1)%3],p[(i+2)%3]])
    const length=([a,c])=>Math.hypot(a[0]-c[0],a[1]-c[1])
    edges.sort((a,b)=>length(b)-length(a))
    const [a,c,d]=edges[0],w=Math.abs(winding(p))/length(edges[0])
    if(w<.015||w>.84)continue
    // The isolated triangle tapers to a point. Its centre line goes
    // from the narrow vertex to the midpoint of the shortest edge.
    const [l,r,t]=edges[2]
    isLeader??=leaders(page,b)
    if(isLeader(l,r,t))continue
    segment([(l[0]+r[0])/2,(l[1]+r[1])/2],t,w)
  }
  const arrows=slants.length?arrowBands(page,b,slants):new Set()
  return {rect,slants:slants.filter(q=>!arrows.has(q))}
}

export function linework(page,b){
  const tr=placement(b)
  const axes=[[],[]]
  for(const v of page.vectors){
    if(v.length<5||v.length>127)continue
    const p=tr(v,1)
    for(let j=1;j<p.length;j++){
      const a=p[j-1],c=p[j],k=Math.abs(a[0]-c[0])<.025?0:1
      if(Math.abs(a[k]-c[k])>.025)continue
      const l=Math.min(a[1-k],c[1-k]),r=Math.max(a[1-k],c[1-k])
      if(r-l<.105||r-l>125)continue
      axes[k].push([(a[k]+c[k])/2,l,r,v[0]])
    }
  }
  for(const axis of axes)axis.sort((a,b)=>a[0]-b[0])
  return axes
}
function recover(axes,weights,clip,minimum=.105){
  const out=[]
  for(const k of [0,1]){
    const lines=axes[k].filter(p=>weights.includes(p[3])&&p[2]-p[1]>=minimum)
    for(const [i,[x,a,c]] of lines.entries()){
      for(let j=i+1;j<lines.length;j++){
        const [u,l,r]=lines[j]
        if(u-x>.398)break
        const from=Math.max(a,l),to=Math.min(c,r)
        if(to-from<.157||u-x<.073)continue
        if((to-from)/Math.min(c-a,r-l)<.36)continue
        // Stair runs and grilles are not a row of thin parallel walls.
        if((near(c,r,.04)&&near(a,l,.04))&&c-a<4.32&&u-x>.203){
          const other=p=>p&&near(p[1],a,.051)&&near(p[2],c,.051)&&(near(p[0],2*x-u,.094)||near(p[0],2*u-x,.094))
          if(other(lines[i-1])||other(lines[j+1]))continue
        }
        const rct=k?[from,x,to,u]:[x,from,u,to]
        if(!clip||clip((rct[0]+rct[2])/2,(rct[1]+rct[3])/2))out.push(rct)
        if(from<a+.02&&to>c-.02)break
      }
    }
  }
  return out
}
function snapBoxes(rect){
  return massing({walls:rect.map(([x,z,u,v])=>[x,z,u,z,u,v,x,v])},[1,0,0]).rect
}
export function reveals(rect,doors,max=1.26){
  const added=[]
  for(let k=0;k<2;k++){
    const j=1-k,low=q=>q[k],high=q=>q[k+2],centre=q=>(q[j]+q[j+2])/2
    const thin=rect.filter(q=>q[j+2]-q[j]<.483&&high(q)-low(q)>.257)
    const ends=rect.slice().sort((a,b)=>low(a)-low(b))
    for(const a of thin){
      const mid=centre(a)
      for(const b of ends){
        const w=low(b)-high(a)
        if(w<.702)continue
        if(w>max)break
        if(b[j]-mid>.064||mid-b[j+2]>.064)continue
        if(b[j+2]-b[j]<.5&&Math.abs(mid-centre(b))>.078)continue
        const p=[0,0]
        p[k]=high(a)+w*.5;p[j]=mid
        if([...doors,...added].some(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<w*.5+.092))continue
        if(rect.some(q=>low(q)<low(b)-.046&&high(q)>high(a)+.046&&q[j]<mid+.089&&q[j+2]>mid-.089))continue
        added.push([...p.map(round),k,round(w),1,1])
      }
    }
  }
  return added
}
export function treadRuns(axes){
  const runs=[]
  for(const k of [0,1]){
    const byLine=new Map
    for(const [x,a,c,w] of axes[k]){
      if(c-a<.74||c-a>6.5||w>.96)continue
      const id=[Math.round(a*8),Math.round(c*8)].join()
      if(!byLine.has(id))byLine.set(id,[])
      byLine.get(id).push([x,a,c])
    }
    for(const list of byLine.values()){
      let sequence=[]
      function flush(){
        if(sequence.length<5)return
        const [t,a,c]=sequence[0],u=sequence.at(-1)[0]
        const pitch=(u-t)/(sequence.length-1)
        if(pitch<.192||pitch>.424)return
        if(sequence.some(([x],i)=>Math.abs(x-t-pitch*i)>.088))return
        const p=k?[a,t,c,u]:[t,a,u,c]
        runs.push([...p.map(round),k,sequence.length])
      }
      for(const item of list){
        const prev=sequence.at(-1),gap=prev?item[0]-prev[0]:0
        if(prev&&gap<.038)continue
        if(prev&&(gap<.191||gap>.449)){
          flush();sequence=[]
        }
        sequence.push(item)
      }
      flush()
    }
  }
  return runs
}
export function structure(page,b,opts={}){
  const {clip,weights=[],fill=true,gaps=false}=opts
  const axes=linework(page,b)
  const solids=fill?bands(page,b,clip):{rect:[],slants:[]}
  if(weights.length)solids.rect.push(...recover(axes,weights,clip,opts.minimum))
  const rect=snapBoxes(solids.rect)
  const through=([x,z])=>!clip||clip(x,z)
  const observed=(opts.sectors?sectorDoors(page,b,undefined,opts.projectLeaf):swings(page,b)).filter(through)
  const inferred=gaps?reveals(rect,observed,gaps===true?undefined:gaps):[]
  const text=numbers(page,b).filter(({x,z})=>!clip||clip(x,z))
  const treads=treadRuns(axes).filter(through)
  return {rect,slants:solids.slants,doors:observed.concat(inferred),observed:observed.length,inferred:inferred.length,text,treads}
}
