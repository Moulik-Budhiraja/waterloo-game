export function start(variant){
 const {response:r,p,perception:q,residents:{service:m}}=walk
 const [c]=r.cases,[a,b]=r.witnesses
 const id=k=>q.ids.get(k)
 if(variant==='6-away')b.heading=1.5
 if(variant==='6-none')for(const w of [a,b])q.installed.track(id(w.id),()=>({world:'waterloo',x:w.x,y:walk.plan.floor(w.x,w.z),z:w.z,yaw:w.heading,unconscious:true}))
 const mark=m.serial('perception')
 const x=p.x
 p.x+=5
 if(r.act(p,c)!==undefined||c.reports.length||m.serial('perception')!==mark)throw Error('invalidated shove')
 p.x=x
 walk.controls.clear()
 if(c.state!=='quiet'||m.serial('perception')!==mark)throw Error('cancelled input')
 window.fixture={variant,start:p.elapsed,trust:c.owner.trust,seq:m.serial('perception')}
 walk.update(0,true)
}
export function stationCheck(stage){
 const {response:r,p,perception:q,residents:{service:m}}=walk
 const [c]=r.cases,[a,b]=r.witnesses,{start,variant,trust,seq}=fixture
 const id=k=>q.ids.get(k)
 function check(ok,label){if(!ok)throw Error(label+' '+JSON.stringify([r.status(p),c.state,c.reports,p.elapsed,start,c.owner.trust,trust,m.serial('perception'),seq]))}
 const notes=k=>m.recall(id(k),{kind:'perception'}).map(row=>JSON.parse(row.outcome))
 const none=variant==='6-none'
 function advance(t){
  while(p.elapsed<start+t){
   const dt=Math.min(.04,start+t-p.elapsed)
   p.elapsed+=dt;r.tick(dt,p,walk.traffic,walk.transit)
  }
  walk.update(0,true)
 }
 if(stage==='down'){
  advance(.04)
  check(c.owner.trust===trust-1&&c.holder===c.owner,'ownership')
  check(m.serial('perception')===seq+1,'one occurrence')
  if(!none){
   check(c.state==='queued'&&c.severity===2&&r.status(p)==='Witness calling','queue')
   check(c.reports.map(x=>x.source+x.what).join()==='Acontact,Bheard','notes')
   const A=notes('A')[0],B=notes('B')[0]
   check(A.visible.action==='shove'&&A.heard.subtype==='thump'&&B.heard.kind==='impact'&&!B.visible&&!B.heard.subtype,'channels')
  }else check(c.state==='local'&&!c.reports.length&&!r.status(p)&&r.offer(p).act==='take','unwitnessed')
 }else{
  advance(3.96);check(!c.reports.some(x=>x.what==='runner'),'early runner')
  advance(4.04)
  if(none){
   advance(12.04);check(!r.active&&!r.retry&&!r.status(p)&&!c.reports.length,'dispatch')
  }else if(variant==='6-away')check(c.reports.length===2&&!c.sighting,'turned')
  else check(c.reports.length===3&&c.reports[2].what==='runner'&&c.reports[2].source==='B'&&r.status(p)==='Two accounts · One call','runner')
 }
 return {state:c.state,reports:c.reports,status:r.status(p),A:notes('A')[0],B:notes('B')[0]}
}
