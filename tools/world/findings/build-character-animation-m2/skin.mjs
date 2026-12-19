// Run on a fresh 1200 x 750 desktop QA page after loading fades out.
// This isolates the free-roam skin and owner checks from witness selection.
// The old replay expects five witnessed strikes (125 owed). Both the
// original gait and the varied gait produced five unwitnessed strikes.
import assert from 'node:assert/strict'
export async function skin(page){
  const advance=n=>page.evaluate(n=>{
    for(let i=0;i<n;i++)walk.update(1/60)
    walk.render()
    const {city,crowd}=walk,e=crowd.encounters
    return {mode:e.active.get(100064)?.mode,bag:e.bags.has(100064),carry:e.carrying,
      witnesses:(city.state.data.incidents??[]).filter(i=>i.description==='Assault').map(i=>i.witnesses.length)}
  },n)
  const click=()=>page.mouse.click(600,360)
  await page.evaluate(()=>{walk.freeze();return walk.go(47.81,42.16,Math.PI/2,.22)})
  await click()
  assert.equal((await advance(30)).mode,undefined)
  await page.evaluate(()=>walk.go(45.899,42.648,5.342,.22))
  await click()
  assert.equal((await advance(31)).mode,'fight')
  for(let i=0;i<3;i++){await click();await advance(30)}
  await page.keyboard.down('Shift');await page.keyboard.down('w')
  try{await click();await advance(30)}finally{await page.keyboard.up('w');await page.keyboard.up('Shift')}
  const down=await advance(25)
  assert.equal(down.mode,'down');assert(down.bag);assert.equal(down.witnesses.length,5)
  await page.keyboard.press('e');await advance(14);await click()
  assert.equal((await advance(32)).carry,undefined)
  assert(await page.evaluate(()=>walk.city.pickup(100064)))
  assert.equal((await advance(32)).carry,undefined)
  assert.equal((await advance(5)).carry,100064)
  assert.equal((await advance(37)).carry,100064)
  return down
}
