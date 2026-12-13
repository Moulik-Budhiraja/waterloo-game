import {mkvCentre,mkvHouses,mkvBase,mkvEntries,mkvEast,mkvNorth,mkvWorld,mkvLocal,landing} from '../src/city-mkv-plan.ts'
import {clamp,inRing,winding} from '../src/geo.ts'

const point=(u,v)=>mkvWorld(u,v).map(k=>+k.toFixed(3))
const path=q=>q.map(p=>point(...p))
const apron=(areas,p)=>areas.push({p:path(p),type:'paved',surface:'concrete'})
const close=(p,u,v,r=.74)=>p.some(q=>{const [x,z]=mkvLocal(...q);return Math.hypot(x-u,z-v)<r})

// The short ends of both residences extend over the common spaces. Preserve
// their upper outlines and make only the ground-level remainder solid. The
// long east landing formerly extended all the way through the entrance.
export function kingVillage(blocks,areas,streets){
  const hall=blocks.find(b=>b.id===mkvCentre),house=blocks.find(b=>b.id===mkvHouses)
  if(!hall||!house?.city||hall.visit)return
  const p=house.p,q=hall.p
  if(p.length!==107||q.length!==32)throw Error('Unexpected Mackenzie King outlines')
  // The courtyard ends of both blocks angle across the lobby roof.
  // Follow the 19.4 m plate back to the 8.7 m roof in the laser strips.
  p.splice(22,3,...path([[-41.86,5.35],[-42.27,.347],[-42.642,.265]]))
  p.splice(53,4,...path([[31.884,-1.421],[32.934,1.862],[34.279,4.47],[35.231,6.171]]))
  p.splice(61,3,...path([[51.396,4.264],[50.769,1.415],[49.963,1.415],[49.181,-5.613]]))
  const core=[...p.slice(0,6),...p.slice(25,53),...p.slice(64)]
  const outline=[
    ...path([[-23.81,-3.278],[-24.919,-6.862],[-27.969,-6.923],
      [-28.106,-4.514],[-31.573,-4.512],[-31.573,-.643]]),
    ...p.slice(23,26),...p.slice(5,23),...q.slice(8,18),...p.slice(57,65),
    p[52],...q.slice(24,28),...path([[-9.841,-2.898],[-13.346,-2.898],[-15.283,-3.279],[-22.914,-3.279]])
  ]
  if(winding(core)>0||winding(outline)>0)throw Error('Inverted Mackenzie King wing')
  house.base=mkvBase;house.h=14.241;house.levels=5
  house.city.stores={rings:[core],h:3.345,rows:[]}
  house.city.wall=0x996046
  delete house.ref
  delete hall.city
  Object.assign(hall,{p:outline,ref:'MKV',kind:'university',name:'Mackenzie King Village Community Centre',
    base:mkvBase,h:3.537,levels:1,visit:true,entries:path(mkvEntries)})
  for(const r of streets){
    if(r.type==='steps'&&close(r.p,59.69,.96)){
      r.p=path([[77.137,1.37],[71.342,1.37],[66.427,1.37],[59.691,1.37],[58.418,-.508],[49.79,-.507]])
      r.w=3.52
    }else if(r.type==='steps'&&close(r.p,-11.589,-.71)){
      r.p=path([[-11.538,-12.563],[-11.538,-2.895]])
      r.w=2.261
    }else if(r.type==='foot'&&close(r.p,-56.06,1.71)&&close(r.p,-80.72,2.3)){
      r.p[0]=point(-54.96,2.077)
    }else if(r.type==='foot'&&close(r.p,66.37,-5.69)){
      r.p=path([[66.559,1.14],[66.37,-3.904],[50.197,-3.904]])
    }
  }
  apron(areas,[[48.316,-5.642],[67.87,-5.642],[67.87,-1.886],[74.41,-1.886],[78.16,4.92],
    [62.178,4.92],[62.154,7.39],[55.05,7.39],[55.05,4.96],[48.288,4.96]])
  apron(areas,[[-63.122,-.143],[-54.885,-.143],[-54.885,4.603],[-63.122,4.603]])
}

