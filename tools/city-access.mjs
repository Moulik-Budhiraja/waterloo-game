import {wmrcGrade} from './city-wmrc.mjs'
import {galleryGrade} from './city-gallery.mjs'
import {albertLobbies} from '../src/city-albert-plan.ts'
import {cityTrees} from './city-trees.mjs'
import {eydtGrade} from './city-rev.mjs'
import {kingGrade} from './city-mkv.mjs'
// Private approaches join a front wall to a driveway or the public walk.
// Keep them out of the through-path network used by crowds and traffic.
import {insideWorld,Grid,bounds,clamp,midpoint,segments,distSq,along,inRing,local} from '../src/geo.ts'
import {edgeFrame} from '../src/layout.ts'
import {homeEntries,homes} from '../src/city-homes.ts'
import {lobbyDoor} from '../src/city-entries.ts'
import {passageFrame} from '../src/city-passages.ts'
import entrances from './city-driveways.json' with {type:'json'}
import addresses from './city-address.json' with {type:'json'}
import {addressNumbers} from './city-address.mjs'
import {phillipGrade} from './city-phillip.mjs'
import {cityProfiles} from './city-profiles.mjs'

const round=n=>+n.toFixed(2),point=p=>p.map(round)
const world=(e,x,z)=>point(local(e.x,e.z,e.yaw,x,z))
const length=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
const contains=(b,x,z)=>inRing(x,z,b.p)&&!b.holes?.some(p=>inRing(x,z,p))
const position=(q,e)=>local(0,0,-e.yaw,q[0]-e.x,q[1]-e.z)[0]
function surroundings(streets,areas,blocks,props,posts){
  const walls=new Grid(17),paths=new Grid(23),obstacles=new Grid(13)
  for(const b of blocks)if(!b.lifted)walls.addBox(b,bounds(b.p),1.2)
  for(const a of areas)if(a.type==='water'||a.type==='pitch')walls.addBox(a,bounds(a.p),1.2)
  const obstacle=(a,b,r)=>obstacles.addBox({a,b,r},bounds([a,b]),r+.4)
  for(const line of streets)if(['fence','retaining_wall','hedge'].includes(line.type))
    for(const [a,b] of segments(line.p))obstacle(a,b,line.type==='hedge'?.47:.29)
  for(const [x,z,type,a] of props||[]){
    if(type==='rack'||type==='table'||type==='bench'){
      const w=type==='rack'?1.57:.96
      obstacle(local(x,z,a,-w,0),local(x,z,a,w,0),type==='bench'?.522:.961)
    }else if(['bin','lamp','hydrant'].includes(type))obstacle([x,z],[x,z],type==='bin'?.54:.39)
  }
  for(const [x,z,,kind] of posts){
    if(['street','speed','stop','bus'].includes(kind))obstacle([x,z],[x,z],.456)
  }
  const blocked=q=>walls.at(...q)?.some(b=>contains(b,...q))||
    obstacles.at(...q)?.some(o=>distSq(...q,o.a,o.b)<o.r*o.r)
  const clear=(p,half=.54)=>{
    for(const [a,,d,yaw] of segments(p)){
      for(let i=.3;i<d;i+=.438){
        for(const h of [0,-half,half])if(blocked(local(...a,yaw,i,h)))return false
      }
    }
    return true
  }
  const record=(s,owner)=>{
    for(const [a,b,d,yaw] of segments(s.p))
      paths.addBox({a,b,d,yaw,type:s.type,r:s.w*.5,owner},bounds([a,b]),24)
  }
  for(const l of streets)if(!l.sky&&!l.bridge&&['road','service','aisle','foot','steps','bike'].includes(l.type))record(l)
  return {paths,record,clear,blocked}
}

