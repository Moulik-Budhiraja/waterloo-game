import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {roster,syncShift} from '../src/shifts.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function training(modules,minute){
  const state=new CityState({getItem:()=>null,setItem(){}}),day=20804
  const s=state.data.employment={...roster(day,minute),phase:'training',modules}
  let focused,buttons,draws=0
  const panel={hidden:true,dataset:{},querySelector:()=>focused,querySelectorAll:()=>buttons}
  const city=Object.assign(Object.create(Connections.prototype),{
    state,panel,tracking:new Map(),workers:[],clock:()=>minute,workDay:()=>day,atTill:()=>true,
    crowd:{selected:[],encounters:{},flee:new Map(),pickup:()=>undefined},
    show(_title,_body,choices,page){
      draws++;panel.hidden=false;panel.dataset.page=page;focused=undefined
      buttons=choices.map(c=>({dataset:{control:c[0]},key:c.field.key,focus(){focused=this}}))
    }
  })
  city.shifts()
  return {s,panel,state,focusLeave(){buttons.at(-1).focus()},
    tick(time,preSync=false){
      minute=time
      if(preSync)syncShift(state,{day,minute,here:true,busy:false,people:[]})
      city.before(1/60)
      return [draws,buttons[0].key,focused?.key]
    }}
}

for(const modules of [0,1,2])test(`open training page follows the start and last eligible minute with ${modules} modules done`,()=>{
  const f=training(modules,658),last=660+60*modules
  assert.deepEqual(f.tick(659),[1,'shifts.button.wait-until-11-00',undefined])
  f.focusLeave()
  const attend=[2,'shifts.button.attend-lesson','connections.choice.leave']
  assert.deepEqual(f.tick(660),attend)
  assert.deepEqual(f.tick(last),attend)
  const late=[3,'shifts.button.wait-for-next-class','connections.choice.leave']
  assert.deepEqual(f.tick(last+1,modules===1),late)
  assert.deepEqual(f.tick(last+1),late)
  assert.deepEqual(f.tick(last+10),late)
  assert.equal(f.s.modules,modules)
  assert.equal(f.s.receipts.length,0)
  assert.equal(f.state.data.cash,45)
})

for(const closed of [true,false])test(`training cutoff leaves a ${closed?'closed':'replaced'} page alone`,()=>{
  const f=training(0,660)
  if(closed)f.panel.hidden=true
  else f.panel.dataset.page='Wallet'
  assert.equal(f.tick(661)[0],1)
  assert.equal(f.s.minute,661)
  assert.equal(f.panel.hidden,closed)
  if(!closed)assert.equal(f.panel.dataset.page,'Wallet')
})
