// Installed by the loopback driver only. Keep the real rig, hands, controls,
// host, activity arbitration, save store and clock. No replacement hit logic.
export function probe({trial}){
  const {city,p,crowd,phys,controls}=walk,model=city.damage
  if(!model||model!==crowd.encounters.model)throw Error('Damage owner unavailable')
  const target='resident:100064',producer='trial-'+trial,trace=[]
  let prior,blocked=false,unbound=false
  const visible=city.life.visible.bind(city.life),falls=phys.bodies.falls,down=falls.playerDown.bind(falls)
  city.life.visible=(...a)=>!blocked&&visible(...a)
  falls.playerDown=(...a)=>!unbound&&down(...a)
  model.bindOwner(producer)
  if(!model.readBody(target))model.registerBody({key:target,kind:'resident',maximum:100,owner:'resident'})
  model.subscribe(events=>trace.push({ms:model.now,events}))
  const start=model.now
  const snapshot=()=>({
    ms:model.now-start,hp:model.hp,health:crowd.encounters.health,body:model.readBody(),resident:model.readBody(target),
    fight:crowd.encounters.active.get(100064)?.mode,hits:crowd.encounters.active.get(100064)?.hits??0,
    incident:city.state.data.incidents?.filter(i=>i.description==='Assault').length??0,
    grounded:p.grounded,speed:p.speed,pace:p.pace,down:city.out,status:controls.activity.read().status.down,
    activity:controls.activity.read().action?.kind,fall:falls.player?.phase,supported:falls.player?.supported,
    storage:model.storage,episode:city.state.data.health,clock:model.minutes,product:city.life.product,left:city.life.portions
  })
  walk.damageProbe={
    reset(){return location.reload()},
    bind:r=>model.registerBody(r),
    fault(kind,flag=true){
      if(kind==='blocked')blocked=flag
      else if(kind==='unbound')unbound=flag
      else if(kind==='control')controls.activity.sync('world',{status:{down:flag}})
      else throw Error('Unknown fault')
    },
    submit(cause,details={}){
      const serial=model.next(producer),incident=producer+'/'+serial
      const q={producer,serial,incident,cause,target:'player',actor:'fixture',revision:model.readBody().revision}
      const aid=['snack','solid','cone','drink','rest','professional','firstAid'].includes(cause)
      if(cause!=='repeat')prior={...q,...(aid?{receipt:incident}:
        {event:incident,point:[p.x,p.y+1.3,p.z],normal:[1,0,0],zone:'torso',time:model.now}),...details}
      const receipt=model.applyBatch([prior])
      if(receipt.status!=='accepted'||model.storage!=='durable')throw Error(JSON.stringify({receipt,storage:model.storage}))
      return receipt
    },
    advance(to){
      const end=to-(model.now-start)
      if(end<0)throw Error('Backwards step')
      const total=Math.floor(end*60/1000)
      for(let i=0;i<total;i++)walk.update(1/60)
      if(end-total*1000/60>1e-8)walk.update(end/1000-total/60)
      if(model.now-start!==to)throw Error('Lost host time '+[to,model.now-start])
    },
    skip(minutes){
      const r=walk.clockQA.live().skip({owner:producer,id:'skip-'+model.minutes,durationMs:minutes*60000,reason:'rest'})
      if(r.status!=='complete')throw Error(JSON.stringify(r))
    },
    snapshot,trace:()=>structuredClone(trace),capture:()=>walk.render(),
    audit:()=>({contacts:trace.flatMap(t=>t.events.filter(e=>e.kind==='resolved').map(e=>[t.ms,e.cause,e.loss])),
      downs:trace.flatMap(t=>t.events.filter(e=>e.kind==='bodyStateChanged').map(e=>[t.ms,e.after.state])),
      changes:trace.flatMap(t=>t.events.filter(e=>e.kind==='healthChanged')).length,
      errors:walk.things.trace().filter(e=>e.error)})
  }
}
