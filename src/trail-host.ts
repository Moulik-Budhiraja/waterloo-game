import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {Object3D,Camera} from 'three'
import type {Walker,Physics} from './physics.ts'
import type {Crowd} from './crowd.ts'
import type {Conditions} from './weather.ts'
import type {Sound} from './sound.ts'
import {sample,type Stroll} from './paths.ts'
import {Ride,schedule,bell} from './trail.ts'
import {URL_BASE} from './graphics.ts'

function inside(x:number,z:number){
  const u=x-779.761,v=z-264.319
  const along=.6382*u+.7699*v
  return along>-35&&along<67&&Math.abs(.7699*u-.6382*v)<2.65
}

export class TrailHost {
  asset?:Object3D
  ride?:Ride
  events:ReturnType<typeof schedule>=[]
  day=0
  last=-1
  spent=-1
  pending=0
  reserved=false
  loading=false
  readonly scene:Object3D
  readonly crowd:Crowd
  readonly phys:Physics
  readonly sound:Sound
  readonly walks:Stroll[]
  constructor(scene:Object3D,crowd:Crowd,phys:Physics,sound:Sound){
    this.scene=scene;this.crowd=crowd;this.phys=phys;this.sound=sound
    this.walks=crowd.walks.paths.filter(m=>m.path.some(([x,z])=>Math.hypot(x-790,z-276)<120))
  }
  // The transit tick clears vehicle bounds every frame. Rebuild even on
  // frames between pose updates, before pedestrians and dogs are placed.
  protect(dt:number,elapsed:number){
    if(!this.ride||dt<=0||dt>.5)return
    for(const r of this.ride.riders){
      if(!r.root.visible)continue
      const {x,y,z}=r.root.position,a=r.root.rotation.y
      const dx=.57*Math.sin(a),dz=.57*Math.cos(a)
      this.phys.vehicles.line([x-dx,z-dz],[x+dx,z+dz],.35,y,y+1.8,false)
    }
    // Delay the route clock only on entry. Anyone already inside must
    // be able to walk out, and delayed walkers must not jump on release.
    for(const m of this.walks){
      sample(m,elapsed)
      if(!inside(m.x,m.z))continue
      sample(m,elapsed-dt)
      if(!inside(m.x,m.z))m.time-=dt
    }
  }
  close(){
    this.ride?.dispose()
    this.ride=undefined
    this.pending=0
  }
  tick(dt:number,snap:boolean,p:Walker,c:Conditions,camera:Camera,open:boolean){
    const day=c.year*10000+c.month*100+c.day
    const now=Math.round(c.minute*60)
    if(day!==this.day){
      this.close()
      this.day=day
      this.events=schedule(day)
      this.last=this.spent=-1
    }
    const jump=this.last<0||now<this.last||now>this.last+1
    const crossing=now===this.last+1&&now>this.spent
    this.last=now
    this.spent=Math.max(this.spent,now)
    if(snap||jump||!open||dt>.5||Math.hypot(p.x-790,p.z-276)>85||
      c.rain||c.snow||c.mist||c.altitude<3||c.celsius<=2){
      this.close()
      return
    }
    if(!this.asset){
      if(!this.loading){
        this.loading=true
        void new GLTFLoader().loadAsync(URL_BASE+'trail.glb').then(g=>this.asset=g.scene)
          .catch(e=>console.warn('Trail unavailable',e))
      }
      return
    }
    const event=!this.ride&&crossing?this.events.find(e=>e.second===now):undefined
    if(!event&&!this.ride)return
    this.pending=event?dt:this.pending+dt
    if(!event&&this.pending<1/30)return
    const floor=(x:number,z:number)=>this.phys.plan.terrain.at(x,z)
    const occupied=inside(p.x,p.z)||inside(p.x+p.vx,p.z+p.vz)||
      this.crowd.selected.some(a=>inside(a.x,a.z))||
      this.crowd.dogs.pool.some(a=>a.root.visible&&inside(a.root.position.x,a.root.position.z))
    const approach=!!event&&this.walks.some(m=>{
      const future={...m}
      for(const ahead of [0,.5,1,1.5,2]){
        sample(future,p.elapsed+ahead)
        if(inside(future.x,future.z))return true
      }
      return false
    })
    const busy=occupied||approach
    if(event&&!busy){
      for(let s=-30;s<=62;s+=.5)for(const d of [-.95,0,.95]){
        const x=779.761+.6382*s-.7699*d,z=264.319+.7699*s+.6382*d
        if(this.phys.blocked(x,floor(x,z)+.12,z,.48,1.8)||this.phys.wet(x,z))return
      }
      this.ride=new Ride(this.scene,this.crowd.models[0],this.asset,event.pair,event.direction)
    }
    const ride=this.ride
    if(!ride)return
    const engine=this.sound.engine
    if(engine?.active){
      const l=engine.ctx.listener,v=camera.position
      l.setPosition(v.x,v.y,v.z)
      const f=camera.getWorldDirection(v.clone())
      l.setOrientation(f.x,f.y,f.z,0,1,0)
    }
    while(this.pending>=1/30&&ride.phase!=='done'){
      this.pending-=1/30
      ride.update(1/30,{floor,openDryDaylight:true,yieldBoth:busy,clearOpposing:!busy,clearReturn:!busy,
        reserve:()=>{
          if(this.reserved||busy)return null
          this.reserved=true
          return ()=>{this.reserved=false}
        },
        ring:v=>engine?.active?bell(engine.ctx,engine.output,v):undefined})
    }
    if(ride.phase==='done')this.close()
  }
}
