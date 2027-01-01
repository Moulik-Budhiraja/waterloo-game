import test from 'node:test'
import {audit,injections} from '../tools/things/localized-text-system/inventory.mjs'
import {cueRecords,cueLine} from '../src/things/localized-text-system/cues.ts'
import {remember,historyLines} from '../src/things/localized-text-system/city.ts'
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
  const row=structuredClone(messages.find(r=>r.id==='messaging-backend.inbox.unread'))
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
  assert.deepEqual(report.untranslated,JSON.parse(readFileSync('tools/things/localized-text-system/fr-CA-pending.json','utf8')))
  assert(!report.untranslated.some(id=>/^(phone|wallet|shell|subtitles-and-captions|weather|map|lift)\./.test(id)))
  const file=await exportRows(),keys=file.rows.map(r=>r.id)
  assert.deepEqual(keys,[...keys].sort())
  const row=file.rows.find(r=>r.id==='messaging-backend.inbox.unread')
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

import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {project,verifyShell} from '../tools/things/localized-text-system/shell.mjs'
import {action as offer,choices} from '../src/things/interaction-arbitration/live.ts'
import {action,controlText,primaryText} from '../src/things/localized-text-system/controls.ts'
import {list as icons} from '../src/things/map-icon-set/index.ts'
import {legend} from '../src/things/localized-text-system/legend.ts'
import {fixed,mount} from '../src/things/localized-text-system/screen.ts'
import {actText,feedback,start,signOn,receipt} from '../src/duty.ts'

test('generated boot projection validates the same device envelope before main and recovers without Intl',()=>{
  verifyShell()
  const html=readFileSync('index.html','utf8')
  assert.equal(project(html.replace('>Loading campus<','>Old text<')),html)
  assert.throws(()=>project(html.replace('data-copy="shell.help.map"','data-copy="unknown.ui.key"')),/Invalid shell key/)
  assert.throws(()=>project(html.replace('id="boot-copy"','id="detached"')),/boot projection/)
  const source=html.match(/<script id="boot-copy">([\s\S]*?)<\/script>/)[1]
  const data={locale:'fr-CA',text:2,subtitle:1}
  function boot(record,Intl){
    const root={lang:'en-CA',style:{setProperty(k,v){this[k]=v}}}
    const status={textContent:'Loading campus',dataset:{boot:'shell.boot.loading'}},retry={hidden:true,dataset:{boot:'shell.boot.retry'}}
    const document={documentElement:root,getElementById:id=>id==='retry'?retry:status,querySelectorAll:()=>[status,retry],
      body:{classList:{contains:()=>false}}}
    runInNewContext(source,{document,window:{addEventListener(){}},Intl,localStorage:{
      getItem(key){assert.equal(key,'waterloo.thing.1.localized-text-system');if(!record)throw Error('storage denied');return JSON.stringify(record)}
    }})
    return {root,status,retry}
  }
  for(const record of [undefined,{version:2,data},{version:1,data:{...data,subtitle:3}},{version:1,data:{...data,extra:true}}]){
    const {root,status}=boot(record,Intl)
    assert.equal(root.lang,'en-CA')
    assert.equal(status.textContent,'Loading campus')
  }
  const {root,status}=boot({version:1,data},Intl)
  assert.equal(root.lang,'fr-CA')
  assert.equal(root.style['--boot-text'],2)
  assert.equal(status.textContent,'Chargement du campus')
  const bad=boot({version:1,data})
  assert.equal(bad.retry.hidden,false)
  assert.equal(bad.retry.textContent,'Réessayer')
  assert.match(bad.status.textContent,/^Impossible de charger/)
})