// Place a garage door only when a driveway ends at a wall that is long
// enough and faces the curb cut. Relocate the pedestrian door if needed.
function alignDoors(b,p,w,scene){
  const c=b.city
  if(!c.front||c.style!=='home'||w<3.13||length(...p)<5.05||b.entries?.length)return
  const [from,to]=p,yaw=Math.atan2(from[0]-to[0],from[1]-to[1])
  const edges=edgeFrame(b.p)
  let garage,loss=2.83
  for(const e of edges){
    if(e.length<3.14||Math.cos(e.yaw-yaw)<.837)continue
    const width=Math.min(w*.864,e.length-.52,5.61)
    const margin=(e.length-width)*.5-.242
    const u=clamp(position(to,e),-margin,margin)
    const q=world(e,u,0),cost=length(to,q)
    if(cost>loss||!scene.clear([q,world(e,u,2.61)],width*.46))continue
    loss=cost
    garage={e,q,width,u}
  }
  if(!garage)return
  // The west-side survey photographs place one entrance near the centre
  // of the tall brick section at 256 Shakespeare. At 264 the two timber
  // doors span nearly the full width of the lower wing. The spring
  // photograph also shows a narrower driveway at its sidewalk end.
  const measured=b.id===220675423?[-2.188,5.111,4.766,0x905f49]:
    b.id===220675428?[-1.296,5.577,5.868,0xa4a29c]:undefined
  if(measured){
    const [entry,bay,width,brick]=measured,{e}=garage
    const q=world(e,bay,0),door=world(e,entry,0)
    if(bay+width/2<e.length*.5-.19&&scene.clear([q,world(e,bay,2.7)],width*.44)&&scene.clear([door,world(e,entry,2.18)],.637)){
      c.front=door;c.garage=[...q,width];c.wall=brick;p[1]=q
      return
    }
  }
  const old=c.front
  let best,score=Infinity
  for(const e of edges){
    if(e.length<2.07||Math.cos(e.yaw-yaw)<-.465)continue
    const margin=e.length*.5-1.02
    const proposed=[clamp(position(old,e),-margin,margin),-margin,margin,0]
    if(e===garage.e)for(const s of [-1,1])proposed.push(garage.u+s*(garage.width*.5+1.264))
    for(const u of proposed){
      if(Math.abs(u)>margin+.002)continue
      const q=world(e,u,0)
      if(length(q,garage.q)<garage.width*.5+1.126)continue
      const cost=length(q,old)+Math.sqrt(distSq(...q,...p))*.247
      if(cost>=score||!scene.clear([q,world(e,u,2.18)],.63))continue
      score=cost;best=q
    }
  }
  if(!best)return
  c.front=best
  c.garage=[...garage.q,round(garage.width)]
  p[1]=garage.q
  // The driveway is drawn with flat caps. Turn the last short segment
  // square to the door so the uphill half of a double bay has an apron
  // even where the approach meets the front wall at a sharp angle.
  if(garage.width>5.07&&Math.abs(position(from,garage.e)-garage.u)>length(...p)*.25)
    p.splice(1,0,world(garage.e,garage.u,2.52))
}

function addDrives(blocks,streets,scene){
  for(const b of blocks){
    const value=entrances[b.id]
    if(!value||!b.city||b.lifted||b.visit||b.shop)continue
    const [x,z,u,v,w,l,meetsWall]=value,p=[[x,z],[u,v]]
    const center=midpoint(p)
    const existing=scene.paths.at(...center)?.some(e=>e.type==='service'&&distSq(...center,e.a,e.b)<(e.r+.428)**2)
    if(existing)continue
    if(meetsWall)alignDoors(b,p,w,scene)
    const line={p,w,type:'driveway',surface:l>162?'concrete':'asphalt'}
    streets.push(line)
    scene.record(line,b)
  }
}

function doorList(b,e){
  if(homes.has(b.city.style))return homeEntries(b,e)
  const door=lobbyDoor(b,e)
  return door?[door]:[]
}

// Test the actual centres, including each individual garage in a shared
// wall. An apparent street entrance on a corner may face the next wing,
// a garden fence or a bank of cycle racks.
function checkFront(scene,b,edges,entryCount=0){
  const c=b.city,front=c.front
  const open=e=>{
    const doors=doorList(b,e)
    return doors.length&&(!entryCount||doors.length===entryCount)&&doors.every(({x,w,garage})=>
      scene.clear([world(e,x,0),world(e,x,garage?3.47:2.32)],garage?w*.42:.54))
  }
  const edge=edges.find(e=>distSq(...front,e.a,e.b)<.022)
  if(edge&&open(edge))return
  let best,loss=Infinity
  for(const e of edges){
    const garage=c.style==='garage'&&b.kind!=='shed'
    const limit=e.length*.5-(garage?1.29:.843)
    if(limit<0)continue
    const count=Math.ceil(limit*2/1.062)
    for(let i=0;i<=count;i++){
      const x=limit*(count?2*i/count-1:0)
      const q=world(e,x,0)
      if(c.garage&&length(q,c.garage)<c.garage[2]*.5+1.395)continue
      const cost=length(q,front)+(e===edge?0:1.7)
      if(cost>=loss)continue
      c.front=q
      if(open(e)){best=q;loss=cost}
    }
  }
  c.front=best??front
}

