// node tools/things/house-postwar-bungalow/check.mjs SCRATCH [CAPTURES]
// Set FFMPEG to an existing executable to encode the two camera paths.
import {chromium} from 'playwright-core'
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {withViewBuild} from '../../build.mjs'

const [scratch,out]=process.argv.slice(2)
mkdirSync(scratch,{recursive:true})
if(out)mkdirSync(out,{recursive:true})
await withViewBuild(scratch,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],
    {env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127.0.0.1:\d+\//)[0]+'?qa'
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
    for(const missing of [false,true]){
      const page=await browser.newPage({viewport:{width:960,height:540},deviceScaleFactor:1})
      const errors=[]
      page.setDefaultTimeout(180000)
      page.on('pageerror',e=>errors.push(e.message))
      page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
      await page.clock.setFixedTime(new Date('2026-10-06T16:00:00Z'))
      await page.route('**/conditions',r=>r.fulfill({json:{}}))
      await page.goto(url)
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&
        getComputedStyle(document.querySelector('#loading')).opacity==='0'&&walk.chase.camera.aspect===960/540)
      console.log(await page.evaluate(async missing=>{
        const {arch,phys,terrain,controls,waterloo,chase}=walk
        walk.freeze();controls.clear();waterloo.set({minute:720,sky:'Clear'})
        const qa=arch.bungalow,l=walk.plan.layouts.find(l=>l.b.id===219962485)
        const check=(ok,msg)=>{if(!ok)throw Error(msg)}
        const walls=()=>[...new Set(phys.walls.grid.around(646,-604,12))].filter(w=>w.owner===l)
        const stock=walls()
        qa.missing=missing
        window.start=async()=>{
          controls.clear()
          check(await walk.go(635.30,-598,-1.103,.045),'travel')
          chase.camera.fov=56;chase.camera.updateProjectionMatrix();const info=walk.info()
          check(!info.blocked&&!info.wet&&!phys.current&&arch.live.has(l)&&chase.camera.fov===56,JSON.stringify([info,arch.live.has(l),qa.decision]))
          check(qa.decision?.event===(missing?'failed':'ready'),JSON.stringify(qa.decision))
        }
        await start()
        const group=arch.live.get(l).group
        const [x,z]=l.b.city.form.origin
        const tile=terrain.tiles.get('2_-3').mesh
        // Intersect vertical lines with the actual indexed terrain and slabs.
        function heights(mesh,u,v){
          const g=mesh.geometry,p=g.attributes.position,i=g.index.array,ys=[]
          for(let j=0;j<i.length;j+=3){
            const a=i[j],b=i[j+1],c=i[j+2],ax=p.getX(a),az=p.getZ(a)
            const dx=p.getX(b)-ax,dz=p.getZ(b)-az,ex=p.getX(c)-ax,ez=p.getZ(c)-az
            const det=dx*ez-dz*ex
            if(Math.abs(det)<1e-9)continue
            const s=((u-ax)*ez-(v-az)*ex)/det,t=((v-az)*dx-(u-ax)*dz)/det
            if(s>=-1e-6&&t>=-1e-6&&s+t<=1.000001)ys.push((1-s-t)*p.getY(a)+s*p.getY(b)+t*p.getY(c))
          }
          return ys
        }
        const terrainAt=(a,b)=>heights(tile,a,b).length>0
        for(const e of l.edges){
          const u=Math.sin(e.yaw),v=Math.cos(e.yaw)
          check(phys.walls.blocked(e.x,17,e.z,.04,1.7),'wall')
          check(terrainAt(e.x+.05*u,e.z+.05*v),'overcut')
          check(terrainAt(e.x-.05*u,e.z-.05*v)===missing,'inside edge')
          if(!missing){
            check(phys.walls.blocked(e.x-.12*u,15,e.z-.12*v,.04,1),'foundation')
            check(arch.viewCast(l,x,18,z,e.x+u,18,e.z+v)<1,'camera')
          }
        }
        check(terrainAt(x,z)===missing,'centre')
        if(missing){
          check(stock.length===4&&walls().length===4&&stock.every(w=>walls().includes(w)),'stock handles')
          check(group.children.length&&!group.children.some(o=>o.userData.shell)&&!qa.counts.cuts,'fallback')
        }else{
          check(walls().length===8&&!walls().some(w=>stock.includes(w)),'owner')
          check(Math.abs(qa.description.grade-16.923)<.002,'grade '+qa.description.grade)
          const parts=name=>group.children.filter(o=>o.name.endsWith('/'+name))
          for(const [name,y] of [['main',17.41],['basement',14.91],['roof',21.53]]){
            const meshes=parts(name)
            check(meshes.length===1&&Math.abs(Math.max(...heights(meshes[0],x,z))-y)<.02,name)
          }
          const g=parts('roof')[0].geometry
          check(g.index.count===18,'hip triangles')
          const normals=new Set(),p=g.attributes.position
          for(let i=0;i<p.count;i++){
            const n=g.attributes.normal
            normals.add([n.getX(i),n.getY(i),n.getZ(i)].map(a=>a.toFixed(3)).join())
            const a=p.getX(i)-x,b=p.getZ(i)-z,f=l.b.city.form
            const u=Math.abs(a*Math.cos(f.yaw)-b*Math.sin(f.yaw)),v=Math.abs(a*Math.sin(f.yaw)+b*Math.cos(f.yaw))
            const y=20.03+f.rise*Math.min((f.w/2-u)/f.hip,1-2*v/f.d)
            check(Math.abs(p.getY(i)-y)<.02&&u<=f.w/2+.47&&v<=f.d/2+.47,'roof fit')
          }
          check(normals.size===4,'planes '+[...normals])
          check(phys.shellFloor(x,z,15)===qa.description.basement&&phys.shellFloor(x,z,18)===qa.description.floor,'floor')
        }
        window.detach=()=>{
          arch.update(0,0,true)
          check(!arch.live.has(l)&&stock.every(w=>walls().includes(w))&&walls().length===4&&terrainAt(x,z),'release')
          qa.missing=false
        }
        return [qa.decision,qa.counts,walk.info()]
      },missing))
      for(const wide of [false,true]){
        await page.evaluate(()=>start())
        const name=(missing?'stock-':'')+(wide?'wide':'player')
        for(let frame=0;frame<=60;frame++){
          const draw=out&&(frame===0||frame===60||process.env.FFMPEG&&frame%3===0)
          await page.evaluate(({frame,wide,draw})=>{
            const {controls,chase}=walk
            if(frame===1)controls.keys.add('KeyD')
            if(frame===25)controls.keys.delete('KeyD')
            if(frame)walk.update(1/60)
            if(!draw)return
            chase.camera.fov=56;chase.camera.updateProjectionMatrix()
            if(wide){
              const t=frame/60
              chase.camera.position.set(629+22*t,31+8*t,-584-7*t)
              chase.camera.lookAt(646.35,18.83,-603.81)
            }
            walk.render()
          },{frame,wide,draw:!!draw})
          if(draw){
            const png=await page.screenshot()
            if(frame===0||frame===60)writeFileSync(join(out,name+(frame?'-end':'-start')+'.png'),png)
            writeFileSync(join(scratch,name+'-'+frame/3+'.png'),png)
          }
        }
        if(out&&process.env.FFMPEG)execFileSync(process.env.FFMPEG,['-loglevel','error','-y','-framerate','20','-i',name+'-%d.png','-frames:v','20','-c:v','libvpx-vp9','-threads','2','-speed','5','-crf','23','-b:v','0',resolve(out,name+'.webm')],{cwd:scratch})
        console.log(name,await page.evaluate(()=>walk.info()))
      }
      if(!missing&&out){
        await page.evaluate(()=>{
          const camera=walk.chase.camera.clone(),yaw=2.03873
          camera.position.set(646.35-8.6*Math.sin(yaw),18.2,-603.81-8.6*Math.cos(yaw))
          camera.lookAt(646.35,18.2,-603.81)
          camera.near=8.6
          camera.updateProjectionMatrix()
          walk.lens.draw(walk.renderer,walk.scene,camera)
        })
        await page.screenshot({path:join(out,'section.png')})
      }
      await page.evaluate(()=>detach())
      if(errors.length)throw Error(errors.join('\n'))
      await page.close()
    }
  }finally{
    try{await browser?.close()}finally{server.kill()}
  }
})
