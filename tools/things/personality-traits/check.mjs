// node tools/things/personality-traits/check.mjs --case 1,2 --out DIR [--baseline DIR]
// Each case opens a fresh page and leaves N.json beside its pictures.
// `--case base,base,base` only captures the two Lester views, once per fresh page.
// Run it from a source folder without this feature, then pass its folder as
// --baseline to case 2 or 3. Several captures show how far fresh pages differ.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import people from './people.json' with {type:'json'}
import {count,habit} from './plan.mjs'

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'},baseline:{type:'string'}}})
const out=resolve(values.out),wanted=values.case.split(',')
mkdirSync(out,{recursive:true})
const epoch=Date.parse('2026-09-17T21:03:00Z')
const L=[461.62,-688.55,-.32,.17],F=[46.57-Math.sin(2.2)*.83,42.16-Math.cos(2.2)*.83,2.2+Math.PI,.22]
const stored='waterloo.thing.1.'

async function difference(a,b){
  const [x,y]=await Promise.all([a,b].map(async file=>{
    const image=await loadImage(readFileSync(file)),c=createCanvas(image.width,image.height),pen=c.getContext('2d')
    pen.drawImage(image,0,0)
    return pen.getImageData(0,0,c.width,c.height).data
  }))
  assert.equal(x.length,y.length)
  let max=0,pixels=0
  for(let i=0;i<x.length;i+=4){
    const d=Math.max(Math.abs(x[i]-y[i]),Math.abs(x[i+1]-y[i+1]),Math.abs(x[i+2]-y[i+2]))
    if(d)pixels++
    max=Math.max(max,d)
  }
  return {pixels,max}
}

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b)
const activity='What are you up to?',question='What do you do for fun?'
const lines=["No rush. It'll still be there in ten minutes. Lately it's mostly tai chi.","I have opinions about noodles. Strong ones. Lately it's mostly dumpling making.",
  "I'm told I wink too much. Lately it's mostly salsa.",'You know me by now.']
const force=(page,ids)=>page.evaluate(ids=>walk.traits.force(walk.residents.service.resolve('city',100064),ids),ids)
/** One real click, stepped to the frame of contact. */
async function blow(page){
  await page.waitForFunction(()=>walk.city.satchels.model!==undefined)
  await page.mouse.click(600,360)
  const hit=await page.evaluate(()=>{
    for(let i=1;i<=40;i++){walk.step(1/60);if(walk.crowd.encounters.active.has(100064))return i}
  })
  assert.ok(hit,'The punch missed')
}
async function greet(page){
  await page.keyboard.press('e')
  await page.evaluate(()=>{for(let i=0;i<20;i++)walk.step(1/60)})
  assert.ok(await page.evaluate(()=>walk.city.open&&walk.crowd.hold===100064),'Nobody answered')
}
async function choose(page,text){
  await page.locator('#phonePanel').getByRole('button',{name:text,exact:true}).click()
  await page.evaluate(()=>walk.step(1/60))
}
const panel=page=>page.evaluate(()=>{
  const p=walk.city.panel
  return {text:p.querySelector('p').textContent,choices:[...p.querySelectorAll('button')].map(b=>b.dataset.control).filter(Boolean),
    cut:p.scrollHeight>p.clientHeight+1}
})
async function conversation(page,go,load,prefix=''){
  const standing=()=>page.evaluate(()=>{
    const d=walk.city.state.data
    return JSON.stringify([d.cash,d.jobs,d.work??null,d.owed,walk.city.state.remember(100064).trust])
  })
  await go(F)
  const before=await standing(),said=[]
  await greet(page);await choose(page,activity)
  const first=await panel(page)
  assert.deepEqual(first.choices,[question,'Back','See you around'])
  await page.screenshot({path:join(out,prefix+'choices.jpg'),type:'jpeg',quality:92})
  for(const expected of lines){
    await choose(page,question)
    const now=await panel(page)
    said.push(now.text)
    assert.equal(now.text,expected)
    assert.deepEqual(now.choices,first.choices)
    assert.ok(!now.cut)
    await page.screenshot({path:join(out,prefix+'answer-'+said.length+'.jpg'),type:'jpeg',quality:92})
  }
  assert.equal(await standing(),before)
  await load(true);await go(F)
  await greet(page);await choose(page,activity);await choose(page,question)
  const reloaded=(await panel(page)).text
  assert.equal(reloaded,lines[3])
  return {first,said,before,reloaded}
}

