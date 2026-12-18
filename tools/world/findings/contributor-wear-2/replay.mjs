// Pass a fresh Playwright page opened to a localhost game build with ?qa.
import assert from 'node:assert/strict'
import {front} from '../../../../src/plaza.ts'

export async function replay(page){
  await page.waitForSelector('body.ready',{timeout:90000})
  await page.evaluate(()=>walk.freeze())
  const ring=[front(5.5,1.65),front(35,1.65),front(35,-21.5),front(-24,-21.5),
    front(-24,1.65),front(5.5,1.65)]
  const spur=[ring.at(-1),front(5.5,12),[269,-239],[289,-222],[329,-190],
    [347,-170],[349,-153],[327.51,-118.26]]
  const control=[[201.93,-175.55],[194.25,-181.99]]
  const track=[...ring,...spur.slice(1)]
  const advance=n=>page.evaluate(n=>{
    let wet=false,blocked=false
    for(let i=0;i<n;i++){
      walk.update(1/60)
      const {x,y,z}=walk.p
      wet||=walk.phys.wet(x,z)
      blocked||=walk.phys.blocked(x,y+.2,z)
    }
    const {x,y,z,inside}=walk.info()
    return {x,y,z,inside,wet:!!wet,blocked:!!blocked}
  },n)
  const log=[]
  for(const [name,pts,sky='Clear'] of [
    ['forward',track],['reverse',track.toReversed()],['control',control],
    ['controlR',control.toReversed()],['dry',spur.slice(0,3)],['rain',spur.slice(0,3),'Rain']
  ]){
    await page.evaluate(async({sky,start})=>{
      walk.waterloo.set({minute:720,sky})
      await walk.go(...start,0,.21)
    },{sky,start:pts[0]})
    for(let i=1;i<pts.length;i++){
      const start=await page.evaluate(()=>[walk.p.x,walk.p.z]),end=pts[i]
      const dx=start[0]-end[0],dz=start[1]-end[1],a=Math.atan2(dx,dz)
      const n=Math.round((Math.hypot(dx,dz)+.054)*60/1.93)
      await page.evaluate(a=>walk.chase.yaw=a,a)
      await page.keyboard.down('w')
      const hold=await advance(n)
      await page.keyboard.up('w')
      const stop=await advance(18)
      const error=Math.hypot(stop.x-end[0],stop.z-end[1])
      log.push({name:name+i,start,end,a,n,hold,stop,travel:Math.hypot(stop.x-start[0],stop.z-start[1]),error})
    }
  }
  for(const row of log){
    assert.ok(row.error<.25,JSON.stringify(row))
    for(const phase of [row.hold,row.stop])assert.ok(!phase.blocked&&!phase.wet&&!phase.inside,JSON.stringify(row))
  }
  return log
}
