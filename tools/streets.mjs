// Build the asphalt edges, islands, paint, traffic controls and paths for
// vehicles from the same stationing. A divided street in OSM consists of two
// one-way ways. Neither one should get its own double-yellow centre line.
import {clamp,lerp,local,midpoint} from '../src/geo.ts'
import {apron as lesterApron} from './world/findings/lester-north-crossing/survey.mjs'
import {profiles,stopLines} from './streets-profile.mjs'
import {surveyGuide} from './streets-survey.mjs'
import {extendTraffic,sweepGraham,grahamIsland} from './streets-graham.mjs'
import {connectDrives} from './streets-drives.mjs'
import {circles} from './streets-junctions.mjs'
import parkingBanks from './streets-parking.json' with {type:'json'}
import crosswalks from './streets-crossings.json' with {type:'json'}
import periods from './streets-dashes.json' with {type:'json'}
import {details,lotCurbs,drivewayCuts} from './streets-detail.mjs'
import {parkingObjects} from './streets-lot-details.mjs'
import {courtPaving} from './city-courts.mjs'
import {cityAccess} from './city-access.mjs'
import {passages} from './city-passages.mjs'
import {forecourtParking} from './city-retail.mjs'
import {lotASurface,prepareLotA} from './city-lot-a.mjs'
import {ringBays} from './streets-ring.mjs'
import {stationStops} from './streets-stops.mjs'
import {streetPoles} from './streets-power.mjs'
import {universityTracks,approachStops} from './streets-cycle.mjs'

const round=v=>Math.round(v*100)/100,angle=v=>Math.round(v*10000)/10000
const pt=p=>p.map(round),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const sides=[-1,1]
const inSpan=(s,list=[])=>list.some(([a,b])=>s>=a&&s<=b)

function spans(start,end,remove=[]){
  const out=[]
  for(const [a,b] of remove.slice().sort((a,b)=>a[0]-b[0])){
    if(b<=start||a>=end)continue
    if(a>start+.06)out.push([start,a])
    start=Math.max(start,b)
  }
  if(end>start+.06)out.push([start,end])
  return out
}
function samples(a,b,steps=4,knots=[]){
  const n=Math.ceil((b-a)/steps),out=[a]
  for(let i=1;i<n;i++)out.push(lerp(a,b,i/n))
  for(const s of knots)if(s>a&&s<b)out.push(s)
  return out.concat(b).sort((a,b)=>a-b).filter((s,i,p)=>!i||s>p[i-1]+.001)
}
export function sectionAt(list,s){
  const i=list.findIndex(v=>s<=v[0])
  if(i<0)return list.at(-1)
  if(!i)return list[0]
  const a=list[i-1],b=list[i],f=(s-a[0])/(b[0]-a[0])
  return a.map((v,j)=>lerp(v,b[j],f))
}
export function corridor(key){
  const road=profiles[key],guide=surveyGuide(key),{start,end}=guide
  const look=s=>sectionAt(road.sections,s)
  const edge=(s,side)=>look(s)[side<0?1:6],inner=(s,side)=>look(s)[side<0?3:4],ref=(s,side)=>look(s)[side<0?2:5]
  const forward=(s,side)=>guide.frame(s).yaw+(side<0?Math.PI:0)
  const pos=(s,v)=>pt(guide.at(s,v))
  const mid=s=>(inner(s,-1)+inner(s,1))/2
  const separators=(s,side)=>(road.cycle||[]).find(([a,b,,,,only])=>s>=a&&s<=b&&(!only||only===side))
  const width=(s,side)=>{
    const specification=separators(s,side)
    return (specification?.[2]||0)+(specification?.[3]||0)
  }
  const lane=(s,side,i)=>{
    let v=side*ref(s,side)
    const paired=road.through===2&&!inSpan(s,road.single?.[side])
    if(paired)v+=(i-.5)*road.width
    // Ease out into a widening, or away from a new bike buffer, over
    // several car lengths. Its painted endpoint is an abrupt step in width.
    let reserve=0
    for(const [a,b,w,buffer=0,,only] of road.cycle||[]){
      if(only&&only!==side)continue
      reserve=Math.max(reserve,w+buffer-Math.max(0,a-s,s-b)*.101)
    }
    const min=side*inner(s,side)+1.38,max=side*edge(s,side)-1.41-reserve
    return side*clamp(v,min+(paired&&i===1?2.77:0),max-(paired&&i===0?2.77:0))
  }
  return {road,guide,start,end,look,edge,inner,mid,ref,forward,pos,lane,width}
}

