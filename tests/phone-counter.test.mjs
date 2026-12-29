import test from 'node:test'
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'
import {Encounters} from '../src/encounters.ts'

const hooks=registerHooks({load(url,context,next){
  return url.endsWith('.css')?{format:'module',shortCircuit:true,source:''}:next(url,context)
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

function counter(point){
  let menu,minute=720,writes=0
  const notices=[],state=new CityState({getItem:()=>null,setItem(){writes++}})
  const city=Object.assign(Object.create(Connections.prototype),{
    state,life:{},drive:{nearby:()=>undefined},p:{elapsed:10},
    crowd:{encounters:new Encounters(),selected:[],flee:new Map()},
    atTill:()=>point.till==='biryani',clock:()=>minute,stockStamp:()=>minute,
    enabled:()=>true,counter:()=>point.product,servicePoint:()=>point,
    devices:{client:'Phone',access:()=>false,options(){}},panel:{hidden:true},
    home(_summary,choices){this.panel.hidden=false;menu=choices},
    close(){this.panel.hidden=true},notify:field=>notices.push(field.key)
  })
  return {city,state,notices,writes:()=>writes,time:m=>minute=m,take(){
    city.phone()
    return menu.find(c=>c.field?.key==='phone.home.take')?.[1]
  }}
}

const manna={till:'biryani',product:'bowl',x:503.366,y:0,z:-633.101}
for(const [minute,reason] of [[300,'closed'],[900,'cashier']])test(`Manna hides Take and rechecks an open offer for ${reason}`,()=>{
  const w=counter(manna)
  const prior=w.take()
  assert.equal(typeof prior,'function')
  w.time(minute)
  if(reason==='cashier')w.state.data.employment={absent:'p0054',phase:'vacancy'}
  prior()
  assert.deepEqual(w.notices,['shifts.status.'+reason])
  assert.equal(w.state.data.item,undefined)
  assert.equal(w.take(),undefined)
  assert.equal(w.city.canTake('bowl',manna),false)
  assert.equal(w.writes(),0)
  w.time(720)
  w.take()()
  assert.equal(w.state.data.item.type,'bowl')
  assert.equal(w.state.data.item.stolen,true)
})
