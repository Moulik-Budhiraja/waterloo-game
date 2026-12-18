// Adapted from contributor-shade-3/replay.mjs. Preserve all non-tree occluders.
// From the project root, after npm run build. Pass a directory outside the checkout.
import {platforms} from '../../../../src/rail-line.ts'
import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'

const folder=resolve(process.argv[2])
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
  let civilMonth=7
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.UTC(2025,civilMonth-1,15,16),report:null}}))
  await page.goto(url)
  await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:90000})
  await page.evaluate(()=>walk.freeze())
  const results=[]
  const station=platforms[0], [a,b]=station.world(-22,1.56), [c,d]=station.world(-7,1.56)
  for(const [route,x,z,dx,dz,frames] of [
    ['davis',-14.65,-368.59,7.98,-14.84,527],
    ['trail',-8.8,-450.1,20.96,33.49,1230],
    ['island',a,b,c-a,d-b,470]
  ]){
    const yaw=Math.atan2(-dx,-dz)
    for(const [month,minute] of (route==='davis'?
      [[7,510],[7,600],[7,720],[7,810],[7,960],[7,1080],[1,810],[4,810],[10,810]]:
      route==='trail'?[[7,600],[7,1080]]:[[7,600],[7,810]])){
      const label=route+'-'+month+'-'+minute
      civilMonth=month
      await page.evaluate(async ({x,z,yaw,minute})=>{
        await walk.waterloo.refresh()
        walk.waterloo.set({minute,sky:'Clear'})
        await walk.go(x,z,yaw,.25)
        walk.render()
      },{x,z,yaw,minute})
      const capture=tag=>page.screenshot({path:resolve(folder,label+'-'+tag+'.jpg'),quality:93})
      await capture('approach')
      await page.keyboard.down('w')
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
      const first=await march(150)
      await capture('walk')
      const track=first.concat(await march(frames-150))
      await page.keyboard.up('w')
      // Inspect the actual packed directional shadow map with and without
      // Woods at the same pose. Keep all normal renders for evidence.
      const sample=await page.evaluate(({route,track,x,z,dx,dz})=>{
        const {renderer,sun,woods,waterloo}=walk
        const shadow=sun.shadow,rt=shadow.map,n=rt.width
        const length=Math.hypot(dx,dz)
        const pixels=track.map(([a,b,c])=>{
          const q=sun.position.clone().set(a,b+shadow.normalBias,c).applyMatrix4(shadow.matrix)
          if(Math.min(q.x,q.y)<0||Math.max(q.x,q.y)>=1)throw Error('Outside map')
          return [Math.floor(q.x*n),Math.floor(q.y*n),q.z+shadow.bias]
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
        let bare,withoutSite
        const site=walk.site.group
        try{
          woods.group.visible=false
          walk.render()
          bare=read()
          if(route==='island'){
            site.visible=false
            walk.render()
            withoutSite=read()
          }
        }
        finally{site.visible=true;woods.group.visible=true;walk.render()}
        // Attribute only the Davis approach. Render one instance at a time
        // without changing the live walk or the other shadow casters.
        const individual={},foliage={}
        if(route==='davis'){
          const meshes=woods.layers.flatMap(tier=>tier.flatMap(s=>[s.bark,s.crown]))
          const saved=meshes.map(m=>[m,m.visible,m.count,m.instanceMatrix.array.slice()])
          try{
            for(const [id,tx,tz] of [['spruce',-17.78,-375.07],['apple',-6.93,-374.85],['pine',-1.72,-381.34]]){
              let found=0
              for(const [m,shown,count,array] of saved){
                m.visible=false
                for(let i=0;shown&&i<count;i++){
                  const k=16*i
                  if(Math.hypot(array[k+12]-tx,array[k+14]-tz)>.02)continue
                  if(m.instanceColor){
                    foliage[id]=[m.geometry.attributes.position.count,...m.instanceColor.array.slice(3*i,3*i+3)]
                  }
                  m.instanceMatrix.array.set(array.subarray(k,k+16))
                  m.instanceMatrix.needsUpdate=true
                  m.count=1;m.visible=true;found++
                }
              }
              if(found!==2)throw Error('Missing tree '+id)
              walk.render()
              const mask=read()
              let last=0,total=0
              for(const [i,[a,,c]] of track.entries()){
                const dist=Math.hypot(a-x,c-z)
                if(mask[i]&&!bare[i])total+=dist-last
                last=dist
              }
              individual[id]=+total.toFixed(2)
            }
          }finally{
            for(const [m,shown,count,array] of saved){
              m.visible=shown;m.count=count
              m.instanceMatrix.array.set(array)
              m.instanceMatrix.needsUpdate=true
            }
            walk.render()
          }
        }
        let metres=0,other=0,siteOnly=0,last=0,maxError=0
        const samples=track.map(([a,b,c],i)=>{
          const dist=Math.hypot(a-x,c-z)
          maxError=Math.max(maxError,Math.abs((c-z)*dx-(a-x)*dz)/length)
          const leaf=full[i]&&!bare[i]
          if(leaf)metres+=dist-last
          if(bare[i])other+=dist-last
          if(withoutSite&&bare[i]&&!withoutSite[i])siteOnly+=dist-last
          last=dist
          return [+dist.toFixed(4),Number(leaf),Number(bare[i]),Number(!!withoutSite&&bare[i]&&!withoutSite[i])]
        })
        const {year,month,day,altitude,east,south,up}=waterloo.value
        return {year,month,day,altitude,east,south,up,individual,foliage,metres,other,siteOnly,last,maxError,samples}
      },{route,track,x,z,dx,dz})
      const {samples,...summary}=sample
      console.log(label,JSON.stringify(summary))
      results.push({label,...sample,track})
      assert.deepEqual([sample.year,sample.month,sample.day],[2025,month,15])
      if(route==='davis')assert.equal(Object.keys(sample.foliage).length,3)
      const previous=results.find(r=>r.label.startsWith(route+'-'))
      assert.deepEqual(track,previous.track)
      assert.deepEqual(sample.foliage,previous.foliage)
      assert.ok(sample.maxError<.01&&Math.abs(sample.last-Math.hypot(dx,dz))<.15)
      console.log('end',track.at(-1))
    }
  }
  assert.deepEqual(errors,[])
  writeFileSync(resolve(folder,'tracks.json'),JSON.stringify(results))
}finally{
  await browser?.close()
  server.kill()
}
