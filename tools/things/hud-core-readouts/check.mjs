// node tools/things/hud-core-readouts/check.mjs 3 ../proof [case filter]
import {game} from './game.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'

const out=resolve(process.argv[3])
const third=process.argv[2]==='3',second=third||process.argv[2]==='2'
assert((second||process.argv[2]==='1')&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const filter=new RegExp(process.argv[4]==='--full-bag'?'-refusal-C':process.argv[4]??'.')
const protectedIds=['primary','act','boundary','routeHint','jump','map','stick','phone','pause','audio','place','credit']
function inspect(ids){
  const root=document.querySelector('.body-strip')
  const rect=n=>{
    const {x,y,width,height}=n.getBoundingClientRect()
    return {x,y,width,height}
  }
  const bounds=root&&rect(root),ui=walk.ui.read(),occupied={...ui.occupied}
  delete occupied['["hud-core-readouts","a-status"]']
  delete occupied['["hud-core-readouts","b-balance"]']
  const money=document.querySelector('.money-strip'),balance=money&&rect(money)
  const amounts=[...document.querySelectorAll('.money-account')].map(n=>({
    name:n.getAttribute('aria-label'),total:n.querySelector('.money-total')?.textContent,
    tick:n.querySelector('.money-tick')?.textContent,overflow:n.scrollWidth>n.clientWidth
  }))
  const details=document.querySelector('.readout-review'),hand=document.querySelector('.body-hand')
  occupied.aim={x:innerWidth/2-22,y:innerHeight/2-22,width:44,height:44}
  let gap=Infinity,hit=false
  for(const id of ids){
    const n=document.getElementById(id)
    if(n&&n.offsetWidth&&getComputedStyle(n).visibility==='visible')occupied[id]=rect(n)
  }
  for(const node of [root,money].filter(Boolean)){
    const {x,y,width:w,height:h}=rect(node)
    if(getComputedStyle(node).visibility!=='visible')throw Error('Hidden readout')
    if(node===money&&bounds)occupied.body=bounds
    for(const b of Object.values(occupied))gap=Math.min(gap,Math.max(x-b.x-b.width,b.x-x-w,y-b.y-b.height,b.y-y-h))
    for(const n of [node,...node.querySelectorAll('*')]){
      const r=rect(n)
      if(r.width&&node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))hit=true
    }
  }
  const bars=[...document.querySelectorAll('.body-strip [role=meter]')].map(n=>({
    key:n.dataset.gauge,name:n.getAttribute('aria-label'),value:n.getAttribute('aria-valuetext'),
    current:+n.getAttribute('aria-valuenow'),max:+n.getAttribute('aria-valuemax'),
    warning:n.querySelector('.body-alert')&&getComputedStyle(n.querySelector('.body-alert')).color,
    low:!!n.querySelector('.body-alert'),fill:rect(n.querySelector('.body-fill')).width,
    width:rect(n.querySelector('.body-track')).width,overflow:n.scrollWidth>n.clientWidth
  }))
  const extras=[...document.querySelectorAll('.readout-extra')].map(n=>{
    const track=n.querySelector('.readout-track'),fill=n.querySelector('.readout-fill')
    return {id:n.dataset.channel,name:n.getAttribute('aria-label'),text:n.innerText,rect:rect(n),
      fraction:track?rect(fill).width/rect(track).width:undefined,overflow:n.scrollWidth>n.clientWidth}
  })
  return {...probe.inspect(),extras,bounds,balance,amounts,hand:hand?.getAttribute('aria-label'),details:details?.innerText,
    ledger:probe.receipts,phone:document.querySelector('#phonePanel strong')?.textContent,bars,icons:[...document.querySelectorAll('.body-effect')].map(n=>n.dataset.effect),
    live:document.querySelector('.body-message')?.textContent,lang:root?.lang,occupied,owner:ui.owner,gap,hit,
    focusable:[root,money].filter(Boolean).flatMap(n=>[n,...n.querySelectorAll('*')]).filter(n=>n.tabIndex>=0).length,
    visible:!!root&&getComputedStyle(root).visibility==='visible',world:walk.ui.trace().filter(e=>e.type==='world')}
}

async function pixels(bytes){
  const img=await loadImage(bytes)
  const c=createCanvas(img.width,img.height).getContext('2d')
  c.drawImage(img,0,0)
  return c.getImageData(0,0,img.width,img.height).data
}
async function maxDelta(a,b){
  const first=await pixels(a),second=await pixels(b)
  assert.equal(first.length,second.length)
  let max=0
  for(let i=0;i<first.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(first[i]-second[i]))
  return max
}

