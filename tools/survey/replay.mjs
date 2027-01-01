// Replay registered cameras through the game's public renderer. Input poses
// are in the same world coordinates as the camera, with options for a separate
// player spawn (e.g. on the ground below a high camera or inside an atrium).
import {createCanvas,loadImage} from '@napi-rs/canvas'
import {chromium} from 'playwright-core'
import {direction} from './pose.mjs'
import {writeFileSync,readFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

export function overscan(pose) {
  const [x,,z]=direction(pose,[pose.width,pose.height])
  return Math.max(1,2*x*pose.focal/(z*pose.width))*1.004
}

export async function distort(pose,raw,scale){
  const img=await loadImage(raw)
  const {width:w,height:h,focal:f}=pose
  const ctx=createCanvas(w,h).getContext('2d')
  ctx.drawImage(img,0,0,w,h)
  const input=ctx.getImageData(0,0,w,h),data=input.data
  if(scale===1&&!pose.k1)return input
  const out=ctx.createImageData(w,h)
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const [x,y,z]=direction(pose,[i+.5,j+.5])
    const a=Math.min(w-1.001,Math.max(0,w*.5-.5+x*f/z/scale))
    const b=Math.min(h-1.001,Math.max(0,h*.5-.5+y*f/z/scale))
    const u=Math.floor(a),v=Math.floor(b),k=4*(v*w+u),dx=a-u,dy=b-v
    for(let c=0;c<3;c++){
      const q=k+c,s=q+4*w
      out.data[4*(j*w+i)+c]=(1-dy)*((1-dx)*data[q]+dx*data[q+4])+dy*((1-dx)*data[s]+dx*data[s+4])
    }
    out.data[4*(j*w+i)+3]=255
  }
  return out
}

export async function capture(page,view) {
  const {pose,spawn,minute=702,sky='Partly cloudy',floor,inside,level,wait=270}=view
  const {width,height}=pose
  const scale=overscan(pose)
  await page.setViewportSize({width,height})
  await page.evaluate(async({pose,minute,sky,spawn,floor,inside,level})=>{
    const w=window.walk
    w.freeze(true)
    w.waterloo.set({minute,sky})
    const {eye:[x,,z],yaw,pitch}=pose
    await w.go(...(spawn??[x,z,yaw,pitch]))
    if(level!==undefined){
      const l=w.plan.layouts.find(l=>l.b.ref===inside)
      if(!l)throw Error('Unknown building '+inside)
      const r=w.rooms.load(l,level)
      w.rooms.enter(r)
      await r.ready
    }
    if(floor!==undefined)w.p.teleport(...floor)
    w.update(0,true)
  },{pose,spawn,minute,sky,floor,inside,level})
  await page.waitForTimeout(wait)
  const {image,building,loaded}=await page.evaluate(({pose,scale})=>{
    const w=window.walk,c=w.chase.camera
    w.update(0,true)
    const visible=w.avatar.group.visible
    w.avatar.group.visible=false
    c.fov=Math.atan(pose.height*.5*scale/pose.focal)*360/Math.PI
    c.aspect=pose.width/pose.height
    c.position.set(...pose.eye)
    c.rotation.set(-pose.pitch,pose.yaw,-(pose.roll??0),'YXZ')
    c.updateProjectionMatrix()
    c.updateMatrixWorld(true)
    w.gfx.sky.position.copy(c.position)
    w.render()
    const image=w.renderer.domElement.toDataURL('image/png')
    w.avatar.group.visible=visible
    return {image,building:w.phys.current?.b.ref??null,loaded:w.rooms.active?.level}
  },{pose,scale})
  if(inside!==undefined&&inside!==building)throw Error('Expected '+inside+' but camera loaded '+building)
  if(level!==undefined&&level!==loaded)throw Error(inside+' wanted floor '+level+' but loaded '+loaded)
  const raw=Buffer.from(image.split(',')[1],'base64')
  const pixels=await distort(pose,raw,scale)
  const result=createCanvas(width,height)
  result.getContext('2d').putImageData(pixels,0,0)
  return result
}

export async function replay(url,shots,out){
  if(!['localhost','127.0.0.1'].includes(new URL(url).hostname))throw Error('QA requires loopback')
  mkdirSync(out,{recursive:true})
  const browser=await chromium.launch({headless:true,channel:'chrome',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:720}})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',q=>{if(q.type()==='error')errors.push(q.text().slice(0,400))})
    // Start on bare ground, whatever fell in this world's forecast.
    await page.addInitScript(()=>{localStorage['waterloo.atmosphere.v1']??='{"sky":"Clear"}'})
    await page.goto(new URL('/?qa',url).href)
    await page.waitForFunction(()=>window.walk)
    for(const [name,shot] of Object.entries(shots)){
      const result=await capture(page,shot)
      writeFileSync(join(out,name+'.png'),result.toBuffer('image/png'))
      console.log(name,result.width,result.height)
    }
    if(errors.length)throw new Error(errors.join('\n'))
  }finally{await browser.close()}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const [, ,file,out,url='http://127.0.0.1:4173/']=process.argv
  if(!out)throw Error('Expected world-space views.json, output directory and optional local server URL')
  await replay(url,JSON.parse(readFileSync(file,'utf8')),out)
}
