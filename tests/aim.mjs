import assert from 'node:assert/strict'

// The prompt follows the view. Turn and tilt the camera a little at a time, as
// a player would, until it offers the wanted action. Smaller moves come first.
export function aim(page,want){
  return page.evaluate(want=>{
    const {chase,controls,update}=walk,{yaw,pitch}=chase
    const offered=()=>controls.arbitration.service.current().interact?.key.endsWith(want)
    const views=[]
    for(const turn of [0,-.13,.13,-.28,.28,-.52,.52])for(const tilt of [0,-.06,.06,.13,.26,.42,.6,.8])views.push([turn,tilt])
    views.sort((a,b)=>Math.hypot(...a)-Math.hypot(...b))
    for(const [turn,tilt] of views){
      chase.rotate((chase.yaw-yaw-turn)/.004,(pitch+tilt-chase.pitch)/.0036)
      update(1/60)
      if(offered())return true
    }
    chase.rotate((chase.yaw-yaw)/.004,(pitch-chase.pitch)/.0036)
    update(1/60)
    return false
  },want)
}
export async function use(page,want){
  assert(await aim(page,want),'Nothing nearby offers '+want)
  await page.keyboard.press('e')
}

// Start outside the first public entrance. The shop bar is on the
// opposite side at Lazeez. Leave the player room to step back as the
// leaf swings out, then walk through under ordinary keyboard control.
export async function pullFrontDoor(page,key){
  const door=await page.evaluate(async key=>{
    const l=walk.plan.layouts.find(l=>l.b.ref===key||l.b.shop===key)
    const {x,z,yaw,w}=l.doors[0],sin=Math.sin(yaw),cos=Math.cos(yaw)
    const shop=!!l.b.shop,side=key==='Lazeez Shawarma'?-1:1
    const grip=w<1.5?(w/2-.125)*side:.125
    const back=shop?.436:.65,across=shop?grip-side*.19:0
    await walk.go(x+sin*back+cos*across,z+cos*back-sin*across,yaw,.62)
    await walk.streaming.drain()
    for(let i=0;i<10;i++)walk.update(1/60)
    return {x,z,yaw,side,shop,id:JSON.stringify(String(l.b.id))}
  },key)
  // A freshly streamed shop hands its front door to the fitted shop
  // hardware. Wait for that handoff and an advancing physics clock.
  await page.waitForFunction(({shop,id})=>{
    const solver=walk.phys.bodies,before=solver.time
    walk.update(1/60)
    return solver.time>before&&(!shop||walk.doorQA.pose().leaves.some(l=>
      l.owner==='exterior-door-family'&&l.key.includes(id)))
  },door)
  // Look over the shoulder closest to the bar. Let the chase camera
  // resolve the awning and publish a fresh prompt at every angle.
  const swap=door.shop&&door.side<0
  if(swap)await page.keyboard.press('x')
  try{
    const target=await page.evaluate(({x,z,yaw,side,shop,id})=>{
      const {chase,controls,doorQA}=walk
      const offer=()=>controls.arbitration.service.current().interact
      for(let i=0;i<4;i++)walk.update(1/60)
      const leaves=doorQA.pose().leaves.filter(l=>l.q===0&&l.key.includes(id)&&(!l.at||Math.hypot(l.at.x-x,l.at.z-z)<.2))
      if(!shop)return {keys:leaves.map(l=>l.key),label:offer()?.label}
      const leaf=leaves.find(l=>l.key.includes('"right"'))??leaves[0]
      const grip='exterior-door-family/'+encodeURIComponent(leaf.key+'/grip-out')+'/Pull'
      for(const [turn,pitch] of [[0,.62],[0,1.1],[.34,1.16],[-.34,1.16],[.64,.96],[-.64,.96]]){
        chase.rotate((chase.yaw-yaw-side*turn)/.004,(pitch-chase.pitch)/.0036)
        for(let i=0;i<8;i++)walk.update(1/60)
        if(offer()?.key===grip)return {keys:[leaf.key],label:offer().label}
      }
    },door)
    assert.equal(target?.label,'Pull','Missing door pull at '+key)
    await page.keyboard.press('e')
    const opened=await page.evaluate(({keys,yaw})=>{
      const {chase,doorQA}=walk
      for(let i=0;i<67;i++){
        if(i===60)chase.rotate((chase.yaw-yaw)/.004,(.146-chase.pitch)/.0036)
        walk.update(1/60)
      }
      return doorQA.pose().leaves.some(l=>keys.includes(l.key)&&l.q===1)
    },{keys:target.keys,yaw:door.yaw})
    assert(opened,'Front door did not open at '+key)
  }finally{if(swap)await page.keyboard.press('x')}
  return door.shop
}
