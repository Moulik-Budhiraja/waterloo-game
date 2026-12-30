// Checks 18 to 21 of design/specs/moods-and-emotions.md: what people say and
// write. `lester` and `traits` are two further cases, for Nora's own
// conversation and for the question that personality-traits adds.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {compose} from '../../../src/things/messaging-backend/voice.ts'

// The written table: greeting, added answer, pace, loudness.
const table={
  happy:['Hey! You caught me on a good day.',"Honestly, it's going well. I'm not asking questions.",1.04,1],
  sad:["Oh. Hey. Sorry, I'm not great company today.","I'm just getting through today.",.9,-3],
  angry:["What? Sorry. It's not you. It's been a day.",'And trying not to yell at anybody.',1.1,3],
  scared:['Hi. Did you hear that? Never mind. Hi.','And keeping an eye on the street, honestly.',1.15,0],
  stressed:["Hey. I've got about a minute. What's up?","And I'm about three things behind.",1.08,0],
  bored:['Oh good, a person. Hi.',"That's the whole day. This is the exciting part.",.92,-2],
  embarrassed:["Hi. Please tell me you didn't see that.",'And hoping everyone forgets the last half hour.',.95,-3],
  excited:['Hey! Okay, you have to hear about my day!',"But I can't sit still. Something good's coming.",1.12,2]
}
const today={back:'Hey, you’re back. How’s it going?',wary:'Please give me some space.',doing:'Waiting for a friend. They should be here any minute.'}
const cause={exams:"I've got finals. I've read the same page four times.",free:"I wrote my last final today. I'm free!",
  warm:"First warm day! Nobody's getting me back inside.",breakup:"We broke up. I don't really want to talk about it."}
const activity='What are you up to?',fun='What do you do for fun?',body=100064

