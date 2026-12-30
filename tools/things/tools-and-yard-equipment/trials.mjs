import assert from 'node:assert/strict'
import {manual} from '../../../src/things/tools-and-yard-equipment/work.ts'

export async function trials(number,qa,record){
  const errors=[]
  const run=async(n,tag,fn)=>{
    if(number!==n&&number!==36)return
    try{await fn()}catch(e){console.error(tag,e.message);errors.push(tag+' '+e.message)}
  }
  const setup=async(model,extra={})=>{
    await qa('fixture',{play:true,model,...extra})
    return qa('advanceTo',0)
  }
  const edge=(ms,key='primary',down=true)=>qa('input',ms,key,down)
  const tap=async(ms,key)=>{const ok=await edge(ms,key);await edge(ms+50,key,false);return ok}
  const mark=async(ms,label)=>{
    await qa('advanceTo',ms)
    const {work:w}=await record(label)
    console.log(label,w.action,w.events.at(-1),w.fits.map(p=>[p.status,p.position,p.angle]))
    return w
  }
  const fail=(w)=>JSON.stringify([w.events.slice(-3),w.fits])
  const rack=()=>setup('drill',{storage:true,slot:'deep'})
  await run(3,'transfer',async()=>{
    await rack()
    await mark(0,'rack')
    assert.equal(await tap(100,'E'),false)
    await qa('fault',{aim:'tub'})
    assert(await tap(200,'E'))
    let w=await mark(650,'withdraw')
    assert.equal(w.tub.grip,2,fail(w));assert.equal(w.tub.gross,3200);assert.equal(w.rack.gross,10500)
    await mark(800,'carried')
    assert(await tap(900,'T'))
    w=await mark(1050,'place')
    assert.equal(w.tub.holder,null,fail(w))
    await mark(1200,'placed')
    assert(await qa('revoke'))
    await qa('fault',{aim:'drill'})
    assert.equal(await tap(1300,'E'),false)
    await mark(1350,'denied')
    await qa('fault',{take:true})
    assert(await tap(1400,'E'))
    await mark(1850,'take')
    await mark(2000,'stolen')
    assert(await qa('checkpoint'));assert(await qa('reload'))
    w=await mark(0,'restored')
    assert.equal(w.tool.owner,'R');assert.equal(w.tool.holder,'P',fail(w));assert.equal(w.tub.gross,1400)
    assert.equal(w.tool.thefts.length,1);assert.equal(w.rack.gross,10500)
    assert.equal(await qa('replay'),'duplicate')
    assert.equal((await qa('inspect')).work.tool.thefts.length,1)
  })
  for(const ms of [649,651])await run(3,'cancel'+ms,async()=>{
    await rack();await qa('fault',{aim:'tub'});await tap(200,'E')
    await qa('advanceTo',ms);await qa('cancel')
    const w=await mark(ms,'cancel'+ms)
    assert.equal(w.tub.holder,ms===651?'P':null,fail(w))
  })
  for(const [model,target] of Object.entries(manual))await run(4,model,async()=>{
    await setup(model);await mark(0,model+'-ready')
    await tap(100);assert.equal(await edge(250),false)
    const w=await mark(300,model+'-stroke')
    assert.deepEqual(w.results,[target],fail(w))
    assert.equal((await mark(900,model+'-idle')).action,undefined)
  })
  for(const glass of [true,false])await run(4,glass?'pane':'miss',async()=>{
    await setup('hammer',{miss:!glass});await tap(100)
    await qa('advanceTo',299)
    if(glass)await qa('fault',{glass})
    const label=glass?'pane':'miss'
    const w=await mark(300,label)
    assert.equal(w.results.length,0)
    assert(w.events.some(e=>e.type===(glass?'cancel':'miss')&&e.time===(glass?299:300)),fail(w))
    await mark(900,label+'-idle')
  })
  for(const model of ['drill','chainsaw'])for(const ms of [651,650,649])await run(4,model+ms,async()=>{
    await setup(model)
    if(ms===649)await qa('fault',{cp:1})
    await edge(100)
    const start=await mark(250,model+ms+'-start')
    assert(start.power,fail(start))
    if(ms===649){
      await qa('advanceTo',649);await qa('fault',{cp:0})
      const stopped=await mark(649,model+'-broken')
      assert.equal(stopped.events.filter(e=>e.type==='stop').length,1)
      assert.equal(stopped.cp,0);await qa('fault',{cp:100})
    }else if(ms===651){
      const done=await mark(650,model+'-result')
      assert.equal(done.streak,9);assert.equal(done.results.length,1)
    }
    await edge(ms,'primary',false)
    const w=await mark(ms+150,model+ms+'-off')
    assert.equal(w.results.length,ms===651?1:0,fail(w));assert(!w.power);assert.equal(w.cp,100)
  })
  for(const model of ['push','rider'])await run(5,model,async()=>{
    await setup(model);await mark(0,model+'-start')
    await edge(100);await edge(250,'W')
    await edge(1250,'W',false)
    const w=await mark(1250,model+'-cut'),cells=Object.values(w.cells)
    const length=model==='push'?.81:1.5,half=model==='push'?.25:.5335
    assert(Math.abs(w.z+length)<1e-8,fail(w));assert.equal(cells.length,model==='push'?160:660)
    assert(cells.every(c=>c.height===50&&c.old===90&&Math.abs(c.x)<half&&c.z<0&&c.z> -length))
    await edge(1300,'primary',false)
    const end=await mark(1450,model+'-park')
    assert.deepEqual(end.cells,w.cells)
    assert(await qa('checkpoint'));assert(await qa('reload'))
    const next=await mark(0,model+'-reload')
    assert.deepEqual(next.cells,w.cells);assert.equal(next.z,w.z);assert(!next.power&&!next.controlled)
  })
  await run(5,'turn',async()=>{
    await setup('rider');await edge(100);await edge(250,'D');await edge(250,'W')
    await edge(650,'D',false)
    const w=await mark(650,'turn')
    assert(Math.abs(w.yaw-.30)<1e-9&&w.power,fail(w))
    assert.equal(w.events.filter(e=>e.type==='change').length,8)
    await edge(1250,'W',false);await edge(1300,'primary',false);await mark(1450,'turned')
  })
  for(const mode of ['wall','edge'])await run(5,mode,async()=>{
    await setup('push',{[mode]:.78,aim:'lift'})
    assert.equal(await tap(100,'T'),false)
    await edge(200);await edge(350,'W')
    const w=await mark(1350,mode)
    assert(w.blocked&&!w.power&&w.z<-.3&&w.z>=-(.78-(mode==='wall'?.3845:.238)),fail(w))
    assert(Object.values(w.cells).every(c=>c.z>=w.z))
  })
  for(const model of ['barrow','hose','ladder','snow'])await run(6,model,async()=>{
    await setup(model);await mark(0,model+'-parked');await tap(100)
    let w=await mark(250,model+'-grip')
    assert.equal(w.events.at(-1).type,'grip',fail(w))
    w=await mark(650,model+'-deployed')
    assert.equal(w.joint,1,fail(w))
    w=await mark(950,model+'-settled');assert.equal(w.action,undefined)
    if(model==='barrow'){
      assert.equal(w.tool.gross,52500)
      await qa('fault',{blocked:true});assert.equal(await tap(1000),false)
      assert.equal((await mark(1050,'blocked')).tool.gross,52500)
      await qa('fault',{deny:true,blocked:false});assert.equal(await qa('checkpoint'),false)
      await qa('fault',{deny:false});assert(await qa('checkpoint'));assert(await qa('reload'))
      assert.equal(await qa('replay'),'duplicate')
      w=await mark(0,'load-retry');assert.equal(w.tool.gross,52500)
      await tap(100);w=await mark(650,'tip')
      assert.equal(w.tip,Math.PI/4,fail(w));assert.equal(w.tool.gross,12500)
      assert.equal((await mark(950,'unloaded')).tip,0)
    }
    if(model==='hose'){
      await qa('fault',{route:15});await edge(1000)
      w=await mark(1150,'wet');assert.equal(w.wet,1,fail(w))
      await qa('fault',{route:15.001});w=await mark(1200,'slack');assert.equal(w.wet,1)
      await edge(1250,'primary',false);await mark(1400,'water-off')
    }
  })
  await run(6,'overload',async()=>{
    await setup('barrow',{parcel:40001});assert.equal(await tap(100),false)
    assert.equal((await mark(650,'overload')).tool.gross,12500)
  })
  await run(6,'partial',async()=>{
    await setup('ladder');await tap(100);await qa('advanceTo',450);await qa('cancel')
    let w=await mark(450,'partial')
    assert.equal(w.joint,.5,fail(w));assert.equal(w.rungs.length,0)
    await tap(700);w=await mark(1049,'nearly');assert.equal(w.rungs.length,0)
    w=await mark(1050,'retry');assert.equal(w.rungs.length,4)
    await mark(1350,'open');await qa('fault',{occupied:true});assert.equal(await tap(1400),false)
    assert.equal((await mark(1450,'occupied')).rungs.length,4)
  })
  assert.deepEqual(errors,[])
}
