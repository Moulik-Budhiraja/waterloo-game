// The physical owner supplies the continuously posed hand, tool and exposed
// surface. Neither the event consumer nor a recording camera can grant a hit.
export type Track={
  pose:(seconds:number)=>void
  visible:()=>boolean
  gap:()=>number
  close:()=>void
}
export type Hold={
  valid:()=>boolean
  commit:(effect:()=>boolean)=>boolean
  recover:()=>void
  release:(completed:boolean)=>void
}
export type Step={type:'begin'|'peak'|'contact'|'miss'|'commit'|'recover'|'cancel'|'finish',time:number,beat:number}
export type Action={
  track:Track,hold:Hold,valid:()=>boolean,contact:(beat:number)=>boolean,
  publish:()=>void,release:()=>void,notify:(event:Step)=>void,start:number
}
export function sequence(a:Action){
  let time=a.start*.6,beat=a.start,phase=0,end=false,committed=false,miss=false,writing=false
  function emit(type:Step['type']){a.notify({type,time,beat})}
  function stop(){
    if(end||writing)return
    end=true
    try{a.track.close()}finally{
      try{a.release()}finally{a.hold.release(committed||miss)}
    }
    emit(committed||miss?'finish':'cancel')
  }
  function check(){
    return a.hold.valid()&&(committed||miss||a.valid()&&a.track.visible())
  }
  function advance(dt:number){
    if(end||writing)return
    try{
      if(!check()){stop();return}
      if(!(dt>0&&Number.isFinite(dt)))return
      const until=Math.min(time+dt,2.4)
      while(!end){
        const next=beat*.6+[.35,.5,.6][phase]
        time=next<=until+1e-9?next:until
        a.track.pose(time)
        if(!check()){stop();return}
        if(time!==next)return
        if(phase===0)emit('peak')
        if(phase===1){
          const gap=a.track.gap()
          if(!(gap>=0&&gap<=.02)){
            miss=true;emit('miss');a.hold.recover()
          }else{
            emit('contact')
            writing=true
            let ok
            try{ok=beat===3?a.hold.commit(()=>a.contact(beat)):a.contact(beat)}
            finally{writing=false}
            if(!ok){stop();return}
            if(beat===3){committed=true;emit('commit');a.publish();a.hold.recover()}
          }
          if(miss||committed)emit('recover')
        }
        if(++phase===3){
          if(miss||committed){stop();return}
          phase=0;beat++
        }
        if(time>=until-1e-9)return
      }
    }catch(error){stop();throw error}
  }
  try{a.track.pose(time);emit('begin')}catch(error){stop();throw error}
  return {advance,stop,active:()=>!end,elapsed:()=>time}
}
