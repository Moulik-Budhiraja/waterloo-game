import assert from 'node:assert/strict'
import {registry} from '../../../src/things/night-light-rendering/index.ts'

const position={x:280.32,y:6.9486,z:-101.35},normal={x:0,y:1,z:0},down={x:0,y:-1,z:0}
const at={position:{...position,y:position.y-4},normal}
const point={id:'A',key:'A',world:'waterloo',level:0,rangeM:16,candela:320,
  position,kelvin:6500,evidence:{fixture:'isolated'},enabled:true}
const input={isolate:true,inventory:true,points:[at],barriers:[]}

export async function moving({number,snap,page,assertProbe,sameActors,near,diff,save,views,id}){
  if(number===3){
    const traces=[]
    // Keep a second view of the reference beam among the ordinary street
    // lights. This test socket has no physical bulb or lens geometry.
    await snap('street',{records:[{...point,kind:'spot',axis:down,inner:10,outer:30,halo:false}]})
    for(const bridge of [false,true]){
      const states=[]
      for(let second=0;second<=6;second++){
        const rad=(second<=3?second:0)*Math.PI/18
        const spot={...point,halo:false,kind:'spot',face:'head',axis:{x:Math.sin(rad),y:-Math.cos(rad),z:0},inner:10,outer:30}
        const records=second<=3?[spot]:['A','B'].map((key,i)=>({...spot,id:key,key,
          candela:160,position:{...position,x:i?280.92:279.72,z:position.z-(second>=5?2:0)},enabled:second!==6||!!i}))
        const row=await snap((bridge?'vehicle':'spot')+second,{...input,...(bridge?{vehicle:records}:{records})})
        sameActors(row)
        assert.equal(row.data.legacyIndices,0)
        assert.equal(row.data.sources.length,records.length)
        for(const [i,s] of row.data.sources.entries()){
          assert.deepEqual(s.position,records[i].position)
          assert.equal(s.effectiveCandela,records[i].enabled?records[i].candela:0)
        }
        if(second<4)assertProbe(row.data.samples[0],[19.921875,19.921875,9.9609375,0][second])
        else near(row.data.sources[1].position.x-row.data.sources[0].position.x,1.2)
        if(bridge){
          const same=await diff(row,traces[0].states[second])
          for(const view of Object.values(same))assert(view.max<=1)
        }
        states.push(row)
      }
      const turns=await diff(states[0],states[3]),move=await diff(states[4],states[5]),off=await diff(states[5],states[6])
      for(const change of [turns,move,off])assert(change.close.pixels&&change.wide.pixels)
      traces.push({states,turns,move,off})
    }
    return traces.map(({turns,move,off})=>({turns,move,off}))
  }

  const inventory=await snap('inventory',{inventory:true})
  const byKey=new Map(),pages={},families={}
  for(const s of inventory.data.sources){
    assert(!byKey.has(s.key));byKey.set(s.key,s)
    const {x,z}=s.position,tile=s.owner+'/'+Math.floor(x/256)+'_'+Math.floor(z/256)
    const group=pages[tile]??={count:0,unmatched:0}
    group.count++
    const family=s.face??'lamp'
    families[family]=(families[family]??0)+1
  }
  const submitted=new Set(inventory.data.keys)
  for(const s of byKey.values())assert(submitted.delete(s.owner+'/'+s.id))
  assert.equal(submitted.size,0)
  save('pages',{pages,families})
  console.log('Physical inventory',families)
  if(number===4){
    const glass={id:'glass',kind:'clear'},tint={id:'tint',kind:'tinted'}
    const layers=[[],[glass],[tint],[glass,tint],[{id:'closed',kind:'door'}],[{id:'open',kind:'open'}],[{id:'slab',kind:'floor'}],[]]
    const changes={}
    for(const face of ['window','sign']){
      const panel={...point,face,kind:'rectangle',width:2,height:2,axis:down,up:{x:0,y:0,z:-1},kelvin:3500}
      let on
      for(const [i,barriers] of layers.entries()){
        const row=await snap(face+i,{...input,barriers,records:[{...panel,enabled:i!==7}]})
        sameActors(row)
        const expected=18.72811926*[1,.8,.5,.4,0,1,0,0][i]
        assertProbe(row.data.samples[0],expected,[1,.7575,.506])
        near(row.data.readings[0].lux,expected)
        if(!i)on=row
        if(i===7){
          const d=changes[face]=await diff(on,row)
          assert(d.close.pixels&&d.wide.pixels)
        }
      }
    }
    const selected=[],absent=[]
    for(const face of ['lamp','head','tail','indicator','bulb','window','sign','signal','spray','neon','stage','cycle']){
      let s=inventory.data.sources.find(s=>(s.face??'lamp')===face&&s.effectiveCandela>0&&
        (face!=='window'||s.gate==='automatic')&&(face!=='signal'||s.key.startsWith('street/')))
      s??=inventory.data.sources.find(s=>s.face===face)
      if(!s){
        absent.push(face)
        s={...point,id:face,key:face,face,kind:'point'}
      }
      selected.push({...s,id:face,inferred:false,enabled:true,dimmer:s.dimmer||1})
    }
    for(const prefix of ['coach','crossing']){
      const lamp=inventory.data.sources.find(s=>s.key.startsWith(prefix+'/')&&!selected.some(q=>q.key===s.key))
      if(lamp)selected.push({...lamp,id:prefix,inferred:false,enabled:true,dimmer:1})
      else absent.push(prefix)
    }
    const fixed=inventory.data.sources.find(s=>s.circuit?.startsWith('room/')&&s.face==='bulb'&&
      !selected.some(other=>other.key===s.key))
    if(fixed){
      assert(inventory.data.converted>0)
      selected.push({...fixed,id:'room',inferred:false})
    }else absent.push('room')
    for(const [label,enabled] of [['lit',true],['broken',false],['relit',true]]){
      const row=await snap(label,{inventory:true,override:selected.map(s=>({...s,enabled}))})
      for(const s of selected){
        const match=row.data.sources.filter(r=>r.key===s.key)
        assert.equal(match.length,1)
        assert.equal(match[0].effectiveCandela>0,enabled)
      }
    }
    const restored=await snap('released')
    assert.equal(restored.data.count,inventory.data.count)
    const daylight=await snap('daylight',{inventory:true},['13:24','Clear'])
    const windows=selected.filter(r=>r.face==='window'&&r.gate==='automatic')
    assert(windows.length>0)
    const off=await snap('daylight-off',{override:windows.map(s=>({...s,enabled:false}))},['13:24','Clear'])
    const reflection=await diff(daylight,off)
    assert.equal(reflection.close.pixels+reflection.wide.pixels,0)
    const rail=daylight.data.sources.find(s=>s.key.startsWith('rail/')&&s.effectiveCandela>0)
    if(rail){
      const blackout=await snap('train-off',{inventory:true,override:[{...rail,inferred:false,enabled:false}]},['13:24','Clear'])
      const back=await snap('train-on',{inventory:true},['13:24','Clear'])
      assert.equal(blackout.data.sources.find(s=>s.key===rail.key).effectiveCandela,0)
      assert.deepEqual(back.data.sources.find(s=>s.key===rail.key),rail)
    }else absent.push('active train')
    await snap('clear')
    return {families,absent,converted:inventory.data.converted,changes,reflection}
  }

  const lamp=inventory.data.sources.find(s=>s.position.x===277.75&&s.position.z===-114.83&&s.owner==='air')
  assert(lamp)
  const replacement={...lamp,inferred:false,candela:200,gate:'owner'}
  const explicit=await snap('explicit',{inventory:true,override:[replacement]})
  assert.equal(explicit.data.sources.find(s=>s.key===lamp.key).owner,'capture')
  const failed=await page.evaluate(async({id,replacement})=>{
    const read=()=>capture.observe(0).observations[id].revision
    const before=read()
    try{await capture.prepare({[id]:{override:[{...replacement,candela:-1}]}},17)}
    catch(e){return e instanceof RangeError&&read()===before}
    return false
  },{id,replacement})
  assert(failed)
  const released=await snap('released',{inventory:true})
  assert.deepEqual(released.data.sources.filter(s=>s.key===lamp.key),[lamp])
  const broken=registry({stage(){throw Error('setup fault')}})
  assert.throws(()=>broken.service.register('broken').replace(0,[replacement]),/setup fault/)
  assert.equal(broken.service.current().sources.length,0)
  broken.stop()
  const h=registry(),original=h.service.register('survey'),owner=h.service.register('real')
  original.replace(0,[lamp]);h.project({instant:0,twilight:1});owner.replace(0,[replacement])
  assert.throws(()=>owner.replace(1,[{...replacement,candela:-1}]),RangeError)
  owner.dispose();owner.dispose()
  assert.throws(()=>owner.replace(2,[replacement]),{name:'AbortError'})
  assert.deepEqual(h.service.current().sources,[{...lamp,owner:'survey'}])
  h.stop();h.stop()
  const restart=registry()
  restart.service.register('survey').replace(0,[lamp])
  assert.throws(()=>original.replace(1,[lamp]),{name:'AbortError'})
  assert.equal(restart.service.current().sources.length,1)
  restart.stop()
  const recovery=await page.evaluate(async({id,views})=>{
    const {chase,renderer,lens,waterloo}=walk,cam=chase.camera
    const pose=()=>JSON.stringify([cam.position,cam.quaternion,cam.projectionMatrix,cam.layers.mask])
    const before=pose(),draw=lens.draw,target=renderer.getRenderTarget()
    let caught=false
    try{
      lens.draw=()=>{throw Error('view fault')}
      drawNight({view:views[1],tick:0,control:true})
    }catch(e){caught=e.message==='view fault'}finally{lens.draw=draw}
    const restored=pose()===before&&renderer.getRenderTarget()===target
    const read=()=>capture.observe(0).observations[id]
    const night=read()
    waterloo.select(804);walk.update(0,true)
    const day=read()
    walk.render();walk.render()
    const held=read().revision===day.revision
    await capture.prepare({[id]:{cancelPreview:true}},17)
    walk.update(0,true);await walk.skyQA.settled();await capture.ready([id+'/applied'])
    const after=read()
    return {caught,restored,held,gate:[night.twilight,day.twilight,after.twilight],
      same:night.instant===after.instant,bindings:after.costs.bindings,
      saved:Object.keys(localStorage).filter(k=>k.includes(id))}
  },{id,views})
  save('lifecycle',recovery)
  assert.deepEqual(recovery,{caught:true,restored:true,held:true,gate:[1,0,1],same:true,bindings:1,saved:[]})
  const final=await snap('recovered',{inventory:true})
  assert.equal(final.data.sources.length,released.data.sources.length)
  for(const [i,s] of final.data.sources.entries())assert.deepEqual(s,released.data.sources[i])
  await snap('clean')
  return {failed,recovery}
}
