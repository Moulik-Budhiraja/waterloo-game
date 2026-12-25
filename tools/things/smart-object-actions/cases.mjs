export function exercise(branch){
  const qa=walk.smartQA,s=qa.service,{key,row,action}=qa.fixture(),prefix='smart-object-actions/'
  const check=(x,label)=>{if(!x)throw Error(label+' '+JSON.stringify(qa.trace()))}
  const query=(actor,verb='sit')=>({actor,level:0,destination:key,origin:row.slots[1].approaches.front,radius:3,
    access:true,hands:2,verb:prefix+verb,route:()=>0})
  const options=()=>['sit','read','eat'].flatMap(v=>s.offers({...query('d',v),book:'book',portion:'meal',consume:true}))
  const send=(q,choice,serial=1)=>qa.send({query:q,choice,producer:'court',tick:1,serial})
  const sit=query('a'),middle=s.offers(sit).find(o=>o.slots[0]==='1')
  const free=()=>3-s.inspect(key).excluded.length
  if(branch==='front'){
    const posed=walk.site.furniture.items[31],x=posed.x+Math.sin(posed.yaw)*.87,z=posed.z+Math.cos(posed.yaw)*.87
    const seated=qa.act()
    check(seated.seat===1&&free()===2,'front sit '+JSON.stringify(seated))
    const t=send(sit,middle);qa.advanceTo(10)
    check(s.status(t).phase==='refused','resident on player')
    qa.advanceTo(20)
    const stand=qa.act()
    check(stand.seat===-1&&free()===3&&Math.hypot(stand.x-x,stand.z-z)<.001,'stand')
    const old=s.occupy(key,['1'],'b','same');old()
    const next=s.occupy(key,['1'],'c','same');old();check(free()===2,'stale release');next()
    return {seated,stand,free:free()}
  }
  if(branch==='invalid'){
    const copy=()=>({...structuredClone(row),id:'copy'})
    const bad={...action,id:'test/pair'}
    for(const kind of ['empty','duplicate','loop','stay','slot','frame']){
      const a=copy(),b=copy();b.id='other'
      const actionBatch=[{...bad,id:'test/sibling'},{...bad}]
      if(kind==='empty')b.id=''
      if(kind==='duplicate')b.id=a.id
      if(kind==='frame')b.slots[0].frame.x=NaN
      if(kind==='slot'){b.verbs=[prefix+'pair'];b.slots.pop()}
      if(kind==='loop')actionBatch[1].loop={ms:0,markers:{}}
      if(kind==='stay')actionBatch[1].stay=[-1,2]
      let failed=false
      try{if(['loop','stay'].includes(kind))s.define('test',actionBatch);else s.place('test',[a,b])}catch(e){failed=e instanceof RangeError}
      check(failed&&!s.inspect('["test","copy",0,"seat"]'),kind)
      s.define('test',[actionBatch[0]])()
    }
    qa.advanceTo(10)
    const a=copy(),k='["test","copy",0,"seat"]'
    a.slots.forEach((slot,i)=>Object.assign(slot.frame,{x:[0,1,1.001][i],z:0}))
    const off=s.place('test',[a])
    let door=false
    const detach=s.bind(k,1,{ready:()=>true,clear:()=>!door})
    const q={...sit,origin:{x:0,y:0,z:0,yaw:0},destination:k,radius:1}
    const exact=s.offers(q)
    check(s.offers({...q,radius:0}).length===1&&exact.length===2&&exact[1].slots[0]==='1','radius')
    for(const [i,phase] of ['refused','refused','reserved'].entries()){
      door=i===1
      const t=send({...q,access:i!==0},exact[0],i+1);qa.advanceTo(20+i*10)
      check(s.status(t).phase===phase,'access/door')
    }
    qa.advanceTo(50);s.withdraw(k,1,'removed');detach();off()
    const stale=send(q,exact[0],4);s.dispatch(5,50)
    check(!s.inspect(k)&&s.status(stale).phase==='refused','withdrawal')
    return qa.trace().map(e=>e.phase)
  }
  check(options().length===9,'initial '+options().length)
  const group={...query('c','pair'),group:['c','d']},pair=s.offers(group)[0]
  if(branch==='partial'){
    const off=s.occupy(key,['0'],'b','held')
    const t=send(group,pair);qa.advanceTo(10)
    check(s.status(t).phase==='refused'&&free()===2,'half pair');off()
    return free()
  }
  for(const id of branch)send(query(id),middle)
  qa.advanceTo(10)
  check(qa.trace()[0].actor==='a'&&qa.trace()[0].phase==='reserved'&&qa.trace()[1].phase==='refused'&&options().length===6,'priority')
  const t=send(group,pair);qa.advanceTo(20)
  check(free()===0&&s.status(t).phase==='reserved','pair')
  const fourth=send(query('b'),middle,2);qa.advanceTo(30)
  check(s.status(fourth).phase==='refused','fourth')
  qa.advanceTo(40);s.cancel(t,'test');s.cancel(t,'test')
  check(qa.trace().filter(e=>e.phase==='available').length===1&&free()===2,'release')
  return qa.trace().map(e=>[e.ms,e.phase,e.actor,e.slots])
}
