import assert from 'node:assert/strict'
import {resolve} from 'node:path'

export async function decisions(n,page,load,out){
  const press=async key=>{
    await page.keyboard.press(key)
    await page.evaluate(()=>walk.step(.016))
  }
  const panel=page.locator('#phonePanel')
  const home=()=>page.evaluate(()=>{
    const r=walk.residents.service,id='p0003',s=walk.homes.s
    return [s.phase,s.revision,r.edge(id,'player').familiarity,r.recall(id,{kind:'books'}).filter(m=>m.outcome==='agreed').length,
      r.possessions(id).find(i=>i.id==='books')?.holder,r.fact(id,'household','books','commitment')?.phase]
  })
  if([4,'escape','deadline'].includes(n)){
    assert.deepEqual((await home()).slice(0,4),['offered',1,0,0])
    if(n==='escape'){
      await page.keyboard.down('e');await page.keyboard.down('e');await page.keyboard.up('e')
      await page.evaluate(()=>walk.step(.016))
    }else await press('e')
    assert.match(await panel.innerText(),/Hi, nice/)
    assert.equal((await home())[2],1)
    if(n===4)await page.screenshot({path:resolve(out,'greeting.jpg')})
    await press('1')
    assert.match(await panel.innerText(),/missed our pickup/)
    if(n===4)await page.screenshot({path:resolve(out,'request.jpg')})
    if(n==='deadline')await page.evaluate(()=>walk.homes.update({...walk.waterloo.value,minute:1027},0,false))
    await press(n==='escape'?'Escape':'1')
    assert(await panel.isHidden())
    if(n!==4)return assert.deepEqual((await home()).slice(0,4),[n==='escape'?'offered':'retry',n==='escape'?1:2,1,0])
    assert.deepEqual(await home(),['agreed',2,1,1,'p0003','agreed'])
    await page.screenshot({path:resolve(out,'accepted.jpg')})
    await press('e');await press('1')
    assert.match(await panel.innerText(),/still able/)
    await page.screenshot({path:resolve(out,'repeat.jpg')})
    for(let i=0;i<2;i++){
      assert.deepEqual(await home(),['agreed',2,2,1,'p0003','agreed'])
      if(!i)await load(true)
    }
    return
  }
  if(n===6){
    await page.evaluate(()=>{
      const r=walk.residents.service,s=walk.response,c=s.cases[0],[a,b]=s.witnesses
      const check=x=>{if(!x)throw Error('Response or routine assertion')}
      const id=r.resolve('response','A'),other=r.resolve('response','B')
      s.now=0;s.report(c,a,'heard',c.place)
      const original=r.recall(id)[0]
      check(original.actor===null&&!r.edge(id,'player').met&&s.recall(c,a,'heard'))
      s.now=60;check(!s.recall(c,a,'heard'))
      s.report(c,b,'correction',c.place)
      check(r.recall(other)[0].corrects===original.sequence&&r.recall(id).length===1&&JSON.stringify(r.recall(id)[0])===JSON.stringify(original)&&!s.recall(c,a,'contact'))
      const person='p0003',rev={[person]:r.get(person).revision}
      const plan={kind:'activity',id:person,value:{decision:'walk',reason:'class',goal:'study',place:'campus',obstacle:'',start:r.minute(),end:null}}
      const result={kind:'fact',provider:'quest-system',key:'visit',id:person,version:1,value:'complete'}
      check(r.commit('daily-routine-planner',1,rev,[plan]).status==='committed')
      check(r.commit('quest-system',1,rev,[result]).status==='stale')
      check(r.commit('quest-system',1,{[person]:r.get(person).revision},[result]).status==='committed')
      check(r.current(person).activity.decision==='walk'&&r.fact(person,'quest-system','visit')==='complete')
      s.change(c,'queued');s.change(s.cases[1],'custody')
      const city=walk.city.state
      city.data.pendingReturn=city.data.custody
      delete city.data.custody
      city.save()
      walk.things.flush()
    })
    for(let i=0;i<2;i++){
      await load(true)
      assert.deepEqual(await page.evaluate(()=>{
        const r=walk.residents.service
        return [walk.response.cases[0].reports.length,...['A','B'].map(k=>r.recall(r.resolve('response',k)).length)]
      }),[2,1,1])
    }
    return
  }
  const city=()=>page.evaluate(()=>{
    const s=walk.city.state,r=walk.residents.service,d=s.data
    return [d.reports,d.owed,...[1116,499,498].map(n=>{
      const m=s.remember(n),id=r.resolve('city',n)
      return [m.trust,m.hits,m.met,r.edge(id,'player').trust,r.fact(id,'city','memory')?.hits??0,r.recall(id,{kind:'incident'}).length,!!r.recall(id)[0]?.pending]
    })]
  })
  if(n==='legacy'){
    await page.evaluate(()=>{const d=walk.city.state.data;d.people[1116]={trust:-1,hits:1,met:true};localStorage.setItem('waterloo.city.1',JSON.stringify(d))})
    for(let i=0;i<2;i++){
      await load(true);assert.deepEqual((await city())[2],[-1,1,true,-1,1,0,false])
      await page.evaluate(()=>walk.things.flush())
    }
    return
  }
  await page.evaluate(solo=>walk.city.state.incident('Assault',25,solo?[]:[499],1116),n==='solo')
  const result=await city()
  assert.deepEqual(result.slice(0,2),n==='solo'?[0,0]:[1,25])
  assert.deepEqual(result[2],[-2,1,false,-2,1,1,false])
  assert.deepEqual(result[4],[0,0,false,0,0,0,false])
  if(n==='solo')return
  assert.deepEqual(result[3],[-1,0,false,-1,0,1,false])
  if(n===5){
    assert.deepEqual(await page.evaluate(()=>{
      const s=walk.city.state,reply=s.reply(1116)
      s.repay()
      return [reply,s.apologize(1116)]
    }),['wary',true])
    const after=await city()
    assert.deepEqual(after[2].slice(0,2),[0,1])
    await load(true);assert.deepEqual(await city(),after)
  }else{
    await page.addInitScript(pending=>{
      const k=pending?'waterloo.city.1':'waterloo.thing.1.resident-model'
      if(!localStorage.getItem(k))throw Error('Missing fixture '+k)
      localStorage.removeItem(k)
    },n==='pending')
    await load(true)
    const recovered=await city()
    if(n==='pending'){
      assert.deepEqual(recovered.slice(0,2),[0,0]);assert.equal(recovered[2][6],true)
    }else assert.deepEqual(recovered,result)
  }
}
