import assert from 'node:assert/strict'

export async function forecast(page,touch,capture,live=false){
  const tap=selector=>touch?page.tap(selector):page.click(selector)
  const edit=async()=>{
    await tap('#map')
    await tap('#conditions')
    await page.waitForSelector('#weather')
  }
  await edit()
  await capture(page,touch?'weather-phone':'weather-wide')
  const dims=touch?[[844,390],[740,360],[667,375],[568,320],[320,568],[375,667],[390,844]]:[[1366,768],[1070,680],[840,740],[1024,940],[1440,900]]
  for(const [width,height] of dims){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const errors=await page.evaluate(()=>{
      const errors=[]
      for(const q of [':is(#weather,#overlay) #resume','#returnMap','#dawn','#dusk','#source','#timeOfDay','#autoClock','#autoWeather','#skies button']){
        for(const n of document.querySelectorAll(q)){
          const b=n.getBoundingClientRect(),at=document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)
          if(b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth||!b.width||!n.contains(at))errors.push(q+' at '+Math.round(b.x)+','+Math.round(b.y))
        }
      }
      return errors
    })
    assert.deepEqual(errors,[],width+'×'+height+' weather '+errors)
  }
  await tap('#dusk')
  assert.equal(await page.locator('#autoClock').textContent(),'Use live time')
  await tap('#skies button:text-is("Rain")')
  assert.equal(await page.locator('#autoWeather').textContent(),'Use live weather')
  await tap('#returnMap')
  await page.waitForSelector('#chart button')
  assert.ok(await page.evaluate(()=>document.getElementById('full').width>0))
  await tap('#resume')
  await page.waitForSelector('#overlay',{state:'hidden'})
  if(!live)await page.waitForFunction(()=>walk.waterloo.value.rain>0&&walk.atmosphere.drops.visible)
  await edit()
  for(const q of ['Snow','Fog','Partly cloudy','Overcast','Clear']){
    await tap('#skies button:text-is("'+q+'")')
    assert.equal(await page.locator('#skies [aria-pressed=true]').textContent(),q)
  }
  const bar=page.locator('#timeOfDay')
  await bar.focus()
  await bar.press('Home')
  assert.equal(await bar.getAttribute('aria-valuetext'),'12:00 AM')
  await bar.press('End')
  assert.equal(await bar.getAttribute('aria-valuetext'),'11:59 PM')
  await tap('#resume')
  if(!live)await page.waitForFunction(()=>walk.gfx.air.twilight.value>.99&&!walk.atmosphere.drops.visible)
  await edit()
  await tap('#autoClock')
  assert.equal(await page.locator('#autoClock').textContent(),'Live')
  await tap('#autoWeather')
  assert.ok(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('waterloo.atmosphere.v1'))).length===0))
  await tap('#resume')
  await page.waitForSelector('#overlay',{state:'hidden'})
  if(!live)await page.waitForFunction(()=>!walk.waterloo.choice.sky&&walk.waterloo.choice.minute===undefined)
  console.log((touch?'Touch':'Desktop')+' time, precipitation, map rotation and live reset passed')
}