function addPaint(plan,p,w,kind='white',dash){
  if(p.length<2||p.length===2&&dist(p[0],p[1])<.055)return
  if(kind==='white'&&dash?.[0]>=2.96)dash=periods[p[0].join(',')]??dash
  plan.paint.push({p,w,kind,dash})
}
function zebra(plan,a,b,yaw,style='ladder',name){
  const length=dist(a,b),width=style==='lines'?2.58:3.14
  if(length<1.5)return
  const centre=midpoint([a,b]),id=name||'local/'+centre.map(Math.round).join('/')
  plan.survey?.push({id,a,b,yaw,style})
  if(crosswalks[id]){
    const fit=crosswalks[id],point=(u,v)=>pt(local(...centre,yaw,u,v))
    const line=(u,h,l,r,w,kind,dash)=>addPaint(plan,[point(u+h*l,l),point(u+h*r,r)],w,kind,dash)
    if(fit.rows){
      const {rows,u,skew,slope,length,ink}=fit
      for(const v of rows){
        const p=sides.map(i=>point(u+skew*v+i*length/2,v+i*slope*length/2))
        addPaint(plan,p,ink,fit.worn?'worn':'cross')
      }
    }
    for(const [u,h,l,r,w] of fit.lines||[])for(const side of sides)line(u+side*w/2,h,l,r,.153)
    for(const [u,h,l,r,w,green] of fit.ride||[]){
      if(green)line(u,h,l,r,w,'green')
      for(const side of sides)line(u+side*w/2,h,l,r,green?.152:.354,'cross',[green?.924:.377,green?1.076:.489,0])
    }
    if(fit.hatch){
      const [u,h,l,r,w]=fit.hatch
      for(const i of sides)line(u+i*w/2,h,l,r,.108,'yellow')
      for(let v=l+.21;v<r-.79;v+=1.19){
        const a=point(u+h*v+w/2,v),b=point(u+h*(v+.736)-w/2,v+.736)
        addPaint(plan,[a,b],.107,'yellow')
      }
    }
    if(fit.rainbow){
      const [u,h,l,r,w]=fit.rainbow
      for(let i=0;i<6;i++)line(u+w*(i-2.5)/6,h,l,r,w/6+.004,'pride'+i)
    }
    if(fit.brick){
      const [u,h,l,r,w]=fit.brick
      const p=[l,r].flatMap((v,j)=>sides.map(i=>point(u+h*v+(j?-i:i)*w/2,v)))
      plan.patches.push({p,surface:'paved'})
    }
    return
  }
  const at=(p,d)=>pt(local(...p,yaw,d,0))
  if(style!=='ladder'){
    for(const sign of sides)addPaint(plan,[at(a,sign*width/2),at(b,sign*width/2)],.154)
  }
  if(style==='lines'||style==='green')return
  const count=Math.max(2,Math.round(length/.913))
  for(let i=0;i<count;i++){
    const p=a.map((v,j)=>lerp(v,b[j],(i+.5)/count))
    addPaint(plan,[at(p,-width/2+.04),at(p,width/2-.04)],.399)
  }
}

