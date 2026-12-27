// Runs in the frozen game. The detached group never joins the live scene.
export async function groups(){
  const s=window.sedraQA,{service,room,c,sites,footprints}=s
  const verify=(ok,reason)=>{if(!ok)throw Error(reason)}
  s.reset()
  verify(!c.near(walk.p).some(station=>station.id.includes('sedra')),'offer through door')
  const counts={},variants={},ids=new Set(),consumers=[]
  let allowed=false
  for(const site of sites){
    const floor=s.isolated(room),rows=service.catalogue(site),sockets=new Map()
    const credentials=(a,row)=>allowed?{team:row.bay,member:true,venture:true,academic:true,trained:true,staff:true}:{}
    for(const [index,row] of rows.entries()){
      const [w,d]=footprints[row.kind]
      sockets.set(row.id,{x:-20.759+1.25+index%8*2.5,z:51+Math.floor(index/8)*3.5+1.85-d/2,yaw:0})
      verify(w<=2.5&&d<=1.85&&!ids.has(row.id),row.id)
      ids.add(row.id)
      counts[row.kind]=(counts[row.kind]??0)+1
      variants[row.variant]=(variants[row.variant]??0)+1
    }
    const mount=()=>service.mountGroup(floor,site,sockets,credentials)
    const release=await mount()
    verify(s.mounted.size===rows.length,'initial count '+site)
    let rejected=false
    try{await mount()}catch{rejected=true}
    verify(rejected&&s.mounted.size===rows.length,'duplicate '+site)
    for(const row of rows){
      const read=()=>service.read(row.id,'player')
      allowed=false
      const before=read()
      verify(before?.family===row.family&&before.physical.revision,'binding '+row.id)
      allowed=true
      const after=read()
      if(['sedra','kwartzlab','innovation'].includes(site))verify(!before.permitted&&after.permitted,'credential '+row.id)
      if(site==='rpc'&&row.kind==='laser')verify(before.permitted===row.service,'service '+row.id)
      if(site==='cph')verify(!after.permitted,'lunch '+row.id)
    }
    release();release()
    verify(!s.mounted.size&&!floor.group.children.length,'retained '+site)
    const reload=await mount()
    release()
    verify(s.mounted.size===rows.length,'reload '+site)
    reload()
  }
  for(const [consumer,family] of Object.entries({'campus-maker-spaces':'wood-bench','innovation-arena':'electronics-bench',
    '3d-printing':'3d-printer','laser-cutting-and-cnc':'laser-cutter','electronics-bench':'electronics-bench',
    'metalworking-station':'metal-bench','hobby-makerspace-crafts':'wood-bench','sewing-and-textiles':'sewing-table'})){
    const release=service.bindProcess(family,{revision:1})
    let rejected=false
    try{service.bindProcess(family,{revision:2})}catch{rejected=true}
    verify(rejected,'duplicate process')
    release();release()
    service.bindProcess(family,{revision:2})()
    consumers.push(consumer)
  }
  verify(ids.size===80&&!service.catalogue('kpl').length,'total')
  return {counts,variants,ids:[...ids],consumers,time:s.ctx.clock.current().minute}
}
