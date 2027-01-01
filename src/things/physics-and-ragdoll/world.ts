import {Box3,Vector3 as V,Matrix3} from 'three'
import {CameraMesh} from '../../camera-mesh.ts'
import {Grid,along,distSq,lerp,local,segments,type Pt} from '../../geo.ts'
import type {Barrier,Bounds} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Faces} from '../ground-surfaces/faces.ts'
import {tileAt} from '../ground-surfaces/tiles.ts'
import {exterior} from '../audio-system/panes.ts'
import {Body} from './body.ts'
import {axes,cross,delta,type Geometry} from './shapes.ts'
import type {Face,GroundLink} from './ground.ts'
import type {Material} from './impulses.ts'

export type Plane={axis:V,min:number,max:number}
export type World=((swept:Box3,planes?:Plane[],moving?:Body)=>Body[]) & {
  // Opt in only for read-only use of the bounds and planes during this call.
  borrowsBounds?:boolean
}
type Named=string|(()=>string)
type Span=Pick<Barrier,'a'|'b'|'base'|'top'>

// Match Grid.around's cell and insertion order without creating a generator
// and iterators per layer of every vehicle sweep. Honour custom providers.
function visit<T>(grid:Grid<T>,center:V,r:number,accept:(item:T)=>void){
  if(grid.around!==Grid.prototype.around){
    for(const item of grid.around(center.x,center.z,r))accept(item)
    return
  }
  if(!grid.cells.size)return
  const {x,z}=center,size=grid.size
  const right=Math.floor((x+r)/size),first=Math.floor((z-r)/size),last=Math.floor((z+r)/size)
  for(let i=Math.floor((x-r)/size);i<=right;i++)for(let j=first;j<=last;j++){
    const row=grid.cells.get(i*16384+j)
    if(row)for(let k=0;k<row.length;k++)accept(row[k])
  }
}
function nearby<T>(grid:Grid<T>,center:V,r:number){
  let found:Set<T>|undefined
  visit(grid,center,r,item=>{
    found??=new Set()
    found.add(item)
  })
  return found??[]
}

function staticBody(id:string,part:string,g:Geometry,level:number,material:Named){
  const p=g.vertices[0]
  const vertices=g.vertices.map(v=>delta(v,p))
  const reach=Math.max(...vertices.map(v=>v.length()))+g.radius
  return new Body({id,owner:'world',mode:'static',group:'world',level,parts:[],position:p.toArray()},0,
    {lobes:[{...g,vertices,reach,id:part,get material(){return typeof material==='string'?material:material()}}],center:new V(),tensor:new Matrix3()})
}

