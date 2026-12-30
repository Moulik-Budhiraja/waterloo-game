import assert from 'node:assert/strict'
import {grip} from '../../../src/things/tables-and-chairs-home/use.ts'
export async function actions(call,prepare,shot,records,requested){
 const enabled=n=>requested==='moves'||requested==='all'||+requested===n
 const item=async(i=0)=>{const s=await call('item',i);records.push(s);return s}
 const snap=async(name,i=0)=>{console.log(name);await shot(name,['close','wide','chase']);return item(i)}
 const board={id:'board',x:0,z:0,w:500,d:500,grams:1000,game:'chess',seats:['north','south']}
 const claim=q=>call('claim',q)
 if(enabled(5)){
  await prepare({kind:'study'})
  await snap('study')
  const setting={id:'setting',x:-300,z:380,w:240,d:240,grams:640,patch:'south0',confirmed:true}
  assert(await claim(setting))
  for(const grams of [1360,1361]){
   assert.equal(await claim({...setting,id:'extra',x:-100,w:70,d:70,grams}),grams===1360)
   await snap('load-'+grams);await call('release','extra')
  }
  await call('release','setting')
  assert(await claim(board))
  for(const game of ['cards','mahjong','tournament']){
   assert.equal(await claim({...board,game,id:game}),false)
  }
  await call('release','board')
  for(const game of ['cards','tournament','mahjong']){
   if(game==='mahjong')await prepare({single:'wood-1000'})
   assert(await claim({...board,game,seats:game==='mahjong'?['N','E','S','W']:board.seats}))
   await snap(game)
   if(game!=='mahjong')await call('release','board')
  }
  assert(await call('impact','top',100,1));assert.equal((await item()).loads.length,0)
  await prepare({kind:'study'})
  const computer={id:'computer',x:0,z:0,w:320,d:220,grams:1500,patch:'study',confirmed:true}
  assert(await claim(computer));assert(!await claim(board));assert.deepEqual((await item()).loads,[computer])
  assert(!await claim({...setting,confirmed:false}));await snap('computer')
 }
 const advance=ms=>call('advance',ms)
 const fold=async()=>{await prepare({single:'folding'});assert(await call('invert'));assert(await call('input','E'));await advance(50);await call('input','E',false)}
 if(enabled(6)){
  await fold()
  for(const ms of [450,650,850,1000,2000,2450,2650,2850,3000]){
   await advance(ms)
   const s=await snap('fold-'+ms)
   if(ms===650||ms===2650)assert.equal(s.angle,45)
   if(ms===850){assert.deepEqual(s.envelope,[800,57,800]);assert.deepEqual(s.size,[800,57,800]);assert.equal(s.grams,8000)}
   if(ms===2000){assert(await call('input','E'));await call('input','E',false)}
   if(ms===2850)assert.equal(s.size[1],750)
  }
  await fold();await advance(650);await call('interrupt')
  await call('restore',await call('checkpoint'))
  const s=await snap('restored');assert.equal(s.angle,45);assert(!s.surface&&!s.lift)
  assert(await call('input','E'));await advance(649);assert((await item()).angle<90)
  await advance(650);assert.equal((await item()).angle,90)
  await prepare({single:'folding'})
  assert(await claim({id:'cup',x:-100,z:100,w:60,d:60,patch:'south0',grams:280,confirmed:true}))
  assert(!await call('invert'));await call('release','cup');assert(await call('invert'))
  await call('obstacle','cube');assert(!await call('input','E'));await call('input','E',false)
  await call('obstacle','open');assert(await call('input','E'));await advance(1000)
 }
 if(enabled(7)){
  for(const [single,hands,throwable] of [['laminate-end',1,true],['shell',2,true],['folding',2,true],['wood-coffee',2,false],['laminate-console',4,false]]){
   if(single==='folding'){await fold();await advance(1000)}else await prepare({single})
   assert.deepEqual((await snap(single)).lift,{hands,throwable})
  }
  for(const [g,l] of [[8000,950],[8001,950],[8000,951]])assert.equal(grip(g,[l]).throwable,g===8000&&l===950)
  for(const steps of [['request','cancel'],['request','hold','aim','down','cancel'],['request','hold','aim','down','throw','up','settle']]){
   await prepare({single:'laminate-end'})
   const first=await item()
   for(const [i,k] of steps.entries()){
    await advance([0,1000,2000,3000,3100,3200,4000][i])
    assert(await call('receipt',k,i+1,6,5),k)
    const v=await snap(steps.length+'-'+k);assert.equal(v.id,first.id)
    if(k==='hold')assert.equal(v.holder,'player')
    if(k==='throw')assert.equal(v.place.anchor,'flight')
   }
   const end=await item()
   if(steps.length===2)assert.deepEqual(end.place,first.place)
   if(steps.length===5)assert.equal(end.holder,'player')
   if(steps.length===7){
    assert.deepEqual(end.place.xyz,[6,3.099,5])
    const path=await call('leave');records.push(path);assert.equal(path.length,361)
    await shot('second-room')
    const bytes=await call('checkpoint');await call('restore',bytes)
    assert(await call('receipt','settle',7,6,5));assert.deepEqual(await snap('returned'),end)
   }
  }
 }
 if(enabled(8)){
  await prepare({single:'glass-round'})
  assert(await claim({id:'mug',confirmed:true,x:0,z:0,w:90,d:90,grams:280}))
  await snap('intact')
  for(const [dose,serial,cp] of [[19,1,5],[1,2,0],[1,2,0]]){
   await call('impact','top',dose,serial)
   const s=await snap('glass-'+dose+'-'+records.length)
   assert.equal(s.cp.top,cp)
   if(!cp){assert.deepEqual(s.hidden,['top']);assert.equal(s.debris,1);assert.equal(s.events.filter(e=>e.name==='fall').length,1)}
  }
  await prepare({});await call('pose');await call('traverse');await advance(100);await call('input','E');await advance(850)
  assert((await call('inspect')).occupied);await snap('seated',1)
  assert(await call('impact','leg-0',100,1,1))
  const broken=await snap('broken',1);assert.equal(broken.cp['leg-0'],0);assert.equal(broken.departures,1);assert(!broken.lift)
  assert(!await call('repair','leg-0',false,1));assert(await call('repair','leg-0',true,1))
  assert.equal((await snap('repaired',1)).cp['leg-0'],100)
 }
}
