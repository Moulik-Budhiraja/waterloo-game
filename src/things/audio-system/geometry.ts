import {Grid,bounds,distSq,inRing,local,clamp,type Pt,type Ring} from '../../geo.ts'
import {stopHeight,storeys} from '../../levels.ts'
import type {Barrier} from '../../physics.ts'
import type {Room} from '../../room.ts'
import type {Layout} from '../../layout.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Shape,Material,Point} from './index.ts'
import {exterior,type Pane} from './panes.ts'

type Surface={shape:Shape,material:Material}
type Span=Pane & {r:number}
type Plate={y:number,outer:Ring,holes:Ring[]}
type Part={span?:Span,plate?:Plate,item:Surface}
const pair=(p:Point):Pt=>[p.x,p.z]
const value=(m:Material)=>(m.kind==='opening'?0:m.kind==='glass'?.5:m.kind==='solid door'?.75:1)*(1-clamp(m.open??0,0,1))
class Ray {
  x:number;y:number;z:number;dx:number;dy:number;dz:number;trim:number
  constructor(a:Point,b:Point){
    this.x=a.x;this.y=a.y;this.z=a.z
    this.dx=b.x-a.x;this.dy=b.y-a.y;this.dz=b.z-a.z
    this.trim=.01/Math.hypot(this.dx,this.dy,this.dz)
  }
  // Clip in elevation first, then find the closest pair on two finite segments.
  hit({a,b,base,top,r}:Span){
    const {x,y,z,dx,dy,dz,trim}=this
    let lo=trim,hi=1-trim
    if(dy){
      lo=Math.max(lo,((dy>0?base:top)-y)/dy)
      hi=Math.min(hi,((dy>0?top:base)-y)/dy)
      if(lo>hi)return -1
    }else if(y<base||y>top)return -1
    const u=b[0]-a[0],v=b[1]-a[1],den=dx*v-dz*u
    const t=den?clamp(((a[0]-x)*v-(a[1]-z)*u)/den,lo,hi):lo
    const rr=r*r+1e-12
    if(distSq(x+t*dx,z+t*dz,a,b)<=rr)return t
    if(distSq(x+hi*dx,z+hi*dz,a,b)<=rr)return hi
    if(distSq(x+lo*dx,z+lo*dz,a,b)<=rr)return lo
    const d=dx*dx+dz*dz
    if(d)for(const p of [a,b]){
      const s=clamp(((p[0]-x)*dx+(p[1]-z)*dz)/d,lo,hi)
      if((x+s*dx-p[0])**2+(z+s*dz-p[1])**2<=rr)return s
    }
    return -1
  }
  plate({y,outer,holes}:Plate){
    const t=(y-this.y)/this.dy
    if(!(t>=this.trim&&t<=1-this.trim))return false
    const x=this.x+t*this.dx,z=this.z+t*this.dz
    return inRing(x,z,outer)&&!holes.some(h=>inRing(x,z,h))
  }
  visit<T>(grid:Grid<T>,fn:(v:T)=>void){
    const {x,z,dx,dz}=this,s=grid.size
    let i=Math.floor(x/s),j=Math.floor(z/s)
    const sx=Math.sign(dx),sz=Math.sign(dz)
    let tx=dx?((i+(sx>0?1:0))*s-x)/dx:Infinity,tz=dz?((j+(sz>0?1:0))*s-z)/dz:Infinity
    const seen=new Set<T>()
    const cell=(i:number,j:number)=>{
      const list=grid.cells.get(i*16384+j)
      if(list)for(const q of list)if(!seen.has(q)){seen.add(q);fn(q)}
    }
    for(;;){
      cell(i,j)
      if(!dx&&x===i*s)cell(i-1,j)
      if(!dz&&z===j*s)cell(i,j-1)
      if(!dx&&!dz&&x===i*s&&z===j*s)cell(i-1,j-1)
      if(Math.min(tx,tz)>1)break
      if(tx===tz){cell(i+sx,j);cell(i,j+sz)}
      if(tx<=tz){i+=sx;tx+=s/Math.abs(dx)}
      else{j+=sz;tz+=s/Math.abs(dz)}
    }
  }
}
type World=Pick<Context,'physics'|'rooms'|'plan'|'sound'>
export class Geometry {
  world?:World
  extra=new Grid<Part>(10)
  private revisionExtra=0
  private stacks=new WeakMap<Layout,Plate[]>()
  private floors=new WeakMap<Room,Plate[]>()
  private windows=new WeakMap<Pane[],Grid<Pane>>()
  private revision:unknown[]=[]
  private previous=new Map<string,number>()
  // Compare live identities and panel fractions once per batch. Rotation alone
  // leaves the previous ear-to-source paths valid. Retain only one batch.
  paths(ear:Point){
    const w=this.world,rev:unknown[]=[ear.x,ear.y,ear.z,this.extra,this.revisionExtra]
    if(w){
      rev.push(w.physics.walls.grid,w.physics.headers.grid,w.physics.closure,w.plan.blocks)
      for(const r of w.rooms.live.values())rev.push(r,r.barriers.grid)
      if(w.sound.architecture)for(const m of w.sound.architecture.live.values()){
        rev.push(m,m.bank?.visible)
        for(const p of m.panels)rev.push(p.open)
      }
    }
    const same=rev.length===this.revision.length&&rev.every((v,i)=>v===this.revision[i])
    const previous=this.previous,current=this.previous=new Map<string,number>()
    this.revision=rev
    return (p:Point)=>{
      const id=p.x+','+p.y+','+p.z+','+(p.shell??'')
      const s=current.get(id)??(same?previous.get(id):undefined)??this.trace(ear,p)
      current.set(id,s)
      return s
    }
  }
  // A door changes only the cells touched by that leaf. Keep independent
  // entries for coincident surfaces and retire the old footprint even if
  // the owner moved the shape in place before publishing a replacement.
  insert(item:Surface){
    const grid=this.extra,s=item.shape
    const span='a' in s?{a:pair(s.a),b:pair(s.b),r:s.radius,base:s.base,top:s.top}:undefined
    const plate='polygon' in s?{y:s.polygon[0].y,outer:s.polygon.map(pair),holes:s.holes?.map(h=>h.map(pair))??[]}:undefined
    const part={item,span,plate}
    const box=span?bounds([span.a,span.b]):bounds(plate!.outer),pad=span?.r??0
    grid.addBox(part,box,pad)
    this.revisionExtra++
    return ()=>{
      const [x,z,u,v]=box,n=grid.size
      for(let i=Math.floor((x-pad)/n);i<=Math.floor((u+pad)/n);i++){
        for(let j=Math.floor((z-pad)/n);j<=Math.floor((v+pad)/n);j++){
          const key=grid.key(i*n,j*n),cell=grid.cells.get(key)
          if(!cell)continue
          const k=cell.indexOf(part)
          if(k<0)continue
          if(cell.length===1)grid.cells.delete(key)
          else cell.splice(k,1)
        }
      }
      this.revisionExtra++
    }
  }
  rebuild(items:Iterable<Surface>){
    this.extra=new Grid<Part>(10)
    for(const item of items)this.insert(item)
  }
  private glazed(panes:Pane[]|undefined,x:number,y:number,z:number,room?:Room){
    if(!panes?.length)return false
    let grid=this.windows.get(panes)
    if(!grid){
      grid=new Grid<Pane>(4)
      for(const p of panes)grid.addBox(p,bounds([p.a,p.b]),.24)
      this.windows.set(panes,grid)
    }
    if(room){[x,z]=room.toRoom([x,z]);y-=room.y}
    return grid.at(x,z)?.some(p=>y>=p.base&&y<=p.top&&distSq(x,z,p.a,p.b)<.24**2)
  }
  plates(l:Layout){
    let coarse=this.stacks.get(l)
    if(!coarse){
      const {p:outer,holes=[],base,h}=l.b
      coarse=storeys(l).map(level=>({level,outer,holes,y:base+stopHeight(l,level)+.025}))
      coarse.push({outer,holes,y:base+h})
      this.stacks.set(l,coarse)
    }
    const room=this.world?.rooms.live.get(l)
    if(!room)return coarse
    const layers=room.layers??[room]
    const result=coarse.filter(p=>!layers.some(r=>'level' in p&&p.level===r.level))
    for(const r of layers){
      let plates=this.floors.get(r)
      if(!plates){
        const ring=(p:Ring)=>p.map(q=>r.world(...q)),holes=[...r.holes,...r.floorVoids].map(ring)
        plates=[r.outer,...r.annexes??[]].map(p=>({outer:ring(p),holes,y:r.y}))
        this.floors.set(r,plates)
      }
      result.push(...plates)
    }
    return result
  }
  trace(a:Point,b:Point){
    const ray=new Ray(a,b)
    if(!(ray.trim<.5))return 0
    let strength=0
    const spans:{span:Span,item:Surface}[]=[],holes:{plate:Plate,item:Surface}[]=[]
    const matches=(item:Surface,l?:Layout)=>!item.shape.replacement||item.shape.replacement.layout===String(l?.b.id)
    if(this.extra.cells.size)ray.visit(this.extra,({item,span,plate})=>{
      if(b.shell&&item.shape.replacement?.layout===b.shell)return
      if(span&&ray.hit(span)>=0){
        if(item.material.kind==='opening'||item.shape.replacement)spans.push({span,item})
        strength=Math.max(strength,value(item.material))
      }
      if(plate&&ray.plate(plate)){
        if(item.material.kind==='opening'||item.shape.replacement)holes.push({plate,item})
        strength=Math.max(strength,value(item.material))
      }
    })
    const w=this.world
    if(!w||strength===1)return strength
    const skip=(l?:Layout)=>b.shell!==undefined&&String(l?.b.id)===b.shell
    const covered=(x:number,y:number,z:number,l?:Layout)=>spans.some(({span:s,item})=>{
      if(!matches(item,l)||y<s.base||y>s.top||distSq(x,z,s.a,s.b)>(s.r+.001)**2)return false
      const replace=item.shape.replacement
      if(!replace)return true
      const e=l?.edges[replace.edge]
      if(!e||distSq(x,z,e.a,e.b)>.25**2)return false
      const u=(x-e.a[0])*Math.cos(e.yaw)-(z-e.a[1])*Math.sin(e.yaw)
      return u>=replace.interval[0]&&u<=replace.interval[1]
    })
    const wall=(v:Barrier,room?:Room)=>{
      if(strength===1||skip(v.owner)||room&&v.top-room.y<1.8)return
      const t=ray.hit(v)
      if(t<0)return
      const x=a.x+t*ray.dx,y=a.y+t*ray.dy,z=a.z+t*ray.dz
      if(covered(x,y,z,v.owner??room?.l))return
      const model=v.owner&&w.sound.architecture?.live.get(v.owner)
      const glass=model&&this.glazed(exterior.get(model.group),x,y,z)||room&&this.glazed(room.panes,x,y,z,room)
      strength=Math.max(strength,glass?.5:1)
    }
    ray.visit(w.physics.walls.grid,wall)
    ray.visit(w.physics.headers.grid,wall)
    if(w.physics.closure)ray.visit(w.physics.closure.grid,wall)
    if(strength<1)ray.visit(w.plan.blocks,l=>{
      if(strength===1||skip(l))return
      const room=w.rooms.live.get(l)
      if(room)for(const r of room.layers??[room])if(r.y<=Math.max(a.y,b.y)+.3&&r.y+r.h+.5>=Math.min(a.y,b.y))
        ray.visit(r.barriers.grid,v=>wall(v,r))
      if(ray.dy)for(const p of this.plates(l))if(ray.plate(p)&&!holes.some(({plate,item})=>matches(item,l)&&Math.abs(plate.y-p.y)<.001)){strength=1;return}
      const model=w.sound.architecture?.live.get(l)
      if(model)for(const d of model.panels){
        const edge=(side:number)=>local(...d.center,d.yaw,side*d.width/2,0)
        const t=ray.hit({a:edge(-1),b:edge(1),base:d.y,top:d.y+d.height,r:0})
        if(t>=0&&!covered(a.x+t*ray.dx,a.y+t*ray.dy,a.z+t*ray.dz,l))
          strength=Math.max(strength,(d.timber?.75:.5)*(model.bank?.visible?1:1-clamp(d.open,0,1)))
      }
    })
    return strength
  }
}
