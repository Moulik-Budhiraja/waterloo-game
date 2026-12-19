import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Run from the source root with a scratch output directory outside source.
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import fs,{realpathSync} from 'node:fs'
import {dirname,join,sep} from 'node:path'
import {chromium} from 'playwright-core'
import {stripTypeScriptTypes} from 'node:module'
import {execFileSync} from 'node:child_process'
// Use the source modules for the baseline, keeping the game's real assets and QA entry.
async function withModules(parent,run){
 const root=fs.mkdtempSync(join(parent,'ground-view-'))
 try{
   const dist=join(root,'dist')
   execFileSync('/bin/cp',['-cRp','public',dist])
   for(const [face,wt] of [['inter',600],['inter',700],['barlow-condensed',700]]){
     fs.copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2',dist+'/assets/'+face+'-'+wt+'.woff2')
   }
   fs.symlinkSync(realpathSync('node_modules/three'),dist+'/three')
   const map={imports:{three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/','three/examples/':'/three/examples/'}}
   fs.writeFileSync(dist+'/index.html',fs.readFileSync('index.html','utf8').replace('<head>','<head><script type="importmap">'+JSON.stringify(map)+'</script>'))
   fs.writeFileSync(dist+'/main.css',['handset','conditions','main'].map(file=>fs.readFileSync('src/'+file+'.css','utf8')).join('\n'))
   for(const file of fs.readdirSync('src',{recursive:true}).filter(f=>f.endsWith('.ts')&&!f.endsWith('.d.ts'))){
     const js=stripTypeScriptTypes((isCatalog(file)?catalogSource():fs.readFileSync('src/'+file,'utf8')),{mode:'transform'}).replace(/import ['"].+\.css['"];?/g,'').replaceAll(".ts'",".js'").replaceAll('.ts"', '.js"')
     fs.mkdirSync(dirname(join(dist,file)),{recursive:true})
     fs.writeFileSync(dist+'/'+file.replace(/\.ts$/,'.js'),js)
   }
   await run(dist)
 }finally{fs.rmSync(root,{recursive:true,force:true})}
}

const out=realpathSync(process.argv[2])
if((out+sep).startsWith(realpathSync('.')+sep))throw Error('Use an external output directory')
const epoch=Date.parse('2026-10-06T17:00:00Z')
await withModules(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']})
  let browser
  try {
    const url=(await Promise.race([once(server.stdout,'data'),once(server,'exit').then(()=>{throw Error('Server stopped')})]))[0].toString().match(/http:.+\//)[0]
    browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu','--use-angle=metal']})
    const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1})
    const errors=[]
    page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
    await page.clock.setFixedTime(new Date(epoch))
    await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
    await page.addInitScript(()=>{let s=713;Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)})
    await page.goto(url+'?qa',{timeout:90000})
    await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
    for(const [name,pose,up] of [
      ['Path',[57.8,58.1,1.438,.35],0],['Quad',[57.8,58.1,1.438,.35],30],
      ['Curb',[78.829,-300,-Math.PI/2,.48],0],['Ring',[78.829,-300,-Math.PI/2,.48],30],
      ['Flight',[57.8,58.1,1.438,.35],150]
    ]){
      const result=await page.evaluate(async({pose,up})=>{
        const w=walk,t=w.terrain,c=w.chase.camera
        w.freeze()
        w.waterloo.set({sky:'Clear',minute:780})
        if(!await w.go(...pose))throw Error('Destination rejected')
        w.update(0,true)
        await Promise.all([...t.pending.values()])
        const {x,y,z}=w.p
        if(Math.hypot(x-pose[0],z-pose[1])>.001)throw Error('Moved')
        if(up){c.position.set(x,y+up,z+up/2);c.lookAt(x,y,z);w.gfx.sky.position.copy(c.position)}
        const gl=w.renderer.getContext(),buf=new Uint8Array(4),durations=[]
        for(let k=0;k<25;k++){
          const a=performance.now()
          w.render()
          gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,buf)
          if(k>=5)durations.push(performance.now()-a)
        }
        durations.sort((a,b)=>a-b)
        const points=[[x,z],[79.829,-300],[80.829,-300]].map(([u,v])=>[u,v,t.ground.at(u,v),w.phys.height(u,v),t.ground.surface(u,v)])
        return {info:w.info(),points,eye:c.position.toArray(),fov:c.fov,tiles:t.tiles.size,median:durations[9],p95:durations[18],durations}
      },{pose,up})
      console.log(name,JSON.stringify(result))
      await page.screenshot({path:join(out,name+'.png')})
    }
    for(const [x,code] of [[78.829,'KeyW'],[80.829,'KeyS']]){
      const walkResult=await page.evaluate(async({x,code})=>{
        const w=walk
        if(!await w.go(x,-300,-Math.PI/2,.48))throw Error('Curb start rejected')
        w.update(0,true)
        const start=w.info()
        let air=0,peak=0
        window.dispatchEvent(new KeyboardEvent('keydown',{code}))
        try{
          for(let i=0;i<120;i++){
            if(i===90)window.dispatchEvent(new KeyboardEvent('keyup',{code}))
            w.update(1/60)
            if(!w.p.grounded)air++
            peak=Math.max(peak,w.p.y-w.terrain.ground.at(w.p.x,w.p.z))
          }
        }finally{window.dispatchEvent(new KeyboardEvent('keyup',{code}))}
        w.render()
        return {start,end:w.info(),peak,air}
      },{x,code})
      console.log(code,JSON.stringify(walkResult))
      if(walkResult.air||Math.abs(walkResult.end.x-x)<2)throw Error('Failed to cross curb')
      await page.screenshot({path:join(out,code+'.png')})
    }
    await page.evaluate(async()=>{await walk.go(57.8,58.1,1.438,.35);walk.update(0,true)})
    console.log('tile cycle',await page.evaluate(async()=>{
      const t=walk.terrain
      for(const k of [...t.all].sort())await t.load(...k.split('_').map(Number))
      const all=t.tiles.size
      for(let i=0;i<5;i++)t.update(walk.p.x,walk.p.z)
      return [all,t.tiles.size]
    }))
    if(errors.length)throw Error(errors.join('\n'))
  }finally{try{await browser?.close()}finally{server.kill('SIGTERM')}}
})
