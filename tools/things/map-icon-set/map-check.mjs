import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {performancePair} from './compare.mjs'

// Independent oracle: rejoin the spec table to the dated survey, never to
// the adapter's output. Retain the first rejection for every single entrance.
function survey(){
  const {date,blocks}=JSON.parse(readFileSync('public/assets/campus.json'))
  const spec=readFileSync('design/specs/map-icon-set.md','utf8')
  const rows=[]
  function add(id,key){
    const {name,entries:[[x,z]]}=blocks.find(b=>b.id===id)
    rows.push({id,key,name,x,z,permitted:true})
  }
  for(const [,key,count,ids] of spec.matchAll(/^\| `([\w-]+)` \| (\d+) \| ([\d, ]+) \|$/gm)){
    const group=ids.split(', ').map(Number)
    assert.equal(group.length,+count)
    if(key!=='omit')for(const id of group)add(id,key)
  }
  add(43250626,'library')
  assert.equal(rows.length,119)
  const distance=r=>(268.4-r.x)**2+(-239.2-r.z)**2
  return {date,rows:rows.sort((a,b)=>distance(a)-distance(b)||a.id-b.id)}
}

async function verify(page,surface,rows,labels){
  const mini=surface==='mini'
  const {state,rect,backing,obstacles,refs,attrs}=await page.evaluate(surface=>{
    const mini=surface==='mini',hud=walk.hud,canvas=mini?hud.mini:hud.full
    const rect=canvas.getBoundingClientRect(),target=mini?canvas.parentNode:canvas
    const root=document.querySelector('[data-map-layer="'+surface+'"]')
    const obstacles=[]
    for(const n of document.querySelectorAll('#chart button,.ui-cursor,#pin,#scale,#credit,#resume,#travel,#place')){
      const b=n.getBoundingClientRect()
      if(!b.width||!b.height||getComputedStyle(n).visibility==='hidden')continue
      const pad=n.matches('.ui-cursor')?1:0
      obstacles.push([n.id||n.className+n.textContent,b.left-rect.x-pad,b.top-rect.y-pad,b.right-rect.x+pad,b.bottom-rect.y+pad])
      if(n.id==='pin'){
        const tip=[parseFloat(n.style.left)*rect.width/100,parseFloat(n.style.top)*rect.height/100]
        const head=[b.x+b.width/2-rect.x,b.y+b.height/2-rect.y]
        obstacles.push(['stem',...tip.map((v,i)=>Math.min(v,head[i])-5),...tip.map((v,i)=>Math.max(v,head[i])+5)])
      }
    }
    const refs=hud.labels.filter(({p:[x,z]})=>{
      const d=Math.hypot(268.4-x,-239.2-z)
      return d>=16&&d<=97
    })
    return {rect:rect.toJSON(),backing:canvas.width,state:iconProbe.surfaceState(surface),obstacles,refs,
      attrs:[target.getAttribute('aria-label'),target.getAttribute('aria-describedby'),root.ariaHidden,
        root.getAttribute('focusable'),getComputedStyle(root).pointerEvents,root.querySelectorAll('svg').length]}
  },surface)
  assert.deepEqual(attrs,[mini?'Open campus map':'Select a point to drop a travel pin','map-icons-'+surface,'true','false','none',0])
  assert.deepEqual(state.bounds,rect)
  const d=rect.width,touch=page.viewportSize().width===480
  assert.equal(backing,mini?384:touch?213:389)
  assert.equal(d,mini?touch?76:132:touch?213.1875:388.796875)
  const co=Math.cos(.534),si=Math.sin(.534),half=mini?8:10,blocks=mini?[]:obstacles
  function project(x,z){
    const e=x-268.4,s=z+239.2
    return mini?[d*(.5+(e*co-s*si)/208),d*(.5+(s*co+e*si)/208)]:
      [d*(.5+(x-95.76)/2949),d*(.5+(z-30.51)/2949)]
  }
  function protect(id,[x,y],h){blocks.push([id,x-h,y-h,x+h,y+h])}
  protect('player',project(268.4,-239.2),mini?.08*d:20)
  if(mini){
    protect('north',[d/2+91*d*si/208,d/2-91*d*co/208],.05*d)
    assert.deepEqual(refs.map(l=>l.text),['E6'])
    assert.deepEqual(project(...refs[0].p).map(Math.round),touch?[56,9]:[97,15])
    for(const {text,p} of refs)protect(text,project(...p),16)
  }
  const expected=[],description=[],audit=[]
  for(const r of rows){
    const [x,y]=project(r.x,r.z).map(Math.round)
    const obstacle=blocks.find(([,l,t,right,b])=>x+half+2>l&&x-half-2<right&&y+half+2>t&&y-half-2<b)
    const edge=mini?Math.hypot(Math.abs(x-d/2)+8,Math.abs(y-d/2)+8)>d/2-2:Math.min(x,y,d-x,d-y)<12
    const reason=edge?'edge':obstacle?.[0]??(expected.length===(mini?4:8)?'cap':null)
    audit.push({id:r.id,x,y,reason})
    if(reason!==null)continue
    protect(r.id,[x,y],half)
    expected.push({id:String(r.id),key:r.key,x,y,w:2*half,h:2*half,upright:true,selected:false})
    description.push(r.name+' — '+labels[r.key])
  }
  assert.deepEqual(state.marks,expected)
  assert.equal(state.description,description.join('. '))
  return {state,rect,backing,blocks,audit}
}

