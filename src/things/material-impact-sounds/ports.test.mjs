import test from 'node:test'
import assert from 'node:assert/strict'
import {MaterialImpacts,material} from './index.ts'
import {kinds} from '../ground-material-behaviour/kinds.ts'
import {products} from '../physics-and-ragdoll/product.ts'
import {loss} from '../damage-model/parts.ts'
import {PhysicsService} from '../physics-and-ragdoll/service.ts'
import {AudioService} from '../audio-system/index.ts'
import {Variations} from '../sound-asset-pipeline/variations.ts'

test('90 weather faces, all serving definitions and damage profiles',()=>{
  const base='concrete concrete concrete soil soil soil soil soil soil wood sheet ceramic soil soil soil ceramic fabric soil'.split(' ')
  assert.equal(kinds.length,18)
  for(const [i,k] of kinds.entries())for(const [suffix,f] of [['',base[i]],['-snow-0-ice-0',base[i]],
    ['-snow-5-ice-4','soil'],['-snow-5-ice-5','ceramic'],['-snow-10-ice-10','ceramic']])
    assert.equal(material('ground-'+k+suffix,'floor','world'),f)
  assert.equal(Object.keys(products).length,12)
  for(const id in products)assert.equal(material('hard',id,'throws'),'paper')
  for(const [raw,face] of Object.entries({glass:'glass',tempered:'glass',laminated:'glass',drywall:'cardboard',
    upholstery:'fabric',wood:'wood',plastic:'plastic',metal:'sheet',masonry:'concrete',steel:'sheet'})){
    loss(raw,1)
    assert.equal(material(raw,'face','breakage-and-debris'),face)
  }
  for(const [part,face] of Object.entries({'bin-tyre':'rubber','bin-wall':'plastic','phone-screen':'glass',
    'phone-case':'plastic',bottle:'glass',carton:'cardboard',railing:'pipe',timber:'wood',clothing:'fabric'}))
    assert.equal(material('hard',part,'item'),face)
  assert.equal(material('wall','glass','shell'),'glass')
  assert.equal(material('road','chassis','cars'),'sheet')
})
const contact={serial:1,actor:'player',pair:'panel',parts:['sole','wall'],materials:['hard','plastic'],
  point:{x:0,y:0,z:0},normal:[1,0,0],level:0,mass:2,closing:2,time:0}
test('invalid reports cannot consume serials, mirrors never initiate, observers defer and old ports retire',()=>{
  const s=new PhysicsService(),audio=new AudioService(),bank=new MaterialImpacts(audio,new Variations(),()=>0)
  bank.connect(s)
  const p=bank.register('combat',1),seen=[]
  assert(!bank.register('combat',1))
  for(const bad of [{time:NaN},{level:Infinity},{normal:[0,0,0]},{mass:0},{closing:-1},{parts:['','a']},{episode:'old'}])
    assert(!p.hit({...contact,...bad}).ok)
  bank.observe(e=>{
    if(e.phase==='resolved'){
      seen.push(e)
      if(seen.length===1)assert(p.hit({...contact,serial:2}).ok)
    }
  })
  assert(p.hit(contact).ok)
  bank.flush()
  assert.equal(seen.length,1);assert.deepEqual(seen[0].pair,['rubber','plastic'])
  bank.flush();assert.equal(seen.length,2)
  assert(!p.hit(contact).ok)
  assert(p.motion({...contact,serial:3,slip:2,travel:0}).ok)
  assert(p.end('panel',0).ok)
  bank.flush();assert.equal(seen.length,2)
  const receipts=[]
  assert(!bank.fracture('pane'))
  const off=bank.onFracture(r=>receipts.push(r))
  bank.fracture('pane');bank.fracture('pane');off()
  assert.deepEqual(receipts,['pane'])
  bank.dispose();assert(!p.hit({...contact,serial:4}).ok)
  audio.dispose();s.dispose()
})

test('shared bone and movement capsule choose one strike by energy and episode, self hits stay silent',()=>{
  const listeners=new Map(),events=[]
  const solver={on(kind,fn){listeners.set(kind,fn);return ()=>listeners.delete(kind)},read:()=>({mode:'awake'})}
  const audio=new AudioService(),bank=new MaterialImpacts(audio,new Variations(),()=>0)
  bank.connect(solver)
  bank.observe(e=>events.push(e))
  const actor=owner=>({owner,id:'12',generation:1})
  const hit=(owner,episode,energy,b={owner:'cars',id:'car',generation:1})=>listeners.get('impact')({
    a:actor(owner),b,step:4,time:4/120,episode,energy,closing:4,impulse:1,normal:[0,1,0],
    incoming:[[0,-4,0],[0,0,0]],point:[0,0,0],parts:[['body','hood']],materials:['flesh','road']})
  hit('rig/Hips','self',32,actor('rig/Head'))
  hit('throw-target','capsule',4)
  hit('rig/Head','b',8)
  hit('rig/Hips','a',8)
  bank.flush()
  assert.equal(events.filter(e=>e.phase==='resolved').length,3)
  assert.deepEqual(events.filter(e=>e.reason==='rank or range').map(e=>JSON.parse(e.key)[1]),['capsule','b'])
  bank.dispose();audio.dispose()
})

test('a contact proposed by a listener is dropped if its generation retires before dispatch',()=>{
  const solver=new PhysicsService(),other=new PhysicsService(),audio=new AudioService()
  const bank=new MaterialImpacts(audio,new Variations(),()=>0),events=[]
  bank.connect(solver)
  const p=bank.register('weather',1)
  bank.observe(e=>{
    if(e.phase!=='resolved')return
    events.push(e)
    p.motion({...contact,serial:2,travel:2,slip:0})
    bank.flush()
  })
  assert(p.hit(contact).ok)
  bank.flush()
  bank.connect(other)
  bank.flush()
  assert.equal(events.length,1)
  assert(!p.hit({...contact,serial:3}).ok)
  bank.dispose();audio.dispose();solver.dispose();other.dispose()
})

test('a replacement may expose substrate, and the current damage owner supplies the original profile',()=>{
  let revision=1,damage
  const audio=new AudioService(),bank=new MaterialImpacts(audio,new Variations(),()=>0,()=>damage)
  bank.connect({on:()=>()=>{},read:()=>({revision})})
  const h={owner:'street',id:'station',generation:1},point=[1,2,3]
  const face=raw=>bank.resolve(h,'side',point,raw)
  assert.deepEqual(face('unknown'),{material:'concrete',inferred:true,source:'fallback',raw:'unknown',owner:'street',part:'side'})
  damage={surface:()=>({key:'door'}),readPart:()=>({profile:'tempered'})}
  assert.equal(face('wall').material,'glass')
  assert.equal(face('paper').material,'paper')
  const remove=bank.bind(h,'side',1,'wood','sheet')
  assert.equal(face('sheet').material,'wood')
  revision++
  assert.equal(face('sheet').source,'substrate')
  assert.equal(face('wall').material,'glass')
  remove();remove()
  bank.dispose();audio.dispose()
})
