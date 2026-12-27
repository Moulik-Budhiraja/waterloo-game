import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createInventory,itemId,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {bin} from '../../../src/things/inventory-and-ownership/graph.ts'
import {createCrafting} from '../../../src/things/crafting-system/index.ts'
import {define} from '../../../src/things/furniture-asset-contract/index.ts'
import {asset,data} from '../../../src/things/makerspace-equipment/bench.ts'
test('Sedra furniture definition and budgets',()=>assert.equal(define(asset,data).ok,true))
for(const mode of ['deny','hold','cancel','dispose','miss','reject','pass','legacy'])test('work reservation '+mode,()=>{
  const inventory=createInventory(undefined,()=>true),unit=itemId('shop','bench')
  const place={anchor:'shop',city:'waterloo',room:'E5',level:1}
  const bins={input:bin([500,450,140],5000,4),output:{...bin([400,300,150],2000,1),separate:true}}
  inventory.register('shop',1,{units:[{key:'bench',owner:'shop',place:{anchor:'shop',offsite:true},def:{fixed:true,kind:'store',mass:95000,size:[1800,1200,800],bins}}]})
  const run=createCrafting({inventory,minute:()=>720,clear:()=>true,seed:37}),c=run.service
  let held=0,contacts=0,released=0
  c.registerActor('player',{read:()=>({...place,feet:{x:0,y:0,z:.8},ready:true}),hold(){held++;return mode==='hold'?undefined:{}}})
  c.registerStation({id:'bench',family:'wood-bench',place,base:{x:0,y:0,z:0},point:{x:0,y:1.05,z:0},slots:1,
    tools:[{id:'carving',capability:'carving',level:1}],input:{unit,slot:'input'},output:{unit,slot:'output'},
    sample:()=>({open:true,power:true,permitted:true,tip:mode==='miss'?.021:.02}),
    guard:mode==='legacy'?undefined:()=>mode==='deny'?'occupied':{contact(){contacts++;return mode!=='reject'},release(){released++}}})
  c.supply('player','stock','hardwood-blank','player',{parent:unit,slot:'input'},'fixture')
  run.test.force(10)
  const start=c.start(c.preview('player','bench',key('wooden-spoon','blank')).plan,c.nextStart('player'))
  if(mode==='cancel')c.cancel(start.job.id)
  if(mode!=='dispose'){
    run.advance(2.4)
    assert.equal(!!c.waiting('player','bench'),['pass','legacy'].includes(mode))
  }
  run.dispose()
  assert.equal(held,Number(mode!=='deny'))
  assert.equal(contacts,Number(['reject','pass'].includes(mode)))
  assert.equal(released,Number(!['deny','legacy'].includes(mode)))
})
