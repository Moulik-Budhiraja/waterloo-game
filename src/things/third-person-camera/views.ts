import {lerp,smooth,wrap} from '../../geo.ts'

export type Pose={yaw:number,pitch:number,distance:number,side:number,field:number}
type Owner={owner:string,mode:string,revision:number,pose:Pose}
type Frame=Partial<Pose>
export class Views {
  active?:Owner
  private returning?:Pose
  private elapsed=0
  private frames=new Map<string,Frame>()
  private order=['idle-cinematic-camera','spectating','melee-targeting','aim-mode','camera-feel-effects']
  reset(){
    this.active=this.returning=undefined
    this.frames.clear()
  }
  request(owner:string,mode:string,pose:Pose,revision:number){
    if(!owner||!mode||![pose.yaw,pose.pitch,pose.distance,pose.side,pose.field,revision].every(Number.isFinite)||
      pose.distance<.12||pose.distance>1250||Math.abs(pose.side)>8||Math.abs(pose.pitch)>1.55||pose.field<35||pose.field>95)return
    const old=this.active
    if(old&&!(mode==='travel'&&old.mode!=='travel')&&
      (old.mode==='travel'&&mode!=='travel'||old.owner!==owner||revision<=old.revision))return
    const lease=this.active={owner,mode,pose:{...pose},revision}
    this.returning=undefined
    return {release:()=>{
      if(this.active!==lease)return
      this.active=undefined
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
    if(this.active)return this.active.pose
    const from=this.returning
    if(!from)return base
    this.elapsed+=dt
    const t=reduced?1:smooth(0,.2,this.elapsed)
    if(t>=1){this.returning=undefined;return base}
    for(const k of Object.keys(base) as (keyof Pose)[])
      base[k]=k==='yaw'?from[k]+wrap(base[k]-from[k])*t:lerp(from[k],base[k],t)
    return base
  }
}
