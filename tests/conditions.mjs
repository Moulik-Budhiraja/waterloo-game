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
  async function checkControls([width,height]){
    await page.setViewportSize({width,height})
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
    const errors=await page.evaluate(()=>{
      const errors=[]
      for(const q of [':is(#weather,#overlay) #resume','#returnMap','#dawn','#dusk','#source','#timeOfDay','#autoClock','#autoWeather','#skies button']){
        for(const n of document.querySelectorAll(q)){
          // Manual weather has no live report to attribute.
          if(q==='#source'&&window.walk?.waterloo.value.reported===false){
            if(!n.hidden)errors.push('Unexpected live attribution')
            continue
          }
          if(q==='#source'&&n.hidden)continue
          const b=n.getBoundingClientRect(),at=document.elementFromPoint(b.x+b.width*.5,b.y+b.height*.5)
          if(b.top<0||b.bottom>innerHeight||b.left<0||b.right>innerWidth||!b.width||!n.contains(at))errors.push(q+' at '+Math.round(b.x)+','+Math.round(b.y))
        }
      }
      return errors
    })
    assert.deepEqual(errors,[],width+'×'+height+' weather '+errors)
    if(width===568)await capture(page,'weather-landscape')
  }
  for(const dim of dims)await checkControls(dim)
  await tap('#dusk')
  assert.equal(await page.locator('#autoClock').textContent(),'Use live time')
  await tap('#skies button:text-is("Rain")')
  const automatic=page.locator('#autoWeather')
  const bound=live?await automatic.textContent()==='Use game weather':await page.evaluate(()=>!!walk.waterloo.value.simulated)
  assert.equal(await automatic.textContent(),bound?'Use game weather':'Use live weather')
  assert.equal(await automatic.getAttribute('aria-pressed'),'false')
  await tap('#returnMap')
  await page.waitForSelector('#chart button')
  assert.ok(await page.evaluate(()=>document.getElementById('full').width>0))
  await tap('#resume')
  await page.waitForSelector('#overlay',{state:'hidden'})
  if(!live){
    await page.waitForFunction(()=>walk.waterloo.value.rain>0&&walk.atmosphere.drops.visible)
    await checkShelter(page,touch)
  }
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
  // The wider two-digit hour and both live reset actions must fit together.
  if(touch){
    for(const dim of [[568,320],[667,375],[740,360],[844,390],[320,568],[390,844]])await checkControls(dim)
  }
  await tap('#resume')
  if(!live)await page.waitForFunction(()=>walk.gfx.air.twilight.value>.99&&!walk.atmosphere.drops.visible)
  await edit()
  await tap('#autoClock')
  assert.equal(await page.locator('#autoClock').textContent(),'Live')
  await tap('#autoWeather')
  if(bound){
    assert.equal(await automatic.textContent(),'Game weather')
    assert.equal(await automatic.getAttribute('aria-pressed'),'true')
    assert.equal(await page.getByRole('button',{name:'Game weather',exact:true}).count(),1)
    assert.equal(await page.locator('#source').isVisible(),false)
  }
  assert.ok(await page.evaluate(()=>Object.keys(JSON.parse(localStorage.getItem('waterloo.atmosphere.v1'))).length===0))
  await tap('#resume')
  await page.waitForSelector('#overlay',{state:'hidden'})
  if(!live)await page.waitForFunction(()=>!walk.waterloo.choice.sky&&walk.waterloo.choice.minute===undefined)
  console.log((touch?'Touch':'Desktop')+' time, precipitation, map rotation and live reset passed')
}

// Read back the same height field used by both precipitation and paving.
// A dry sample alone would also pass if the entire area were marked indoors.
async function checkShelter(page,touch){
  const {court,stops,walkways}=await page.evaluate(async()=>{
    const w=window.walk,roof=w.atmosphere.roof
    function height(x,z){
      const {x:cx,y:cz}=roof.centre.value,t=roof.target,a=new Uint8Array(4)
      w.renderer.readRenderTargetPixels(t,Math.floor((.5+(x-cx)/96)*t.width),Math.floor((.5-(z-cz)/96)*t.height),1,1,a)
      return (a[0]+a[1]/255)*.75-36-w.plan.terrain.at(x,z)
    }
    const court=[],stops=[],walkways=[]
    const start=[w.p.x,w.p.z,w.chase.yaw,w.chase.pitch]
    w.freeze(true)
    try{
      const row=[[160.98249,-378.7517],[165.0124,-371.311],[164.398,-354.216]]
      await w.go(...row[1],1.4,.16)
      court.push(...row.map(p=>height(...p)))
      for(const [x,z,a,kind,k] of w.plan.data.streetPlan.posts){
        if(kind!=='shelter')continue
        await w.go(x,z,a,.186)
        stops.push([k,x,z,height(x,z),height(x-2.316*Math.sin(a),z-2.316*Math.cos(a))])
      }
      for(const {points,metres,length,line} of w.plan.paths){
        let i=1
        while(metres[i]<length/2&&i<points.length-1)i++
        const [u,v]=points[i-1],[h,k]=points[i],f=(length/2-metres[i-1])/(metres[i]-metres[i-1])
        const x=u+f*(h-u),z=v+f*(k-v)
        await w.go(x,z,0,.159)
        walkways.push([line.name,height(x,z)])
      }
      return {court,stops,walkways}
    }finally{
      await w.go(...start)
      w.freeze(false)
    }
  })
  const [bikes,plaza,lobby]=court
  assert.ok(bikes>3.58&&bikes<4.03&&plaza<.35&&lobby>31,'Incorrect rain profile at E7 '+court)
  assert.ok(stops.length>=23&&walkways.length>=12)
  for(const [kind,x,z,inside,outside] of stops){
    assert.ok(inside>2.27&&inside<2.93&&Math.abs(outside)<.45,'Shelter '+[kind,x,z,inside,outside])
  }
  for(const [name,h] of walkways)assert.ok(h>2.87,'No rain cover under '+name+' ('+h+')')
  console.log((touch?'Touch':'Desktop')+' cover over E7, '+stops.length+' shelters and '+walkways.length+' pedestrian bridges passed')
}