test('translated actions preserve arbitration identity, original words and cents',()=>{
  const seat={...action('interaction.action.sit'),point:{seat:0,x:1,y:2,z:3,radius:1.77,label:'Sit down'}}
  const choose=choices()
  const select=()=>choose(seat,false,()=>true,false,false)
  const a=select()
  const release=mount({read:()=>({locale:'fr-CA',revision:1}),resolve:field=>resolve(field,'fr-CA')})
  try{
    const b=select()
    for(const key of ['id','generation','revision','slot','intent','label','verb'])assert.equal(b[key],a[key])
    assert.equal(controlText(b).label,'S’asseoir')
    assert.equal(controlText(offer('cabin','use',fixed('lift.picker.name'),180,()=>true)).label,'Ascenseur')
    assert.equal(controlText({label:'{literal}'}).lang,'en-CA')
    assert.equal(resolve(ref('interaction.till.lee',{amount:1200}),'fr-CA').text,'Commander un biryani · Lee · 12 $')
    assert.equal(resolve(ref('interaction.house.guide',{place:'landing',direction:'sw',distance:2}),'fr-CA').text,'perron · SO 2 m')
    assert.equal(resolve(ref('map.pin.offset',{metres:26}),'fr-CA').text,'Arrivée sûre à 26 m du repère')
    assert.equal(resolve(ref('weather.report.temperature',{label:literal('En direct'),value:-2}),'fr-CA').text,'En direct · -2 °C')
  }finally{release()}
})

test('workshop notices preserve unit IDs and localize live numbers without changing the bill',()=>{
  const stock=literal('sheet/{7}'),owner=literal('Éloïse')
  const rows=[
    [ref('laser-cutting-and-cnc.preview.disputed',{stock,owner}),'sheet/{7} · Éloïse · disputed','sheet/{7} · Éloïse · contesté'],
    [ref('laser-cutting-and-cnc.job.remaining',{seconds:25}),'25.0 s','25,0 s'],
    [ref('laser-cutting-and-cnc.job.extraction'),'Extraction stopped','Aspiration arrêtée'],
    [ref('crafting-system.printer.quote',{name:literal('camera mount'),grams:250,price:875,polymer:'pla',inserts:'with',support:'one'}),
      'camera mount · 250 g PLA + 20 g inserts · $8.75 · 1 support','camera mount · 250 g PLA + inserts 20 g · 8,75 $ · 1 support'],
    [ref('crafting-system.printer.available',{number:12}),'Free printer #12','Imprimante libre #12'],
    [ref('crafting-system.printer.join'),'Join queue','Rejoindre la file'],
    [ref('crafting-system.printer.withdraw',{number:literal('12345')}),'Withdraw ticket #12345','Quitter la file #12345'],
    [ref('crafting-system.printer.waiting',{number:literal('12345'),pool:'staff',ahead:2}),
      '#12345 · staff · 2 ahead','#12345 · personnel · 2 devant'],
    [ref('crafting-system.printer.called',{number:literal('12345'),pool:'self',station:2,seconds:28}),
      '#12345 · self-service · #2 · 28 s','#12345 · libre-service · #2 · 28 s'],
    [ref('crafting-system.printer.refused'),'Payment refused','Paiement refusé'],
    [ref('crafting-interface.job.trial'),'Trial','Essai'],
    [ref('laser-cutting-and-cnc.job.laser-trial'),'Trial · laser','Essai · laser'],
    [ref('laser-cutting-and-cnc.job.router-trial'),'Trial · CNC','Essai · CNC'],
    [ref('crafting-system.printer.trial',{grams:125,batch:250,seconds:15.5,layers:124,total:250}),
      'Trial · estimated left 125 g / 250 g · 15.5 s · 124/250','Essai · reste estimé 125 g / 250 g · 15,5 s · 124/250'],
    [ref('crafting-system.printer.progress',{name:literal('camera mount'),grams:125,batch:250,seconds:15.5,layers:124,total:250}),
      'camera mount · estimated left 125 g / 250 g · 15.5 s · 124/250','camera mount · reste estimé 125 g / 250 g · 15,5 s · 124/250'],
    [ref('electronics-bench.action.plan',{name:literal('LED'),method:literal('wire'),seconds:3.6,quality:40,risk:20}),
      'Select LED · wire · 3.6 s · Q40 · 20%','Sélectionner LED · wire · 3,6 s · Q40 · 20\u00a0%']
  ]
  for(const [field,en,fr] of rows){
    assert.equal(resolve(field,'en-CA').text,en)
    assert.equal(resolve(field,'fr-CA').text,fr)
  }
})

