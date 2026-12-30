import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'

export async function game(page,n,out){
  const reset=pose=>page.evaluate(p=>walk.vehicleAudioLab.reset(p),pose)
  const save=(name,data)=>writeFileSync(resolve(out,name+'.json'),JSON.stringify(data,null,2))
  if(n===7){
    await reset('A')
    const pane=await page.evaluate(()=>{
      const l=walk.vehicleLab,read=()=>[l.snapshot().unit.condition.breaks,walk.vehicleAudioLab.markers().filter(e=>e.reason==='burst')]
      const before=read()
      l.at(0,'remove')
      const after=read()
      l.at(.1,'repeat');l.advance(.1)
      return {before,after,replay:read()}
    })
    save('pane',pane)
    assert.equal(pane.after[0]-pane.before[0],1)
    assert.equal(pane.after[1].length,1);assert.deepEqual(pane.after,pane.replay)
    return
  }
  if(n===8){
    for(const p of ['A','C','A','C']){
      await reset(p)
      assert.equal(await page.evaluate(()=>walk.vehicleAudioLab.markers().filter(e=>e.reason==='burst').length),0)
    }
    return
  }
  const advance=n=>page.evaluate(n=>walk.vehicleLab.advance(n),n)
  const tap=async key=>{await page.keyboard.down(key);await advance(.05);await page.keyboard.up(key);await advance(.05)}
  const read=()=>page.evaluate(()=>{
    const s=walk.vehicleLab.snapshot()
    return {time:s.time,engine:s.unit.condition.engine,cash:s.cash,driving:s.driving,bodies:s.bodies,grants:s.grants,
      active:!!walk.city.passage?.active,exit:!!walk.cabins.exiting,doors:walk.vehicleAudioLab.markers().filter(e=>e.reason==='door')}
  })
  const frames=[]
  for(const block of [false,true]){
    await reset('A')
    if(!block){
      await tap('e');await tap('Escape')
      const cancel=await read()
      assert(!cancel.grants&&!cancel.driving&&!cancel.doors.length&&cancel.cash===45)
      frames.push(cancel);await advance(.2)
    }
    await tap('e')
    if(await page.evaluate(()=>walk.vehicleLab.snapshot().offer)){await advance(.1);await tap('1')}
    frames.push(await read())
    for(let i=0;i<50;i++){
      const s=await read()
      if(s.driving&&!s.active)break
      await advance(.1)
    }
    await advance(.3)
    const driver=await read()
    frames.push(driver);console.log('driver',driver)
    assert(driver.driving&&driver.engine==='running'&&(block||driver.cash===33))
    if(block){
      await page.evaluate(()=>{
        const {x,y,z,a}=walk.city.drive.car
        window.blocks=[-1.64,1.64].map(u=>walk.phys.outdoor.circle(
          x+u*Math.cos(a)-.48*Math.sin(a),z-u*Math.sin(a)-.48*Math.cos(a),.25,y,1.8))
      })
      await tap('e');await advance(1.35)
      const blocked=await read()
      frames.push(blocked)
      assert(blocked.driving&&!blocked.exit&&blocked.doors.length===driver.doors.length)
      await page.evaluate(()=>{
        for(const cell of walk.phys.outdoor.grid.cells.values()){
          for(let i=cell.length-1;i>=0;i--)if(blocks.includes(cell[i]))cell.splice(i,1)
        }
        delete window.blocks
      })
      await advance(.05)
    }
    await page.keyboard.down('e')
    for(let i=0;i<30;i++){
      if(i)await advance(.05)
      if(i===1)await page.keyboard.up('e')
      frames.push(await read())
      if(!block&&[0,7,18,26,29].includes(i))for(const view of ['normal','wide']){
        const jpg=await page.evaluate(v=>walk.vehicleLab.record(v),view)
        writeFileSync(resolve(out,'exit'+i+'-'+view+'.jpg'),Buffer.from(jpg.split(',')[1],'base64'))
      }
    }
    const parked=frames.at(-1)
    save('keyboard',frames);console.log('parked',parked)
    assert(!parked.driving&&parked.bodies===1&&parked.engine==='off')
    assert.equal(parked.doors.length,driver.doors.length+1)
    const elapsed=parked.doors.at(-1).time-driver.time-(block?1.5:0)
    assert(Math.abs(elapsed-1.3)<=1/60+1e-8,'exit catch '+elapsed)
  }
}
