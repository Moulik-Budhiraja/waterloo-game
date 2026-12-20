import test from 'node:test'
import assert from 'node:assert/strict'
import {literal,ref,resolve,resolver} from '../src/things/localized-text-system/index.ts'
import thing from '../src/things/localized-text-system/thing.ts'
import {compile} from '../src/things/localized-text-system/catalogue.ts'
import {messages} from '../src/things/localized-text-system/messages.ts'
import {formats} from '../src/things/localized-text-system/formats.ts'
import {exportRows,importRows} from '../tools/things/localized-text-system/roundtrip.mjs'
import {validateImport} from '../tools/things/localized-text-system/validation.mjs'
import {vectors,invalid,descriptor,selectors} from '../tools/things/localized-text-system/vectors.mjs'

test('both Canadian profiles, category boundaries and Toronto dates',()=>{
  for(const [i,locale] of ['en-CA','fr-CA'].entries()){
    const f=formats(locale)
    for(const [name,value,...expected] of vectors){
      const result=resolve(descriptor(name,value),locale)
      assert.equal(result.text,expected[i])
      assert.equal(result.fallback,undefined)
      if(selectors[name])assert.equal(f.plural(selectors[name],value),expected[i+2])
    }
    for(const input of invalid)assert.equal(resolve(descriptor(...input),locale).fallback,'arguments')
    assert.equal(f.format('price',4500),i?'45 $':'$45')
    assert.equal(f.format('price',-101),i?'-1,01 $':'-$1.01')
    for(const n of [0,1,2,3])assert.equal(f.format('fixed'+n,1),n?'1'+(i?',':'.')+'0'.repeat(n):'1')
    for(const unit of ['litres','gigabytes'])assert.match(f.format(unit,1.5),/^1[,.]5.+/)
    const parts=new Intl.NumberFormat(locale,{style:'currency',currency:'CAD'}).formatToParts(-1234.56)
    for(const [type,token] of [['group',i?' ':','],['decimal',i?',':'.'],['currency','$']])
      assert.equal(parts.find(p=>p.type===type).value,token)
    for(const bad of [-1,.5,Infinity,NaN])assert.throws(()=>f.plural('ordinal',bad))
    assert.throws(()=>f.format('minute',1440))
    assert.throws(()=>f.format('civil','2026-02-29'))
  }
})

test('nested finite selectors, escaped braces, per-path arguments and isolated literals',()=>{
  const row={id:'ui-framework.example.test',owner:'ui-framework',channel:'interface',context:'Enum test',status:'untranslated',
    params:{who:'literal',count:'count',kind:['single','multiple']},'fr-CA':null,
    'en-CA':{select:'kind',branches:{single:'{{{who}}} {count}',multiple:{select:'count',branches:{one:'{who}',other:'{who} {who}'}}}}}
  const name='<b>{count}</b> & Éloïse',who=literal(name,'fr-CA'),args={kind:'single',count:2,who}
  const message=ref(row.id,args)
  args.count=3
  assert(Object.isFrozen(message.args.who))
  const result=resolver([row]).resolve(message,'fr-CA')
  assert.equal(result.text,'{'+name+'} 2')
  assert.equal(result.locale,'en-CA')
  assert.equal(result.runs[1].lang,'fr-CA')
  assert.equal(result.runs[1].isolate,true)
  const compiled=resolver([row])
  assert.equal(compiled.resolve(ref(row.id,{...args,kind:'multiple'}),'en-CA').text,name+' '+name)
  for(const patch of [{kind:'bogus'},{who:name},{extra:1},{count:'2'}])
    assert.equal(compiled.resolve(ref(row.id,{...args,...patch}),'en-CA').fallback,'arguments')
  row['en-CA'].branches.multiple.branches.one='blank'
  assert.throws(()=>compile([row]),/en-CA root\/multiple\/one lost variable/)
  row['en-CA'].branches.multiple.branches.one=row['en-CA']
  assert.throws(()=>compile([row]),/invalid decision/)
})

test('whole-row fallback, local emergency copy and bounded diagnostics',()=>{
  const row=structuredClone(messages.find(r=>r.id.endsWith('.unread')))
  delete row['fr-CA'].branches.many
  const book=resolver([row])
  for(const [count,expected] of [[0,'0 new messages'],[1000000,'1,000,000 new messages']]){
    const value=book.resolve(ref(row.id,{count}),'fr-CA')
    assert.equal(value.text,expected)
    assert.equal(value.locale,'en-CA')
  }
  for(let n=0;n<100;n++)assert.equal(book.resolve(ref('bad.'+n,{private:n}),'fr-CA').text,'Texte indisponible')
  assert.deepEqual(book.diagnostics(),{count:2,unknown:1,keys:[row.id]})
  for(const [channel,expected] of [['speech','Paroles indisponibles'],['sound','[Son indisponible]']]){
    const broken=resolver([{...row,channel,'en-CA':''}])
    assert.equal(broken.resolve(ref(row.id,{count:1}),'fr-CA').text,expected)
  }
})