function route(scene,b,e,x,garage){
  const start=world(e,x,0)
  const options=scene.paths.at(...start)||[]
  const minWidth=garage?2.31:.98
  const candidates=[]
  const corner=world(e,x,garage?2.63:1.717)
  for(const path of options){
    const {a,d,r,type,owner}=path
    if(owner&&owner!==b&&(!garage||length(start,path.b)>4.81))continue
    if(garage&&['foot','bike','steps'].includes(type))continue
    const t=along(...corner,a,path.b)*d
    const target=point(local(...a,path.yaw,t,0))
    const [alongWall,depth]=local(0,0,-e.yaw,target[0]-start[0],target[1]-start[1])
    if(depth<-.273||depth<1&&Math.abs(alongWall)<.619)continue
    const dist=length(start,target)
    const max=garage?21.26:homes.has(b.city.style)?23.36:14.58
    if(dist-r>max)continue
    if(dist<r+.217)return []
    const sharp=Math.abs(alongWall)>Math.max(2.75,depth*.56)
    const p=sharp?[start,corner]:[start]
    const last=p.at(-1),remaining=length(last,target)
    if(remaining<r+minWidth*.167){
      const t=dist-r
      if(t<.34)return []
      p.splice(1,p.length-1)
      p.push(point(local(...start,Math.atan2(target[0]-start[0],target[1]-start[1]),0,t+.17)))
    }else{
      const reach=remaining-r+.184
      p.push(point(local(...last,Math.atan2(target[0]-last[0],target[1]-last[1]),0,reach)))
    }
    const penalty=owner===b?-3.7:type==='road'?4.8:!garage&&['aisle','service'].includes(type)?1.28:0
    const cost=dist-r+penalty+(sharp?.71:0)
    candidates.push({p,cost})
  }
  for(const {p} of candidates.sort((a,b)=>a.cost-b.cost)){
    if(scene.clear(p,garage?1.107:.459))return p
  }
}

export function cityAccess(streets,areas,blocks,props,posts=[]){
  const scene=surroundings(streets,areas,blocks,props,posts)
  addDrives(blocks,streets,scene)
  approaches(streets,blocks,scene)
  const numbers=addressNumbers(blocks,addresses)
  for(const b of blocks)if(numbers[b.id])b.city.number=numbers[b.id][2]
  cityProfiles(blocks)
}

export function extendApproaches({streets,areas,blocks,props,streetPlan},newBlocks){
  const scene=surroundings(streets,areas,blocks,props,streetPlan.posts)
  for(const s of streets)if(s.type==='driveway')scene.record(s)
  approaches(streets,newBlocks,scene,true)
}

function approaches(streets,blocks,scene,preserve=false){
  for(const b of blocks){
    const c=b.city
    if(!c?.front||b.lifted||b.visit||b.shop||b.id>=837001083&&b.id<=837001130)continue
    if(!insideWorld(...c.front,-37))continue
    const edges=edgeFrame(b.p)
    if(!preserve&&c.style==='garage'&&b.kind==='yes'){
      // Small outbuildings with no paved route through the surrounding
      // yard receive a pedestrian shed door rather than a vehicle bay.
      const available=edges.some(e=>e.length>2.76&&route(scene,b,e,0,true))
      if(!available)b.kind='shed'
    }
    const lobby=albertLobbies.get(b.id)
    if(lobby)c.front=world(edges[lobby[0]],lobby[1],0)
    else checkFront(scene,b,edges,preserve?edges.flatMap(e=>doorList(b,e)).length:0)
    for(const e of edges){
      if(distSq(...c.front,e.a,e.b)>.022)continue
      const domestic=homes.has(c.style)
      const entries=doorList(b,e)
      for(const door of entries){
        if(door.garage&&c.garage)continue
        let p=route(scene,b,e,door.x,door.garage)
        if(!p){
          // A porch or short concrete apron gives a clear landing when
          // no continuous route can be verified through a fenced garden.
          p=[world(e,door.x,0),world(e,door.x,door.garage?2.473:1.156)]
          if(!scene.clear(p,door.garage?door.w*.414:.424))continue
        }
        if(!p.length)continue
        const w=door.garage?round(door.w+.428):domestic?1.217:1.982
        streets.push({p,w,type:'approach',surface:door.garage?'asphalt':'concrete'})
      }
    }
  }
}

