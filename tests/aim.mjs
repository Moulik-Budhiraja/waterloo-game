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
