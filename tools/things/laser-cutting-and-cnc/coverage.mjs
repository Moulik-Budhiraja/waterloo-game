// Exercise the specialist package through the same rooms and service that
// the campus owns. No additions to the permanent Equipment catalogue.
export async function coverage(){
  const s=sedraQA,q=cutQA,{service,room,c}=s
  const check=(ok,key)=>{if(!ok)throw Error(key)}
  const {teams,workshops,mountWorkshop,bindTeam,reserveDrawing}=q.service
  const saved=q.service.saveDrawing('player',s.id,'bat-house-panel',[[190,120],[270,120],[270,180],[190,180]])
  check(saved,'panel drawing')
  await q.clearTrial()
  q.clearTrial=async()=>{}
  const second=()=>{for(let i=0;i<100;i++)s.qa.advance(.01)}
  const before=s.allocation(),rows=[],aliases=[]
  for(const site of new Set(workshops.map(w=>w.site))){
    const floor=s.isolated(room),sockets=new Map()
    const group=workshops.filter(w=>w.site===site)
    for(const [index,row] of group.entries()){
      sockets.set(row.id,{x:-20.759+1.25+index%8*2.5,z:51+Math.floor(index/8)*3.5+1.85-row.depth/2,yaw:0})
    }
    let grant=false
    const credentials=()=>grant?{academic:true,trained:true,booking:true,approved:true,staff:true,venture:true,
      assigned:true,mme:true,course:true,member:true,supervised:true}:{}
    const mount=()=>mountWorkshop(floor,site,sockets,credentials)
    const release=await mount()
    second()
    let duplicate=false
    try{await mount()}catch{duplicate=true}
    check(duplicate&&s.mounted.size===group.length,'duplicate '+site)
    for(const row of group){
      grant=false
      check(!service.read(row.id,'player').permitted,'unauthorized '+row.id)
      grant=true
      const after=service.read(row.id,'player')
      check(after.permitted===(site!=='cph'&&!(site==='rpc'&&row.id.endsWith('-2'))),'policy '+row.id)
      check(!c.offer('player',row.id)?.plan,'remote work')
      rows.push({id:row.id,type:row.type,variant:row.variant,bed:after.bed,permitted:after.permitted,cost:after.cost})
    }
    second()
    release();release()
    check(!s.mounted.size&&!floor.group.children.length,'unload '+site)
    second()
    const reload=await mount()
    check(s.mounted.size===group.length,'reload '+site)
    reload()
  }
  for(const bay of teams){
    let authorized=false
    const off=bindTeam(bay,()=>({session:authorized,approved:authorized}))
    const destination='waterloo/woodshop/1/1/router-1'
    const reserve=()=>reserveDrawing('player',bay,saved.slot,destination)
    check(!reserve(),'unauthorized '+bay)
    second()
    authorized=true
    const referral=reserve()
    check(referral?.destination===destination&&referral.drawing.revision===saved.revision,'referral '+bay)
    aliases.push(referral);off()
    check(!reserve()&&!s.mounted.size&&!c.machines().length,'alias started machine')
  }
  check(s.allocation()===before,'leaked map')
  return {rows,aliases,bytes:s.allocation()}
}
