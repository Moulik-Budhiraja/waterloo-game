// node tools/things/settings-menu/check.mjs --case 1,2 --out ../proof [--size 320]
// Without --case every case runs, each from its own fresh start.
import {game} from './game.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'

const option=name=>{const i=process.argv.indexOf('--'+name);return i<0?undefined:process.argv[i+1]}
const out=resolve(option('out')??'.')
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep),'Pass a proof directory outside source')
mkdirSync(out,{recursive:true})
const order=['display','graphics','audio','controls','gameplay','accessibility','language']
const size='#settings-settings-menu-subtitle-size'
const record='waterloo.thing.1.localized-text-system',own='waterloo.thing.1.settings-menu'
const log={}

function tools(s){
  const {page,cdp}=s
  const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  const read=()=>page.evaluate(()=>{
    const box=n=>{const {x,y,width,height}=n.getBoundingClientRect();return [x,y,width,height]}
    const {x,y,z,yaw,pitch}=walk.info(),q=s=>document.querySelector(s)
    return {...walk.settingsQA.read(),pose:[x,y,z,yaw,pitch],owner:walk.ui.read().owner,
      dialogs:[...document.querySelectorAll('[role=dialog]')].filter(n=>n.getClientRects().length&&!n.closest('[inert]')&&!n.querySelector('[role=dialog]')).map(n=>n.id),
      map:!q('#overlay').hidden,card:box(q('#settings-card')),selected:q('#settings-tabs [aria-selected=true]')?.id,
      tabs:[...document.querySelectorAll('#settings-tabs button')].map(n=>n.textContent),lang:document.documentElement.lang,
      inert:document.querySelectorAll('#overlay>[inert]').length,pin:!q('#pinTravel').hidden,flying:document.body.classList.contains('flying'),
      phone:!q('#phonePanel').hidden,world:walk.ui.trace().filter(e=>e.type==='world').length,
      readout:q('#settings-settings-menu-subtitle-size-value')?.value,sample:parseFloat(getComputedStyle(q('#settings-sample p')).fontSize)}
  })
  const press=async key=>{await page.keyboard.press(key);await frame()}
  // The framework drops a click when the overlay scrolled after its press.
  const click=async (selector,touch=s.touch)=>{
    await page.locator(selector).scrollIntoViewIfNeeded();await frame()
    await page.locator(selector)[touch?'tap':'click']();await frame()
  }
  const track=async percent=>{
    await page.locator(size).scrollIntoViewIfNeeded();await frame()
    const b=await page.locator(size).boundingBox()
    return [b.x+8+(b.width-16)*percent,b.y+b.height/2]
  }
  return {...s,frame,read,press,click,track,
    storage:key=>page.evaluate(k=>localStorage.getItem(k),key),
    async open(section){
      if(s.touch)await click('#map');else await press('m')
      await click('#settings-open')
      if(section)await click('#settings-tab-'+section)
    },
    touchAt:(type,point)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:point?[{x:point[0],y:point[1],id:1}]:[]}),
    async shot(name){await frame();await page.screenshot({path:resolve(out,name+'.jpg'),quality:92,type:'jpeg'})},
    // The canvas is blank by the next frame, so read it in the task that draws it.
    world:(name,wide,n)=>page.evaluate(async([name,wide,n])=>{
      const c=walk.chase.camera,p=walk.p,keep=c.clone(false)
      if(wide){
        c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2);c.position.y+=.35
        c.fov=76;c.lookAt(p.x,p.y+1.2,p.z);c.updateProjectionMatrix();c.updateMatrixWorld()
      }
      walk.render()
      const from=walk.renderer.domElement,copy=document.createElement('canvas')
      copy.width=from.width;copy.height=from.height
      const pen=copy.getContext('2d',{willReadFrequently:true})
      pen.drawImage(from,0,0)
      if(wide){c.copy(keep,false);c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()}
      const store=window.shots??={}
      store[name+(n?'#'+n:'')]=pen.getImageData(0,0,copy.width,copy.height).data
      return copy.toDataURL('image/jpeg',.92).split(',')[1]
    },[wide?name+'-wide':name,wide,n]).then(data=>n||writeFileSync(resolve(out,(wide?name+'-wide':name)+'.jpg'),Buffer.from(data,'base64'))),
    differ:(a,b)=>page.evaluate(([a,b])=>{
      let most=0,count=0,ink=0
      const p=shots[a],q=shots[b]
      if(p.length!==q.length)throw Error('Sizes differ')
      for(let i=0;i<p.length;i++){const d=Math.abs(p[i]-q[i]);most=Math.max(most,d);count+=d>0;ink+=p[i]}
      return {most,count,mean:ink/p.length}
    },[a,b])}
}
const cases={
  async 1(visit){
    await visit({},async t=>{
      const start=await t.read()
      await t.page.keyboard.down('m');await t.frame();await t.page.keyboard.up('m')
      assert.deepEqual(await t.page.evaluate(()=>{const b=document.querySelector('#settings-open').getBoundingClientRect();return [b.x,b.y,b.width,b.height].map(Math.round)}),[769,15,44,44])
      assert.equal(await t.page.locator('#cc-open').count(),0)
      await t.shot('1-map')
      await t.click('#settings-open')
      let r=await t.read()
      assert.deepEqual(r.dialogs,['settings-page']);assert.deepEqual(r.card,[40,12,880,516])
      assert.deepEqual(r.tabs,['Display','Graphics','Audio','Controls','Gameplay','Accessibility','Language'])
      assert.equal(r.selected,'settings-tab-display');assert.equal(r.focus,'settings-tab-display')
      await t.shot('1-open')
      await t.press('End');assert.equal((await t.read()).section,'language')
      await t.press('ArrowDown');r=await t.read()
      assert.equal(r.section,'display');assert.equal(r.focus,'settings-tab-display')
      await t.press('ArrowUp');assert.equal((await t.read()).section,'language')
      await t.press('ArrowRight');await t.press('ArrowRight');assert.equal((await t.read()).section,'graphics')
      await t.press('Home');assert.equal((await t.read()).section,'display')
      await t.page.focus('#settings-back')
      for(const key of ['1','w','p','ArrowDown'])await t.press(key)
      r=await t.read()
      assert(r.open&&r.map&&!r.phone&&!r.pin&&!r.flying&&r.world===0);assert.equal(r.focus,'settings-back');assert.equal(r.section,'display')
      await t.click('#settings-tab-audio');await t.shot('1-audio')
      await t.click('#mix-open')
      assert.equal(await t.page.locator('#mix-page input[type=range]:visible').count(),8)
      assert.equal(await t.page.getByRole('dialog',{name:'Audio',exact:true}).count(),1)
      await t.shot('1-levels')
      await t.press('Escape');assert.equal((await t.read()).focus,'mix-open')
      for(const id of order){
        await t.click('#settings-tab-'+id);await t.shot('1-section-'+id)
        // One full round of Tab returns to the section and stays inside.
        const seen=[]
        do{
          await t.press('Tab');seen.push(await t.page.evaluate(()=>document.activeElement.id))
        }while(seen.at(-1)!=='settings-tab-'+id&&seen.length<20)
        assert.equal(seen.at(-1),'settings-tab-'+id);assert.equal(seen.at(-2),'settings-back')
        ;(log.tabs??={})[id]=seen
      }
      await t.click('#settings-tab-controls');await t.click('#settings-settings-menu-controls')
      assert.equal((await t.read()).page,'settings-menu.controls');await t.shot('1-controls-page')
      await t.press('Escape');r=await t.read()
      assert.equal(r.page,null);assert.equal(r.focus,'settings-settings-menu-controls')
      await t.click('#settings-tab-accessibility');await t.click('#settings-subtitles-and-captions-recent')
      assert.equal((await t.read()).focus,'cc-transcript');await t.shot('1-recent')
      await t.press('Escape');assert.equal((await t.read()).focus,'settings-subtitles-and-captions-recent')
      await t.press('Escape');r=await t.read()
      assert(!r.open&&r.map);assert.equal(r.focus,'settings-open');assert.equal(r.inert,0)
      await t.click('#settings-open');assert.equal((await t.read()).section,'accessibility')
      await t.press('m');await t.press('Escape')
      r=await t.read()
      assert.equal(r.owner,'play');assert.deepEqual(r.pose,start.pose)
    })
  },
  async 2(visit){
    await visit({},async t=>{
      // The first idle repeats are logged, so a reader can tell renderer flicker from
      // a change made by the screen. The comparison itself allows no difference.
      await t.world('2-before',false);await t.world('2-before',true)
      for(let i=1;i<9;i++){await t.world('idle',false,i);(log.idle??=[]).push(await t.differ('2-before','idle#'+i))}
      await t.open('accessibility');await t.shot('2-page')
      await t.press('Escape');await t.press('Escape')
      assert.equal((await t.read()).owner,'play')
      await t.world('2-after',false);await t.world('2-after',true)
      for(const kind of ['','-wide']){
        const d=log['difference'+kind]=await t.differ('2-before'+kind,'2-after'+kind)
        assert(d.mean>20,'The picture is blank')
      }
      for(const kind of ['','-wide'])assert.deepEqual([log['difference'+kind].most,log['difference'+kind].count],[0,0])
      assert((await t.differ('2-before','2-before-wide')).count>1e5,'The two views are the same')
    })
  },
  async 3(visit){
    const drag=async t=>{
      await t.open('accessibility')
      const whole=(await t.read()).sample
      await t.page.mouse.move(...await t.track(.25));await t.page.mouse.down();await t.frame()
      let r=await t.read()
      assert.equal(r.readout,'125%')
      await t.page.mouse.move(...await t.track(.5));await t.frame()
      r=await t.read()
      assert.equal(r.readout,'150%');assert.equal(r.sample,whole*1.5)
      assert.equal(r.values['settings-menu.subtitle-size'],1);assert.equal(await t.storage(record),null)
    }
    await visit({},async t=>{
      await drag(t);await t.shot('3-drag')
      await t.page.dispatchEvent(size,'pointercancel',{pointerId:1,pointerType:'mouse'})
      await t.page.mouse.move(...await t.track(.9));await t.page.mouse.up();await t.frame()
      const r=await t.read()
      assert.equal(r.readout,'100%');assert.equal(await t.storage(record),null);assert.deepEqual(r.previews,{})
    })
    await visit({},async t=>{
      await drag(t);await t.page.mouse.up();await t.frame()
      const r=await t.read()
      assert.equal(r.readout,'150%');assert.equal(JSON.parse(await t.storage(record)).data.subtitle,1.5)
      assert.equal(await t.storage(own),null)
      await t.shot('3-kept')
    })
    await visit({},async t=>{
      await drag(t);await t.press('Escape')
      let r=await t.read()
      assert(r.open);assert.equal(r.readout,'100%');assert.equal('#'+r.focus,size)
      await t.page.mouse.move(...await t.track(.9));await t.page.mouse.up();await t.frame()
      r=await t.read();assert.equal(r.readout,'100%');assert.equal(await t.storage(record),null)
      // The keys and the two buttons each make one change for one press.
      await t.press('ArrowRight');assert.equal((await t.read()).readout,'125%')
      await t.click(size+'-more');assert.equal((await t.read()).readout,'150%')
      await t.press('Tab');await t.page.focus(size);await t.press('End');r=await t.read();assert.equal(r.readout,'200%')
      assert(await t.page.locator(size+'-more').isDisabled())
      await t.shot('3-largest')
      const commits=(await t.page.evaluate(()=>walk.settingsQA.trace())).filter(e=>e.type==='commit').map(e=>e.value)
      assert.deepEqual(commits,[1.25,1.5,2])
      await t.click('#settings-reset');r=await t.read()
      assert.equal(r.readout,'100%');assert(await t.page.locator('#settings-reset').isDisabled())
    })
  },
  async 4(visit){
    await visit({},async t=>{
      await t.open('language')
      await t.press('Tab');assert.equal((await t.read()).focus,'settings-settings-menu-language-en-ca')
      await t.press('ArrowRight')
      let r=await t.read()
      const french=['Affichage','Graphismes','Audio','Commandes','Jeu','Accessibilité','Langue']
      assert.equal(r.lang,'fr-CA');assert.deepEqual(r.tabs,french);assert.equal(r.focus,'settings-settings-menu-language-fr-ca')
      await t.shot('4-french')
      await t.page.reload({waitUntil:'commit'});await t.ready()
      assert.equal(await t.page.evaluate(()=>document.documentElement.lang),'fr-CA')
      assert.equal(await t.page.evaluate(()=>document.querySelector('#resume').ariaLabel),'Reprendre')
      await t.open()
      for(const [width,height] of [[960,540],[320,480],[480,320]]){
        await t.page.setViewportSize({width,height});await t.frame()
        for(const id of order)for(const inner of [undefined,...{audio:['mix-open'],controls:['settings-settings-menu-controls'],accessibility:['settings-subtitles-and-captions-recent']}[id]??[]]){
          await t.click('#settings-tab-'+id)
          if(inner)await t.click('#'+inner)
          await t.shot('4-'+width+'-'+id+(inner?'-page':''))
          const wide=await t.page.evaluate(()=>[...document.querySelectorAll('#settings-page *')].filter(n=>n.id!=='settings-tabs'&&n.clientWidth&&n.scrollWidth>n.clientWidth)
            .map(n=>[n.id||n.className||n.tagName,n.scrollWidth,n.clientWidth]))
          assert.deepEqual(wide,[],width+' '+id)
        }
      }
      r=await t.read();assert.deepEqual(r.tabs,french)
    })
  },
  async 5(visit){
    await visit({},async t=>{
      const fault=name=>t.page.evaluate(n=>walk.settingsQA.fault(n),name)
      await t.press('m')
      for(const name of ['subview','build']){
        await fault(name);await t.click('#settings-open')
        let r=await t.read()
        assert(r.map&&!r.open);assert.equal(r.inert,0)
        assert.equal(await t.page.locator('#settings-page').isVisible(),false)
        await t.click('#settings-open');r=await t.read();assert(r.open)
        await t.press('Escape')
      }
      await t.press('Escape');assert.equal((await t.read()).owner,'play')
      const restart=()=>t.page.evaluate(async()=>{walk.things.stop();await walk.things.restart();walk.update(0,true);return walk.things.ready})
      const count=()=>t.page.evaluate(()=>['cc-open','settings-open','settings-page','mix-open'].map(id=>document.querySelectorAll('#'+id).length))
      await fault('setup');assert.equal(await restart(),true)
      assert.deepEqual(await count(),[1,0,0,1])
      await t.press('m');await t.shot('5-fallback-map')
      await t.click('#cc-open')
      for(const id of ['cc-speech','cc-sounds'])for(const want of ['false','true']){
        await t.click('#'+id);assert.equal(await t.page.getAttribute('#'+id,'aria-checked'),want)
      }
      await t.shot('5-fallback');await t.click('#mix-open')
      assert.equal(await t.page.locator('#mix-page input[type=range]:visible').count(),8)
      for(let i=0;i<3;i++)await t.press('Escape')
      assert.equal((await t.page.evaluate(()=>walk.ui.read().owner)),'play')
      for(let i=0;i<2;i++){
        assert.equal(await restart(),true);assert.deepEqual(await count(),[0,1,1,1])
        await t.press('m');await t.click('#settings-open');await t.press('Home')
        await t.press('ArrowDown');assert.equal((await t.read()).section,'graphics')
        await t.press('Escape');let r=await t.read();assert(r.map&&!r.open)
        await t.press('Escape');assert.equal((await t.read()).owner,'play')
      }
      const expected=e=>/Injected settings fault/.test(e)
      assert.equal(t.errors.filter(expected).length,3)
      t.errors.splice(0,t.errors.length,...t.errors.filter(e=>!expected(e)))
    })
  },
  async 6(visit){
    for(const [width,height] of [[320,480],[480,320]]){
      if(option('size')&&Number(option('size'))!==width)continue
      await visit({width,height,touch:true},async t=>{
        const hud=()=>t.page.evaluate(()=>['stick','map','jump','sprint','phone','primary','pause'].map(id=>{
          const b=document.getElementById(id)?.getBoundingClientRect();return b&&[id,b.x,b.y,b.width,b.height]}))
        const before=await hud()
        await t.open('accessibility');await t.shot('6-'+width+'-accessibility')
        const edges=()=>t.page.evaluate(()=>edges.splice(0))
        await t.page.evaluate(()=>{window.edges=[];for(const type of ['pointercancel','pointerup'])window.addEventListener(type,()=>edges.push(type),true)})
        const swipe=async(dx,dy)=>{
          const [x,y]=await t.track(.5),top=await t.page.evaluate(()=>document.querySelector('#settings-panel-accessibility').scrollTop)
          await t.touchAt('Start',[x,y])
          for(let i=1;i<=8;i++){await t.page.waitForTimeout(16);await t.touchAt('Move',[x+dx*i/8,y+dy*i/8])}
          await t.touchAt('End');await t.page.waitForTimeout(100);await t.frame()
          const moved=await t.page.evaluate(()=>document.querySelector('#settings-panel-accessibility').scrollTop)-top
          return {moved,events:await edges(),...await t.read()}
        }
        // Start where the panel can still travel in the swipe's direction.
        let r=await swipe(8,-40)
        if(r.moved===0){
          await t.page.evaluate(()=>{document.querySelector('#settings-panel-accessibility').scrollTop=0});await t.frame()
          const y=await t.page.evaluate(s=>{const n=document.querySelector(s),p=document.querySelector('#settings-panel-accessibility');n.scrollIntoView({block:'end'});return p.scrollHeight-p.clientHeight-p.scrollTop},size)
          log['room-'+width]=y
          r=await swipe(8,y>4?-40:40)
        }
        log['pan-'+width]={moved:r.moved,events:r.events,readout:r.readout}
        assert.deepEqual(r.events,['pointercancel']);assert.notEqual(r.moved,0);assert.equal(r.readout,'100%')
        r=await swipe(40,8)
        log['slide-'+width]={moved:r.moved,events:r.events,readout:r.readout}
        assert.deepEqual(r.events,['pointerup']);assert.equal(r.moved,0);assert.notEqual(r.readout,'100%')
        assert.equal(r.values['settings-menu.subtitle-size'],parseInt(r.readout)/100)
        await t.shot('6-'+width+'-slid')
        for(const id of order)for(const inner of [undefined,...{audio:['mix-open'],controls:['settings-settings-menu-controls'],accessibility:['settings-subtitles-and-captions-recent']}[id]??[]]){
          await t.click('#settings-tab-'+id)
          if(inner)await t.click('#'+inner)
          await t.shot('6-'+width+'-'+id+(inner?'-page':''))
          const small=await t.page.evaluate(()=>[...document.querySelectorAll('#settings-page :is(button,input)')].filter(n=>!n.disabled&&n.getClientRects().length)
            .map(n=>[n.id,n.getBoundingClientRect()]).filter(([,b])=>b.width<44||b.height<44).map(([id,b])=>[id,b.width,b.height]))
          assert.deepEqual(small,[])
          const tab=await t.page.evaluate(()=>{const s=document.querySelector('#settings-tabs').getBoundingClientRect(),b=document.querySelector('#settings-tabs [aria-selected=true]').getBoundingClientRect();return b.left>=s.left-1&&b.right<=s.right+1})
          assert(tab,'The selected section is out of sight')
        }
        await t.click('#settings-tab-accessibility')
        const was=(await t.read()).readout
        await t.touchAt('Start',await t.track(1));await t.frame()
        assert.equal((await t.read()).readout,'200%')
        await t.page.setViewportSize({width:height,height:width});await t.frame()
        r=await t.read()
        assert.equal(r.readout,was);assert.deepEqual(r.previews,{});assert.equal(r.section,'accessibility')
        await t.touchAt('End');await t.frame();assert.equal((await t.read()).readout,was)
        await t.shot('6-'+width+'-turned')
        await t.page.setViewportSize({width,height});await t.frame()
        await t.click('#settings-back');await t.click('#resume')
        await t.page.waitForTimeout(100);await t.frame()
        assert.equal((await t.read()).owner,'play');assert.deepEqual(await hud(),before)
        await t.shot('6-'+width+'-play')
      })
    }
  },
  // Beyond the numbered checks: other devices, storage lines, late owners and enlarged text.
  async extra(visit){
    await visit({},async t=>{
      const send=(command,phase='down')=>t.page.evaluate(([c,p])=>walk.mixQA.dispatch(c,p,'gamepad'),[command,phase])
      await t.open()
      await send('down');assert.equal((await t.read()).section,'graphics')
      await send('up','up');assert.equal((await t.read()).section,'graphics')
      for(let i=0;i<4;i++)await send('right')
      assert.equal((await t.read()).section,'accessibility')
      await send('next');assert.equal((await t.read()).focus,'settings-subtitles-and-captions-speech')
      await send('accept');assert.equal((await t.read()).values['subtitles-and-captions.speech'],false)
      await t.shot('extra-off')
      await t.page.focus(size);await send('right');assert.equal((await t.read()).readout,'125%')
      await send('back');let r=await t.read();assert(!r.open&&r.map);assert.equal(r.focus,'settings-open')
      await t.click('#settings-open');await t.click('#settings-tab-audio');await t.click('#mix-open')
      await send('left');assert.equal(await t.page.evaluate(()=>walk.mixQA.levels().committed.master.percent),99)
      const b=await t.page.locator('#mix-master').boundingBox()
      await t.page.mouse.move(b.x+b.width/2,b.y+22);await t.page.mouse.down();await t.press('Escape')
      r=await t.read();assert.equal(r.page,'audio');assert.equal(await t.page.evaluate(()=>walk.mixQA.levels().committed.master.percent),99)
      await t.page.mouse.up();await t.press('Escape');assert.equal((await t.read()).page,null)
      // A late owner adds rows without moving focus, and takes them away.
      await t.click('#settings-tab-gameplay')
      const same=await t.page.evaluate(()=>{
        window.applied=[]
        const label={key:'shell.help.run',args:{}}
        const list=['one','two'].map((n,i)=>({id:'probe.'+n,section:'gameplay',order:2-i,type:'toggle',default:false,label,apply:v=>{if(window.refuse)throw Error('Injected settings fault: apply');applied.push([n,v])}}))
        const before=document.activeElement
        window.lease=walk.settingsQA.register('probe',list)
        let refused=0
        for(const bad of [[list[0]],[{...list[0],id:'probe.three',source:{}}],[{...list[0],id:'probe.three',default:1}],[{...list[0],id:'other.three'}]])
          try{walk.settingsQA.register('probe',bad)}catch{refused++}
        return [before===document.activeElement,refused,[...document.querySelectorAll('#settings-panel-gameplay button')].map(n=>n.id)]
      })
      assert.deepEqual(same,[true,4,['settings-probe-two','settings-probe-one']])
      await t.click('#settings-probe-one')
      assert.deepEqual(JSON.parse(await t.storage(own)),{version:1,data:{values:{'probe.one':true}}})
      await t.page.evaluate(()=>{window.refuse=true});await t.click('#settings-probe-one')
      assert.equal(await t.page.textContent('#settings-probe-one-failed'),'Could not change this setting')
      assert.equal((await t.read()).values['probe.one'],true)
      await t.shot('extra-failed')
      t.errors.splice(0,t.errors.length,...t.errors.filter(e=>!/Injected settings fault/.test(e)))
      await t.page.evaluate(()=>{window.refuse=false;lease.remove();applied.length=0})
      assert.equal((await t.read()).focus,'settings-tab-gameplay')
      // A full disk is said plainly, and the choice still holds.
      await t.click('#settings-tab-accessibility')
      await t.page.evaluate(()=>{const set=Storage.prototype.setItem;window.mend=()=>{Storage.prototype.setItem=set};Storage.prototype.setItem=()=>{throw Error('Full')}})
      await t.click('#settings-subtitles-and-captions-sounds');await t.shot('extra-unsaved')
      assert.match(await t.page.textContent('#settings-status'),/^Not saved on this device/)
      await t.page.evaluate(()=>mend());await t.click('#settings-subtitles-and-captions-sounds')
      assert.equal(await t.page.locator('#settings-status').isVisible(),false)
      assert.deepEqual((await t.page.evaluate(()=>walk.settingsQA.image())).rows.filter(r=>/settings|captions|text-system/.test(r.id)),[])
    })
  }
}
const chosen=option('case')?.split(',')??Object.keys(cases)
await game(out,async begin=>{
  for(const id of chosen){
    assert(cases[id],'Unknown case '+id)
    let starts=0
    for(const key in log)delete log[key]
    try{
    await cases[id](async(options,fn)=>{
      const s=await begin(options),t=tools({...s,touch:options.touch})
      console.log('Case',id,'start',++starts,options.width??960)
      try{await fn(t);assert.deepEqual(s.errors,[])}
      catch(error){await s.page.screenshot({path:resolve(out,id+'-failure.jpg')}).catch(()=>{});throw error}
      finally{await s.context.close()}
    })
    console.log('PASS',id,JSON.stringify(log))
    writeFileSync(resolve(out,'result-'+id+(option('size')?'-'+option('size'):'')+'.json'),JSON.stringify({id,pass:true,log},null,2))
    }catch(error){console.error('FAIL',id,JSON.stringify(log),error);process.exitCode=1}
  }
})
