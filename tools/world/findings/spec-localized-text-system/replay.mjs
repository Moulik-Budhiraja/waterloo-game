import {chromium} from 'playwright-core'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {pack} from '../../../things/world-streaming/pack.mjs'
import {catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Use the isolated build and the UI test fixture from tools/things/ui-framework/check.mjs.
import {build} from 'esbuild'
import {copyFileSync,cpSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {basename,dirname,extname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

async function withGame(out,run){
  const dir=mkdtempSync(resolve(out,'view-'))
  try{
    cpSync('public',dir,{recursive:true})
    pack(dir)
    for(const [face,wt] of [['inter',600],['inter',700],['barlow-condensed',700]]){
      copyFileSync('node_modules/@fontsource/'+face+'/files/'+face+'-latin-'+wt+'-normal.woff2',
        resolve(dir,'assets',face+'-'+wt+'.woff2'))
    }
    const result=await build({absWorkingDir:'/',entryPoints:['./src/main.ts'],bundle:true,minify:true,
      outdir:'/dist',write:false,target:['es2022','safari16'],format:'esm',plugins:[{name:'probe-ui',setup(b){
        b.onLoad({filter:/feature-modules\/catalog\.ts$/},()=>({
          contents:"import probe from '../../../tools/things/ui-framework/fixture.mjs'\n"+
            catalogSource().replace('return [','return [probe,'),
          loader:'ts',resolveDir:resolve('src/things/feature-modules')
        }))
      }},{
        name:'game-files',
        setup(builder){
          builder.onResolve({filter:/.*/},({path,importer})=>{
            if(path.startsWith('/assets/'))return {path,external:true}
            const file=path.startsWith('.')?resolve(importer?dirname(importer):process.cwd(),path)
              :fileURLToPath(import.meta.resolve(path))
            return {path:file,namespace:'game'}
          })
          builder.onLoad({filter:/.*/,namespace:'game'},({path})=>({
            contents:readFileSync(path),loader:path.endsWith('.mjs')?'js':extname(path).slice(1)
          }))
        }
      }]})
    for(const file of result.outputFiles)writeFileSync(resolve(dir,basename(file.path)),file.contents)
    writeFileSync(resolve(dir,'index.html'),readFileSync('index.html','utf8').replaceAll('__BUILD__','replay'))
    return await run(dir)
  }finally{rmSync(dir,{recursive:true,force:true})}
}

// Run on the pre-localization game. Keep the 25 Hz scripted timelines outside source.
const out=resolve(process.argv[2])
assert(!out.startsWith(process.cwd()+'/')&&out!==process.cwd(),'Keep output outside source')
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{
    env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try{
    const [line]=await once(server.stdout,'data')
    browser=await chromium.launch({channel:'chrome',args:['--disable-partial-raster','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
    for(const [width,height,touch] of [[960,540,false],[320,480,true]]){
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1,hasTouch:touch,isMobile:touch})
      const errors=[]
      page.on('console',m=>{if(m.type()==='error'){console.error(m.text());errors.push(m.text())}})
      page.on('pageerror',e=>{console.error(e);errors.push(String(e))})
      const epoch=Date.parse('2026-12-19T17:00:00Z')
      await page.route('**/conditions',r=>r.fulfill({json:{clock:epoch,report:null}}))
      await page.route('**/core.js',r=>r.fulfill({path:resolve('node_modules/three/build/three.core.js'),contentType:'text/javascript'}))
      await page.addInitScript(t=>{
        let s=12345
        Math.random=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296)
        window.__take=true
        window.at=t
        Date.now=()=>window.at
        if(!localStorage.getItem('waterloo.atmosphere.v1'))localStorage.setItem('waterloo.atmosphere.v1',JSON.stringify({sky:'Clear',minute:720}))
        Object.defineProperty(window,'walk',{configurable:true,set(w){w.freeze();Object.defineProperty(window,'walk',{value:w})}})
      },epoch)
      await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
      await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready')&&getComputedStyle(document.querySelector('#loading')).opacity==='0',null,{timeout:90000})
      await page.waitForFunction(()=>walk.things.ready&&walk.ui&&window.fixture)
      await page.evaluate(()=>document.fonts.ready)
      for(const wide of [false,true]){
        const pose=async library=>page.evaluate(async([library,wide])=>{
          const w=walk,c=w.chase.camera,p=w.p
          c.fov=56;c.updateProjectionMatrix()
          await w.go(57.8,58.1,1.438,.084)
          if(library){
            const l=w.plan.layouts.find(l=>l.b.ref==='LIB')
            await w.go(...l.origin,0)
            const r=w.rooms.load(l);w.rooms.enter(r)
            p.teleport(r.lift.x,r.y,r.lift.z,r.lift.angle);w.chase.place(r.lift.angle,.063)
            await r.ready;w.update(0,true)
          }
          if(wide){
            c.position.lerp({x:p.x,y:p.y+1.4,z:p.z},.2);c.position.y+=.35
            c.fov=76;c.updateProjectionMatrix();c.lookAt(p.x,p.y+1.2,p.z);c.updateMatrixWorld()
          }
          w.render()
          w.ui.resetTrace()
        },[library,wide])
        const rows=[],side=wide?'wide':'normal',film=[]
        const sample=async(name)=>{
          const row=await page.evaluate(async()=>{
            const w=walk,q=s=>document.querySelector(s),v=s=>q(s)?.innerText,all=s=>[...document.querySelectorAll(s)].map(n=>n.textContent)
            await w.streaming.drain()
            const read=()=>{w.render();const {calls,triangles,textures}=w.info();return [calls,triangles,textures]}
            const a=read(),b=read();fixture.hide(true);const h=read();fixture.hide(false);const d=read()
            const {x,y,z,arm,yaw,pitch,inside}=w.info(),{owner,page,focus}=w.ui.read()
            return {x,y,z,arm,yaw,pitch,inside,eye:w.chase.camera.position.toArray(),level:w.rooms.active?.level,minute:w.waterloo.value.minute,sky:w.waterloo.value.sky,
            a,b,h,d,owner,page,focus,title:q('h1').textContent,prompt:v('#act'),stops:all('#stops button'),phone:v('#phonePanel')?.slice(0,250),rows:all('nav button').length,pins:all('#chart button').length,
            summary:v('#summary'),clock:v('#wallTime output'),skies:all('#skies button'),range:q('#timeOfDay').getAttribute('aria-valuetext'),dialog:q('.ui-menu')?.getAttribute('aria-label'),heading:v('.ui-menu strong'),
            label:v('.ui-menu [data-control="pay"]'),reason:q('.ui-menu [data-control="pay"]')?.title}
          })
          const i=rows.length
          rows.push({i,name,...row})
          console.log(width,side,i,name,row.owner,row.page,row.title,row.clock,row.dialog,row.heading,row.b)
          film.push(await page.screenshot({type:'jpeg',quality:87}))
        }
        const press=k=>page.keyboard.press(k)
        const time=()=>page.evaluate(ms=>{window.at=Date.parse('2026-12-19T17:00:00Z')+ms;walk.ui.seek(ms)},rows.length*40)
        const quad=async()=>{await page.evaluate(()=>walk.waterloo.set({sky:'Clear',minute:720}));await pose(false)}
        await quad();await time();await sample('play')
        await time();await page.keyboard.down('m');await sample('map')
        await time();await page.keyboard.up('m');await sample('map up')
        const r=await page.locator('#conditions').boundingBox()
        await page.mouse.move(r.x+r.width/2,r.y+r.height/2)
        await time();await page.mouse.down();await sample('down')
        await time();await sample('hold')
        await time();await page.mouse.up();await sample('weather')
        await page.focus('#timeOfDay');await time();await press('ArrowRight');await sample('721')
        await time();await press('Escape');await sample('back')
        await quad();await page.emulateMedia({reducedMotion:'reduce'})
        await time();await press('p');await sample('phone')
        await time();await press('2');await sample('wallet')
        await time();await press('Escape');await sample('closed')
        await time();await page.evaluate(()=>{const ui=fixture.ui
          window.removeProbe=ui.register('probe-ui',{id:'text',title:'Wallet',kind:'menu',slot:'menu',capture:'blocking'})
          window.probeText=revision=>ui.present('probe-ui','text',{revision,title:'Wallet',text:'Balance',items:[{id:'pay',label:'Pay',detail:'Amount',disabled:'Unavailable'}]})
          probeText(1)
        });await sample('original')
        await time();await page.evaluate(()=>{window.drop=fixture.ui.bind('text',s=>({Wallet:'Portefeuille',Pay:'Payer',Balance:'Solde',Amount:'Montant',Unavailable:'Indisponible'})[s])});await sample('bound')
        await time();await page.evaluate(()=>probeText(2));await sample('new revision')
        await time();await page.evaluate(()=>{removeProbe();drop()});await sample('unmount')
        await time();await pose(true);await sample('lift')
        await time();await page.keyboard.down('e');await sample('picker')
        await time();await page.keyboard.up('e');await sample('picker up')
        await time();await press('Escape');await sample('lift back')
        await time();await quad();await sample('return')
        writeFileSync(resolve(out,width+'-'+side+'.mjpeg'),Buffer.concat(film))
        writeFileSync(resolve(out,width+'-'+side+'.json'),JSON.stringify(rows,null,2))
        assert.equal(rows[0].title,'Arts Quad')
        assert.equal(rows[1].rows,10)
        assert.equal(rows[1].pins,10)
        assert.equal(rows[4].page,'map')
        assert.equal(rows[5].page,'weather')
        assert.equal(rows[5].skies.length,6)
        assert.equal(rows[5].clock,'12:00 PM')
        assert.equal(rows[6].range,'12:01 PM')
        assert.match(rows[9].phone,/Wallet/i)
        assert.equal(rows[16].stops.length,8)
        assert.equal(rows[12].heading,'Wallet')
        assert.equal(rows[13].heading,'Portefeuille')
        assert.equal(rows[13].dialog,'Wallet')
        assert.equal(rows[13].label,'Payer Amount')
        assert.equal(rows[13].reason,'Unavailable')
        assert.equal(rows[15].level,2)
        assert.equal(rows[16].focus,'2')
        assert.equal(rows.length,20)
        for(const row of rows){
          assert.deepEqual(row.a,row.b)
          assert.deepEqual(row.b,row.h)
          assert.deepEqual(row.h,row.d)
        }
        assert.equal(rows[19].title,'Arts Quad')
      }
      console.log(await page.evaluate(()=>[navigator.userAgent,...['en-CA','fr-CA'].map(l=>[l,new Intl.NumberFormat(l).format(12345.67),new Intl.NumberFormat(l,{style:'currency',currency:'CAD'}).format(-1234.56),new Intl.DateTimeFormat(l,{dateStyle:'long',timeZone:'America/Toronto'}).format(Date.parse('2026-12-20T04:59:00Z')),[0,1,1.5,2,1000000].map(n=>new Intl.PluralRules(l).select(n))])]))
      await page.close()
      assert.deepEqual(errors,[])
    }
  }finally{try{await browser?.close()}finally{server.kill()}}
})