// A road cell can have hundreds of cut faces. Keep the exact published
// coordinates together and construct bodies only for survivors. Append
// a box per eight consecutive faces in dense cells, in publication order.
const batchSize=8,cellLimit=512,faceLimit=4096
type Points=Float32Array|Float64Array
type Cell={ids:ArrayLike<number>,points:Points,low:number,high:number}
type SheetCache={tile:string,serial:number,cells:Map<number,Cell>,size:number,recent:Map<number,Body>}
function precisePoints(sheet:Faces,ids:ArrayLike<number>,extra:number){
  const points=new Float64Array(9*ids.length+extra)
  let k=0
  for(let i=0;i<ids.length;i++)for(const p of sheet.face(ids[i]).v){
    points[k++]=p[0];points[k++]=p[1];points[k++]=p[2]
  }
  return points
}
function readCell(sheet:Faces,key:number):Cell{
  const ids=sheet.buckets.get(key)??[]
  const extra=ids.length>=batchSize?6*Math.ceil(ids.length/batchSize):0
  const points=sheet.copyPositions?.(ids,extra)??precisePoints(sheet,ids,extra)
  const end=9*ids.length
  let low=Infinity,high=-Infinity,offset=end
  for(let start=0;start<end;start+=9*batchSize){
    const stop=Math.min(end,start+9*batchSize)
    let minX=Infinity,minY=Infinity,minZ=Infinity,maxX=-Infinity,maxY=-Infinity,maxZ=-Infinity
    for(let k=start;k<stop;k+=3){
      minY=Math.min(minY,points[k+1]);maxY=Math.max(maxY,points[k+1])
      if(extra){
        minX=Math.min(minX,points[k]);maxX=Math.max(maxX,points[k])
        minZ=Math.min(minZ,points[k+2]);maxZ=Math.max(maxZ,points[k+2])
      }
    }
    low=Math.min(low,minY);high=Math.max(high,maxY)
    if(extra){
      points[offset++]=minX;points[offset++]=minY;points[offset++]=minZ
      points[offset++]=maxX;points[offset++]=maxY;points[offset++]=maxZ
    }
  }
  return {ids,points,low,high}
}
// Test the two extreme corners along the chassis' side axis. Use the same
// arithmetic as the vertex test so a face on either plane stays eligible.
function outside(points:Points,i:number,plane:Plane){
  const {axis:{x,y,z},min,max}=plane
  const minX=points[i],minY=points[i+1],minZ=points[i+2],maxX=points[i+3],maxY=points[i+4],maxZ=points[i+5]
  return (x<0?minX:maxX)*x+(y<0?minY:maxY)*y+(z<0?minZ:maxZ)*z<min||
    (x<0?maxX:minX)*x+(y<0?maxY:minY)*y+(z<0?maxZ:minZ)*z>max
}
function intersects(points:Points,k:number,box:Box3,planes?:Plane[]){
  const ax=points[k],ay=points[k+1],az=points[k+2]
  const bx=points[k+3],by=points[k+4],bz=points[k+5]
  const cx=points[k+6],cy=points[k+7],cz=points[k+8]
  // The chassis sends its vertical axis first, so most road faces can
  // be excluded with that single projection, even on banked roads.
  if(planes)for(let i=0;i<planes.length;i++){
    const {axis:{x,y,z},min,max}=planes[i]
    const a=ax*x+ay*y+az*z,b=bx*x+by*y+bz*z,c=cx*x+cy*y+cz*z
    if(a<min&&b<min&&c<min||a>max&&b>max&&c>max)return false
  }
  const {min,max}=box
  return Math.max(ay,by,cy)>=min.y&&Math.min(ay,by,cy)<=max.y&&
    Math.max(ax,bx,cx)>=min.x&&Math.min(ax,bx,cx)<=max.x&&
    Math.max(az,bz,cz)>=min.z&&Math.min(az,bz,cz)<=max.z
}

