// Local QA only. Adapted from contributor-shade-3's packed shadow depth probe.
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {east,eastYaw} from '../../../../src/plaza.ts'

const folder=resolve(process.argv[2])
const trees=[[302.01,-240.02],[305.85,-240.34],[307.9,-236.24]]
const routes=[
  ['lane',293,-246,9,12,470],
  ['arcade',...east(-35,1.5),15*Math.cos(eastYaw),-15*Math.sin(eastYaw),470]
]

// Compare the same foot samples in the same projection. A dark texel
// with all of Woods hidden cannot be credited to canopy.
function inspect({points,trees}){
  const {renderer,sun,woods,waterloo}=walk
  const shadow=sun.shadow,rt=shadow.map
  const pixels=points.map(([x,y,z])=>{
    const p=sun.position.clone().set(x,y+shadow.normalBias,z).applyMatrix4(shadow.matrix)
    if(Math.min(p.x,p.y)<0||Math.max(p.x,p.y)>=1)throw Error('Outside map')
    return [Math.floor(p.x*rt.width),Math.floor(p.y*rt.height),p.z+shadow.bias]
  })
  const left=Math.min(...pixels.map(p=>p[0])),bottom=Math.min(...pixels.map(p=>p[1]))
  const width=Math.max(...pixels.map(p=>p[0]))-left+1,height=Math.max(...pixels.map(p=>p[1]))-bottom+1
  const bytes=new Uint8Array(width*height*4)
  function read(){
    renderer.readRenderTargetPixels(rt,left,bottom,width,height,bytes)
    return pixels.map(([u,v,d])=>{
      const i=((v-bottom)*width+u-left)*4
      const depth=(bytes[i]+(bytes[i+1]+(bytes[i+2]+bytes[i+3]/255)/256)/256)/256
      return d>depth
    })
  }
  const full=read()
  const meshes=woods.layers.flatMap(tier=>tier.flatMap(s=>[s.bark,s.crown]))
  const saved=meshes.map(m=>[m,m.visible,m.count,m.instanceMatrix.array.slice()])
  const masks={full},cards={}
  try{
    woods.group.visible=false
    walk.render()
    const fixed=read()
    masks.other=fixed
    masks.tree=full.map((v,i)=>v&&!fixed[i])
    woods.group.visible=true
    for(const [j,[x,z]] of trees.entries()){
      let found=0
      for(const [m,shown,count,array] of saved){
        m.visible=false
        for(let i=0;shown&&i<count;i++){
          const k=16*i
          if(Math.hypot(array[k+12]-x,array[k+14]-z)>.02)continue
          if(m.instanceColor)cards['ABC'[j]]=m.geometry.attributes.position.count/4
          m.instanceMatrix.array.set(array.subarray(k,k+16))
          m.instanceMatrix.needsUpdate=true
          m.count=1
          m.visible=true
          found++
        }
      }
      if(found!==2)throw Error('Missing tree '+j)
      walk.render()
      masks['ABC'[j]]=read().map((v,i)=>v&&!fixed[i])
    }
  }finally{
    woods.group.visible=true
    for(const [m,shown,count,array] of saved){
      m.visible=shown
      m.count=count
      m.instanceMatrix.array.set(array)
      m.instanceMatrix.needsUpdate=true
    }
    walk.render()
  }
  const {year,month,day,minute,altitude,east,south,up}=waterloo.value
  return {year,month,day,minute,altitude,east,south,up,cards,masks}
}

const server=spawn(process.execPath,['tools/server.mjs'],{
  env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']
})
let browser
try{
  const [buf]=await once(server.stdout,'data')
  const url=buf.toString().match(/http:.+\//)[0]+'?qa'
  browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true})
  const page=await browser.newPage({viewport:{width:960,height:600},deviceScaleFactor:1})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  let clock=Date.UTC(2025,6,15,16)
  await page.route('**/conditions',r=>r.fulfill({json:{clock,report:null}}))
  await page.goto(url)
  await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:90000})
  await page.evaluate(()=>walk.freeze())
  const results={}
  for(const [route,x,z,dx,dz,frames] of routes){
    const yaw=Math.atan2(-dx,-dz)
    let reference
    for(const [month,minute] of (route==='lane'?[[7,540],[7,630],[7,840],[1,840]]:[[7,540],[7,840]])){
      clock=month===1?Date.UTC(2026,0,15,17):Date.UTC(2025,6,15,16)
      const label=route+'-'+month+'-'+minute
      await page.evaluate(async ({x,z,yaw,minute})=>{
        await walk.waterloo.refresh()
        walk.waterloo.set({minute,sky:'Clear'})
        await walk.go(x,z,yaw,.24)
        walk.render()
      },{x,z,yaw,minute})
      const capture=tag=>page.screenshot({path:resolve(folder,label+'-'+tag+'.jpg'),quality:93})
      await capture('start')
      const march=n=>page.evaluate(n=>{
        const points=[]
        for(let i=0;i<n;i++){
          walk.update(1/60)
          const {x,y,z}=walk.p
          points.push([x,y,z])
        }
        walk.render()
        return points
      },n)
      await page.keyboard.down('w')
      const points=await march(190)
      await capture('walk')
      points.push(...await march(frames-190))
      await page.keyboard.up('w')
      const {masks,...sun}=await page.evaluate(inspect,{points,trees:route==='lane'?trees:[]})
      const distance=points.map(([a,,b])=>Math.hypot(a-x,b-z))
      const drift=Math.max(...points.map(([a,,b],i)=>reference?Math.hypot(a-reference[i][0],b-reference[i][2]):0))
      reference??=points
      const metres={}
      for(const [key,mask] of Object.entries(masks)){
        metres[key]=+distance.reduce((sum,d,i)=>sum+(mask[i]?d-(distance[i-1]??0):0),0).toFixed(3)
      }
      const length=distance.at(-1)
      assert.equal(sun.month,month)
      assert.ok(drift<.001&&Math.abs(length-15)<.10,label+' changed course')
      assert.ok(Math.hypot(points.at(-1)[0]-x-dx,points.at(-1)[2]-z-dz)<.10,label+' endpoint')
      console.log(label,sun.month,sun.altitude.toFixed(1),length.toFixed(3),drift,metres,sun.cards,points.at(-1))
      results[label]={sun,length,drift,metres,points,distance,masks}
      if(route==='lane'&&minute===840){
        await page.evaluate(()=>walk.go(293,-240,Math.atan2(-12,-1.5),-.12))
        await capture('crowns')
      }
    }
  }
  writeFileSync(resolve(folder,'tracks.json'),JSON.stringify(results))
  assert.deepEqual(errors,[])
  const am=results['lane-7-540'].metres,pm=results['lane-7-840'].metres
  assert.ok(am.tree>8&&am.other<1&&pm.tree<.5&&pm.other<1)
  for(const id of 'ABC')assert.ok(am[id]>2,'check '+id)
  for(const minute of [540,840]){
    const {tree,other}=results['arcade-7-'+minute].metres
    assert.ok(other>13&&tree<.5,'arcade occluder')
  }
}finally{
  await browser?.close()
  server.kill()
}
