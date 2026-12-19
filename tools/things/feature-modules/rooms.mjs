import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'

const baseline=JSON.parse(fs.readFileSync('tools/world/findings/spec-feature-modules/baseline.json')).readings
const targets=[[-24.45,8.15,38.69],[-287.99,4.78,-181.73],[-11.05,3.2,-197.17],[-24.45,8.15,38.69]]
const assets=['self-check','campus-notices','door-control'].map(x=>'/assets/'+x+'.glb')
const names=Object.keys(Object.assign({},...baseline.map(b=>b.active)))
const url='http://127.0.0.1/?qa'
const ready=page=>page.waitForFunction(()=>window.walk?.things.ready&&document.body.matches('.ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0')
function requests(page){
  const counts=[0,0,0]
  page.on('request',r=>{
    const i=assets.indexOf(new URL(r.url()).pathname)
    if(i>=0)counts[i]++
  })
  return counts
}

async function arrive(page,i,restart){
  const b=baseline[2*i]
  const result=await page.evaluate(async({player,names,restart})=>{
    const [x,,z,yaw,pitch]=player,w=walk,t=w.things
    await w.go(x,z,yaw,pitch)
    await Promise.resolve()
    w.update(0,true)
    await Promise.all(w.terrain.pending.values())
    w.render()
    const room=w.rooms.active,root=w.rooms.group,mount=root.getObjectByName('EIT door control')
    const count=group=>{
      const result={}
      group.traverse(o=>{if(names.includes(o.name))result[o.name]=(result[o.name]??0)+1})
      return result
    }
    const read=()=>[count(room.group),count(root),root._listeners?.childadded?.length??0]
    const states=[read()]
    if(restart){
      t.stop();t.stop()
      states.push(read())
      const p=t.restart()
      if(p!==t.restart())throw Error('Concurrent restart')
      await p
      states.push(read())
      if(room!==w.rooms.active||mount!==root.getObjectByName('EIT door control'))throw Error('Replaced room')
    }
    const {y,blocked,wet}=w.info()
    return {states,ref:room.l.b.ref,level:room.level,y,blocked,wet,trace:t.trace()}
  },{player:b.player,names,restart})
  const {states,ref,level,y,blocked,wet,trace}=result
  console.log(i,ref,level,y,states)
  assert.deepEqual([ref,level,!!blocked,!!wet],[b.ref,b.level,false,false])
  assert(Math.abs(y-b.player[1])<.001)
  const full=[b.active,b.stack,3]
  assert.deepEqual(states,restart?[full,[{},{},0],full]:[full])
  assert.equal(trace.filter(e=>e.phase==='setup'&&e.id==='feature-modules').length,restart?i+2:1)
  assert(!trace.some(e=>e.error||e.phase==='update'))
}

async function exposure(page,out,i,wide,prefix){
  const b=baseline[2*i+Number(wide)],name=prefix+i+(wide?'-wide':'-close')
  const result=await page.evaluate(({wide,eye,target,names})=>{
    const w=walk,c=w.chase.camera,roots=[]
    window.savedCamera=c.clone()
    c.fov=wide?76:56
    if(wide){c.position.set(...eye);c.lookAt(...target)}
    c.updateProjectionMatrix()
    c.updateMatrixWorld()
    w.rooms.active.group.traverse(o=>{if(names.includes(o.name))roots.push(o)})
    const draw=()=>{
      w.render()
      const {calls,triangles}=w.info()
      return [calls,triangles]
    }
    const pixels=()=>{
      const gl=w.renderer.getContext(),a=new Uint8Array(960*540*4)
      gl.readPixels(0,0,960,540,gl.RGBA,gl.UNSIGNED_BYTE,a)
      if(gl.getError()||!a.some(v=>v))throw Error('Unreadable frame')
      return a
    }
    const before=draw(),first=pixels()
    for(const o of roots)o.visible=false
    const hidden=draw()
    for(const o of roots)o.visible=true
    const after=draw(),last=pixels()
    let max=0
    for(let j=0;j<last.length;j++)if(j%4!==3)max=Math.max(max,Math.abs(first[j]-last[j]))
    return {before,hidden,after,max,diff:before.map((v,j)=>v-hidden[j])}
  },{wide,eye:b.eye,target:targets[i],names})
  console.log(name,result)
  const path=join(out,name+'.jpg')
  const frame=await page.screenshot({path,quality:95})
  if(prefix!=='visit')assert(frame.equals(fs.readFileSync(join(out,name.replace(prefix,'visit')+'.jpg'))),name+' changed after recovery')
  assert(fs.statSync(path).size>10000)
  await page.evaluate(()=>{walk.chase.camera.copy(savedCamera);walk.render()})
  assert.deepEqual(result.diff,b.difference)
  assert.deepEqual(result.before,result.after)
  assert(result.max<=1)
  return result
}

export async function checkRooms(out,visit){
  assert.doesNotMatch(fs.readFileSync('src/main.ts','utf8'),/installSelfCheck|installNotices|installDoorControl/)
  const results={}
  for(const restart of [false,true])await visit(async page=>{
    const counts=requests(page)
    await page.goto(url)
    await ready(page)
    for(let i=0;i<(restart?3:4);i++){
      await arrive(page,i,restart)
      assert.deepEqual(counts,Array(3).fill(restart?i+2:1))
      if(!restart&&i<3){
        const path=join(out,'follow'+i+'.jpg')
        await page.screenshot({path,quality:95})
        assert(fs.statSync(path).size>10000)
      }
      for(const wide of [false,true]){
        const key=i+'-'+wide
        const reading=await exposure(page,out,i,wide,restart?'restart':'visit')
        if(restart)assert.deepEqual(reading.diff,results[key].diff)
        else results[key]=reading
      }
    }
  })
  fs.writeFileSync(join(out,'readings.json'),JSON.stringify(results,null,2))
  await visit(async(page,errors)=>{
    const counts=requests(page)
    let held
    await page.route('**/assets/self-check.glb',r=>{held=r})
    const responses=assets.slice(1).map(asset=>page.waitForResponse(r=>r.url().endsWith(asset)&&r.ok()))
    await page.goto(url,{waitUntil:'domcontentloaded'})
    await Promise.all(responses)
    await page.waitForFunction(()=>document.querySelector('#status').textContent==='Planting trees')
    assert.equal(await page.locator('body.ready').count(),0)
    await held.fulfill({status:404,body:''})
    await page.locator('#retry').waitFor({state:'visible'})
    assert.match(await page.locator('#status').innerText(),/Unable to load campus/i)
    assert.deepEqual(await page.evaluate(()=>['childadded','childremoved'].map(k=>window.roomRoot._listeners?.[k]?.length??0)),[0,0])
    console.log('Expected 404',errors)
    assert(errors.length&&errors.every(e=>/404|self-check|feature-modules/.test(String(e))))
    errors.length=0
    await page.unroute('**/assets/self-check.glb')
    await page.locator('#retry').click()
    await ready(page)
    await arrive(page,0,false)
    assert.deepEqual(counts,[2,2,2])
    for(const wide of [false,true])await exposure(page,out,0,wide,'retry')
  })
}
