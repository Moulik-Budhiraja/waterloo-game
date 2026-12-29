// Playwright sends this function to a page with its frame loop frozen.
// A long fast-forward can otherwise occupy the main thread for ten seconds
// while lighting replies and district loads wait for a turn to run.
export async function frozenSteps({ticks,ride=false}){
  const train=ride?walk.transit.trains[0]:undefined
  let start=performance.now()
  for(let i=0;i<ticks;i++){
    if(ride){
      const at=train.run.shift.now
      walk.update(1/24)
      // Loading a new collision neighbourhood suspends the entire
      // simulation. Count only ticks that actually ran.
      if(train.run.shift.now===at){
        const deadline=performance.now()+15000
        while(train.run.shift.now===at){
          if(performance.now()>deadline)throw Error('ION stalled at '+at)
          await new Promise(requestAnimationFrame)
          walk.update(1/24)
        }
      }
      if(!walk.phys.riding)throw Error('Ride interrupted at '+at)
    }else walk.update(1/60)
    if(i+1<ticks&&performance.now()-start>=100){
      await new Promise(resolve=>setTimeout(resolve,0))
      start=performance.now()
    }
  }
  walk.render()
  return ride?train.state.at===1&&train.state.open===1:walk.info()
}
