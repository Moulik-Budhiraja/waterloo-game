import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './fixture.ts'
import {mobile} from './live.ts'
import {bindLines} from '../localized-text-system/city.ts'

function handset(t,lang){
  const f=fixture(),p=f.phone,notices=[]
  const body={dataset:{},querySelector:()=>null,replaceChildren(...nodes){this.text=nodes.map(n=>n.textContent).join('')}}
  const panel={dataset:{},classList:{contains:name=>name==='apps'&&panel.dataset.page==='phone-home'},
    querySelector:selector=>selector==='p'?body:null}
  const city={state:f.city,devices:{client:'Phone'},open:true,panel,draws:0,
    home(lines,choices){this.draws++;panel.dataset.page='phone-home';this.choices=choices;bindLines(body,lines)},
    notify(field){notices.push(field.key)}}
  const ui=mobile(city,p,f.clock,()=>{})
  const previous=globalThis.document,button=globalThis.HTMLButtonElement
  globalThis.HTMLButtonElement=class {}
  globalThis.document={documentElement:{lang},createTextNode:textContent=>({textContent}),createElement:()=>({})}
  t.after(()=>{
    if(previous===undefined)delete globalThis.document;else globalThis.document=previous
    if(button===undefined)delete globalThis.HTMLButtonElement;else globalThis.HTMLButtonElement=button
    ui.off();p.stop()
  })
  return {f,p,body,city,ui,notices}
}

for(const charging of [false,true])test(`one bar explains failed data actions in place and recovers (${charging?'charging':'battery'})`,t=>{
  const {f,p,body,city,ui,notices}=handset(t,'en-CA')
  if(charging)f.powerSource()
  p.reception(1)
  const choices=[['Find work',()=>ui.remote()]]
  ui.open(choices,'Original summary')
  assert.match(body.text,charging?/charging · 1 bar · weak signal/:/1 bar · weak signal/)
  assert.doesNotMatch(body.text,/Data needs/)
  for(let i=0;i<2;i++){
    assert.equal(city.choices[0][1](),false)
    ui.sync()
    assert.match(body.text,/Original summary/)
    assert.equal(body.text.match(/Data needs at least 2 bars/g)?.length,1)
    assert.equal(p.plan().used,0)
  }
  assert.equal(city.draws,1)
  assert.equal(city.choices,choices)
  assert.deepEqual(notices,[])
  p.reception(4);ui.sync()
  assert.match(body.text,/4 bars · connected/)
  assert.doesNotMatch(body.text,/Data needs/)
  assert.ok(city.choices[0][1]())
  assert.equal(p.plan().used,1024)
})

test('French home feedback clears on navigation and a successful retry without a sync tick',t=>{
  const {p,body,city,ui,notices}=handset(t,'fr-CA')
  p.reception(0);ui.open([],'Résumé')
  assert.equal(ui.remote(),false)
  assert.match(body.text,/Données indisponibles · aucun service/)
  city.panel.dataset.page='contacts';ui.sync()
  assert.equal(ui.remote(),false)
  assert.deepEqual(notices,['phone.signal.unavailable'])
  ui.open([],'Résumé')
  assert.doesNotMatch(body.text,/Données indisponibles/)
  p.reception(1)
  assert.equal(ui.remote(),false)
  assert.match(body.text,/au moins 2 barres/)
  p.reception(4)
  assert.ok(ui.remote())
  assert.doesNotMatch(body.text,/au moins 2 barres/)
  assert.match(body.text,/Résumé/)
})

for(const funds of [true,false])test(`bill refusal stays visible and retry charges once: ${funds?'insufficient cash':'no reception'}`,t=>{
  const {f,p,body,city,ui,notices}=handset(t,funds?'en-CA':'fr-CA')
  f.powerSource()
  f.advanceTo(p.plan().due+1)
  const cash=funds?34:45,reason=funds?'insufficient funds':'aucun service'
  city.state.data.cash=cash
  p.reception(funds?4:0)
  city.show=(_,lines,choices,page)=>{
    city.panel.dataset.page=page;city.choices=choices;bindLines(body,lines)
  }
  city.phone=()=>{const choices=[];ui.options(choices);ui.open(choices,'Home')}
  const action=key=>city.choices.find(c=>c.field?.key===key)[1]
  city.phone()
  action('phone.network.bill')()
  const details=body.text,buttons=city.choices
  for(let i=0;i<2;i++){
    action('phone.bill.pay')();ui.sync()
    assert.equal(city.panel.dataset.page,'phone-bill')
    assert.equal(body.text,details+'\n'+reason)
    assert.equal(city.choices,buttons)
    assert.equal(city.state.data.cash,cash)
    assert.equal(p.plan().arrears,3500)
    assert.deepEqual(notices,[])
  }
  action('phone.home.back')()
  assert.equal(city.panel.dataset.page,'phone-home')
  assert.ok(!body.text.split('\n').includes(reason))
  action('phone.network.bill')()
  assert.equal(body.text,details)
  const pay=action('phone.bill.pay')
  pay()
  assert.equal(body.text,details+'\n'+reason)
  city.state.data.cash=45
  p.reception(1)
  pay();ui.sync()
  assert.equal(city.panel.dataset.page,'phone-home')
  assert.ok(!body.text.includes(reason))
  assert.deepEqual(notices,['phone-network-and-numbers.notice.phone-bill-paid'])
  pay() // A stale button must not charge the settled invoice again.
  assert.equal(city.state.data.cash,10)
  assert.equal(p.plan().arrears,0)
  assert.equal(f.ledger().payments.length,1)
})

