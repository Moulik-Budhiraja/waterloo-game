import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './fixture.ts'
import {mobile} from './live.ts'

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
