import assert from 'node:assert/strict'
import {budget,recovery} from './live.mjs'
import {writeFileSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {near,verify} from './reference.mjs'
import {resolveLighting} from '../../../src/things/time-of-day-lighting/index.ts'

export function grade(rows,station,unbound=false){
  assert.equal(rows.length,15)
  for(const r of rows){
    const {sample:s,actual,fixtures,player,cameras,environment,local}=r
    const g=fixtures['environment-state'].global
    assert.equal(s.instant,fixtures['game-clock'].instant)
    assert.equal(environment.sky,g.sky)
    assert.equal(s.cloud,g.cloud);assert.equal(s.snowDepthM,g.snowDepthM)
    assert.equal(s.providers.sky,'sky-and-atmosphere')
    assert.equal(s.providers.lunar,unbound?'temporary':'bound')
    assert.equal(actual.gain,1);assert.equal(s.flash,0)
    assert(local.shadow&&local.shadow===rows[0].local.shadow)
    assert.equal(local.autoUpdate,actual.power>0)
    assert.equal(r.updates,0);assert.deepEqual(r.held,[])
    near([player.x,player.y,player.z],[280.32,2.9486,-101.35])
    near([s.point.x,s.point.y,s.point.z],[player.x,player.y,player.z])
    near(cameras.close.at,[283.293313,5.101293,-97.597021])
    for(const view of Object.values(r.views))assert.equal(view.draws,1)
    verify(r,{...local,...g})
  }
  for(const [i,h,energy,reach] of [[0,70,3.2318,.3647],[1,23.1,1.1767,2.3451]]){
    const {sample,actual}=rows[i],[x,y,z]=actual.axis
    near(sample.altitudeDeg,h,.1)
    near(y*actual.beam[0],energy,.001)
    near(Math.hypot(x,z)/y,reach,.001)
  }
  if(station){
    near(rows.map(r=>r.sample.D),[3.44,3.00001,0,2.99027,1.35913,0,0,2.66550,2.96418,0,0,.000074,0,0,0],.00001)
    if(unbound)near(rows[6].actual.power,.13584,.00001)
    near(rows.slice(11).map(r=>r.sample.K),[.680013,.679601,.379931,.379335],.00001)
  }
  near(rows.slice(9,11).map(r=>r.sample.K),[2.198,2.198])
  near(rows.slice(9,11).map(r=>r.sample.G),[.928,1.392])
  assert(rows[10].actual.ground.every((v,i)=>v>rows[9].actual.ground[i]))
}
async function photos(dir){
  const pairs=[]
  for(const [n,boxes] of [[7,[[330,382,40,18],[660,391,40,18]]],[8,[[585,410,35,9],[575,369,35,12]]]]){
    const scene=await loadImage(join(dir,n+'-close.png'))
    assert.deepEqual([scene.width,scene.height],[960,540])
    const ratios=[]
    for(const [x,y,w,h] of boxes){
      const canvas=createCanvas(w,h),g=canvas.getContext('2d')
      g.drawImage(scene,-x,-y)
      const pixels=g.getImageData(0,0,w,h).data
      let r=0,b=0
      for(let i=0;i<pixels.length;i+=4){r+=pixels[i];b+=pixels[i+2]}
      ratios.push(r/b)
      writeFileSync(join(dir,n+'-patch-'+x+'.png'),canvas.toBuffer('image/png'))
    }
    pairs.push(ratios)
  }
  console.log('June / November pavement R/B',pairs)
  near(pairs[0][0],1.049,.08);near(pairs[1],[1.014,.812],.12)
  for(const [lit,shade] of pairs)assert(lit-shade>=.1)
  return pairs
}
function direction(degrees){
  const h=degrees*Math.PI/180,sun=[Math.cos(h),Math.sin(h),0]
  return {sun,moonDirection:sun.map(v=>-v)}
}
function sweep(input){
  const trace=[]
  let max=0
  for(const sign of [1,-1]){
    let prior
    for(let n=-9000;n<=9000;n++){
      const i=n===0?0:n*sign,h=i/100
      const sample=resolveLighting({...input,...direction(h)})
      const {D,K,G,moonStrength,sunRGB,skyRGB,groundRGB,moonRGB,activeDirection}=sample
      const data=[D,K,G,moonStrength,...sunRGB,...skyRGB,...groundRGB,...moonRGB,...activeDirection]
      assert(data.every(Number.isFinite))
      if(sign===1)trace.push(data)
      else assert.deepEqual(data,trace[i+9000])
      if(h>=-6&&h<=0)assert.equal(D+moonStrength,0)
      if(prior!==undefined)max=Math.max(max,Math.abs(D-prior))
      prior=D
    }
  }
  assert(max<=.00375)
  console.log('Reversible samples per direction',trace.length,'max delta D',max)
  return max
}

export async function extras({page,rows,c,dir,id,snap,draw,which}){
  const log={}
  const save=()=>writeFileSync(join(dir,'checks.json'),JSON.stringify(log,null,2))
  const result=()=>page.evaluate(id=>capture.observe(0).observations[id],id)
  if(which(3)){
    log.sweep=sweep(rows[0].sample)
    // terrain.all now describes a streamed subset. Enumerate the manifest
    // without moving the player or requesting distant terrain pages.
    const tiles=new Set(JSON.parse(readFileSync('public/assets/campus.json')).tiles)
    const points=Array.from(tiles,key=>{
      const [x,z]=key.split('_').map(n=>Number(n)*256+128)
      return {x,y:0,z}
    })
    points.push({x:4207.84,y:0,z:2222.2})
    const before=await result()
    const probes=await page.evaluate(async({id,points})=>{
      const {terrain}=walk
      const loaded=terrain.ground.pages.size
      await capture.prepare({[id]:{points}},17)
      const observations=capture.observe(0).observations[id].points
      await capture.prepare({[id]:{}},17)
      if(terrain.ground.pages.size!==loaded)throw Error('Point readings paged terrain')
      return observations.map((s,i)=>{
        const {sun,moonDirection}=walk.environmentQA.at(points[i])
        return {point:s.point,sun:s.sun,moon:s.moonDirection,localSun:sun,localMoon:moonDirection}
      })
    },{id,points})
    assert.deepEqual(await result(),before)
    assert.equal(probes.length,points.length)
    for(const p of probes){near(p.sun,p.localSun);near(p.moon,p.localMoon)}
    log.probes=probes
    console.log('Point queries',probes.length)
    log.reverse=[]
    for(const r of rows.slice(11).reverse()){
      await snap(r.fixtures)
      const observation=await result()
      assert.deepEqual(observation.actual,r.actual)
      const reverse={id:'return',type:'fixed',at:[277.346687,5.101293,-105.102979],angles:[.67+Math.PI,.16]}
      const {png}=await page.evaluate(draw,{view:reverse,tick:0})
      writeFileSync(join(dir,rows.indexOf(r)+'-return.png'),Buffer.from(png,'base64'))
      log.reverse.push(observation)
    }
    log.joins=[]
    for(const h of [-90,-12,-6,-3.01,-3,-2.99,0,3,6,23,70,90]){
      const f=structuredClone(rows[0].fixtures)
      const g=Object.assign(f['environment-state'].global,direction(h))
      await snap(f)
      const obs=await result()
      verify(obs,g)
      log.joins.push(obs)
    }
  }
  if(which(5)){
    for(const i of [0,9,10,0,0]){
      await snap(rows[i].fixtures)
      assert.deepEqual((await result()).actual,rows[i].actual)
    }
    const storm=structuredClone(rows[5].fixtures)
    storm['environment-state'].global.storm=true
    await snap(storm)
    const calm=await result()
    assert.equal(calm.sample.flash,0)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await snap(storm)
    const flash=await result()
    near(flash.sample.flash,.132)
    near(flash.actual.sky,calm.actual.sky.map(v=>v+.132))
    near(flash.actual.ground,calm.actual.ground.map(v=>v+.132))
    assert.equal(flash.actual.power,0)
    log.storm={calm,flash}
    await page.emulateMedia({reducedMotion:'reduce'})
    await snap(rows[0].fixtures)
  }
  if(which(4))log.patches=await photos(dir)
  save()
  if(which(1)&&!which(8)){
    await snap(rows[0].fixtures)
    log.performance=await budget(page,draw,c.cameras)
    save()
  }
  if(which(2)){
    await snap(rows[0].fixtures)
    log.clock=await recovery(page,id)
  }
  save()
}
