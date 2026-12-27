// Standalone pass for every front and side at the real preview resolution.
// Only the catalogue test requests all products. Play loads one authorised key.
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {products,materials,fits} from '../../../src/things/crafting-system/catalogue.ts'
import {rangeBeacon} from '../../../src/things/electronics-bench/beacon.ts'
import {finishColour} from '../../../src/things/crafting-interface/finish.ts'

const out=resolve(process.argv[2])
assert(out!==process.cwd()&&!out.startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const {outputFiles}=await build({stdin:{resolveDir:process.cwd(),contents:`
  import {WebGLRenderer} from 'three'
  import {assets,load,modelKey,stage} from './src/things/crafting-interface/model.ts'
  const renderer=new WebGLRenderer(),lib=assets()
  window.sample=async rows=>{
    const page=document.createElement('canvas')
    page.width=1200;page.height=1050
    const ctx=page.getContext('2d'),stats=[]
    ctx.fillStyle='#172222';ctx.fillRect(0,0,page.width,page.height)
    for(const [i,{id,routes}] of rows.entries()){
      const x=(i%5)*240,y=Math.floor(i/5)*175
      for(const [j,{route,colour}] of routes.entries()){
        const asset=lib.get(modelKey(id,JSON.stringify([id,route])))
        const display=stage(renderer,await load(asset,new AbortController().signal),false)
        try{
          for(const angle of [0,90]){
            display.draw(angle,colour)
            const pose=display.stats()
            if(pose.calls>8||pose.triangles>12000)throw Error(id)
            stats.push({id,route,angle,...pose})
            if(!j||id==='range-beacon'&&angle===90){
              ctx.save();ctx.translate(x+(angle?120:0),y+132);ctx.scale(1,-1)
              ctx.drawImage(display.canvas,0,0,120,120);ctx.restore()
            }
          }
        }finally{display.dispose()}
      }
      ctx.fillStyle='#e5efed';ctx.font='13px sans-serif';ctx.fillText(id,x+12,y+150)
    }
    return {image:page.toDataURL('image/jpeg',.96),stats}
  }`},bundle:true,write:false,format:'iife',target:'es2022'})
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']})
try{
  const page=await browser.newPage({locale:'en-CA',timezoneId:'America/Toronto'})
  await page.route('**/*',route=>{
    const path=new URL(route.request().url()).pathname
    if(path==='/')return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Inspection</title>'})
    if(/^\/assets\/things\/[\w/-]+\.glb$/.test(path))return route.fulfill({path:resolve('public'+path)})
    return route.abort()
  })
  await page.goto('http://127.0.0.1/')
  await page.addScriptTag({content:outputFiles[0].text})
  const stats=[],all=[...products,rangeBeacon]
  for(let i=0;i<all.length;i+=30){
    const rows=all.slice(i,i+30).map(p=>({id:p.id,routes:p.routes.map(r=>{
      const first=materials.find(m=>fits(r.slots[0],m,m.def))
      return {route:r.id,colour:finishColour(p.id,r,first)}
    })}))
    const sample=await page.evaluate(rows=>window.sample(rows),rows)
    writeFileSync(resolve(out,'products-'+i+'.jpg'),Buffer.from(sample.image.split(',')[1],'base64'))
    stats.push(...sample.stats)
  }
  assert.equal(stats.length,1204)
  writeFileSync(resolve(out,'render.json'),JSON.stringify(stats,null,2)+'\n')
  console.log('Preview poses',stats.length,'maximum draws',Math.max(...stats.map(s=>s.calls)),'triangles',Math.max(...stats.map(s=>s.triangles)))
}finally{await browser.close()}
