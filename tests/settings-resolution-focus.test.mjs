import test from 'node:test'
import assert from 'node:assert/strict'
import {resolutionOption} from '../src/things/settings-menu/display.ts'
import {row} from '../src/things/settings-menu/rows.ts'

test('only the adaptive resolution choice allows the renderer to reduce detail',()=>{
  for(const coarse of [false,true]){
    const calls=[]
    let saved
    const option=resolutionOption({format:(_,n)=>n+'%'},{
      coarse,scaleLimit:()=>1.5,setScale:(scale,adaptive=false)=>calls.push([scale,adaptive])
    },()=>saved)
    assert.equal(option.default,'100')
    assert.equal(option.note(),undefined)
    assert.deepEqual(option.choices.map(c=>c.value),coarse?['100','125','adaptive']:['100','125','150','adaptive'])
    option.apply(saved='adaptive')
    assert.equal(option.note().key,'settings-menu.resolution.dynamic')
    option.apply(saved='100')
    assert.equal(option.note(),undefined)
    option.apply(saved='125')
    assert.deepEqual(calls,[[1,true],[1,false],[1.25,false]])
  }
})

test('a resize that disables the selected resolution leaves an enabled Tab stop immediately',()=>{
  const prior=globalThis.document,buttons=[]
  globalThis.document={createElement(tag){
    const node={dataset:{},setAttribute(){},append(){},focus(){if(!this.disabled)document.activeElement=this},scrollIntoView(){}}
    if(tag==='button')buttons.push(node)
    return node
  }}
  try{
    let limit=1.5,saved='150'
    const text={resolve:m=>({text:m.key}),format:(_,n)=>String(n*100)+'%'},read=()=>saved
    const option=resolutionOption(text,{coarse:false,scaleLimit:()=>limit},read)
    const control=row(option,{text,read,active:()=>true,waiting:()=>false,test(){},
      commit(_,v){saved=v;return 'changed'}})
    const stops=()=>buttons.filter(b=>!b.disabled&&b.tabIndex===0).map(b=>b.textContent)
    control.refresh()
    assert.deepEqual(stops(),['150%'])
    limit=1.25
    control.refresh()
    assert.deepEqual(stops(),['100%'])
    assert.equal(saved,'150')
    control.focus()
    assert.equal(document.activeElement,buttons[0])
    control.command('right')
    assert.equal(saved,'125')
    assert.deepEqual(stops(),['125%'])
    limit=1.5
    control.refresh()
    assert.deepEqual(stops(),['125%'])
  }finally{
    if(prior===undefined)delete globalThis.document
    else globalThis.document=prior
  }
})