test('translator file is sorted, atomic and can only amend French and status',async()=>{
  const report=await validateImport()
  assert.deepEqual(report.untranslated,[])
  const file=await exportRows(),keys=file.rows.map(r=>r.id)
  assert.deepEqual(keys,[...keys].sort())
  const row=file.rows.find(r=>r.id.endsWith('.unread'))
  row['fr-CA']=null;row.status='untranslated'
  const next=await importRows(file)
  assert.equal(resolver(next).resolve(ref(row.id,{count:0}),'fr-CA').text,'0 new messages')
  assert.equal(resolve(ref(row.id,{count:0}),'fr-CA').text,'0 nouveau message')
  assert.deepEqual(next.map(r=>r.id),messages.map(r=>r.id))
})

test('device guard, nested delivery, preview isolation, expiry, teardown and setup rollback',()=>{
  const valid={locale:'fr-CA',text:1.5,subtitle:2}
  assert(thing.accepts(valid))
  for(const bad of [{text:NaN},{subtitle:0},{locale:'fr'},{key:'extra'}])assert(!thing.accepts({...valid,...bad}))
  const cleanup=[],style=new Map(),events=[]
  let binding,writes=0
  globalThis.document={title:'old',documentElement:{lang:'en',getAttribute(){return this.lang},
    style:{getPropertyValue:k=>style.get(k)??'',getPropertyPriority:()=>'',setProperty:(k,v)=>style.set(k,v)}}}
  const ui={bind(kind,fn){assert(!binding);binding=fn;return ()=>binding=undefined},refreshText(){}}
  const ctrl=new AbortController()
  const context={get:()=>ui,signal:ctrl.signal,onCleanup:fn=>cleanup.push(fn),checkpoint:()=>writes++}
  try{
    const {service:t,save,teardown}=thing.setup(context)
    let throws=0
    t.subscribe(s=>{events.push(s.locale);if(s.revision===1)t.configure({subtitle:2})})
    t.subscribe(()=>{throws++;throw Error('listener')})
    t.subscribe(s=>events.push(s.revision))
    assert.equal(t.configure({locale:'FR-ca'}),'changed')
    assert.deepEqual(events,['fr-CA',1,'fr-CA',2])
    assert.equal(throws,1)
    assert.equal(t.configure({locale:'fr-CA'}),'unchanged')
    const rules=Intl.PluralRules,before=t.read()
    try{
      Intl.PluralRules=undefined
      assert.equal(t.configure({locale:'en-CA',text:2}),'rejected')
      assert.equal(t.read(),before)
    }finally{Intl.PluralRules=rules}
    for(const patch of [{text:2,subtitle:Infinity},{locale:'fr_CA'},{text:2.01},{locale:'es-CA'},null,{extra:true}])
      assert.equal(t.configure(patch),'rejected')
    const first=t.preview({text:1.5}),second=t.preview({text:2})
    assert.equal(first.confirm(),'unchanged')
    assert.equal(save().text,1)
    assert.equal(second.cancel(),'changed')
    assert.equal(t.read().text,1)
    const last=t.preview({text:2})
    assert.equal(last.confirm(),'changed')
    assert.equal(last.confirm(),'unchanged')
    assert.deepEqual(save(),{...valid,text:2})
    assert.equal(writes,3)
    const stale=t.preview({text:1})
    ctrl.abort();teardown();teardown()
    assert.equal(stale.confirm(),'rejected')
    assert.equal(save().text,2)
    while(cleanup.length)cleanup.pop()()
    assert.equal(binding,undefined)
    assert.equal(document.title,'old')
    assert.equal(document.documentElement.lang,'en')
    assert.equal(style.get('--ui-text'),'')
    ui.refreshText=()=>{throw Error('setup error')}
    assert.throws(()=>thing.setup({...context,signal:new AbortController().signal}),/setup error/)
    while(cleanup.length)cleanup.pop()()
    assert.equal(binding,undefined)
    assert.equal(document.title,'old')
  }finally{delete globalThis.document}
})
