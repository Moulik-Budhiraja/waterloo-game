import type {Vec} from './shapes.ts'
import type {Body} from './body.ts'
import type {Space} from './space.ts'
import type {Context} from '../feature-modules/index.ts'
import type {WorldStreaming,AreaKey} from '../world-streaming/index.ts'

export type Availability={
  ready:(key:AreaKey)=>boolean
  request?:(key:AreaKey)=>void
  room?:(id:string,level:number)=>boolean
  locate?:(x:number,y:number,z:number)=>{id:string,level:number}|undefined
}
export function availability(world:WorldStreaming,ctx:Context):Availability{
  const surface=ctx.ground.surfaces
  return {
    ready:k=>!!world.page(k)&&(!surface||surface.pages.has(k)&&
      (!surface.terrain?.all.has(k)||surface.tiles.has(k))),
    request(k){
      // A travel ticket replaces the entire city under the player. Only
      // request a missing sheet inside the stream owner's current window.
      // Outside it, regionMissing remains pending until the next commit.
      const terrain=surface?.terrain
      if(!terrain||!world.page(k)||!surface.pages.has(k)||surface.tiles.has(k))return
      const {x,z}=ctx.player
      const [i,j]=k.split('_').map(Number)
      if(terrain.near(x,z).some(([a,b])=>i===a&&j===b))
        void terrain.load(i,j).catch(error=>{
          if(!ctx.signal.aborted&&error?.name!=='AbortError')console.warn('Physics ground unavailable',k,error)
        })
    },
    locate(x,y,z){
      for(const stack of ctx.rooms.live.values())for(const r of stack.layers??[stack]){
        if(y>=r.y-.005&&y<r.y+r.h&&r.inside(...r.toRoom([x,z])))return {id:String(r.l.b.id),level:r.level}
      }
    },
    room:(id,level)=>{
      for(const room of ctx.rooms.live.values())if(String(room.l.b.id)===id)
        return (room.layers??[room]).some(r=>r.level===level)
      return false
    }
  }
}

// A stream commit publishes all providers synchronously. Never query the
// sparse survey fallback for an uncommitted page. A pause belongs to the
// connected bodies, not the camera or an unrelated loaded part of the city.
export class Regions {
  private holds=new Map<string,Set<object>>()
  private waiting=new Set<string>()
  private source:Availability
  constructor(source:Availability){this.source=source}
  suspend(key:string){
    const tokens=this.holds.get(key)??new Set(),lease={}
    this.holds.set(key,tokens);tokens.add(lease)
    return ()=>{
      if(tokens.delete(lease)&&!tokens.size)this.holds.delete(key)
    }
  }
  missing(){return [...this.waiting].sort()}
  canRestore(position:Vec,room:string,level:number){
    if(!this.ready(position[0],position[2]))return false
    if(!this.source.room||!room.startsWith('["building",'))return true
    try{return this.source.room(String(JSON.parse(room)[1]),level)}catch{return false}
  }
  ready(x:number,z:number,request=false){
    const key:AreaKey=`${Math.floor(x/256)}_${Math.floor(z/256)}`
    if(this.holds.has(key))return false
    if(this.source.ready(key))return true
    if(request)this.source.request?.(key)
    return false
  }
  update(space:Space,contacts:ReadonlyMap<string,{pair:{a:Body,b:Body}}>,seconds:number,onMissing:(b:Body,key:string)=>void){
    const missing=new Set<string>(),checked=new Map<AreaKey,boolean>()
    const wait=(b:Body,key:string)=>{
      b.suspended=true
      if(missing.has(key))return
      missing.add(key)
      if(!this.waiting.has(key)){
        onMissing(b,key)
        if(!key.startsWith('room/'))this.source.request?.(key as AreaKey)
      }
    }
    for(const b of space.bodies.values()){
      b.suspended=false
      if(!b.mobile&&!b.drive)continue
      const {x,z}=b.p
      // A bounding sphere contains every rotation. Include the whole
      // translation and any target of a kinematic drive at a seam.
      let r=b.reach+.0021
      // Bound the entire parabola, including a reversal before the end.
      for(const load of b.loads)if(load.point)r+=.5*b.im*seconds*seconds*Math.hypot(load.v.x,load.v.z)
      const u=b.drive?.to.p.x??x+b.v.x*seconds,v=b.drive?.to.p.z??z+b.v.z*seconds
      const i0=Math.floor((Math.min(x,u)-r)/256),i1=Math.floor((Math.max(x,u)+r)/256)
      const j0=Math.floor((Math.min(z,v)-r)/256),j1=Math.floor((Math.max(z,v)+r)/256)
      if(i1-i0>64||j1-j0>64){wait(b,`${i1}_${j1}`);continue}
      for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
        const k:AreaKey=`${i}_${j}`
        let live=checked.get(k)
        if(live===undefined){live=!this.holds.has(k)&&this.source.ready(k);checked.set(k,live)}
        if(!live)wait(b,k)
      }
      if(b.handle.owner==='throws'&&this.source.locate&&this.source.room){
        const prior=b.room
        if(prior&&!this.source.room(prior.id,prior.level)){
          wait(b,'room/'+prior.id+'/'+prior.level)
        }else if(!b.suspended){
          b.room=this.source.locate(x,b.p.y,z)
          b.level=b.room?.level??0
        }
      }
      const id=b.support?.body.id
      if(b.support?.body.owner==='world'&&id?.startsWith('room/')&&this.source.room){
        const [,room,level]=id.split('/')
        if(!this.source.room(room,Number(level)))wait(b,'room/'+room+'/'+level)
      }
    }
    this.waiting=missing
    if(!missing.size)return
    let change=true
    while(change){
      change=false
      const connect=(a:Body,b:Body)=>{
        if(a.suspended===b.suspended||!a.mobile&&!a.drive||!b.mobile&&!b.drive)return
        a.suspended=b.suspended=change=true
      }
      for(const {a,b} of space.joints.values())connect(a,b)
      for(const {pair} of contacts.values())connect(pair.a,pair.b)
    }
  }
}
