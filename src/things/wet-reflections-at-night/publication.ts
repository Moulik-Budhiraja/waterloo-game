// No per-view textures or cached projections. A commit only enables the
// shader for the current owner buffers. All late callbacks share this guard.
export class Publication {
  generation=0
  failure:string|null=null
  live=false
  private active:{value:number}
  constructor(active:{value:number}){this.active=active}
  start(){
    if(this.live)return
    this.live=true
    this.stage()()
  }
  stage(){
    const id=++this.generation
    let pending=true
    return (failure:string|null=null)=>{
      if(!pending||id!==this.generation||!this.live)return false
      pending=false
      this.failure=failure
      this.active.value=failure?0:1
      return true
    }
  }
  stop(){
    if(!this.live)return
    this.generation++
    this.live=false
    this.active.value=0
    this.failure='stopped'
  }
}
