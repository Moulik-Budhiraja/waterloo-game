// node tools/things/settings-menu/check.mjs --case 1,2 --out ../proof [--size 320]
// Without --case every case runs, each from its own fresh start.
import {game} from './game.mjs'
import {build} from 'esbuild'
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
const level=key=>'#settings-audio-mix-and-priorities-'+key
const scale=n=>'#settings-settings-menu-resolution-'+n,grade=n=>'#settings-settings-menu-quality-'+n,hint=n=>'#settings-settings-menu-hints-'+n,full='#settings-settings-menu-full-screen'
const trip=n=>'#settings-settings-menu-travel-'+n,still=n=>'#settings-settings-menu-reduce-motion-'+n,toggles=n=>'#settings-subtitles-and-captions-'+n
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
      assert.equal(await t.page.locator('#settings-panel-audio input[type=range]:visible').count(),8)
      assert.equal(await t.page.locator('#mix-open,#mix-page').count(),0)
      for(const id of order){
        await t.click('#settings-tab-'+id);await t.shot('1-section-'+id)
        // One full round of Tab returns to the section and stays inside.
        const seen=[]
        do{
          await t.press('Tab');seen.push(await t.page.evaluate(()=>document.activeElement.id))
        }while(seen.at(-1)!=='settings-tab-'+id&&seen.length<50)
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
      for(const [width,height] of [[960,540],[700,540],[320,480],[480,320]]){
        await t.page.setViewportSize({width,height});await t.frame()
        for(const id of order)for(const inner of [undefined,...{controls:['settings-settings-menu-controls'],accessibility:['settings-subtitles-and-captions-recent']}[id]??[]]){
          await t.click('#settings-tab-'+id)
          if(inner)await t.click('#'+inner)
          await t.shot('4-'+width+'-'+id+(inner?'-page':''))
          const wide=await t.page.evaluate(()=>[...document.querySelectorAll('#settings-page *')].filter(n=>n.id!=='settings-tabs'&&n.clientWidth&&n.scrollWidth>n.clientWidth)
            .map(n=>[n.id||n.className||n.tagName,n.scrollWidth,n.clientWidth]))
          assert.deepEqual(wide,[],width+' '+id)
        }
      }
      r=await t.read();assert.deepEqual(r.tabs,french)
      // Text at 125% on the narrowest phone.
      await t.page.evaluate(()=>{window.larger=walk.mixQA.language()});await t.page.setViewportSize({width:320,height:480})
      await t.click('#settings-tab-audio');await t.page.locator(level('interface')).scrollIntoViewIfNeeded();await t.shot('4-320-larger')
      const lines=await t.page.evaluate(()=>[...document.querySelectorAll('#settings-panel-audio .settings-label')].map(n=>{const r=document.createRange();r.selectNodeContents(n);return r.getClientRects().length}))
      assert.deepEqual(lines,Array(8).fill(1));await t.page.evaluate(()=>larger.cancel())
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
        assert.equal(await restart(),true);assert.deepEqual(await count(),[0,1,1,0])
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
        for(const id of order)for(const inner of [undefined,...{controls:['settings-settings-menu-controls'],accessibility:['settings-subtitles-and-captions-recent']}[id]??[]]){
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
  async 7(visit){
    const count=t=>t.page.evaluate(()=>{
      const {lens}=walk,draw=lens.draw
      let n=0
      lens.draw=function(...a){n++;return draw.apply(this,a)}
      walk.render();window.each=n;n=0
      window.drawn=()=>n/each
    })
    const sizes=t=>t.page.evaluate(()=>{
      const c=walk.renderer.domElement,p=document.querySelector('#settings-world-view'),b=p.getBoundingClientRect()
      return {drawn:[c.width,c.height],preview:[p.width,p.height],shown:[b.width-2,b.height-2],at:[b.x,b.y],worlds:drawn(),asked:walk.settingsQA.renders().count}
    })
    await visit({},async t=>{
      await count(t);await t.open()
      assert.equal(await t.page.evaluate(()=>drawn()),0)
      await t.click('#settings-tab-graphics')
      const seen=[await sizes(t)];await t.shot('7-100')
      for(const n of [125,150]){await t.click(scale(n));seen.push(await sizes(t));await t.shot('7-'+n)}
      await t.page.waitForTimeout(1000);seen.push(await sizes(t))
      log.sizes=seen
      assert.deepEqual(seen.map(s=>s.drawn),[[960,540],[1200,675],[1440,810],[1440,810]])
      assert.deepEqual(seen.map(s=>s.preview),[[320,180],[400,225],[480,270],[480,270]])
      assert.deepEqual(seen.map(s=>s.worlds),[1,2,3,3]);assert.deepEqual(seen.map(s=>s.asked),[1,2,3,3])
      for(const s of seen){assert.deepEqual(s.shown,[320,180]);assert(s.at.every(Number.isInteger),'The picture is between pixels')}
      assert.deepEqual(await t.page.evaluate(()=>walk.settingsQA.renders().list.map(r=>[r.copied.x,r.copied.y])),[[320,180],[400,225],[480,270]])
      assert.deepEqual(JSON.parse(await t.storage(own)),{version:1,data:{values:{'settings-menu.resolution':'150'}}})
      // A failed picture keeps the old scale and saves nothing.
      await t.page.evaluate(()=>walk.settingsQA.fault('render'));await t.click(scale(100))
      assert.equal(await t.page.textContent('#settings-settings-menu-resolution-failed'),'Could not change this setting')
      assert.deepEqual((await sizes(t)).drawn,[1440,810]);assert.equal((await t.read()).values['settings-menu.resolution'],'150')
      t.errors.splice(0,t.errors.length,...t.errors.filter(e=>!/Injected settings fault/.test(e)))
      await t.shot('7-failed')
      // A device limit, then a window that grows past it. The saved choice stays.
      await t.page.evaluate(()=>{walk.renderer.capabilities.maxTextureSize=1300;dispatchEvent(new Event('resize'))});await t.frame()
      assert.deepEqual((await sizes(t)).drawn,[1200,675]);assert(await t.page.locator(scale(150)).isDisabled())
      assert.match(await t.page.textContent(scale(150)),/Too large for this device/);await t.shot('7-limit')
      assert.equal(JSON.parse(await t.storage(own)).data.values['settings-menu.resolution'],'150')
      await t.page.reload({waitUntil:'commit'});await t.ready()
      assert.deepEqual(await t.page.evaluate(()=>[walk.renderer.domElement.width,walk.renderer.domElement.height]),[1440,810])
    })
    await visit({width:390,height:844,touch:true,ratio:3},async t=>{
      await count(t);await t.open('graphics')
      const seen=[await sizes(t)];await t.shot('7-phone-100')
      await t.click(scale(125));seen.push(await sizes(t));await t.shot('7-phone-125')
      log.phone=seen
      assert.deepEqual(seen.map(s=>s.drawn),[[624,1350],[780,1688]]);assert.deepEqual(seen.map(s=>s.preview),[[512,288],[640,360]])
      assert.equal(await t.page.locator(scale(150)).count(),0)
    })
  },
  async 8(visit){
    await visit({},async t=>{
      for(let i=1;i<13;i++){await t.world('100',false,'idle'+i)}
      for(const n of [100,125,150,'again']){
        await t.open('graphics')
        if(n!==100)await t.click(scale(n==='again'?100:n))
        const b=await t.page.locator('#settings-world-view').boundingBox()
        await t.page.screenshot({path:resolve(out,'8-window-'+n+'.png'),clip:b})
        await t.press('Escape');await t.press('Escape')
        assert.equal((await t.read()).owner,'play')
        await t.world(String(n),false);await t.world(String(n),true)
      }
      log.idle=[]
      for(let i=1;i<13;i++)log.idle.push((await t.differ('100','100#idle'+i)).count)
      const compare=(a,b,change)=>t.page.evaluate(([a,b,change])=>{
        const W=960,H=540,line=Float64Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4})
        const code=v=>255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)
        const large=shots[b],n=Math.sqrt(large.length/4/W/H),w=W*n,h=H*n,base=shots[a],counts=new Uint32Array(256)
        let sum=0,far=0
        const parts=(i,size)=>{const r=[],from=i*n,to=from+n;for(let k=Math.floor(from+1e-9);k<to-1e-9&&k<size;k++)r.push([k,Math.min(to,k+1)-Math.max(from,k)]);return r}
        const xs=Array.from({length:W},(_,i)=>parts(i,w))
        for(let y=0;y<H;y++){
          const ys=parts(y,h)
          for(let x=0;x<W;x++){
            let worst=0
            for(let c=0;c<3;c++){
              let v=0
              for(const [j,q] of ys)for(const [i,p] of xs[x])v+=line[large[(j*w+i)*4+c]]*p*q
              v=Math.round(code(v/n/n))
              if(change==='dark')v=Math.round(v*.95)
              const d=Math.abs(v-base[(y*W+(change==='shift'?Math.max(0,x-1):x))*4+c])
              sum+=d;counts[d]++;worst=Math.max(worst,d)
            }
            far+=worst>96
          }
        }
        let p=0,seen=0
        while((seen+=counts[p])<W*H*3*.99)p++
        return {mean:sum/W/H/3,p99:p,far:far/W/H*100}
      },[a,b,change])
      for(const wide of ['','-wide'])for(const n of [125,150])log[n+wide]=await compare('100'+wide,n+wide)
      log.shifted=await compare('100','100','shift');log.darker=await compare('100','100','dark')
      for(const wide of ['','-wide'])log['again'+wide]=await t.differ('100'+wide,'again'+wide)
      const good=r=>r.mean<=4&&r.p99<=40&&r.far<=.15
      for(const wide of ['','-wide'])for(const n of [125,150])assert(good(log[n+wide]),n+wide)
      assert(!good(log.shifted)&&!good(log.darker))
      for(const wide of ['','-wide'])assert.equal(log['again'+wide].count,0,'again'+wide)
    })
  },
  async 9(visit){
    const names=['master','speech','effects','ambience','music','radio','interface','vehicles']
    const tones=t=>t.page.evaluate(()=>walk.settingsQA.tones())
    const commits=async t=>(await t.page.evaluate(()=>walk.settingsQA.trace())).filter(e=>e.type==='commit')
    const at=async(t,key,percent)=>{
      await t.page.locator(level(key)).scrollIntoViewIfNeeded();await t.frame()
      const b=await t.page.locator(level(key)).boundingBox();return [b.x+8+(b.width-16)*percent/100,b.y+b.height/2]
    }
    await visit({},async t=>{
      await t.page.click('#audio')
      await t.page.waitForFunction(()=>walk.sound.engine?.ctx.state==='running')
      await t.press('m');await t.page.waitForFunction(()=>walk.sound.engine.ctx.state==='suspended')
      const clock=await t.page.evaluate(()=>walk.sound.engine.ctx.currentTime)
      await t.click('#settings-open');await t.click('#settings-tab-audio');await t.shot('9-audio')
      assert.equal(await t.page.locator('#settings-quiet').isVisible(),false)
      assert.deepEqual(await t.page.evaluate(()=>[...document.querySelectorAll('#settings-panel-audio input')].map(n=>n.id.split('-').at(-1))),names)
      assert.equal(await t.page.evaluate(()=>heard.length),1)
      const mix=()=>t.page.evaluate(()=>walk.mixQA.levels())
      // Nothing sounds during a drag.
      await t.page.mouse.move(...await at(t,'music',80));await t.page.mouse.down();await t.page.mouse.move(...await at(t,'music',50));await t.frame()
      assert.equal((await tones(t)).length,0);assert.equal((await mix()).committed.music.percent,100)
      await t.page.mouse.up();await t.frame()
      let m=await mix(),h=await tones(t)
      assert.equal(m.committed.music.percent,50);assert.equal(m.factors.buses.music.user,.25)
      assert.equal(h.length,1);assert.deepEqual([h[0].peak,h[0].length],[.03125,180])
      await t.page.waitForTimeout(350)
      log.live=await t.page.evaluate(()=>{
        const c=heard[1],ear=c.ears[0],wave=new Float32Array(ear.fftSize)
        ear.getFloatTimeDomainData(wave)
        const loud=wave.map(Math.abs),first=loud.findIndex(v=>v>1e-6),last=loud.findLastIndex(v=>v>1e-6)
        let turns=0
        for(let i=first+1;i<=last;i++)turns+=wave[i-1]<0&&wave[i]>=0
        return {peak:Math.max(...loud),ms:(last-first)/c.sampleRate*1000,hertz:turns/((last-first)/c.sampleRate),contexts:heard.length}
      })
      assert(Math.abs(log.live.peak-.03125)<.0001);assert(Math.abs(log.live.ms-180)<3);assert(Math.abs(log.live.hertz-660)<8)
      await t.click(level('music')+'-mute');await t.page.waitForTimeout(300)
      assert.equal((await mix()).committed.music.muted,true);assert.equal((await tones(t)).length,1);await t.shot('9-muted')
      await t.page.focus(level('radio'))
      const before=(await commits(t)).length
      for(let i=0;i<10;i++){await t.page.keyboard.down('ArrowLeft');await t.page.waitForTimeout(40)}
      await t.page.keyboard.up('ArrowLeft');await t.page.waitForTimeout(400)
      m=await mix();h=await tones(t)
      assert.equal((await commits(t)).length-before,10);assert.equal(m.committed.radio.percent,90)
      assert.equal(h.length,2);assert(Math.abs(h[1].peak-.10125)<1e-9);assert(h[1].sent-h[1].asked>=119.5);log.waited=h[1].sent-h[1].asked
      const total=(await commits(t)).length
      await t.page.focus(level('master'));await t.press('ArrowRight');await t.page.waitForTimeout(300)
      assert.equal((await commits(t)).length,total);assert.equal((await tones(t)).length,2)
      // Unmuting plays, and a second choice cuts the first tone short.
      await t.click(level('music')+'-mute');await t.click(level('master')+'-less')
      h=await tones(t);assert.equal(h.length,4);assert.equal(h[2].peak,.03125);assert(Math.abs(h[3].peak-.125*.99**2)<1e-9)
      const now=await t.page.evaluate(()=>walk.sound.engine.ctx.currentTime);log.clock=[clock,now]
      assert.equal(now,clock);assert.equal(await t.page.evaluate(()=>heard.length),2)
      await t.press('Escape');await t.page.waitForTimeout(150)
      assert.equal(await t.page.evaluate(()=>heard[1].state),'closed')
      await t.press('Escape');await t.page.waitForFunction(()=>walk.sound.engine.ctx.state==='running')
    })
    await visit({},async t=>{
      await t.open('audio')
      assert.equal(await t.page.textContent('#settings-quiet'),'Turn on game sound to hear a test');assert(await t.page.locator('#settings-quiet').isVisible())
      await t.shot('9-quiet')
      await t.page.mouse.click(...await at(t,'music',50));await t.click(level('music')+'-mute');await t.click(level('music')+'-mute')
      await t.page.focus(level('radio'));await t.press('ArrowLeft');await t.page.waitForTimeout(300)
      assert.equal(await t.page.evaluate(()=>heard.length),0);assert.equal((await tones(t)).length,0)
      // The same schedule, rendered offline: one tone, then two that would overlap.
      const code=(await build({entryPoints:['src/things/settings-menu/tone.ts'],bundle:true,write:false,format:'iife',globalName:'toneCode'})).outputFiles[0].text
      log.offline=await t.page.evaluate(async code=>{
        const {schedule}=Function(code+';return toneCode')()
        const run=async(fn)=>{const c=new OfflineAudioContext(1,48000,48000);fn(c);return (await c.startRendering()).getChannelData(0)}
        const one=await run(c=>schedule(c,.03125,.1)),two=await run(c=>{const a=schedule(c,.125,.1);schedule(c,.125,a.cut(.15))})
        const peak=(d,a,b)=>Math.max(...d.slice(a*48000,b*48000).map(Math.abs))
        const step=d=>d.reduce((most,v,i)=>i?Math.max(most,Math.abs(v-d[i-1])):0,0)
        return {before:peak(one,0,.1),rise:peak(one,.1,.105),peak:peak(one,.11,.24),fall:peak(one,.26,.28),after:peak(one,.2801,1),
          pair:peak(two,0,1),gap:peak(two,.1599,.1602),end:peak(two,.3402,1),step:step(two)}
      },code)
      const o=log.offline
      assert(o.before===0&&o.after===0&&o.end===0);assert(Math.abs(o.peak-.03125)<.0001);assert(o.rise<.0157&&o.fall<.0157)
      assert(Math.abs(o.pair-.125)<.0002&&o.gap<.005&&o.step<.0115)
    })
  },
  async 10(visit){
    await visit({},async t=>{
      await t.open('display');await t.shot('10-display')
      const checked=()=>t.page.getAttribute(full,'aria-checked')
      log.enabled=await t.page.evaluate(()=>document.fullscreenEnabled)
      const change=t.page.evaluate(()=>new Promise(r=>{addEventListener('fullscreenchange',()=>r(!!document.fullscreenElement),{once:true,capture:true});setTimeout(()=>r('no event'),5000)}))
      await t.click(full);log.entered=await change;await t.frame()
      assert.equal(log.entered,true);assert.equal(await checked(),'true');await t.shot('10-full')
      await t.page.evaluate(()=>document.exitFullscreen());await t.frame()
      assert.equal(await checked(),'false');assert((await t.read()).open)
      await t.page.evaluate(()=>{document.documentElement.requestFullscreen=()=>Promise.reject(Error('Refused'))})
      await t.click(full);assert.equal(await checked(),'false')
      assert.equal(await t.page.textContent(full+'-note'),'Your browser did not allow full screen');await t.shot('10-refused')
      await t.page.evaluate(()=>{document.documentElement.requestFullscreen=undefined;dispatchEvent(new Event('resize'))});await t.frame()
      assert(await t.page.locator(full).isDisabled());assert.equal(await t.page.textContent(full+'-note'),'Not available in this browser')
      const strip=()=>t.page.evaluate(()=>{const n=document.querySelector('#help'),s=getComputedStyle(n);return {display:s.display,opacity:s.opacity,walking:document.body.classList.contains('walking')}})
      const walkOn=async()=>{
        const start=await t.page.evaluate(()=>[walk.p.x,walk.p.z])
        await t.page.keyboard.down('w')
        const r=await t.page.evaluate(([x,z])=>{let n=0;while(Math.hypot(walk.p.x-x,walk.p.z-z)<3.1&&n<600){walk.update(1/60);n++}walk.render();return [Math.hypot(walk.p.x-x,walk.p.z-z),n/60]},start)
        await t.page.keyboard.up('w');await t.page.waitForTimeout(700)
        ;(log.walks??=[]).push(r);assert(r[0]>=3.1)
      }
      const choose=async v=>{if(!(await t.read()).map)await t.press('m');await t.click('#settings-open');await t.click(hint(v))}
      const leave=async()=>{await t.press('Escape');await t.press('Escape');assert.equal((await t.read()).owner,'play');await t.page.waitForTimeout(500)}
      await t.press('Escape')
      await choose('never');await t.shot('10-never');await leave();log.never=await strip();assert.equal(log.never.display,'none');await t.shot('10-play-never')
      await choose('always');await t.shot('10-always');await leave();await walkOn();log.always=await strip()
      assert(log.always.walking);assert.equal(log.always.opacity,'1');await t.shot('10-play-always')
      await choose('until')
      const fade=()=>t.page.evaluate(()=>Number(getComputedStyle(document.querySelector('#settings-hints>div')).opacity))
      const first=await fade();await t.page.waitForTimeout(600);const held=await fade();await t.page.waitForTimeout(1100);const gone=await fade()
      log.fade=[first,held,gone];assert.deepEqual(log.fade,[1,1,0])
      await leave();assert.equal((await strip()).opacity,'1');await walkOn();log.until=await strip()
      assert.equal(log.until.opacity,'0');await t.shot('10-play-until')
      await t.press('m');await t.press('m');await t.page.waitForTimeout(500);log.again=await strip();assert.equal(log.again.opacity,'1')
      await choose('always');await t.page.setViewportSize({width:700,height:540});await t.frame()
      assert(await t.page.locator(hint('never')).isDisabled());assert.equal(await t.page.textContent('#settings-settings-menu-hints-note'),'Shown only on a larger screen with a keyboard')
      await t.shot('10-small')
      // Logged, not judged: a headless browser may not give Escape its usual meaning.
      await t.page.setViewportSize({width:960,height:540});await t.page.evaluate(()=>{delete document.documentElement.requestFullscreen;dispatchEvent(new Event('resize'))});await t.frame()
      await t.click(full);await t.page.waitForTimeout(400);const went=await t.page.evaluate(()=>!!document.fullscreenElement)
      await t.press('Escape');await t.page.waitForTimeout(400);log.escape={went,still:await t.page.evaluate(()=>!!document.fullscreenElement),open:(await t.read()).open}
    })
  },
  async 12(visit){
    const home=t=>t.page.evaluate(async()=>{
      walk.freeze()
      if(!await walk.go(57.8,58.1,1.438,.084))throw Error('Arts Quad')
      await walk.streaming.drain();walk.update(0,true);walk.render()
    })
    const only=option('trip')?.split(',').map(Number)
    await visit({},async t=>{
      await t.page.evaluate(()=>{
        window.flights=0
        let was=false
        new MutationObserver(()=>{const now=document.body.classList.contains('flying');if(now&&!was)flights++;was=now}).observe(document.body,{attributes:true,attributeFilter:['class']})
      })
      let n=0,turned=false
      log.trips=[]
      for(const query of ['no-preference','reduce'])for(const choice of ['device','on','off'])for(const way of ['fly','direct']){
        const name='12-'+[query==='reduce'?'reduce':'allow',choice,way].join('-')
        if(only&&!only.includes(++n))continue
        await t.page.emulateMedia({reducedMotion:query})
        await home(t);await t.open('accessibility');await t.click(still(choice))
        await t.click('#settings-tab-gameplay');await t.click(trip(way))
        const less=choice==='on'||choice==='device'&&query==='reduce',note=await t.page.textContent('#settings-settings-menu-travel-note')
        assert.equal(note,way==='direct'?'You arrive without the flight':less?'Reduce motion is on, so you arrive at once':'The camera rises over the city and comes down where you arrive')
        await t.shot(name+'-row')
        await t.press('Escape')
        const before=await t.page.evaluate(()=>[flights,performance.now()])
        await t.click('nav [data-place="1"]')
        const fly=way==='fly'&&!less
        let kept
        if(fly){
          await t.page.waitForFunction(b=>flights>b,before[0])
          await t.page.waitForTimeout(1500);await t.page.screenshot({path:resolve(out,name+'-flight.jpg'),quality:92,type:'jpeg'})
          // A trip under way keeps the mode it began with.
          if(choice==='device'&&!turned){
            turned=true;await t.page.emulateMedia({reducedMotion:'reduce'});await t.page.waitForTimeout(600)
            kept=await t.page.evaluate(()=>[document.body.classList.contains('flying'),document.documentElement.classList.contains('reduce-motion')])
            assert.deepEqual(kept,[true,true])
          }
        }
        await t.page.waitForFunction(()=>walk.ui.read().owner==='play'&&!document.body.classList.contains('flying')&&walk.info().x>200,null,{timeout:120000})
        const r=await t.page.evaluate(b=>{const {x,y,z,yaw,pitch}=walk.info();return {pose:[x,y,z,yaw,pitch],flights:flights-b[0],ms:Math.round(performance.now()-b[1])}},before)
        log.trips.push({query,choice,way,...r,kept})
        console.log(name,JSON.stringify(r))
        await t.page.evaluate(()=>{walk.freeze();walk.update(0,true)})
        await t.world(name,false);await t.world(name,true)
        assert.equal(r.flights,fly?1:0,name)
        for(const [i,v] of [268.4,6.966,-239.2,.534,.069].entries())assert(Math.abs(r.pose[i]-v)<.005,name+' '+r.pose)
      }
      if(!only)assert.deepEqual([log.trips.length,log.trips.filter(r=>r.flights).length],[12,3])
    })
  },
  async 13(visit){
    await visit({},async t=>{
      const choose=async(choice)=>{await t.open('accessibility');await t.click(still(choice));await t.press('Escape');await t.press('Escape');assert.equal((await t.read()).owner,'play')}
      const pickup=async()=>{
        await t.page.evaluate(()=>{
          window.seen=[];window.watching=true
          const look=()=>{const p=document.querySelector('#phonePanel'),b=p.getBoundingClientRect()
            if(!p.hidden&&b.width)seen.push({box:[b.x,b.y,b.width,b.height],moves:p.getAnimations().map(a=>[a.animationName,a.effect.getTiming().duration])})
            if(watching)requestAnimationFrame(look)}
          requestAnimationFrame(look)
        })
        await t.page.keyboard.press('p');await t.page.waitForTimeout(600)
        const r=await t.page.evaluate(()=>{watching=false;return seen})
        await t.press('Escape');assert.equal((await t.read()).owner,'play')
        return {first:r[0].box,rest:r.at(-1).box,moves:r[0].moves,frames:r.length}
      }
      log.phone={}
      for(const query of ['no-preference','reduce'])for(const choice of ['on','off','device']){
        await t.page.emulateMedia({reducedMotion:query});await choose(choice)
        const r=log.phone[query+' '+choice]=await pickup()
        if(choice==='on'||choice==='device'&&query==='reduce'){assert.deepEqual(r.first,r.rest);assert.deepEqual(r.moves,[])}
        else{assert.deepEqual(r.moves,[['pickUp',240]]);assert(r.first[1]>r.rest[1]+100)}
      }
      await t.page.emulateMedia({reducedMotion:'no-preference'})
      // The flash term over one whole cycle, then the pictures at its brightest and darkest.
      const cycle=()=>t.page.evaluate(()=>{let most=0;for(let i=0;i<=22521;i++){walk.atmosphere.set({...walk.waterloo.value,storm:true},i/1000);most=Math.max(most,walk.atmosphere.air.flash.value)};return most})
      const storm=(name,at)=>t.page.evaluate(at=>walk.atmosphere.set({...walk.waterloo.value,storm:true},at),at).then(()=>t.world(name,false))
      // The game's own loop through a flash, with the storm held in the weather
      // service. Each drawn frame is compared with the same moment drawn
      // without a storm, so passers-by do not count and only light can differ.
      const loop=start=>t.page.evaluate(start=>{
        walk.environmentQA.capture({storm:true},[]);walk.p.elapsed=start;walk.update(0,true)
        const from=walk.renderer.domElement,copy=document.createElement('canvas');copy.width=from.width;copy.height=from.height
        const pen=copy.getContext('2d',{willReadFrequently:true}),flags=[],mean=[],most=[]
        const draw=()=>{walk.render();pen.drawImage(from,0,0);return pen.getImageData(0,0,copy.width,copy.height).data}
        for(let i=0;i<72;i++){
          walk.update(1/60)
          const seen=draw(),now=walk.waterloo.value
          flags.push(walk.atmosphere.air.flash.value)
          walk.atmosphere.set({...now,storm:false},walk.p.elapsed,walk.p)
          const calm=draw()
          walk.atmosphere.set(now,walk.p.elapsed,walk.p)
          let sum=0,far=0
          for(let k=0;k<seen.length;k++){const d=Math.abs(seen[k]-calm[k]);sum+=d;far=Math.max(far,d)}
          mean.push(sum/seen.length);most.push(far)
        }
        return {storm:walk.waterloo.value.storm,flags,flag:Math.max(...flags),lit:flags.filter(f=>f>.001).length,most:Math.max(...most),mean:Math.max(...mean),each:mean.map(v=>+v.toFixed(3))}
      },start)
      log.storm={}
      for(const [i,[query,choice]] of [['no-preference','on'],['no-preference','off'],['reduce','device'],['reduce','off']].entries()){
        const name=query+' '+choice,less=choice!=='off'
        await t.page.emulateMedia({reducedMotion:query});await choose(choice)
        const most=await cycle()
        if(i<2){
          await storm('13-'+choice+'-peak',0);await storm('13-'+choice+'-dark',11.26)
          log['picture '+choice]=await t.differ('13-'+choice+'-peak','13-'+choice+'-dark')
        }
        log.storm[name]={most}
        if(less)assert.equal(most,0);else assert(Math.abs(most-.132)<.001)
      }
      assert(log['picture on'].most<=1&&log['picture on'].count<50,'A flash is in the picture')
      assert(log['picture off'].most>5&&log['picture off'].count>1e5,'The comparison cannot see a flash')
      // Turning motion down while a flash is lit puts it out at once.
      await t.page.emulateMedia({reducedMotion:'no-preference'})
      await t.open('accessibility')
      await t.page.evaluate(()=>walk.atmosphere.set({...walk.waterloo.value,storm:true},0))
      const lit=await t.page.evaluate(()=>walk.atmosphere.air.flash.value)
      await t.click(still('on'));log.out=[lit,await t.page.evaluate(()=>walk.atmosphere.air.flash.value)]
      assert(lit>.13);assert.equal(log.out[1],0)
      await t.press('Escape');await t.press('Escape')
      await t.page.evaluate(()=>walk.update(0,true))
      const period=2*Math.PI/.279
      log.loop={on:await loop(period-.6)}
      await choose('off');log.loop.off=await loop(2*period-.6)
      const {on,off}=log.loop
      assert(on.storm&&off.storm,'No storm');assert.equal(on.flag,0);assert(off.flag>.13)
      // Two drawings of one moment differ a little by themselves. The frames of
      // the second run without a flash show how much.
      const rest=log.loop.rest=Math.max(...off.each.filter((_,i)=>off.flags[i]<1e-6))
      assert(off.lit>20&&off.mean>1&&rest<.02,'The comparison cannot see a flash');assert(on.mean<2*rest,'A flash is in the picture')
    })
  },
  async 14(visit){
    const undo='#settings-undo',reset='#settings-reset'
    await visit({},async t=>{
      const mix=()=>t.page.evaluate(()=>walk.mixQA.levels().committed)
      const values=async()=>(await t.read()).values
      const writes=()=>t.page.evaluate(()=>writes.splice(0))
      const shown=()=>t.page.locator(undo).isVisible(),off=()=>t.page.locator(reset).isDisabled()
      await t.page.evaluate(()=>{window.writes=[];const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){writes.push(k);return set.call(this,k,v)}})
      await t.open('audio');assert(await off())
      await t.page.locator(level('master')).evaluate(n=>{n.focus();n.value=40;n.dispatchEvent(new Event('input',{bubbles:true}))})
      await t.click(level('radio')+'-mute')
      await t.click('#settings-tab-accessibility');await t.click(toggles('speech'));await t.click('#settings-tab-graphics');await t.click(scale(125))
      await t.click('#settings-tab-audio')
      let m=await mix();assert.equal(m.master.percent,40);assert.equal(m.radio.muted,true)
      const others=async()=>{const v=await values();return [v['subtitles-and-captions.speech'],v['settings-menu.resolution']]}
      await writes();await t.page.locator(reset).scrollIntoViewIfNeeded();await t.shot('14-audio-before')
      // A second press in the same place finds no Undo under it.
      const box=await t.page.locator(reset).boundingBox()
      await t.page.mouse.dblclick(box.x+box.width-4,box.y+box.height/2);await t.frame()
      m=await mix();assert.deepEqual(m.master,{percent:100,muted:false});assert.deepEqual(m.radio,{percent:100,muted:false})
      assert.deepEqual(await others(),[false,'125']);assert.deepEqual(await writes(),['waterloo.thing.1.audio-mix-and-priorities'])
      assert(await shown()&&await off());await t.shot('14-audio-undo')
      await t.click(undo);m=await mix()
      assert.equal(m.master.percent,40);assert.equal(m.radio.muted,true);assert.deepEqual(await others(),[false,'125'])
      assert.deepEqual(await writes(),['waterloo.thing.1.audio-mix-and-priorities'])
      assert(!await shown()&&!await off());assert.equal((await t.read()).focus,'settings-reset')
      // By keys: a held Enter does not run on into Undo.
      await t.page.keyboard.down('Enter');await t.page.keyboard.down('Enter');await t.page.keyboard.down('Enter');await t.page.keyboard.up('Enter');await t.frame()
      assert(await shown());assert.equal((await mix()).master.percent,100)
      await t.click('#settings-tab-display');assert(!await shown());await t.click('#settings-tab-audio');assert(!await shown());assert(await off())
      // Disabled with nothing to change: a press writes nothing.
      await writes();const at=await t.page.locator(reset).boundingBox()
      await t.page.mouse.click(at.x+20,at.y+at.height/2);await t.frame();assert.deepEqual(await writes(),[])
      // A change in the section, and leaving the screen, end the offer.
      await t.click(level('music')+'-less');await t.click(reset);assert(await shown());assert.equal((await t.read()).focus,'settings-undo')
      await t.click(level('speech')+'-less');assert(!await shown());assert.equal((await mix()).music.percent,100)
      await t.click(reset);assert(await shown());await t.press('Escape');await t.click('#settings-open');assert(!await shown())
      // Accessibility has four rows with three owners.
      await t.click('#settings-tab-accessibility');await t.click(toggles('sounds'));await t.page.focus(size);await t.press('End');await t.click(still('on'))
      const mine=await values();await writes()
      await t.page.locator(reset).scrollIntoViewIfNeeded();await t.shot('14-accessibility-before')
      await t.click(reset)
      let v=await values()
      assert.deepEqual(['subtitles-and-captions.speech','subtitles-and-captions.sounds','settings-menu.subtitle-size','settings-menu.reduce-motion'].map(k=>v[k]),[true,true,1,'device'])
      assert.equal(v['settings-menu.resolution'],'125')
      const first=await writes();assert.equal(first.length,3);assert.equal(new Set(first).size,3)
      await t.shot('14-accessibility-undo');await t.click(undo);assert.deepEqual(await values(),mine)
      const second=await writes();assert.equal(second.length,3);assert.equal(new Set(second).size,3)
      // Graphics draws the world once for each press.
      await t.click('#settings-tab-graphics')
      const count=()=>t.page.evaluate(()=>[walk.settingsQA.renders().count,walk.renderer.domElement.width])
      const [n]=await count()
      await t.click(reset);assert.deepEqual(await count(),[n+1,960]);await t.shot('14-graphics-undo');await t.click(undo);assert.deepEqual(await count(),[n+2,1200])
      // Full screen is not a forgotten preference.
      await t.click('#settings-tab-display');assert(await off())
      await t.click(full);await t.page.waitForFunction(()=>document.fullscreenElement);await t.frame();assert(await off())
      await t.click(hint('never'));await t.click(reset);assert.equal((await values())['settings-menu.hints'],'until')
      assert(await t.page.evaluate(()=>!!document.fullscreenElement));await t.click(undo);assert.equal((await values())['settings-menu.hints'],'never')
      await t.page.evaluate(()=>document.exitFullscreen());await t.frame();await t.shot('14-display')
      await t.click('#settings-tab-gameplay');assert(await off());await t.click(trip('direct'));await t.click(reset)
      assert.equal((await values())['settings-menu.travel'],'fly');await t.shot('14-gameplay-undo');await t.click(undo);assert.equal((await values())['settings-menu.travel'],'direct')
      await t.click('#settings-tab-controls');assert(await off());await t.shot('14-controls')
      await t.click('#settings-tab-language');assert(await off());await t.click('#settings-settings-menu-language-fr-ca')
      await t.shot('14-language-french');await t.click(reset);assert.equal((await t.read()).lang,'en-CA');await t.click(undo);assert.equal((await t.read()).lang,'fr-CA')
      const kept=await values();assert.equal(kept['settings-menu.reduce-motion'],'on')
      // Everything is still there after a reload, including the calmer flash.
      await t.page.reload({waitUntil:'commit'});await t.ready();assert.deepEqual(await values(),kept)
      assert(await t.page.evaluate(()=>document.documentElement.classList.contains('reduce-motion')))
      // Less motion holds while the features are stopped.
      log.stopped=await t.page.evaluate(async()=>{walk.things.stop();const held=document.documentElement.classList.contains('reduce-motion');await walk.things.restart();walk.update(0,true);return [held,document.documentElement.classList.contains('reduce-motion')]})
      assert.deepEqual(log.stopped,[true,true])
    })
    for(const [width,height] of [[320,480],[480,320]])await visit({width,height,touch:true},async t=>{
      const moving=()=>t.page.evaluate(()=>document.querySelector('#settings-phone i').getAnimations().length)
      await t.open('gameplay');await t.click(trip('direct'));await t.click(reset);await t.shot('14-'+width+'-gameplay')
      await t.click('#settings-tab-accessibility');await t.click(still('on'));assert.equal(await moving(),0)
      const seen=()=>t.page.evaluate(()=>{const a=document.querySelector('#settings-phone').getBoundingClientRect(),b=document.querySelector('#settings-panel-accessibility').getBoundingClientRect();return a.top>=b.top&&a.bottom<=b.bottom})
      assert(await seen(),'The phone is out of sight');await t.shot('14-'+width+'-motion')
      await t.page.evaluate(()=>{window.moved=0;document.querySelector('#settings-phone i').addEventListener('animationstart',()=>moved++)})
      await t.click(still('off'));await t.page.waitForTimeout(400);assert.equal(await t.page.evaluate(()=>moved),1)
      await t.click(reset);await t.shot('14-'+width+'-undo')
      const small=await t.page.evaluate(()=>[...document.querySelectorAll('#settings-page :is(button,input)')].filter(n=>!n.disabled&&n.getClientRects().length)
        .map(n=>[n.id,n.getBoundingClientRect()]).filter(([,b])=>b.width<44||b.height<44).map(([id])=>id))
      assert.deepEqual(small,[]);await t.click(undo);assert.equal((await t.read()).values['settings-menu.reduce-motion'],'off')
    })
  },
  async 15(visit){
    await visit({},async t=>{
      const id=n=>'#settings-fixture-'+n
      const register=()=>t.page.evaluate(()=>{
        const label={key:'shell.help.run',args:{}},base={section:'gameplay',label}
        window.applied=[];window.ran=0;window.shut=0
        const apply=n=>v=>applied.push([n,v]),choices=[...'abcdef'].map(value=>({value,label:{literal:value.toUpperCase()}}))
        window.fixture=[
          {...base,id:'fixture.toggle',order:1,type:'toggle',default:false,apply:apply('toggle')},
          {...base,id:'fixture.choice',order:2,type:'choice',default:'a',choices,apply:apply('choice')},
          {...base,id:'fixture.range',order:3,type:'range',min:0,max:10,step:1,default:5,apply:apply('range')},
          {...base,id:'fixture.action',order:90,type:'action',run(){ran++;return new Promise((yes,no)=>{window.answer={yes,no}})}},
          {...base,id:'fixture.page',order:91,type:'page',page(mount){const b=document.createElement('button');b.id='fixture-inside';b.textContent='Inside';mount.append(b);return ()=>{shut++}}},
          {...base,id:'fixture.reload',order:92,type:'toggle',default:false,effect:'reload',apply:apply('reload')}]
        window.lease=walk.settingsQA.register('fixture',fixture)
      })
      const where=()=>t.page.evaluate(()=>{const p=document.querySelector('#settings-panel-gameplay');return {focus:document.activeElement.id,scroll:p.scrollTop,y:document.activeElement.getBoundingClientRect().y,
        rows:[...p.querySelectorAll('.settings-row')].map(n=>n.querySelector('[id^=settings-]').id),fill:p.scrollHeight}})
      await t.open('gameplay');await t.press('Tab')
      const before=await where();assert.equal(before.focus,'settings-settings-menu-travel-fly')
      await register();await t.frame()
      const after=await where()
      log.arrival=[before,after]
      assert.equal(after.focus,before.focus);assert(after.y-before.y+after.scroll-before.scroll<=after.fill)
      assert.deepEqual(after.rows,['toggle','choice-label','range-label'].map(n=>'settings-fixture-'+n).concat(before.rows,['action','page','reload'].map(n=>'settings-fixture-'+n)))
      assert.deepEqual(await t.page.evaluate(()=>applied),[])
      await t.shot('15-arrived')
      await t.click(id('toggle'));await t.click(id('choice-f'));await t.page.focus(id('range'));await t.press('ArrowRight');await t.press('ArrowRight')
      // An action runs once at a time, and its late failure says so only in the same opening.
      await t.click(id('action'));await t.click(id('action'));assert.equal(await t.page.evaluate(()=>ran),1)
      await t.page.evaluate(()=>answer.no(Error('Injected settings fault: action')));await t.frame()
      assert.equal(await t.page.textContent(id('action-failed')),'Could not change this setting')
      await t.click(id('action'));assert.equal(await t.page.evaluate(()=>ran),2);assert.equal(await t.page.textContent(id('action-failed')),'')
      await t.click(id('page'));let r=await t.read();assert.equal(r.page,'fixture.page');assert.equal(r.focus,'fixture-inside');await t.shot('15-page')
      await t.press('Escape');assert.equal((await t.read()).focus,'settings-fixture-page');assert.equal(await t.page.evaluate(()=>shut),1)
      await t.press('Escape');await t.page.evaluate(()=>answer.no(Error('Injected settings fault: late')));await t.click('#settings-open')
      assert.equal(await t.page.textContent(id('action-failed')),'')
      assert.equal(await t.page.locator('#settings-reload').isVisible(),false)
      await t.click(id('reload'));await t.page.locator('#settings-reload').scrollIntoViewIfNeeded();await t.shot('15-reload')
      assert.equal(await t.page.textContent(id('reload-later')),'Takes effect after a reload');assert.equal(await t.page.locator('#settings-reload').count(),1)
      assert(await t.page.locator('#settings-reload').isVisible())
      await t.click(id('reload'));assert.equal(await t.page.locator('#settings-reload').isVisible(),false);await t.click(id('reload'))
      await t.click('#settings-tab-display');assert.equal(await t.page.locator('#settings-reload').isVisible(),false);await t.click('#settings-tab-gameplay')
      assert.deepEqual(await t.page.evaluate(()=>applied),[['toggle',true],['choice','f'],['range',6],['range',7]])
      const saved=await t.storage(own)
      assert.deepEqual(JSON.parse(saved).data.values,{'fixture.toggle':true,'fixture.choice':'f','fixture.range':7,'fixture.reload':true})
      // The owner leaves while its page is open, then while a row before others has focus.
      await t.click(id('page'));await t.page.evaluate(()=>lease.remove());await t.frame()
      r=await t.read();assert.equal(r.page,null);assert.equal(await t.page.evaluate(()=>shut),2);assert.equal(r.focus,'settings-settings-menu-away')
      assert.equal(await t.storage(own),saved);await t.shot('15-left')
      await register();await t.frame()
      assert.deepEqual(await t.page.evaluate(()=>applied),[['toggle',true],['choice','f'],['range',7]])
      r=await t.read();assert.deepEqual(['toggle','choice','range','reload'].map(n=>r.values['fixture.'+n]),[true,'f',7,true]);assert.deepEqual(r.waiting,['fixture.reload'])
      await t.page.focus(id('choice-f'));await t.page.evaluate(()=>lease.remove());await t.frame()
      assert.equal((await t.read()).focus,'settings-settings-menu-travel-fly');assert.equal(await t.storage(own),saved)
      // Leaving during a drag cancels it. An arrival above a scrolled view leaves that view in place.
      await register();await t.page.locator(id('range')).scrollIntoViewIfNeeded();const b=await t.page.locator(id('range')).boundingBox()
      await t.page.mouse.move(b.x+8,b.y+22);await t.page.mouse.down();await t.frame();assert.equal((await t.read()).previews['fixture.range'],0)
      await t.page.evaluate(()=>lease.remove());await t.page.mouse.up();await t.frame();assert.equal(await t.storage(own),saved);assert.deepEqual((await t.read()).previews,{})
      await register();await t.page.evaluate(()=>{document.querySelector('#settings-panel-gameplay').scrollTop=250});await t.frame();await t.frame()
      const top=()=>t.page.evaluate(()=>{const p=document.querySelector('#settings-panel-gameplay').getBoundingClientRect();const n=[...document.querySelectorAll('#settings-panel-gameplay .settings-row')].find(n=>n.getBoundingClientRect().bottom>p.top+1);return [n.querySelector('[id^=settings-]').id,n.getBoundingClientRect().top-p.top]})
      const seen=await top()
      await t.page.evaluate(()=>{window.extra=walk.settingsQA.register('early',[{id:'early.row',section:'gameplay',order:0,type:'toggle',default:false,label:{key:'shell.help.run',args:{}},apply(){}}])});await t.frame()
      log.kept=[seen,await top()];assert.deepEqual(log.kept[0][0],log.kept[1][0]);assert(Math.abs(log.kept[0][1]-log.kept[1][1])<1)
      await t.page.evaluate(()=>{extra.remove();lease.remove()})
      const refused=await t.page.evaluate(()=>{
        const [toggle,choice,range]=fixture,good={...toggle,id:'fixture.good'},source={read:()=>false,commit:()=>'changed',subscribe:()=>()=>{},record:'fixture'}
        window.lease=walk.settingsQA.register('fixture',[toggle])
        return [toggle,{...choice,choices:[...choice.choices,{value:'g',label:choice.label}]},{...range,min:10},{...toggle,id:'fixture.both',source}].map(bad=>{
          let threw=false
          try{walk.settingsQA.register('fixture',[good,bad])}catch{threw=true}
          return [threw,document.querySelectorAll('[id^=settings-fixture-]:is(button,input)').length]})
      })
      assert.deepEqual(refused,Array(4).fill([true,1]))
      t.errors.splice(0,t.errors.length,...t.errors.filter(e=>!/Injected settings fault/.test(e)))
    })
  },
  async 16(visit){
    const first='Not saved on this device. Your choices last until you close the game.'
    const second='Older settings could not be read. Defaults are in use, and changes last until you close the game.'
    const line=t=>t.page.evaluate(()=>{const n=document.querySelector('#settings-status');return n.getClientRects().length?n.textContent:null})
    const travel=async t=>(await t.read()).values['settings-menu.travel']
    const clean=async t=>assert.deepEqual((await t.page.evaluate(()=>walk.settingsQA.image())).rows.filter(r=>r.id==='settings-menu'),[])
    const again=async t=>{await t.page.reload({waitUntil:'commit'});await t.ready();await t.open('gameplay')}
    const only=option('state')?.split(',')
    const block=(t,read)=>t.page.evaluate(([key,read])=>{
      const {setItem,getItem}=Storage.prototype
      window.mend=()=>{Storage.prototype.setItem=setItem;Storage.prototype.getItem=getItem}
      Storage.prototype.setItem=function(k,v){if(k===key)throw Error('Full');return setItem.call(this,k,v)}
      if(read)Storage.prototype.getItem=function(k){if(k===key)throw Error('Denied');return getItem.call(this,k)}
    },[own,read])
    for(const state of ['pending','unavailable'])if(!only||only.includes(state))await visit({},async t=>{
      await t.open('gameplay');assert.equal(await line(t),null)
      await block(t,state==='unavailable');await t.click(trip('direct'))
      assert.equal(await line(t),first);assert.equal(await travel(t),'direct');assert.equal((await t.page.evaluate(()=>walk.settingsQA.storage()))['settings-menu'],state)
      await t.shot('16-'+state);await clean(t)
      // The line belongs to the owners in view.
      await t.click('#settings-tab-language');assert.equal(await line(t),null);await t.click('#settings-tab-gameplay')
      await t.page.evaluate(()=>mend());await t.click(trip('fly'));assert.equal(await line(t),null);await t.click(trip('direct'))
      await again(t);assert.equal(await travel(t),'direct');assert.equal(await line(t),null);await t.shot('16-'+state+'-mended')
      if(state!=='pending')return
      // Reload now stays while the choice cannot be saved, and goes once it can.
      const fixture=()=>t.page.evaluate(()=>{window.applied=[];walk.settingsQA.register('fixture',[{id:'fixture.reload',section:'gameplay',order:30,type:'toggle',default:false,effect:'reload',label:{key:'shell.help.run',args:{}},apply(v){applied.push(v)}}])})
      await fixture();await block(t);await t.click('#settings-fixture-reload');await t.page.evaluate(()=>{window.here=true})
      await t.click('#settings-reload');await t.page.waitForTimeout(1500)
      assert.equal(await t.page.evaluate(()=>window.here),true);assert.equal(await line(t),first);await t.shot('16-reload-held')
      await t.page.evaluate(()=>mend());await t.page.click('#settings-reload',{noWaitAfter:true})
      await t.page.waitForFunction(()=>!window.here,null,{timeout:60000});await t.ready()
      await fixture();assert.deepEqual(await t.page.evaluate(()=>applied),[true]);await t.open('gameplay')
      assert.deepEqual((await t.read()).waiting,[]);assert.equal(await t.page.locator('#settings-reload').isVisible(),false);await t.shot('16-reload-done')
    })
    if(!only||only.includes('conflict'))await visit({},async t=>{
      const other=JSON.stringify({version:1,data:{values:{'settings-menu.travel':'fly','settings-menu.hints':'never'}}})
      await t.open('gameplay');await t.click(trip('direct'));assert.equal(await line(t),null)
      await t.page.evaluate(([k,v])=>localStorage.setItem(k,v),[own,other])
      await t.click('#settings-tab-display');await t.click(hint('always'))
      assert.equal(await line(t),first);assert.equal((await t.read()).values['settings-menu.hints'],'always');assert.equal(await t.storage(own),other)
      await t.shot('16-conflict');await clean(t)
      // It stays through a restart of the features, with the values in use.
      await t.press('Escape');await t.press('Escape')
      await t.page.evaluate(async()=>{walk.things.stop();await walk.things.restart();walk.update(0,true)})
      await t.open('gameplay');assert.equal(await line(t),first);assert.equal(await travel(t),'direct');assert.equal(await t.storage(own),other)
      await again(t);assert.equal(await line(t),null);assert.equal(await travel(t),'fly');assert.equal((await t.read()).values['settings-menu.hints'],'never')
      assert.equal(await t.storage(own),other)
    })
    for(const [state,bytes] of [['corrupt','{'],['newer',JSON.stringify({version:9,data:{values:{'settings-menu.travel':'direct'}}})]])if(!only||only.includes(state))await visit({},async t=>{
      await t.page.evaluate(([k,v])=>localStorage.setItem(k,v),[own,bytes]);await again(t)
      // The page that wrote the bytes had no record of its own to put over them.
      assert.equal(await t.storage(own),bytes);assert.equal(await line(t),second);assert.equal(await travel(t),'fly')
      await t.click(trip('direct'));assert.equal(await travel(t),'direct');assert.equal(await line(t),second);assert.equal(await t.storage(own),bytes)
      await t.shot('16-'+state);await clean(t)
      await t.press('Escape');await t.press('Escape')
      await t.page.evaluate(async()=>{walk.things.stop();await walk.things.restart();walk.update(0,true)})
      await t.open('gameplay');assert.equal(await travel(t),'direct');assert.equal(await line(t),second);assert.equal(await t.storage(own),bytes)
    })
  },
  async 17(visit){
    const part=option('part')
    if(!part||part==='mount')await visit({},async t=>{
      const box=(id,css)=>t.page.evaluate(([id,css])=>{const n=document.createElement('div');n.id=id;n.style.cssText='position:fixed;z-index:60;background:#1c2928;'+css;document.body.append(n)},[id,css])
      await t.page.evaluate(async()=>{walk.things.stop();walk.settingsQA.display(false);await walk.things.restart()})
      await box('host','inset:12px 40px')
      await t.page.evaluate(()=>{window.left=0;window.mounted=walk.settingsQA.mount(document.querySelector('#host'),()=>{left++})})
      let r=await t.read()
      assert(r.mounted&&r.open&&!r.map);assert.equal(r.tabs.length,7);assert.equal(r.focus,'settings-tab-'+r.section)
      assert.equal(await t.page.locator('#settings-world').count(),0)
      const labels=[]
      for(const id of order){await t.click('#settings-tab-'+id);assert.equal((await t.read()).section,id);await t.shot('17-mount-'+id);labels.push(await t.page.locator('#settings-panel-'+id).isVisible())}
      assert.deepEqual(labels,Array(7).fill(true))
      await t.click('#settings-tab-graphics');assert.match(await t.page.textContent('#settings-panel-graphics'),/^Nothing to set here yet/)
      const second=()=>t.page.evaluate(()=>{const n=document.createElement('div');document.body.append(n);const threw=[];for(const f of [()=>walk.settingsQA.mount(n),()=>walk.settingsQA.mountOptions(n,['settings-menu.reduce-motion'])])try{f();threw.push('')}catch(e){threw.push(e.message)}const empty=!n.childElementCount;n.remove();return [threw,empty]})
      assert.deepEqual(await second(),[['Settings already open','Settings already open'],true])
      // The first still works, by keys as well, and nothing pressed in it reaches the street.
      const pose=r.pose
      await t.click('#settings-tab-gameplay');await t.press('Tab');await t.press('ArrowRight');assert.equal((await t.read()).values['settings-menu.travel'],'direct')
      await t.click('#settings-tab-gameplay');await t.press('ArrowDown');assert.equal((await t.read()).section,'accessibility');await t.press('ArrowUp')
      await t.page.focus('#settings-back');for(const key of ['w','ArrowUp',' '])if(key!==' ')await t.page.keyboard.down(key)
      await t.page.evaluate(()=>{for(let i=0;i<30;i++)walk.update(1/60)});for(const key of ['w','ArrowUp'])await t.page.keyboard.up(key)
      r=await t.read();assert(!r.map)
      // The street runs on here, so the standing height may settle by a hair.
      for(const [i,v] of pose.entries())assert(Math.abs(r.pose[i]-v)<=(i===1?.001:0),'The street moved')
      await t.click('#settings-tab-controls');await t.click('#settings-settings-menu-controls');await t.press('Escape');assert.equal((await t.read()).page,null);assert.equal(await t.page.evaluate(()=>left),0)
      await t.press('Escape');assert.equal(await t.page.evaluate(()=>left),1);await t.click('#settings-back');assert.equal(await t.page.evaluate(()=>left),2);assert((await t.read()).open)
      // Then the picture arrives.
      await t.click('#settings-tab-graphics');await t.page.evaluate(()=>walk.settingsQA.display(true));await t.frame()
      assert.equal(await t.page.locator('#settings-world-view').isVisible(),true);await t.click(scale(125));await t.shot('17-mount-picture')
      assert.deepEqual(await t.page.evaluate(()=>[walk.renderer.domElement.width,walk.settingsQA.renders().count]),[1200,2])
      await t.click(scale(100))
      await t.page.evaluate(()=>{mounted.remove();mounted.remove()});r=await t.read()
      assert(!r.open&&!r.mounted);assert.equal(await t.page.evaluate(()=>document.querySelector('#host').childElementCount),0)
      await t.page.evaluate(()=>document.querySelector('#host').remove());await t.page.evaluate(()=>walk.update(0,true))
      await t.open('accessibility');r=await t.read();assert.deepEqual(r.dialogs,['settings-page']);assert.deepEqual(r.card,[40,12,880,516]);await t.shot('17-map-again');await t.press('Escape');await t.press('Escape')
      // One row alone.
      await box('host','left:300px;top:150px;width:360px')
      await t.page.evaluate(()=>{window.mounted=walk.settingsQA.mountOptions(document.querySelector('#host'),['settings-menu.reduce-motion'])});await t.frame()
      assert.deepEqual(await t.page.evaluate(()=>[...document.querySelectorAll('#settings-page .settings-row')].filter(n=>n.getClientRects().length).map(n=>n.querySelector('[role=radiogroup]').id)),['settings-settings-menu-reduce-motion'])
      assert.deepEqual(await t.page.evaluate(()=>['settings-tabs','settings-back','settings-reset','settings-heading'].map(id=>!!document.getElementById(id).getClientRects().length)),[false,false,false,false])
      await t.shot('17-alone');await t.click(still('on'));await t.shot('17-alone-on')
      assert.equal(JSON.parse(await t.storage(own)).data.values['settings-menu.reduce-motion'],'on')
      await t.page.evaluate(()=>mounted.remove());await t.page.evaluate(()=>document.querySelector('#host').remove())
      await t.open('accessibility')
      assert.deepEqual(await t.page.evaluate(()=>[...document.querySelectorAll('#settings-panel-accessibility .settings-row')].map(n=>n.querySelector('[id^=settings-]').id)),
        ['settings-subtitles-and-captions-speech','settings-subtitles-and-captions-sounds','settings-settings-menu-text-size-label','settings-settings-menu-subtitle-size-label','settings-subtitles-and-captions-recent','settings-settings-menu-reduce-motion-label','settings-settings-menu-solid'])
      assert.equal(await t.page.getAttribute(still('on'),'aria-checked'),'true')
    })
    if(!part||part==='text')for(const [width,height,touch] of [[960,540,false],[320,480,true],[480,320,true]])if(!option('size')||Number(option('size'))===width)await visit({width,height,touch},async t=>{
      await t.page.evaluate(k=>localStorage.setItem(k,JSON.stringify({version:1,data:{locale:'fr-CA',text:2,subtitle:1}})),record)
      await t.page.reload({waitUntil:'commit'});await t.ready();await t.open()
      assert.equal(await t.page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--ui-text').trim()),'2')
      const faults=log['text-'+width]={}
      const inspect=()=>t.page.evaluate(()=>{
        const cut=[],wide=[],page=document.querySelector('#settings-page'),walker=document.createTreeWalker(page,NodeFilter.SHOW_TEXT)
        while(walker.nextNode()){
          const node=walker.currentNode,parent=node.parentElement
          if(!parent.getClientRects().length||getComputedStyle(parent).visibility==='hidden')continue
          for(const m of node.data.matchAll(/[^\s-]+-?/g)){
            const r=document.createRange();r.setStart(node,m.index);r.setEnd(node,m.index+m[0].length)
            const rects=[...r.getClientRects()].filter(b=>b.width)
            if(new Set(rects.map(b=>Math.round(b.top))).size>1)cut.push(m[0])
            const box=page.querySelector('#settings-card').getBoundingClientRect()
            if(!parent.closest('#settings-tabs')&&rects.some(b=>b.left<box.left-1||b.right>box.right+1))cut.push('outside '+m[0])
          }
        }
        for(const n of page.querySelectorAll('*'))if(n.id!=='settings-tabs'&&n.clientWidth&&n.scrollWidth>n.clientWidth)wide.push([n.id||n.className||n.tagName,n.scrollWidth,n.clientWidth])
        return {cut,wide}
      })
      const reach=async selector=>{
        await t.page.locator(selector).scrollIntoViewIfNeeded();await t.frame()
        return t.page.evaluate(s=>{const n=document.querySelector(s),b=n.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+Math.min(b.height,innerHeight)/2);return b.height>=44&&b.width>=44&&b.top>=0&&b.left>=0&&b.right<=innerWidth&&b.bottom<=innerHeight&&(n===hit||n.contains(hit))},selector)
      }
      for(const id of order){
        await t.click('#settings-tab-'+id);await t.shot('17-'+width+'-'+id)
        const got=await inspect(),room=await t.page.evaluate(id=>document.querySelector('#settings-panel-'+id).clientHeight,id)
        if(id==='graphics')for(const n of ['balanced','performance'])await t.click(grade(n)).then(async()=>{const more=await inspect();got.cut.push(...more.cut);got.wide.push(...more.wide)})
        if(id==='graphics')await t.click(scale(125)).then(async()=>{const more=await inspect();got.cut.push(...more.cut);got.wide.push(...more.wide)})
        faults[id]={...got,room,reset:await reach('#settings-reset')};await t.shot('17-'+width+'-'+id+'-end');faults[id].back=await reach('#settings-back')
        const inner={controls:'#settings-settings-menu-controls',accessibility:'#settings-subtitles-and-captions-recent'}[id]
        if(inner){await t.click(inner);await t.shot('17-'+width+'-'+id+'-page');faults[id+'-page']={...await inspect(),room:1,reset:true,back:await reach('#settings-back')};await t.click('#settings-back')}
      }
      const bad=Object.entries(faults).filter(([,f])=>f.cut.length||f.wide.length||!f.reset||!f.back||f.room<1)
      assert.deepEqual(bad,[],JSON.stringify(bad))
      // A turn keeps the section, the focus and the first row in view.
      if(!touch)return
      await t.click('#settings-tab-accessibility');await t.page.focus(still('device'))
      const first=()=>t.page.evaluate(()=>{const p=document.querySelector('#settings-panel-accessibility').getBoundingClientRect();return [document.activeElement.id,[...document.querySelectorAll('#settings-panel-accessibility .settings-row')].findIndex(n=>n.getBoundingClientRect().bottom>p.top+1)]})
      for(const row of [1,3]){
        await t.page.evaluate(i=>{const p=document.querySelector('#settings-panel-accessibility'),n=p.querySelectorAll('.settings-row')[i];p.scrollTop+=n.getBoundingClientRect().top-p.getBoundingClientRect().top},row);await t.frame();await t.frame()
        const was=await first();await t.page.setViewportSize({width:height,height:width});await t.frame();const now=await first();await t.shot('17-'+width+'-turned-'+row)
        await t.page.setViewportSize({width,height});await t.frame();const back=await first()
        ;(log['turn-'+width]??=[]).push([was,now,back]);assert.equal(was[1],row);assert.deepEqual(now,was);assert.deepEqual(back,was)
      }
    })
  },
  // --plain measures the scene alone, for a private copy without this feature.
  async 18(visit){
    const plain=process.argv.includes('--plain')
    await visit({},async t=>{
      const scene=()=>t.page.evaluate(()=>{walk.update(0,true);walk.render();const {calls,triangles}=walk.renderer.info.render;return {calls,triangles}})
      const memory=async()=>{
        for(let i=0;i<2;i++)await t.cdp.send('HeapProfiler.collectGarbage')
        const dom=await t.cdp.send('Memory.getDOMCounters'),gpu=await t.page.evaluate(()=>({...walk.renderer.info.memory}))
        return {listeners:dom.jsEventListeners,nodes:dom.nodes,geometries:gpu.geometries,textures:gpu.textures}
      }
      log.scene=[];for(let i=0;i<5;i++)log.scene.push(await scene())
      if(plain)return
      await t.world('18-start',false);await t.world('18-start',true)
      await t.page.evaluate(()=>{window.slow=[];new PerformanceObserver(l=>{for(const e of l.getEntries())if(['keydown','click'].includes(e.name))slow.push(e.processingEnd-e.processingStart)}).observe({type:'event',durationThreshold:16})})
      // Each step is one input task with the layout it asks for. A world picture
      // is drawn after the press, so it is not in these times.
      const pass=()=>t.page.evaluate(async()=>{
        const times=[],step=async(name,fn)=>{const at=performance.now();fn();document.querySelector('#settings-card').getBoundingClientRect();times.push([name,performance.now()-at]);await new Promise(r=>requestAnimationFrame(r))}
        const q=s=>document.querySelector(s)
        if(q('#overlay').hidden)q('#map').click()
        await step('open',()=>q('#settings-open').click())
        for(const tab of document.querySelectorAll('#settings-tabs button'))await step(tab.id.slice(13),()=>tab.click())
        await step('close',()=>q('#settings-back').click())
        q('#resume').click()
        return times
      })
      const times=[...await pass()];await t.frame();const early=await memory()
      for(let i=1;i<50;i++)times.push(...await pass())
      await t.frame();const late=await memory()
      const sorted=times.map(r=>r[1]).sort((a,b)=>a-b),at=f=>+sorted[Math.min(sorted.length-1,Math.floor(sorted.length*f))].toFixed(2)
      log.times={n:sorted.length,median:at(.5),p95:at(.95),most:at(1)}
      log.each=Object.fromEntries([...new Set(times.map(r=>r[0]))].map(n=>{const v=times.filter(r=>r[0]===n).map(r=>r[1]).sort((a,b)=>a-b);return [n,[+v[v.length>>1].toFixed(2),+v.at(-1).toFixed(2)]]}))
      log.memory={early,late};log.closed=await scene()
      // The same by real keys, as the browser itself times them. Quicker ones are not listed.
      for(let i=0;i<8;i++){await t.open();await t.press('Home');for(let k=0;k<6;k++)await t.press('ArrowDown');await t.press('Escape');await t.press('Escape')}
      log.real=await t.page.evaluate(()=>{const v=slow.splice(0).sort((a,b)=>a-b);return {listed:v.length,median:v[v.length>>1],most:v.at(-1)}})
      await t.world('18-end',false);await t.world('18-end',true)
      log.frames={}
      for(const n of [100,125,150]){
        await t.open('graphics');if(n!==100)await t.click(scale(n));await t.press('Escape');await t.press('Escape')
        log.frames[n]=await t.page.evaluate(()=>{const gl=walk.renderer.getContext(),v=[];for(let i=0;i<300;i++){const at=performance.now();walk.step(1/60);gl.finish();v.push(performance.now()-at)}v.sort((a,b)=>a-b);return {median:+v[150].toFixed(1),p95:+v[285].toFixed(1),size:[gl.drawingBufferWidth,gl.drawingBufferHeight]}})
      }
      log.updates=await t.page.evaluate(()=>{const u=walk.things.trace().filter(e=>e.phase==='update');return {all:u.length,mine:u.filter(e=>e.id==='settings-menu').length}})
      assert(log.times.median<=16&&log.times.p95<=50,JSON.stringify(log.times))
      for(const k of ['listeners','geometries','textures'])assert(late[k]-early[k]<=2,k+' '+early[k]+' '+late[k])
      assert(log.updates.all>0);assert.equal(log.updates.mine,0)
    })
  },
  // Each quality redraws the window once, keeps the page's own resolution and lasts.
  async quality(visit){
    const id='settings-menu.quality'
    await visit({},async t=>{
      const seen=()=>t.page.evaluate(()=>[walk.renderer.domElement.width,walk.renderer.domElement.height,walk.settingsQA.renders().count])
      const saved=async()=>JSON.parse(await t.storage(own)??'{"data":{"values":{}}}').data.values
      await t.open('graphics')
      const n=(await seen())[2],note=()=>t.page.textContent('#settings-panel-graphics .settings-row')
      assert.equal(await t.page.getAttribute(grade('full'),'aria-checked'),'true')
      await t.shot('quality-full')
      for(const [i,[value,words]] of [['balanced',/Slightly softer picture/],['performance',/lighter rain and snow/]].entries()){
        await t.click(grade(value))
        assert.deepEqual(await seen(),[960,540,n+i+1]);assert.match(await note(),words)
        assert.deepEqual(await saved(),{[id]:value});await t.shot('quality-'+value)
      }
      // It stays when the resolution changes, and both go back together.
      await t.click(scale(125));assert.deepEqual(await saved(),{[id]:'performance','settings-menu.resolution':'125'})
      await t.click('#settings-reset');assert.equal(await t.page.getAttribute(grade('full'),'aria-checked'),'true')
      assert.doesNotMatch(await note(),/softer/i)
      await t.click('#settings-undo');assert.equal((await t.read()).values[id],'performance')
      await t.click(scale(100));await t.press('Escape');await t.press('Escape')
      await t.page.reload({waitUntil:'commit'});await t.ready();await t.open('graphics')
      assert.equal(await t.page.getAttribute(grade('performance'),'aria-checked'),'true')
    })
    // The paused view thins a shower at once, and gives it all back.
    await visit({},async t=>{
      await t.page.evaluate(()=>{walk.freeze();walk.waterloo.set({sky:'Rain'});for(let i=0;i<30;i++)walk.step(1/60)})
      const drops=()=>t.page.evaluate(()=>walk.rainQA.trace().resources.instances),at=[]
      await t.open('graphics')
      for(const value of ['balanced','performance','balanced','full']){await t.click(grade(value));at.push(await drops());await t.shot('quality-rain-'+at.length+'-'+value)}
      log.drops=at
      assert(at[0]>200);assert(at[1]<.65*at[0]&&at[1]>.35*at[0])
      assert(Math.abs(at[2]-at[0])<.1*at[0]&&Math.abs(at[3]-at[0])<.1*at[0])
    })
  },
  // Every row of its own: each choice applies without a fault, the ones that show
  // in the paused picture change it, and Restore defaults gives everything back.
  async more(visit){
    const row=name=>'#settings-settings-menu-'+name
    await visit({height:800},async t=>{
      const state=()=>t.page.evaluate(()=>{
        const {chase,controls,traffic,crowd,rooms,lens,sun,grass,sound}=walk,style=getComputedStyle
        return {camera:{...chase.options},zoom:chase.framing.zoom.target,side:chase.framing.side.target,fov:Math.round(chase.camera.fov*10)/10,
          hands:[controls.sprintToggle,controls.grab,controls.wheel],cars:traffic.share,reach:crowd.reach??null,rooms:rooms.mobile,background:sound.background,
          scene:[lens.scale,lens.samples,sun.shadow.mapSize.x],blades:grass.mesh.count,filter:style(document.querySelector('#scene')).filter,
          hud:document.documentElement.style.cssText,classes:[...document.body.classList].filter(c=>c.startsWith('hide-')).sort(),
          rate:!!document.querySelector('#settings-rate')}
      })
      const picture=()=>t.page.evaluate(()=>{walk.render();const c=document.createElement('canvas'),f=walk.renderer.domElement;c.width=c.height=64;const p=c.getContext('2d');p.drawImage(f,0,0,64,64);return [...p.getImageData(0,0,64,64).data].join()})
      await t.page.evaluate(()=>{walk.freeze();walk.step(1/60)})
      await t.open('graphics')
      const start=await state();log.start=start
      const seen={},press=async(name,value)=>{await t.click(row(name)+'-'+value);assert.equal(await t.page.getAttribute(row(name)+'-'+value,'aria-checked'),'true',name+' '+value);return seen[name+' '+value]=await state()}
      const drawn=await picture()
      for(const [name,...values] of [['frame-limit',30,'none'],['scene',50,100,'auto'],['edges','light','two','four','auto'],['shadows','low','highest','auto'],
        ['shadow-rate','every','fourth','auto'],['contacts','on','off'],['reflections','street','people','auto'],['sunbeams','off','auto'],['bounce','off','auto'],
        ['glare','off','on'],['rain',25,'auto'],['snow',25,'auto'],['grass','sparse','none'],['trees','low'],['people','few','many','auto'],['rooms','near','far','auto'],
        ['pace','smooth','real'],['colour-filter','protan','deutan','tritan','grey','none']])for(const value of values){
        await press(name,value)
        if(name==='contacts'&&value==='off'){log.contacts=await picture()!==drawn;assert(log.contacts)}
      }
      assert.deepEqual([seen['scene 50'].scene[0],seen['scene 100'].scene[0]],[.5,1])
      assert.deepEqual(['edges light','edges two','edges four'].map(k=>seen[k].scene[1]),[0,2,4])
      assert.deepEqual(['shadows low','shadows highest'].map(k=>seen[k].scene[2]),[1024,3072])
      assert.deepEqual([seen['people few'].reach.most,seen['people many'].reach.most,seen['people auto'].reach],[12,43,null])
      log.blades=[start.blades,seen['grass sparse'].blades,seen['grass none'].blades]
      assert(start.blades>0&&seen['grass sparse'].blades<start.blades*.7&&seen['grass sparse'].blades>start.blades*.3&&seen['grass none'].blades===0,JSON.stringify(log.blades))
      assert.match(seen['colour-filter protan'].filter,/url\(/);assert.equal(seen['colour-filter grey'].filter,'grayscale(1)');assert.equal(seen['colour-filter none'].filter,'none')
      await t.click(row('brightness')+'-more');await t.click(row('contrast')+'-less');await t.click(row('colour')+'-less')
      assert.equal((await state()).filter,'brightness(1.1) contrast(0.9) saturate(0.9)')
      await t.shot('more-graphics')
      await t.page.evaluate(()=>{document.querySelector('#settings-panel-graphics').scrollTop=400});await t.shot('more-graphics-scrolled')
      // A quality moves only what is still on Auto.
      await t.click(grade('performance'));let now=await state()
      assert.equal(now.scene[1],0);assert.equal(now.blades,0);assert.equal(now.reach.most,26)
      await press('edges','four');await press('shadows','highest');await press('people','many')
      now=await state();assert.deepEqual(now.scene.slice(1),[4,3072]);assert.equal(now.reach.most,43)
      await t.click('#settings-reset');assert.deepEqual(await state(),start);assert.equal(await picture(),drawn)
      await t.click('#settings-tab-display')
      for(const name of ['rate','show-place','show-map','show-readouts','show-crosshair'])await t.click(row(name))
      await t.click(row('hud')+'-less');now=await state()
      assert.match(now.hud,/--hud: 0.9;/)
      assert.deepEqual([now.classes,now.rate],[['hide-crosshair','hide-map','hide-place','hide-readouts'],true])
      await t.shot('more-display');await t.click('#settings-reset');assert.deepEqual(await state(),start)
      await t.click('#settings-tab-controls')
      for(const name of ['mouse-speed','arrow-speed'])await t.click(row(name)+'-more')
      for(const name of ['invert','sideways','smooth','grab'])await t.click(row(name))
      await press('sprint','toggle');await press('wheel','reverse');now=await state()
      assert.deepEqual(now.camera,{gain:1.25,touch:1,arrows:1.25,invert:true,sideways:true,field:55,smooth:false,widen:true})
      assert.deepEqual(now.hands,[true,false,-1]);await t.shot('more-controls');await t.click('#settings-reset');assert.deepEqual(await state(),start)
      await t.click('#settings-tab-gameplay')
      await t.click(row('field')+'-more');await t.click(row('widen'));await press('distance','far');await press('side','left');await press('cars','none');await t.click(row('away'))
      now=await state();assert.deepEqual([now.camera.field,now.camera.widen,now.zoom,now.side,now.cars,now.fov],[60,false,7.2,-.42,0,start.fov+5])
      await t.shot('more-gameplay');await t.click('#settings-reset');assert.deepEqual(await state(),start)
      await t.click('#settings-tab-audio');await t.click(row('background'));assert.equal((await state()).background,true)
      await t.click('#settings-reset');assert.deepEqual(await state(),start)
      await t.click('#settings-tab-accessibility');await t.click(row('solid'));await t.click(row('text-size')+'-more')
      assert.match((await state()).hud,/--glass/);assert.equal(await t.page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--ui-text')),'1.25')
      await t.shot('more-accessibility');await t.click('#settings-reset');assert.deepEqual(await state(),start)
      assert.deepEqual((await t.read()).values['settings-menu.text-size'],1)
    })
  },
  // Choices come back with a new start and act in play.
  async kept(visit){
    await visit({},async t=>{
      const values={'settings-menu.rate':true,'settings-menu.show-map':false,'settings-menu.hud':.5,'settings-menu.sprint':'toggle','settings-menu.distance':'far',
        'settings-menu.field':75,'settings-menu.people':'few','settings-menu.cars':'none','settings-menu.away':true,'settings-menu.invert':true,'settings-menu.frame-limit':'30','settings-menu.colour-filter':'deutan'}
      await t.page.evaluate(([key,values])=>localStorage.setItem(key,JSON.stringify({version:1,data:{values}})),[own,values])
      await t.page.reload({waitUntil:'commit'});await t.ready()
      await t.page.waitForFunction(()=>/^\d+ FPS$/.test(document.querySelector('#settings-rate')?.textContent??''))
      const now=await t.page.evaluate(()=>({map:getComputedStyle(document.querySelector('#map')).visibility,hud:getComputedStyle(document.querySelector('#hud')).opacity,
        distance:walk.chase.distance,field:walk.chase.options.field,invert:walk.chase.options.invert,people:walk.crowd.selected.length,cars:walk.traffic.share}))
      assert.deepEqual({...now,people:0},{map:'hidden',hud:'0.5',distance:7.2,field:75,invert:true,people:0,cars:0});assert(now.people<=12)
      const shift=async()=>{await t.press('Shift');return t.page.evaluate(()=>walk.controls.sprint)}
      assert.deepEqual([await shift(),await shift()],[true,false])
      // The limit holds over real frames, counted by the steps they run.
      log.steps=await t.page.evaluate(async()=>{
        walk.freeze(false)
        let last=walk.p.elapsed,steps=0
        const from=performance.now(),count=()=>{if(walk.p.elapsed!==last){last=walk.p.elapsed;steps++}if(performance.now()-from<3000)requestAnimationFrame(count)}
        requestAnimationFrame(count);await new Promise(r=>setTimeout(r,3100))
        return steps/3
      })
      assert(log.steps>3&&log.steps<=31,'Drawn '+log.steps)
      await t.shot('more-play')
      // Another window stops the world, with the phone open too, and it goes on from there.
      const gone=()=>t.page.evaluate(async()=>{const from=walk.p.elapsed;await new Promise(r=>setTimeout(r,600));return walk.p.elapsed-from})
      await t.press('p');assert((await t.read()).phone);assert(await gone()>0)
      await t.page.evaluate(()=>{document.hasFocus=()=>false});await t.frame()
      assert.equal(await gone(),0);assert((await t.read()).phone)
      await t.page.evaluate(()=>{delete document.hasFocus});assert(await gone()>0)
    })
  },
  // Play after a change: the readouts stay without the small map, and Space keeps
  // its meaning for the mouse and for the keyboard.
  async play(visit){
    const strip=t=>t.page.evaluate(async()=>{
      const loss=walk.city.damage.contact('player','environment','counter').loss
      await new Promise(r=>setTimeout(r,500))
      const n=document.querySelector('.body-strip'),b=n?.getBoundingClientRect()
      return {loss,map:getComputedStyle(document.querySelector('#map')).visibility,
        shown:n&&getComputedStyle(n).visibility==='visible'?[b.x,b.y].map(Math.round):null}
    })
    for(const at of [{width:1280,height:720},{width:390,height:844,touch:true}])await visit(at,async t=>{
      const name='play-'+at.width
      await t.page.evaluate(()=>walk.freeze(false))
      const on=await strip(t);await t.shot(name+'-map')
      await t.open('display');await t.click('#settings-settings-menu-show-map')
      if(t.touch){await t.click('#settings-back');await t.click('#resume')}else{await t.press('Escape');await t.press('Escape')}
      const off=await strip(t);await t.shot(name+'-no-map')
      log[name]={on,off}
      assert(on.loss>0&&off.loss>0);assert.deepEqual([on.map,off.map],['visible','hidden'])
      assert(on.shown);assert.deepEqual(off.shown,on.shown,'The readouts keep their place')
      if(t.touch)return
      const focus=()=>t.page.evaluate(()=>document.activeElement.id)
      await t.click('#phone');assert((await t.read()).phone)
      await t.click('#phonePanel>button');assert.equal(await focus(),'scene')
      const rise=t.page.evaluate(async()=>{const from=walk.p.y,end=performance.now()+700;let top=from;while(performance.now()<end){await new Promise(requestAnimationFrame);top=Math.max(top,walk.p.y)}return top-from})
      await t.page.keyboard.press('Space',{delay:60})
      log.rise=await rise;assert(log.rise>.2,'Rose '+log.rise);assert(!(await t.read()).phone)
      for(let i=0;i<9&&await focus()!=='phone';i++)await t.press('Tab')
      await t.page.keyboard.press('Space',{delay:60});await t.frame();assert((await t.read()).phone)
      await t.press('Escape');assert.equal(await focus(),'phone')
    })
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
      await t.click('#settings-open');await t.click('#settings-tab-audio');await t.page.focus(level('master'))
      await send('left');assert.equal(await t.page.evaluate(()=>walk.mixQA.levels().committed.master.percent),99)
      const b=await t.page.locator(level('master')).boundingBox()
      await t.page.mouse.move(b.x+b.width/2,b.y+22);await t.page.mouse.down();await t.press('Escape')
      r=await t.read();assert(r.open);assert.deepEqual(r.previews,{});assert.equal(await t.page.evaluate(()=>walk.mixQA.levels().committed.master.percent),99)
      await t.page.mouse.up()
      // Restore defaults here writes all changed levels at once and leaves the captions alone.
      await t.click(level('radio')+'-mute');await t.click(level('music')+'-less')
      const mix=()=>t.page.evaluate(()=>{const {committed,revision}=walk.mixQA.levels();return [Object.values(committed).filter(l=>l.percent!==100||l.muted).length,revision]})
      const [changed,revision]=await mix();assert.equal(changed,3)
      await t.click('#settings-reset');assert.deepEqual(await mix(),[0,revision+1])
      assert.equal((await t.read()).values['subtitles-and-captions.speech'],false);assert(await t.page.locator('#settings-reset').isDisabled())
      // A change from elsewhere ends a drag of the same level only.
      await t.page.locator(level('master')).scrollIntoViewIfNeeded();await t.frame()
      const again=await t.page.locator(level('master')).boundingBox()
      await t.page.mouse.move(again.x+again.width/2,again.y+22);await t.page.mouse.down();await t.frame()
      await t.page.evaluate(()=>walk.mixQA.configure({radio:{percent:40,muted:true}}));await t.frame()
      r=await t.read();assert.equal(r.previews['audio-mix-and-priorities.master'],50);assert.equal(r.muted['audio-mix-and-priorities.radio'],true)
      assert.equal(await t.page.getAttribute(level('radio')+'-mute','aria-checked'),'true')
      await t.page.evaluate(()=>walk.mixQA.configure({master:{percent:100,muted:true}}));await t.frame()
      r=await t.read();assert.deepEqual(r.previews,{});await t.page.mouse.up();await t.frame()
      assert.deepEqual(await t.page.evaluate(()=>walk.mixQA.levels().committed.master),{percent:100,muted:true})
      await t.shot('extra-levels')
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
        return [before===document.activeElement,refused,[...document.querySelectorAll('#settings-panel-gameplay .settings-row')].slice(0,3).map(n=>n.querySelector('[id^=settings-]').id)]
      })
      assert.deepEqual(same,[true,4,['settings-probe-two','settings-probe-one','settings-settings-menu-travel-label']])
      await t.click('#settings-probe-one')
      assert.deepEqual(JSON.parse(await t.storage(own)),{version:1,data:{values:{'probe.one':true}}})
      await t.page.evaluate(()=>{window.refuse=true});await t.click('#settings-probe-one')
      assert.equal(await t.page.textContent('#settings-probe-one-failed'),'Could not change this setting')
      assert.equal((await t.read()).values['probe.one'],true)
      await t.shot('extra-failed')
      t.errors.splice(0,t.errors.length,...t.errors.filter(e=>!/Injected settings fault/.test(e)))
      await t.page.evaluate(()=>{window.refuse=false;lease.remove();applied.length=0})
      assert.equal((await t.read()).focus,'settings-settings-menu-travel-fly','The next enabled row')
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
    const lost=[]
    for(const key in log)delete log[key]
    try{
    await cases[id](async(options,fn)=>{
      const s=await begin(options),t=tools({...s,touch:options.touch})
      console.log('Case',id,'start',++starts,options.width??960)
      try{await fn(t);assert.deepEqual(s.errors,[])}
      catch(error){await s.page.screenshot({path:resolve(out,id+'-failure.jpg')}).catch(()=>{});throw error}
      finally{lost.push(...s.lost);await s.context.close()}
    })
    console.log('PASS',id,'lost contexts',lost.length,JSON.stringify(log))
    writeFileSync(resolve(out,'result-'+id+(option('size')?'-'+option('size'):'')+'.json'),JSON.stringify({id,pass:true,lost,log},null,2))
    }catch(error){console.error('FAIL',id,JSON.stringify(log),error);process.exitCode=1}
  }
})
