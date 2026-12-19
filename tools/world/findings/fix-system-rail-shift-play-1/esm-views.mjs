import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {existsSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {readFileSync} from 'node:fs'
const delayed=process.argv.includes('delay'),live=process.argv.includes('live')
const extra=delayed?480:0
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
try{
 const page=await browser.newPage({viewport:{width:1180,height:720},hasTouch:true})
 page.on('pageerror',e=>console.log(e.message))
 page.on('console',e=>{if(e.type()==='error'||e.text().startsWith('emergency'))console.log(e.text())})
 await page.route('**/*',r=>{
 const u=new URL(r.request().url())
 if(u.hostname!=='127.0.0.1')return r.abort()
 const f=u.pathname.slice(1)
 if(!f)return r.fulfill({contentType:'text/html',body:readFileSync('index.html','utf8').replace('<head>','<head><script type="importmap">'+JSON.stringify({imports:{three:'/node_modules/three/build/three.module.js','three/addons/':'/node_modules/three/examples/jsm/','three/':'/node_modules/three/'}})+'</script>')})
 if(f.endsWith('.ts')||f==='main.js'){
 const body=stripTypeScriptTypes((isCatalog(f)?catalogSource():readFileSync('src/'+(f==='main.js'?'main.ts':f),'utf8')).replace(/import '.+?\.css'/g,''),{mode:'transform'})
 return r.fulfill({contentType:'text/javascript',body})
 }
 let path=resolve(f==='main.css'?'src/main.css':f.startsWith('assets/')||f==='mark.svg'||f==='cycles.glb'?'public/'+f:f)
 if(!existsSync(path)&&f.endsWith('woff2'))path=resolve('node_modules/@fontsource/'+(f.includes('inter')?'inter':'barlow-condensed')+'/files/'+f.split('/')[1].replace(/-(\d+).woff2/,'-latin-$1-normal.woff2'))
 if(!existsSync(path)){console.log('missing',f);return r.abort()}
 return r.fulfill({path})
 })
 await page.goto('http://127.0.0.1/?qa&ion='+(delayed?'delay':''),{timeout:180000})
 await page.waitForFunction(()=>window.walk!==undefined,null,{timeout:180000})
 await page.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:620})})
 await page.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
 const shot=async(name,x,z,yaw,pitch=.18)=>{
 console.log(name,await page.evaluate(async([x,z,yaw,pitch])=>{if(x)await walk.go(x,z,yaw,pitch);walk.render();return [walk.info(),walk.transit.trains.map(t=>[t.state,t.boarded])]},[x,z,yaw,pitch]))
 await page.screenshot({path:'../run-'+(delayed?'late-':'')+name+'.jpg',quality:92})
 }
 await page.evaluate(()=>{for(let i=0;i<360;i++)walk.transit.tick(.05,walk.p,walk.chase);walk.update(0,true)})
 const capture=async(name,x,y,z,u,h,v)=>{
 await page.evaluate(async([x,y,z,u,h,v])=>{
 await walk.go(u,v,0);const c=walk.chase.camera;c.position.set(x,y,z);c.lookAt(u,h,v);walk.render()
 },[x,y,z,u,h,v])
 await page.screenshot({path:'../run-'+name+'.jpg',quality:94})
 }
 await capture('plan',119.4,29,-286.81,119.4,5.6,-286.8)
 await capture('south',112,7.25,-294,117,5.6,-287)
 await capture('north',129,7.25,-282,121,5.6,-290)

 await capture('context',107,16,-302,119,5.6,-286)
 await capture('back',131,14,-273,119,5.6,-286)
 await capture('uw',89,24,-333,91,5.6,-326)
 await capture('engineer',163,24,-242,165,5.5,-235)
 await capture('corridor',118,86,-287,119,5.6,-286)
 await capture('east',110.6,7.24,-281.5,126,5.61,-289.5)
 await capture('west',129,7.24,-291,113,5.61,-283)
 await capture('joint',111.7,7.15,-292.2,115.6,5.65,-288)
 await capture('bend',145,7,-262,148,5.5,-258)
 await capture('nextclose',160,7,-239,164.8,5.5,-234.7)
 await capture('nextreverse',170,7,-230,164.8,5.5,-234.7)
 await capture('route',130,115,-279,130,5.6,-278.9)
 await shot('play',113,-283,-2.06,.34)
 for(const dir of [1,-1]){
 const result=await page.evaluate(async dir=>{
 const {origin:[x,z],yaw:a}=walk.plan.engineering
 const c=Math.cos(a),s=Math.sin(a),u=-2.314,v=101-dir*10
 const {p,phys}=walk
 const heading=a+(dir===1?Math.PI:0)
 await walk.go(x+c*u+s*v,z-s*u+c*v,heading)
 for(let i=0;i<1100;i++){
 p.tick(.0125,{forward:1,right:0,run:false,jump:false},heading,phys)
 const d=(p.x-x)*s+(p.z-z)*c
 if((d-101)*dir>=10)return d
 }
 throw Error('blocked '+p.x+' '+p.z)
 },dir)
 console.log('crossed',dir,result)
 }
}finally{await browser.close()}
