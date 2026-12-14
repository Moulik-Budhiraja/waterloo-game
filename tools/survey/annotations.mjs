import {placement} from './fitments.mjs'

// A note leader often ends with a filled isosceles arrow. A filled
// taper can also be a real wall. Exclude only solitary triangles backed
// by a stroke which starts on the short edge and runs away from the tip.
export function leaders(page,b){
  const tr=placement(b),endpoints=new Map()
  const key=(x,z)=>Math.floor(x*12)*1e6+Math.floor(z*12)
  for(const raw of page.vectors){
    if(raw.length>25||raw.length<5)continue
    const line=tr(raw,1)
    for(const [p,q] of [[line[0],line[1]],[line.at(-1),line.at(-2)]]){
      const dx=q[0]-p[0],dz=q[1]-p[1],d=Math.hypot(dx,dz)
      if(d<.127)continue
      const k=key(...p)
      if(!endpoints.has(k))endpoints.set(k,[])
      endpoints.get(k).push([p,dx/d,dz/d])
    }
  }
  return ([x,z],[u,v],[a,c])=>{
    const X=(x+u)*.5,Z=(z+v)*.5,dx=X-a,dz=Z-c
    const L=Math.hypot(dx,dz),w=Math.hypot(u-x,v-z)
    if(L<.09||L>1.854||w/L>.668||w/L<.104||Math.abs(dx*(x-u)+dz*(z-v))>.183*L*w)return false
    for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
      const group=endpoints.get(key(X,Z)+1e6*i+j)
      if(group?.some(([[p,q],s,t])=>Math.hypot(p-X,q-Z)<Math.min(.055,w*.213)&&(dx*s+dz*t)>.976*L))return true
    }
    return false
  }
}

// Some sheets have an old uninterrupted hatch directly below a later
// door. Require three independent marks: an observed swing, a break on
// both visible edges of the wall, and two aligned jambs on each edge.
export function cutDrawnDoors(rect,doors,axes){
  const cuts=[]
  for(const [x,z,axis,l] of doors){
    if(l<.56||l>1.36)continue
    const k=1-axis,at=k?z:x,mid=k?x:z
    const near=axes[k].filter(([p])=>Math.abs(p-at)<.463)
    for(let i=rect.length-1;i>=0;i--){
      const box=rect[i],a=box[k],c=box[k+2]
      if(c-a<.053||c-a>.458||at<a-.055||at>c+.055||box[axis]>.172+mid-l*.5||box[axis+2]<mid+l*.5-.172)continue
      const span=p=>{
        const side=near.filter(([u])=>Math.abs(u-p)<.034)
        const lo=side.find(([_,v,w])=>Math.abs(w-mid+l*.5)<.072&&w-v>.104)?.[2]
        const hi=side.find(([_,v,w])=>Math.abs(v-mid-l*.5)<.072&&w-v>.104)?.[1]
        if(lo===undefined||hi===undefined||side.some(([_,v,w])=>v<mid-.187&&w>mid+.187))return
        return [lo,hi]
      }
      const first=span(a),last=span(c)
      if(!first||!last)continue
      const lo=(first[0]+last[0])*.5,hi=(first[1]+last[1])*.5
      const left=box.slice(),right=box.slice()
      left[axis+2]=Math.round(lo*100)/100
      right[axis]=Math.round(hi*100)/100
      rect.splice(i,1,...[left,right].filter(b=>b[axis+2]-b[axis]>.014))
      cuts.push([x,z,axis,l,box])
    }
  }
  return cuts
}

// Some stair-direction arrows have a filled V, exported as two little
// wall strips. Require both an almost symmetric outline and a separate
// long shaft along its bisector. A pair of real angled walls stays intact.
export function arrowBands(page,b,slants){
  const tr=placement(b),heads=[],strokes=[]
  for(const v of page.vectors){
    if(v.length<5||v.length>31)continue
    const p=tr(v,1)
    for(const [a,c] of [[p[0],p[1]],[p.at(-1),p.at(-2)]]){
      const x=c[0]-a[0],z=c[1]-a[1],d=Math.hypot(x,z)
      if(d>.427)strokes.push([a[0],a[1],x/d,z/d])
    }
    for(let i=1;i<p.length-1;i++){
      const [a,c]=p[i-1],[x,z]=p[i],[u,w]=p[i+1]
      const span=Math.hypot(u-a,w-c),dx=(u+a)*.5-x,dz=(w+c)*.5-z
      const h=Math.hypot(dx,dz)
      if(span<.166||span>.776||h<.044||h>.361||Math.abs(dx*(a-u)+dz*(c-w))>span*h*.1)continue
      if(h/span<.138||h/span>.78)continue
      heads.push({x,z,dx:dx/h,dz:dz/h,wings:[[a,c],[u,w]]})
    }
  }
  const used=new Set()
  for(const {x,z,dx,dz,wings} of heads){
    if(!strokes.some(([u,w,c,s])=>Math.hypot(u-x,w-z)<.078&&c*dx+s*dz>.984))continue
    const group=wings.map(([a,c])=>slants.find(([u,v,X,Z,r])=>r<.083&&
      Math.min(Math.hypot(u-x,v-z)+Math.hypot(X-a,Z-c),Math.hypot(X-x,Z-z)+Math.hypot(u-a,v-c))<.117))
    if(group[0]&&group[1]&&group[0]!==group[1])group.forEach(q=>used.add(q))
  }
  return used
}