// September 17 activation: bills fall due on the 17th and service stops a week later.
for(const [lang,due,stops,second] of [
  ['en-CA',/^Due October 17, 2026 · \$35\.00 unpaid$/,'Service stops October 24, 2026',/^Due November 17, 2026 · /],
  ['fr-CA',/^Échéance le 17 octobre 2026 · Impayé : 35,00\s\$\s*$/,'Suspension le 24 octobre 2026',/^Échéance le 17 novembre 2026 · /]
])test(`the home page dates an unpaid bill like the bill page does (${lang})`,t=>{
  const {f,p,body,city,ui}=handset(t,lang)
  f.powerSource()
  city.state.data.cash=70
  city.show=(_,lines,choices,page)=>{
    city.panel.dataset.page=page;city.choices=choices;bindLines(body,lines)
  }
  city.phone=()=>{const choices=[];ui.options(choices);ui.open(choices,'')}
  const tap=key=>city.choices.find(c=>c.field?.key===key)[1]()
  const home=()=>{city.phone();return body.text.split('\n')}
  const bill=()=>{city.phone();tap('phone.network.bill');return body.text.split('\n')[0]}
  const first=p.plan().due
  assert.match(home().at(-1),lang==='en-CA'?/^Due October 17, 2026 · \$0\.00 unpaid$/:/^Échéance le 17 octobre 2026 · Impayé : 0,00/)
  f.advanceTo(first+1)
  assert.match(home().at(-2),due)
  assert.equal(home().at(-1),stops)
  const date=home().at(-2).split(' · ')[0]
  assert.equal(bill().split(' · ')[0],date)
  f.advanceTo(p.plan().grace)
  assert.equal(p.plan().suspended,true)
  assert.match(home().at(-1),due,'the status already says suspended, so a past cut-off is not repeated')
  f.advanceTo(p.plan().due+1)
  assert.equal(p.plan().arrears,7000)
  assert.equal(home().at(-1).split(' · ')[0],date,'two bills: still the oldest')
  assert.equal(bill().split(' · ')[0],date)
  tap('phone.bill.pay')
  assert.match(body.text.split('\n').at(-2),second,'paying the oldest moves on to the next bill')
  assert.match(bill(),second)
  tap('phone.bill.pay')
  assert.equal(p.plan().arrears,0)
  assert.match(body.text.split('\n').at(-1),lang==='en-CA'?/^Due December 17, 2026 · \$0\.00/:/^Échéance le 17 décembre 2026 · Impayé : 0,00/)
})

function beforeRenewal(t){
  const f=fixture(),p=f.phone,due=p.plan().due
  f.powerSource()
  f.advanceTo(due-1000)
  const pages=[],panel={dataset:{},classList:{contains:()=>false}}
  const city={state:f.city,devices:{client:'Phone'},open:true,panel,
    show(_,body,choices,page){panel.dataset.page=page;pages.push({body:body.key,choices})},
    phone(){ui.open([],'Home')},home(){panel.dataset.page='phone-home'},notify(){}}
  const ui=mobile(city,p,f.clock,()=>{})
  t.after(()=>{ui.off();p.stop()})
  ui.screen(true)
  const choices=[]
  ui.options(choices)
  const action=(list,key)=>list.find(c=>c.field?.key===key)?.[1]
  action(choices,'phone.network.bill')()
  assert.equal(pages[0].body,'phone.bill.current')
  assert.equal(action(pages[0].choices,'phone.bill.pay'),undefined)
  function renew(){
    f.advanceTo(due+1)
    assert.equal(p.plan().arrears,3500)
    assert.equal(pages.length,1,'carrier callbacks must not redraw synchronously')
    ui.sync();ui.sync()
  }
  return {f,city,ui,pages,renew,action}
}

test('an open bill gains Pay once at renewal and payment returns directly home',t=>{
  const {f,city,ui,pages,renew,action}=beforeRenewal(t)
  renew()
  assert.deepEqual(pages.map(p=>p.body),['phone.bill.current','phone.bill.due'])
  action(pages[1].choices,'phone.bill.pay')()
  ui.sync()
  assert.equal(f.phone.plan().arrears,0)
  assert.equal(f.city.data.cash,10)
  assert.equal(city.panel.dataset.page,'phone-home')
  assert.equal(pages.length,2,'no bill rebuild during or after home navigation')
})

for(const mode of ['closed','inactive','other'])test(`renewal leaves a ${mode} panel alone`,t=>{
  const {city,ui,pages,renew}=beforeRenewal(t)
  if(mode==='closed')city.open=false
  if(mode==='inactive')ui.screen(false)
  if(mode==='other')city.panel.dataset.page='contacts'
  renew()
  assert.equal(pages.length,1)
  if(mode==='other')assert.equal(city.panel.dataset.page,'contacts')
})
