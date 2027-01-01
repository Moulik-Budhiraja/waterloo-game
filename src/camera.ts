import {northArcadeLimit} from './plaza.ts'
import {beach,coveClearance,silverLevel} from './park-lake-plan.ts'
import type {LawnView} from './west-lawn-camera.ts'
import {onboardBus} from './terminal-plan.ts'
import {standPitch} from './park-plan.ts'
import * as T from 'three'
import {clamp,lerp,smooth,wrap} from './geo.ts'
import {stairLength,onStair,type Physics,type Walker} from './physics.ts'
import {CloseView} from './close-view.ts'
import type {Look} from './things/third-person-camera/look.ts'
import {Views} from './things/third-person-camera/views.ts'
import {Safety,type Request} from './things/third-person-camera/safety.ts'
import {Framing} from './things/third-person-camera/framing.ts'
export const chases=new WeakMap<T.PerspectiveCamera,Chase>()
export class Chase {
  constructor(){chases.set(this.camera,this)}
  follow?:{look:Look,emit:(name:string)=>void,present:()=>void}
  transportPivot?:()=>number|undefined
  transport?: (frame:{yaw:number,pitch:number,distance:number,side:number,field:number})=>void
  ordinary=false
  get bearing(){
    const m=this.camera.matrixWorld.elements
    return this.follow?Math.atan2(m[8],m[10]):this.yaw
  }
  private syncLook(){
    const look=this.follow?.look
    if(look){
      look.direct=!this.options.smooth
      if(look.yaw.command!==this.yaw)look.yaw.reset(this.yaw)
      if(look.pitch.command!==this.pitch)look.pitch.reset(this.pitch)
    }
    return look
  }
  arrows(dt:number,x:number,y:number){
    const look=this.syncLook(),{arrows,invert,sideways}=this.options
    x*=arrows*(sideways?-1:1);y*=arrows*(invert?-1:1)
    if(!look){
      this.yaw+=dt*2.16*x
      this.pitch=clamp(this.pitch+dt*1.36*y,-.38,1.22)
      return
    }
    look.advance(dt,x,y)
    this.yaw=look.yaw.command;this.pitch=look.pitch.command
    if(x||y)this.follow?.emit('inputAccepted')
  }
  interrupt(){
    this.framing.credit=0
    const look=this.syncLook()
    if(look){
      this.yaw=look.a;this.pitch=look.b
      look.reset(this.yaw,this.pitch)
    }
  }
  camera=new T.PerspectiveCamera(56,1,.052,1250)
  yaw=1.4
  pitch=.2
  views=new Views()
  // Speeds multiply the usual turn. `smooth` eases a turn in, and `widen` opens
  // the view a little during a run.
  options={gain:1,touch:1,arrows:1,invert:false,sideways:false,field:55,smooth:true,widen:true}
  framing=new Framing()
  safety=new Safety()
  requested?:Request
  reason='clear'
  visible=true
  head?:()=>T.Vector3|undefined
  get distance(){return this.framing.zoom.target}
  set distance(d:number){
    if(Number.isFinite(d)){this.framing.zoom.select(d);this.framing.zoom.elapsed=.2}
  }
  preference(direction:number,wheel=false){
    if(!this.follow||!this.ordinary||this.views.active)return
    const changed=wheel?this.framing.wheel(direction,this.follow.look.time):this.framing.step(direction)
    this.follow.emit('inputAccepted')
    if(changed)this.follow.emit('preferenceChanged')
  }
  arm=4.85
  base=0
  height=1.43
  inside=0
  sit=0
  shoulder=0
  encounter=0
  private handoff?:{start:number,offset:number,receiverSide:boolean,market?:{x:number,z:number}}
  private orbit=0
  incline=0
  lawn?:LawnView
  table?:{x:number,z:number,heading:number,turn:number}
  detail=new CloseView()
  rotate(x:number,y:number,speed=this.options.gain){
    if(!Number.isFinite(x+y))return
    if(x||y)this.detail.release()
    const look=this.syncLook()
    if(look){
      look.change(-x*.004*speed*(this.options.sideways?-1:1),y*.0036*speed*(this.options.invert?-1:1))
      this.yaw=look.yaw.command;this.pitch=look.pitch.command
      this.follow?.emit('inputAccepted')
      return
    }
    this.yaw-=x*.004
    this.pitch=clamp(this.pitch+y*.0036,-.38,1.23)
  }
  zoom(d:number){this.detail.release();this.distance=clamp(this.distance+d*.004,2.7,7.2)}
  place(yaw:number,pitch:number){this.detail.clear();this.table=undefined;this.lawn=undefined;this.pitch=pitch;this.yaw=yaw;this.arm=this.distance;this.follow?.look.reset(yaw,pitch)}
  tick(dt:number,p:Walker,physics:Physics,snap=false,sitting=false,passing?:{start:number,reverseAt?:number,x:number,z:number,market?:{x:number,z:number}}) {
    if(!(this.camera.aspect>0&&Number.isFinite(this.camera.aspect+dt+this.pitch+this.yaw))||dt<0)return
    this.step=dt
    const look=this.syncLook()
    if(snap){this.views.reset();look?.reset(this.yaw,this.pitch);this.follow?.emit('followReset')}
    const cabin=onboardBus(p.x,p.z)
    const indoor=physics.current||physics.riding||cabin?1:0
    const smoothY=snap?1:1-Math.exp(-dt*16)
    this.inside=lerp(this.inside,indoor,snap?1:1-Math.exp(-dt*7))
    const focusY=physics.bodies?.falls?.focus
    this.base+=smoothY*((focusY===undefined?p.y:focusY-1.38)-this.base)
    this.sit=lerp(this.sit,+sitting,snap?1:1-Math.exp(-dt*11))
    const portrait=smooth(1.33,.55,this.camera.aspect)
    this.framing.advance(dt,snap||!!look?.reduced)
    const zoom=this.framing.zoom.value
    let desired=lerp(zoom+portrait*.95,Math.min(3.35,zoom),this.inside)
    if(this.table&&Math.hypot(this.table.x-p.x,this.table.z-p.z)>.407)this.table=undefined
    if(this.table)desired=Math.max(2.79,desired-.581+portrait*.67)
    const shore=p.swimming?coveClearance(p.x,p.z):Infinity
    // Cast from above the capstones too. A low ray shortens the arm
    // enough to trigger first-person hiding even when the lens is clear.
    const base=p.swimming?Math.max(this.base,shore<4?beach-.86:silverLevel-.49):this.base
    const aboard=cabin||physics.riding
    const follow=this.ordinary=!!look&&(!aboard||!!this.safety.resolver)&&focusY===undefined&&!p.swimming&&!this.table&&!this.lawn&&
      (!!aboard||!sitting&&this.sit<.001)&&!passing&&!this.orbit&&this.encounter<.001&&!this.detail.blend&&!this.detail.dismiss
    const y=this.transportPivot?.()??base+(follow?1.60:1.38)+.06*p.running-.375*this.sit+(cabin?.366:.297)*this.sit*this.inside
    // Orbit only the boom. Input yaw still steers the player and can turn
    // the view throughout the exchange. Pick a clear arc once per return.
    if(snap){this.handoff=undefined;this.orbit=0}
    if(passing&&this.handoff?.start!==passing.start){
      const clearance=(offset:number)=>{
        let limit=desired
        for(let i=1;i<=5;i++){
          const a=this.yaw+offset*i/5,elevation=this.pitch+.245*i/5,cp=Math.cos(elevation)
          const x=Math.sin(a)*cp,z=Math.cos(a)*cp,h=Math.sin(elevation)
          limit=physics.cameraLimit(p.x,y,p.z,x,h,z,limit)
          if(physics.viewCast)limit*=physics.viewCast(p.x,y,p.z,p.x+x*limit,y+h*limit,p.z+z*limit)
        }
        return limit
      }
      // Stay on the approach side so the boom does not sweep behind
      // either torso while the bag crosses the gap.
      const axis=Math.atan2(p.x-passing.x,p.z-passing.z)
      let side=wrap(this.yaw-axis)>.55?Math.PI/2:-2.02
      // A competing buyer can be beside the player. Look across the two
      // residents' hands from the side away from the player's backpack.
      let market
      if(passing.market){
        const {x,z}=passing.market
        const a=Math.atan2(passing.x-x,passing.z-z),s=Math.sin(a),c=Math.cos(a)
        market={x:x+.405*s,z:z+.405*c}
        const cross=(p.x-x)*c-(p.z-z)*s
        const watching=Math.hypot(p.x-passing.x,p.z-passing.z)>.1
        const sign=watching&&cross>-.18?-1:1
        side=Math.atan2(market.x-p.x+sign*2.35*c,market.z-p.z-sign*2.35*s)-axis
      }
      let offset=wrap(axis+side-this.yaw)
      let best=market?Infinity:clearance(offset)
      for(const fallback of [-1.08,1.22]){
        if(best>=3.1)break
        const candidate=wrap(axis+fallback-this.yaw),reach=clearance(candidate)
        if(reach>best){best=reach;offset=candidate;side=fallback}
      }
      this.handoff={start:passing.start,offset,market,receiverSide:!market&&side>0}
    }
    // On the receiver's side follow the arm back after release, before
    // the receiver turns their backpack toward the lens.
    const showing=passing&&passing.reverseAt===undefined&&
      (!this.handoff?.receiverSide||p.elapsed-passing.start<.78)
    // Reach the far side before the lifting hand passes behind the giver.
    const duration=showing&&this.handoff?.receiverSide ? .34 : .46
    this.orbit=clamp(this.orbit+(showing?1:-1)*dt/duration,0,1)
    const blend=smooth(0,1,this.orbit)
    const yaw=(look?.a??this.yaw)+(this.handoff?.offset??0)*blend
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const market=blend>0?this.handoff?.market:undefined
    desired=lerp(desired,market?Math.hypot(market.x-p.x,market.z-p.z)+1.45:clamp(desired-1.77,2.7,3.08),blend)
    // On the way down a tiered aisle the steps rise behind the
    // backpack. Let the boom climb with the staircase instead of
    // swinging the lens through the treads or a row of chair backs.
    let slope=0
    if(physics.stairs.length){
      const flight=physics.flightAt(p.x,p.z,p.y)
      if(flight){
        const {stair,t}=flight
        const len=stairLength(stair),d=t*len
        const from=onStair(stair,d-.5),to=onStair(stair,d+.5)
        const forward=(to[0]-from[0])*s+(to[1]-from[1])*c
        if(len>stair.landing+.011)slope=Math.atan(Math.max(0,forward*stair.rise/(len-stair.landing)))*.914
      }
    }
    if(this.sit>.01&&this.inside>.01){
      for(const t of physics.stairs){
        const dx=t.top[0]-t.bottom[0],dz=t.top[1]-t.bottom[1],len=Math.hypot(dx,dz)
        const u=p.x-t.bottom[0],v=p.z-t.bottom[1],progress=(u*dx+v*dz)/(len*len)
        if(progress<0||progress>1||Math.abs(dx*v-dz*u)>len*3.177||Math.abs(t.y+t.rise*progress-p.y)>1.218)continue
        slope=Math.max(slope,Math.atan(Math.max(0,(dx*s+dz*c)*t.rise/len/len))+.046)
      }
    }
    this.incline=lerp(this.incline,slope,snap?1:1-Math.exp(-dt*(slope>this.incline?14:5)))
    const close=this.sit*this.inside
    if(close>.002)desired=lerp(desired,2.034,close)
    const pitch=clamp(Math.max(shore<4?0:-.38,(look?.b??this.pitch)+.245*blend,standPitch(p.x,p.z,this.yaw),this.incline>.001?this.incline-.034:-.38,close>.01?.179*close:-.38),-.38,1.22)
    const {field:chosen,widen}=this.options
    const field=lerp(follow?chosen:55,68+(follow?chosen-55:0),this.inside)+portrait*5+(widen?p.running*4:0)
    const frame={yaw,pitch,field,distance:desired,side:this.framing.side.value*(1-portrait*.535)}
    this.transport?.(frame)
    const view=follow?this.views.compose(frame,dt,!!look?.reduced):frame
    desired=view.distance
    const dy=Math.sin(view.pitch),cp=Math.cos(view.pitch)
    const dx=Math.sin(view.yaw)*cp,dz=Math.cos(view.yaw)*cp
    if(physics.current){
      // Carry the camera through the opening just behind the backpack. Once past
      // the sill, a door frame should no longer mask the view of the room.
      for(const door of physics.current.doors){
        const sx=Math.sin(door.yaw),sz=Math.cos(door.yaw)
        const f=dx*sx+dz*sz
        if(f<.135)continue
        const x=p.x-door.x,z=p.z-door.z
        const depth=-x*sx-z*sz,reach=depth/f
        if(depth<0||reach>desired+.35||Math.abs((x+reach*dx)*sz-(z+reach*dz)*sx)>door.w*.5)continue
        desired=Math.min(desired,lerp(desired,Math.max(1.237,reach-.334),smooth(.039,1.506,depth)))
      }
    }
    const reach=physics.current?desired:northArcadeLimit(p.x,y,p.z,dx,dy,dz,desired)
    // Keep the existing handoff orbit at full blend.
    const max=physics.cameraLimit(p.x,y,p.z,dx,dy,dz,lerp(reach,desired,blend))
    this.visible=true
    if(follow){
      const shift=view.side,rise=.18*Math.tan(view.field*Math.PI/360)
      const s=Math.sin(view.yaw),c=Math.cos(view.yaw)
      const anchor=new T.Vector3(p.x,y,p.z),direction=new T.Vector3(-dx,-dy,-dz)
      const pivot=anchor.clone().addScaledVector(new T.Vector3(-s*dy,cp,-c*dy),desired*rise)
      const eye=pivot.clone().addScaledVector(direction,-desired).addScaledVector(new T.Vector3(c,0,-s),shift)
      this.requested={anchor,head:this.head?.()??anchor,pivot,eye,direction,side:shift,distance:desired,
        aspect:this.camera.aspect,field:view.field,near:this.camera.near,dt,snap:snap||!this.safety.previous,
        observer:'player',target:'player',mode:this.views.active?.mode??'follow'}
      this.follow?.emit('poseRequested')
      const result=this.safety.resolve(this.requested,physics,max)
      this.camera.position.copy(result.eye)
      this.arm=result.distance;this.shoulder=result.side;this.reason=result.reason;this.visible=result.visible
      this.camera.rotation.set(-view.pitch,view.yaw,0,'YXZ')
      this.project(view.field)
      return
    }
    this.safety.previous=undefined
    this.requested=undefined
    this.reason='activity'
    this.arm=max<this.arm||snap?max:lerp(this.arm,max,1-Math.exp(-dt*10))
    let d=this.arm
    // Bring the focus over the right shoulder when a wall shortens the arm.
    // Test the diagonal as well, so a jamb can't get between the lens and the player.
    const near=1-smooth(1.7,4.21,d)
    const headRoom=near*(1-smooth(.61,1.84,d))*.209
    let cy=y+dy*d+headRoom
    let shift=(.105*this.inside+.386*near+1.84*this.encounter)*(1-portrait*.535)*smooth(.68,1.686,d)
    if(cabin&&this.sit>.01){
      // A window passenger needs the boom over the aisle. The usual
      // right shoulder may lie outside the vehicle or inside a grab rail.
      const side=(p.x-cabin.x+dx*d)*Math.sin(cabin.angle)+(p.z-cabin.z+dz*d)*Math.cos(cabin.angle)
      const across=Math.sin(cabin.angle-this.yaw)
      const amount=smooth(.67,1.35,d)*this.sit
      shift=lerp(shift,clamp(-side*across,-.877,.877),amount)
    }
    this.follow?.emit('poseRequested')
    while(Math.abs(shift)>.004){
      const ax=dx*d+shift*c,ay=cy-y,az=dz*d-shift*s,reach=Math.hypot(ax,ay,az)
      if(physics.cameraLimit(p.x,y,p.z,ax/reach,ay/reach,az/reach,reach)>=reach-.03)break
      shift*=.47
    }
    this.shoulder=snap||Math.abs(shift)<Math.abs(this.shoulder)||shift*this.shoulder<0?shift:lerp(this.shoulder,shift,1-Math.exp(-dt*9))
    if(physics.viewCast){
      const focus=this.base+1.374-.073*this.sit
      const f=physics.viewCast(p.x,focus,p.z,p.x+dx*d+c*this.shoulder,cy,p.z+dz*d-s*this.shoulder)
      if(f<1){
        const t=Math.min(1,Math.max(.12/d,f-.116/d))
        cy=focus+t*(cy-focus)
        this.shoulder*=t
        d=this.arm=d*t
      }
    }
    if(cabin)cy=Math.min(cy,physics.roof(p.x,p.z,p.y)-.191)
    // The shoulder offset can carry the lens under a lower part of the ceiling.
    if(physics.soffit)cy=Math.min(cy,Math.max(y,physics.soffit(p.x+dx*d+c*this.shoulder,p.z+dz*d-s*this.shoulder,p.y)-.15))
    if(p.swimming){
      // Keep the sight line clear of the raised shore behind a swimmer.
      d=Math.min(3.7,d)
      for(let i=1;shore>=4&&i<=8;i++){
        const t=i/8
        if(!physics.swimmable(p.x+dx*d*t,p.z+dz*d*t)){
          d=Math.max(.81,d*(i-1)/8);break
        }
      }
      cy=Math.max(silverLevel+.86,silverLevel+.64+dy*d)
    }
    // The lens can still be inside the capstones at minimum boom.
    // Lift it on entry and follow the swimmer back up the face.
    if(shore<4){
      const lift=1-smooth(1.3,3.7,shore)
      d=Math.min(d,3.7-1.56*lift)
      cy=Math.max(cy,lerp(silverLevel+.86,beach+1.85,lift),p.y+2.25)
    }
    this.camera.position.set(p.x+dx*d+c*this.shoulder,cy,p.z+dz*d-s*this.shoulder)
    const aim=lerp(lerp(1.235,1.94+portrait*.14,smooth(2.64,4.94,desired)),1.37,this.inside)
    // When a shelf or wall collapses the boom, a fixed vertical offset
    // would point the lens at the ceiling. Preserve the chosen inclination
    // at head height and restore the raised view with the boom.
    const lift=(physics.riding?.103:cabin?.209:.467)*close*smooth(.68,2.034,d)
    const focus=lerp(y,this.base+aim-.44*this.sit,smooth(.7,3.8,d))+headRoom+lift
    const targetY=p.swimming?lerp(p.y+1.24,silverLevel+.35,p.swimDepth):lerp(cy-d*dy,focus,smooth(.43,1.394,d))
    const framed=!!this.table&&Math.cos(this.yaw-this.table.heading+this.table.turn)>.496
    const length=framed?smooth(.537,2.871,d)*1.835:market?0:.49*blend
    const turn=framed&&this.table?this.table.heading:p.heading
    const targetShoulder=this.shoulder*(cabin?1-.614*this.sit:1-.81*this.encounter)
    const tx=market?lerp(p.x,market.x,blend):p.x-length*Math.sin(turn)
    const tz=market?lerp(p.z,market.z,blend):p.z-length*Math.cos(turn)
    this.camera.lookAt(tx+c*targetShoulder,
      lerp(targetY,this.base+1.075,framed?length/1.835:blend),tz-s*targetShoulder)
    const normal=lerp(field+near*7,
      41.86+portrait*8+this.inside*9+near*8,length/1.835)
    const lens=this.lawn?.frame(dt,p,this.yaw,this.pitch,this.camera,normal)??normal
    if(this.lawn?.free())this.lawn=undefined
    const fov=this.detail.view(dt,p,physics,this.camera,lens)
    this.project(fov)
  }
  private step=0
  private project(fov:number){
    if(this.views.fixed){
      const {position,rotation}=this.camera
      rotation.reorder('YXZ')
      const v=this.views.place({x:position.x,y:position.y,z:position.z,yaw:rotation.y,pitch:-rotation.x,field:fov},this.step,!!this.follow?.look.reduced)
      position.set(v.x,v.y,v.z);rotation.set(-v.pitch,v.yaw,0)
      fov=v.field
    }
    if(Math.abs(this.camera.fov-fov)>.00001){this.camera.fov=fov;this.camera.updateProjectionMatrix()}
    this.camera.updateMatrixWorld()
    this.follow?.present()
  }
}