async function check({page,pose,render,requests,cdp},config){
  const {trial,width,wide,name}=config
  const rows=[],images=[],ax=[]
  const sample=async(ms,patch,action)=>{
    await page.evaluate(async ([ms,patch,action])=>{
      probe.seek(ms)
      if(patch)probe.publish(patch)
      if(action)probe[action[0]](...action.slice(1))
      await probe.flush()
    },[ms,patch,action])
    const r=await page.evaluate(inspect,protectedIds)
    rows.push(r)
    assert(r.gap>=7.99&&!r.hit&&!r.amounts.some(a=>a.overflow),JSON.stringify(r))
    assert(!r.focusable&&!r.extras.some(e=>e.overflow),JSON.stringify(r.extras))
    assert.deepEqual(r.balance??undefined,r.snapshot.balance)
    if(r.bounds){
      assert(r.visible&&!r.hit&&!r.focusable&&r.gap>=7.99,JSON.stringify(r))
      assert.deepEqual(r.bounds,r.snapshot.status)
      for(const b of r.bars){
        assert(Math.abs(b.fill-b.width*b.current/b.max)<.02,JSON.stringify(b))
        assert(!b.overflow,JSON.stringify(b))
        if(b.low)assert.equal(b.warning,'rgb(255, 207, 54)')
      }
    }else assert.equal(r.snapshot.status,undefined)
    return r
  }
  const shot=async label=>{
    const file=name+'-'+label+'.jpg'
    const jpg=await page.screenshot({path:resolve(out,file),quality:96})
    assert(jpg.length>1000)
    images.push(file)
    const tree=(await cdp.send('Accessibility.getFullAXTree')).nodes.filter(n=>!n.ignored&&['meter','image','status'].includes(n.role?.value))
    ax.push({label,tree})
    return tree
  }
  const expect=(r,meters,icons=[])=>{
    assert.deepEqual(r.bars.map(b=>[b.key,b.current,b.low]),meters,JSON.stringify(r))
    assert.deepEqual(r.icons,icons)
    assert.equal(!!r.bounds,!!(meters.length||icons.length))
  }
  const h=(n,low=false)=>['health',n,low],s=(n,low=false)=>['stamina',n,low]
  const effects=['injured','cold','wet','drunk'],remaining=['injured','cold','drunk']
  const all={hp:25,wounds:1,stamina:20,wet:true,cold:true,drunk:true}
  const restore=()=>page.evaluate(()=>{walk.chase.camera.copy(normal);walk.chase.camera.updateMatrixWorld()})
  let metrics
  if(placeCounter(trial)){
    const full=trial==='refusal'
    if(full)await page.evaluate(()=>{
      const release=probe.service.suppress('probe','seed')
      if(!walk.city.state.purchase('tea'))throw Error('Full bag setup failed')
      walk.update(0,true);walk.render();release()
    })
    for(let frame=0;frame<=(full?4:35);frame++){
      const t=40*frame
      await page.evaluate(t=>{Date.now=()=>Date.parse('2026-12-19T17:00:00Z')+t;probe.seek(t)},t)
      if(frame===1||frame===2)await page.keyboard.down('e')
      if(frame===3)await page.keyboard.up('e')
      if(frame===31)await page.keyboard.press('p')
      if(frame===32)await page.keyboard.press('2')
      if(frame===34)await page.keyboard.press('Escape')
      const now=await page.evaluate(frame=>{
        if(frame)walk.update(.04)
        walk.render()
        const {cash,item}=walk.city.state.data
        return {cash,item:item?.type,held:probe.activity.read().hands?.id,
          act:document.getElementById('act').innerText,hint:document.getElementById('routeHint').innerText}
      },frame)
      const r=await sample(t)
      Object.assign(r,now)
      if(!frame)assert.match(now.act,/coffee.*3/i)
      if(frame===1||frame===32)await shot(frame===1?'press':'wallet')
    }
    if(full){
      assert.match(rows[1].hint,/bag is full/i)
      assert(rows.every(r=>r.cash===40&&r.item==='tea'&&!r.held&&!r.hand&&!r.amounts.length&&r.ledger.length===rows[0].ledger.length))
    }else{
      assert.equal(rows[0].cash,45)
      assert(rows.slice(1).every(r=>r.cash===42&&r.ledger.length===rows[0].ledger.length+1))
      assert.equal(rows[1].held,'coffee')
      assert.equal(rows[1].hand,'coffee')
      assert.deepEqual(rows[1].amounts.map(a=>[a.total,a.tick]),[['$42.00','-$3.00'],['$0.00',undefined]])
      assert.match(rows[1].hint,/bought coffee/i)
      assert(!rows[1].hint.includes('$'))
      const sip=rows.findIndex(r=>/sip/i.test(r.act))
      assert(sip>0);console.log('First sip ms',sip*40)
      assert.match(rows[32].phone,/Wallet.*42/)
      assert.match(rows[32].details,/Cash .*42.00/)
      assert.equal(rows[34].owner,'play')
      assert(rows.slice(31).every(r=>!r.amounts.length&&!r.hand))
      assert.equal(rows[1].speech.length,1)
      assert.match(rows[1].speech[0][1],/coffee.*42.00.*-\$3.00/i)
      // Leaving the counter stows the cup. The payment must survive the move.
      metrics=await page.evaluate(async()=>{
        if(!await walk.go(57.8,58.1,1.438,.084))throw Error('Return to Quad failed')
        await walk.streaming.drain()
        walk.update(0,true);walk.render()
        return {cash:walk.city.state.data.cash,item:walk.city.state.data.item?.type,hand:walk.life.product,
          place:document.querySelector('h1').textContent}
      })
      assert.equal(metrics.cash,42)
      assert.equal(metrics.place,'Arts Quad')
      const away=await sample(1440)
      assert.equal(away.snapshot.balances.cash.cents,4200)
      assert(!away.amounts.length)
      assert.deepEqual(away.ledger,rows[1].ledger)
      console.log('After checkout',metrics)
    }
  }
  const amounts=r=>r.amounts.map(a=>[a.total,a.tick])
  const deposit=[['$43.75','-$1.25'],['$1.25','+$1.25']]
  const totals=[['$43.75',undefined],['$1.25',undefined]]
  const press=async (ms,key)=>{
    await page.evaluate(ms=>probe.seek(ms),ms)
    await page.keyboard.press(key)
    return sample(ms)
  }
  if(trial==='deposit'){
    const pay=async (ms,serial)=>page.evaluate(([ms,serial])=>{probe.seek(ms);return probe.deposit(serial)},[ms,serial])
    const result=await pay(0,1)
    assert.equal(result.status,'committed')
    const paid=await sample(0)
    assert.deepEqual(amounts(paid),deposit)
    assert.deepEqual(paid.ledger,[result.receipt.sequence])
    assert.equal(paid.speech.length,1)
    await shot('deposit')
    assert.equal((await pay(40,1)).status,'duplicate')
    assert.deepEqual((await sample(40)).snapshot,paid.snapshot)
    const short=await pay(80,2)
    assert.deepEqual([short.status,short.available,short.total,short.shortfall],['insufficient',4375,4376,1])
    const refused=await sample(80)
    assert.deepEqual(refused.ledger,paid.ledger)
    assert.deepEqual(refused.speech,paid.speech)
    assert.deepEqual(amounts(await sample(1199)),deposit)
    assert.deepEqual(amounts(await sample(1200)),totals)
    assert.deepEqual(amounts(await sample(3199)),totals)
    assert.deepEqual(amounts(await sample(3200)),[])
    await restore()
    await press(3240,'p')
    const review=await press(3280,'2')
    assert.match(review.details,/Cash .*43.75/)
    assert.match(review.details,/Chequing .*1.25/)
    assert.match(review.details,/Last change/)
    await shot('wallet')
    const play=await press(3320,'Escape')
    assert.equal(play.owner,'play')
    assert(!play.details&&!play.amounts.length)
    assert.deepEqual(play.ledger,paid.ledger)
    metrics={result,short}
  }
  if(trial==='hands'){
    assert(!(await sample(0,null,['pending','pickup'])).hand)
    assert(!(await sample(40,null,['pending',null])).hand)
    const held=await sample(80,null,['grip','satchel'])
    assert.equal(held.hand,'Satchel')
    await shot('satchel')
    for(const [t,action] of [[120,'give'],[160,null]]){
      const r=await sample(t,null,['pending',action])
      assert.equal(r.hand,'Satchel')
      assert.deepEqual(r.speech,held.speech)
    }
    const free=await sample(200,null,['grip',null])
    assert.equal(free.hand,'Fists')
    assert(!free.ledger.length&&!free.world.length)
    await shot('fists')
  }
  if(trial==='order'){
    const send=(t,...args)=>sample(t,null,['send',...args])
    assert.deepEqual(amounts(await send(0,-125,125)),deposit)
    const pay=await send(400,-300,0)
    const both=[['$40.75','-$3.00'],deposit[1]]
    assert.deepEqual(amounts(pay),both)
    assert.deepEqual((await send(440,0,0,'saved')).snapshot,pay.snapshot)
    assert.deepEqual(amounts(await sample(1199)),both)
    assert.deepEqual(amounts(await sample(1200)),[both[0],totals[1]])
    assert.deepEqual(amounts(await sample(1599)),[both[0],totals[1]])
    assert.deepEqual(amounts(await sample(1600)),[['$40.75',undefined],totals[1]])
    assert.equal((await sample(3599)).amounts.length,2)
    assert.equal((await sample(3600)).amounts.length,0)
    assert.deepEqual((await send(3640,0,0,'other')).snapshot.balances,pay.snapshot.balances)
    const gap=await send(3680,1,0,'transfer',9)
    assert.equal(gap.amounts[0].tick,'+$0.01')
    assert.deepEqual((await send(3720,-5,0,'transfer',7)).snapshot,gap.snapshot)
    const bad=await send(3760,10,0,'bad')
    assert.equal(bad.snapshot.balances.cash.cents,4086)
    assert(!bad.snapshot.deadlines.cash)
    assert.deepEqual(bad.speech,gap.speech)
    assert.equal((await send(3800,-1,0)).amounts[0].tick,'-$0.01')
  }
  if(trial==='combined'){
    const initial=await sample(0,all,['combine'])
    expect(initial,[h(25,true),s(20,true)],effects)
    assert.equal(initial.hand,'coffee')
    assert.deepEqual(amounts(initial),deposit)
    assert.equal(initial.speech.length,1)
    const verifyIcon=async style=>page.evaluate(async style=>{
      const icon=document.querySelector('.money-strip img')
      if(!icon)throw Error('Missing wallet icon')
      await icon.decode()
      const ref=probe.maps.render('wallet',16,style,false)
      const src=decodeURIComponent(icon.src.split(',').slice(1).join(','))
      return {same:src===ref.outerHTML,count:probe.maps.list().length,radar:document.querySelectorAll('#map').length}
    },style)
    assert.deepEqual(await verifyIcon('standard'),{same:true,count:80,radar:1})
    await shot('together')
    const french=await sample(40,null,['language',true])
    assert.equal(french.hand,'café')
    assert(french.review.some(line=>line.includes('43,75 $')))
    assert(french.review.some(line=>line.includes('-1,25 $')))
    assert.deepEqual(french.speech,initial.speech)
    await shot('french')
    const replaced=await sample(80,null,['replaceFunds'])
    assert.equal(replaced.amounts.length,0)
    const max=await sample(100,null,['maximum'])
    assert(max.review.some(line=>line.includes('10 000 000 000,00 $')),JSON.stringify(max.review))
    assert(max.review.some(line=>line.includes('0,00 $')))
    const styled=await sample(120,null,['contrast'])
    assert.deepEqual(styled.speech,max.speech)
    assert.deepEqual(await verifyIcon('contrast'),{same:true,count:80,radar:1})
    await shot('limit')
    const fallback=await sample(160,null,['failImage'])
    assert.equal(await page.locator('.money-strip img').count(),0)
    assert(await page.locator('[data-account=cash] svg').isVisible())
    assert.deepEqual(fallback.amounts,styled.amounts)
    await restore()
    await press(200,'p')
    const open=await press(240,'2')
    assert(open.details?.includes('10 000 000 000,00 $')&&open.details.includes('café'),JSON.stringify(open.details))
    const scroll=await page.evaluate(()=>{
      const list=document.querySelector('.readout-review'),parent=list.closest('.ui-pages')??document.querySelector('#phonePanel')
      window.firstFocus=document.activeElement
      // At 200% one historical entry can be taller than a landscape
      // handset. Verify that *each line* can scroll fully into the viewport.
      const box=parent.getBoundingClientRect(),lines=[]
      for(const row of list.children){
        const range=new Range()
        range.selectNodeContents(row)
        for(let i=0;i<range.getClientRects().length;i++){
          parent.scrollTop+=range.getClientRects()[i].top-box.top
          const r=range.getClientRects()[i]
          lines.push({key:row.dataset.reading,line:i,top:r.top,bottom:r.bottom,left:r.left,right:r.right,
            visible:r.top>=box.top-1&&r.bottom<=box.bottom+1&&r.left>=box.left-1&&r.right<=box.right+1})
        }
      }
      return {lang:list.lang,lines,focus:document.getElementById('phonePanel').contains(document.activeElement)}
    })
    metrics=scroll
    await shot('review')
    assert.equal(scroll.lang,'fr-CA')
    assert(scroll.focus&&scroll.lines.length>=open.review.length&&scroll.lines.every(r=>r.visible),JSON.stringify(scroll))
    assert(!(await sample(280,null,['photo','capture'])).details)
    assert.equal((await sample(320,null,['release','capture'])).details,open.details)
    const cancel=await sample(360,null,['language',false])
    assert(cancel.details.includes('coffee'))
    assert(await page.evaluate(()=>document.activeElement===firstFocus))
    const back=await press(400,'Escape')
    assert(!back.hand&&!back.details&&!back.amounts.length)
    assert.deepEqual(back.speech,max.speech)
    expect(back,[h(25,true),s(20,true)])
  }
  if(trial==='meters'){
    expect(await sample(0),[])
    await shot('quiet')
    expect(await sample(40,{hp:75}),[h(75)])
    const r=await sample(80,{stamina:20})
    expect(r,[h(75),s(20,true)])
    assert.deepEqual(r.bars.map(b=>b.width),width===960?[100,100]:[26,26])
    assert.equal(r.speech.length,1)
    await shot('both')
    assert.equal((await sample(100,{})).changes,r.changes)
    expect(await sample(3239),[h(75),s(20,true)])
    expect(await sample(3240),[s(20,true)])
    const recovered=await sample(3300,{stamina:21})
    expect(recovered,[s(21)])
    assert.equal(recovered.bars[0].value,'26.25%')
    if(width===960)assert.equal(recovered.bars[0].fill,26.25)
    expect(await sample(3340,{stamina:80}),[])
    await restore()
    await page.keyboard.press('w')
    expect(await sample(3500),[])
  }
  if(trial==='effects'||trial==='double'||trial==='invalid'){
    const maximum=trial==='double'?200:100
    expect(await sample(0),[])
    expect(await sample(0,{maximum,hp:maximum/4,wounds:1}),[h(maximum/4,true)],['injured'])
    const r=await sample(40,{wet:true,cold:true,drunk:true})
    expect(r,[h(maximum/4,true)],effects)
    assert.equal(r.bars[0].fill,r.bars[0].width/4)
    assert.equal(r.bars[0].width,width===960?100:74)
    assert.equal(r.speech.length,2)
    if(trial==='effects')await shot('effects')
    assert.equal((await sample(80,{wounds:2})).changes,r.changes)
    if(trial==='invalid'){
      const invalid=await sample(100,{maximum:0})
      expect(invalid,[],effects)
      assert(!invalid.snapshot.health)
      expect(await sample(120,{maximum:100}),[h(25,true)],effects)
    }else{
      expect(await sample(120,{wet:false}),[h(maximum/4,true)],remaining)
      expect(await sample(3319),[h(maximum/4,true)],remaining)
      expect(await sample(3320),[h(maximum/4,true)])
      const empty=await sample(3360,{hp:0})
      expect(empty,[h(0,true)],remaining)
      assert.equal(empty.bars[0].value,'0%, empty')
      expect(await sample(3400,{hp:maximum*.26}),[h(maximum*.26)],remaining)
      expect(await sample(3440,{wounds:0,cold:false,drunk:false}),[h(maximum*.26)])
    }
  }
  if(trial==='block'){
    const lows=[h(1,true),s(0,true)]
    expect(await sample(0),lows)
    const tree=await shot('pinned')
    const meters=tree.filter(n=>n.role.value==='meter')
    assert.deepEqual(meters.map(n=>[n.name.value,n.value.value]),[['Health',1],['Stamina',0]])
    await restore()
    for(const key of ['reject','old','new']){
      expect(await sample(0,null,['photo',key]),[])
      if(key==='reject')expect(await sample(0,null,['release',key]),lows)
    }
    expect(await sample(0,null,['release','old']),[])
    expect(await sample(0,null,['release','new']),lows)
    expect(await sample(40,null,['photo','camera']),[])
    await sample(80)
    await page.keyboard.down('m')
    assert.equal((await sample(80)).owner,'map')
    await sample(120)
    await page.keyboard.up('m')
    const blocked=await sample(160,null,['release','camera'])
    expect(blocked,[])
    assert(!blocked.speech.length&&!blocked.live&&blocked.snapshot.suppressed)
    await sample(200)
    await page.keyboard.press('Escape')
    const resumed=await sample(200)
    expect(resumed,lows)
    assert(!resumed.speech.length&&!resumed.world.length)
    expect(await sample(240,{hp:100,stamina:80}),[h(100)])
    expect(await sample(280,null,['hide',true]),[])
    expect(await sample(280,null,['hide',false]),[])
    expect(await sample(320),[])
  }
  if(trial==='scores'||trial==='reverse'){
    const first=await sample(0,null,['scores',trial==='scores'?'cba':'abc'])
    const order=(r,ids)=>{
      const list=r.extras.map(e=>e.id).join('')
      if(width===960)assert.equal(list,ids)
      else assert(ids.startsWith(list))
      assert.equal(r.snapshot.extensions.map(e=>e.id).join(''),ids==='ca'?'cab':ids)
      assert.equal(r.review.filter(line=>line.endsWith('%')).length,r.snapshot.extensions.length+2)
      assert.deepEqual(r.snapshot.aim,{x:width/2-22,y:config.height/2-22,width:44,height:44})
      assert(!r.world.length&&!r.timers.length)
    }
    order(first,'ca')
    assert(first.review.some(line=>line.includes('Blue 4 pts')))
    assert.deepEqual(first.extras.map(e=>e.fraction),[0,.5].slice(0,first.extras.length))
    const tree=await shot('scores')
    if(width===960)for(const e of first.extras)assert(tree.some(n=>n.name.value===e.name))
    const next=await sample(40,null,['remove','c'])
    order(next,'ab')
    assert.deepEqual(next.extras.map(e=>e.fraction),[.5,1].slice(0,next.extras.length))
    order(await sample(80,null,['clear','a']),'b')
    order(await sample(120,null,['remove','a']),'b')
    const fresh=await sample(160,null,['fresh'])
    order(fresh,'ab')
    assert(fresh.review.some(v=>v.includes('Gold 9 pts')))
    assert.deepEqual((await sample(200,null,['bad'])).snapshot,fresh.snapshot)
    const reserved=await sample(240,null,['reserve'])
    assert(!reserved.bounds&&!reserved.balance&&!reserved.extras.length)
    assert.deepEqual(reserved.review,fresh.review)
    const free=await sample(280,null,['free'])
    assert.deepEqual(free.extras,fresh.extras)
    const literal=await sample(320,null,['literal'])
    order(literal,'ab')
    assert(literal.review.some(row=>row.includes('<b> 8 pts')))
    assert.equal(await page.locator('.readout-extra b').count(),0)
    const fr=await sample(360,null,['language',true])
    assert(fr.review.some(row=>row.includes('<b> 8 pts 50 %')))
    await restore()
    await press(400,'p')
    const review=await press(440,'2')
    assert(review.details.includes('<b>')&&!review.balance)
    assert.equal(await page.locator('.readout-review bdi[lang=en-CA]').count(),2)
    assert.equal(await page.locator('.readout-review b').count(),0)
    assert(!await page.locator('.readout-review').evaluate(n=>n.scrollWidth>n.clientWidth))
    await page.locator('.readout-review li').last().scrollIntoViewIfNeeded()
    await shot('review')
    metrics={order:first.extras,restored:free.extras,gap:first.gap}
  }
  if(trial==='trip'||trial==='abort'){
    const first=await sample(0,{hp:25})
    const result=await page.evaluate(()=>probe.deposit(1))
    assert.equal(result.status,'committed')
    const paid=await sample(0)
    assert.deepEqual(amounts(paid),deposit)
    await page.evaluate(()=>walk.things.flush())
    await page.waitForFunction(()=>probe.save.snapshot('economy').status==='durable')
    await shot('paid')
    await restore()
    const hidden=await sample(40,null,['depart'])
    assert(hidden.snapshot.suppressed&&!hidden.bounds&&!hidden.balance)
    const arrival=await page.evaluate(async ({trial,wide})=>{
      const {chase:{camera:c},p}=walk
      if(trial==='trip'){
        walk.waterloo.set({sky:'Rain',minute:1140})
        c.fov=56;c.updateProjectionMatrix()
        if(!await walk.go(268.4,-239.2,.534,.069))throw Error('Travel failed')
        await walk.streaming.drain()
      }
      if(wide){
        c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2);c.position.y+=.35
        c.fov=76;c.updateProjectionMatrix();c.lookAt(p.x,p.y+1.2,p.z);c.updateMatrixWorld()
      }
      return {place:document.querySelector('h1').textContent,eye:c.position.toArray(),sky:walk.waterloo.value.sky}
    },config)
    await render()
    assert.equal(arrival.place,trial==='trip'?'University Shops Plaza':'Arts Quad')
    const resumed=await sample(80,null,['release','travel'])
    expect(resumed,[h(25,true)])
    assert.equal(resumed.snapshot.generation,first.snapshot.generation)
    assert.deepEqual(resumed.snapshot.balances,paid.snapshot.balances)
    assert.deepEqual(resumed.snapshot.conditions,[])
    assert.deepEqual(resumed.speech,paid.speech)
    assert.deepEqual(resumed.snapshot.deadlines,{})
    assert(!resumed.balance)
    await shot('resumed')
    const recovery=await page.evaluate(async()=>{
      probe.seek(120)
      const old=probe,late=probe.oldDamage(),oldRunner=probe.service.attach('probe','old','balance')
      walk.things.stop()
      const stopped=inspectBindings()
      old.seek(160)
      late([{target:'player',kind:'healthChanged'}])
      if(oldRunner.clear(1)||old.service.read().health)throw Error('Stale callback survived')
      old.seek(200)
      await walk.things.restart()
      const generation=probe.service.read().generation
      walk.things.stop()
      window.failHud=true
      let failure
      try{await walk.things.restart()}catch(e){failure=e.message}
      const rollback=inspectBindings()
      window.failHud=false
      await walk.things.restart()
      await probe.flush()
      const count=probe.events.length
      probe.publish({hp:75})
      await probe.flush()
      const changes=probe.events.slice(count).filter(([,reason,keys])=>reason==='commit'&&keys.includes('health'))
      return {stopped,rollback,generation,failure,changes:changes.length,bindings:inspectBindings(),positions:probe.positions()}
    })
    const empty={listeners:0,mounts:0,timers:0,roots:0}
    assert.deepEqual(recovery.stopped,empty)
    assert.deepEqual(recovery.rollback,empty)
    assert.match(recovery.failure,/probe rollback/)
    assert(recovery.generation>first.snapshot.generation)
    assert.equal(recovery.changes,1)
    assert.equal(recovery.bindings.mounts,2)
    assert.equal(recovery.bindings.listeners,6)
    await page.evaluate(()=>walk.things.flush())
    await page.reload()
    await page.waitForFunction(()=>window.walk?.things.ready&&window.probe&&document.body.matches('.ready')&&
      getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(()=>document.fonts.ready)
    const reload=await sample(0)
    const book=await page.evaluate(()=>({wallet:probe.positions(),stored:Object.keys(localStorage).filter(k=>k.includes('hud-core-readouts'))}))
    assert.deepEqual(book.wallet.map(e=>[e.cents,e.revision]),[[4375,2],[125,1]])
    assert(!book.stored.length&&!reload.speech.length&&!reload.balance&&!reload.bounds&&!reload.timers.length)
    assert.deepEqual(reload.snapshot.balances,{cash:{cents:4375},bank:{cents:125}})
    metrics={arrival,recovery,book}
  }
  if(['cost','cost2','cost3'].includes(trial)){
    // Streamed geometry and texture decodes can finish after the first stable draw.
    await page.evaluate(()=>walk.streaming.drain())
    await page.waitForFunction(()=>!window.loadingScene&&!walk.terrain.pending.size)
    let stable=0,last
    for(let i=0;i<30&&stable<4;i++){
      const current=await render()
      stable=JSON.stringify(current)===JSON.stringify(last)?stable+1:0
      last=current
    }
    assert.equal(stable,4)
    const measure=async()=>{
      let a=await render()
      for(let i=0;i<20;i++){
        const b=await render()
        if(a.calls===b.calls&&a.triangles===b.triangles&&a.textures===b.textures)return b
        a=b
      }
      throw Error('Unstable renderer counts')
    }
    expect(await sample(0),[])
    const before=await measure(),original=await page.screenshot()
    const r=await sample(40,all,trial==='cost3'?['loaded']:trial==='cost2'?['combine']:undefined)
    if(trial!=='cost'){
      assert.deepEqual(amounts(r),deposit)
      assert.equal(r.hand,'coffee')
      const count=r.extras.filter(e=>'abc'.includes(e.id)).length
      assert.deepEqual([r.balance.width,r.balance.height],width===960?[192,100+count*22]:[176,46+count*19])
      if(width===960&&trial==='cost3')assert.equal(count,2)
    }
    expect(r,[h(25,true),s(20,true)],effects)
    assert.equal(r.bounds.width,width===960?192:100)
    const count=r.extras.filter(e=>'st'.includes(e.id)).length
    if(width===960&&trial==='cost3')assert.equal(count,2)
    assert.equal(r.bounds.height,width===960?(trial==='cost'?80:104)+24*count:46+19*count)
    const during=await measure()
    await shot('all')
    expect(await sample(80,null,['photo','toggle']),[])
    const after=await measure()
    const diff=await maxDelta(original,await page.screenshot())
    assert.deepEqual(before,during)
    assert.deepEqual(before,after)
    assert(diff<=1,'Reverse toggle RGB delta '+diff)
    metrics={before,during,after,diff,gap:r.gap}
    await sample(80,null,['release','toggle'])
    const fr=await sample(100,{hp:24},['language',true])
    expect(fr,[h(24,true),s(20,true)],effects)
    assert.equal(fr.lang,'fr-CA')
    if(width===960)assert.deepEqual(fr.bars.map(b=>b.width),[100,100])
    assert.equal(fr.bars[0].value,'24 %, faible')
    assert.equal(fr.speech.length,r.speech.length)
    assert.equal(fr.snapshot.deadlines.conditions,3300)
    const tree=await shot('french')
    assert.deepEqual(tree.filter(n=>n.role.value==='meter').map(n=>n.name.value),['Santé','Endurance'])
    await sample(120,null,['language',false])
    await restore()
    const target=await page.evaluate(()=>{
      const n=document.getElementById('map'),b=n.getBoundingClientRect()
      const x=b.x+b.width/2,y=b.y+b.height/2
      if(!n.contains(document.elementFromPoint(x,y)))throw Error('Map intercepted')
      return [x,y]
    })
    if(width===960)await page.mouse.click(...target)
    else await page.touchscreen.tap(...target)
    const map=await sample(160)
    assert.equal(map.owner,'map')
    expect(map,[])
    await page.keyboard.press('Escape')
    expect(await sample(200),[h(24,true),s(20,true)])
  }
  if(['idle','idle2','idle3'].includes(trial)){
    expect(await sample(0,{...all,hp:75},trial==='idle3'?['loaded']:trial==='idle2'?['combine']:undefined),[h(75),s(20,true)],effects)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await page.evaluate(()=>{
      window.changes=0
      window.observer=new MutationObserver(a=>window.changes+=a.length)
      for(const node of document.querySelectorAll('.body-strip,.money-strip'))observer.observe(node,{childList:true,attributes:true,characterData:true,subtree:true})
    })
    const count=requests.length
    for(let i=1;i<=10;i++)await sample(i*40,{},trial==='idle3'?['identical']:trial==='idle2'?['repeat']:undefined)
    assert.equal(await page.evaluate(()=>{observer.disconnect();return window.changes}),0)
    expect(await sample(3200),[s(20,true)])
    await sample(3240,{hp:100,stamina:80,wounds:0,wet:false,drunk:false,cold:false},['clearScores'])
    const idle=await sample(6440)
    expect(idle,[])
    assert(!idle.timers.length)
    assert.deepEqual(requests.slice(count),[])
    assert(await page.evaluate(()=>probe.fault()&&probe.replace()&&!probe.late()))
    expect(await sample(6480),[])
    const stopped=await page.evaluate(()=>{
      walk.things.stop()
      probe.teardown()
      return {...probe.inspect(),nodes:document.querySelectorAll('.body-strip,.money-strip,.body-message,.readout-review').length}
    })
    assert(!stopped.nodes&&!stopped.registrations.length&&!stopped.subscriptions&&!stopped.timers.length)
    metrics={mutations:0,requests:0,stopped}
  }
  if(trial==='live'){
    expect(await sample(0),[])
    const hit=await page.evaluate(()=>probe.damage.contact('player','environment','counter'))
    assert.equal(hit.loss,20)
    expect(await sample(40),[h(80)],['injured'])
    await shot('real')
    await page.keyboard.press('p')
    expect(await sample(80),[])
    const care=await page.evaluate(()=>probe.damage.complete('professional','probe/clinic'))
    assert.equal(care.status,'accepted')
    expect(await sample(120),[])
    await page.keyboard.press('Escape')
    const recovered=await sample(160)
    expect(recovered,[])
    assert.equal(recovered.snapshot.health.current,100)
    assert.deepEqual(recovered.snapshot.conditions,['injured'])
    assert.equal(recovered.speech.length,1)
    metrics={hit,care}
  }
  if(trial==='clinic'){
    // Reception is closed on Saturday. Use the weekday and pose from recovery-play.
    const setup=await page.evaluate(async()=>{
      const w=walk,c=w.city
      w.waterloo.set({minute:850,sky:'Clear'})
      if(!await w.go(-333.83391,-55.40068,2.68,.2))throw Error('Clinic landing rejected')
      await w.streaming.drain()
      await w.rooms.active?.ready
      const slot=c.workDay()*1440+860
      c.state.data.health={cause:'Slip',rest:0,walk:0,latest:slot-10,slot}
      w.update(0,true);w.render()
      return {pose:w.info(),clock:c.clock(),slot,label:document.getElementById('act').getAttribute('aria-label')}
    })
    assert.equal(setup.label,'Take a number',JSON.stringify(setup))
    function hit(){
      const n=document.getElementById('act'),r=n.getBoundingClientRect()
      const point=[r.x+r.width/2,r.y+r.height/2],top=document.elementFromPoint(...point)
      return {point,top:top.id,reachable:n.contains(top),pointer:getComputedStyle(n).pointerEvents,
        hud:!!top.closest('.body-strip'),ticket:walk.city.state.data.health.ticket}
    }
    // Replay the ticket machine interruption before changing input devices.
    await page.keyboard.press('e')
    await page.evaluate(()=>walk.update(1/24))
    await page.keyboard.press('p')
    const interrupted=await page.evaluate(()=>{
      const {p,city}=walk,start=[p.x,p.y,p.z,p.heading]
      walk.update(1/24)
      const byPhone=city.open
      if(!byPhone)p.teleport(start[0]+2.5,...start.slice(1))
      for(let i=0;i<9;i++)walk.update(1/24)
      if(!byPhone){p.teleport(...start);walk.update(0,true)}
      return {byPhone,ticket:city.state.data.health.ticket}
    })
    assert(!interrupted.ticket)
    if(interrupted.byPhone)await page.keyboard.press('Escape')
    await page.evaluate(()=>{for(let i=0;i<45;i++)walk.update(1/24);walk.render()})
    assert.equal(await page.locator('#act').getAttribute('aria-label'),'Take a number')
    const before=await page.evaluate(hit)
    await page.evaluate(()=>probe.damage.contact('player','snow','slip',{zone:'leftLeg'}))
    expect(await sample(40),[h(90)],['injured'])
    const during=await page.evaluate(hit)
    assert(!during.hud&&before.reachable===during.reachable)
    await shot('prompt')
    await page.touchscreen.tap(...during.point)
    const advance=()=>page.evaluate(()=>{
      for(let i=0;i<17;i++)walk.update(1/24)
      return walk.city.state.data.health.ticket
    })
    let ticket=await advance()
    const touch=ticket===13
    if(!touch){
      assert(!ticket)
      await page.keyboard.press('e')
      ticket=await advance()
    }
    assert.equal(ticket,13)
    metrics={setup,interrupted,before,during,touch,ticket}
    console.log('Reception',metrics)
  }
  assert(rows.length)
  const events=await page.evaluate(()=>probe.events)
  writeFileSync(resolve(out,name+'.json'),JSON.stringify({config,pose,rows,ax,events,images,metrics},null,2))
  console.log('PASS',name,rows.length,metrics?.before??'',metrics?.diff??'')
}