export async function mapChecks({page,at,file,shot,setup,touch,catalogue}){
  const report={},labels=Object.fromEntries(catalogue.map(i=>[i.key,i.label]))
  const {date,rows}=survey()
  const press=k=>page.keyboard.press(k)
  const click=selector=>touch?page.tap(selector):page.click(selector)
  const state=surface=>page.evaluate(s=>iconProbe.surfaceState(s),surface)
  const verifyChart=()=>verify(page,'chart',rows,labels)
  const pose=async()=>{
    await page.mouse.move(1,1)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await setup()
    await at(0)
  }
  const samePlayer=async()=>{
    const {pos,trace}=await page.evaluate(()=>({pos:[walk.p.x,walk.p.z,walk.hud.cam],trace:walk.ui.trace()}))
    assert.deepEqual(pos,[268.4,-239.2,.534])
    assert(!trace.some(e=>e.type==='world'))
    return trace
  }
  await pose()
  report.survey=await page.evaluate(()=>iconProbe.campus())
  report.survey.date=date
  assert.deepEqual(report.survey.skipped,[])
  assert.deepEqual(report.survey.records.sort((a,b)=>a.id-b.id),[...rows].sort((a,b)=>a.id-b.id))
  report.mini=await verify(page,'mini',rows,labels)
  const radar=report.mini.state.marks
  assert.deepEqual(radar.map(m=>[+m.id,m.x,m.y]),touch?[[11301408246,31,56],[39606029,57,47]]:
    [[39606061,44,70],[39606033,91,82],[2626283191,52,93],[39606038,103,53]])
  await shot('radar')
  await page.screenshot({clip:await page.locator('#map').boundingBox(),path:file('radar-close.jpg'),quality:100})
  await at(40)
  if(touch)await click('#map')
  else await press('m')
  await shot('chart')
  await page.screenshot({clip:await page.locator('#full').boundingBox(),path:file('chart-close.jpg'),quality:100})
  assert.deepEqual((await state('mini')).marks,[])
  await at(80);await press('Escape')
  assert.deepEqual((await state('mini')).marks,radar)
  report.openTrace=await samePlayer()
  await pose()
  await page.keyboard.down('m');await page.keyboard.down('m');await page.keyboard.up('m')
  assert.equal(await page.evaluate(()=>walk.ui.read().focus),'resume')
  for(const parent of ['nav','#chart']){
    const buttons=page.locator(parent+' [data-place]')
    assert.equal(await buttons.count(),10)
    assert.equal(await page.locator(parent+' .highlight').getAttribute('data-place'),'1')
    assert(await buttons.evaluateAll(nodes=>nodes.every(b=>{
      const r=b.getBoundingClientRect()
      return (b.ariaLabel||b.textContent.trim())&&b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })))
  }
  for(const id of ['#credit','#scale'])assert(await page.isVisible(id))
  report.chart=await verifyChart()
  const {state:{marks},rect}=report.chart
  assert.deepEqual(marks.map(m=>+m.id),touch?[2100239001,144575025]:
    [553610435,2100330001,2100280101,2100239001,133938883,144575025,1654542160])
  const first=marks[0]
  assert.deepEqual([first.x,first.y],touch?[156,70]:[250,153])
  await page.evaluate(()=>{
    const hud=walk.hud,mark=hud.mark
    window.pinProbe={points:[],marks:[]}
    function capture(e){pinProbe.points.push([e.clientX,e.clientY])}
    hud.full.addEventListener('click',capture)
    hud.mark=(x,z)=>{const value=mark(x,z);pinProbe.marks.push({x,z,value});return value}
    pinProbe.restore=()=>{hud.full.removeEventListener('click',capture);hud.mark=mark;delete window.pinProbe}
  })
  const point=async(x,y)=>page.mouse.click(rect.x+x,rect.y+y)
  const result=()=>page.evaluate(()=>({
    label:pinName.textContent,meta:pinMeta.textContent,travel:!depart.hidden&&!!depart.onclick,
    clear:!clearPin.hidden&&!pinTravel.hidden,visible:!pin.hidden,
    point:pinProbe.points.at(-1),mark:pin.hidden?null:pinProbe.marks.at(-1)
  }))
  const miss=async()=>{
    await point(5,5)
    await page.waitForFunction(()=>pinName.textContent==='Outside the playable area'&&!pinTravel.hidden)
    const r=await result()
    assert(!r.travel&&r.clear&&!r.visible)
    assert.deepEqual(r.point,[Math.floor(rect.x+5),Math.floor(rect.y+5)])
    return r
  }
  for(const hidden of [false,true]){
    await at(40)
    await page.evaluate(h=>document.querySelector('[data-map-layer=chart]').style.visibility=h?'hidden':'',hidden)
    await point(first.x,first.y)
    await page.waitForFunction(()=>!pinTravel.hidden&&!depart.hidden)
    const r=await result()
    assert.equal(await page.evaluate(()=>pinProbe.points.length),hidden?3:1)
    assert(r.visible&&r.travel&&r.clear)
    assert.equal(r.label,touch?'In and Out Convenience':'Campus Court')
    assert.equal(r.mark.value.offset,touch?11:4)
    assert.equal(r.meta,'Safe landing · '+r.mark.value.offset+' m from pin')
    assert(Math.abs(r.mark.x-(95.76+2949*((r.point[0]-rect.x)/rect.width-.5)))<1e-6)
    assert(Math.abs(r.mark.z-(30.51+2949*((r.point[1]-rect.y)/rect.height-.5)))<1e-6)
    if(hidden)assert.deepEqual(r,report.pin)
    else{
      report.pin=r
      report.pinned=await verifyChart()
      await shot('landing')
    }
    await at(80)
    const outside=await miss()
    if(hidden)assert.deepEqual(outside,report.miss)
    else {report.miss=outside;await shot('outside')}
    await at(120);await click('#clearPin')
    assert.deepEqual((await state('chart')).marks,marks)
  }
  await page.evaluate(()=>document.querySelector('[data-map-layer=chart]').style.visibility='')
  await at(160);await click('#conditions')
  assert.deepEqual((await state('chart')).marks,[])
  await shot('weather')
  await at(200);await click('#returnMap')
  assert.deepEqual((await state('chart')).marks,marks)
  assert(await page.evaluate(()=>pin.hidden&&pinTravel.hidden))
  // Delay the first preview across an intervening miss. No stale pin may return.
  await page.evaluate(()=>{
    const hud=walk.hud,preview=hud.preview
    hud.preview=async(p,query)=>{
      hud.preview=preview
      const answer=await preview(p,query)
      return new Promise(resolve=>{pinProbe.resume=()=>resolve(answer)})
    }
  })
  await point(first.x,first.y)
  await page.waitForFunction(()=>!!pinProbe.resume)
  await miss()
  await page.evaluate(()=>pinProbe.resume())
  assert.deepEqual(await result(),report.miss)
  await click('#clearPin')
  await page.evaluate(()=>pinProbe.restore())
  await page.focus('#full')
  await press('Home')
  assert(await page.isVisible('.ui-cursor'))
  for(const [target,positive,negative] of [[first.x,'ArrowRight','ArrowLeft'],[first.y,'ArrowDown','ArrowUp']]){
    const steps=Math.round((target-rect.width/2)/10)
    for(let i=0;i<Math.abs(steps);i++)await press('Shift+'+(steps>0?positive:negative))
  }
  report.cursor=await verifyChart()
  assert(!report.cursor.state.marks.some(m=>m.id===first.id))
  await page.focus('#resume')
  assert.deepEqual((await state('chart')).marks,marks)
  await press('Escape')
  report.pinTrace=await samePlayer()
  await pose();await press('m')
  report.performance=await performancePair(page,at)
  await press('Escape')
  await pose()
  report.coverage=await coverage({page,catalogue,at,file,radar,rows,shot})
  report.coverageTrace=await samePlayer()
  // Recovery on the real travel path, with the clearance check failing only
  // after the player explicitly chooses Travel. Then use two named targets.
  await pose()
  await page.emulateMedia({reducedMotion:'reduce'})
  await press('m')
  await point(first.x,first.y)
  await page.waitForFunction(()=>!pinTravel.hidden&&!depart.hidden)
  await page.evaluate(q=>{
    const phys=walk.phys,original=phys.blocked
    window.rechecks=0
    phys.blocked=function(x,y,z,...rest){
      if(Math.hypot(q.x-x,q.z-z)<1e-5){window.rechecks++;return true}
      return original.call(this,x,y,z,...rest)
    }
    window.restoreLanding=()=>{phys.blocked=original;delete window.restoreLanding}
  },report.pin.mark.value)
  await click('#depart')
  await page.waitForFunction(()=>pinName.textContent==='Landing no longer clear')
  assert.equal(await page.evaluate(()=>{restoreLanding();return window.rechecks}),1)
  assert(await page.evaluate(()=>depart.hidden&&!depart.onclick&&!pinTravel.hidden))
  await click('#clearPin')
  assert.deepEqual((await state('chart')).marks,marks)
  await click('#chart [data-place="0"]')
  await page.waitForFunction(()=>walk.ui.read().owner==='play'&&walk.p.x===57.8)
  await page.evaluate(()=>walk.streaming.drain())
  assert.deepEqual((await state('chart')).marks,[])
  await press('m');await press('2')
  await page.waitForFunction(()=>walk.ui.read().owner==='play'&&walk.p.x===268.4)
  await page.evaluate(()=>walk.streaming.drain())
  assert.deepEqual((await state('mini')).marks,radar)
  report.recoveryTrace=await page.evaluate(()=>walk.ui.trace())
  return report
}

