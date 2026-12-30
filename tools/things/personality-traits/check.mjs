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

const {values}=parseArgs({options:{case:{type:'string'},out:{type:'string'},baseline:{type:'string'},motion:{type:'string'}}})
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

const lengths={palms:1.7,shrink:3,jab:2.2,watch:1.6,dance:3.9,cross:4,laugh:1.6,wave:1.72,gaze:2.6,brush:1.8,scan:2.4,stretch:3}
/** Shared page helpers. Alex is resident 100064 and faces the player at the quad. */
const setup=`
  var alex=()=>{
    const t=walk.traits,id=walk.residents.service.resolve('city',100064)
    return {t,id,row:()=>walk.crowd.selected.find(s=>s.id===100064),person:()=>walk.crowd.selected.find(s=>s.id===100064).actor.person}
  }
  /** Alex carries a bag in the left hand, which rules out seven of the gestures. */
  var bare=()=>{
    const e=walk.crowd.encounters,issued=e.issuedBag
    e.issuedBag=n=>n===100064?false:issued?.(n)
    for(let i=0;i<30;i++)walk.step(1/60)
  }
  /** Nobody else gestures, so the limits on the crowd cannot hold Alex back. */
  var alone=()=>{for(const s of walk.crowd.selected)if(s.id!==100064)walk.traits.force(walk.residents.service.resolve('city',s.id),[])}
  /** Alex alone from a camera that far away, turned from their front. */
  var look=(far,turn,fov=34)=>{
    const s=alex().row(),a=s.a+turn,shown=[walk.avatar,...walk.crowd.selected.filter(o=>o!==s).map(o=>o.actor.person)].filter(p=>p.group.visible)
    for(const p of shown)p.group.visible=false
    walk.traits.view([s.x-Math.sin(a)*far,s.y+1.35,s.z-Math.cos(a)*far],[s.x,s.y+1.02,s.z],fov)
    for(const p of shown)p.group.visible=true
    return walk.renderer.domElement.toDataURL('image/jpeg',.9)
  }
  /** Least gaps in metres between the skin of the hands, the trunk and the two arms. */
  var clearance=person=>{
    person.group.updateMatrixWorld(true)
    const parts={trunk:[],L:[],R:[],handL:[],handR:[]}
    person.model.traverse(o=>{
      if(!o.isSkinnedMesh||!o.visible)return
      const {skinIndex:index,skinWeight:weight,position}=o.geometry.attributes
      for(let i=0;i<position.count;i+=1){
        let best=0
        for(let j=1;j<4;j++)if(weight.getComponent(i,j)>weight.getComponent(i,best))best=j
        const name=o.skeleton.bones[index.getComponent(i,best)].name,v=o.localToWorld(o.getVertexPosition(i,person.group.position.clone()))
        if(/^(Spine|Chest)$/.test(name))parts.trunk.push(v)
        const side=/^(Fore|Hand)([LR])$/.exec(name)
        if(side){parts[side[2]].push(v);if(side[1]==='Hand')parts['hand'+side[2]].push(v)}
      }
    })
    const gap=(a,b)=>{let d=Infinity;for(const v of a)for(const w of b)d=Math.min(d,v.distanceToSquared(w));return +Math.sqrt(d).toFixed(3)}
    const wrist=side=>person.group.worldToLocal(person.bones['Hand'+side].getWorldPosition(person.group.position.clone())).toArray().map(n=>+n.toFixed(3))
    return {chest:[gap(parts.handL,parts.trunk),gap(parts.handR,parts.trunk)],arms:gap(parts.L,parts.R),left:wrist('L'),right:wrist('R')}
  }
`
const only=values.motion?.split(',')
const tally=list=>list.reduce((n,k)=>({...n,[k]:(n[k]??0)+1}),{})
/** Tiles pictures in the order given, row by row. */
async function sheet(name,pictures,columns,w=320,h=300){
  const c=createCanvas(columns*w,Math.ceil(pictures.length/columns)*h),pen=c.getContext('2d')
  for(const [i,url] of pictures.entries()){
    const image=await loadImage(Buffer.from(url.split(',')[1],'base64')),x=i%columns*w,y=Math.floor(i/columns)*h
    const s=Math.max(w/image.width,h/image.height),u=w/s,v=h/s
    pen.drawImage(image,(image.width-u)/2,(image.height-v)/2,u,v,x,y,w,h)
  }
  writeFileSync(join(out,name+'.jpg'),c.toBuffer('image/jpeg',92))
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
  // One forced trait at a time, from the restart of the schedule until the arms are back.
  async 16({fresh}){
    const table=(await import('../../../src/things/personality-traits/index.ts')).catalogue.map(({id,trigger,motion})=>({id,trigger,motion}))
      .filter(t=>!only||only.includes(t.id))
    const size=Math.ceil(table.length/2)
    // Two pages share the sixty traits. Each page needs over 4 GB.
    const parts=await Promise.all([0,1].map(async part=>{
      const {page,go,done}=await fresh()
      await go(F)
      const result=await page.evaluate(async({setup,lengths,table,last})=>{
      eval(setup)
      bare();alone()
      const {t,id,person,row}=alex(),seats=[...walk.crowd.seats.at(46.57,42.16)].filter(s=>s.id===100064),rows=[],pictures=[]
      const joints=()=>Object.fromEntries(Object.entries(person().bones).map(([n,b])=>[n,b.quaternion.clone()]))
            for(const {id:trait,trigger,motion} of table){
        const seated=trigger==='sit'&&motion!=='stretch'
        for(const s of seats)s.action=seated?'seated':'talk'
        for(let i=0;i<20;i++)walk.update(1/60)
        t.force(id,[trait]);t.tell(id,trigger);t.clock(walk.p.elapsed)
        const zero=walk.p.elapsed,seen=[]
        let start,end,worst=0
        for(let i=0;i<720;i++){
          walk.update(1/60)
          const now=walk.p.elapsed-zero,tell=t.tell(id)
          if(tell&&start===undefined)start=now
          if(tell)seen.push(tell.motion)
          if(!tell&&start!==undefined&&end===undefined){
            end=now
            // The same frame again, without the gesture hook.
            const hook=walk.crowd.tell,on=joints()
            walk.crowd.tell=undefined;walk.update(0);const off=joints();walk.crowd.tell=hook
            for(const n in on)worst=Math.max(worst,on[n].angleTo(off[n]))
          }
          if(start!==undefined&&Math.abs(now-start-.6*lengths[motion])<1/120){walk.render();pictures.push(walk.renderer.domElement.toDataURL('image/jpeg',.9))}
        }
        rows.push({trait,trigger,motion,seated,start,length:end-start,shown:[...new Set(seen)],worst,again:t.trace().filter(s=>s.person===id).length})
        await new Promise(r=>setTimeout(r))
      }
      if(!last)return {rows,pictures}
      for(const s of seats)s.action='talk'
      for(let i=0;i<20;i++)walk.update(1/60)
      // With nothing to react to, the strongest quiet trait shows ten seconds late.
      t.force(id,['calm']);t.tell(id,null);t.clock(walk.p.elapsed)
      const zero=walk.p.elapsed,sees=t.sees(id),due=t.due(id)
      let fallback
      for(let i=0;i<1140&&fallback===undefined;i++){walk.update(1/60);if(t.tell(id))fallback=walk.p.elapsed-zero}
      return {rows,pictures,sees,fallback,name:t.tell(id)?.motion}
      },{setup,lengths,table:table.slice(part*size,(part+1)*size),last:part===1})
      await done()
      return result
    }))
    const pictures=parts.flatMap(p=>p.pictures),rest={...parts[1],rows:parts.flatMap(p=>p.rows)}
    delete rest.pictures
    await sheet('16',pictures,10,192,108)
    const close=(a,b,c)=>assert.ok(Math.abs(a-b)<=c,a+' vs '+b)
    for(const r of rest.rows){
      try{
        close(r.start,7,.05);close(r.length,lengths[r.motion],.05)
        assert.deepEqual(r.shown,[r.motion]);assert.ok(r.worst<.01);assert.equal(r.again,1)
      }catch(error){console.error(JSON.stringify(r));throw error}
    }
    assert.equal(rest.name,'palms');close(rest.fallback,17,.05)
    assert.ok(!rest.sees.includes('traffic'))
    return rest
  },
  async 17({page,go,fresh}){
    const run=async(p,visit,on)=>{
      await visit(F)
      return p.evaluate(async on=>{
        const t=walk.traits,{service}=walk.residents,trail=[]
        t.enable(on);t.clock(walk.p.elapsed)
        let most=0,here=new Set()
        // A resident who leaves the selected crowd and returns starts a new stay.
        const pictures=[],stay=new Map(),stays=[]
        for(let i=1;i<=10800;i++){
          walk.update(1/60)
          if(on){
            const ids=new Set(walk.crowd.selected.map(s=>service.resolve('city',s.id)))
            for(const id of ids)if(!here.has(id))stay.set(id,(stay.get(id)??0)+1)
            here=ids
            for(const s of t.trace().slice(stays.length))stays.push(stay.get(s.person))
          }
          if(on)most=Math.max(most,walk.crowd.selected.filter(s=>t.tell(service.resolve('city',s.id))).length)
          if(i%30===0)trail.push(walk.crowd.selected.map(s=>[s.id,s.x,s.z,s.a]).sort((a,b)=>a[0]-b[0]))
          if(on&&i%1200===0){t.view([53.57,10.54,49.16],[46.57,6.54,42.16],72);pictures.push(walk.renderer.domElement.toDataURL('image/jpeg',.9))}
          if(i%600===0)await new Promise(r=>setTimeout(r))
        }
        return {most,trail,pictures,starts:t.trace().map((s,i)=>({...s,stay:stays[i]})),cost:t.cost()}
      },on)
    }
    const other=await fresh(),[on,off]=await Promise.all([run(page,go,true),run(other.page,other.go,false)])
    await other.done()
    await sheet('17',on.pictures,3,480,270)
    const {starts}=on
    for(const [i,a] of starts.entries())for(const b of starts.slice(i+1)){
      if(a.person===b.person&&a.stay===b.stay)assert.ok(b.time-a.time>=35-1e-6,JSON.stringify([a,b]))
      if(a.motion===b.motion&&b.time-a.time<6)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=8,JSON.stringify([a,b]))
    }
    assert.ok(on.most<=3);assert.ok(starts.length>20);assert.ok(starts.every(s=>s.stay))
    const again=starts.filter((s,i)=>starts.slice(0,i).some(o=>o.person===s.person&&o.stay===s.stay)).length
    assert.ok(again)
    let moved=0,compared=0
    for(const [i,row] of on.trail.entries()){
      const mate=new Map(off.trail[i].map(r=>[r[0],r]))
      for(const [id,x,z,a] of row){
        const b=mate.get(id)
        if(!b)continue
        compared++;moved=Math.max(moved,Math.hypot(x-b[1],z-b[2]))
      }
    }
    const result={most:on.most,starts:starts.length,motions:tally(starts.map(s=>s.motion)),traits:new Set(starts.map(s=>s.trait)).size,
      people:new Set(starts.map(s=>s.person)).size,again,returned:new Set(starts.filter(s=>s.stay>1).map(s=>s.person)).size,compared,moved,perFrame:on.cost/10800}
    console.log(JSON.stringify(result))
    assert.equal(moved,0)
    return result
  },
  async 18({fresh}){
    const result={}
    for(const kind of ['blow','talk','prop','pause']){
      const {page,go,done}=await fresh()
      await go(F)
      await page.waitForFunction(()=>walk.city.satchels.model!==undefined)
      const begun=await page.evaluate(setup=>{
        eval(setup);bare();alone()
        const {t,id}=alex()
        t.force(id,['stubborn']);t.tell(id,'bump');t.clock(walk.p.elapsed)
        for(let i=0;i<600&&!t.tell(id);i++)walk.step(1/60)
        while(t.tell(id).elapsed<1-1e-6)walk.step(1/60)
        return t.tell(id)
      },setup)
      assert.equal(begun.motion,'cross');assert.ok(Math.abs(begun.elapsed-1)<.02)
      if(kind==='pause'){
        const read=()=>page.evaluate(setup=>{eval(setup);const {t,id,person}=alex()
          return {tell:t.tell(id),time:walk.p.elapsed,bones:Object.values(person().bones).flatMap(b=>b.quaternion.toArray())}},setup)
        const before=await read()
        await page.evaluate(()=>walk.freeze(false))
        await page.keyboard.press('Escape');await page.waitForTimeout(5000)
        const after=await read()
        await page.screenshot({path:join(out,'18-pause.jpg'),type:'jpeg',quality:92})
        // The key press can reach the page one frame late.
        const slip=after.time-before.time
        assert.ok(slip<.2,'Not paused '+slip)
        await page.waitForTimeout(300)
        assert.deepEqual(await read(),after)
        await page.keyboard.press('Escape')
        const left=await page.evaluate(setup=>{
          eval(setup);const {t,id}=alex(),from=t.tell(id).elapsed,start=walk.p.elapsed
          for(let i=0;i<240&&t.tell(id);i++)walk.step(1/60)
          return {from,left:walk.p.elapsed-start}
        },setup)
        assert.ok(Math.abs(left.from+left.left-4)<.05,JSON.stringify(left))
        result.pause={slip,...left}
      }else{
        const held=await page.evaluate(()=>walk.p.elapsed)
        if(kind==='blow')await page.mouse.click(600,360)
        if(kind==='talk')await page.keyboard.press('e')
        if(kind==='prop')await page.evaluate(setup=>{eval(setup);const {id}=alex();walk.moods.hold(id,'L');walk.moods.hold(id,'R')},setup)
        const r=await page.evaluate(({setup,kind})=>{
          eval(setup)
          const {t,id,person,row}=alex(),e=walk.crowd.encounters,zero=walk.p.elapsed
          let taken,gone,worst=0,again=false
          for(let i=0;i<300;i++){
            walk.step(1/60)
            const now=walk.p.elapsed-zero
            if(taken===undefined&&(kind==='prop'||(kind==='blow'?e.active.has(100064):walk.crowd.hold===100064)))taken=now
            const tell=t.tell(id)
            if(taken!==undefined&&gone===undefined&&!tell)gone=now
            else if(gone!==undefined&&tell)again=true
            if(gone!==undefined&&i%10===0&&!person().body?.controlled){
              const arms=()=>['ArmL','ForeL','HandL','ArmR','ForeR','HandR'].map(n=>person().bones[n].quaternion.clone()),on=arms(),hook=walk.crowd.tell
              walk.crowd.tell=undefined;walk.update(0);const off=arms();walk.crowd.tell=hook
              worst=Math.max(worst,...on.map((q,j)=>q.angleTo(off[j])))
            }
          }
          return {taken,gone,worst,again,mode:e.active.get(100064)?.mode}
        },{setup,kind})
        result[kind]=r
        await page.screenshot({path:join(out,'18-'+kind+'.jpg'),type:'jpeg',quality:92})
        assert.ok(r.taken!==undefined,kind+' never began')
        assert.ok(r.gone-r.taken<=.12+1/60+1e-6,JSON.stringify(r));assert.ok(!r.again);assert.ok(r.worst<1e-4,JSON.stringify(r))
      }
      await done()
    }
    return result
  },
  async 19({page,go}){
    await go(F)
    const read=(iso,sky)=>page.evaluate(([t,sky,setup])=>{
      eval(setup);walk.clockQA.pin(t,sky);for(let i=0;i<30;i++)walk.step(1/60)
      const {t:api,id}=alex()
      return {minute:walk.waterloo.value.minute,sees:api.sees(id),selected:walk.crowd.selected.length}
    },[Date.parse(iso),sky,setup])
    const result={late:await read('2026-09-18T02:30:00Z','Clear')}
    await page.screenshot({path:join(out,'19-late.jpg'),type:'jpeg',quality:92})
    result.early=await read('2026-09-17T11:30:00Z','Clear');result.wet=await read('2026-09-17T21:03:00Z','Rain')
    await page.screenshot({path:join(out,'19-wet.jpg'),type:'jpeg',quality:92})
    result.dry=await read('2026-09-17T21:03:00Z','Clear')
    console.log(JSON.stringify(result))
    const has=(name,...wanted)=>['early','late','wet'].forEach(t=>assert.equal(result[name].sees.includes(t),wanted.includes(t),name+' '+t))
    has('late','late');has('early','early');has('wet','wet');has('dry')
    assert.deepEqual(Object.values(result).map(r=>r.selected),[43,43,43,43])
    assert.deepEqual([result.late,result.early].map(r=>Math.floor(r.minute)),[1350,450])
    return result
  },
  async 20({page,go}){
    const places={lester:L,quad:F,park:[388.976,421.801,Math.atan2(2.2,0),.2],east:[1404,415,0,.17],kitchener:[3840,2050,0,.17]},result={}
    for(const [name,place] of Object.entries(places)){
      try{await go(place)}catch(error){
        assert.ok(name==='kitchener'&&/Unavailable destination/.test(error),name+' '+error)
        result[name]='Unavailable destination';continue
      }
      const {pictures,...rest}=await page.evaluate(async name=>{
        const t=walk.traits,{service}=walk.residents,pictures=[],empty=new Set(),people=new Set()
        t.reset();t.clock(walk.p.elapsed)
        let best=0,walker=Infinity,dog=false
        for(let i=1;i<=3600;i++){
          walk.update(1/60)
          for(const s of i%60?[]:walk.crowd.selected){
            const id=service.resolve('city',s.id),p=service.get(id)
            people.add(id)
            if((p?.age??0)>=3&&!t.traits(id).length)empty.add(id)
          }
          const w=walk.crowd.selected.find(s=>s.id===67)
          if(w)walker=Math.min(walker,Math.hypot(w.x-walk.p.x,w.z-walk.p.z))
          dog||=walk.crowd.dogs.visible.has(67)
          if(i%450===0){walk.render();pictures.push(walk.renderer.domElement.toDataURL('image/jpeg',.9))}
          if(i%600===0)await new Promise(r=>setTimeout(r))
        }
        const starts=t.trace()
        return {pictures,people:people.size,empty:[...empty],starts:starts.length,motions:[...new Set(starts.map(s=>s.motion))],
          ...(name==='park'?{walker,dog}:{}),ms:t.cost()/3600}
      },name)
      await sheet('20-'+name,pictures,4,480,270)
      result[name]=rest
      console.log(name,JSON.stringify(rest))
      assert.deepEqual(rest.empty,[]);assert.ok(rest.starts>=1)
      if(name==='park')assert.ok(rest.walker<=6)
    }
    return result
  },
  // Twelve shuffled clips as contact sheets for a reader who has not seen the spec.
  async 21({page,go}){
    await go(F)
    const chosen={palms:'honest',shrink:'shy',jab:'hot-headed',watch:'impatient',dance:'party-animal',cross:'stubborn',laugh:'goofy',
      wave:'outgoing',gaze:'outdoorsy',brush:'tidy',scan:'suspicious',stretch:'energetic'}
    const {catalogue}=await import('../../../src/things/personality-traits/index.ts'),{random}=await import('../../../src/geo.ts')
    const rng=random(12345),mix=list=>{const a=[...list];for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
    const clips=mix(Object.keys(chosen)).map(motion=>{
      const trait=chosen[motion],wrong=[]
      for(const t of mix(catalogue))if(wrong.length<3&&t.motion!==motion&&!wrong.some(w=>w.motion===t.motion))wrong.push(t)
      return {motion,trait,trigger:catalogue.find(t=>t.id===trait).trigger,choices:mix([trait,...wrong.map(t=>t.id)])}
    })
    for(const [i,{trait,trigger}] of clips.entries()){
      const frames=await page.evaluate(({setup,trait,trigger,first})=>{
        eval(setup)
        if(first){bare();alone()}
        const {t,id}=alex(),frames=[]
        t.force(id,[trait]);t.tell(id,trigger);t.clock(walk.p.elapsed)
        for(let i=0;i<1200;i++){walk.update(1/60);if(i%15===0)frames.push(look(2.6,.3,38))}
        return frames
      },{setup,trait,trigger,first:!i})
      await sheet('21-clip-'+(i+1)+'a',frames.slice(0,40),8,240,270);await sheet('21-clip-'+(i+1)+'b',frames.slice(40),8,240,270)
    }
    writeFileSync(join(out,'21-questions.json'),JSON.stringify(clips.map((c,i)=>({clip:i+1,choices:c.choices})),null,1))
    return clips
  },
  async 22({page,go}){
    await go(F)
    const result=await page.evaluate(async()=>{
      const t=walk.traits,{service}=walk.residents,info=()=>{const {calls,triangles,textures}=walk.info();return {calls,triangles,textures}}
      for(let i=0;i<120;i++)walk.step(1/60)
      t.clock(walk.p.elapsed)
      walk.render();const on=info(),hook=walk.crowd.tell
      t.enable(false);walk.crowd.tell=undefined;walk.update(0);walk.render();const off=info()
      walk.crowd.tell=hook;t.enable(true)
      const runs=[]
      for(const live of [true,false]){
        t.enable(live);t.clock(walk.p.elapsed)
        const begin=performance.now()
        for(let i=0;i<600;i++)walk.step(1/60)
        runs.push({live,frames:performance.now()-begin,cost:t.cost(),starts:t.trace().length})
        await new Promise(r=>setTimeout(r))
      }
      t.enable(true)
      const people=walk.homes.town.people.slice(0,300).map(p=>p.id)
      for(const id of people)t.traits(id)
      const ids=walk.crowd.selected.map(s=>service.resolve('city',s.id)),times=[]
      for(let i=0;i<20;i++){
        t.enable(true)
        for(const id of ids){const from=performance.now();t.traits(id);times.push(performance.now()-from)}
      }
      times.sort((a,b)=>a-b)
      return {on,off,runs,assignments:times.length,median:times[times.length>>1],worst:times.at(-1),bytes:ids.reduce((n,id)=>n+JSON.stringify([t.traits(id),t.modifiers(id)]).length*2,0)/ids.length}
    })
    console.log(JSON.stringify(result))
    assert.deepEqual(result.on,result.off)
    assert.ok(result.runs[0].cost<=180&&result.runs[0].starts>0);assert.equal(result.assignments,860)
    assert.ok(result.median<=1);assert.ok(result.bytes<2048)
    return result
  },
  // Both levels of detail of every held pose, beside the same pair without the feature.
  async 23({page,go}){
    await go(F)
    const rows=await page.evaluate(({setup,lengths})=>{
      eval(setup);bare();alone()
      const {t,id,row}=alex(),gl=walk.renderer.getContext(),rows=[],{width,height}=walk.renderer.domElement
      const s=row(),at=[s.x,s.y+1,s.z],line=[7,4,7],size=Math.hypot(...line)
      const read=(mode,far)=>{
        t.detail(mode);t.view(at.map((n,i)=>n+line[i]/size*far),at,72)
        const p=new Uint8Array(width*height*4);gl.readPixels(0,0,width,height,gl.RGBA,gl.UNSIGNED_BYTE,p)
        return p
      }
      const compare=(a,b)=>{const at=new Set();let max=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d>1){at.add(i>>2);max=Math.max(max,d)}}return {at,max}}
      walk.step(1/60)
      const base={},plain={}
      for(const far of [3,12,25,44])base[far]=compare(plain[far]=read('auto',far),read('full',far))
      for(const motion of t.motions){
        t.hold(id,motion,.6*lengths[motion]);walk.update(0)
        for(const far of [3,12,25,44]){
          const auto=read('auto',far),d=compare(auto,read('full',far))
          rows.push({motion,far,shown:compare(auto,plain[far]).at.size,pixels:d.at.size,max:d.max,base:base[far].at.size,added:[...d.at].filter(i=>!base[far].at.has(i)).length})
        }
      }
      t.hold(id,null);t.detail('auto')
      return rows
    },{setup,lengths})
    assert.equal(rows.length,48);assert.ok(rows.every(r=>r.shown>(r.far<20?50:0)),'Nothing to compare')
    assert.ok(rows.every(r=>!r.added))
    return rows
  },
  // Every pose from the front and the side, with the room between the hands, the chest and the other arm.
  async poses({page,go}){
    await go(F)
    const rows=await page.evaluate(({length,setup,only})=>{
      eval(setup)
      bare()
      const {t,id,person}=alex(),rows=[]
      for(const motion of only??t.motions){
        t.hold(id,motion,.6*length[motion]);walk.step(1/60)
        rows.push({motion,...clearance(person()),front:look(1.6,.35),side:look(1.6,1.2)})
      }
      t.hold(id,null)
      return rows
    },{length:lengths,setup,only})
    await sheet('poses',rows.flatMap(r=>[r.front,r.side]),6)
    return rows.map(({front,side,...r})=>r)
  },
  // The ten gestures a seated person may make, on a bench and at a table.
  async seated({page,go}){
    await go(F)
    const rows=await page.evaluate(({length,setup})=>{
      eval(setup);bare()
      const {t,id,person}=alex(),seats=[...walk.crowd.seats.at(46.57,42.16)].filter(s=>s.id===100064),rows=[]
      for(const action of ['seated','dining'])for(const motion of t.motions){
        if(['dance','stretch'].includes(motion))continue
        for(const s of seats)s.action=action
        t.hold(id,motion,.6*length[motion]);for(let i=0;i<16;i++)walk.update(1/60)
        rows.push({action,motion,...clearance(person()),front:look(1.9,.45)})
      }
      return rows
    },{length:lengths,setup})
    await sheet('seated',rows.map(r=>r.front),5)
    return rows.map(({front,...r})=>r)
  },
  // One close and one wide picture, and the approved pair at Lester Street to compare them with.
  async pictures({page,go}){
    const save=(name,url)=>writeFileSync(join(out,name),Buffer.from(url.split(',')[1],'base64'))
    save('pair.png',await page.evaluate(()=>{walk.residents.renderPair(true);return walk.renderer.domElement.toDataURL('image/png')}))
    await go(F)
    const [demo,context]=await page.evaluate(({length,setup})=>{
      eval(setup);bare()
      const {t,id,row}=alex(),near=walk.crowd.selected.filter(s=>s!==row()).sort((a,b)=>Math.hypot(a.x-walk.p.x,a.z-walk.p.z)-Math.hypot(b.x-walk.p.x,b.z-walk.p.z))[0]
      t.hold(id,'cross',2)
      const other=walk.residents.service.resolve('city',near.id)
      t.hold(other,'laugh',.8);for(let i=0;i<20;i++)walk.step(1/60)
      const demo=look(2.1,.4,44)
      t.hold(id,'stretch',1.5);t.hold(other,null);for(let i=0;i<20;i++)walk.step(1/60)
      t.view([53.57,10.54,49.16],[46.57,6.54,42.16],44)
      return [demo,walk.renderer.domElement.toDataURL('image/jpeg',.92)]
    },{length:lengths,setup})
    save('demo.jpg',demo);save('context.jpg',context)
    return {}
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
      const alone=['6','7','16','18'].includes(name),first=alone?{done(){}}:await open()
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