function reconstructRoad(key,streets,plan,drives){
  const c=corridor(key),{road,guide,start:begin,end,edge,inner,mid,ref,forward,pos,lane,width}=c
  const {sections,name,through,speed,signals=[],rail=[],stops=[],crossings=[],sideRoads=[],cycle=[],shared=[],bays=[]}=road
  const knots=sections.map(row=>row[0])
  const grid=(a,b,step=4)=>samples(a,b,step,knots)
  const strip=(a,b,offset,step)=>grid(a,b,step).map(s=>pos(s,offset(s)))
  const shape=(a,b,l,r)=>strip(a,b,l).concat(strip(a,b,r).reverse())
  const paint=(a,b,offset,w=.12,kind='white',dash)=>{
    if(b>a+.06)addPaint(plan,strip(a,b,offset),w,kind,dash&&[dash[0],dash[1],round(((a%(dash[0]+dash[1]))+dash[0]+dash[1])%(dash[0]+dash[1]))])
  }
  const post=(s,v,side,kind,text)=>plan.posts.push([...pos(s,v),angle(forward(s,side)),kind,text])
  const symbol=(s,v,side,kind)=>plan.symbols.push([...pos(s,v),angle(forward(s,side)),kind])
  const signalGaps=signals.map(([a,b])=>[a,b]),gaps=[...signalGaps,...rail]
  const breaks=[...gaps,...(road.unpainted||[]),...crossings.map(([s])=>[s-2.12,s+2.12]),...stops.map(([s,side])=>side===1?[s,s+9]:[s-9,s])]
  // A pedestrian refuge can extend beyond a stop bar.
  const centreBreaks=[...breaks.map(pair=>road.medianGap?.[pair[0]]||pair),...(road.openings||[])]
  const curbGaps=side=>[...gaps,...sideRoads.filter(([i])=>i===side).map(([,a,b])=>[a,b]),...crossings.map(([s])=>[s-1.9,s+1.9])]
  const segments=samples(begin,end,53,(road.rename||[]).flatMap(([a,b])=>[a,b]))
  for(let k=1;k<segments.length;k++){
    const a=segments[k-1],b=segments[k],s=(a+b)/2
    const title=road.rename?.find(([i,j])=>s>=i&&s<=j)?.[2]||name
    const l=s=>edge(s,-1),r=s=>edge(s,1)
    // Adjacent antialiased fills need a one-pixel overlap to avoid a pale
    // transverse seam in the colour mask and in the footstep classifier.
    const outline=shape(Math.max(begin,a-.19),Math.min(end,b+.19),l,r)
    streets.push({type:'road',name:title,surface:'asphalt',w:round(r(s)-l(s)),p:strip(a,b,s=>(l(s)+r(s))/2,7),outline})
  }

  // Where asphalt is separated physically, give the noses a rounded return.
  // Inner and outer curb paths always have the gutter on their left.
  const transitions=[]
  for(let k=1;k<sections.length;k++){
    const a=sections[k-1],b=sections[k]
    const w0=a[4]-a[3],w1=b[4]-b[3]
    if((w0-.47)*(w1-.47)<0)transitions.push(lerp(a[0],b[0],(.47-w0)/(w1-w0)))
  }
  for(const [l,r] of spans(begin,end,[...centreBreaks,...shared])){
    const ends=[l,...transitions.filter(s=>s>l&&s<r),r]
    for(let i=1;i<ends.length;i++){
      const a=ends[i-1],b=ends[i],m=(a+b)*.5
      if(inner(m,1)-inner(m,-1)<.47){
        if(!road.unmarked)paint(a,b,mid,key==='ring'?.119:.14,'yellow')
        continue
      }
      if(b-a<2)continue
      const start=a+.15,finish=b-.15
      const radius=s=>Math.min((inner(s,1)-inner(s,-1))*.46,1.55,(finish-start)/3)
      const u=start+radius(start),v=finish-radius(finish)
      const nose=(s,side)=>Array.from({length:9},(_,i)=>{
        const theta=i*Math.PI/8
        const h=(inner(s,1)-inner(s,-1))*.5
        return pos(s+side*radius(s)*Math.sin(theta),mid(s)+side*h*Math.cos(theta))
      })
      const left=strip(u,v,s=>inner(s,-1)),right=strip(u,v,s=>inner(s,1)).reverse()
      const outline=left.concat(nose(v,1).reverse().slice(1,-1),right,nose(u,-1).reverse().slice(1,-1))
      plan.patches.push({p:outline,surface:inner(m,1)-inner(m,-1)>3.8?'grass':'concrete'})
      plan.curbs.push([...outline,outline[0]])
      if(finish-start>21)for(const side of sides){
        const s=side>0?u+.51:v-.51
        if(s>begin+4&&s<end-4&&inner(s,1)-inner(s,-1)>1.2)post(s,mid(s),side,'keep')
      }
    }
  }
  for(const [a,b] of shared)for(const side of sides){
    paint(a,b,s=>inner(s,side),.126,'yellow')
    paint(a,b,s=>inner(s,side)-side*.251,.118,'yellow',[3.15,5.89])
  }
  for(const side of sides){
    const openings=curbGaps(side)
    const laybys=bays.filter(([i])=>i===side&&key==='ring').map(([,a,b])=>[a,b])
    for(const [a,b] of spans(begin,end,[...openings,...laybys])){
      const path=strip(a,b,s=>edge(s,side))
      plan.curbs.push(side===1?path:path.reverse())
    }
    // One-way portions can have a different number of through lanes
    // from the two-way approaches to the same intersection.
    const runs=road.runs?.[side]
    const active=s=>!runs||runs.some(([l,r])=>s>=l&&s<=r)
    const invisible=road.single?.[side]||[]
    if(through===2)for(const [a,b] of spans(begin,end,[...breaks,...invisible])){
      if(!active((a+b)*.5))continue
      const nearStop=signals.some(([u,v])=>Math.abs((side===1?b-u:a-v))<.01)
      const amount=nearStop?Math.min(b-a,21):0
      const lo=side===1?a:a+amount,hi=side===1?b-amount:b
      paint(lo,hi,s=>ref(s,side),.121,'white',[3.05,5.96])
      paint(a,lo,s=>ref(s,side));paint(hi,b,s=>ref(s,side))
    }
    for(const [l,r,w,buffer,mode,only] of cycle){
      if(only&&only!==side)continue
      const line=s=>mode==='merge'?ref(s,side)+side*road.width:edge(s,side)-side*w
      const cuts=[...gaps,...crossings.map(([s])=>[s-1.87,s+1.87])]
      for(const [a,b] of spans(Math.max(begin,l),Math.min(end,r),cuts)){
        for(const [i,j] of spans(a,b,openings)){
          if(mode==='merge'){
            for(const d of [0,w])paint(i,j,s=>line(s)+d*side,.123,'cycle',[1.18,1.361])
          }else paint(i,j,line,.128,'cycle')
          if(buffer)paint(i,j,s=>line(s)-side*buffer,.109,'cycle')
          if(mode==='protected')for(let s=i+1.29;s<j-1.2;s+=4.27){
            addPaint(plan,[pos(s,line(s)),pos(s+1.33,line(s+1.33)-side*buffer)],.113)
          }
        }
        for(const [lo,hi] of openings){
          const i=Math.max(lo,a),j=Math.min(hi,b)
          if(j-i>.5){
            paint(i,j,line,.128,'cycle',[1.14,1.37])
            if(mode==='protected')paint(i,j,s=>line(s)+side*w/2,w,'green')
          }
        }
        if(mode==='shoulder')continue
        for(let s=side===1?b-9.8:a+9.8;s>a+2&&s<b-2;s-=side*105){
          if(!inSpan(s,openings))symbol(s,line(s)+side*(w-.16)*.5,side,'bike')
        }
      }
    }
    const stopPoints=[]
    const bar=(s,group,offset,begin,finish,thickness)=>{
      const [t,skew=0,depth]=stopLines[key]?.[s]||[s]
      const v=(begin+finish)*.5
      const ends=[begin,finish].map(h=>pos(t+(h-v)*skew,h))
      // Westmount at Columbia, spring 2026. Keep the median end fixed
      // and run the bar parallel to the ladder. Traffic uses these ends too.
      if(key==='westmount'&&s===-205.428)ends[1]=[-1277.16,-45.82]
      addPaint(plan,ends,thickness)
      stopPoints.push([t,group,offset,ends])
      if(depth){
        const next=t+side*(depth/2+.35)
        addPaint(plan,[pos(next,begin),pos(next,finish)],depth,'green')
        symbol(next-side*.63,v,side,'cycleBox')
        addPaint(plan,[pos(t+side*(depth+.4),begin),pos(t+side*(depth+.4),finish)],.112)
      }
    }
    for(const [a,b,group,offset,label,kind] of signals){
      const s=side===1?a:b
      if(s<begin+1||s>end-1||!active(s))continue
      const limit=edge(s,side)-side*(width(s,side)+.18)
      bar(s,group,offset,inner(s,side)+side*.19,limit,.457)
      const t=s+side*4.28
      if(kind)zebra(plan,pos(t,edge(t,-1)+.25),pos(t,edge(t,1)-.25),forward(s,side),kind,key+'/'+offset+'/'+side)
      const far=side===1?b:a
      const anchor=far>begin+1&&far<end-1?far-side*1.4:s+side*2.2
      const protectedTrack=key==='university'&&(anchor>1020||anchor<438)
      const v=edge(anchor,side)+side*(protectedTrack?2.786:1.04)
      const span=Math.min(10.14,Math.max(3.18,side*(v-lane(anchor,side,0))))
      plan.signals.push({p:pos(anchor,v),a:angle(forward(anchor,side)),span:round(span),group,offset,name:label})
    }
    for(const [s,i] of stops)if(i===side){
      bar(s,-1,0,inner(s,side)+side*.12,edge(s,side)-side*.39,.446)
      post(stopLines[key]?.[s]?.[0]??s,edge(s,side)+side*.73,side,'stop')
    }
    for(const [l,r,i] of rail){
      const s=side===1?l:r
      bar(s,-2,i,inner(s,side)+side*.2,edge(s,side)-side*.32,.42)
      for(let j=0;j<through;j++)symbol(s-side*30,lane(s-side*30,side,j),side,'rail')
    }
    for(let i=0;i<(runs?.length??through);i++){
      const [from,to]=runs?.[i]??[begin,end]
      const lo=Math.max(begin,from),hi=Math.min(end,to)
      const ss=samples(lo,hi,3.25,[...knots,...stopPoints.map(([s])=>s)])
      if(side<0)ss.reverse()
      const path=ss.map(s=>pos(s,lane(s,side,i)))
      if(key==='ring')path[path.length-1]=path[0]
      // Intersect each lane with the observed line. A skewed bar stops
      // adjacent lanes at different distances even on a straight street.
      const stations=[0]
      for(let j=1;j<ss.length;j++)stations.push(stations[j-1]+dist(path[j-1],path[j]))
      const stops=stopPoints.filter(([s])=>s>lo&&s<hi).map(([s,group,time,[a,b]])=>{
        const sign=p=>(p[0]-a[0])*(b[1]-a[1])-(p[1]-a[1])*(b[0]-a[0])
        for(let j=1;j<ss.length;j++)if(Math.abs(ss[j]-s)<11){
          const f=sign(path[j-1]),g=sign(path[j])
          if(f*g<=0&&f!==g)return [round(lerp(stations[j-1],stations[j],f/(f-g))),group,time]
        }
        throw Error('Missing stop on '+name+' at '+s)
      })
      // An ION train and a road signal share the stop bar at Erb.
      // The train interlock is evaluated on the near lip of that line.
      if(road.interlock)for(const [s,group,offset] of stops.slice()){
        if(group>=0&&offset===road.interlock.phase)stops.push([round(s-.02),-2,road.interlock.crossing])
      }
      drives.push({name,speed,p:path,stops:stops.sort((a,b)=>a[0]-b[0])})
    }
  }

  for(const [side,a,b,kind] of road.turns||[]){
    const sign=side*(kind==='left'?-1:1),dist=(through===2?1:.5)*road.width
    const separator=s=>ref(s,side)+sign*dist
    const taper=Math.min((b-a)*.53,Math.max(12,b-a-27))
    const i=side===1?a:b-taper,j=i+taper
    paint(i,j,separator,.121,'white',[2.61,2.49])
    paint(a,i,separator);paint(j,b,separator)
    for(const d of [8.6,25.4,49.3,78.5]){
      const s=side===1?b-d:a+d
      if(s<a+2||s>b-2)continue
      const bound=kind==='left'?inner(s,side):edge(s,side)
      if((bound-separator(s))*sign>2.23)symbol(s,lerp(separator(s),bound,.5),side,kind)
    }
  }
  for(const [side,s,v,kind] of road.arrows||[])symbol(s,v,side,kind)
  for(const [s,kind] of crossings)zebra(plan,pos(s,edge(s,-1)+.15),pos(s,edge(s,1)-.15),guide.frame(s).yaw,kind,key+'/'+s)
  for(const [side,a,b,w,entry=5,exit=5] of bays){
    const curb=s=>edge(s,side)
    const v=s=>curb(s)+side*w*clamp(Math.min((s-a)/entry,(b-s)/exit),0,1)
    if(key==='ring'){
      const path=samples(a,b,2,[a+entry,b-exit]).map(s=>pos(s,v(s)))
      plan.patches.push({p:strip(a,b,s=>curb(s)-side*.17).concat([...path].reverse()),surface:'parking'})
      plan.curbs.push(side===1?path:path.reverse())
    }else plan.patches.push({p:shape(a,b,curb,s=>curb(s)+side*w),surface:'concrete'})
  }
  if(key==='ring')ringBays(c,plan,addPaint)
  for(const [a,b,u,v] of road.hatch||[]){
    paint(a,b,()=>u,.124,'yellow');paint(a,b,()=>v,.124,'yellow')
    for(let s=a;s<b-2;s+=3.08)addPaint(plan,[pos(s,u),pos(s+1.81,v)],.124,'yellow')
  }
  for(const [a,b] of road.chevrons||[]){
    for(const side of sides)paint(a,b,s=>inner(s,side),.132,'yellow')
    for(let s=a+2;s<b;s+=3.34){
      addPaint(plan,[pos(s,inner(s,-1)),pos(s-1.4,mid(s)),pos(s,inner(s,1))],.144,'yellow')
    }
  }
  stationStops(key,c,plan)
  if(key==='university')universityTracks(c,streets)
  for(const [side,a,b,n] of road.parallel||[]){
    for(let j=0;j<=n;j++){
      const s=lerp(a,b,j/n),v=edge(s,side)-side*2.29
      addPaint(plan,[pos(s,v),pos(s,edge(s,side)-side*.28)],.107)
      addPaint(plan,[pos(s-.474,v),pos(s+.474,v)],.106)
    }
  }
  streetPoles(key,c,plan)
  return c
}