test('laser drawings keep the selected material, actual bed, part mass and editor state in both languages',()=>{
  for(const [material,mass,en,fr] of [
    ['birch',400,'toasted rim','bord bruni'],['acrylic',700,'polished edge','bord poli'],['card',300,'dark flutes','bord foncé']
  ]){
    const finish=ref('laser-cutting-and-cnc.preview.finish',{seconds:30.6,material})
    const waste=ref('laser-cutting-and-cnc.preview.waste',{part:10,waste:mass-10})
    assert.equal(resolve(finish,'en-CA').text,'30.6 s · '+en)
    assert.equal(resolve(finish,'fr-CA').text,'30,6 s · '+fr)
    assert.equal(resolve(waste,'en-CA').text,'10 g · '+(mass-10)+' g waste')
    assert.equal(resolve(waste,'fr-CA').text,'10 g · '+(mass-10)+' g de déchets')
  }
  const bed=ref('laser-cutting-and-cnc.preview.bed',{width:1244.6,depth:711.2})
  assert.equal(resolve(bed,'en-CA').text,'Bed 1,244.6 × 711.2 mm')
  assert.equal(resolve(bed,'fr-CA').text,'Plateau 1 244,6 × 711,2 mm')
  assert.equal(resolve(ref('laser-cutting-and-cnc.menu.slot',{slot:32,revision:2}),'fr-CA').text,'№ 32 · Pochoir · v2')
  assert.equal(resolve(ref('laser-cutting-and-cnc.menu.issue',{reason:'cross'}),'fr-CA').text,'Segments croisés')
})

test('CNC and workbench controls keep the selected machine, tool size and drawing identity',()=>{
  const rows=[
    [ref('laser-cutting-and-cnc.menu.twice',{kerf:10}),'Kerf 10 mm · Two passes','Trait 10 mm · Deux passes'],
    [ref('laser-cutting-and-cnc.menu.issue',{reason:'offset'}),'Bit does not fit','Fraise trop large'],
    [ref('laser-cutting-and-cnc.menu.panel-slot',{slot:32,revision:7}),'№ 32 · Panel · v7','№ 32 · Panneau · v7'],
    [ref('laser-cutting-and-cnc.preview.jig'),'Drill template · CNC','Gabarit · CNC'],
    [ref('laser-cutting-and-cnc.preview.router'),'Stencil · CNC','Pochoir · CNC'],
    [ref('laser-cutting-and-cnc.preview.panel'),'Panel · CNC','Panneau · CNC'],
    [ref('laser-cutting-and-cnc.preview.plies',{seconds:16.5}),'16.5 s · pale plies','16,5 s · plis clairs'],
    [ref('laser-cutting-and-cnc.preview.plywood',{width:1000,depth:600,thickness:12,mass:2500}),
      'Plywood · 1,000 × 600 × 12 mm · 2,500 g','Contreplaqué · 1 000 × 600 × 12 mm · 2 500 g'],
    [ref('laser-cutting-and-cnc.team.requested',{destination:literal('E5/{1}')}),'Requested · E5/{1}','Demande · E5/{1}'],
    [ref('crafting-interface.preview.next'),'Next side','Côté suivant'],
    [ref('crafting-interface.job.cancel'),'Cancel job','Annuler le travail'],
    [ref('crafting-interface.bill.quote'),'Print quote unavailable','Tarif indisponible']
  ]
  for(const [field,en,fr] of rows){
    assert.equal(resolve(field,'en-CA').text,en)
    assert.equal(resolve(field,'fr-CA').text,fr)
  }
})

test('a suspended primary action can relabel without acquiring a winner',()=>{
  let locale='fr-CA',revision=1
  const release=mount({read:()=>({locale,revision}),resolve:field=>resolve(field,locale)})
  const node={setAttribute(k,v){this[k]=v},hidden:true}
  try{
    primaryText(node,action('interaction.action.punch'))
    assert.equal(node.textContent,'Frapper')
    locale='en-CA';revision++
    primaryText(node)
    assert.deepEqual([node.textContent,node.lang,node['aria-label'],node.hidden],['Punch','en-CA','Primary Punch',true])
  }finally{release()}
})

