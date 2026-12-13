import {bounds,inRing,segments,lerp,local,winding} from '../src/geo.ts'
import {westmountPlace,westmountTrees} from './shops-westmount.mjs'
import {universityJunction} from './shops-junction.mjs'
import {backRow,MOM,DINE,YUN,YANG} from '../src/shops-plan.ts'

function lease(blocks,t,p,base,h,edges=t.doors.map((_,i)=>i)){
  if(winding(p)>0)throw Error('Reversed lease '+t.name)
  let b=blocks.find(q=>q.id===t.id)
  if(!b){b={id:t.id};blocks.push(b)}
  const entries=t.doors.map(([f],i)=>{
    const j=edges[i],a=p[j],b=p[(j+1)%p.length]
    return a.map((v,k)=>lerp(v,b[k],f))
  })
  Object.assign(b,{name:t.name,shop:t.name,kind:'retail',visit:true,levels:1,p,entries,base,h})
}
function retire(blocks,id){
  const i=blocks.findIndex(b=>b.id===id)
  if(i!==-1)blocks.splice(i,1)
}

// City footprint 10769. Thirteen evenly spaced rooftop units in the 2025
// and 2026 orthos set the demising lines. The front awning extends past
// the glass. The north end of the walk steps up after the paired gables.
export const foodCourt=(u,v)=>local(331.667,-309.362,.4967,u,v)
function universityNorth(blocks){
  const grid=i=>-39.493+i*6.114
  const front=8.864,back=-6.974
  retire(blocks,YANG)
  let i=0
  for(const t of backRow){
    const size=[MOM,DINE,YUN].includes(t.id)?2:1
    const a=grid(i),b=grid(i+size)
    const p=[[a,front]]
    if(t.id===YUN)p.push([grid(i+1),front])
    p.push([b,front],[b,back],[a,back])
    lease(blocks,t,p.map(([u,v])=>foodCourt(u,v)),i<7?8.384:9.158,4.281)
    i+=size
  }
}

export function surveyShops(blocks,shops,streets=[],areas=[]){
  universityNorth(blocks)
  universityJunction(blocks,lease)
  westmountPlace(blocks,lease,retire,areas)
  // Keep the name index, aerial label and walk-in room on the same lease.
  shops.length=0
  for(const {id,shop:name,p} of blocks){
    if(name)shops.push({id,name,p})
  }
}

// A party wall can separate two premises with very different floor levels.
// Cap the triangulated ground at its intersections with the lower slab. Inside
// each triangle the height is linear, so only its clipped vertices can peak.
// Project an excess onto the contributing grid nodes instead of lowering an
// entire pavement around a higher neighbouring doorway.
export function gradeShops(field,ix,layouts,trees=[]){
  westmountTrees(trees)
  // The southwest point of the Xiang canopy is a structural post.
  // Orthos show a clear pedestrian court and no planting at this peak.
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(Math.hypot(x-370,z+258)<.772)trees.splice(i,1)
  }
  for(const {b} of layouts){
    if(!b.shop||!b.visit)continue
    const {p}=b,limit=b.base-.032
    const [x0,z0,x1,z1]=bounds(p)
    for(let i=Math.ceil(x0/2);i<=x1/2;i++)for(let j=Math.ceil(z0/2);j<=z1/2;j++){
      const k=ix(i,j)
      if(field[k]>limit&&inRing(i*2,j*2,p))field[k]=limit
    }
    const cap=(x,z)=>{
      const i=Math.floor(x/2),j=Math.floor(z/2),s=x/2-i,t=z/2-j
      const [a,b,c]=s+t<=1?[1-s-t,s,t]:[s+t-1,1-t,1-s]
      const u=s+t<=1?ix(i,j):ix(i+1,j+1),v=ix(i+1,j),w=ix(i,j+1)
      const dy=(a*field[u]+b*field[v]+c*field[w]-limit)/(a*a+b*b+c*c)
      if(dy>0){field[u]-=dy*a;field[v]-=dy*b;field[w]-=dy*c}
    }
    for(const [[x,z],[u,v]] of segments(p,true)){
      cap(x,z)
      // Cell boundaries in both directions plus the shared diagonal.
      for(const [a,b] of [[x,u],[z,v],[x+z,u+v]]){
        for(let k=Math.floor(Math.min(a,b)/2)*2+2;k<Math.max(a,b);k+=2){
          const t=(k-a)/(b-a)
          cap(x+t*(u-x),z+t*(v-z))
        }
      }
    }
  }
}
