import {isCatalog,catalogSource} from '../../../things/feature-modules/catalog.mjs'
// Run from the synchronized project root. All requests are served from memory or local files.
import {stripTypeScriptTypes} from 'node:module'
import {chromium} from 'playwright-core'
import {readFileSync,writeFileSync,existsSync,statSync,mkdirSync} from 'node:fs'
import {resolve,sep} from 'node:path'
import assert from 'node:assert/strict'
import {createCanvas,loadImage} from '@napi-rs/canvas'
const out=resolve(process.argv[2])
assert(!(out+sep).startsWith(process.cwd()+sep))
mkdirSync(out,{recursive:true})
const context=await chromium.launchPersistentContext(out+'/chrome',{channel:'chrome',headless:true,
  viewport:{width:1344,height:840},reducedMotion:'reduce',args:['--enable-unsafe-swiftshader','--disable-background-networking']})
try{
 const page=await context.newPage(),date='2026-07-24T16:55:00Z'
 page.on('pageerror',console.error)
 await page.route('**/*',async route=>{
   const url=new URL(route.request().url()),p=url.pathname
   if(url.origin!=='http://127.0.0.1')return route.abort()
   const send=(body,contentType='text/javascript')=>route.fulfill({body,contentType})
   if(p==='/')return send(readFileSync('index.html','utf8').replace('<head>','<head><script type="importmap">{"imports":{"three":"/three/build/three.module.js","three/addons/":"/three/examples/jsm/","three/":"/three/"}}</script>'),'text/html')
   if(p==='/main.css')return send(['main','conditions','handset'].map(f=>readFileSync('src/'+f+'.css','utf8')).join('\n'),'text/css')
   if(p==='/main.js')return send("import '/src/main.ts'")
   if(p.startsWith('/src/')&&p.endsWith('.ts'))return send(stripTypeScriptTypes((isCatalog(p)?catalogSource():readFileSync('.'+p,'utf8')).replace(/^import '[^']+\.css'/gm,''),{mode:'transform'}))
   if(p.startsWith('/three/'))return route.fulfill({path:'node_modules'+p})
   if(p==='/conditions')return route.fulfill({json:{clock:Date.parse(date),report:null,stale:true}})
   const font=p.match(/^\/assets\/(inter|barlow-condensed)-(\d+)\.woff2$/)
   const file=font?'node_modules/@fontsource/'+font[1]+'/files/'+font[1]+'-latin-'+font[2]+'-normal.woff2':p==='/'?'index.html':'public'+p
   return existsSync(file)&&statSync(file).isFile()?route.fulfill({path:file}):route.fulfill({status:404})
 })
 await page.clock.setFixedTime(new Date(date))
 await page.goto('http://127.0.0.1/?qa',{waitUntil:'commit'})
 await page.waitForFunction(()=>!!window.walk,null,{timeout:100000})
 await page.evaluate(async()=>{walk.freeze();walk.waterloo.set({minute:775,sky:'Overcast'});await walk.terrain.loadStart(132,-294,270)})
 const shots=[]
 for(const [name,u,v,turn,pitch,arm] of [
  ['stairs',-2.5,81.8,Math.PI,.39,5.1],['crossing',-2.3,91,0,.26,5.4],
  ['wall',-5.22,84.6,Math.PI-.04,.49,3.65],['signal',-.68,88.9,-.05,.46,3.75],
  ['landing',-2.35,84.2,Math.PI,.7,6.8]
 ]){
  const {image,...meta}=await page.evaluate(async({u,v,turn,pitch,arm})=>{
   const {plan,chase,terrain,go,render,renderer,info}=walk
   const {yaw,origin:[x,z]}=plan.engineering,c=Math.cos(yaw),s=Math.sin(yaw)
   const world=(u,v)=>[x+c*u+s*v,z-s*u+c*v]
   chase.distance=arm
   await go(...world(u,v),yaw+turn,pitch)
   await Promise.all(terrain.pending.values())
   render()
   const cam=chase.camera,canvas=renderer.domElement
   const points=[[-7.053,86.818],[1.132,86.36]].map(([a,b])=>{
     const [x,z]=world(a,b),q=cam.position.clone().set(x,6.317,z).project(cam)
     return [(1+q.x)*canvas.width/2,(1-q.y)*canvas.height/2]
   })
   return {image:canvas.toDataURL('image/jpeg',.96),camera:cam.position.toArray(),points,info:info()}
  },{u,v,turn,pitch,arm})
  console.log(name,meta.points,meta.info.blocked)
  const buf=Buffer.from(image.split(',')[1],'base64')
  writeFileSync(out+'/'+name+'.jpg',buf)
  shots.push({name,...meta})
 }
 writeFileSync(out+'/views.json',JSON.stringify(shots,null,2))
 const canvas=createCanvas(1344,2*462),g=canvas.getContext('2d')
 g.fillStyle='#102331';g.fillRect(0,0,1344,924)
 for(const [i,title] of ['From the stairs toward the tracks','From the crossing toward E5','Wall side  /  five generic hoops','Signal side  /  five generic hoops'].entries()){
   const x=i%2*672,y=Math.floor(i/2)*462
   g.drawImage(await loadImage(out+'/'+shots[i].name+'.jpg'),x,y+42,672,420)
   g.fillStyle='white';g.font='bold 21px Arial';g.fillText(title,x+14,y+29)
 }
 writeFileSync(out+'/approaches.jpg',canvas.toBuffer('image/jpeg',94))
 const walks=await page.evaluate(async()=>{
   const {controls,go,plan,phys,p,update}=walk
   const {origin:[x,z],yaw}=plan.engineering,c=Math.cos(yaw),s=Math.sin(yaw)
   const results=[]
   for(const u of [-5.35,-.18,-2.314])for(const dir of [1,-1]){
     const v=dir>0?82:92
     controls.clear()
     await go(x+c*u+s*v,z-s*u+c*v,yaw+(dir>0?Math.PI:0),.22)
     const trace=[]
     window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
     try{
       for(let i=0;i<230;i++){
         update(1/36)
         const a=(p.x-x)*c-(p.z-z)*s,b=(p.x-x)*s+(p.z-z)*c
         trace.push([a,b,p.y,phys.blocked(p.x,p.y+.14,p.z)])
         if((b-v)*dir>=10)break
       }
     }finally{window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))}
     results.push({u,v,dir,trace})
   }
   return results
 })
 writeFileSync(out+'/walks.json',JSON.stringify(walks))
 for(const {u,v,dir,trace} of walks){
   console.log('W',u,dir,trace.length,trace.at(-1))
   assert((trace.at(-1)[1]-v)*dir>=10&&trace.every(([a,,,blocked])=>Math.abs(a-u)<.01&&!blocked))
 }
}finally{await context.close()}
