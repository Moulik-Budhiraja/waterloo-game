import assert from 'node:assert/strict'
export async function reload({page,save,near,reset,sample,state,down,up,settle,config}){
  for(const [version,practiceMetres] of [[1,179.95],[2,175],[1,-1]]){
    const bytes=JSON.stringify({version,data:{practiceMetres}})
    await page.evaluate(bytes=>{
      walk.controllerTest.clear();walk.controls.clear();walk.things.stop()
      localStorage.setItem('waterloo.thing.1.sprint-and-stamina',bytes)
    },bytes)
    await page.reload({waitUntil:'domcontentloaded'})
    await page.waitForFunction(()=>window.walk?.things.ready&&walk.avatar.body&&walk.staminaTest?.ready&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
    await page.evaluate(settle,config)
    const v=await state();save('reload'+practiceMetres,v)
    const valid=practiceMetres===179.95
    near(v.practiceMetres,valid?179.95:0);near(v.current,valid?101:100)
    assert.equal(v.requests+v.held+v.rows.length,0)
    if(!valid){
      await reset('protected'+practiceMetres)
      await down('Shift','w');near((await sample('run',1)).current,80);await up('Shift','w')
      assert.equal(await page.evaluate(()=>{walk.things.flush();return localStorage.getItem('waterloo.thing.1.sprint-and-stamina')}),bytes)
    }
  }
}