function placeCounter(trial){return ['counter','refusal'].includes(trial)}
await game(out,async visit=>{
  let count=0
  const failures=[]
  const payments=[['combined','Q'],['combined','P'],['counter','C'],['refusal','C'],['deposit','P'],
    ['cost2','Q'],['cost2','P'],['hands','Q'],['order','Q'],['idle2','Q']]
  const first=[['meters','Q'],['effects','P'],['block','Q'],['double','P'],['invalid','P'],['live','Q'],['clinic','Q']]
  // Milestone 2 includes the body cost and idle checks with both slots loaded.
  const extensions=[['scores','Q'],['trip','Q'],['cost3','Q'],['cost3','P'],['idle3','Q'],['abort','Q'],['reverse','Q']]
  const cases=[...third?[...extensions,...payments.filter(([trial])=>!['cost2','idle2'].includes(trial))]:second?payments:[['cost','Q'],['cost','P'],['idle','Q']],...first]
  for(const [trial,place] of cases){
    for(const wide of [false,true]){
      for(const [width,height] of [[960,540],[480,320],[320,480]]){
        if(placeCounter(trial)&&(wide||width!==960))continue
        if(wide&&trial==='live'||trial==='clinic'&&(wide||width!==480))continue
        const name=[width,wide?'wide':'normal',trial,place].join('-')
        if(!filter.test(name))continue
        const seedBody=trial==='block'?{hp:1,stamina:0}:undefined
        const config={width,height,wide,name,trial,place,seedBody}
        console.log(new Date().toISOString(),name)
        try{await visit(config,session=>check(session,config))}
        catch(error){
          console.error('FAIL',name,error)
          failures.push(name)
        }
        count++
      }
    }
  }
  assert(count>0)
  assert.deepEqual(failures,[])
})
