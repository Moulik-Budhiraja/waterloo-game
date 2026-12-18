import {insideWorld,distSq,local,segments} from '../src/geo.ts'

export function extendTraffic(drives){
  // Carry outgoing traffic past the draw distance. Keep stop bars and all
  // transfers measured along their original lane when lengthening the start.
  for(const [i,lane] of drives.entries()){
    const {p}=lane
    if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<.1)continue
    for(const start of [true,false]){
      const a=start?p[0]:p.at(-1),b=start?p[1]:p.at(-2)
      if(lane[start?'from':'next']||!insideWorld(...a,-135))continue
      const d=Math.hypot(a[0]-b[0],a[1]-b[1])
      let q
      for(let s=5;s<=250;s+=5){
        q=a.map((v,k)=>+(v+s*(v-b[k])/d).toFixed(2))
        if(!insideWorld(...q,-148))break
      }
      if(!start)p.push(q)
      else{
        const shift=Math.hypot(a[0]-q[0],a[1]-q[1])
        p.unshift(q)
        for(const stop of lane.stops)stop[0]+=shift
        for(const r of drives)for(const link of [r.from,r.next])if(link?.to===i)link.s+=shift
      }
    }
  }
}

export function sweepGraham({drives,streets,streetPlan}){
  // Wes Graham Way has two concentric lanes. The imported single centre
  // stroke is narrower than both wheel tracks. Widen it to the swept lanes.
  const graham=([x,z])=>Math.hypot(x+640.35,z+1110.24)
  const lanes=drives.filter(l=>l.name==='Hagey Boulevard').map(l=>l.p.filter(p=>graham(p)<72||p[1]<-1150))
  for(const p of lanes){
    // Carry the asphalt past the front bumper at the final drive station.
    const start=p[0][1]<p.at(-1)[1],a=start?p[0]:p.at(-1),b=start?p[1]:p.at(-2)
    const d=Math.hypot(a[0]-b[0],a[1]-b[1])
    const tip=a.map((v,i)=>+(v+5*(v-b[i])/d).toFixed(2))
    if(start)p.unshift(tip)
    else p.push(tip)
    streets.push({p,w:3.99,type:'road',surface:'asphalt',name:'Hagey Boulevard'})
  }
  const tracks=lanes.flatMap(p=>[...segments(p)])
  const curbClear=p=>!tracks.some(([a,b])=>distSq(...p,a,b)<1.83**2)
  streetPlan.curbs=streetPlan.curbs.flatMap(p=>{
    if(!p.some(q=>graham(q)<75))return [p]
    const kept=[]
    let path=[]
    for(const [a,b,d,yaw] of segments(p)){
      const n=Math.ceil(d/.3)
      for(let i=0;i<n;i++){
        const q=local(...a,yaw,d*i/n,0)
        if(curbClear(q))path.push(q)
        else{if(path.length>1)kept.push(path);path=[]}
      }
    }
    if(curbClear(p.at(-1)))path.push(p.at(-1))
    if(path.length>1)kept.push(path)
    return kept
  })
}

