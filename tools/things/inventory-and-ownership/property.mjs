// Runs unchanged in Node and the frozen game.
export function cases(s,p,phase){
  const A='p0001',B='p0002',P='player',M=29961660
  const id=k=>JSON.stringify(['fixture',k,0]),bag=id('bag'),key=id('key'),copy=id('copy'),replacement=id('new')
  const at=(actor,slot='pocket2')=>({actor,slot}),floor={anchor:'P',city:'Waterloo',room:'LIB',level:2,xyz:[-22.71,6.788,39.35],q:[0,0,0,1]}
  const def=(version=1)=>({...p.key,credentials:[{lock:'car',version,uses:['start','ignition']}]})
  const unit=(key,owner,place,def)=>({key,owner,place,def})
  function ok(v,label){if(!v)throw Error(label)}
  function run(actor,changes,minute=M+1,sale){
    const q={actor,producer:'fixture',serial:s.serial('fixture'),minute,expected:{},changes,...(sale?{sale}:{})}
    const plan=s.preview(q)
    ok(plan.status==='valid',JSON.stringify([plan,changes]))
    q.expected=plan.expected
    const result=sale?s.settleSale(q,{source:'fence',confirm(terms){
      if(typeof window!=='undefined')localStorage.fence=JSON.stringify([terms])
      return 'durable'
    }}):s.commit(q)
    ok(result.status==='committed',JSON.stringify(result))
    return result
  }
  if(phase==='reload'){
    if(typeof window!=='undefined')ok(!s.reconcile('fence',JSON.parse(localStorage.fence)).length,'fence')
    ok(s.history(bag).filter(e=>e.terms.sale?.seller===P).length===1&&s.get(key).holder===B,'history')
    return
  }
  s.register('fixture',1,{units:[unit('bag',A,at(A,'shoulder'),p.satchel),unit('key',B,at(B),def()),unit('copy',A,at(A),def())]})
  run(B,[{kind:'loan',id:key,recipient:A,uses:['start'],end:M+1,place:at(A)},
    {kind:'stow',id:key,place:{parent:bag,slot:'main'}}],M)
  const access=(id,minute=M+1)=>s.access(A,id,'car','start',{minute})
  ok(access(key,M).physical&&access(key,M).permission&&access(key).physical&&!access(key).permission,'expiry')
  const take=run(P,[{kind:'take',id:bag,case:'taken',location:'P',place:at(P,'right')}])
  ok(take.ids.length===2&&take.victims[key]===B&&take.victims[bag]===A,'victims')
  run(P,[{kind:'sell',id:bag,place:at('buyer','right')}],M+1,{seller:P,buyer:'buyer',illicit:true,cents:100,currency:'CAD'})
  ok(s.get(key).owner===B&&s.get(bag).owner===A&&s.get(key).holder==='buyer','title')
  run('buyer',[{kind:'move',id:key,place:at('buyer')},{kind:'drop',id:bag,place:floor}])
  run(A,[{kind:'lose',id:bag,case:'lost',location:'P'}])
  run('finder',[{kind:'lodge',id:bag,case:'lost',place:{anchor:'desk',offsite:true}}])
  run('desk',[{kind:'recover',id:bag,case:'lost',place:at(A,'shoulder')}])
  ok(!s.get(bag).loss&&!s.get(bag).thefts.length&&s.get(key).thefts.length===1,'partial recovery')
  run('police',[{kind:'seize',id:key,case:'case',place:{anchor:'locker',offsite:true}}])
  const release={kind:'release',id:key,case:'case',disposition:'case',place:at(B)}
  ok(s.preview({producer:'fixture',actor:'police',serial:s.serial('fixture'),minute:M+1,changes:[{...release,disposition:'wrong'}],expected:{}}).reason==='disposition','wrong case')
  run('police',[release])
  ok(!s.get(key).thefts.length&&s.get(key).holder===B,'release')
  ok(access(copy).physical,'copy')
  run(A,[{kind:'stow',id:copy,place:{parent:bag,slot:'main'}},{kind:'update',id:bag,def:{...p.satchel,closure:'sealed'}}])
  ok(!access(copy).physical,'seal')
  run(A,[{kind:'update',id:bag,def:p.satchel},{kind:'move',id:bag,place:{anchor:'remote',offsite:true}}])
  ok(!access(copy).physical,'remote')
  run(A,[{kind:'update',id:bag,def:{...p.satchel,closure:'locked'}},{kind:'move',id:bag,place:{anchor:'car',offsite:true}}])
  const inside=()=>s.access(A,copy,'car','ignition',{minute:M+1,inside:'car'}).physical
  ok(!access(copy).physical&&!inside(),'locked trunk')
  run(A,[{kind:'update',id:bag,def:p.satchel}]);ok(inside(),'sensor')
  run(A,[{kind:'move',id:bag,place:at(A,'shoulder')},{kind:'revoke',id:copy,lock:'car'}])
  ok(!access(copy).physical,'revoked')
  run(A,[{kind:'update',id:copy,def:def()}]);ok(access(copy).physical,'restored copy')
  run(A,[{kind:'rekey',id:copy,lock:'car'}])
  s.register('fixture',2,{units:[unit('new',A,at(A),def(2))]})
  ok(!access(copy).physical&&!s.access(B,key,'car','start',{minute:M+1}).physical&&access(replacement).physical,'epoch')
}