async function coverage({page,catalogue,at,file,radar,rows,shot}){
  const report={},anchor=rows.find(r=>r.id===+radar[0].id)
  const feed=(surface,rev,records,selected)=>page.evaluate(args=>iconProbe.feed(...args),[surface,rev,records,{selected}])
  const state=surface=>page.evaluate(s=>iconProbe.surfaceState(s),surface)
  const ref=createCanvas(400,320).getContext('2d'),actual=createCanvas(400,320).getContext('2d')
  ref.drawImage(await loadImage(file('contrast-16.png')),0,0)
  actual.fillStyle='black';actual.fillRect(0,0,400,320)
  const {x,y}=await page.locator('#mini').boundingBox()
  const clip={x:x+radar[0].x-8,y:y+radar[0].y-8,width:16,height:16}
  await page.evaluate(()=>iconProbe.style('contrast'))
  report.deltas=[]
  for(const [rev,{key}] of catalogue.entries()){
    await at(rev*40)
    assert(await feed('mini',rev,[{...anchor,key}]))
    const {marks}=await state('mini')
    assert.deepEqual(marks,[{...radar[0],key}])
    const image=await loadImage(await page.screenshot({clip}))
    assert.equal(image.width,16)
    assert.equal(image.height,16)
    const left=rev%10*40+12,top=Math.floor(rev/10)*40+12
    actual.drawImage(image,left,top)
    const a=actual.getImageData(left,top,16,16).data,b=ref.getImageData(left,top,16,16).data
    let delta=0
    for(let j=0;j<256;j++){
      if((j%16<2||j%16>=14)&&(j<32||j>=224))continue
      for(let k=j*4;k<j*4+4;k++)delta=Math.max(delta,Math.abs(a[k]-b[k]))
    }
    report.deltas.push({key,delta})
    assert(delta<=1,key+' live radar delta '+delta)
  }
  writeFileSync(file('live-80.png'),actual.canvas.toBuffer('image/png'))
  for(const surface of ['mini','chart','phone-map']){
    // Projected positions only. The city inventory confirms bike parking,
    // while rack construction is explicitly simulated for this fixture.
    const rackConfirmed=true
    const site=[['garage','garage'],['charger','ev'],...(rackConfirmed?[['rack','bike-rack']]:[])].map(([id,key])=>
      ({...anchor,site:'kitchener-city-hall',name:'City Hall',id,key}))
    await at(3200)
    assert(await feed(surface,80,site,'charger'))
    const ev=await state(surface)
    assert.deepEqual(ev.records,site)
    assert.equal(ev.description,'City Hall — EV charging')
    const mini=surface==='mini'
    assert.deepEqual(ev.marks,[{id:'charger',key:'ev',selected:true,upright:true,
      x:mini?radar[0].x:80,y:mini?radar[0].y:80,w:mini?16:20,h:mini?16:20}])
    assert.equal(await page.evaluate(()=>iconProbe.repeat()),0)
    await shot('city-hall-'+surface)
    await at(3240)
    assert(await feed(surface,81,site,'garage'))
    const garage=await state(surface)
    assert.deepEqual(garage.marks,[{...ev.marks[0],id:'garage',key:'garage'}])
    assert.deepEqual(garage.records,site)
    await at(3280)
    assert(await feed(surface,82,[]))
    await at(3320)
    assert(!await feed(surface,81,site,'garage'))
    const empty=await state(surface)
    assert.deepEqual([empty.records,empty.marks,empty.description,empty.revision],[[],[],'',82])
    const contact={...anchor,id:'resident',key:'person',name:'Private contact'}
    for(const [i,permitted] of [false,true,false].entries()){
      assert(await feed(surface,83+i,[{...contact,permitted}]))
      const v=await state(surface)
      assert.equal(v.description,permitted?'Private contact — Person':'')
      assert.equal(v.marks.length,Number(permitted))
      assert.equal(v.records.length,Number(permitted))
    }
    assert(!await feed(surface,84,[contact]))
    assert(await feed(surface,86,[contact]))
    assert(!await page.evaluate(([s,r])=>iconProbe.feed(s,87,[r],{project(){throw Error('lost view')}}),[surface,contact]))
    assert.equal((await state(surface)).description,'Private contact — Person')
    assert(!await page.evaluate(([s,r])=>iconProbe.feed(s,87,[r],{clip:'invalid'}),[surface,{...contact,permitted:false}]))
    const revoked=await state(surface)
    assert.deepEqual([revoked.records,revoked.marks,revoked.description],[[],[],''])
    assert(await feed(surface,87,[]))
    assert(!await feed(surface,Number.MAX_SAFE_INTEGER+1,[contact]))
    assert(await feed(surface,Number.MAX_SAFE_INTEGER,[]))
    assert(!await feed(surface,0,[contact]))
    report[surface]={ev,garage,empty}
    await page.evaluate(s=>iconProbe.release(s),surface)
  }
  await page.evaluate(()=>iconProbe.style('standard'))
  assert.equal(await page.locator('[data-map-layer]').count(),2)
  assert.deepEqual((await state('mini')).marks,radar)
  assert.deepEqual((await state('chart')).marks,[])
  // An ordinary diagram drawn while on a passage must not get outdoor data.
  assert(await page.evaluate(()=>{
    const h=walk.hud
    h.draw(walk.p,h.cam,h.title,undefined,true)
    const cleared=!iconProbe.surfaceState('mini').marks.length
    h.draw(walk.p,h.cam,h.title)
    return cleared
  }))
  assert.deepEqual((await state('mini')).marks,radar)
  return report
}