export function reconstruct({streets,props,nodes,ways,areas,blocks,survey}){
  const streetPlan={paint:[],curbs:[],symbols:[],signals:[],posts:[],cables:[],supplies:[],patches:[],survey},paths={}
  const residence=blocks?.some(b=>b.city?.style==='nrb')
  if(residence)prepareLotA(streets,props)
  const named=new Set([...Object.values(profiles).flatMap(r=>[r.name,...(r.rename||[]).map(a=>a[2])]),'North Campus Road'])
  for(let i=streets.length-1;i>=0;i--){
    const r=streets[i]
    if(r.type!=='road'||!named.has(r.name))continue
    if(r.name==='Hagey Boulevard'&&midpoint(r.p)[1]<-1058)continue
    if(r.name==='Sunview Street'&&dist(r.p[0],r.p.at(-1))<.1)continue
    streets.splice(i,1)
  }
  for(const key of Object.keys(profiles))reconstructRoad(key,streets,streetPlan,paths[key]=[])
  approachStops(streets,props,streetPlan)
  if(ways&&nodes)details({streets,blocks,props,nodes,ways,named,plan:streetPlan,paint:addPaint,zebra})
  streetPlan.patches.push(...lesterApron)
  circles(streetPlan,addPaint,zebra)
  if(areas&&props)parkingObjects(areas,props,streets,streetPlan)
  if(blocks)streetPlan.patches.push(...courtPaving(blocks))
  delete streetPlan.survey
  const lots=new Set(areas?.map(a=>a.lot))
  const parking=parkingBanks.filter(o=>lots.has(o.lot))
  if(areas)lotCurbs(streetPlan,streets,areas,parking)
  forecourtParking(parking,lots)
  if(residence)lotASurface(streetPlan)
  if(areas&&blocks){
    passages(blocks,streets,streetPlan,props)
    cityAccess(streets,areas,blocks,props,streetPlan.posts)
    drivewayCuts(streetPlan,streets)
  }
  // End the three northbound lane markings at the skewed stop bar.
  for(const {p,kind} of streetPlan.paint){
    if(kind!=='white'&&kind!=='cycle')continue
    const [x,z]=p[0]
    if(x===-1283.81&&z===-43.18)p.splice(0,2,[-1283.19,-42.60])
    if(x===-1281.44&&z===-45.67)p.splice(0,2,[-1279.97,-44.32])
    if(x===-1279.39&&z===-47.81)p.splice(0,2,[-1277.16,-45.82])
  }
  const drives=connectDrives(paths,streetPlan)
  extendTraffic(drives)
  sweepGraham({streets,streetPlan,drives})
  grahamIsland(streetPlan)
  return {streetPlan,drives,parking}
}
