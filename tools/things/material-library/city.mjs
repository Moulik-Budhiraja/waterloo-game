import assert from 'node:assert/strict'
import {pathAt,eastInset,course,unit,margin} from '../../../src/two-row-path.ts'
export async function city(page,shot){
 const path=pathAt(57.8,58.1)
 const widths=[path.s,59,61.75,64.5].map(s=>42-eastInset(s)/course)
 console.log({path,widths,unit,inner:widths.map(n=>n-2*margin)})
 assert.deepEqual(widths,[40,40,41,42])
 const dry=await page.evaluate(async()=>{
  const signature=()=>{
   const objects=[]
   walk.scene.traverse(o=>{
    if(o.isMesh)objects.push([o.uuid,o.name,o.geometry.uuid,o.geometry.attributes.uv?.version,o.matrixWorld.elements.slice()])
   })
   return JSON.stringify(objects)
  }
  walk.render()
  const before=signature()
  await qa.mode({legacy:true});await qa.settled();walk.render()
  if(before!==signature())throw Error('Layout changed under legacy mode')
  await qa.mode({legacy:false});await qa.settled();walk.render()
  if(before!==signature())throw Error('Layout changed on restore')
  return qa.sample()
 })
 for(const [pose,name] of [['near','close'],['wide','wide'],['flight','flight'],['near','return'],['rain','rain']]){
  await page.evaluate(async pose=>{
   if(pose==='rain'){walk.waterloo.set({sky:'Rain',minute:1260});walk.update(0,true)}
   qa.pose(pose);await qa.settled()
  },pose)
  await shot(page,name)
 }
 const result=await page.evaluate(async()=>{
  const p=[57.8,58.1],lawn=qa.probe([52,58])
  const films=[]
  for(const exposure of [0,1]){
   await qa.mode({environment:{wetness:1,exposure}})
   films.push(qa.probe(p,exposure))
  }
  walk.waterloo.set({sky:'Clear',minute:780});walk.update(0,true)
  await qa.mode({environment:{}});await qa.settled()
  return {lawn,films,clear:qa.sample(),error:walk.renderer.getContext().getError()}
 })
 console.log(result)
 assert.equal(result.lawn[3],1)
 assert.equal(result.error,0)
 assert.deepEqual(result.clear,dry)
 assert.ok(result.films[0][1]===1&&result.films[0][11]===0&&Math.abs(result.films[1][11]-.76)<1e-5)
}
export async function coverage(page){
 const result=await page.evaluate(async()=>{
  qa.pose('wide')
  const {t,read}=await qa.survey(),keys=[...t.all].sort(),passes=[]
  for(const order of [keys,keys.slice().reverse()]){
   for(let i=0;i<order.length;i+=8)await Promise.all(order.slice(i,i+8).map(k=>t.load(...k.split('_').map(Number))))
   await qa.settled()
   const count=t.tiles.size,check=read(),arrays=qa.stats().arrays
   for(let i=0;i<5;i++)t.update(57.8,58.1)
   passes.push({count,check,arrays,retained:t.tiles.size})
  }
  t.clear()
  return {expected:keys.length,passes,error:walk.renderer.getContext().getError()}
 })
 console.log(JSON.stringify(result))
 assert.deepEqual(result.passes[0],result.passes[1])
 const {count,check,arrays}=result.passes[0]
 assert.ok(count===result.expected&&check.matched>0&&check.maximum<=1&&arrays===2&&!result.error)
}

export async function programs(page){
 const result=await page.evaluate(async()=>{
  const {renderer,gfx,scene,arch,woods}=walk
  const camera=walk.chase.camera.clone()
  camera.layers.enableAll()
  const light=gfx.lights.acquire({l:{b:{id:-43250595}},level:1,bounds:[0,0,8,8],origin:[0,0],yaw:0,y:0,h:3})
  await light.ready
  const room=gfx.material(undefined,light)
  const shell=woods.group.children[0].clone(false)
  const before=woods.group.children[1].material.alphaTest
  const programs=[]
  try{
   for(const material of [room,gfx.walls,...arch.glazing,arch.doorGlass,...woods.group.children.slice(0,2).map(o=>o.material)]){
    shell.material=material
    await renderer.compileAsync(shell,camera,scene)
    programs.push(material.customProgramCacheKey())
   }
   const gl=renderer.getContext()
   const failures=renderer.info.programs.filter(p=>!gl.getProgramParameter(p.program,gl.LINK_STATUS)).length
   return {programs,failures,alpha:[before,woods.group.children[1].material.alphaTest],glass:arch.glazing.map(side=>[side.transparent,side.depthWrite]),error:gl.getError()}
  }finally{room.dispose();light.release()}
 })
 console.log(result)
 assert.ok(result.programs.every(p=>p.includes('-city-v1'))&&!result.failures&&!result.error)
 assert.deepEqual(result.alpha,[.43,.43])
 assert.deepEqual(result.glass,[[true,false],[true,false]])
}

export async function normalPlay(browser,url){
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
 try{
  await page.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype,use=proto.useProgram
   const live=new Set()
   window.cityLive=live
   proto.useProgram=function(program){
    use.call(this,program)
    if(program&&!live.has(program)&&this.getUniformLocation(program,'mlRecipes[0]'))live.add(program)
   }
  })
  await page.goto(url.split('?')[0])
  await page.waitForFunction(()=>document.body.classList.contains('ready')&&cityLive.size>=3,null,{timeout:90000})
  console.log('normal play',await page.evaluate(()=>({programs:cityLive.size,debug:!!window.walk})))
 }finally{await page.close()}
}
