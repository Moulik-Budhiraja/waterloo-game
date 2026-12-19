export function checks(n){
 const w=walk,q=w.perception,world='waterloo',base={world,revision:0,time:0,owner:'test',serial:1}
 const actor=id=>w.response.residents.find(r=>r.id===id)
 const pose=r=>({world,x:r.x,y:w.plan.floor(r.x,r.z),z:r.z,yaw:r.heading,time:0})
 const A=pose(actor('A')),B=pose(actor('B')),eye={x:A.x,y:A.y+1.58,z:A.z},o={...A,yaw:0,eye}
 const at=d=>({...eye,z:eye.z-d}),normal={x:0,y:0,z:1}
 const point=(d,detail='motion',extra={})=>({...at(d),role:'target',detail,normal,...extra})
 const voice={...at(6),kind:'conversation',words:'Hello',subtype:'talk'}
 const event={...base,points:[point(6,'face')],sound:voice}
 const torso=(p,role)=>({x:p.x,y:p.y+1.38,z:p.z,role})
 const player=torso(w.p,'torso'),owner=torso(pose(actor('owner10')),'other')
 const shove={...base,action:'shove',points:[player,owner,{...player,role:'contact'}],sound:{...player,kind:'impact',subtype:'thump'}}
 const results=[]
 function check(name,actual,expected){
  if(JSON.stringify(actual)!==JSON.stringify(expected))throw Error(name+' '+JSON.stringify({actual,expected,trace:q.trace()}))
  results.push([name,actual])
 }
 function isolated(options={}){q.reset();q.scene({isolated:true,altitude:40,...options})}
 const deg=Math.PI/180
 if(n===1){
  for(const [id,observer,seen] of [['A','A',true],['B','B',false],['B aimed',{...B,yaw:Math.atan2(B.x-player.x,B.z-player.z)},false],['A away',{...A,yaw:A.yaw+Math.PI},false]]){
   const f=q.probe(observer,shove,true),rays=q.trace().filter(r=>r.role)
   check(id,[f.visible?.action==='shove',...rays.map(r=>r.seen)],[seen,seen,seen,seen])
   if(id.startsWith('B'))check(id+' pier',rays.every(r=>r.layers.some(l=>l.kind==='post')),true)
   results.push(rays)
  }
 }
 if(n===2){
  function see(name,d,detail,expected,opt={},observer={},L=1){
   isolated({light:L});check(name,!!q.probe({...o,...observer},{...base,points:[point(d,detail,opt)]}).visible,expected)
  }
  see('frontal',10,'face',true);see('mask',10,'face',false,{mask:true});see('far',10.001,'face',false)
  for(const extra of [0,.001]){
   see('yaw '+extra,4,'motion',!extra,{}, {yaw:(55+extra)*deg})
   see('pitch '+extra,4,'motion',!extra,{}, {pitch:(45+extra)*deg})
   const a=(60+extra)*deg
   see('normal '+extra,4,'face',!extra,{normal:{x:Math.sin(a),y:0,z:Math.cos(a)}})
   see('day '+extra,40+extra,'motion',!extra)
   for(const [detail,d] of [['motion',22],['appearance',10],['face',5],['print',2.5]])see(detail+extra,d+extra,detail,!extra,{}, {},.5)
  }
  for(const [d,cover,expected] of [[2.5,false,'ABC123'],[2.501,false,'23'],[2.501,true,'2'],[5.001,false,'']]){
   isolated({light:.5,layers:cover?[{id:'edge',kind:'post',axis:'x',at:eye.x+.005}]:[]})
   const points=[...'ABC123'].map((value,index)=>point(d,'plate',{role:'glyph'+index,value,index,length:6,x:eye.x+(cover&&index===5?.01:0)}))
   const plate=q.probe(o,{...base,points}).visible?.plate
   check('plate '+d+' '+cover,plate?.join('')??'',expected)
   if(plate)check('blank positions',plate.length,6)
  }
 }
 if(n===3){
  for(const [kind,cost,seen,heard] of [['open',6,true,true],['clear',10,true,true],['door',14,false,false],['wall',22,false,false],['floor',30,false,false],['post',8,false,true]]){
   const floor=kind==='floor',axis=floor?'y':'z',listener=floor?{...o,pitch:-Math.PI/2}:o
   const e=floor?{...base,points:[{...point(0,'face'),y:eye.y-6,normal:{x:0,y:1,z:0}}],sound:{...voice,...eye,y:eye.y-6}}:event
   isolated({layers:[{id:kind,kind,axis,at:eye[axis]-3}]})
   q.pin('test',[listener])
   const f=q.probe(listener,e)
   check(kind,[!!f.visible,!!f.heard,!!f.heard?.words,q.trace().at(-1).cost],[seen,heard,cost===6,cost])
   q.emit(e);const before=q.read().events
   q.advanceTo(.04);q.advanceTo(.08);q.advanceTo(.1)
   q.scene({isolated:true,altitude:40});q.emit({...e,revision:1,time:.1,serial:2})
   const list=q.read().events
   check(kind+' intact',list.slice(0,-1),before)
   check(kind+' removed',[!!list.at(-1).visible,list.at(-1).heard.words,list.at(-1).time],[true,'Hello',.1])
  }
  for(const [R,d,heard] of [[0,0,false],[512,512,true],[512,513,false]]){
   isolated();check('cost '+d,!!q.probe(o,{...base,points:[],sound:{...at(d),kind:'blast',R}}).heard,heard)
  }
 }
 if(n===4){
  const conditions={sky:'Rain',altitude:-54,lamps:[]}
  q.scene(conditions)
  for(const [name,p,detail] of [['A',A,true],['B',B,false]]){
   const f=q.probe(p,shove)
   check(name,[!!f.visible,!!f.heard,!!f.heard?.subtype],[false,true,detail])
   results.push(q.trace())
  }
  q.scene({...conditions,ambient:.03});check('masked',!!q.probe(B,shove).heard,false)
  for(let i=1;i<=5;i++)q.advanceTo(i*.04)
  q.scene({...conditions,lamps:[player]})
  check('lamp',q.probe(A,shove).visible?.action,'shove')
  check('lit range',q.trace().find(r=>r.role==='torso').limit,31)
  check('pier',!!q.probe(B,shove).visible,false)
  const asleep={...A,sleep:true}
  check('sleep',q.probe(asleep,shove),{})
  const saw=q.probe(asleep,{...shove,sound:{...player,kind:'saw',subtype:'cut'}})
  check('saw',[!!saw.heard,!!saw.heard?.subtype],[true,false])
 }
 if(n===5){
  for(const mode of ['steps','reverse','impulse','cancel']){
   isolated()
   const pin=()=>q.pin('listener',[o,{...o,time:.1,revision:1,yaw:Math.PI}])
   if(mode!=='reverse')pin()
   const stream=q.stream(event)
   if(mode==='reverse')pin()
   stream.change({...event,time:.2,sound:undefined})
   stream.end(mode==='cancel'?.15:.3)
   if(mode==='impulse')q.emit({...event,owner:'other',time:.15})
   if(mode==='steps')for(let i=1;i<=7;i++)q.advanceTo(i*.04)
   q.advanceTo(.3)
   const {events,samples,active}=q.read()
   check(mode+' samples',samples,Array.from({length:mode==='cancel'?5:9},(_,i)=>i))
   check(mode+' transitions',events.map(e=>[e.type,e.time,!!e.visible,!!e.heard]),[
    ['begin',0,true,true],['change',.1,false,true],...mode==='impulse'?[['instant',.15,false,true]]:[],['end',mode==='cancel'?.15:.2,false,false]])
   check('stopped',active,0)
   q.restart();q.scene({isolated:true,altitude:40});pin();stream.end(.4);stream.change(event);q.advanceTo(.4)
   check('stale',q.read().events,[])
   q.emit({...event,time:.4});check('one registration',q.read().events.length,1)
  }
 }
 if(!results.length||q.read().errors.length)throw Error('missing check or QA failure')
 return results
}