// Borrow the spatial indexes, never the camera visibility or walker height.
// The live grids and sheets still select candidates on every query, even
// when the underlying geometry from the last query can be reused.
// `register` receives each ground material before a triangle first uses it.
export function liveWorld(ctx:Pick<Context,'physics'|'ground'|'plan'|'rooms'|'sound'>,register?:(name:string,material:Material)=>void):World{
  const {physics,ground,plan,rooms,sound}=ctx
  // A Faces sheet belongs to one published terrain revision. Keep only
  // recently touched triangles, and never carry them into a new sheet.
  let cached=new WeakMap<Faces,SheetCache>(),serial=0
  let revision=ground.surfaces?.revision,original=ground.surfaces?.original,floorFn=plan.floor,finished=ground.finished
  let barriers=new WeakMap<Span,{body:Body,x:number,z:number,u:number,v:number,r:number,base:number,top:number}>(),built=0
  const decks=new Map<string,{a:number,b:number,c:number,body:Body}>()
  // Triangles are rebuilt far more often than they are touched, so a face asks
  // for its ground only when a contact needs it, and keeps the answer.
  const named=new Map<string,string>(),registered=new Set<string>()
  let link:GroundLink|undefined,version=-1,sheets:number|undefined
  // The middle of a triangle stands for all of it: it belongs to one part.
  const on=(id:string,vertices:V[],fallback:string,face:Pick<Face,'part'|'code'|'room'>)=>()=>{
    const now=physics.ground
    if(!now||!register)return fallback
    const revision=ground.surfaces?.revision
    if(now!==link||now.version!==version||revision!==sheets||named.size>=2048){
      named.clear()
      link=now;version=now.version;sheets=revision
    }
    let name=revision===undefined?undefined:named.get(id)
    if(name===undefined){
      const [a,b,c]=vertices
      const material=now.material({...face,x:(a.x+b.x+c.x)/3,y:(a.y+b.y+c.y)/3,z:(a.z+b.z+c.z)/3})
      name=material.name
      if(!registered.has(name)){register(name,material);registered.add(name)}
      if(revision!==undefined)named.set(id,name)
    }
    return name
  }
  // Keep one set of visitors and their scratch vector for the next sweep.
  // A callback can start a nested query. Only a completed scan is reusable.
  let idle:World|undefined
  function scanner():World{
    const center=new V(),empty=new Box3()
    let box=empty,min=box.min,max=box.max,extent=0,planes:Plane[]|undefined,moving:Body|undefined
    let result:Map<string,Body>|undefined,seen:Set<Barrier>|undefined
    function include(body:Body){
      (result??=new Map()).set(body.handle.id,body)
    }
    function outsideSpan(a:Pt,b:Pt,base:number,top:number,r:number){
      return max.y<base||min.y>top||Math.max(a[0],b[0])+r<min.x||Math.min(a[0],b[0])-r>max.x||
        Math.max(a[1],b[1])+r<min.z||Math.min(a[1],b[1])-r>max.z
    }
    function span(name:string,line:Span,r:number,level=0,id?:string){
      const {a,b,base,top}=line
      if(outsideSpan(a,b,base,top,r))return
      includeSpan(name,a,b,base,top,r,level,id,id===undefined?line:undefined)
    }
    function includeSpan(name:string,a:Pt,b:Pt,base:number,top:number,r:number,level=0,id?:string,line?:Span){
      // Only grid barriers have stable object identities. A parked car
      // or room can also move an existing line in place.
      const prior=line&&barriers.get(line)
      if(prior&&prior.x===a[0]&&prior.z===a[1]&&prior.u===b[0]&&prior.v===b[1]&&prior.r===r&&
        prior.base===base&&prior.top===top&&prior.body.level===level&&prior.body.lobes[0].id===name){
        if(!result?.has(prior.body.handle.id))include(prior.body)
        return
      }
      id??=name+'/'+[...a,...b,r,base,top].join('/')
      if(result?.has(id))return
      const points=[new V(a[0],base,a[1]),new V(a[0],top,a[1]),new V(b[0],base,b[1]),new V(b[0],top,b[1])]
      const side=cross(delta(points[2],points[0]),axes[1]).normalize()
      const body=staticBody(id,name,{vertices:points,faces:[axes[1],side],edges:[[0,1],[0,2],[1,3],[2,3]],radius:r,flat:true},level,'wall')
      include(body)
      if(line){
        if(built>=512){barriers=new WeakMap();built=0}
        barriers.set(line,{body,x:a[0],z:a[1],u:b[0],v:b[1],r,base,top});built++
      }
    }
    let layer='',height=0
    function barrier(line:Barrier){
      // A retired vehicle door remains in the transient grid until the next
      // frame. Match Bounds.blocked while the walker checks the landing.
      // A cycle beside the fallen player is no wall either, or it could pin them.
      if(layer==='vehicles'&&(line.breached||line.loose)||seen?.has(line)||physics.bodies?.cars?.proxy(line,moving))return
      seen??=new Set()
      seen.add(line)
      span(layer,line,line.r,height)
    }
    function grid(name:string,bounds?:Bounds,level=0){
      if(!bounds)return
      layer=name;height=level
      visit(bounds.grid,center,extent,barrier)
    }
    function barriersInRange(){
      grid('walls',physics.walls)
      grid('headers',physics.headers)
      grid('closure',physics.closure)
      grid('parcels',physics.parcels)
      grid('coach',physics.coach)
      grid('outdoor',physics.outdoor)
      grid('vehicles',physics.vehicles)
      grid('furniture',physics.furniture,rooms.active?.level)
      // Retain Driving's dry boundary without making a water surface solid
      // to thrown props. Physics.wet owns bridge and cove exclusions.
      if(planes&&physics.streams)for(const water of nearby(physics.streams,center,extent)){
        const stream='w' in water,r=stream?water.w*.44:0
        for(const ring of stream?[water.p]:[water.p,...water.holes??[]])for(const [a,b,len] of segments(ring,!stream)){
          if(distSq(center.x,center.z,a,b)>(extent*1.42+r)**2)continue
          const t=along(center.x,center.z,a,b),x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t)
          const dx=.01*(a[1]-b[1])/len,dz=.01*(b[0]-a[0])/len
          if(!physics.wet(x+dx,z+dz)&&!physics.wet(x-dx,z-dz))continue
          const y=plan.floor(x,z)
          span('waterline',{a,b,base:y-1,top:y+2},r,0,'waterline/'+[...a,...b,r].join('/'))
        }
      }
    }
    function triangle(id:string,part:string,vertices:V[],material:Named='hard',level=0){
      if(result?.has(id))return
      const [a,b,c]=vertices
      if(planes)for(const {axis,min,max} of planes){
        const x=a.dot(axis),y=b.dot(axis),z=c.dot(axis)
        if(Math.max(x,y,z)<min||Math.min(x,y,z)>max)return
      }
      if(!new Box3().setFromPoints(vertices).intersectsBox(box))return
      // A plan ID fixes the three horizontal positions. Reuse its
      // geometry only if all three live floor samples also agree.
      const deck=revision!==undefined&&id.startsWith('plan/')
      if(deck){
        const prior=decks.get(id)
        if(prior&&prior.a===a.y&&prior.b===b.y&&prior.c===c.y){include(prior.body);return}
      }
      const normal=cross(delta(b,a),delta(c,a)).normalize()
      if(!normal.lengthSq())return
      const body=staticBody(id,part,{vertices,faces:[normal],edges:[[0,1],[1,2],[2,0]],radius:0},level,material)
      include(body)
      if(deck){
        if(decks.size>=128)decks.clear()
        decks.set(id,{a:a.y,b:b.y,c:c.y,body})
      }
    }
    let samples:Map<number,V>|undefined
    function floor(x:number,z:number){
      const key=x*65536+z
      let v=samples?.get(key)
      if(!v){v=new V(x,plan.floor(x,z),z);(samples??=new Map()).set(key,v)}
      return v
    }
    function groundInRange(){
      const surfaces=ground.surfaces
      if(revision!==surfaces?.revision||original!==surfaces?.original||floorFn!==plan.floor||finished!==ground.finished){
        revision=surfaces?.revision;original=surfaces?.original;floorFn=plan.floor;finished=ground.finished
        cached=new WeakMap();decks.clear()
      }
      // An unversioned sheet can edit its bucket or vertices in place.
      // Share its cell data and bodies only within this scan.
      const bySheet=surfaces&&revision===undefined?new WeakMap<Faces,SheetCache>():cached
      let tx=Infinity,tz=Infinity,sheet:Faces|undefined,cache:SheetCache|undefined
      for(let i=Math.floor(min.x/2);i<=Math.floor(max.x/2);i++)for(let j=Math.floor(min.z/2);j<=Math.floor(max.z/2);j++){
        const x=i*2,z=j*2
        if(Math.floor(i/128)!==tx||Math.floor(j/128)!==tz){
          tx=Math.floor(i/128);tz=Math.floor(j/128)
          const tile=tileAt(x,z)
          sheet=surfaces?.tiles.get(tile)
          cache=sheet&&bySheet.get(sheet)
          if(sheet&&cache?.tile!==tile)bySheet.set(sheet,cache={tile,serial:++serial,cells:new Map(),size:0,recent:new Map()})
        }
        if(sheet&&cache){
          const key=i+256*j
          let cell=cache.cells.get(key)
          if(!cell){
            cell=readCell(sheet,key)
            // Free an eighth of the budget in insertion order. A full
            // flush discards the roads the rest of the fleet just read.
            if(cache.size>=faceLimit||cache.cells.size>=cellLimit)for(const [old,row] of cache.cells){
              cache.cells.delete(old);cache.size-=row.ids.length
              if(cache.size<=faceLimit*7/8&&cache.cells.size<=cellLimit*7/8)break
            }
            cache.cells.set(key,cell);cache.size+=cell.ids.length
          }
          const {ids,points}=cell
          if(cell.high>=min.y&&cell.low<=max.y)for(let k=0;k<ids.length;k++){
            if(k%batchSize===0&&ids.length>=batchSize&&planes?.[1]&&
              outside(points,9*ids.length+6*(k/batchSize),planes[1])){
              k+=batchSize-1
              continue
            }
            if(!intersects(points,9*k,box,planes))continue
            const id=ids[k],previous=cache.recent.get(id)
            if(previous){
              include(previous)
              continue
            }
            const {v,part}=sheet.face(id)
            const vertices=v.map(p=>new V().fromArray(p)),name='terrain/'+cache.tile+'/'+id
            triangle(name,part.id,vertices,on(cache.serial+'/'+name,vertices,[1,2,7].includes(part.code)?'turf':part.code===5?'road':'hard',{part:part.id,code:part.code}))
            const body=result?.get(name)
            if(body){
              // Keep the other 127 recently built faces, even mid-sweep.
              if(cache.recent.size>=128)cache.recent.delete(cache.recent.keys().next().value!)
              cache.recent.set(id,body)
            }
          }
          // A boarding ramp can move without a new terrain publication.
          if(Math.abs(plan.floor(x+1,z+1)-ground.finished(x+1,z+1))<1e-6)continue
        }
        // Includes surveyed plates, bridge decks and sites without a streamed sheet.
        const a=floor(x,z),b=floor(x+2,z),c=floor(x,z+2),d=floor(x+2,z+2)
        for(const [k,face] of [[a,c,b],[b,c,d]].entries()){
          const id='plan/'+i+'/'+j+'/'+k
          // The same plan ID can sample a different material at a new height.
          const height=(face[0].y+face[1].y+face[2].y)/3
          triangle(id,'floor',face,on(id+'/'+height,face,'hard',{part:'floor'}))
        }
      }
    }
    function leaf(id:string,x:number,z:number,yaw:number,width:number,base:number,height:number,r:number,level=0){
      // A rotated leaf can extend at most half its length along either axis.
      // Add the radius last to keep the same rounding at contact as span.
      const half=Math.max(0,width/2-r)
      if(max.y<base||min.y>base+height||x+half+r<min.x||x-half-r>max.x||z+half+r<min.z||z-half-r>max.z)return
      const end=(s:number)=>local(x,z,yaw,s*half,0)
      span('door',{a:end(-1),b:end(1),base,top:base+height},r,level,id)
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
    function roomsInRange(){
      const candidates=nearby(plan.blocks,center,extent+4)
      for(const layout of candidates){
        const room=rooms.live.get(layout)
        if(room)for(const layer of room.layers??[room])roomFaces(layer)
        const item=sound.architecture?.live.get(layout)
        if(!item)continue
        // Read panes separately from the different barrier shapes so V8
        // can test their heights without allocating numbers for each window.
        for(const pane of exterior.get(item.group)??[]){
          const {a,b,base,top}=pane
          if(!outsideSpan(a,b,base,top,.005))includeSpan('glass',a,b,base,top,.005)
        }
        const {panels}=item
        for(let i=0;i<panels.length;i++){
          const panel=panels[i]
          const id='entry/'+layout.b.id+'/'+i
          if(item.bank?.visible||!panel.parts){
            const {center}=panel
            leaf(id,center[0],center[1],panel.yaw,panel.width,panel.y,panel.height,.04)
            continue
          }
          const parts=panel.parts
          for(let j=0;j<parts.length;j++){
            const part=parts[j]
            const left=panel.leftSwingWidth
            const w=panel.telescoping?panel.width/4+.012:left?(j?panel.width-left:left):panel.width/panel.parts.length
            leaf(id+'/'+j,part.position.x,part.position.z,part.rotation.y,w,panel.y,panel.height,.04)
          }
        }
      }
    }
    return (bounds,clipping,body)=>{
      box=bounds;min=box.min;max=box.max;planes=clipping;moving=body
      bounds.getCenter(center)
      extent=Math.max(max.x-min.x,max.z-min.z)/2
      barriersInRange();groundInRange();roomsInRange()
      const hits=result?[...result.values()]:[]
      result=undefined;seen=undefined;samples=undefined
      box=empty;min=box.min;max=box.max;planes=undefined;moving=undefined
      return hits
    }
  }
  const query:World=(box,planes,moving)=>{
    const run=idle??scanner()
    idle=undefined
    const hits=run(box,planes,moving)
    idle=run
    return hits
  }
  query.borrowsBounds=true
  return query
}