// Flatten only the threshold of a private garage. On a long row built
// across a slope, retain the different levels at successive openings.
export function gradeCity(field,ix,layouts,trees=[],props=[]){
  cityTrees(layouts,trees,props)
  kingGrade(field,ix,layouts,trees)
  eydtGrade(field,ix,layouts,trees)
  galleryGrade(field,ix,layouts,trees)
  wmrcGrade(field,ix,layouts,trees)
  // Scanned grades at the entrances to 130 Columbia are 10.81 m and
  // 13.29 m. The enclosed section between the two has no ground returns.
  // Distribute the rise over the length of the passage instead of leaving
  // a steep lip at the higher courtyard.
  const hub=layouts.find(l=>l.b.id===693974822)?.b.city?.ground
  if(hub){
    const {uv,length}=passageFrame(hub.p)
    for(let i=175;i<=193;i++)for(let j=-464;j<=-441;j++){
      const [u,v]=uv([2*i,2*j])
      const weight=clamp(1-Math.max(Math.abs(v)-3.918,-u-2.3,u-length-6.781,0)/5.341,0,1)
      if(!weight)continue
      const y=10.813+2.481*clamp((u-.032)/length,0,1),k=ix(i,j)
      field[k]+=(y-field[k])*weight
    }
  }
  const height=sampleField(field,ix)
  phillipGrade(field,ix,height,layouts)
  gradeThresholds(field,ix,layouts)
}

function sampleField(field,ix){
  return (x,z)=>{
    const i=Math.floor(x*.5),j=Math.floor(z*.5),u=x*.5-i,v=z*.5-j
    const a=field[ix(i,j)],b=field[ix(i+1,j)],c=field[ix(i,j+1)],d=field[ix(i+1,j+1)]
    return u+v<=1?a*(1-u-v)+b*u+c*v:d*(u+v-1)+c*(1-u)+b*(1-v)
  }
}

export function gradeThresholds(field,ix,layouts){
  const height=sampleField(field,ix)
  const doors=[]
  for(const {b,edges} of layouts){
    const c=b.city
    if(!c?.front||b.lifted||!homes.has(c.style))continue
    if(!insideWorld(...c.front,-60))continue
    for(const e of edges)for(const door of homeEntries(b,e)){
      const [x,z]=local(e.x,e.z,e.yaw,door.x,.163)
      const pair=door.garage&&c.garage?.[2]>5.07
      const target=pair?local(c.garage[0],c.garage[1],e.yaw,0,.163):[x,z]
      doors.push({b,door,x,z,a:e.yaw,y:height(...target),target})
    }
  }
  const grades=new Map()
  for(const {door,x,z,a,y} of doors){
    if(!door.garage)continue
    for(let i=Math.floor(x*.5)-2;i<=x*.5+2.5;i++)for(let j=Math.floor(z*.5)-2;j<=z*.5+2.5;j++){
      const [u,v]=local(0,0,-a,2*i-x,2*j-z)
      const blend=clamp((door.w*.5+1.23-Math.abs(u))/1.1,0,1)*clamp((2.42-Math.abs(v))/1.21,0,1)
      if(blend<=0)continue
      const k=ix(i,j)
      if(grades.get(k)?.blend>=blend)continue
      grades.set(k,{blend,y})
    }
  }
  for(const [k,{blend,y}] of grades)field[k]+=clamp(y-field[k],-.197,.197)*blend
  // A diagonal opening can fall between the terrain vertices. Project
  // the sampled sill heights back to those vertices with the same triangle
  // weights as the game. Bound every change to keep the road grade intact.
  const adjustments=[],original=new Map()
  for(const {door,x,z,a,target} of doors)if(door.garage){
    const at=u=>local(x,z,a,u*door.w,0)
    const y=height(...target)
    for(const u of [-.5,-.25,0,.25,.5]){
      const [x,z]=at(u),i=Math.floor(x*.5),j=Math.floor(z*.5),p=x*.5-i,q=z*.5-j
      const points=p+q<=1?[[ix(i,j),1-p-q],[ix(i+1,j),p],[ix(i,j+1),q]]:
        [[ix(i+1,j+1),p+q-1],[ix(i,j+1),1-p],[ix(i+1,j),1-q]]
      for(const [k] of points)if(!original.has(k))original.set(k,field[k])
      adjustments.push({points,y,weight:points.reduce((s,[,v])=>s+v*v,0)})
    }
  }
  for(let pass=0;pass<11;pass++)for(const {points,y,weight} of adjustments){
    const diff=y-points.reduce((s,[k,v])=>s+field[k]*v,0)
    for(const [k,v] of points){
      const initial=original.get(k)
      field[k]=clamp(field[k]+diff*v*.491/weight,initial-.416,initial+.416)
    }
  }
  // Keep the surveyed pitch and ridge unless the eave would clip the
  // trim. Ground is stored to centimetres in the final height raster.
  for(const {b,door,x,z,a} of doors){
    const high=Math.max(...[0,-.5,.5].map(k=>height(...local(x,z,a,k*door.w,0))))
    const wing=b.city.wing
    const lower=wing&&inRing(...local(x,z,a,0,-.31),wing.p)
    const section=lower?wing:b,form=lower?wing.form:b.city.form
    const min=high-b.base+(form?.rise||0)+(door.garage?2.613:2.534)
    if(section.h<min)section.h=round(min)
  }
}