test('reformatting a duty outcome cannot replay a command or charge a rider',()=>{
  const bus=start()
  signOn(bus,[])
  const outcome=actText(bus,'o'),before=structuredClone(bus),rider={...bus.residents[0],paid:400,expires:7200}
  assert.equal(receipt(rider),'Ren · $4 cash · transfer to 10:00:00')
  for(const lang of ['en-CA','fr-CA','en-CA']){
    const local=field=>resolve(field,lang).text
    assert.equal(feedback(outcome,local),lang==='fr-CA'?'Portes ouvertes':'Doors open')
    if(lang==='fr-CA')assert.equal(feedback({receipt:rider},local),'Ren · 4 $ en espèces · correspondance jusqu’à 10:00:00')
    assert.deepEqual(bus,before)
  }
})

test('reviewed writer paths, catalogue branches and negative controls',()=>{
  const {locales,records,coverage}=audit()
  for(const {total,translated,fallback,failed,leaves} of Object.values(locales)){
    assert.equal(translated+fallback,total)
    assert.equal(failed,0)
    assert(leaves>=total)
  }
  assert(records.every(row=>row.key||row.keys?.length||row.classification))
  assert.equal(coverage.length,locales['en-CA'].leaves+locales['fr-CA'].leaves)
  assert.deepEqual(Object.keys(injections()),['label','cue','canvas','composed','html','lookup',
    'dialog','prompt','offer','handed','bilingual','notice','loose'])
})

test('mixed history survives eviction, duplicate prose, damaged sidecar and a non-Latin name',()=>{
  const data={history:['legacy','legacy']}
  for(let i=0;i<12;i++){
    remember(data,'same',ref('wallet.history.job',{name:literal('名字 '+i)}))
  }
  const saved=JSON.parse(JSON.stringify(data))
  assert.equal(saved.history.length,10)
  assert.equal(saved.historyText.length,10)
  assert.equal(historyLines(saved,5).length,5)
  saved.historyText[1].field.args={}
  saved.history[2]='<i>{name}</i>'
  const lines=historyLines(saved).map(row=>resolve(row,'fr-CA').text)
  assert.deepEqual(lines.slice(0,3),['Travail pour 名字 11','same','<i>{name}</i>'])
  assert.equal(lines.at(-1),'Travail pour 名字 2')
  assert.equal(saved.historyText[2].line,'same')
})

test('a replacement cue rejects stale events and verbatim speech retains its source language',()=>{
  const records=cueRecords(),cue={owner:'probe',key:'speech',bus:'speech',language:'fr-CA',phase:'start',sequence:1}
  assert(records.accept(cue,{original:'<b>Allô</b>'}))
  assert.equal(records.accept(cue),false)
  const line=cueLine({resolve:r=>resolve(r,'en-CA')},records.read()[0])
  const speech=resolve(line,'en-CA')
  assert.equal(speech.text,'<b>Allô</b>')
  assert.equal(speech.runs[0].lang,'fr-CA')
  assert(records.accept({...cue,sequence:2,textKey:'subtitles-and-captions.speech.arrival'}))
  for(const phase of ['end','update'])assert.equal(records.accept({...cue,phase}),false)
  records.clear()
  assert.equal(records.accept({...cue,phase:'update',sequence:2}),false)
  assert.equal(records.read().length,0)
})

test('every map icon has a localized category while surveyed names stay verbatim',()=>{
  for(const locale of ['en-CA','fr-CA']){
    const off=mount({read:()=>({locale,revision:1}),resolve:row=>resolve(row,locale)})
    try{
      for(const {key,label} of icons()){
        const name='École <'+key+'>'
        const entry=resolve(legend(key,name),locale)
        assert.equal(entry.fallback,undefined)
        assert.equal(entry.runs[0].text,name)
        assert.equal(entry.runs[0].isolate,true)
        assert(entry.text.startsWith(name+' — '))
        if(locale==='en-CA')assert.equal(entry.text,name+' — '+label)
      }
    }finally{off()}
  }
})
