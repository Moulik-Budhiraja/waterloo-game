import test from 'node:test'
import assert from 'node:assert/strict'
import {resolver} from '../src/things/localized-text-system/index.ts'
import {accepts,defaults} from '../src/things/subtitles-and-captions/index.ts'
import {session} from '../src/things/subtitles-and-captions/session.ts'
import {fit,wrap,geometry,reader} from '../src/things/subtitles-and-captions/layout.ts'
import {overlaps} from '../src/things/ui-framework/index.ts'

const arrival='subtitles-and-captions.speech.arrival'
function fixture(saved){
  let now=0,locale='en-CA',writes=0
  const source=resolver()
  const text={resolve:r=>source.resolve(r,locale),describe:source.describe,read:()=>({locale,subtitle:1})}
  const state=session(text,saved,()=>now,()=>writes++)
  state.start()
  const cue=(key,phase='start',change={})=>state.receive({key,phase,owner:'resident',bus:'speech',speaker:'secret-'+key,
    sequence:1,active:phase!=='end',gain:phase==='end'?0:1,time:now/1000,textKey:arrival,language:'en-CA',...change})
  return {...state.service,state,cue,at:ms=>now=ms,writes:()=>writes,locale:value=>{locale=value;state.refresh()}}
}
test('only the mixer admits speech, including a nearly silent line and a declared phone',()=>{
  const f=fixture()
  f.attach('resident','p',{role:'phone',channel:'speech',addressee:'player'})
  assert.deepEqual(f.recent(),[])
  f.cue('fx','start',{bus:'effects'})
  f.cue('silent','start',{gain:0})
  f.cue('p','start',{gain:.000001,bus:'radio'})
  f.cue('b','start',{gain:2})
  assert.deepEqual(f.read().active.map(e=>[e.name,e.direct]),[['Speaker',false],['Phone',true]])
  assert(!JSON.stringify(f.recent()).includes('secret'))
  f.cue('p','update',{bus:'radio',gain:0})
  f.cue('b','update',{gain:NaN})
  assert.equal(f.read().active.length,0)
  assert(f.state.faults.has('gain'))
  assert.equal(f.recent().length,2)
})
test('one identity per key, no stale starts, out of order events or superseded leases',()=>{
  const f=fixture(),lease=f.attach('resident','a',{})
  assert.throws(()=>f.attach('resident','a',{}))
  f.cue('a')
  f.at(100)
  f.cue('a','start',{sequence:3})
  f.cue('a','update',{sequence:3,time:.09,gain:0})
  f.cue('a','end',{sequence:1})
  assert.equal(f.read().active.length,1)
  assert(!lease.interrupt(1,'late'))
  assert(lease.interrupt(3,'left'))
  for(const phase of ['start','update','end'])f.cue('a',phase,{sequence:3})
  assert.equal(f.recent().length,2)
  assert.equal(f.read().active.length,0)
  lease.dispose();lease.dispose()
  f.attach('resident','a',{})
  f.cue('a')
  assert(!lease.update(1,{role:'player'}))
  assert.equal(f.read().active[0].name,'Speaker')
  f.state.suspend();f.cue('a')
  assert.equal(f.read().active.length,0)
  f.cue('a','start',{sequence:2})
  assert.equal(f.read().active.length,1)
  f.state.stop();f.state.stop();f.cue('c')
  assert.equal(f.recent().length,0)
})
test('overlap, disclosure, correction, direct handover, redaction and phrase replacement',()=>{
  const f=fixture(),a=f.attach('resident','a',{exchange:'bus',addressee:'player'})
  f.cue('a')
  f.at(40);f.cue('b')
  assert.deepEqual(f.read().active.map(x=>x.name),['Speaker 1','Speaker 2'])
  a.update(1,{name:()=>'<Alex>',addressee:'other'})
  assert.equal(f.read().active[0].name,'<Alex>')
  assert(!f.read().active[0].direct)
  f.cue('a','end')
  f.at(80);f.cue('a','start',{sequence:2})
  a.update(2,{name:()=>undefined})
  assert(!JSON.stringify(f.recent()).includes('Alex'))
  assert.equal(f.read().active.at(-1).name,'Speaker 1')
  a.interrupt(2,'refusal')
  assert.equal(f.read().active[0].name,'Speaker 2')
  assert.equal(f.recent().length,3)
})
test('localized inner fallback keeps its tag, unknown strings and names remain isolated',()=>{
  const f=fixture()
  f.locale('fr-CA')
  f.attach('resident','x',{original:'وصلت الحافلة.',language:'ar',name:()=>'<b>Alex</b>'})
  f.cue('x','start',{textKey:'unknown'})
  const row=f.recent()[0]
  assert.equal(row.name,'<b>Alex</b>')
  assert.equal(row.runs.at(-1).text,'Paroles indisponibles')
  assert.deepEqual(row.original,{lang:'ar',text:'وصلت الحافلة.',isolate:true})
  f.cue('y','start',{textKey:'neighbours.speech.later'})
  const later=f.recent()[0]
  assert.equal(later.fallback,'translation')
  assert.equal(later.runs.at(-1).lang,'en-CA')
  f.cue('z')
  assert.equal(f.recent()[0].runs.at(-1).text,'L’autobus est là.')
  f.locale('en-CA')
  assert.equal(f.recent()[0].runs.at(-1).text,'The bus is here.')
  assert.equal(f.recent().length,3)
  assert(Object.isFrozen(f.read().active[0].runs))
})
test('device record is exact, switch purges history and reenables only still-playing speech',()=>{
  for(const value of [false,null,{},{speech:true,sounds:1},{...defaults,extra:true}]){
    assert(!accepts(value))
    assert.deepEqual(fixture(value).state.save(),defaults)
  }
  const f=fixture({speech:false,sounds:true})
  f.cue('a');f.cue('a','end');f.cue('b')
  assert.deepEqual(f.recent(),[])
  assert.equal(f.configure({speech:true,more:false}),'rejected')
  assert.equal(f.configure({speech:false}),'unchanged')
  assert.equal(f.configure({speech:true}),'changed')
  assert.equal(f.recent().length,1)
  f.configure({speech:false})
  assert.equal(f.recent().length,0)
  assert.equal(f.writes(),2)
})
test('ordered subscribers, failure isolation and 65 completions beside a live voice',()=>{
  const f=fixture(),seen=[]
  const off=f.subscribe(e=>{if(e.type==='start')f.configure({sounds:false})})
  f.subscribe(()=>{throw Error('subscriber')})
  f.subscribe(e=>seen.push(e.type))
  f.cue('long')
  assert.deepEqual(seen,['start','change'])
  off();off()
  for(let i=0;i<65;i++){
    f.at(i*40);f.cue('word'+i);f.cue('word'+i,'end')
  }
  assert.equal(f.recent().length,65)
  assert.equal(f.recent()[1].onset,2560)
  assert.equal(f.recent().at(-1).completed,40)
})
test('physical rows keep joined graphemes and measured compact obstacles clear',()=>{
  const g='👩🏽‍💻'
  for(const n of [39,40,41]){
    const row={entry:{runs:[{text:g.repeat(n),lang:'und'}]}}
    const lines=wrap(row,9999,s=>s.length)
    assert.equal(lines.length,Math.ceil(n/40))
    assert.equal(lines[0].parts[0].text,g.repeat(Math.min(40,n)))
  }
  const safe={x:12,y:12,width:296,height:456}
  const blocks=[{x:138,y:218,width:44,height:44},{x:12,y:81,width:100,height:100},
    {x:16,y:322,width:114,height:114},{x:228,y:350,width:68,height:68},{x:87,y:195,width:146,height:44}]
  const result=fit(safe,blocks,blocks.at(-1),geometry(true,2),2)
  assert.equal(result.count,2)
  assert(!blocks.some(b=>overlaps(result,b,8)))
  assert.deepEqual(geometry(false,2),{font:32,line:44,px:12,py:8})
})
test('a displaced single slot advances after visible time and short holds expire at 1200',()=>{
  const f=fixture(),pages=reader()
  f.cue('b')
  const select=()=>{
    const rows=f.state.active()
    return pages.select(rows,rows.map(row=>[{row,index:0,parts:[]}]),1,'fixed')
  }
  select();pages.account(448)
  assert.equal(pages.remaining(1),752)
  f.attach('resident','a',{addressee:'player'})
  f.at(448);f.cue('a')
  assert.equal(select().visible[0].row.key,'a')
  pages.account(1648)
  assert.equal(select().visible[0].row.key,'b')
  pages.account(2399)
  assert.equal(pages.remaining(1),1)
  pages.account(2400)
  assert.equal(pages.remaining(1),0)
})
test('simultaneous anonymous speakers use ASCII order, roles never expose the audio ID',()=>{
  const f=fixture()
  f.cue('z');f.cue('a')
  assert.deepEqual(f.state.active().map(r=>[r.key,r.entry.name]),[['a','Speaker 1'],['z','Speaker 2']])
  f.cue('a','end')
  f.at(300)
  f.cue('b')
  assert.equal(f.read().active.at(-1).name,'Speaker 1')
  for(const [role,title] of [['player','You'],['announcement','Announcement'],['radio','Radio']]){
    f.attach('resident',role,{role})
    f.cue(role)
    assert(f.read().active.some(e=>e.name===title))
  }
  assert(!JSON.stringify(f.recent()).includes('secret-'))
})
test('same-language wording and bad parameters keep a useful original, even on resolver failure',()=>{
  const f=fixture()
  f.attach('resident','bad',{fields:{extra:'x'},name:()=>{throw Error('private')},original:'It’s here!',language:'en'})
  f.cue('bad')
  const first=f.recent()[0]
  assert.equal(first.name,'Speaker')
  assert.equal(first.runs.at(-1).text,'It’s here!')
  assert(!first.original)
  f.locale('fr-CA')
  assert.equal(f.recent()[0].original.text,'It’s here!')
  assert.equal(f.state.faults.size,1)
})
test('a long speech turns whole pages without recycling the first line on the last page',()=>{
  const pages=reader(),row={entry:{direct:true,token:1}},lines=[Array.from({length:5},(_,index)=>({row,index}))]
  for(const [time,expected] of [[0,[0,1]],[1199,[0,1]],[1200,[2,3]],[2400,[4]],[3600,[0,1]]]){
    pages.account(time)
    const page=pages.select([row],lines,2,'same')
    assert.equal(page.pages,3)
    assert.deepEqual(page.visible.map(l=>l.index),expected)
  }
})
test('moving a phrase between play and the picker never renews its reading hold',()=>{
  const pages=reader(),row={entry:{direct:true,token:1}}
  for(const [time,count] of [[0,3],[80,2],[200,3],[1400,2]]){
    pages.account(time)
    pages.select([row],[Array.from({length:count},(_,index)=>({row,index}))],3,String(count))
    assert.equal(pages.remaining(1),Math.max(0,1200-time))
  }
})
