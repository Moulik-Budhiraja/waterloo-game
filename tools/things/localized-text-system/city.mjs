import assert from 'node:assert/strict'

export async function city({number,page,pose,rows,configure,snapshot,at,ready,compare,publish}){
  const press=async key=>{await at();await page.keyboard.press(key)}
  const language=locale=>configure({locale})
  const paired=async surface=>{
    for(const locale of ['en-CA','fr-CA','en-CA']){
      await language(locale)
      await page.evaluate(()=>textProbe.settled())
      rows.push({surface,locale,counters:await compare()})
    }
    const stable=await page.evaluate(()=>textProbe.stable())
    rows.push({surface,stable})
    assert.deepEqual(stable,{mutations:0,canvas:0,formatters:0})
  }
  if(number===6){
    const facts=mode=>page.evaluate(mode=>textProbe.history(mode),mode)
    const before=await facts()
    assert.equal(before.cash,45);assert.deepEqual(before.history,[])
    await press('p')
    const tiles=()=>page.locator('#phonePanel [data-handset-app]').evaluateAll(nodes=>nodes.map(n=>
      [n.dataset.handsetApp,n.parentNode.dataset.control,n.querySelector('svg')?.outerHTML]))
    const icons=await tiles()
    assert.deepEqual(icons.map(i=>i[1]),['Find work','Wallet','Local listings','Map','Weather','Activity'])
    assert(icons.every((i,n)=>Number(i[0])===n&&i[2]))
    await snapshot('home')
    await page.evaluate(()=>window.tiles=[...document.querySelectorAll('#phonePanel [data-handset-app]')])
    await language('fr-CA')
    assert.deepEqual(await tiles(),icons)
    assert(await page.evaluate(()=>tiles.every(t=>t.isConnected)))
    const fr=await snapshot('accueil')
    assert(fr.ax.some(n=>n.name==='Portefeuille'&&n.role==='button'))
    await press('2')
    const wallet=await snapshot('portefeuille')
    assert.equal(wallet.screen.page,'Wallet')
    assert(wallet.ax.some(n=>n.role==='dialog'&&n.name==='Portefeuille · 45 $'),JSON.stringify(wallet.ax))
    assert.equal(await page.textContent('#phonePanel p'),'Aucune activité récente')
    await language('en-CA')
    assert.equal((await snapshot('wallet')).screen.page,'Wallet')
    assert.equal((await page.textContent('#phonePanel strong')).replace(/ +/g,' '),'Wallet · $45')
    assert.equal(await page.textContent('#phonePanel p'),'No recent activity')
    await press('Escape')
    assert.deepEqual(await facts(),before)
    await publish('fields')
    await page.evaluate(()=>{
      const input=window.draft=document.querySelector('.ui-list input')
      input.focus();input.setSelectionRange(0,4)
    })
    await language('fr-CA')
    assert(await page.evaluate(()=>document.activeElement===draft&&draft.value==='J’ai 2 $'&&draft.selectionStart===0&&draft.selectionEnd===4))
    await page.locator('[data-control=pending]').click()
    await press('Escape')
    await publish()
    const replacement=await snapshot('replacement')
    await page.evaluate(()=>textProbe.reject())
    assert.equal((await snapshot('late',false)).dom,replacement.dom)
    await press('Escape')
    await language('en-CA')
    const saved=await facts('seed')
    await page.reload({timeout:120000});await ready();await pose()
    await press('p');await press('2')
    const p=page.locator('#phonePanel p')
    assert.equal(await p.textContent(),'Job for Alex\nArchive · {name} <ancien>')
    await configure({locale:'fr-CA',text:2})
    const large=await snapshot('history')
    assert.equal(await p.textContent(),'Travail pour Alex\nArchive · {name} <ancien>')
    assert.equal(await p.locator('bdi[lang=en-CA]').count(),1)
    assert.equal(await p.evaluate(n=>getComputedStyle(n).fontSize),'28px')
    assert.equal(await page.locator('.ui-pages').evaluate(n=>n.scrollWidth>n.clientWidth),false)
    assert(large.ax.some(n=>n.role==='button'&&n.name==='Fermer'))
    assert.deepEqual(await facts(),saved)
    await configure({text:1})
    await paired('wallet')
    await press('Escape')
    await paired('play')
    await pose(true);await press('p');await press('2');await paired('wallet-lib')
    await press('Escape');await paired('play-lib')
    await facts('clear')
  }
  if(number===7){
    const event=(...args)=>page.evaluate(args=>textProbe.cue(...args),args)
    const state=async(n,expected)=>{
      const info=await page.evaluate(()=>textProbe.captions())
      rows.push(info);assert.equal(info.records.length,n);assert.equal(info.starts,expected)
      return info.records
    }
    const cap=page.locator('.ui-value[data-slot=caption]')
    await at();await event('start');await event('start','bark')
    await state(2,2)
    assert.equal(await cap.textContent(),'The bus is here.×[Dog barking]')
    await snapshot('speech')
    await event('update','speech',1,40,'Alex')
    await language('fr-CA')
    assert.equal(await cap.textContent(),'Alex : L’autobus est là.×[Aboiement]')
    await configure({text:1.5,subtitle:2})
    await state(2,2)
    const captions=await snapshot('captions')
    const bounds=await cap.evaluate(n=>{
      const {x,y,width,height}=n.getBoundingClientRect()
      const overlap=['primary','act','jump','stick','map'].filter(id=>{
        const box=document.getElementById(id)?.getBoundingClientRect()
        return box?.width&&x<box.right&&box.left<x+width&&y<box.bottom&&box.top<y+height
      })
      return {x,y,width,height,overlap,visibility:getComputedStyle(n).visibility,hud:walk.ui.read()}
    })
    assert.equal(bounds.visibility,'visible',JSON.stringify(bounds))
    assert.deepEqual(bounds.overlap,[])
    assert(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=page.viewportSize().width&&
      bounds.y+bounds.height<=page.viewportSize().height)
    assert(captions.ax.some(n=>n.name?.includes('L’autobus est là.')))
    assert(captions.ax.some(n=>n.name?.includes('Aboiement')))
    assert.equal(await cap.evaluate(n=>parseFloat(getComputedStyle(n).fontSize)),page.viewportSize().width===320?28:32)
    await at();await event('start','bark',2,120)
    await at();await event('end','bark',1,160)
    assert.equal((await state(2,3))[1].sequence,2)
    await at();await event('end','speech',1,200);await state(1,3)
    await at();await event('clear');await pose(true);await event('update','speech',1,240)
    await state(0,3);assert.equal(await cap.count(),0)
    const lift=await snapshot('lib')
    assert(lift.ax.some(n=>n.name==='Ascenseur'))
    await pose()
    await event('start','speech',2,0,undefined,false)
    await event('start','bark',3,0,undefined,false)
    await state(1,4);await snapshot('speech-only')
    await event('clear')
  }
  if(number===8){
    for(const library of [false,true]){
      if(library)await pose(true)
      const name=library?'lib':'quad'
      await at();await snapshot(name+'-start')
      for(const locale of ['fr-CA','en-CA']){
        await language(locale);await snapshot(name+'-'+locale.slice(0,2))
        if(!library){
          const displays=await page.evaluate(()=>textProbe.screens())
          assert.equal(new Set(displays.map(d=>d.owner)).size,10)
          rows.push({locale,displays})
        }
      }
    }
  }
}