export function talks({out,near,nora,L,G,F,wideQ}){
  const step=(page,n=1)=>page.evaluate(n=>{for(let i=0;i<n;i++)walk.step(1/60)},n)
  const panel=page=>page.evaluate(()=>{
    const p=walk.city.panel,line=p.querySelector('p'),box=p.getBoundingClientRect(),text=line.getBoundingClientRect()
    return {open:walk.city.open,text:line.textContent,choices:[...p.querySelectorAll('button')].map(b=>b.dataset.control).filter(Boolean),
      fits:p.scrollHeight<=p.clientHeight+1&&line.scrollWidth<=line.clientWidth+1&&
        box.top>=0&&box.left>=0&&box.bottom<=innerHeight+1&&box.right<=innerWidth+1&&text.bottom<=box.bottom}
  })
  const leave=async page=>{await page.keyboard.press('Escape');await step(page,2)}
  /** A real E press, then whatever the panel shows. */
  async function greet(page,n=body){
    await page.keyboard.press('e');await step(page,20)
    assert.ok(await page.evaluate(n=>walk.city.open&&(n===null||walk.crowd.hold===n),n),'Nobody answered')
    return panel(page)
  }
  async function choose(page,name){
    await page.locator('#phonePanel').getByRole('button',{name,exact:true}).click()
    await step(page)
    return panel(page)
  }
  const force=(page,id,feeling,strength=.8)=>page.evaluate(([id,f,n])=>{walk.moods.force(id,f===null?null:f?{[f]:n}:{});walk.step(1/60)},[id,feeling,strength])
  const screen=(page,name)=>page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:92})
  /** One conversation: the greeting, then the answer. */
  async function exchange(page){
    const hello=await greet(page),answer=await choose(page,activity)
    await leave(page)
    return {hello,answer}
  }
  async function sheet(name,files,columns,[w,h]){
    const c=createCanvas(columns*w,Math.ceil(files.length/columns)*h),pen=c.getContext('2d')
    for(const [i,file] of files.entries())pen.drawImage(await loadImage(join(out,file)),i%columns*w,Math.floor(i/columns)*h,w,h)
    writeFileSync(join(out,name),c.toBuffer('image/jpeg',90))
  }

  return {
    async 18({page,go,alex}){
      const result={speech:{},screens:{}}
      await go(F)
      const id=await alex()
      await force(page,id,'')
      result.first=await greet(page);await leave(page)
      result.second=await greet(page);await leave(page)
      assert.match(result.first.text,/^Hey, I’m \w+\. What’s up\?$/);assert.equal(result.second.text,today.back)
      await page.evaluate(()=>walk.moods.enable(false))
      const plain=result.plain=await exchange(page)
      await page.evaluate(()=>walk.moods.enable(true))
      assert.deepEqual([plain.hello.text,plain.answer.text],[today.back,today.doing])
      for(const [width,height] of [[960,540],[390,844]]){
        await page.setViewportSize({width,height});await step(page,2)
        const size=width+'x'+height,files=[[],[]]
        for(const [feeling,[hello,more,pace,loudness]] of Object.entries(table)){
          await force(page,id,feeling)
          const said=await greet(page)
          await screen(page,'18-'+size+'-'+feeling+'-hello');files[0].push('18-'+size+'-'+feeling+'-hello.jpg')
          const answer=await choose(page,activity)
          await screen(page,'18-'+size+'-'+feeling+'-answer');files[1].push('18-'+size+'-'+feeling+'-answer.jpg')
          await leave(page)
          assert.equal(said.text,hello);assert.equal(answer.text,today.doing+' '+more)
          assert.deepEqual([said.choices,answer.choices],[plain.hello.choices,plain.answer.choices],feeling)
          assert.ok(said.fits&&answer.fits,size+' '+feeling+' does not fit')
          const speech=result.speech[feeling]=await page.evaluate(id=>walk.moods.speech(id),id)
          assert.deepEqual(speech,{leading:feeling,strength:.8,pace,loudness})
        }
        await sheet('18-'+size+'.jpg',files.flat(),4,width===960?[480,270]:[195,422])
      }
      return result
    },
    async 19({load,page,go,date,alex,shot}){
      const result={}
      await date('monday');await go(F)
      const id=await alex()
      await force(page,id,'');await greet(page);await leave(page)
      await force(page,id,'stressed');await step(page,60)
      const hello=result.hello=await greet(page)
      assert.equal(hello.text,table.stressed[0])
      const frames=[],files=[]
      for(let q=0;q<=20;q++){
        frames.push(await page.evaluate(([id,body])=>{
          const s=probe.find(body),yaw=Math.atan2(s.x-walk.p.x,s.z-walk.p.z),npc=probe.rows.get(id).npc,d=probe.delta(id)
          const facing=npc.group.rotation.y,off=Math.abs(Math.atan2(Math.sin(yaw-facing),Math.cos(yaw-facing)))
          return {off,chest:d.chest,head:d.head,spine:d.spine,held:walk.crowd.hold===body,
            others:walk.crowd.selected.filter(s=>s.id!==body).map(s=>[s.id,s.x,s.z])}
        },[id,body]))
        const label='wide-'+String(q).padStart(2,'0')
        await shot(label,wideQ);files.push('19-'+label+'.png')
        if(q<20)await step(page,15)
      }
      await page.evaluate(()=>walk.render());await screen(page,'19-player')
      await sheet('19-wide.jpg',files.filter((_,i)=>i%5===0),2,[960,540])
      const start=new Map(frames[0].others.map(([n,x,z])=>[n,[x,z]])),end=frames.at(-1).others
      result.moved=end.filter(([n,x,z])=>start.has(n)&&Math.hypot(x-start.get(n)[0],z-start.get(n)[1])>1).length
      assert.ok(result.moved>5,'Walkers stopped')
      result.facing=Math.max(...frames.map(f=>f.off));assert.ok(result.facing<.35,'Alex faces '+result.facing)
      for(const f of frames){assert.ok(f.held);near(f.spine,-.06,.01);near(f.chest,-.06,.01);near(f.head,-.12,.01)}
      result.words=await page.evaluate(()=>document.body.innerText.match(/\b(happy|sad|angry|scared|stressed|bored|embarrassed|excited|mood)\b/gi)??[])
      assert.deepEqual(result.words,[])
      assert.equal((await panel(page)).text,table.stressed[0])
      await leave(page)
      // Only this feature stops. Without the others there is no ground.
      await page.evaluate(()=>{walk.moods.stop();walk.step(1/60)})
      result.stopped={moods:await page.evaluate(()=>walk.city.feelings===undefined&&walk.crowd.mood===undefined),...await greet(page)}
      assert.deepEqual([result.stopped.moods,result.stopped.text],[true,today.back])
      return result
    },
    async 20({page,go,alex}){
      const result={}
      await go(F)
      const id=await alex(),bond=(stage,trust)=>page.evaluate(([id,s,t])=>walk.moods.bond(id,s,t),[id,stage,trust])
      const reason=()=>page.evaluate(id=>walk.moods.reason(id,'player')??null,id)
      await greet(page);await leave(page)
      await page.evaluate(id=>{walk.moods.feel(id,'breakup');walk.step(1/60)},id)
      result.stranger={why:await reason(),...await exchange(page)}
      assert.deepEqual([result.stranger.why,result.stranger.hello.text,result.stranger.answer.text],[null,table.sad[0],today.doing+' '+table.sad[1]])
      await bond('friend',1)
      result.friend={why:await reason(),...await exchange(page)}
      assert.deepEqual([result.friend.why,result.friend.hello.text,result.friend.answer.text],['breakup',table.sad[0],today.doing+' '+cause.breakup])
      await bond('stranger',-1)
      result.wary=await exchange(page)
      assert.deepEqual([result.wary.hello.text,result.wary.answer.text],[today.wary,today.doing])
      // The same with distrust the game itself keeps.
      await bond('stranger',0)
      await page.evaluate(id=>{walk.traits.trust(id,-1);walk.moods.reset();walk.moods.feel(id,'breakup');walk.step(1/60)},id)
      result.distrust=await greet(page)
      await page.evaluate(()=>{walk.city.ask(walk.crowd.selected.find(s=>s.id===100064));walk.step(1/60)})
      result.distrustAnswer=await panel(page);await leave(page)
      assert.deepEqual([result.distrust.text,result.distrustAnswer.text],[today.wary,today.doing])
      await page.evaluate(id=>{walk.traits.trust(id,0);walk.step(1/60)},id)
      await force(page,id,'sad',.34)
      result.faint=await exchange(page)
      assert.deepEqual([result.faint.hello.text,result.faint.answer.text],[today.back,today.doing])
      await force(page,id,'sad')
      const before=await greet(page)
      await force(page,id,'happy');await step(page,30)
      const kept=await panel(page),next=await choose(page,activity)
      await force(page,id,'angry');await step(page,30)
      const still=await panel(page),back=await choose(page,'Back')
      await screen(page,'20-back');await leave(page)
      result.open={before,kept,next,still,back}
      assert.deepEqual([before,kept,next,still,back].map(p=>p.text),[table.sad[0],table.sad[0],today.doing+' '+table.happy[1],today.doing+' '+table.happy[1],table.angry[0]])
      return result
    },
    async 21({load,page,go,date,alex}){
      const result={}
      for(const season of ['december','april']){
        // A pinned date does not run and a text needs seconds, so start there.
        const start=Date.parse(season==='december'?'2026-12-15T14:00-05:00':'2027-04-06T14:00-04:00')
        await page.route('**/conditions',r=>r.fulfill({json:{clock:start,report:null}}))
        await page.addInitScript(t=>{Date.now=()=>t},start)
        await load()
        const row=result[season]=await page.evaluate(id=>{
          const q=walk.messagingQA,api=walk.phoneQA,r=walk.residents.service
          const serial=api.probe.revision()+1,t=q.now()
          const trade=api.commit({producer:'moods-check',event:'trade',serial:1,instant:t,expected:serial-1,from:'player',to:id,
            kind:'trade',left:'give',right:'accept',origin:'meeting'})
          const sent=q.service.publish({source:'moods-check',key:'ride',revision:1,evidence:'ride/1',speaker:id,audience:['player'],party:'player',
            kind:'thanks',detail:'the ride',observed:q.now(),until:q.now()+3600000})
          for(let i=0;i<360;i++)walk.step(1/60)
          return {stress:q.access.stress(id),stressed:walk.moods.read(id).stressed,interest:walk.traits.interest(id),
            trade:typeof trade,sent:sent.status,lines:q.snapshot().lines.filter(l=>l.from===id).map(l=>l.body),
            stored:Object.keys(r.get(id).values).filter(k=>JSON.parse(k)[0]==='mood'&&JSON.parse(k)[1]==='stress')}
        },nora)
        const own=compose({},{speaker:nora,interest:row.interest,stress:season==='december'},{purpose:'thanks',detail:'the ride'}).body
        assert.equal(row.stress,season==='december');assert.deepEqual(row.stored,[])
        assert.deepEqual(row.lines,[own],season+' '+JSON.stringify(row))
      }
      near(result.december.stressed,.812754);near(result.april.stressed,.152327)
      assert.equal(result.december.lines[0],'Thanks for the ride.');assert.notEqual(result.april.lines[0],result.december.lines[0])
      await load();await date('april');await go(F)
      const id=await alex()
      result.warm={why:await page.evaluate(id=>walk.moods.reason(id,'player'),id),trust:await page.evaluate(id=>walk.moods.bond(id).trust,id),...await exchange(page)}
      assert.deepEqual([result.warm.why,result.warm.trust,result.warm.answer.text],['first-warm-days',0,today.doing+' '+cause.warm])
      return result
    },
    /** The scene the spec opens with, in Nora's own conversation. */
    async lester({load,page,date}){
      const result={}
      const near=()=>page.evaluate(async()=>{
        const n=walk.homes.actors[2].group.position
        walk.p.teleport(n.x-.75,n.y,n.z+.55,Math.atan2(.75,-.55));walk.chase.place(Math.atan2(.75,-.55),.17);walk.step(1/60)
      })
      for(const [season,feeling,why] of [['december','stressed',cause.exams],['april','happy',cause.warm],['2026-12-19T18:05-05:00','excited',cause.free],['2026-09-18T12:00-04:00',undefined]]){
        await load();await date(season);await near()
        const hello=await greet(page,null)
        await screen(page,'lester-'+(feeling??'plain')+'-hello')
        const answer=await choose(page,'How’s it going?')
        await screen(page,'lester-'+(feeling??'plain')+'-answer')
        result[feeling??'plain']={hello,answer}
        assert.equal(hello.text,feeling?table[feeling][0]:'Hi, nice to see you.')
        if(why)assert.ok(answer.text.endsWith(' '+why),answer.text)
        else for(const row of Object.values(table))assert.ok(!answer.text.includes(row[1]))
        assert.ok(hello.fits&&answer.fits)
      }
      return result
    },
    /** A trait line and a feeling share one conversation. */
    async traits({page,go,alex}){
      const result={}
      await go(F)
      const id=await alex()
      await page.evaluate(id=>walk.traits.force(id,['calm']),id)
      await force(page,id,'');await greet(page);await leave(page)
      await force(page,id,'sad')
      const hello=await greet(page),answer=await choose(page,activity),trait=await choose(page,fun),told=await choose(page,fun)
      result.said=[hello,answer,trait,told]
      assert.deepEqual(answer.choices,[fun,'Back','See you around'])
      assert.deepEqual(result.said.map(p=>p.text),[table.sad[0],today.doing+' '+table.sad[1],
        "No rush. It'll still be there in ten minutes. Lately it's mostly tai chi.",'You know me by now.'])
      const back=await choose(page,'Back')
      assert.equal(back.text,table.sad[0])
      await choose(page,activity)
      await page.evaluate(()=>{const s=walk.crowd.selected.find(s=>s.id===100064);walk.crowd.encounters.strike(s,walk.p.elapsed,false,walk.p);walk.step(1/60)})
      result.struck=await page.evaluate(()=>[walk.city.open,walk.crowd.hold??null])
      assert.deepEqual(result.struck,[false,null])
      return result
    }
  }
}
