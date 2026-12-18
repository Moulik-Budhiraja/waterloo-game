// From the project root, after npm run build. Pass a directory outside the checkout.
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
  await page.route('**/conditions',r=>r.fulfill({json:{clock:Date.UTC(2025,6,15,16),report:null}}))
  await page.goto(url)
  await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:90000})
  await page.evaluate(()=>walk.freeze())
  const results=[]
  for(const [route,x,z,dx,dz,frames] of [
    ['bend',1105.04,249.89,20.23,-14.77,780],
    ['east',1147.64,225.92,18.46,-2.97,580]
  ]){
    const yaw=Math.atan2(-dx,-dz)
    for(const minute of (route==="bend"?[540,600,720,810,960]:[600,720,960])){
      const label=route+'-'+minute
      await page.evaluate(async ({x,z,yaw,minute})=>{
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
      const sample=await page.evaluate(({track,x,z,dx,dz})=>{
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
        let bare
        try{woods.group.visible=false;walk.render();bare=read()}
        finally{woods.group.visible=true;walk.render()}
        // Attribute only the bend runs. Render one instance at a time
        // without changing the live walk or the other shadow casters.
        const individual={}
        if(x<1110){
          const meshes=woods.layers.flatMap(tier=>tier.flatMap(s=>[s.bark,s.crown]))
          const saved=meshes.map(m=>[m,m.visible,m.count,m.instanceMatrix.array.slice()])
          try{
            for(const [id,tx,tz] of [[10303638,1114.5,233.98],[10303751,1114.52,250.61],[10303692,1133.65,239.66]]){
              let found=0
              for(const [m,shown,count,array] of saved){
                m.visible=false
                for(let i=0;shown&&i<count;i++){
                  const k=16*i
                  if(Math.hypot(array[k+12]-tx,array[k+14]-tz)>.02)continue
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
        let metres=0,last=0,maxError=0
        const samples=track.map(([a,b,c],i)=>{
          const dist=Math.hypot(a-x,c-z)
          maxError=Math.max(maxError,Math.abs((c-z)*dx-(a-x)*dz)/length)
          const leaf=full[i]&&!bare[i]
          if(leaf)metres+=dist-last
          last=dist
          return [+dist.toFixed(4),Number(leaf)]
        })
        const {year,month,day,altitude,east,south,up}=waterloo.value
        return {year,month,day,altitude,east,south,up,individual,metres,last,maxError,samples}
      },{track,x,z,dx,dz})
      const {samples,...summary}=sample
      console.log(label,summary)
      results.push({label,...sample})
      assert.equal(sample.month,7)
      assert.ok(Math.abs(sample.last-Math.hypot(dx,dz))<.4&&sample.maxError<.1)
    }
  }
  assert.deepEqual(errors,[])
  const at=label=>results.find(r=>r.label===label)
  assert.ok(at('bend-720').metres<.5&&at('bend-960').metres>15)
  assert.ok(at('bend-600').individual[10303751]>3)
  assert.ok(results.filter(r=>r.label.startsWith('east-')).every(r=>r.metres<.5))
  writeFileSync(resolve(folder,'tracks.json'),JSON.stringify(results))
}finally{
  await browser?.close()
  server.kill()
}
