import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {CityState} from '../src/city-state.ts'

const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())

// The game's map toggle only puts the phone away while the phone is open.
for(const [key,weather] of [['phone.home.map',false],['phone.home.weather',true]])
  test(key+' puts the phone away before it asks for the map',()=>{
    const opened=[]
    let tiles
    const city=Object.assign(Object.create(Connections.prototype),{
      state:new CityState({getItem:()=>null,setItem(){}}),panel:{hidden:true,dataset:{}},tracking:new Map(),p:{elapsed:1},life:{},
      enabled:()=>true,counter:()=>undefined,drive:{nearby:()=>undefined},
      crowd:{selected:[],encounters:{outUntil:0},flee:new Map()},devices:{client:'Phone',access:()=>false,options(){}},
      mobile:{options(){},open(choices){tiles=choices;city.panel.hidden=false}},
      close(){city.panel.hidden=true},
      map(page){
        if(city.open){city.close();return}
        opened.push(page)
      }
    })
    city.phone()
    assert.equal(city.open,true)
    tiles.find(c=>c.field?.key===key)[1]()
    assert.deepEqual(opened,[weather])
    assert.equal(city.open,false)
  })
