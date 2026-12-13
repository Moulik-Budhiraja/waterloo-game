// Ground-level passes that also have occupied floor area overhead.
// Centrelines are the mapped building_passage ways. Widths are registered
// to aerials and, for 130 Columbia, the tenant plan submitted to the City.
import {local,segments,boxRing,winding,clamp} from '../src/geo.ts'
import {passageFrame,iconColumns,iconPier,iconPortal,iconPierSize} from '../src/city-passages.ts'

const specs=[
  [553423731,[245.03,-673.92],[264.17,-684.29],iconPortal,4.16,52.83],
  [693974822,[374,-896.86],[365.14,-914.46],4.084,4.8,-24.76],
  [741767828,[639.56,-803.68],[644.75,-806.45],2.559,3.19,8.91],
  [741767829,[591.42,-896.97],[597.77,-900.14],2.651,3.26,5.92]
]
const round=n=>+n.toFixed(2),point=p=>p.map(round)
function clip(ring,uv,s,half){
  const p=[]
  let a=ring.at(-1),u=uv(a)[1]*s-half
  for(const b of ring){
    const v=uv(b)[1]*s-half
    if(v*u<0)p.push(point([a[0]+(b[0]-a[0])*u/(u-v),a[1]+(b[1]-a[1])*u/(u-v)]))
    if(v>=0)p.push(b)
    a=b;u=v
  }
  return p
}
function streetFace(b,uv,v){
  let front,best=Infinity
  for(const [a,c,d,angle] of segments(b.p,true)){
    const [x0,z0]=uv(a),[x1,z1]=uv(c)
    if(d<2.42||Math.abs(z1-z0)<d*.966)continue
    const t=clamp((v-z0)/(z1-z0),1.21/d,1-1.21/d)
    const deviation=Math.abs(z0+(z1-z0)*t-v)+Math.abs(x0+(x1-x0)*t)*.6
    if(deviation<best){best=deviation;front=point(local(...a,angle,d*t,0))}
  }
  return front
}

export function passages(blocks,streets,plan,props=[]){
  for(const [id,a,b,half,h,v] of specs){
    const block=blocks?.find(q=>q.id===id)
    if(!block?.city||block.lifted||block.visit)continue
    const p=[a,b],{at,uv,yaw,length}=passageFrame(p),icon=id===553423731,hub=id===693974822
    const rings=[-1,1].map(s=>clip(block.p,uv,s,half))
    const removed=Math.abs(winding(block.p))-rings.reduce((sum,q)=>sum+Math.abs(winding(q)),0)
    // A future footprint with another wing parallel to this one must
    // not be clipped a second time by the same axis.
    if(Math.abs(removed-2*length*half)>.866)throw Error('Check ground passage at '+id)
    if(icon)for(const u of iconColumns(length))for(const side of [-1,1])
      rings.push(boxRing(...at(u,side*iconPier),iconPierSize,iconPierSize,yaw).map(point))
    block.city.ground={p,rings,half,h}
    block.city.front=streetFace(block,uv,v)
    if(icon){
      // The whole frontage is paved to the public sidewalk. Keep the
      // driving surface and the broad walk on each side distinct.
      const patch=(p,surface)=>plan.patches.push({surface,p:p.map(([u,v])=>point(at(u,v)))})
      patch([[-13.56,-64.82],[.61,-64.82],[.61,-half],[22.31,-half],[22.31,half],[.61,half],[.61,63.56],[-13.56,63.56]],'concrete')
      patch([[-14.57,-3.196],[24.16,-3.196],[24.16,3.196],[-14.57,3.196]],'parking')
      // The two bicycle aisles on the south apron run between planters.
      // Their mapped points are on the through path, 2.6 m too far west.
      for(const item of props){
        if(item[2]!=='rack')continue
        const [u,v]=uv(item)
        if(u<-12||u>-10||v<28||v>38)continue
        ;[item[0],item[1]]=point(at(-8.328,v))
      }
      for(const v of [-12.865,13.07])
        props.push([...point(at(-8.568,v)),'rack',round(yaw-Math.PI/2)])
    }
    const w=icon?6.392:hub?4.96:3.823
    streets.push({p,type:hub?'foot':'service',surface:hub?'concrete':'asphalt',w})
  }
}
