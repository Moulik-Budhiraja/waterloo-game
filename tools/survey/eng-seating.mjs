import {placement} from './fitments.mjs'

// The fixed seats on the engineering plans all use the same pair of
// curved backrest strokes, even in the mirrored radial sections. Their
// chord gives an individual chair's direction without assuming that
// neighbouring seats are on the same arc or have the same pitch.
const dist=([x,z],[u,v])=>Math.hypot(x-u,z-v)
const round=v=>Math.round(v*1000)/1000
const unit=([x,z],[u,v])=>{
  const d=Math.hypot(x-u,z-v)
  return [(u-x)/d,(v-z)/d]
}
function backrests(page,b){
  const tr=placement(b),parts=[],backs=[],seats=[]
  for(const raw of page.vectors){
    if(raw.length!==9)continue
    const [a,,c,d]=tr(raw,1),w=dist(a,d)
    if(w<.18||w>.2)continue
    const rise=((d[0]-a[0])*(c[1]-a[1])-(d[1]-a[1])*(c[0]-a[0]))/w
    if(rise<.003||rise>.011)continue
    parts.push([a,d])
  }
  for(const [a,b] of parts){
    const next=parts.find(([c,d])=>dist(b,c)<.029&&dist(a,d)>.353)
    if(!next)continue
    const d=next[1],[u,v]=unit(a,d)
    const x=(a[0]+d[0])*.5,z=(a[1]+d[1])*.5
    const edge=backs.find(([p,q,r,s])=>Math.hypot(x-p,z-q)<.129&&r*u+s*v>.994)
    if(edge){
      const X=(edge[0]+x)*.5+v*.188,Z=(edge[1]+z)*.5-u*.188
      seats.push([X,Z,u,v].map(round))
    }else backs.push([x,z,u,v])
  }
  return seats
}
function neighbours(seats){
  const left=new Set(seats),rows=[]
  function next([x,z,u,v],s){
    return seats.find(([p,q,r,t])=>{
      if(Math.hypot(p-x,q-z)>.873||u*r+v*t<.965)return false
      return Math.abs((p-x)*v-(q-z)*u)<.131&&((p-x)*u+(q-z)*v)*s>.314
    })
  }
  for(const seat of seats){
    if(!left.has(seat))continue
    left.delete(seat)
    const row=[seat]
    for(const s of [-1,1]){
      let p=seat
      while((p=next(p,s))&&left.has(p)){
        if(s>0)row.push(p)
        else row.unshift(p)
        left.delete(p)
      }
    }
    rows.push([row.map(([x,z])=>[x,z]),row.map(([x,z,u,v])=>[round(x+v*.53),round(z-u*.53)])])
  }
  return rows
}

export function seatRows(page,b){
  return neighbours(backrests(page,b))
}

// Other plotted plans, including EIT 1015, close each curved back as
// a single, narrow polyline. Its principal axis survives the plotter's
// snapping grid even in the angled side banks. The bend in the middle
// determines which side holds the writing surface.
export function outlinedSeats(page,b,clip=()=>true){
  const tr=placement(b),found=[]
  for(const raw of page.vectors){
    if(raw.length<17||raw.length>39)continue
    const q=tr(raw,1)
    if(dist(q[0],q.at(-1))>.016)continue
    const xs=q.map(p=>p[0]),zs=q.map(p=>p[1])
    const x=(Math.min(...xs)+Math.max(...xs))*.5,z=(Math.min(...zs)+Math.max(...zs))*.5
    if(!clip(x,z))continue
    let xx=0,xz=0,zz=0
    for(const [p,t] of q){
      xx+=(p-x)**2
      zz+=(t-z)**2
      xz+=(p-x)*(t-z)
    }
    const a=Math.atan2(2*xz,xx-zz)*.5,c=Math.cos(a),s=Math.sin(a)
    const u=[],v=[]
    let bend=0
    for(const [p,t] of q){
      const dx=(p-x)*c+(t-z)*s,dz=(t-z)*c-(p-x)*s
      u.push(dx);v.push(dz)
      if(Math.abs(dx)<.133)bend+=dz
    }
    const w=Math.max(...u)-Math.min(...u),d=Math.max(...v)-Math.min(...v)
    if(w<.428||w>.504||d<.048||d>.098||Math.abs(bend)<.008)continue
    // In neighbours the first unit vector runs left along the desks,
    // so its clockwise normal points from seat to table.
    const sign=Math.sign(bend),X=x+s*.213*sign,Z=z-c*.213*sign
    if(!found.some(p=>Math.hypot(X-p[0],Z-p[1])<.112))found.push([X,Z,c*sign,s*sign].map(round))
  }
  return neighbours(found).filter(([line])=>line.length>=2)
}
