// Checks 4 to 6: bargaining, the meeting and one cash handover.
// `fresh` opens the frozen noon scene on an empty save. `again` reloads that page and keeps its save.
const noon=Date.parse('2026-04-24T16:00:00Z'),lot=182399002
const P=[-31.995,81.866],Q=[-32.449,80.975],R=[-33.357,79.193],yaw=.471166
const a=(condition,why)=>{if(!condition)throw Error(why)}
const same=(got,want,why)=>a(JSON.stringify(got)===JSON.stringify(want),`${why}: expected ${JSON.stringify(want)}, got ${JSON.stringify(got)}`)

export async function sale({fresh,again,shot,say,only}){
  const failures=[]
  async function play(name,wide,body){
    if(only&&!name.includes(only))return
    const tag=(wide?'wide':'close')+'-'+name,page=await fresh()
    const run=(fn,arg)=>page.evaluate(fn,arg),facts=()=>run(()=>walk.classifiedsQA.sale())
    const panel=page.locator('#phonePanel')
    // Active play in ordinary frames, letting route answers arrive between them.
    const step=(seconds=.25,dt=1/60)=>run(async([seconds,dt])=>{
      for(let left=seconds,i=0;left>1e-9;left-=dt,i++){
        walk.update(Math.min(dt,left))
        if(i%6===5)await new Promise(r=>setTimeout(r,1))
      }
    },[seconds,dt])
    const at=async(minutes)=>{await run(t=>walk.classifiedsQA.advanceTo(t),noon+minutes*60000);await step()}
    const g={page,run,facts,panel,step,at,tag,wide,
      text:()=>panel.innerText(),
      async click(text){
        try{await panel.locator('div button').filter({hasText:text}).first().click({timeout:4000})}
        catch(e){throw Error(`No button ${text} in: ${await panel.innerText()}`,{cause:e})}
        await step()
      },
      async key(k){await page.keyboard.press(k);await step()},
      async site(){await g.key('p');await g.click('Local listings');await g.click('Classifieds')},
      async pocket(){await run(()=>walk.city.close());await step()},
      // The wide view only borrows the camera for the picture. Play keeps its own.
      async shot(part){
        await run(wide=>{
          const c=walk.chase.camera
          if(wide){c.position.set(-25,walk.p.y+6,80);c.lookAt(-33,walk.p.y+1,81);c.fov=70}else c.fov=55
          c.updateProjectionMatrix();c.updateMatrixWorld(true);walk.render();walk.render()
        },wide)
        await shot(page,tag+'-'+part)
      },
      /** Everyone moves until the resident reaches their spot. */
      async arrive(limit=12){
        for(let t=0;t<limit;t+=.25){
          if((await facts()).trips[0]?.state==='waiting')return
          await step()
        }
        throw Error('Nobody arrived: '+JSON.stringify((await facts()).trips))
      },
      async greet(title){await g.key('e');a((await g.text()).includes('Trade: '+title),'greeting offers the trade: '+await g.text());await g.click('Trade: '+title)},
      /** Run a started reach up to an exact moment. */
      until:seconds=>run(seconds=>{
        for(let n=0;n<400;n++){
          const e=walk.classifiedsQA.sale().view?.elapsed
          if(e===undefined||e>=seconds-1e-9)break
          walk.update(Math.min(1/60,seconds-e))
        }
        return walk.classifiedsQA.sale()
      },seconds),
      async reload(minutes){await again(page);await run(t=>walk.classifiedsQA.setClock(t),noon+minutes*60000);await g.stand();await step(1)},
      stand:()=>run(async([P,yaw])=>{
        if(!await walk.go(P[0],P[1],yaw,.18))throw Error('rejected pose')
        await walk.streaming.drain()
        while(walk.terrain.pending.size)await Promise.all(walk.terrain.pending.values())
        walk.update(0,true)
      },[P,yaw]),
      // One named record stops saving, or the whole disk does.
      deny:name=>run(name=>{
        const set=Storage.prototype.setItem
        Storage.prototype.setItem=function(k,v){if(!name||k.startsWith('waterloo.thing.')&&k.endsWith('.'+name))throw new DOMException('full','QuotaExceededError');return set.call(this,k,v)}
      },name),
      events:()=>run(()=>walk.classifiedsQA.eventLog().filter(e=>e.type==='sold').length),
      /** Bargain without the phone, for copies that only differ afterwards. */
      async agree(){
        await run(()=>{const s=walk.classifiedsQA.session();s.submit(s.command({op:'offer',target:'L1',expected:1,price:23}))})
        await step(1);await at(5)
        await run(()=>{const s=walk.classifiedsQA.session();s.submit(s.command({op:'accept',target:'T1',expected:1,through:2,price:24}))})
      },
      async reach(){await g.greet('Course book');await g.click('take it in hand');return g.until(1.49)}}
    try{
      await run(([P,Q,R,lot])=>{
        const q=walk.classifiedsQA
        q.reset();q.meetAt([P,Q],lot);q.from('p0003',R);q.from('p0004',R)
      },[P,Q,R,lot])
      await g.stand();await body(g)
      say(tag+' passed')
    }catch(e){
      failures.push(tag+': '+e.message);say(tag+' FAILED '+e.message)
      await shot(page,tag+'-failure').catch(()=>{})
    }finally{await page.context().close()}
  }
  const book=g=>g.run(()=>walk.classifiedsQA.seedSource('book','p0003'))

  async function buy(g){
    await book(g);await g.site();await g.click('Course book');await g.click('Make an offer')
    await g.panel.getByLabel('Price').fill('23');await g.click('Send offer')
    same((await g.facts()).bids,[['T1','player',23,'open']],'offer');await g.shot('offer')
    await g.pocket();await g.step(1);await g.at(4)
    same((await g.facts()).bids.length,1,'nobody answers early')
    await g.at(5)
    same((await g.facts()).bids,[['T1','player',23,'countered'],['T1','p0003',24,'open']],'counter at 12:05')
    await g.site();await g.click('My ads');await g.click('Course book');await g.shot('counter')
    await g.click('Accept $24')
    const {deal:x}=await g.facts(),way=await g.run(()=>walk.classifiedsQA.trips.estimate('p0003',walk.classifiedsQA.sale().deal.place,walk.classifiedsQA.now()).route)
    a(Math.abs(way.seconds-1.5)<.01&&Math.abs(Math.hypot(way.points[0][0]-way.points.at(-1)[0],way.points[0][1]-way.points.at(-1)[1])-2)<.001,'2 m in 1.50 s')
    same([x.id,(x.start-noon)/60000,(x.end-noon)/60000,x.travel.p0003,x.price],['D1',20,40,60000,24],'one meeting at 12:20 until 12:40')
    a(/12:20.*12:40/s.test(await g.text()),'meeting page');await g.shot('meeting');await g.pocket()
    const stood=await g.run(()=>[walk.p.x,walk.p.z])
    await g.at(18);same((await g.facts()).trips,[],'nobody leaves early')
    await g.at(19);await g.arrive()
    const [trip]=(await g.facts()).trips
    a(Math.hypot(trip.x-Q[0],trip.z-Q[1])<.1,'arrived at Q');await g.shot('arrived')
    // Early arrival permits conversation only.
    await g.greet('Course book');a(/12:20/.test(await g.text())&&!/take it in hand/.test(await g.text()),'no early trade');await g.pocket()
    await g.at(20);same(await g.run(()=>[walk.p.x,walk.p.z]),stood,'the player stays put')
    await g.greet('Course book');await g.shot('terms');await g.page.keyboard.down('e');await g.click('take it in hand')
    let s=await g.until(1.49)
    same([s.cash,s.unit.owner,s.unit.holder],[45,'p0003','p0003'],'1.49 s');const {id}=s.unit;await g.shot('reach')
    await g.run(()=>walk.update(.01));s=await g.facts();a(s.gap<=.09,'hands meet: '+s.gap);say(g.tag+' hand error '+s.gap)
    same([s.cash,s.purses.p0003,s.unit.id,s.unit.owner,s.unit.place],[21,124,id,'player',{actor:'player',slot:'right'}],'contact')
    await g.shot('sold');await g.step(.5);await g.page.keyboard.up('e');await g.step()
    same([await g.events(),(await g.facts()).cash],[1,21],'one sale through a held key')
    await g.run(()=>walk.things.flush());await g.reload(20)
    const replay=await g.run(()=>{const q=walk.classifiedsQA,d=q.service.save();for(const r of d.receipts)if(r.command.actor==='player')q.session().submit(r.command);return d.receipts.map(r=>r.command.op)})
    a(replay.includes('exchange'),'the command was kept')
    s=await g.facts();same([s.cash,s.purses.p0003,s.unit.id,s.unit.owner,s.deal.state,await g.events()],[21,124,id,'player','sold',0],'reload and replay')
    await g.pocket();await g.site();await g.click('My ads');await g.click('Course book');a(/Paid in cash/.test(await g.text()),'receipt: '+await g.text());await g.shot('receipt')
  }
  async function sell(g,lost){
    const id=await g.run(()=>{
      const q=walk.classifiedsQA;q.seedSource('furniture','player',false);q.buyer('p0003')
      const u=q.inv.owned('player').find(u=>u.def.kind==='folding stool');q.take(u.id);return u.id
    })
    await g.site();await g.click('Post an ad');await g.click('Folding stool');await g.click('Publish');await g.pocket();await g.step(1)
    await g.at(5);same((await g.facts()).bids,[['T1','p0003',16,'open']],'bid at 12:05');await g.step(1)
    await g.site();await g.click('My ads');await g.click('Folding stool');await g.shot('bid')
    await g.click('Counter');await g.panel.getByLabel('Price').fill('18');await g.click('Send offer');await g.pocket()
    await g.at(10);let s=await g.facts()
    same([s.deal.price,(s.deal.start-noon)/60000,s.deal.seller,s.deal.buyer],[18,25,'player','p0003'],'agreed at 12:10 for 12:25')
    await g.at(24);await g.arrive();await g.at(25);await g.greet('Folding stool');await g.shot('terms')
    await g.click('Hand it over');s=await g.until(1.49);same([s.cash,s.unit.holder],[45,'player'],'1.49 s')
    const before=await g.run(()=>{const r=walk.classifiedsQA.sale().trips[0];return [walk.p.x,walk.p.z,r.x,r.z]})
    await g.run(yaw=>{walk.p.heading=yaw+Math.PI;walk.update(.01)},yaw);await g.step()
    s=await g.facts();same([s.cash,s.unit.holder,s.deal.state,s.view??null],[45,'player','booked',null],'turned away')
    const after=await g.run(()=>{const r=walk.classifiedsQA.sale().trips[0];return [walk.p.x,walk.p.z,r.x,r.z]})
    a(before.every((v,i)=>Math.abs(v-after[i])<1e-6),'nobody was pushed')
    await g.stand();await g.step();await g.greet('Folding stool');await g.click('Hand it over');await g.until(1.49);await g.shot('reach')
    await g.deny(lost);await g.run(()=>walk.update(.01))
    const sold=async why=>{s=await g.facts();same([s.cash,s.purses.p0003,s.unit.id,s.unit.owner],[63,82,id,'p0003'],why)
      a(s.unit.holder==='p0003'||s.unit.place.anchor==='closet/p0003',why+': in the buyer’s custody, '+JSON.stringify(s.unit.place))}
    await sold('contact');await g.shot('sold')
    // The power goes out. The next start can write again.
    await g.deny();await g.reload(25);await sold('restart after losing '+lost)
    const history=()=>g.run(()=>({sold:walk.classifiedsQA.service.save().deals.filter(x=>x.state==='sold').length,paid:walk.classifiedsQA.money.receipt('classifieds/D1/'+walk.classifiedsQA.service.save().deals[0].at,1)!=='missing',
      stools:walk.classifiedsQA.inv.owned('p0003').filter(u=>u.def.kind==='folding stool').length}))
    same(await history(),{sold:1,paid:true,stools:1},'one history entry');await g.run(()=>walk.things.flush());await g.reload(25)
    await sold('second restart');same(await history(),{sold:1,paid:true,stools:1},'still one')
  }
  async function rival(g){
    await book(g)
    await g.run(()=>{
      const q=walk.classifiedsQA;q.purse('p0004',10000)
      for(const [who,price] of [['player',23],['p0004',30]]){const s=q.session(who);s.submit(s.command({op:'offer',target:'L1',expected:1,price}))}
    })
    await g.step(1);await g.at(5);await g.site();await g.click('My ads');await g.click('Course book')
    a(!/Accept \$24/.test(await g.text()),'the old price is gone');await g.shot('lost');await g.pocket()
    const refused=await g.run(()=>{try{const s=walk.classifiedsQA.session();s.submit(s.command({op:'accept',target:'T1',expected:1,through:2,price:24}));return ''}catch(e){return e.message}})
    let s=await g.facts();a(refused,'a late press is refused');same([s.deal.id,s.deal.buyer,(s.deal.start-noon)/60000],['D1','p0004',20],'only the rival')
    await g.run(()=>walk.classifiedsQA.hold('p0004'));await g.at(19);await g.arrive();await g.at(39)
    same((await g.facts()).posts,[['L1','reserved',2]],'12:39');await g.shot('waiting');await g.at(40);await g.step(6)
    s=await g.facts()
    same([s.posts,s.deal.state,s.cash,s.purses.p0003,s.purses.p0004,s.unit.owner,s.bids.filter(b=>b[3]==='open'),s.trips],
      [[['L1','open',3]],'missed',45,100,100,'p0003',[],[]],'12:40');await g.shot('reopened')
  }
  const meeting=async g=>{await book(g);await g.agree();await g.at(19);await g.arrive();await g.at(20)}
  const faults={
    glass:g=>g.run(spots=>walk.classifiedsQA.glass(true,spots),[P,Q]),
    hand:g=>g.run(()=>walk.classifiedsQA.occupy()),
    expiry:g=>g.run(t=>walk.classifiedsQA.advanceTo(t),noon+40*60000),
    funds:g=>g.run(()=>walk.classifiedsQA.purse('player',2300)),
    seizure:g=>g.run(()=>walk.classifiedsQA.seize(walk.classifiedsQA.sale().unit.id))
  }
  for(const wide of [false,true]){
    await play('4-buy',wide,buy)
    await play('5-sell-classifieds',wide,g=>sell(g,'classifieds-and-marketplace'))
    await play('5-sell-inventory',wide,g=>sell(g,'inventory-and-ownership'))
    await play('6-rival',wide,rival)
    for(const [name,fault] of Object.entries(faults))await play('6-'+name,wide,async g=>{
      await meeting(g);await g.reach();await fault(g)
      const cash=name==='funds'?23:45
      await g.run(()=>walk.update(.01));await g.step();await g.shot('refused')
      let s=await g.facts();const said=await g.run(()=>String(walk.city.message))
      same([s.cash,s.purses.p0003,s.unit.owner,await g.events()],[cash,100,'p0003',0],'nothing moved')
      a(/\$1 short/.test(said)===(name==='funds'),'message: '+said);say(g.tag+': '+said)
      if(name==='seizure'||name==='expiry'){
        const again=await g.run(()=>{try{const q=walk.classifiedsQA,s=q.session();s.submit(s.command({op:'exchange',target:'D1',expected:q.sale().posts[0][2],to:{actor:'player',slot:'right'}}));return ''}catch(e){return e.message}})
        a(again,'a second decision is refused')
      }
      if(name!=='glass')return
      await g.run(spots=>walk.classifiedsQA.glass(false,spots),[P,Q]);await g.step();await g.reach();await g.run(()=>walk.update(.01))
      s=await g.facts();same([s.cash,s.purses.p0003,s.unit.owner,await g.events()],[21,124,'player',1],'an open passage');await g.shot('opened')
    })
    await play('6-skip',wide,async g=>{
      await book(g);await g.agree();await g.at(19);await g.at(41);await g.step(2)
      const s=await g.facts();same([s.cash,s.purses.p0003,s.unit.owner,s.deal.state,s.posts[0][1],await g.events()],[45,100,'p0003','missed','open',0],'nobody met');await g.shot('skipped')
    })
  }
  return failures
}