export async function second(visit,assert){
  await visit('4-paid',async(page,reload,capture)=>{
    const id=await page.evaluate(()=>{
      const c=walk.city.state,d=c.data
      if(!c.purchase('coffee')||c.purchase('tea')||!c.access('driver/14',false,[])||d.taken.length!==1||d.incidents.at(-1).witnesses.length)throw Error('purchase')
      walk.things.flush()
      return d.property.food
    })
    const verify=left=>page.evaluate(({id,left})=>{
      const d=walk.city.state.data,v=walk.inventoryQA.service.get(id)
      if(d.property.food!==id||d.item.left!==left||v.def.portions!==left||v.owner!=='player'||d.cash!==42||
        d.item.stolen||d.taken.length||d.keys.length||!v.path.length||d.property.receipts.filter(q=>q.sale).length!==1)throw Error(JSON.stringify([v,d.item,d.cash]))
    },{id,left})
    await reload();await verify(3)
    await page.evaluate(()=>{
      const c=walk.city
      c.equip();walk.update(0,true)
      if(!walk.inventoryQA.service.get(c.state.data.property.food).grip)throw Error('equip')
    })
    await capture('equipped')
    await page.evaluate(()=>{
      const c=walk.city,l=c.life
      l.execute(c.p,c.cam,walk.rooms,{},c.crowd,{}, {consume:true},true)
      l.step(0,{elapsed:l.started+1.49,tick(){}},{forward:0,right:0},c.cam,c.crowd.phys)
      walk.update(0,true)
      if(l.portions!==2||c.state.data.item.left!==2)throw Error('sip')
    })
    await capture('sip')
    await page.evaluate(()=>{
      const c=walk.city
      if(!c.state.property.equip(false))throw Error('stow')
      c.life.product=undefined;c.life.portions=0
      walk.things.flush()
    })
    await reload();await verify(2)
  })
  await visit('4-theft',async page=>assert.deepEqual(await page.evaluate(()=>{
    const c=walk.city.state,d=c.data
    if(!c.purchase('coffee',true))throw Error('take')
    c.incident('Shoplifting',6,[])
    const v=walk.inventoryQA.service.get(d.property.food)
    return [d.cash,d.reports,d.incidents[0].witnesses.length,v.thefts.length,v.owner,d.property.receipts.filter(q=>q.sale).length]
  }),[45,0,0,1,'food-counter',0]))
  await visit('4-refill',async page=>assert.deepEqual(await page.evaluate(()=>{
    const c=walk.city.state
    return [c.refill(),c.order({id:45,x:0,z:0,place:'P'}),c.handoff(45)]
  }),[true,true,false]))
  await visit('4-device',async page=>assert.deepEqual(await page.evaluate(()=>{
    const q=walk.inventoryQA,c=walk.city.state,seller={id:100067,x:0,z:0,place:'P'}
    q.arrange(c,'basic',seller)
    const offer=c.data.devices.offers.basic
    return [q.settle(c,'basic',offer.version,seller.id,100068),q.settle(c,'basic',offer.version,seller.id,'player'),
      offer.buyer,c.data.cash,c.data.property.receipts.filter(q=>q.sale).length]
  }),[true,false,100068,45,1]))
  for(const mode of ['inventory','payment','missing','resale','full','stale'])await visit('5-'+mode,async(page,reload)=>{
    await page.evaluate(mode=>{
      const qa=walk.inventoryQA,s=qa.service,A='p0001',player='player',id=JSON.stringify(['sale','key',0])
      const units=[{key:'key',owner:A,place:{actor:A,slot:'pocket2'},def:qa.profiles.key}]
      if(mode==='full')units.push({key:'other',owner:player,place:{actor:player,slot:'right'},def:qa.profiles.key})
      s.register('sale',1,{units})
      const ledger={player:4500,p0001:0,receipts:[]}
      localStorage.ledger=JSON.stringify(ledger)
      walk.things.flush()
      const actor=mode==='resale'?'p0002':A
      const q={producer:'sale',actor,minute:29961660,serial:1,changes:[{kind:'sell',id,place:{actor:player,slot:'right'}}],
        expected:{},sale:{seller:actor,buyer:player,currency:'CAD',cents:300}}
      q.expected=s.preview(q).expected??{}
      if(mode==='stale')q.expected[id]++
      if(mode==='inventory')qa.fault()
      const owner={source:'ledger',confirm(terms){
        ledger.player-=300;ledger.p0001+=300;ledger.receipts.push(terms)
        if(mode==='payment')return 'pending'
        localStorage.ledger=JSON.stringify(ledger)
        return 'durable'
      }}
      const result=s.settleSale(q,owner)
      if(['resale','full','stale'].includes(mode)){
        if(result.status!=='refused'||ledger.receipts.length)throw Error(mode)
      }else{
        if(result.status!=='committed'||s.get(id).owner!==player||ledger.player!==4200)throw Error(JSON.stringify(result))
        if(s.settleSale({...q,sale:{...q.sale,cents:1}},owner).reason!=='conflict'||ledger.receipts.length!==1)throw Error('conflict')
      }
      walk.things.flush()
      if(mode==='inventory'&&qa.trace().status!=='pending')throw Error('write')
    },mode)
    await reload()
    await page.evaluate(mode=>{
      const s=walk.inventoryQA.service,id=JSON.stringify(['sale','key',0]),l=JSON.parse(localStorage.ledger)
      if(mode==='missing'){
        if(!s.reconcile('ledger',[]).includes(id)||s.get(id)||l.player!==4200)throw Error('quarantine')
        return
      }
      if(s.get(id).owner!=='p0001')throw Error('premature')
      for(let i=0;i<2;i++)if(s.reconcile('ledger',l.receipts).length)throw Error('reconcile')
      const paid=mode==='inventory'
      if(l.player!==(paid?4200:4500)||l.p0001!==(paid?300:0)||s.get(id).owner!==(paid?'player':'p0001')||
        s.history(id).length!==Number(paid))throw Error('ledger')
    },mode)
  })
  await visit('6',async(page,reload)=>{
    const verify=phase=>page.evaluate(({fn,phase})=>{
      const qa=walk.inventoryQA
      Function('return ('+fn+')')()(qa.service,qa.profiles,phase)
      if(walk.city.state.data.reports)throw Error('report')
      walk.things.flush()
    },{fn:String(cases),phase})
    await verify('first');await reload();await verify('reload')
  })
}

export async function projectile(visit){
  await visit('throw',async(page,reload,capture)=>{
    const id=await page.evaluate(()=>{
      const c=walk.city
      if(!c.state.purchase('coffee'))throw Error('order')
      c.equip();walk.update(0,true);walk.render()
      return c.state.data.property.food
    })
    await capture('hand')
    await page.evaluate(id=>{
      const c=walk.city,s=walk.inventoryQA.service
      c.throwItem()
      if(!c.projectile||s.get(id)?.root.anchor!=='food-projectile'||c.state.data.item)throw Error('launch')
      walk.update(0,true)
    },id)
    await capture('launch')
    await page.evaluate(id=>{
      const c=walk.city,s=walk.inventoryQA.service
      c.projectile.mesh.position.y=-1
      c.tick(1/90,walk.avatar)
      if(c.projectile||s.get(id)||s.history(id).filter(e=>e.cause.includes('spent')).length!==1)throw Error('impact')
      walk.things.flush()
    },id)
    await reload()
    if(await page.evaluate(id=>!!walk.inventoryQA.service.get(id),id))throw Error('retired')
  })
}
