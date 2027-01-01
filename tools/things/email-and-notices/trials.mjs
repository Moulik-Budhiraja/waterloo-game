import assert from 'node:assert/strict'

const first=29828760 // 18 September 2026 at 10:00, in day × 1440 + minute
const near=(a,b)=>a.forEach((v,i)=>assert(Math.abs(v-b[i])<=.001,a+' is not '+b))
const invite=(n,revision=1,more={})=>({authority:'qa-foods',occurrence:'application/'+n,purpose:'interview',recipient:'player',revision,
  effective:1789678980000,category:'interview',employer:'QA Foods',role:'kitchen',application:'#'+n,...more})
const rooms=mail=>mail.letters.map(({fact:f})=>[f.revision,f.room,f.previous])
const kinds=mail=>mail.letters.map(l=>l.fact.category)
const saved=()=>JSON.parse(localStorage.getItem('waterloo.thing.1.email-and-notices'))

async function arrive({shot,run}){
  await shot('opening')
  const pose=await run(()=>{const c=walk.chase.camera;return [walk.p.y,c.fov,...c.position.toArray()]})
  near(pose,[5.207,56,62.608165,7.666774,58.318556])
}
async function power({phone,press,page}){
  await phone();await press('Connect power pack')
  await page.waitForFunction(()=>walk.phoneQA.phone.status().source==='pack')
}
async function enrol(game){
  await power(game)
  await game.press('Timetable');await game.press(/^Enrol$/)
}
/** The label of a choice can be read without scrolling. */
async function inView({button,panel},label){
  const [words,frame]=await Promise.all([button(label).evaluate(b=>{
    const r=document.createRange();r.selectNodeContents(b);return r.getBoundingClientRect().bottom
  }),panel.locator('.ui-pages').evaluate(n=>n.getBoundingClientRect().bottom)])
  assert(words<=frame,label+' ends at '+words+', below '+frame)
}
/** Seven applications to one employer, each published on its own. */
async function seven({run}){
  return run(invites=>{
    window.sender=walk.mailQA.sender('qa-foods',['interview'])
    return invites.map(f=>window.sender.publish(f)[0].status)
  },[1,2,3,4,5,6,7].map(n=>invite(n)))
}
const publish=({run},...facts)=>run(facts=>window.sender.publish(...facts).map(r=>r.status),facts)
/** Clears the mailbox and its saved copy, then starts the features again. */
async function empty({run,panel,hang}){
  if(await panel.isVisible())await hang()
  await run(async()=>{
    walk.things.stop();localStorage.removeItem('waterloo.thing.1.email-and-notices');await walk.things.restart()
    walk.freeze();walk.residents.pin()
    await walk.materialQA.mode({legacy:true});await walk.materialQA.settled()
  })
}

