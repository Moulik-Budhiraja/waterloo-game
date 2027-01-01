import {lerp,smooth,wrap} from '../../geo.ts'

export type Pose={yaw:number,pitch:number,distance:number,side:number,field:number}
// A fixed eye looks at one place instead of following the player. `cut` skips a path that is not clear.
export type Eye=Readonly<{x:number,y:number,z:number,cut?:boolean}>
export type Lens={x:number,y:number,z:number,yaw:number,pitch:number,field:number}
type Owner={owner:string,mode:string,revision:number,pose:Pose,eye?:Eye}
type Frame=Partial<Pose>
export class Views {
  active?:Owner
  private returning?:Pose
  private elapsed=0
  private held?:{lease?:Owner,from?:Lens,last:Lens,elapsed:number}
  private frames=new Map<string,Frame>()
  private order=['idle-cinematic-camera','spectating','melee-targeting','aim-mode','camera-feel-effects']
  reset(){
    this.active=this.returning=this.held=undefined
    this.frames.clear()
  }
  request(owner:string,mode:string,pose:Pose,revision:number,eye?:Eye){
    if(!owner||!mode||![pose.yaw,pose.pitch,pose.distance,pose.side,pose.field,revision].every(Number.isFinite)||
      pose.distance<.12||pose.distance>1250||Math.abs(pose.side)>8||Math.abs(pose.pitch)>1.55||pose.field<35||pose.field>95||
      eye&&![eye.x,eye.y,eye.z].every(Number.isFinite))return
    const old=this.active
    if(old&&!(mode==='travel'&&old.mode!=='travel')&&
      (old.mode==='travel'&&mode!=='travel'||old.owner!==owner||revision<=old.revision))return
    const lease=this.active={owner,mode,pose:{...pose},revision,eye}
    this.returning=undefined
    return {release:()=>{
      if(this.active!==lease)return
      this.active=undefined
      if(eye)return
      this.returning=lease.pose
      this.elapsed=0
    }}
  }
  submit(owner:string,values:Frame){
    if(this.active||!this.order.includes(owner)||!Object.values(values).every(Number.isFinite))return false
    this.frames.set(owner,{...values})
    return true
  }
  cancelPassive(){
    this.frames.delete('idle-cinematic-camera')
    this.frames.delete('spectating')
  }
  compose(base:Pose,dt:number,reduced:boolean){
    for(const owner of this.order){
      const values=this.frames.get(owner)
      if(!values)continue
      for(const k of Object.keys(base) as (keyof Pose)[]){
        const v=values[k]
        if(v===undefined)continue
        const value=owner==='camera-feel-effects'?base[k]+v:v
        if(Number.isFinite(value))base[k]=value
      }
    }
    this.frames.clear()
    base.pitch=Math.max(-1.55,Math.min(1.55,base.pitch))
    base.distance=Math.max(.12,Math.min(8.15,base.distance))
    base.side=Math.max(-1,Math.min(1,base.side))
    base.field=Math.max(35,Math.min(95,base.field))
    if(this.active&&!this.active.eye)return this.active.pose
    const from=this.returning
    if(!from)return base
    this.elapsed+=dt
    const t=reduced?1:smooth(0,.2,this.elapsed)
    if(t>=1){this.returning=undefined;return base}
    for(const k of Object.keys(base) as (keyof Pose)[])
      base[k]=k==='yaw'?from[k]+wrap(base[k]-from[k])*t:lerp(from[k],base[k],t)
    return base
  }
  get fixed(){return !!this.active?.eye||!!this.held}
  // Ease the lens from the player's own view to a fixed eye, and back once it is released.
  place(own:Lens,dt:number,reduced:boolean):Lens{
    const lease=this.active?.eye&&this.active
    let h=this.held
    if(h?.lease!==lease)h=this.held={lease,from:h?.last,last:own,elapsed:0}
    if(!h)return own
    h.elapsed+=dt
    const t=reduced||lease?.eye!.cut?1:smooth(0,lease?.5:.2,h.elapsed)
    if(!lease&&t>=1){this.held=undefined;return own}
    const from=h.from??own,to=lease?{...lease.eye!,...lease.pose}:own
    return h.last={x:lerp(from.x,to.x,t),y:lerp(from.y,to.y,t),z:lerp(from.z,to.z,t),
      yaw:from.yaw+wrap(to.yaw-from.yaw)*t,pitch:lerp(from.pitch,to.pitch,t),field:lerp(from.field,to.field,t)}
  }
}