export function kingGrade(field,ix,layouts,trees){
  const centre=layouts.find(l=>l.b.id===mkvCentre&&l.b.visit)
  if(!centre)return
  const e=mkvEast,n=mkvNorth
  for(let i=-455;i< -378;i++)for(let j=-79;j< -47;j++){
    const k=ix(i,j),[u,v]=mkvLocal(i*2,j*2)
    const set=(h,d=0,fall=2)=>{
      const t=clamp(1-d/fall,0,1)
      field[k]+=(h-field[k])*t*t*(3-2*t)
    }
    // Stairs have a separate walking surface. Bury the coarse two-metre
    // mesh beneath the treads without lowering the hill on either side.
    if(inRing(i*2,j*2,centre.b.p))set(mkvBase-.228)
    set(5.044,Math.max(-55.84-u,u-40.51,-3.89-v,v-6.91),2.73)
    set(5.037,Math.max(-57.453-u,u+40.71,-4.166-v,v-12.378),3.42)
    set(5.043,Math.max(-63.334-u,u+54.083,-.918-v,v-4.714),2.36)
    if(u<35){
      set(8.264,Math.max(-38.91-u,u-26.64,-14.47-v,v+6.244),2.438)
      set(landing(-v,n)-.034-.272*clamp((v+12.151)/1.242,0,1),Math.max(Math.abs(u-n.x)-2.422,-12.4-v,v+.712),1.506)
      if(v< -10.354)set(n.top-.026,Math.max(Math.abs(u-n.x)-3.166,-14.293-v),2.493)
    }
    if(u<39)continue
    set(7.844,Math.max(51-u,u-68,-11-v,v+7.263),2.804)
    set(6.322,Math.max(48.25-u,u-67.06,-5.78-v,v+2.153),2.787)
    set(landing(u,e)-.031-.26*clamp((72.749-u)/1.803,0,1),Math.max(48.32-u,u-72.636,e.left-1.72-v,v-e.right-1.52),2.119)
    set(5.078,Math.max(40.33-u,u-60.206,5.182-v,v-11.046),2.587)
    if(u>70.418)set(e.top-.029,Math.max(u-74.981,-3.915-v,v-6.78),3.115)
    if(v>2.872&&u<62.313)set(e.low-.027,Math.max(52.31-u,v-7.98),2.489)
  }
  // The stair axes pass diagonally through the two-metre terrain cells.
  // At the change of slope the lower tread can lie above its nearest
  // grid vertices but below their interpolated triangle. Trim only the
  // offending triangle in proportion to each vertex's contribution.
  function below(u,v,h){
    const [x,z]=mkvWorld(u,v),i=Math.floor(x/2),j=Math.floor(z/2)
    const a=x/2-i,b=z/2-j
    const weights=a+b<=1?[[ix(i,j),1-a-b],[ix(i+1,j),a],[ix(i,j+1),b]]:
      [[ix(i+1,j+1),a+b-1],[ix(i+1,j),1-b],[ix(i,j+1),1-a]]
    const excess=weights.reduce((d,[k,t])=>d+t*field[k],.026-h)
    if(excess<=0)return
    const amt=excess/weights.reduce((v,[,t])=>v+t*t,0)
    for(const [k,t] of weights)field[k]-=amt*t
  }
  for(const [s,start,end,left,right] of [[e,49,72.13,e.left,e.right],[n,2.917,12,-n.half,n.half]]){
    for(let d=start;d<end;d+=.08){
      const h=landing(d,s)
      for(let v=left;v<right;v+=.122){
        const y=h-(d>s.first&&d<s.pause||d>s.resume&&d<s.end?.085:0)
        if(s===e)below(d,v,y)
        else below(n.x+v,-d,y)
      }
    }
  }
  for(let i=trees.length-1;i>=0;i--){
    const [u,v]=mkvLocal(trees[i][0],trees[i][1])
    if(u>47.79&&u<74&&v> -6.348&&v<5.599||u> -14.2&&u< -8.74&&v> -13&&v< -2.6)trees.splice(i,1)
  }
}
