// node tools/things/hud-core-readouts/check.mjs 1 ../proof [case filter]
import {game} from './game.mjs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'

const out=resolve(process.argv[3])
assert(process.argv[2]==='1'&&out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
process.env.TMPDIR=out
const filter=new RegExp(process.argv[4]??'.')
const protectedIds=['primary','act','boundary','routeHint','jump','map','stick','phone','pause','audio','place','credit']
function inspect(ids){
  const root=document.querySelector('.body-strip')
  const rect=n=>{
    const {x,y,width,height}=n.getBoundingClientRect()
    return {x,y,width,height}
  }
  const bounds=root&&rect(root),ui=walk.ui.read(),occupied={...ui.occupied}
  delete occupied['["hud-core-readouts","a-status"]']
  occupied.aim={x:innerWidth/2-22,y:innerHeight/2-22,width:44,height:44}
  let gap=Infinity,hit=false
  for(const id of ids){
    const n=document.getElementById(id)
    if(n&&n.offsetWidth&&getComputedStyle(n).visibility==='visible')occupied[id]=rect(n)
  }
  if(root){
    const {x,y,width:w,height:h}=bounds
    for(const b of Object.values(occupied))gap=Math.min(gap,Math.max(x-b.x-b.width,b.x-x-w,y-b.y-b.height,b.y-y-h))
    for(const n of [root,...root.querySelectorAll('*')]){
      const r=rect(n)
      if(r.width&&root.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))hit=true
    }
  }
  const bars=[...document.querySelectorAll('.body-strip [role=meter]')].map(n=>({
    key:n.dataset.gauge,name:n.getAttribute('aria-label'),value:n.getAttribute('aria-valuetext'),
    current:+n.getAttribute('aria-valuenow'),max:+n.getAttribute('aria-valuemax'),
    warning:n.querySelector('.body-alert')&&getComputedStyle(n.querySelector('.body-alert')).color,
    low:!!n.querySelector('.body-alert'),fill:rect(n.querySelector('.body-fill')).width,
    width:rect(n.querySelector('.body-track')).width,overflow:n.scrollWidth>n.clientWidth
  }))
  return {...probe.inspect(),bounds,bars,icons:[...document.querySelectorAll('.body-effect')].map(n=>n.dataset.effect),
    live:document.querySelector('.body-message')?.textContent,lang:root?.lang,occupied,owner:ui.owner,gap,hit,
    focusable:root?[root,...root.querySelectorAll('*')].filter(n=>n.tabIndex>=0).length:0,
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
  if(trial==='cost'){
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
    const r=await sample(40,all)
    expect(r,[h(25,true),s(20,true)],effects)
    assert.equal(r.bounds.width,width===960?192:100)
    assert.equal(r.bounds.height,width===960?80:46)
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
  if(trial==='idle'){
    expect(await sample(0,{...all,hp:75}),[h(75),s(20,true)],effects)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    await page.evaluate(()=>{
      window.changes=0
      window.observer=new MutationObserver(a=>window.changes+=a.length)
      observer.observe(document.querySelector('.body-strip'),{childList:true,attributes:true,characterData:true,subtree:true})
    })
    const count=requests.length
    for(let i=1;i<=10;i++)await sample(i*40,{})
    assert.equal(await page.evaluate(()=>{observer.disconnect();return window.changes}),0)
    expect(await sample(3200),[s(20,true)])
    await sample(3240,{hp:100,stamina:80,wounds:0,wet:false,drunk:false,cold:false})
    const idle=await sample(6440)
    expect(idle,[])
    assert(!idle.timers.length)
    assert.deepEqual(requests.slice(count),[])
    assert(await page.evaluate(()=>probe.fault()&&probe.replace()&&!probe.late()))
    expect(await sample(6480),[])
    const stopped=await page.evaluate(()=>{
      walk.things.stop()
      probe.teardown()
      return {...probe.inspect(),nodes:document.querySelectorAll('.body-strip,.body-message').length}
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

await game(out,async visit=>{
  let count=0
  const failures=[]
  for(const [width,height] of [[960,540],[320,480],[480,320]]){
    for(const wide of [false,true]){
      for(const [trial,place] of [['meters','Q'],['effects','P'],['block','Q'],['cost','Q'],['cost','P'],['double','P'],['invalid','P'],['idle','Q'],['live','Q'],['clinic','Q']]){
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
