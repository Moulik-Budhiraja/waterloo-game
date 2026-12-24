import {Box3,Vector3 as V,Matrix3} from 'three'
import {CameraMesh} from '../../camera-mesh.ts'
import {along,distSq,lerp,local,segments,type Pt} from '../../geo.ts'
import type {Barrier,Bounds} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import {exterior} from '../audio-system/panes.ts'
import {Body} from './body.ts'
import {axes,cross,delta,type Geometry} from './shapes.ts'
import type {Face,GroundLink} from './ground.ts'
import type {Material} from './impulses.ts'

export type Plane={axis:V,min:number,max:number}
export type World=(swept:Box3,planes?:Plane[],moving?:Body)=>Body[]
type Named=string|(()=>string)
type Span=Pick<Barrier,'a'|'b'|'r'|'base'|'top'>

// Borrow the spatial indexes, never the camera visibility or walker height.
// All candidates are short-lived. Changing rooms, removing glass or rebuilding
// a vehicle grid cannot leave a second collision representation behind.
// `register` receives each ground material before a triangle first uses it.
export function liveWorld(ctx:Pick<Context,'physics'|'ground'|'plan'|'rooms'|'sound'>,register?:(name:string,material:Material)=>void):World{
  const {physics,ground,plan,rooms,sound}=ctx
  // A Faces sheet belongs to one published terrain revision. Keep only
  // recently touched triangles, and never carry them into a new sheet.
  const cached=new WeakMap<object,Map<number,{body:Body,bounds:Box3}>>()
  // Triangles are rebuilt far more often than they are touched, so a face asks
  // for its ground only when a contact needs it, and keeps the answer.
  const named=new Map<string,string>(),registered=new Set<string>()
  let link:GroundLink|undefined,version=-1,sheets:number|undefined
  const made=(id:string,fallback:string,face:()=>Face)=>()=>{
    const now=physics.ground
    if(!now||!register)return fallback
    const revision=ground.surfaces?.revision
    if(now!==link||now.version!==version||revision!==sheets||named.size>=2048){
      named.clear()
      link=now;version=now.version;sheets=revision
    }
    let name=named.get(id)
    if(name===undefined){
      const material=now.material(face())
      name=material.name
      if(!registered.has(name)){register(name,material);registered.add(name)}
      named.set(id,name)
    }
    return name
  }
  return (box,planes,moving)=>{
    const {min,max}=box,center=box.getCenter(new V()),extent=Math.max(max.x-min.x,max.z-min.z)/2
    const result=new Map<string,Body>(),seen=new Set<Barrier>()
    function add(id:string,part:string,g:Geometry,level:number,material:Named){
      if(result.has(id))return
      const p=g.vertices[0].clone()
      const vertices=g.vertices.map(v=>delta(v,p))
      const reach=Math.max(...vertices.map(v=>v.length()))+g.radius
      result.set(id,new Body({id,owner:'world',mode:'static',group:'world',level,parts:[],position:p.toArray()},0,
        {lobes:[{...g,vertices,reach,id:part,get material(){return typeof material==='string'?material:material()}}],center:new V(),tensor:new Matrix3()}))
    }
    function span(name:string,{a,b,r,base,top}:Span,level=0,id=name+'/'+[...a,...b,r,base,top].join('/')){
      if(max.y<base||min.y>top||Math.max(a[0],b[0])+r<min.x||Math.min(a[0],b[0])-r>max.x||
        Math.max(a[1],b[1])+r<min.z||Math.min(a[1],b[1])-r>max.z)return
      const points=[a,b].flatMap(([x,z])=>[new V(x,base,z),new V(x,top,z)])
      const side=cross(delta(points[2],points[0]),axes[1]).normalize()
      add(id,name,{vertices:points,faces:[axes[1],side],edges:[[0,1],[0,2],[1,3],[2,3]],radius:r,flat:true},level,'wall')
    }
    function grid(name:string,bounds?:Bounds,level=0){
      if(!bounds)return
      for(const line of bounds.grid.around(center.x,center.z,extent)){
        if(seen.has(line)||physics.bodies?.cars?.proxy(line,moving))continue
        seen.add(line)
        span(name,line,level)
      }
    }
    for(const name of ['walls','headers','closure','parcels','coach','outdoor','vehicles'] as const)grid(name,physics[name])
    grid('furniture',physics.furniture,rooms.active?.level)
    // Retain Driving's dry boundary without making a water surface solid
    // to thrown props. Physics.wet owns bridge and cove exclusions.
    if(planes&&physics.streams)for(const water of new Set(physics.streams.around(center.x,center.z,extent))){
      const stream='w' in water,r=stream?water.w*.44:0
      for(const ring of stream?[water.p]:[water.p,...water.holes??[]])for(const [a,b,len] of segments(ring,!stream)){
        if(distSq(center.x,center.z,a,b)>(extent*1.42+r)**2)continue
        const t=along(center.x,center.z,a,b),x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t)
        const dx=.01*(a[1]-b[1])/len,dz=.01*(b[0]-a[0])/len
        if(!physics.wet(x+dx,z+dz)&&!physics.wet(x-dx,z-dz))continue
        const y=plan.floor(x,z)
        span('waterline',{a,b,r,base:y-1,top:y+2},0,'waterline/'+[...a,...b,r].join('/'))
      }
    }
    // The middle of a triangle stands for all of it: it belongs to one part.
    function on(id:string,vertices:V[],fallback:string,face:{part:string,code?:number,room?:Room}):Named{
      return made(id,fallback,()=>{
        const [a,b,c]=vertices
        return {...face,x:(a.x+b.x+c.x)/3,y:(a.y+b.y+c.y)/3,z:(a.z+b.z+c.z)/3}
      })
    }
    function triangle(id:string,part:string,vertices:V[],material:Named='hard',level=0){
      const [a,b,c]=vertices
      if(planes)for(const {axis,min,max} of planes){
        const x=a.dot(axis),y=b.dot(axis),z=c.dot(axis)
        if(Math.max(x,y,z)<min||Math.min(x,y,z)>max)return
      }
      if(!new Box3().setFromPoints(vertices).intersectsBox(box))return
      const normal=cross(delta(b,a),delta(c,a)).normalize()
      if(normal.lengthSq())add(id,part,{vertices,faces:[normal],edges:[[0,1],[1,2],[2,0]],radius:0},level,material)
    }
    const samples=new Map<number,V>()
    for(let i=Math.floor(min.x/2);i<=Math.floor(max.x/2);i++)for(let j=Math.floor(min.z/2);j<=Math.floor(max.z/2);j++){
      const tile=Math.floor(i/128)+'_'+Math.floor(j/128),sheet=ground.surfaces?.tiles.get(tile)
      const ids=sheet?.buckets.get(i+256*j)
      if(sheet&&ids){
        let recent=cached.get(sheet)
        if(!recent)cached.set(sheet,recent=new Map())
        for(const id of ids){
          const row=recent.get(id)
          if(row&&!planes){
            if(row.bounds.intersectsBox(box))result.set(row.body.handle.id,row.body)
            continue
          }
          const {v,part}=sheet.face(id)
          if(v.every(p=>p[1]<min.y)||v.every(p=>p[1]>max.y))continue
          const vertices=v.map(p=>new V().fromArray(p)),name='terrain/'+tile+'/'+id
          triangle(name,part.id,vertices,on(name,vertices,[1,2,7].includes(part.code)?'turf':part.code===5?'road':'hard',{part:part.id,code:part.code}))
          const body=result.get(name)
          if(body&&!planes){
            if(recent.size>=128)recent.clear()
            recent.set(id,{body,bounds:new Box3().setFromPoints(vertices)})
          }
        }
      }
      // Includes surveyed plates, bridge decks and sites without a streamed sheet.
      const x=i*2,z=j*2
      const floor=(x:number,z:number)=>{
        const key=x*65536+z
        let v=samples.get(key)
        if(!v){v=new V(x,plan.floor(x,z),z);samples.set(key,v)}
        return v
      }
      if(sheet&&Math.abs(plan.floor(x+1,z+1)-ground.finished(x+1,z+1))<1e-6)continue
      const a=floor(x,z),b=floor(x+2,z),c=floor(x,z+2),d=floor(x+2,z+2)
      for(const [k,face] of [[a,c,b],[b,c,d]].entries()){
        const id='plan/'+i+'/'+j+'/'+k
        triangle(id,'floor',face,on(id,face,'hard',{part:'floor'}))
      }
    }
    function leaf(id:string,x:number,z:number,yaw:number,width:number,base:number,height:number,r:number,level=0){
      const end=(s:number)=>local(x,z,yaw,s*Math.max(0,width/2-r),0)
      span('door',{a:end(-1),b:end(1),r,base,top:base+height},level,id)
    }
    function roomFaces(r:Room){
      grid('furniture',r.barriers,r.level)
      const key='room/'+r.l.b.id+'/'+r.level+'/'
      const rect=new Box3()
      for(const x of [min.x,max.x])for(const z of [min.z,max.z]){
        const [u,v]=r.toRoom([x,z])
        rect.expandByPoint(new V(u,0,v))
      }
      const [x,z,u,v]=r.bounds
      if(rect.max.x<x||rect.min.x>u||rect.max.z<z||rect.min.z>v)return
      for(const [i,child] of r.group.children.entries()){
        const door=child.userData.swingLeaf
        if(!door)continue
        const [px,pz]=r.world(...local(child.position.x,child.position.z,child.rotation.y,door.middle,0))
        leaf(key+'leaf/'+i,px,pz,r.yaw+child.rotation.y,door.width,r.y+child.position.y+.026,door.height,door.depth/2,r.level)
      }
      // Room geometry contains the openings, nosings, risers, undersides
      // and variable headroom. Use every layer including hidden neighbours.
      for(const glass of [false,true]){
        const mesh=glass?r.glazing:r.body
        if(!mesh?.index)continue
        const prop=glass?'glassLens':'lens'
        const index=r[prop]??=new CameraMesh(mesh.attributes.position.array,mesh.index.array)
        const point=(k:number)=>{
          const pos=index.p,j=index.indices[k]*3
          const [x,z]=r.world(pos[j],pos[j+2])
          return new V(x,r.y+pos[j+1],z)
        }
        for(const i of index.facesIn(rect.min.x,min.y-r.y,rect.min.z,rect.max.x,max.y-r.y,rect.max.z)){
          const id=key+prop+'/'+i,face=[point(i),point(i+1),point(i+2)]
          // Only what lies level underfoot is floor. The rest is wall.
          const flat=!glass&&Math.max(...face.map(p=>p.y))-Math.min(...face.map(p=>p.y))<.02
          triangle(id,glass?'glass':'room',face,flat?on(id,face,'wall',{part:'room',room:r}):'wall',r.level)
        }
      }
    }
    const candidates=new Set(plan.blocks.around(center.x,center.z,extent+4))
    for(const layout of candidates){
      const room=rooms.live.get(layout)
      if(room)for(const layer of room.layers??[room])roomFaces(layer)
      const item=sound.architecture?.live.get(layout)
      if(!item)continue
      for(const pane of exterior.get(item.group)??[])span('glass',{...pane,r:.005})
      for(const [i,panel] of item.panels.entries()){
        const id='entry/'+layout.b.id+'/'+i
        if(item.bank?.visible||!panel.parts){
          leaf(id,...panel.center,panel.yaw,panel.width,panel.y,panel.height,.04)
          continue
        }
        for(const [j,part] of panel.parts.entries()){
          const left=panel.leftSwingWidth
          const w=panel.telescoping?panel.width/4+.012:left?(j?panel.width-left:left):panel.width/panel.parts.length
          leaf(id+'/'+j,part.position.x,part.position.z,part.rotation.y,w,panel.y,panel.height,.04)
        }
      }
    }
    return [...result.values()]
  }
}
