import type {Context} from '../feature-modules/index.ts'
import {buildRooms,roomsOf,support,sweep,floorData,elevation} from '../navigation/rooms.ts'
import {detour} from '../navigation/floor.ts'
import {search,distance,type Request,type Edge,type Point,type Section} from '../navigation/search.ts'
import {local} from '../../geo.ts'
import type {Guidance} from '../../crowd.ts'
import type {Fire,Resident,Routes} from './index.ts'

// Use the same room geometry, stairs and doorway sweeps as pedestrian navigation.
// Guidance keeps off-camera patrons represented by their original crowd IDs.
export function evacuation(ctx:Context,fire:Fire){
  const active=new Map<string,{graph:Routes,release:()=>void}>()
  function start(circuit:string,building:number){
    if(active.has(circuit)||building===2100280112)return
    const people:Resident[]=[],guides=new Map<string,Guidance>(),floors=new Map<string,string>()
    const itineraries=new Map<string,Section[]>()
    function scan(){
      for(const room of roomsOf(ctx.rooms).values()){
        if(room.l.b.id!==building)continue
        for(const [i,s] of room.patrons.entries()){
          if(s.pickup||s.biryaniTill)continue
          const key=200000+Math.abs(building)*149+room.level*8192+i,id=String(key)
          if(guides.has(id)||ctx.people.guidance.has(key))continue
          const [x,z]=s.p
          const g={x,z,y:s.base,moving:0,phase:0,a:s.a+Math.PI,action:'stand'}
          ctx.people.guidance.set(key,g);guides.set(id,g);floors.set(id,support(room))
          people.push({id,x,z,mobile:!ctx.people.encounters.unavailable?.(key),seated:false,outside:false,job:s.type})
        }
      }
    }
    function plan(r:Resident){
      const rooms=roomsOf(ctx.rooms),floor=floors.get(r.id)!
      const room=rooms.get(floor)
      if(!room)return
      const start={x:r.x,z:r.z,support:floor}
      const request:Request={actor:r.id,trip:circuit,start,departure:fire.time,goal:start,
        profile:{mode:'walk',pace:1.6,radius:.28,height:1.74}}
      const edges:Edge[]=[]
      for(const e of buildRooms(rooms,ctx.physics,request,[])){
        if(!e.room||e.kind==='lift'||e.kind==='passage')continue
        const owner=rooms.get(e.room)
        if(!owner||owner.l.b.id!==building)continue
        if(sweep(ctx.physics,owner,e,e.a,e.b,request.profile,true))edges.push(e)
        else if(e.kind==='floor')edges.push(...detour(floorData(owner,ctx.physics,e,request.profile)))
      }
      const options=room.l.doors.flatMap((d,i)=>{
        const a=local(d.x,d.z,d.yaw,0,.85),b=local(d.x,d.z,d.yaw,0,4)
        const goal={x:a[0],z:a[1],support:'ground'}
        const route=search(edges,{...request,goal})
        if(!route)return []
        const hold:Section={id:'outside-'+i,row:-1,start:0,end:3.15,a,b,width:d.w,kind:'approach',surface:'ground',
          support:'ground',metres:3.15,seconds:3.15/1.6,wait:0,reverse:false}
        if(!sweep(ctx.physics,room,hold,a,b,request.profile,true))return []
        return [{id:hold.id,cost:route.metres,path:[...route.sections,hold]}]
      })
      return options.sort((a,b)=>a.cost-b.cost||a.id.localeCompare(b.id))[0]?.path
    }
    const graph:Routes={nodes:[],people,open:()=>false,move(){},scan,walk(r,dt){
      const g=guides.get(r.id)!
      g.moving=0
      const path=itineraries.get(r.id)??plan(r)
      if(!path)return false
      itineraries.set(r.id,path)
      let budget=1.6*dt
      while(path.length&&budget>1e-9){
        const edge=path[0],a:Point=[g.x,g.z],d=distance(a,edge.b),step=Math.min(budget,d)
        const b:Point=step>=d?edge.b:[g.x+(edge.b[0]-g.x)*step/d,g.z+(edge.b[1]-g.z)*step/d]
        const room=roomsOf(ctx.rooms).get(edge.room??floors.get(r.id)!)
        if(!room||!sweep(ctx.physics,room,edge,a,b,{mode:'walk',radius:.28},true)){
          itineraries.delete(r.id);return false
        }
        for(const other of guides.values())if(other!==g&&Math.abs(other.y-g.y)<1.6&&
          Math.hypot(other.x-b[0],other.z-b[1])<.56&&Math.hypot(other.x-g.x,other.z-g.z)>.56)return false
        g.a=Math.atan2(g.x-b[0],g.z-b[1]);g.moving=1;g.phase+=step*Math.PI*2/1.62
        r.x=g.x=b[0];r.z=g.z=b[1];g.y=elevation(edge,b,ctx.physics)
        budget-=step
        if(step>=d){
          path.shift()
          if(edge.to==='ground'||edge.support==='ground'&&edge.kind==='door')r.outside=true
          if(edge.to?.startsWith('room:'))floors.set(r.id,edge.to)
        }
      }
      g.action=g.moving?'walk':'stand'
      return true
    }}
    scan()
    fire.setRoutes(circuit,graph)
    active.set(circuit,{graph,release(){
      for(const [id,g] of guides)if(ctx.people.guidance.get(+id)===g)ctx.people.guidance.delete(+id)
      fire.dropRoutes(circuit)
    }})
  }
  const off=fire.observe(e=>{
    if(e.event==='fireChanged'&&e.value==='alarm')start(e.circuit,e.building)
    if(e.event==='cleared'){active.get(e.circuit)?.release();active.delete(e.circuit)}
  })
  for(const p of fire.save().panels)if(p.mode==='alarm'||p.mode==='silenced')start(p.id,p.building)
  return ()=>{off();for(const a of active.values())a.release();active.clear()}
}
