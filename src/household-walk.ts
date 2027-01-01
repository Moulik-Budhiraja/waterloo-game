import {bounds,distSq,nearLine,type Pt,type Ring} from './geo.ts'
import {collect,distance,path,type Point,type Save} from './household.ts'
import type {Barrier,Physics} from './physics.ts'
import {detour,touches} from './things/navigation/floor.ts'

const radius=.26,height=1.6,margin=10
// A search covers all the ground between him and the box, so a distant box
// would freeze the game. One beyond this, in metres, goes back to Nora's.
const limit=60
const flat=(p:Point):Pt=>[p.x,p.z]
const same=(a:Point,b:Point)=>distance(a,b)<1e-6
// Nora, Bea and Maya each stand by a door. Leave them room beside the box.
const doorways:Point[]=[path[0],{x:462.06,z:-690.17},path[5]]
const doorstep=(p:Point)=>distance(p,path[0])<2
// Known to be clear, even while the area around it is not loaded.
const paved=(p:Point)=>doorstep(p)||nearLine(p.x,p.z,path.map(flat),.3)

// Ivo's way round whatever stands between the pavement and a dropped box. He
// uses the same obstacle search as residents indoors, and never uses the road.
export function ivoWalk(phys:Physics){
  const plan=phys.plan
  // The player may be upstairs in another building. Ivo is always outdoors.
  const floor=(p:Point)=>plan?plan.floor(p.x,p.z):phys.height(p.x,p.z)
  const known=(p:Point)=>plan?.terrain.known(p.x,p.z)??true
  // Physics never lets a body pass a parcel. Only his step back from one may.
  function blocked(p:Point,box?:Barrier){
    const y=floor(p)+.15
    if(!box)return phys.blocked(p.x,y,p.z,radius,height)
    const body=Object.create(phys,{parcels:{value:{blocked:(...at:Parameters<Physics['parcels']['blocked']>)=>
      phys.parcels.blocked(at[0],at[1],at[2],at[3],at[4],false,false,box)}}}) as Physics
    return body.blocked(p.x,y,p.z,radius,height)
  }
  const roads=(x:number,z:number)=>(plan?.roads.at(x,z)??[]).filter(l=>l.type==='road'&&!l.sky)
  const onRoad=(p:Point)=>roads(p.x,p.z).some(l=>nearLine(p.x,p.z,l.p,l.w/2+radius))
  // Only a car's sides are solid, so its middle would look clear.
  const parked=(p:Point)=>blocked(p)||[...phys.vehicles.grid.around(p.x,p.z,1.1)].some(w=>distSq(p.x,p.z,w.a,w.b)<1.21)
  function walls(a:Point,b:Point,pad:number,low=.15){
    const found=new Set<Barrier>(),x=(a.x+b.x)/2,z=(a.z+b.z)/2,reach=distance(a,b)/2+pad
    for(const layer of [phys.walls,phys.outdoor,phys.coach,phys.closure,phys.furniture,phys.vehicles,phys.parcels])
      for(const w of layer?.grid.around(x,z,reach)??[]){
        const y=floor({x:w.a[0],z:w.a[1]})
        if(!w.breached&&!w.traffic&&w.base<=y+height+.15&&w.top>=y+low)found.add(w)
      }
    return found
  }
  // A straight line over the road or through a house needs a way round.
  function crosses(a:Point,b:Point){
    const n=Math.ceil(distance(a,b)/.5)||1
    for(let i=1;i<=n;i++){
      const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
      if(plan?.at(p.x,p.z)||onRoad(p)&&!onRoad(a))return true
    }
    return false
  }
  function search(a:Point,b:Point,box?:Barrier):Point[]|undefined{
    if(distance(a,b)>limit||!known(a)||!known(b))return
    const from=flat(a),to=flat(b),direct=[...walls(a,b,1)].every(w=>w===box||!touches(from,to,w,radius))
    if(direct&&!crosses(a,b))return [b]
    const near=[...walls(a,b,margin*1.5)].filter(w=>w!==box)
    const [left,top,right,bottom]=bounds([from,to])
    const outer:Ring[]=[[[left-margin,top-margin],[right+margin,top-margin],[right+margin,bottom+margin],[left-margin,bottom+margin]]]
    const holes:Ring[]=[],seen=new Set<object>()
    for(let x=left-margin;x<=right+margin+12;x+=12)for(let z=top-margin;z<=bottom+margin+12;z+=12){
      for(const l of plan?.blocks.at(x,z)??[])if(!seen.has(l)&&!l.b.lifted){seen.add(l);holes.push(l.b.p)}
      // A save can leave him in the road. Let him walk out of it.
      if(!onRoad(a))for(const l of roads(x,z))if(!seen.has(l)){
        seen.add(l)
        for(let i=1;i<l.p.length;i++){
          const [u,v]=l.p[i-1],[s,t]=l.p[i],d=Math.hypot(s-u,t-v)||1,dx=(s-u)/d*l.w/2,dz=(t-v)/d*l.w/2
          holes.push([[u-dz,v+dx],[s-dz,t+dx],[s+dz,t-dx],[u+dz,v-dx]])
        }
      }
    }
    const part=holes.filter(r=>{
      const [x,z,X,Z]=bounds(r)
      return X>=left-margin&&x<=right+margin&&Z>=top-margin&&z<=bottom+margin
    })
    // Search from the far end. A closed yard is then ruled out quickly.
    const legs=detour({edge:{id:'ivo',a:to,b:from,row:-1,start:0,end:0,width:1,kind:'path',surface:'path',support:'ground'},
      outer,holes:part,walls:near.map(({a,b,r})=>({a,b,r})),radius,step:.5})
    if(legs.length)return legs.map(e=>({x:e.a[0],z:e.a[1]})).reverse()
  }
  const parcelAt=(box:Point)=>phys.parcels?.grid.at(box.x,box.z)?.find(w=>w.a[0]===box.x&&w.a[1]===box.z)
  // His hands need level ground and a clear line to the box, not a wall.
  function reach(p:Point,box:Point){
    if(place?.sure&&same(place.stand!,p))return true
    const own=parcelAt(box)
    if(Math.abs(floor(p)-floor(box))>=.16||onRoad(p)||blocked(p))return false
    if(plan?.at(box.x,box.z))return false
    for(const w of walls(p,box,1,.24))if(w!==own&&touches(flat(p),flat(box),w,.02))return false
    return true
  }
  let route:undefined|{to:Point,points:Point[]},place:undefined|{box:Point,stand?:Point,sure?:boolean,again:number}
  let clock=0,lost=0,still=0
  function stand(box:Point,from:Point):Point|undefined{
    if(place&&same(place.box,box)&&(place.stand||clock<place.again))return place.stand
    // Nothing round the box moves quickly, so a failed search can rest.
    const close=known(box)&&distance(from,box)<limit
    place={box:{...box},again:clock+(close?30:5)}
    const own=parcelAt(box),inside=distance(from,box)<.74
    const ring=Array.from({length:16},(_,i)=>{
      const a=Math.atan2(from.z-box.z,from.x-box.x)+i*Math.PI/8
      return {x:box.x+Math.cos(a)*.84,z:box.z+Math.sin(a)*.84}
    }),open=ring.map(q=>close&&reach(q,box)&&doorways.every(d=>distance(d,q)>.7))
    // Neighbouring spots join up, so if he cannot reach one he cannot reach
    // the rest of that arc.
    const arc=ring.map((_,i)=>i)
    for(let n=0;n<2;n++)for(let i=0;i<16;i++)if(open[i]&&open[(i+15)%16])arc[i]=arc[(i+15)%16]
    const shut=new Set<number>()
    const order=ring.map((_,i)=>i).filter(i=>open[i]).sort((i,j)=>distance(ring[i],from)-distance(ring[j],from))
    for(const i of order){
      if(shut.has(arc[i]))continue
      const q=ring[i],points=search(from,q,inside?own:undefined)
      if(!points){shut.add(arc[i]);continue}
      route={to:q,points}
      return place.stand=q
    }
    // He can always lift a box she has put out by her door.
    if(doorstep(box)){place.sure=true;return place.stand={x:box.x-.84,z:box.z}}
  }
  function next(from:Point,to:Point):Point|undefined{
    if(!route||!same(route.to,to)){
      // A route with no points records that there is no way to this goal. Only
      // rescue and a new goal clear it, so he does not search every frame.
      route={to:{...to},points:search(from,to)??(paved(from)&&paved(to)?[to]:[])}
    }
    while(route.points.length>1&&same(from,route.points[0]))route.points.shift()
    return route.points[0]
  }
  // Returns true once the box or Ivo has been put back on the ordinary walk.
  // Out of sight this takes a minute. A player who never looks away waits four.
  function rescue(s:Save,dt:number,moving:boolean,waiting:boolean,seen:(p:Point)=>boolean){
    clock+=dt
    const active=s.phase==='retry'||s.phase==='primary'
    // Nothing he learned in one errand holds for the next.
    if(!active)place=route=undefined
    const missing=s.phase==='retry'&&!!s.ground&&!!place&&same(place.box,s.ground)&&!place.stand
    lost=missing?lost+dt:0
    still=active&&!moving&&!waiting?still+dt:0
    const was=Math.floor((still-dt)/5)
    if(still&&Math.floor(still/5)!==was){route=undefined;if(!missing)place=undefined}
    const due=(age:number,...places:Point[])=>age>=240||age>=60&&!places.some(seen)
    let changed=false
    if(s.phase==='retry'&&s.ground&&!doorstep(s.ground)&&
      (due(lost,s.ground,path[0])||due(still,s.ground,path[0]))){
      s.ground=null;s.groundYaw=-Math.PI/2;s.position={...path[0]}
      // Ivo was only waiting for the box. Let him walk back to it.
      lost=still=0;place=route=undefined;changed=true
    }
    // A car may be parked on his walk. Put him down at the next clear point.
    const way=s.phase==='primary'?1:-1
    let spot=Math.max(1,s.target)
    const at=(i:number)=>i?path[i]:collect
    while(still>=60&&parked(at(spot))&&path[spot+way])spot+=way
    const ahead=at(spot)
    if(!missing&&!same(s.ivo,ahead)&&due(still,s.ivo,ahead)&&!parked(ahead)){
      s.ivo={...ahead}
      if(s.target)s.target=spot
      if(s.phase==='primary'){s.next=spot;s.position={...ahead}}
      still=0;place=route=undefined;changed=true
    }
    if(changed)s.revision++
    return changed
  }
  return {blocked,parcelAt,reach,stand,next,rescue,onRoad}
}
export type Walk=Pick<ReturnType<typeof ivoWalk>,'reach'|'stand'|'next'>
