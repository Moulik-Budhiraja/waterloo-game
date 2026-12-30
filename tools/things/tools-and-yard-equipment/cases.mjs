import assert from 'node:assert/strict'
import {manual} from '../../../src/things/tools-and-yard-equipment/work.ts'
export async function cases(number,qa,record){
  const run=n=>number===n||number===36
  const start=(model,options={})=>qa('fixture',{work:true,model,...options})
  const input=(...args)=>qa('input',...args),fault=(...args)=>qa('fault',...args)
  const at=async(ms,label)=>{
    const r=await qa('advanceTo',ms),s=label?(await record(label)).trial:r.trial
    for(const c of s.contacts){
      assert(c.fitted&&c.errors.length&&c.errors.every(x=>Number.isFinite(x)&&x<=.005)&&c.angles.every(x=>Number.isFinite(x)&&x<=.05236),label+' '+JSON.stringify(c))
    }
    return s
  }
  const event=(s,k,t)=>s.events.some(e=>e.kind===k&&e.at===t)
  if(run(3)){
    for(const t of [0,649,651]){
      await start('drill',{storage:true});await at(0,'rack-'+t);await input(100,'drill');assert(!(await at(150)).busy)
      await input(200,'tub');await input(250,'up')
      if(t){await input(t,'cancel');assert.equal((await at(800,'cancel-'+t)).stock.rack,t===649?13700:10500);continue}
      const a=await at(650,'withdraw');assert.equal(a.contacts.at(-1).errors.length,2);assert.equal(a.stock.rack,10500);assert.equal(a.stock.tub,3200);assert.equal(a.stock.grip,2)
      assert(a.stock.nested&&!a.stock.drill&&a.fitted&&a.errors.length===2)
      await at(800,'carried');await input(900,'place');await at(1500,'placed');await input(1550,'revoke');await input(1600,'drill')
      assert(!(await at(1650,'denied')).busy);await input(1700,'take');await at(2150,'taken');await at(2300,'held')
      await qa('checkpoint',true);await qa('reload');const b=await at(0,'restored');await input(100,'replay');assert.deepEqual((await at(150)).stock,b.stock)
      assert.equal(b.stock.thefts,1);assert.equal(b.stock.owner,'R');assert.equal(b.stock.drill,'P');assert(!b.stock.nested&&b.fitted);assert.equal(b.stock.tub,1400)
    }
  }
  if(run(4)){
    for(const model of manual){
      await start(model);await at(0,model+'-before');await input(100,'primary');await input(150,'up');await input(250,'primary')
      const s=await at(300,model+'-contact');assert.equal(s.state.results,1);assert(event(s,'changed',300));assert(!(await at(900,model+'-idle')).busy)
    }
    for(const flag of ['glass','miss']){
      await start('hammer');await input(100,'primary');await fault(299,{[flag]:true});const s=await at(300,flag)
      assert.equal(s.state.results,0);assert(event(s,flag==='glass'?'cancel':'miss',flag==='glass'?299:300));await at(900,flag+'-idle')
    }
    for(const model of ['drill','chainsaw'])for(const t of [651,650,649]){
      await start(model,{cp:t===649?1:100});await input(100,'primary');assert((await at(250,model+t+'-start')).power)
      if(t===649)await fault(t,{cp:0});else await input(t,'up')
      const r=await at(660,model+t+'-stop');assert.equal(r.state.results,+(t===651));assert(!r.power);assert.equal(r.events.filter(e=>e.kind==='stop').length,1)
      if(t===649){assert.equal(r.cp,0);assert(event(r,'stop',649));await fault(700,{cp:100})}
      else {assert.equal(r.samples,t===651?9:8);if(t===651)assert(event(r,'changed',650))}
      const end=await at(850,model+t+'-idle');assert(!end.power&&end.cp===100)
    }
  }
  if(run(5)){
    for(const mode of ['push','rider','turn','wall']){
      const model=mode==='turn'?'rider':mode==='wall'?'push':mode
      await start(model,mode==='wall'?{obstacles:[{x:0,z:-.85,w:2,d:.08}]}:{})
      await at(0,mode+'-parked');if(mode==='push'){await input(50,'lift');assert(event(await at(50),'refused',50))}
      await input(100,'primary');await input(250,'W');if(mode==='turn')await input(250,'D')
      await at(250,mode+'-start');if(mode==='turn'){await input(650,'D',0);const a=await at(650,'turn-angle');assert(a.power&&Math.abs(a.state.pose.yaw-.3)<1e-7)}
      await input(1250,'W',0);const b=await at(1250,mode+'-cut');await input(1300,'up');const r=await at(1450,mode+'-idle')
      assert.deepEqual(b.state.cells,r.state.cells);assert(!r.power)
      if(model===mode){assert.equal(Object.keys(r.state.cells).length,mode==='push'?160:660);assert(Math.abs(r.state.pose.travel-(mode==='push'?.81:1.5))<1e-7)}
      if(model===mode)for(const id of Object.keys(r.state.cells)){
        const [x,z]=id.split(',').map(Number),width=mode==='push'?5:11
        assert(x>=-width&&x<width&&z<0&&z>=-(mode==='push'?16:30)&&r.state.cells[id]===50)
      }
      if(mode==='wall')assert(r.state.pose.travel<=.4255&&r.events.some(e=>e.kind==='blocked')&&Object.keys(r.state.cells).every(id=>+id.split(',')[1]>=-9))
      await qa('checkpoint',true);await qa('reload');const c=await at(0,mode+'-reload');assert.deepEqual(c.state,r.state);assert(!c.power)
    }
  }
  if(run(6)){
    for(const model of ['ladder','snow','hose','barrow']){
      await start(model,{parcel:40000});await at(0,model+'-park');await input(100,'primary');await input(150,'up')
      assert(event(await at(250,model+'-grip'),'grip',250));assert(event(await at(650,model+'-deployed'),'changed',650));const r=await at(950,model+'-rest');assert(!r.busy)
      if(model==='ladder'){assert.equal(r.rungs,4);await fault(999,{occupied:true});await input(1000,'primary');assert(!(await at(1050)).busy)}
      if(model==='barrow'){
        assert.equal(r.stock.barrow,52500);assert(!await qa('checkpoint',false));assert(await qa('checkpoint',true));await qa('reload');await input(50,'replay')
        await fault(99,{blocked:true});await input(100,'primary');const b=await at(150,'blocked');assert(!b.busy&&b.stock.barrow===52500)
        await fault(199,{blocked:false});await input(200,'primary');await at(550,'tipping');const e=await at(750,'delivery');assert(e.tip===1&&e.stock.barrow===12500);await at(1050,'empty')
      }
    }
    await start('barrow',{parcel:40001});await input(100,'primary');assert(!(await at(150,'overweight')).busy)
    await start('ladder');await input(100,'primary');await input(450,'cancel');const l=await at(450,'half');assert(l.state.joint===.5&&!l.rungs)
    await input(500,'primary');assert(event(await at(850,'retry'),'changed',850));assert.equal((await at(1150,'open')).rungs,4)
    for(const route of [15,15.001]){
      await start('hose',{connected:true,route});await input(100,'primary');await input(751,'up');assert.equal((await at(901,'hose-'+route)).state.results,route===15?10:0)
    }
  }
}