export const trials={
  async course(game){
    const {run,press,text,email,on,unread,rows,row,mail,hang,phone,shot,reload,note,page,settled}=game
    await arrive(game)
    await enrol(game)
    const term=await run(()=>walk.city.state.data.learning)
    assert.deepEqual([term.now,term.first,term.first-term.now],[29827743,first,1017])
    assert.equal(await on(),'learning-timetable')
    assert.deepEqual(rooms(await mail()),[[1,'MC 2054',undefined]])
    await shot('enrolled')
    await press('Wait until class')
    assert.match(await text(),/September 18, 2026, 10:00/)
    assert.match(await text(),/MC 2065/)
    await hang();await phone()
    assert.match(await text(),/Email · 2 unread/)
    await shot('home')
    await press(/^Email/)
    const counts=[await unread()]
    assert.deepEqual(await rows(),[2,1])
    assert.deepEqual(rooms(await mail()),[[1,'MC 2054',undefined],[2,'MC 2065','MC 2054']])
    await shot('inbox')
    const count=async()=>{const {letters,reads}=await mail();return letters.length-reads.length}
    await press(row(1));await settled();counts.push(await count())
    const original=await text()
    assert.match(original,/MC 2054/);assert.doesNotMatch(original,/MC 2065/)
    await shot('original')
    await press('Read the update');await settled();counts.push(await count())
    assert.match(await text(),/from MC 2054 to MC 2065/)
    await shot('correction')
    await press('Back');counts.push(await unread())
    assert.deepEqual(counts,[2,1,0,0]);note('unread',counts)
    await press(row(1));assert.match(await text(),/MC 2054/);await press('Back')
    await run(()=>walk.things.flush())
    await reload()
    const again=await run(first=>{
      const t=Date.UTC(2026,8,18,14),q=walk.phoneQA
      return [walk.mailQA.now()===t,q.advanceTo(t).status,q.advanceTo(t+86400000).status,walk.city.state.data.learning.first===first]
    },first)
    note('repeated boundary',again)
    await email()
    assert.deepEqual([await unread(),await rows()],[0,[2,1]])
    assert.equal((await mail()).letters.length,2)
    await press(row(2));await press('Open Timetable')
    assert.equal(await on(),'learning-timetable')
  },

  async preview(game){
    const {run,hang,email,rows,mail,note,unread}=game
    await enrol(game);await hang()
    const shown=await run(()=>{walk.waterloo.select(600);walk.update(1/60);walk.things.flush();return [walk.waterloo.value.minute,walk.mailQA.snapshot().letters.length]})
    assert.deepEqual(shown,[600,1])
    await run(()=>walk.waterloo.select(undefined))
    const start=Date.UTC(2026,8,18,14)
    const halted=await run(t=>{
      window.unblock=walk.phoneQA.interrupt(t-60000)
      const status=walk.phoneQA.advanceTo(t).status
      walk.update(1/60)
      return [status,t-walk.mailQA.now(),walk.mailQA.snapshot().letters.length]
    },start)
    note('interrupted',halted)
    assert.equal(halted[0],'interrupted');assert.equal(halted[2],1)
    assert(halted[1]>0&&halted[1]<=60000)
    await email();assert.deepEqual(await rows(),[1]);await hang()
    const done=await run(t=>{window.unblock();const {status}=walk.phoneQA.advanceTo(t);walk.update(1/60);return status},start)
    assert.equal(done,'complete')
    assert.deepEqual(rooms(await mail()),[[1,'MC 2054',undefined],[2,'MC 2065','MC 2054']])
    // Nothing was open, so this one was worth a notice.
    assert.equal(await run(()=>walk.city.message),'New email from Paths and numbers')
    await email();assert.equal(await unread(),2)
  },

  async interview(game){
    const {run,press,phone,email,hang,text,rows,row,mail,shot,button,settled}=game
    await arrive(game)
    await phone()
    const phase=()=>run(()=>walk.city.state.data.employment.phase)
    for(const label of ['Find work',/^Shifts$/,'Call shift lead','Send résumé'])await press(label)
    assert.deepEqual([await phase(),kinds(await mail())],['apply',[]])
    await press('Available until 22:00');await press('Send résumé')
    assert.deepEqual([await phase(),kinds(await mail())],['interview',['interview']])
    await hang();await email()
    assert.deepEqual(await rows(),[1])
    await press(row(1));await settled()
    assert.match(await text(),/This interview is still open/)
    await inView(game,'Open Shifts');await shot('invitation')
    await press('Open Shifts');await press('Ask the cook')
    assert.deepEqual([await phase(),kinds(await mail())],['training',['interview','hire']])
    await hang();await email()
    assert.deepEqual(await rows(),[2,1])
    await press(row(1))
    assert.match(await text(),/This interview is over/)
    assert.equal(await button('Open Shifts').count(),0)
    await shot('interview-over')
    await press('Back');await press(row(2));await settled()
    assert.match(await text(),/3 one-hour lessons, paid \$18 an hour/)
    await inView(game,'Open Shifts');await shot('hired')
    assert.deepEqual([await phase(),kinds(await mail())],['training',['interview','hire']])
  },

  async cover(game){
    const {run,press,phone,email,hang,text,row,mail,shot,button,note,settled}=game
    await power(game);await hang()
    // Isolated roster fixture. Its choices and the letters come from the game.
    const roster=(day,lead)=>run(([day,lead])=>{
      const at=Date.UTC(2026,8,day,18),{status}=walk.phoneQA.advanceTo(at)
      const d=Math.floor(Date.UTC(2026,8,day)/86400000)
      walk.city.state.data.employment={day:d,minute:840,phase:'vacancy',available:true,modules:3,reliable:lead?3:0,misses:0,lead,
        late:false,meal:false,rate:30,paid:0,receipts:[],reply:''}
      return [status,walk.city.workDay()===d,walk.city.clock()]
    },[day,lead])
    const shifts=async()=>{await phone();await press('Find work');await press(/^Shifts$/)}
    const minute=(day,m)=>run(([day,m])=>{walk.phoneQA.advanceTo(Date.UTC(2026,8,day,4)+m*60000);walk.update(1/60)
      const {phase,reserve,rate}=walk.city.state.data.employment;return [walk.city.clock(),phase,reserve,rate]},[day,m])
    for(const [day,lead,pay] of [[18,false,/pays \$18 an hour\./],[19,true,/pays \$21 an hour, your shift lead rate/]]){
      assert.deepEqual(await roster(day,lead),['complete',true,840])
      await shifts();await press('Offer to cover')
      const {fact}=(await mail()).letters.at(-1),n=(await mail()).letters.length
      assert.deepEqual([fact.category,fact.cents,fact.lead],['cover',lead?2100:1800,lead])
      await hang();await email();await press(row(n));await settled()
      assert.match(await text(),pay);assert.match(await text(),/open until 14:15/)
      await inView(game,'Open Shifts');await shot(lead?'offer-lead':'offer')
      await hang()
      const times=[]
      for(const m of [854,855,859,860])times.push(await minute(day,m))
      note(lead?'lead':'regular','phase by minute',times)
      assert.deepEqual(times.map(t=>t[1]),['offer','reserve','reserve','reserve'])
      await email();await press(row(n))
      assert.match(await text(),/This offer closed at 14:15/)
      assert.equal(await button('Open Shifts').count(),0)
      if(!lead)await shot('offer-closed')
      await press('Back');await hang();await shifts()
      assert.equal(await button('Accept shift').count(),0)
      if(!lead)assert.match(await text(),/Lee/)
      await hang()
    }
    // A letter left open across the deadline follows the roster.
    assert.deepEqual(await roster(20,false),['complete',true,840])
    await shifts();await press('Offer to cover');await hang();await email();await press(row(3))
    await minute(20,855)
    assert.match(await text(),/This offer closed at 14:15/)
    assert.equal(await button('Open Shifts').count(),0)
    assert.equal((await mail()).letters.length,3)
  },

  async inbox(game){
    const {run,page,press,aim,phone,email,hang,text,on,rows,row,unread,mail,shot,button,settled,note,panel}=game
    await arrive(game)
    await run(()=>walk.city.devices.a.inbox.unshift({text:'First notice',read:false}))
    for(const way of ['release in place','cancel','scroll','release away']){
      await empty(game)
      assert.deepEqual(await seven(game),Array(7).fill('accepted'))
      await phone();assert.match(await text(),/Email · 7 unread/);await press(/^Email/)
      assert.deepEqual(await rows(),[7,6,5,4,3,2])
      if(way==='release in place'){
        await press('Older');assert.deepEqual(await rows(),[1]);assert.equal(await button('Older').count(),0)
        await press('Newer');assert.deepEqual(await rows(),[7,6,5,4,3,2])
        await shot('seven')
      }
      await aim(row(3));await page.mouse.down()
      assert.deepEqual(await publish(game,invite(8)),['accepted'])
      if(way==='cancel')await run(()=>document.dispatchEvent(new PointerEvent('pointercancel',{pointerId:1,bubbles:true})))
      if(way==='scroll')await page.mouse.wheel(0,40)
      if(way==='release away')await page.mouse.move(20,200)
      await page.mouse.up();await settled()
      assert.deepEqual([way,await on(),await rows(),await unread()],[way,'email-inbox',[7,6,5,4,3,2],8])
      assert.match(await text(),/Show new · 1/)
    }
    await aim(button('Show new'));await shot('show-new')
    await press('Show new');assert.deepEqual(await rows(),[8,7,6,5,4,3])
    const style=await page.addStyleTag({content:'[data-mail-body]{visibility:hidden}'})
    const left=async()=>{const {letters,reads}=await mail();return letters.length-reads.length}
    await press(row(8));await settled();const hidden=await left()
    await style.evaluate(n=>n.remove());await settled()
    assert.deepEqual([hidden,await left()],[8,7]);note('unread before and after the body shows',[hidden,await left()])
    await shot('letter')
    await press('Back');assert.deepEqual([await rows(),await unread()],[[8,7,6,5,4,3],7])
    // Keyboard: one held Enter opens one letter.
    await row(7).focus()
    for(let i=0;i<3;i++)await page.keyboard.down('Enter')
    await page.keyboard.up('Enter');await settled()
    assert.deepEqual([await on(),await left()],['email-letter',6])
    assert.deepEqual((await mail()).reads.map(r=>r[0]),[8,7])
    // A first line below the fold is unread until it scrolls into view.
    await press('Back')
    await page.setViewportSize({width:960,height:200})
    await press(row(6));await settled()
    const fold=await run(()=>{const p=document.querySelector('[data-mail-body]').getBoundingClientRect(),b=document.querySelector('.ui-pages').getBoundingClientRect();return [p.top,b.bottom]})
    const below=await left()
    await run(()=>document.querySelector('[data-mail-body]').scrollIntoView());await settled()
    note('first line and fold',fold,'unread',[below,await left()])
    assert.equal(below,fold[0]+15>fold[1]?6:5);assert.equal(await left(),5)
    await page.setViewportSize({width:960,height:540})
    await hang()
    // The old device receipts are a separate inbox.
    const receipt=()=>run(()=>walk.city.devices.a.inbox[0].read)
    assert.equal(await receipt(),false)
    await phone();await shot('home');await press(/^Messages/);assert.equal(await receipt(),true)
    await shot('messages')
    await hang()
    const all=[1,2,3,4,5,6,7,8].map(n=>invite(n))
    assert.deepEqual(await publish(game,...all),Array(8).fill('duplicate'))
    assert.deepEqual(await publish(game,invite(8,1,{site:'Elsewhere'})),['conflict'])
    assert.deepEqual(await publish(game,invite(1,3,{site:'Third'})),['staged'])
    assert.equal((await mail()).letters.length,8)
    assert.deepEqual(await publish(game,invite(1,2,{site:'Second'})),['accepted'])
    assert.deepEqual((await mail()).letters.slice(8).map(({fact:f})=>[f.revision,f.site]),[[2,'Second'],[3,'Third']])
    assert.deepEqual(await publish(game,invite(1,2,{site:'Second'}),invite(1,3,{site:'Third'})),['duplicate','duplicate'])
    assert.equal(await panel.isHidden(),true)
  },

  async restart(game){
    const {run,page,press,email,hang,text,rows,row,unread,mail,reload,note,settled}=game
    assert.deepEqual(await seven(game),Array(7).fill('accepted'))
    const before=await run(()=>walk.mailQA.listeners())
    const after=await run(async fact=>{
      walk.mailQA.hold();window.sender.publish(fact)
      const late=walk.mailQA.late()
      walk.things.stop();walk.things.stop()
      await walk.things.restart();walk.freeze();walk.residents.pin()
      const fresh=walk.mailQA.snapshot()
      for(const done of late)done()
      return {held:late.length,same:JSON.stringify(fresh)===JSON.stringify(walk.mailQA.snapshot()),listeners:walk.mailQA.listeners(),stale:window.sender.publish(fact)[0].status}
    },invite(8))
    note('restart',after,'listeners before',before)
    assert.deepEqual(after,{held:1,same:true,listeners:before,stale:'denied'})
    await email()
    assert.deepEqual(await rows(),[8,7,6,5,4,3]);assert.equal(await unread(),8)
    // One refused write leaves the read in hand until the next one works.
    await run(()=>walk.mailQA.fault())
    await press(row(8));await settled()
    const denied=await run(()=>[walk.mailQA.status(),walk.mailQA.snapshot().reads.length])
    assert.equal(denied[1],1);assert.notEqual(denied[0],'durable')
    assert.equal((await run(saved)).data.reads.length,0)
    await press('Back');assert.match(await text(),/aren’t saved yet/)
    await hang();await email();await settled()
    note('status after the refused write',denied[0],'then',await run(()=>walk.mailQA.status()))
    assert.equal(await run(()=>walk.mailQA.status()),'durable')
    assert.doesNotMatch(await text(),/aren’t saved yet/)
    const kept=await mail()
    assert.deepEqual((await run(saved)).data,kept)
    await reload()
    assert.deepEqual(await mail(),kept)
    await email();assert.deepEqual([await unread(),await rows()],[7,[8,7,6,5,4,3]])
    // With no sender attached an old letter can be read but not answered.
    await press(row(8));assert.match(await text(),/can’t confirm this right now/)
  },

  async newer(game){
    const {run,press,hang,email,text,unread,shot,reload}=game
    const bytes=()=>run(()=>localStorage.getItem('waterloo.thing.1.email-and-notices'))
    assert.equal(await bytes(),later)
    await enrol(game);await hang();await email()
    assert.equal(await unread(),1)
    assert.match(await text(),/can’t be opened by this version/)
    await shot('protected')
    await press(/^Unread/)
    await run(()=>walk.things.flush());assert.equal(await bytes(),later)
    await reload();assert.equal(await bytes(),later)
  },

  async elsewhere(game){
    const {run,page,press,email,phone,hang,text,rows,row,unread,shot,settled,mail,reload}=game
    await seven(game)
    // The laptop shares the account. The phone still decides its own pages.
    assert(await run(()=>{
      const c=walk.city,a=c.devices.a,seller=c.stops[0],version=a.version+1
      return c.state.property.device('fold',version,seller.id,'player',0,()=>{
        a.offers.fold={seller,version,amount:0,buyer:'player'};a.version=version
        return true
      })
    }),'The laptop should change hands')
    await run(()=>walk.city.devices.use('Laptop'));await settled()
    assert.match(await text(),/Email · 7 unread/)
    await press(/^Email/);assert.deepEqual(await rows(),[7,6,5,4,3,2]);await shot('laptop')
    await press(row(7));await settled();await shot('laptop-letter')
    await hang();await email();assert.equal(await unread(),6)
    // Out of range the phone keeps what it has and says so.
    await run(()=>{walk.phoneQA.place({place:'QA',x:0,y:0,z:0,level:0,grade:1,tunnel:true});walk.update(1/60)})
    await publish(game,invite(8))
    assert.match(await text(),/Not connected/);assert.deepEqual([await unread(),await rows()],[6,[7,6,5,4,3,2]])
    await press(row(6));await settled()
    assert.match(await text(),/Connect to see if this has changed/)
    await shot('offline');await press('Back');assert.equal(await unread(),5)
    await run(()=>{walk.phoneQA.place('outside');walk.update(1/60)})
    assert.match(await text(),/Show new · 1/);assert.equal(await unread(),6)
    // Losing access closes the page and everything on it.
    await press(row(5));await settled()
    await run(()=>walk.mailQA.revoke());assert.doesNotMatch(await text(),/QA Foods|Email/)
    await run(()=>walk.mailQA.restore())
  },

  async french(game){
    const {run,page,press,phone,hang,text,rows,row,mail,shot,settled,panel,note}=game
    await phone();await press('Brancher la batterie externe')
    await page.waitForFunction(()=>walk.phoneQA.phone.status().source==='pack')
    await press('Horaire');await press('S’inscrire');await press('Attendre le début du cours');await hang()
    assert.equal((await mail()).letters.length,2)
    await seven(game)
    await phone();await press(/^Courriel · 9 non lus/)
    assert.equal((await rows()).length,6)
    await shot('inbox')
    const wide=()=>panel.locator('.ui-pages').evaluate(n=>[n.scrollWidth,n.clientWidth])
    const widths=[await wide()]
    await press(row(2));await settled()
    assert.match(await text(),/passe de MC 2054 à MC 2065/)
    assert.doesNotMatch(await text(),/class|room|From /)
    widths.push(await wide());await shot('letter')
    note('content and frame widths',widths)
    for(const [content,frame] of widths)assert(content<=frame)
  }
}
const later=JSON.stringify({version:2,data:{letters:'from a later game'}})
trials.newer.before=`if(!localStorage.getItem('waterloo.thing.1.email-and-notices'))localStorage.setItem('waterloo.thing.1.email-and-notices',${JSON.stringify(later)})`
trials.restart.expected=[/Denied mail write|email-and-notices/]
trials.french.before=`localStorage.setItem('waterloo.thing.1.localized-text-system',JSON.stringify({version:1,data:{locale:'fr-CA',text:2,subtitle:1}}))`
