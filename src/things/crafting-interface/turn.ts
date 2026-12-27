const wrap=(angle:number)=>((angle%360)+360)%360
export function turn(reduced:boolean){
  let origin=0,time=0,direction=0,playing=!reduced
  const angle=()=>wrap(origin+(playing?time*37.5:direction*time*150))
  return {
    angle,playing:()=>playing||!!direction&&time<.6,
    motion(value:boolean){
      if(value===reduced)return false
      reduced=value
      if(!value||!this.playing())return false
      origin=angle()
      direction=time=0
      playing=false
      return true
    },
    command(side:-1|0|1){
      origin=angle()
      playing=!side&&!this.playing()
      direction=side
      time=reduced&&side ? .6 : 0
    },
    advance(dt:number){
      if(dt>0&&Number.isFinite(dt))time=playing?(time+dt)%9.6:Math.min(.6,time+dt)
    }
  }
}