// Waterloo spring 2026, archive layer 44. The 54 m grass core is surrounded
// by a mountable apron, then two lanes with no continuous dividing stripe.
export function grahamIsland(plan){
  const point=(x,z)=>[+(x-640.35).toFixed(2),+(z-1110.24).toFixed(2)]
  const arc=(r,a=0,b=2*Math.PI,n=128)=>Array.from({length:n+1},(_,i)=>{
    const t=a+(b-a)*i/n
    return point(r*Math.cos(t),r*Math.sin(t))
  })
  // Replace fragments of the imported centreline curb inside the rotary.
  plan.curbs=plan.curbs.filter(p=>!p.every(([x,z])=>Math.hypot(x+640.35,z+1110.24)<56))
  // Flared mouths from the aerial, in metres relative to the island.
  // Each pair leaves a separate triangular pedestrian refuge.
  for(const outline of [
    [[-39,-10],[-35,-19],[-33,-29],[-33,-42],[-36,-56],[-41,-66],[-35,-69],[-29,-58],[-26,-46],[-25,-30],[-24,-23]],
    [[-23,-28],[-6,-39],[-17,-46],[-23,-59],[-29,-71],[-23,-74],[-17,-64],[-9,-53],[1,-44],[12,-38],[14,-32]],
    [[9,-36],[24,-33],[41,-32],[55,-34],[70,-38],[72,-32],[55,-28],[42,-26],[31,-25],[24,-22]],
    [[28,-9],[41,-15],[52,-24],[69,-36],[72,-32],[57,-17.6],[47,-6.6],[39,3],[36,10]],
    [[38,4],[37,15],[34,28],[34,43],[38,54],[31,56],[27,43],[25,31],[22,25]],
    [[5,34],[8,41],[16,47],[25,59],[19,64],[10,53],[2,46],[-8,40],[-20,36],[-14,30]],
    [[-9,35],[-20,33],[-35,33],[-48,35],[-56,36],[-69,39],[-72,33],[-53,28],[-42,26],[-31,26],[-25,22]],
    [[-32,13],[-44,15],[-55,24],[-70,36],[-73,32],[-58,18],[-47,7],[-39,-4],[-34,-13]]
  ])plan.patches.push({surface:'parking',p:outline.map(([x,z])=>point(x,z))})
  for(const [r,surface] of [[39,'parking'],[30.45,'concrete'],[26.95,'grass']])
    plan.patches.push({p:arc(r).slice(0,-1),surface})
  plan.curbs.push(arc(26.95).reverse(),arc(30.45).reverse())
  // Return the curb around the nose of each refuge, leaving a flat
  // crossing through the middle. Keep the paved path through the west leg.
  for(const [a,b] of [[-2.22,-1.77],[-.67,-.24],[.94,1.29],[2.46,2.79]])
    plan.curbs.push(arc(39,a,b,14))
  for(const outline of [
    [[-38.5,9],[-46,16],[-42,25],[-31,25],[-35,19]],
    [[-48,18],[-56,27],[-44,25]]
  ])plan.patches.push({p:outline.map(([x,z])=>point(x,z)),surface:'grass'})
  plan.paint.push({p:arc(30.78),w:.13,kind:'white'})
  for(const a of [-1.06,.52,2.08,3.65])
    plan.paint.push({p:arc(38.42,a,a+.29,10),w:.14,kind:'white',dash:[.85,.78,0]})

  // The final generated south approach dash would touch a yield tip.
  // End at the preceding gap without rephasing the rest of the lane.
  const divider=plan.paint.find(l=>l.kind==='white'&&l.w===.121&&l.dash&&
    Math.hypot(l.p.at(-1)[0]+608.7,l.p.at(-1)[1]+1060.68)<.05)
  if(divider)divider.p.pop()

  // First and last triangle centres (metres), count and upstream side,
  // entry then exit clockwise from north. Layer 43 confirms worn tips.
  // Compress the east exit pitch slightly to clear the surveyed gutter.
  for(const [x,z,u,v,n,side] of [
    [-34.1,-48,-29.8,-49.3,6,1],[-8.3,-41.6,-4.9,-45.8,7,-1],
    [48.1,-31.7,48.8,-28.1,5,1],[41.6,-9.7,45.55,-7.16,7,-1],
    [30,50.1,34.3,48.7,6,-1],[5.5,47.1,9,42.9,7,1],
    [-49.1,28.9,-48.5,32.5,5,-1],[-45.7,7.3,-41.2,10.4,7,1]
  ]){
    const d=Math.hypot(u-x,v-z),dx=side*(u-x)/d,dz=side*(v-z)/d
    for(let i=0;i<n;i++){
      const t=i/(n-1),a=x+t*(u-x),b=z+t*(v-z)
      const p=[[.52,0],[-.26,-.29],[-.26,.29]].map(([h,w])=>point(a+h*dz+w*dx,b-h*dx+w*dz))
      plan.paint.push({p,w:.58,kind:'yield'})
    }
  }

  // Split crossings on the four approaches. The southeast Wes Graham
  // crossing is already supplied by the surveyed street detail.
  for(const [x,z,u,v] of [
    [-32.8,-40.7,-26.1,-41.6],[-16.3,-46.8,-9,-52.4],
    [40.9,-31.9,41.6,-26.1],[26.3,42.9,33.6,41.4],
    [10.4,52.2,16.2,47.4],[-52.1,13.8,-46.7,17.3],[-41.7,26.9,-40.9,32.2]
  ]){
    const d=Math.hypot(u-x,v-z),n=Math.round(d/1.12)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const p=[-1.46,1.46].map(h=>point(x+t*(u-x)-h*(v-z)/d,z+t*(v-z)+h*(u-x)/d))
      plan.paint.push({p,w:.52,kind:'cross'})
    }
  }
}