const steps={
  async base({page,shot}){
    assert.equal(await page.evaluate(()=>walk.traits),undefined)
    const n=readdirSync(out).filter(f=>/^close-\d+\.png$/.test(f)).length+1,result={}
    for(const label of ['close','wide']){
      const {file,...info}=await shot(label+'-'+n,label==='wide')
      result[label]={...info,difference:await difference(file,join(out,label+'-1.png'))}
    }
    console.log(n,JSON.stringify(result))
    return result
  },
  async 1({page}){
    const result=await page.evaluate(async()=>{
      const audit=await walk.traits.audit()
      const ids=walk.homes.town.people.map(p=>p.id),service=walk.residents.service
      const live=ids.map(id=>[service.get(id).age,walk.traits.traits(id).length])
      return {audit,loaded:ids.length,empty:live.filter(([age,n])=>(age>=3)!==n>0).length}
    })
    const {audit}=result
    assert.deepEqual([audit.ids,audit.lines,audit.hobbies,audit.tells],[60,60,60,60])
    assert.deepEqual(audit.sizes,{1:304,2:620,3:1198,4:371})
    assert.equal(audit.people,2493)
    assert.deepEqual(audit.held,people)
    assert.deepEqual(audit.problems,[])
    assert.equal(result.empty,0)
    return result
  },
  async 2({page,shot,compare}){
    const result=await page.evaluate(()=>{
      const t=walk.traits,id=walk.residents.service.forBody(walk.homes.actors[2])
      const {courage,talk,call}=t.modifiers(id)
      const text=document.body.innerText,words=t.catalogue.filter(c=>new RegExp('\\b'+c.id+'\\b','i').test(text)||text.includes(c.line)).map(c=>c.id)
      return {id,traits:t.traits(id),courage,talk,call,words,text}
    })
    assert.equal(result.id,'p0003')
    assert.deepEqual(result.traits,['bookish','easygoing','trusting'])
    assert.deepEqual([result.courage,result.talk,result.call],[-20,10,30])
    assert.deepEqual(result.words,[])
    await compare('close',false,shot,result)
    return result
  },
  async 3({page,shot,compare,go}){
    const list=()=>page.evaluate(()=>{
      walk.residents.renderPair(true)
      const r=walk.residents.service,selected=walk.crowd.selected.map(a=>r.resolve('city',a.id))
      return Object.fromEntries([...selected,...walk.homes.actors.map(a=>r.forBody(a))].map(id=>[id,walk.traits.traits(id)]))
    })
    const result={first:await list()}
    await compare('wide',true,shot,result)
    await go(F)
    result.quad=await list()
    const alex=await page.evaluate(()=>walk.traits.traits(walk.residents.service.resolve('city',100064)))
    assert.deepEqual(alex,['calm','foodie','flirty'])
    await go(L)
    result.second=await list()
    const both=Object.keys(result.first).filter(id=>result.second[id])
    assert.ok(both.length>=4&&Object.keys(result.quad).length>4)
    for(const id of both)assert.deepEqual(result.second[id],result.first[id])
    for(const [id,set] of Object.entries({...result.first,...result.quad,...result.second}))assert.ok(set.length,id)
    return {...result,both:both.length,alex}
  },
  async 4({page}){
    // The rules are pure, so the page and Node must agree on every set.
    const {derive,catalogue}=await import('../../../src/things/personality-traits/index.ts')
    const {createResidents}=await import('../../../src/things/resident-model/index.ts')
    const town=JSON.parse(readFileSync('public/assets/population.json'))
    const some=town.people.slice(0,1000).map(p=>p.id)
    const f=(id,age)=>derive({id,age,personality:{resolve:.5,interest:.5}})
    const fixtures={12:f('fixture-13',12),13:f('fixture-13',13),18:f('fixture-13',18),toddler:f('fixture-traits',2),child:f('fixture-traits',3)}
    assert.deepEqual(fixtures,{12:['hot-headed'],13:['hot-headed','gloomy'],18:['hot-headed','gloomy','nerdy','dog-lover'],toddler:[],child:['outgoing']})
    const r=createResidents(1023,town),extra=[...catalogue,{...catalogue[0],id:'test-trait',weight:10,from:3,axis:'',excludes:[]}]
    let drew=0
    for(const p of town.people){
      const s=r.get(p.id),before=derive(s),after=derive(s,extra)
      if(after.includes('test-trait'))drew++
      else assert.deepEqual(after,before,p.id)
    }
    const passes=await page.evaluate(async ids=>{
      // Fresh residents and a fresh service, so nothing is cached between passes.
      await walk.streaming.auditTown()
      const t=walk.traits,run=list=>{
        t.enable(false);t.enable(true)
        const at=performance.now(),sets=list.map(id=>[id,t.traits(id)])
        return {ms:performance.now()-at,sets:Object.fromEntries(sets)}
      }
      return [run(ids),run([...ids].reverse())]
    },some)
    assert.equal(Object.keys(passes[0].sets).length,1000)
    assert.deepEqual(passes[1].sets,passes[0].sets)
    for(const id of some)assert.deepEqual(passes[0].sets[id],derive(r.get(id)))
    return {fixtures,drew,kept:town.people.length-drew,equal:1000,perPersonMs:passes.map(p=>p.ms/1000)}
  },
  async 5({page,load}){
    const id='p0004',key=stored+'resident-model',told=stored+'personality-traits'
    const traits=()=>page.evaluate(id=>[...walk.traits.traits(id)],id)
    const revision=()=>page.evaluate(id=>walk.residents.service.get(id).revision,id)
    const change=(request,expected)=>page.evaluate(([id,request,expected])=>walk.traits.change(id,request,expected),[id,request,expected])
    const result={start:await traits()}
    assert.deepEqual(result.start,['punctual','dog-lover','tidy'])
    const serial=await revision(),swap={add:['messy'],remove:['tidy']}
    result.conflict=await change({add:['messy']},serial)
    result.changed=await change(swap,serial)
    result.after=await traits()
    result.stale=await change(swap,serial)
    assert.deepEqual([result.conflict,result.changed,result.stale],['conflict','changed','stale'])
    assert.deepEqual(result.after,['messy','punctual','dog-lover'])
    // Record one told line as well, so the bad record below replaces a real one.
    await page.evaluate(id=>walk.traits.told(id,'messy'),id)
    await load(true)
    result.reloaded=await traits()
    result.line=await page.evaluate(id=>walk.traits.line(id),id)
    assert.deepEqual(result.reloaded,result.after)
    assert.equal(result.line,'punctual')

    const read=k=>page.evaluate(k=>localStorage.getItem(k),k),before=await read(key)
    await page.evaluate(()=>walk.residents.injectFault())
    result.denied=await change({remove:['punctual']},await revision())
    result.memory=await traits()
    result.status=await page.evaluate(()=>walk.residents.status())
    assert.deepEqual([result.denied,result.status],['changed','pending'])
    assert.deepEqual(result.memory,['messy','dog-lover'])
    assert.equal(await read(key),before)
    // injectFault refuses one write. Leaving the page writes again, so keep
    // refusing until it has gone. Otherwise the pending set is saved.
    await page.evaluate(key=>{
      const write=Storage.prototype.setItem
      Storage.prototype.setItem=function(k,v){if(k===key)throw Error('Denied');write.call(this,k,v)}
    },key)
    await load(true)
    result.recovered=await traits()
    assert.deepEqual(result.recovered,result.after)

    for(const [name,bad] of Object.entries({record:'{"version":9}',data:'{"version":1,"data":{"version":9}}'})){
      await page.evaluate(([k,v])=>{walk.things.stop();localStorage.setItem(k,v)},[told,bad])
      await load(true,false)
      result[name]={traits:await traits(),line:await page.evaluate(id=>walk.traits.line(id),id)}
      assert.deepEqual(result[name],{traits:result.after,line:'messy'})
    }
    // A failed start must leave the game running on its base numbers.
    result.failed=await page.evaluate(async()=>{
      walk.traits.failNext();await walk.residents.restart()
      const without=[walk.things.ready,walk.traits===undefined]
      await walk.residents.restart()
      return [...without,walk.things.ready,walk.traits.traits('p0004').length]
    })
    assert.deepEqual(result.failed,[true,true,true,3])
    return result
  },
  // Alex, resident 100064, punched from the Arts Quad.
  async 6({fresh}){
    const result={},wanted={none:[[],.56684,'fight',.720052],timid:[['timid'],.26684,'run'],
      brave:[['brave'],.86684,'fight',.720052],hot:[['hot-headed'],.81684,'fight',.55]}
    for(const [name,[ids,temper,mode,counter]] of Object.entries(wanted)){
      const {page,go,done}=await fresh()
      await go(F);await force(page,ids);await blow(page)
      await page.screenshot({path:join(out,'fight-'+name+'-contact.jpg'),type:'jpeg',quality:92})
      const r=result[name]=await page.evaluate(()=>{
        const f=walk.crowd.encounters.active.get(100064),t=f.impact,m=walk.crowd.encounters.model,hp=m.hp
        const first={temper:f.temper,mode:f.mode,counter:f.counter-t,modes:[f.mode]}
        for(let i=0;i<200;i++){
          walk.step(1/60)
          if(first.lost===undefined&&m.hp<hp)first.lost=walk.p.elapsed-t
          if(!first.modes.includes(f.mode))first.modes.push(f.mode)
        }
        return first
      })
      await page.screenshot({path:join(out,'fight-'+name+'-end.jpg'),type:'jpeg',quality:92})
      await done()
      console.log(name,JSON.stringify(r))
      near(r.temper,temper);assert.equal(r.mode,mode)
      if(counter)near(r.counter,counter)
    }
    assert.ok(result.none.lost>=.8&&result.none.lost<=.9&&result.hot.lost>=.63&&result.hot.lost<=.73)
    assert.equal(result.timid.lost,undefined)
    return result
  },
  async 7({fresh}){
    const result={}
    for(const name of ['timid','brave']){
      const {page,go,done}=await fresh()
      await go(F);await force(page,[name]);await blow(page)
      const {frames,...rest}=await page.evaluate(()=>{
        const f=walk.crowd.encounters.active.get(100064),x=f.x,z=f.z,frames=[],path=[]
        for(let i=0;i<=180;i++){
          if(i%15===0){
            walk.traits.view([53.57,10.54,49.16],[46.57,6.54,42.16],72)
            frames.push(walk.renderer.domElement.toDataURL('image/png'))
            const dx=walk.p.x-f.x,dz=walk.p.z-f.z,d=Math.hypot(dx,dz)
            path.push({t:i/60,mode:f.mode,moved:Math.hypot(f.x-x,f.z-z),gap:d,facing:-(dx*Math.sin(f.a)+dz*Math.cos(f.a))/d})
          }
          walk.step(1/60)
        }
        return {frames,path}
      })
      frames.forEach((png,i)=>writeFileSync(join(out,'wide-'+name+'-'+String(i).padStart(2,'0')+'.png'),Buffer.from(png.split(',')[1],'base64')))
      result[name]=rest.path
      console.log(name,JSON.stringify(rest.path.at(-1)))
      await done()
    }
    const {page,go,done}=await fresh()
    await go(F)
    result.modes=[]
    for(let i=0;i<4;i++){
      await page.mouse.click(600,360)
      result.modes.push(await page.evaluate(()=>{
        for(let i=0;i<30;i++)walk.step(1/60)
        const f=walk.crowd.encounters.active.get(100064)
        return [f?.mode,f?.hits,f?.temper]
      }))
    }
    await done()
    console.log(JSON.stringify(result.modes))
    assert.ok(result.timid.at(-1).moved>4)
    assert.ok(result.brave.every(s=>s.gap<=3)&&result.brave.at(-1).facing>.95)
    assert.deepEqual(result.modes.map(m=>m[0]),['fight','fight','fight','run'])
    assert.deepEqual(result.modes.map(m=>m[1]),[1,2,3,4])
    return result
  },
  async 8({page,go,load}){return conversation(page,go,load)},
  async 9({page,go}){
    await go(F);await greet(page);await choose(page,activity)
    await choose(page,question)
    const first=await panel(page)
    assert.equal(first.text,lines[0])
    await page.keyboard.press('Escape')
    const escaped=await page.evaluate(()=>{walk.step(1/60);return [walk.city.open,walk.crowd.hold??null]})
    assert.deepEqual(escaped,[false,null])
    const alex=()=>page.evaluate(()=>walk.residents.service.resolve('city',100064))
    const id=await alex()
    await page.evaluate(id=>walk.traits.trust(id,-1),id)
    await greet(page)
    const wary=[await panel(page)]
    // The guarded question is gone as well, so open the second page directly.
    await page.evaluate(()=>{walk.city.ask(walk.crowd.selected.find(r=>r.id===100064));walk.step(1/60)})
    wary.push(await panel(page))
    for(const p of wary)assert.ok(p.choices.length&&!p.choices.includes(question))
    await page.keyboard.press('Escape')
    await page.evaluate(id=>{walk.traits.trust(id,0);walk.step(1/60)},id)
    await greet(page);await choose(page,activity);await choose(page,question)
    const second=await panel(page)
    assert.equal(second.text,lines[1])
    const struck=await page.evaluate(id=>{
      const r=walk.crowd.selected.find(r=>r.id===100064),heard=[]
      walk.crowd.encounters.strike(r,walk.p.elapsed,false,walk.p)
      walk.step(1/60)
      const now=[walk.city.open,walk.crowd.hold??null]
      for(let i=0;i<120;i++){walk.step(1/60);if(walk.city.open)heard.push(walk.city.panel.innerText)}
      return {now,heard,next:walk.traits.line(id)}
    },id)
    assert.deepEqual(struck,{now:[false,null],heard:[],next:'flirty'})
    return {first,escaped,wary,second,struck}
  },
  async 10({page,go}){
    const {derive,sums}=await import('../../../src/things/personality-traits/index.ts')
    const {createResidents}=await import('../../../src/things/resident-model/index.ts')
    const town=JSON.parse(readFileSync('public/assets/population.json')),r=createResidents(1023,town)
    await go(F)
    const result=await page.evaluate(async ids=>{
      await walk.streaming.auditTown()
      const t=walk.traits,s=walk.residents.service,alex=s.resolve('city',100064),band=n=>Math.min(2,Math.floor(n*3))
      const all=ids.map(id=>({id,base:s.get(id).personality.interest,interest:t.interest(id)}))
      const moves=all.map(p=>Math.sign(band(p.interest)-band(p.base)))
      return {alex:[t.interest(alex),t.eventInterest(alex),.1+.5*t.eventInterest(alex)],maya:t.interest('p0002'),
        bands:[0,1,-1].map(n=>moves.filter(m=>m===n).length)}
    },town.people.filter(p=>p.age>=18).map(p=>p.id))
    ;[.999999,.962482,.581241].forEach((n,i)=>near(result.alex[i],n))
    near(result.maya,.06922)
    assert.deepEqual(result.bands,[1365,394,200])

    // The live text service. Nora thanks the player, once per forced set.
    result.texts=await page.evaluate(()=>{
      const q=walk.messagingQA,s=q.service,numbers=walk.city.numbers
      walk.traits.trust('p0003',1)
      const receipt=numbers.commit(numbers.offer('p0003','meeting')()),out={phone:receipt.left??receipt,sent:[]}
      const add=()=>q.facts({producer:'traits-check',serial:s.serial('traits-check')+1,event:'traits-check/'+out.sent.length,expected:s.revision(),
        instant:q.now(),fact:{kind:'thanks',detail:'the books',party:'player',source:'traits-check',key:'note-'+out.sent.length,revision:1,
          speaker:'p0003',observed:q.now(),until:q.now()+3600000,evidence:'check',audience:['player']}})
      for(const set of [[],['outgoing'],['timid']]){
        walk.traits.force('p0003',set)
        const interest=walk.traits.interest('p0003'),{status}=add()
        q.advanceTo(q.now()+60000)
        const line=q.snapshot().lines.findLast(l=>l.from==='p0003')
        out.sent.push({set,interest,status,body:line?.body,voice:line?.words&&JSON.parse(line.words.key)[1]})
      }
      walk.traits.force('p0003',null)
      return out
    })
    console.log(JSON.stringify(result.texts))
    for(const m of result.texts.sent)assert.equal(m.voice,Math.min(2,Math.floor(m.interest*3)),JSON.stringify(m))
    assert.ok(new Set(result.texts.sent.map(m=>m.voice)).size>1)

    // The live calendar decides the 19:00 hockey game an hour before its doors.
    const guests=await page.evaluate(()=>{
      const q=walk.messagingQA;q.advanceTo(Date.parse('2026-09-17T22:05:00Z'));walk.step(1/60);walk.things.flush()
      const jobs=JSON.parse(localStorage.getItem('waterloo.thing.1.events-calendar')).data.ledger.jobs
      return jobs.filter(j=>j.decided).map(j=>({id:j.row.id,guests:[...j.guests.map(g=>[g.id,g.threshold]),
        ...Object.values(j.declines).flat().map(([id,,threshold])=>[id,threshold])]}))
    })
    result.events=guests.map(({id,guests})=>{
      let shifted=0
      for(const [person,threshold] of guests){
        const p=r.get(person)
        if(!p)continue
        const base=.1+.5*p.personality.interest,wanted=.1+.5*Math.min(1,Math.max(0,p.personality.interest+sums(derive(p)).social/400))
        const extra=threshold-wanted
        assert.ok(Math.abs(extra)<1e-6||Math.abs(extra-.25)<1e-6,person+' '+threshold+' '+wanted)
        if(Math.abs(base-wanted)>1e-6)shifted++
      }
      return {id,guests:guests.length,shifted}
    })
    console.log(JSON.stringify(result.events))
    assert.ok(result.events.some(e=>e.shifted))
    return result
  },
  async 11({page,go,load,fresh}){
    await go(F);await blow(page)
    const result=await page.evaluate(()=>{
      const e=walk.crowd.encounters,f=e.active.get(100064),before=f.temper,modes=new Set
      walk.traits.stop()
      const hooks=[e.temper,e.hot,walk.city.pastimes].map(h=>h===undefined)
      for(let i=0;i<60*20;i++){walk.step(1/60);if(e.active.get(100064)===f)modes.add(f.mode+' '+f.temper)}
      return {before,hooks,modes:[...modes]}
    })
    near(result.before,.51684)
    assert.deepEqual(result.hooks,[true,true,true])
    assert.ok(result.modes.every(m=>Math.abs(+m.split(' ')[1]-.51684)<1e-6))
    await go(F);await blow(page)
    result.after=await page.evaluate(()=>{const f=walk.crowd.encounters.active.get(100064);return [f.temper,f.hits]})
    near(result.after[0],.56684)

    const other=await fresh()
    result.failed=await other.page.evaluate(async()=>{
      walk.traits.failNext();await walk.residents.restart()
      return [walk.things.ready,walk.traits===undefined,walk.crowd.encounters.temper===undefined,walk.city.pastimes===undefined]
    })
    assert.deepEqual(result.failed,[true,true,true,true])
    await other.go(F);await greet(other.page);await choose(other.page,activity)
    result.without=(await panel(other.page)).choices
    assert.deepEqual(result.without,['Back','See you around'])
    await other.page.keyboard.press('Escape')
    await other.page.evaluate(()=>walk.residents.restart())
    result.again=await conversation(other.page,other.go,other.load,'again-')
    await other.done()
    return result
  },
  async 12({page}){
    const {personalities}=await import('../../../src/things/personality-traits/index.ts')
    const {createResidents}=await import('../../../src/things/resident-model/index.ts')
    const town=JSON.parse(readFileSync('public/assets/population.json')),{service}=personalities(createResidents(1023,town))
    const result=count(town,service),rows=Object.values(result.activities)
    assert.equal(result.people,2077)
    assert.deepEqual(rows.map(r=>r.without),[1433,570,670,428,532,1236])
    assert.deepEqual(rows.map(r=>r.with),[1431,568,683,433,547,1249])
    for(const r of rows)assert.ok(r.least>=20&&r.most<=980)
    // The running game must answer with the same cutoffs.
    const bases={household:695,shopping:263,social:340,sport:199,active:258,passive:592}
    const asked=town.people.filter(p=>p.age>=15).map(p=>p.id)
    const live=await page.evaluate(async([ids,bases])=>{
      await walk.streaming.auditTown()
      return ids.map(id=>Object.entries(bases).map(([a,n])=>walk.traits.cutoff(id,a,n)))
    },[asked,bases])
    assert.deepEqual(live,asked.map(id=>Object.entries(bases).map(([a,n])=>service.cutoff(id,a,n))))
    return {...result,live:live.length}
  },
  async 13({page}){
    const wanted={p0004:[['punctual','dog-lover','tidy'],-15,'06:30'],p0161:[['homebody','night-owl','energetic'],-23,'07:47'],
      p0269:[['playful','early-bird','punctual'],9,'05:54']}
    const result=await page.evaluate(async habits=>{
      await walk.streaming.auditTown()
      const t=walk.traits
      return Object.fromEntries(habits.map(([id,habit])=>[id,{traits:t.traits(id),wake:t.wake(id,habit),styles:t.styles(id),
        hobbies:t.hobbies(id).map(h=>h.hobby+' ('+h.family+')'),active:t.hobby(id,'active')?.hobby}]))
    },Object.keys(wanted).map(id=>[id,habit(id)]))
    for(const [id,[traits,offset,time]] of Object.entries(wanted)){
      const r=result[id]
      r.habit=habit(id)-420;r.time=[r.wake/60|0,r.wake%60].map(n=>String(n).padStart(2,'0')).join(':')
      assert.deepEqual([r.traits,r.habit,r.time],[traits,offset,time])
    }
    assert.deepEqual(result.p0004.styles,['classic','outdoors'])
    assert.deepEqual(result.p0004.hobbies,['train timetables (passive)','dog park visits (active)','closet organizing (passive)'])
    assert.equal(result.p0004.active,'dog park visits')
    return result
  },
  // Every answer fits on a desktop and on a phone, in both languages.
  async 14({page,go,load}){
    const {catalogue}=await import('../../../src/things/personality-traits/index.ts')
    const rows=new Map((await import('../../../src/things/personality-traits/messages.ts')).traitMessages.map(m=>[m.id,m]))
    const screens=[['desktop',960,540],['phone',390,844]],result={},fits=result.fits=[]
    const said=(id,locale)=>rows.get('personality-traits.line.'+id)[locale]+(locale==='en-CA'?" Lately it's mostly ":' Ces temps-ci, c’est surtout ')+
      rows.get('personality-traits.hobby.'+id)[locale]+'.'
    for(const locale of ['en-CA','fr-CA']){
      if(locale==='fr-CA'){
        await page.evaluate(([key,data])=>{walk.things.stop();localStorage.setItem(key,JSON.stringify({version:1,data}))},
          [stored+'localized-text-system',{locale,text:1,subtitle:1}])
        await load(true,true)
      }
      await go(F);await greet(page)
      await page.evaluate(()=>{walk.city.ask(walk.crowd.selected.find(r=>r.id===100064));walk.step(1/60)})
      // The control keeps its English name, while its label is translated.
      await page.locator('#phonePanel button[data-control="'+question+'"]').click()
      await page.evaluate(()=>walk.step(1/60))
      for(const [name,width,height] of screens){
        await page.setViewportSize({width,height})
        // The resize clears the canvas a frame later, so draw after it.
        await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[width,height])
        await page.evaluate(async()=>{await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));walk.step(1/60);walk.render()})
        const now=result[name+' '+locale]=await panel(page)
        assert.equal(now.text,locale==='en-CA'?lines[0]:said('calm',locale))
        assert.ok(!now.cut,name)
        await page.screenshot({path:join(out,'14-'+name+'-'+locale+'.png')})
        let longest=0
        for(const t of catalogue){
          await page.evaluate(()=>walk.traits.reset())
          await force(page,[t.id])
          await page.evaluate(()=>{walk.city.pastime(walk.crowd.selected.find(r=>r.id===100064));walk.step(1/60)})
          const next=await panel(page)
          assert.equal(next.text,said(t.id,locale));assert.ok(!next.cut,t.id+' '+name+' '+locale)
          if(next.text.length>longest){
            longest=next.text.length
            await page.screenshot({path:join(out,'14-longest-'+name+'-'+locale+'.png')})
          }
        }
        await page.evaluate(()=>walk.traits.reset())
        await page.evaluate(()=>{walk.city.pastime(walk.crowd.selected.find(r=>r.id===100064));walk.step(1/60)})
        fits.push({name,locale,answers:catalogue.length,longest})
      }
      await page.setViewportSize({width:960,height:540})
    }
    return result
  },
  async 15({page,go}){
    await go(F)
    const wide=async label=>{
      const {png,...info}=await page.evaluate(()=>{
        walk.traits.view([53.57,10.54,49.16],[46.57,6.54,42.16],72)
        const {calls,triangles,textures}=walk.info()
        return {png:walk.renderer.domElement.toDataURL('image/png'),calls,triangles,textures}
      })
      const file=join(out,label+'.png')
      writeFileSync(file,Buffer.from(png.split(',')[1],'base64'))
      return {file,info}
    }
    const people=await page.evaluate(()=>{
      const r=walk.residents.service
      return walk.crowd.selected.map(a=>{
        const id=r.resolve('city',a.id)
        return {body:a.id,person:id,age:r.get(id)?.age,traits:walk.traits.traits(id),styles:walk.traits.styles(id),hobbies:walk.traits.hobbies(id).map(h=>h.hobby)}
      })
    })
    assert.equal(people.length,43)
    for(const p of people)if(p.age>=3)assert.ok(p.styles.length&&p.hobbies.length===p.traits.length,JSON.stringify(p))
    // Connect these two and change this check once either one is built.
    const {existsSync}=await import('node:fs')
    for(const id of ['wardrobe-generator','daily-routine-planner'])assert.ok(!existsSync('src/things/'+id),id+' is built')
    const on=await wide('15-on')
    await page.evaluate(()=>walk.traits.enable(false))
    const off=await wide('15-off')
    await page.evaluate(()=>walk.traits.enable(true))
    const toggle=await difference(on.file,off.file)
    assert.deepEqual(on.info,off.info);assert.deepEqual(toggle,{pixels:0,max:0})
    await force(page,['scatterbrained','impatient'])
    const trips=await page.evaluate(()=>{
      const t=walk.traits,id=walk.residents.service.resolve('city',100064),planned=1080
      return {lead:t.modifiers(id).lead,optional:planned-t.lead(id),duty:planned-t.lead(id,true),planned}
    })
    assert.deepEqual(trips,{lead:-6,optional:1086,duty:1080,planned:1080})
    return {wardrobe:'wardrobe not connected',planner:'planner not connected',toggle,info:on.info,trips,people}
  },
  // The remaining test controls, used by the checks of later milestones.
  async controls({page,go}){
    await go(F)
    const result=await page.evaluate(()=>{
      const t=walk.traits,r=walk.residents.service,id=r.resolve('city',100064),serial=r.serial('personality-traits')
      const camera=JSON.stringify([walk.chase.camera.matrixWorld.elements,walk.chase.camera.fov])
      const base=[t.temper(id),t.interest(id),t.eventInterest(id)]
      t.force(id,['timid','anxious'])
      const forced=[t.temper(id),t.modifiers(id).courage,t.modifiers(id).composure]
      t.force(id,null)
      t.trust(id,-1);const low=[r.edge(id,'player').trust,walk.city.state.remember(100064).trust]
      t.trust(id,2);const high=[r.edge(id,'player').trust,walk.city.state.remember(100064).trust]
      t.told(id,t.line(id));t.force(id,['brave']);t.reset()
      t.view([53.57,10.54,49.16],[46.57,6.54,42.16],72)
      return {png:walk.renderer.domElement.toDataURL('image/png'),base,forced,low,high,after:t.traits(id),line:t.line(id),
        saved:r.serial('personality-traits')===serial,camera:camera===JSON.stringify([walk.chase.camera.matrixWorld.elements,walk.chase.camera.fov])}
    })
    const {png,...rest}=result
    writeFileSync(join(out,'quad-wide.png'),Buffer.from(png.split(',')[1],'base64'))
    const close=(a,b)=>a.forEach((n,i)=>assert.ok(Math.abs(n-b[i])<1e-6,a+' vs '+b))
    close(rest.base,[.51684,.999999,.962482]);close(rest.forced,[.16684,-40,-40])
    assert.deepEqual([rest.low,rest.high],[[-1,-1],[2,2]])
    assert.deepEqual([rest.after,rest.line],[['calm','foodie','flirty'],'calm'])
    assert.ok(rest.saved&&rest.camera)
    return rest
  }
}

