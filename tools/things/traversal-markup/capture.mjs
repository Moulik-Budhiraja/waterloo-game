import {verifyLive} from './live.mjs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,realpathSync,writeFileSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {withViewBuild} from '../../build.mjs'
import {porterPoint,porterYaw} from '../../../src/porter-plan.ts'

import {extract} from '../../../src/things/traversal-markup/index.ts'
import {authored} from '../../../src/things/traversal-markup/authored.ts'
import {createCanvas,loadImage} from '@napi-rs/canvas'
export async function capture(out,n,operations){
mkdirSync(out,{recursive:true})
assert(!(realpathSync(out)+sep).startsWith(realpathSync('.')+sep))
const utc='2026-10-06T16:00:00Z',errors=[],records=[]
await withViewBuild(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    const url=line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({executablePath:chromium.executablePath(),headless:true,timeout:150000,
      args:['--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,
      locale:'en-CA',timezoneId:'America/Toronto'})
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
    page.setDefaultTimeout(420000)
    await page.clock.setFixedTime(new Date(utc))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.parse(utc),report:null}}))
    await page.addInitScript(()=>{
      window.__take={}
      let s=17
      Math.random=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
      localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
      const watch=new MutationObserver(()=>{
        if(window.walk&&document.body.classList.contains('ready')){walk.freeze();watch.disconnect()}
      })
      watch.observe(document,{subtree:true,attributes:true,attributeFilter:['class']})
    })
    page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,200))})
    await page.goto(url,{waitUntil:'domcontentloaded'})
    console.log('page loaded')
    await page.waitForFunction(()=>{
      if(!document.querySelector('#retry').hidden)throw Error(document.querySelector('#status').textContent)
      return window.walk&&walk.things.ready&&walk.avatar.body&&walk.site.furniture.group.getObjectByName('Arts BackedTimber')&&
        document.body.classList.contains('ready')&&+getComputedStyle(document.querySelector('#loading')).opacity===0
    })
    for(const [place,pose,eye,target] of [
      ['court',[17.65,66.70,2.45,.38],[28,20.6905,55],[19,6.1905,73]],
      ['steps',[...porterPoint(0,35),porterYaw,.23],[1,16,64],[-8,6,58]],

      ['lester',[435,-736,-1.17,.2],[424,23,-732],[442.25,12,-739.09]],
    ]){
      console.log('ready for',place)
      const setup=await page.evaluate(async pose=>{
        await document.fonts.ready
        walk.freeze()
        walk.waterloo.set({sky:'Clear',minute:720})
        if(!await walk.go(...pose))throw Error('travel')
        walk.update(0,true)
        const {year,month,day,minute,sky}=walk.waterloo.value
        const {x,y,z,yaw,pitch,blocked,wet}=walk.info()
        const items=walk.site.furniture.items
        const f=items[0]
        return {date:[year,month,day],minute,sky,x,y,z,yaw,pitch,blocked,wet,
          models:Object.fromEntries(Object.entries(Object.groupBy(items,q=>q.model)).map(([k,v])=>[k,v.length])),
          seats:items.flatMap(q=>q.seats).length,matrix:f.matrix.elements,
          contacts:[-.6,0,.6].map(k=>
            walk.chase.camera.position.clone().set(k,.4572,.165).applyMatrix4(f.matrix).toArray())}
      },pose)
      records.push({place,...setup})
      console.log(place,setup)
      writeFileSync(resolve(out,'baseline.json'),JSON.stringify({records,errors},null,2)+'\n')

      assert(Math.abs(setup.y-(place==='court'?5.6905:place==='steps'?5.44:10.82))<.001)
      if(n===8?place!=='lester':n===9?place==='lester':n!==11&&place!==(n===10||n%2?'court':'steps'))continue
      const baseline=[]
      // Prime both projections before the matched baseline. Wide first exposes extra textures.
      await page.evaluate(({eye,target})=>{
        const c=walk.chase.camera,old=c.clone()
        try{
          walk.render();c.position.set(...eye);c.lookAt(...target);c.fov=55
          c.updateProjectionMatrix();c.updateMatrixWorld();walk.render()
        }finally{c.copy(old);c.updateMatrixWorld()}
      },{eye,target})
      async function pair(label,tick,refs=baseline,save=false){
        for(const wide of [false,true]){
          const row=await page.evaluate(({eye,target,wide})=>{
            const w=walk,c=w.chase.camera,old=c.clone()
            try{
              if(wide){
                c.position.set(...eye);c.lookAt(...target);c.fov=55
                c.updateProjectionMatrix();c.updateMatrixWorld()
              }
              const counts=()=>{
                w.render()
                const {calls,triangles,textures}=w.info()
                return [calls,triangles,textures]
              }
              counts()
              return {first:counts(),second:counts(),png:w.renderer.domElement.toDataURL()}
            }finally{c.copy(old);c.updateMatrixWorld()}
          },{eye,target,wide})
          const {png,first,second}=row
          assert.deepEqual(first,second)
          const buffer=Buffer.from(png.split(',')[1],'base64')
          const canvas=createCanvas(960,540),ctx=canvas.getContext('2d')
          ctx.drawImage(await loadImage(buffer),0,0)
          const pixels=ctx.getImageData(0,0,960,540).data
          const file=(n>=8?place+'-':'')+label+(wide?'-wide':'-close')
          writeFileSync(resolve(out,file+'.jpg'),canvas.toBuffer('image/jpeg',94))
          let delta=0
          if(label==='before'||save)refs[+wide]={pixels,first}
          else{
            const ref=refs[+wide]
            if(label!=='full')assert.deepEqual(first,ref.first)
            for(let i=0;i<pixels.length;i++)delta=Math.max(delta,Math.abs(pixels[i]-ref.pixels[i]))
            assert(delta<=(label==='full'?2:1),'pixel delta '+delta)
          }
          records.push({file,tick:tick+(label==='before'&&wide?1:0),first,second,delta})
        }
      }
      await pair('before',0)
      let tick=2,initial
      for(const op of operations){
        if(n===11&&place!=='court'&&['strip','restore'].includes(op.operation))continue
        const obs=await page.evaluate(async ({op,n,place,tick})=>{
          if(n===11)window.courtDetail.full=op.operation==='full'
          const id='traversal-markup'
          const prepared=await capture.prepare({[id]:{...op,case:n,place}},17)
          await capture.ready([id+'/'+place,id+'/'+op.operation])
          capture.target(id+'/'+place)
          return prepared[id]
        },{op,n,place,tick})
        assert.equal(obs.operation,op.operation)
        if(n>=5){
          initial??=structuredClone(obs.result)
          verifyLive(n,obs.result,initial)
          if(n===5)delete obs.result.other
        }else{
        const expected={marks:op.profiles.map(p=>extract(p,p.source,op.layers)),examples:op.examples.map(authored)}
        assert.deepEqual(obs.result,JSON.parse(JSON.stringify(expected)))
        }
        records.push(obs)
        if(['strip','absent'].includes(op.operation)){
          const refs=[]
          await pair(op.operation+'-owner',tick,refs,true)
          if(op.operation==='strip')for(const i of [0,1])assert.equal(baseline[i].first[1]-refs[i].first[1],560)
          await pair(op.operation,tick++,refs)
        }else await pair(op.operation,tick++)
      }
      if(n===9&&place==='court'||n===11&&place!=='lester')continue
      await page.evaluate(()=>capture.dispose())
      if(n===5){
        await page.evaluate(()=>localStorage.clear())
        await page.reload({waitUntil:'domcontentloaded'})
        await page.waitForFunction(()=>window.walk&&walk.things.ready&&walk.avatar.body&&document.body.classList.contains('ready'))
        const reload=await page.evaluate(async pose=>{
          walk.freeze()
          await walk.go(...pose);walk.update(0,true)
          return (await capture.prepare({'traversal-markup':{case:5,operation:'reload'}},17))['traversal-markup'].result
        },pose)
        verifyLive(n,reload,initial)
        assert.equal(reload.sockets,3)
        assert.equal(reload.id,initial.id)
        delete reload.other
        records.push({reload})
        await page.evaluate(()=>capture.dispose())
      }
      break
    }
    for(const setup of records.filter(r=>r.date)){
      assert.deepEqual(setup.date,[2026,10,6])
      assert.equal(setup.minute,720)
      assert.equal(setup.sky,'Clear')
      assert(!setup.blocked&&!setup.wet)
    }
    assert.deepEqual(errors,[])
  }finally{
    try{await browser?.close()}finally{
      server.kill()
      writeFileSync(resolve(out,'baseline.json'),JSON.stringify({records,errors},null,2)+'\n')
    }
  }
})
}