await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]
    browser=await chromium.launch({channel:process.env.CHANNEL??'chrome',args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    async function open(){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1}),errors=[]
      page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
      page.on('pageerror',e=>errors.push(String(e)))
      page.on('console',m=>{if(m.type()==='error')console.error(m.text())})
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.addInitScript(t=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
        Date.now=()=>t
        localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear'}))
        const raf=requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>raf(t=>{if(window.walk)walk.freeze();f(t)})
      },epoch)
      async function go(place){
        await page.evaluate(async([x,z,yaw,pitch])=>{
          await walk.go(x,z,yaw,pitch)
          await walk.streaming.drain()
          walk.chase.distance=2.7;walk.chase.place(yaw,pitch);walk.update(0,true);walk.render()
        },place)
        await page.waitForLoadState('networkidle')
      }
      async function load(again=false,reset=!again){
        if(again)await page.reload()
        else await page.goto(url+'?qa')
        await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready')&&
          getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:180000})
        await page.evaluate(async([epoch,reset])=>{
          await document.fonts.ready
          walk.residents.pin();walk.clockQA.pin(epoch,'Clear')
          if(reset)walk.traits?.reset()
        },[epoch,reset])
        await go(L)
      }
      async function shot(label,wide){
        const {png,info}=await page.evaluate(wide=>{
          walk.residents.renderPair(wide)
          const {calls,triangles,textures}=walk.info()
          return {png:walk.renderer.domElement.toDataURL('image/png'),info:{calls,triangles,textures}}
        },wide)
        const file=join(out,label+'.png')
        writeFileSync(file,Buffer.from(png.split(',')[1],'base64'))
        await page.screenshot({path:join(out,label+'.jpg'),quality:92,type:'jpeg'})
        return {file,...info}
      }
      async function compare(label,wide,shot,result){
        const on=await shot(label+'-on',wide)
        await page.evaluate(()=>walk.traits.enable(false))
        const off=await shot(label+'-off',wide)
        await page.evaluate(()=>walk.traits.enable(true))
        result.toggle=await difference(on.file,off.file)
        assert.deepEqual([on.calls,on.triangles,on.textures],[off.calls,off.triangles,off.textures])
        assert.deepEqual(result.toggle,{pixels:0,max:0})
        result.info={calls:on.calls,triangles:on.triangles,textures:on.textures}
        if(!values.baseline)return
        const folder=resolve(values.baseline),files=readdirSync(folder).filter(f=>f.startsWith(label+'-')&&f.endsWith('.png')).sort()
        assert.ok(files.length)
        result.withoutFeature=await Promise.all(files.map(f=>difference(on.file,join(folder,f))))
        console.log(label,JSON.stringify(result.withoutFeature))
        assert.ok(result.withoutFeature.some(d=>!d.pixels),'No matching capture without the feature')
      }
      await load()
      async function done(){assert.deepEqual(errors,[]);await page.close()}
      return {page,load,go,shot,compare,done}
    }
    for(const name of wanted){
      // Checks that compare fresh pages open their own.
      const alone=['6','7'].includes(name),first=alone?{done(){}}:await open()
      try{
        const result=await steps[name]({...first,fresh:open})
        await first.done()
        writeFileSync(join(out,name+'.json'),JSON.stringify(result,null,2))
        console.log('Passed',name)
      }catch(error){
        // One failure does not hide the result of the cases after it.
        console.error('Failed',name,error);process.exitCode=1
        for(const c of browser.contexts())await c.close()
      }
    }
  }finally{await browser?.close();server.kill()}
})
