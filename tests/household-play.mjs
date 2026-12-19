import {catalogPlugin} from '../tools/things/feature-modules/catalog.mjs'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
import {existsSync,createReadStream} from 'node:fs'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
const output=(process.env.SHOTS||'..')+'/'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve,dirname,extname} from 'node:path'
const bundle=await build({absWorkingDir:'/',entryPoints:['src/main.ts'],bundle:true,write:false,outdir:'/out',target:'es2022',format:'esm',plugins:[catalogPlugin(),{name:'local',setup(b){
 b.onResolve({filter:/.*/},a=>a.path.startsWith('/assets/')?{path:a.path,external:true}:{namespace:'local',path:a.path.startsWith('three')?resolve('node_modules',a.path==='three'?'three/build/three.module.js':a.path.replace('three/addons/','three/examples/jsm/')):resolve(a.importer?dirname(a.importer):process.cwd(),a.path)})
 b.onLoad({filter:/.*/,namespace:'local'},a=>({contents:readFileSync(a.path),loader:extname(a.path).slice(1)}))
}}]})
mkdirSync(output+'build',{recursive:true})
for(const f of bundle.outputFiles)writeFileSync(output+'build/'+f.path.split('/').pop(),f.contents)
const source=process.env.S||process.cwd()
const server=createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost').pathname; if(!(u.startsWith('/assets/')||['/','/conditions','/mark.svg','/main.js','/main.css'].includes(u))||u.includes('..')){res.writeHead(404);return res.end()}
 if(u==='/conditions'){res.setHeader('Content-Type','application/json');return res.end('{"report":null}')}
 let file=u==='/'?'index.html':u.startsWith('/main.')?output+'build'+u:existsSync('public'+u)?'public'+u:source+'/public'+u
 if(u.endsWith('woff2')){
 const [f,w]=u.slice(8,-6).match(/(.+)-(\d+)/).slice(1)
 file='node_modules/@fontsource/'+f+'/files/'+f+'-latin-'+w+'-normal.woff2'
 }
 if(!existsSync(file)){console.log('missing',u);res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',({js:'text/javascript',css:'text/css',html:'text/html',json:'application/json',webp:'image/webp',woff2:'font/woff2'})[file.split('.').pop()]||'application/octet-stream')
 createReadStream(file).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let browser
try{
browser=await chromium.launch({channel:'chrome',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--mute-audio']})
const page=await browser.newPage({viewport:{width:1152,height:720},hasTouch:true})
await page.route('**/*',route=>['localhost','127.0.0.1'].includes(new URL(route.request().url()).hostname)?route.continue():route.abort())
page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
await page.clock.setFixedTime(new Date('2026-09-17T17:03:00-04:00'))
const ready=async()=>{
 await page.waitForFunction(()=>window.walk,null,{timeout:65000})
 await page.evaluate(()=>walk.freeze())
 await page.waitForFunction(()=>getComputedStyle(document.querySelector("#loading")).opacity==="0")
}
await page.goto('http://127.0.0.1:'+server.address().port+'/?qa')
await ready()
const go=(x,z,yaw,pitch=.15)=>page.evaluate(args=>walk.go(...args),[x,z,yaw,pitch])
const shot=async name=>{
 console.log(name,await page.evaluate(()=>[walk.homes.s.phase,walk.homes.offer(),walk.info().blocked,walk.homes.s.next]))
 await page.screenshot({path:output+name+'.jpg',quality:94})
}
const route=[[462.8,-689.15],[458.44,-686.81],[439.97,-719.18],[436.8,-725],[430,-737],[439.56,-741.34],[440.7,-738.36]]
const walkTo=async q=>page.evaluate(([x,z])=>{
 const {p,phys,homes,waterloo,traffic,transit,crowd}=walk
 for(let i=0;i<4000;i++){
  const d=Math.hypot(x-p.x,z-p.z)
  if(d<.045){p.vx=p.vz=0;return [p.x,p.z,homes.s.next]}
  p.tick(1/90,{right:0,forward:1,run:false,jump:false},Math.atan2(p.x-x,p.z-z),phys)
  if(i%6===0){
    homes.update(waterloo.value,6/90,false)
    traffic.tick(6/90,p,transit,[...crowd.selected,...homes.walkers])
  }
  if(phys.blocked(p.x,p.y+.15,p.z,.26,1.6))throw Error('blocked '+[p.x,p.z])
 }
 throw Error('stuck '+[p.x,p.z,x,z])
},q)
const view=async(yaw,pitch=.17,distance=3)=>page.evaluate(([a,b,d])=>{
 walk.chase.distance=d;walk.chase.place(a,b);walk.update(0,true);walk.render()
},[yaw,pitch,distance])
const press=async(touch=false)=>{
 if(touch)await page.tap('#act');else await page.keyboard.press('e')
 await page.evaluate(()=>walk.step(.016))
}
const phase=async expected=>assert.equal(await page.evaluate(()=>walk.homes.s.phase),expected)
await go(461.62,-688.55,-.32)
await view(-.32,.17,2.7)
await page.waitForFunction(()=>getComputedStyle(document.querySelector('#loading')).opacity==='0')
const feet=async id=>{
const result=await page.evaluate(()=>{
const {homes,avatar,renderer,scene,chase,p,phys}=walk
const c=chase.camera
const b=homes.books
const v=b.position.clone()
const hits={}
avatar.model.traverse(m=>{
 if(!m.isSkinnedMesh)return
 m.skeleton.update()
 for(let i=0;i<m.geometry.attributes.position.count;i++){
 const bone=m.skeleton.bones[m.geometry.attributes.skinIndex.getX(i)].name
 m.getVertexPosition(i,v);m.localToWorld(v);b.worldToLocal(v)
 const sep=Math.max(Math.abs(v.x)-.212,v.y-.194,-v.y,Math.abs(v.z)-.1435)
 if(sep<0){const h=hits[bone]??={n:0,depth:0};h.n++;h.depth=Math.max(h.depth,-sep)}
 }
})
const q=b.position.clone()
c.position.copy(q.clone().add(v.set(-1.2,.87,.53)));c.lookAt(q.add(v.set(0,.2,0)));renderer.render(scene,c)
return {hits,p:[p.x,p.z],books:b.position,blocked:phys.blocked(p.x,p.y+.15,p.z,.26,1.6)}
})
console.log(id,result)
assert.deepEqual(result.hits,{})
assert(!result.blocked)
await page.screenshot({path:output+id+'.jpg',quality:95})
assert(await page.evaluate(()=>{
 const {phys,p,homes}=walk,b=homes.books.position
 if(!phys.blocked(b.x,b.y+.15,b.z,.26,1.6))return false
 // Drive into the new position too, from every angle.
 for(let i=0;i<16;i++){
  const dx=Math.cos(i*Math.PI/8),dz=Math.sin(i*Math.PI/8)
  let x=b.x+dx,z=b.z+dz
  for(let j=0;j<40;j++){
   ;[x,z]=phys.move(x,z,phys.height(x,z),-.04*dx,-.04*dz)
   if(Math.hypot(x-b.x,z-b.z)<.75)return false
  }
 }
 return true
}))
}

await shot('clean-offer')
await walkTo([463.18,-689.15])
await page.evaluate(()=>{for(let i=0;i<40;i++)walk.update(1/60);walk.render()})
await view(1.65,.43,2.7)
await shot('pickup-standing')
await feet('pickup-legs')
await go(461.62,-688.55,-.32)
await view(-.32,.17,2.7)
await shot('demo')
await view(-1.14,.21,4.5)
await shot('entrance')
await page.evaluate(()=>{
 const {chase,renderer,scene}=walk,c=chase.camera
 c.position.set(433.0,15.2,-673.98);c.lookAt(464.13,20.4,-689.85);renderer.render(scene,c)
})
await shot('front')
await view(-1.73,.42,3.1)
await shot('sidewalk')
await view(-.32,.17,2.7)
assert(await page.evaluate(()=>{
 const {homes,waterloo}=walk
 const rev=homes.s.revision
 homes.update({...waterloo.value,minute:1042},.1,true)
 const ok=homes.s.revision===rev&&!homes.offer()
 homes.update(waterloo.value,0,false)
 return ok
}))
const choice=async(n,touch=false)=>{
 if(touch)await page.locator('#phonePanel div button').nth(n-1).tap()
 else await page.keyboard.press(String(n))
 await page.evaluate(()=>walk.step(.016))
}
const agree=async(touch=false)=>{
 assert.equal(await page.evaluate(()=>walk.homes.offer()[0]),'hello')
 await press(touch);await phase('offered')
 assert(!await page.locator('#phonePanel').innerText().then(t=>t.includes('books')))
 await choice(1,touch);await phase('offered')
 assert.match(await page.locator('#phonePanel').innerText(),/missed our pickup/)
 await shot(touch?'request-touch':'request')
 await choice(1,touch);await phase('agreed')
 assert.equal(await page.evaluate(()=>walk.homes.s.inventory.books),'p0003')
 await press();await phase('agreed')
 await page.keyboard.press('Escape')
 await walkTo([462.51,-690.17])
 await view(-1.57,.34,3.2)
 await shot('ready')
}
const transfer=async(k,touch=false)=>{
 assert.equal(await page.evaluate(()=>walk.homes.offer()?.[0]),k)
 await press(touch)
 assert(await page.evaluate(()=>walk.homes.busy))
 for(let j=0;j<4;j++){
 const delta=await page.evaluate(()=>{
   const {homes}=walk,b=homes.books,v=b.getWorldPosition(b.position.clone())
   let max=0
   for(let i=0;i<27;i++){
    walk.update(1/60)
    const next=b.getWorldPosition(v.clone())
    max=Math.max(max,v.distanceTo(next));v.copy(next)
   }
   walk.render()
   return max
 })
 console.log(k,j,delta)
 assert(delta<.11)
 await shot(k+(touch?'-touch':'')+j)
 if(k==='pickup'&&j<4){
 console.log('bones',await page.evaluate(()=>{
   const {avatar:a,homes,chase,scene,renderer}=walk,c=chase.camera
   const v=a.group.position.clone(),b=homes.books
   c.position.copy(a.group.localToWorld(v.set(1.75,.94,.72)))
   c.lookAt(a.group.localToWorld(v.set(0,.83,-.35)))
   renderer.render(scene,c)
   return Object.fromEntries(['Hips','Spine','Chest','ArmL','ForeL','HandL','FootL','box'].map(key=>[key,a.group.worldToLocal((key==='box'?b:a.bones[key]).getWorldPosition(v)).toArray().map(x=>+x.toFixed(3))]))
 }))
 await shot((touch?'touch-side':'side')+j)
 if(j===2){
 await page.evaluate(()=>{
  const {avatar:a,chase,renderer,scene}=walk,c=chase.camera,v=a.group.position.clone()
  c.position.copy(a.group.localToWorld(v.set(-.92,1.25,.82)))
  c.lookAt(a.group.localToWorld(v.set(.15,.8,-.55)))
  renderer.render(scene,c)
 })
 await shot(touch?'lift-touch':'lift-detail')
 }
 }
 }
 assert(!await page.evaluate(()=>walk.homes.busy))
}
await agree()
await press()
await page.evaluate(()=>{for(let i=0;i<12;i++)walk.update(.05);walk.homes.save()})
await phase('agreed')
await page.reload();await ready()
await phase('agreed')
await go(462.51,-690.17,-1.57,.34)
assert.equal(await page.evaluate(()=>walk.homes.s.inventory.books),'p0003')
await transfer('pickup')
await phase('carrying')
assert(await page.evaluate(()=>walk.homes.s.ground===null))
await view(-.15,.21,3.3)
await shot('carry')
const side=async (id,person)=> {
const grip=await page.evaluate(key=>{
 const {homes,avatar,renderer,scene,lens}=walk,actor=key==='player'?avatar:homes.actors[0]
 const c=scene.children.find(x=>x.isPerspectiveCamera)||walk.chase.camera
 const b=homes.books
 const v=b.position.clone()
 const data={}
 actor.model.traverse(m=>{
  if(!m.isSkinnedMesh)return
  m.skeleton.update()
  for(let i=0;i<m.geometry.attributes.position.count;i++){
   const bone=m.skeleton.bones[m.geometry.attributes.skinIndex.getX(i)].name
   if(!/Hand|Fore|Arm/.test(bone))continue
   m.getVertexPosition(i,v);m.localToWorld(v);b.worldToLocal(v)
   const d=data[bone]??={min:1,hits:0,max:0}
   const sep=Math.max(Math.abs(v.x)-.212,v.y-.194,-v.y,Math.abs(v.z)-.1435)
   d.min=Math.min(d.min,sep);d.hits+=+(sep<0);d.max=Math.max(d.max,-v.z)
  }
 })
 return {data,cam:!!c,heading:actor.group.rotation.y}
},person)
console.log(id,grip)
for(const [bone,d] of Object.entries(grip.data)){
 assert.equal(d.hits,0,bone)
 if(bone.startsWith('Hand'))assert(d.min<.009,bone)
}
assert.equal(hands(grip),2)
function hands(g){return Object.keys(g.data).filter(k=>k.startsWith('Hand')).length}
await page.evaluate(key=>{
 const {scene,renderer,homes,avatar,chase}=walk,actor=key==='player'?avatar:homes.actors[0]
 const c=scene.children.find(x=>x.isPerspectiveCamera)||chase.camera
 if(!c)return
 const q=actor.group.localToWorld(actor.group.position.clone().set(-.7,1.31,-.96))
 c.position.copy(q);c.lookAt(actor.group.localToWorld(q.set(0,1.19,-.23)));renderer.render(scene,c)
},person)
await page.screenshot({path:output+id+'.jpg',quality:94})
await page.evaluate(()=>{walk.update(0,true);walk.render()})
}
await side('hold','player')
for(const q of route.slice(1,3))console.log(await walkTo(q))
await page.evaluate(()=>walk.homes.save())
await page.reload();await ready()
await phase('carrying')
for(const q of route.slice(3,6))console.log(await walkTo(q))
await view(-1.55,.23,6.2)
await shot('approach')
console.log(await walkTo([440.17,-738.2]))
await view(-1.75,.25,3.6)
await shot('porch')
const checkpoint=await page.evaluate(()=>JSON.stringify(walk.homes.s))
await press();await phase('carrying')
await walkTo([440.78,-738.74])
await view(-1.57,.3,3.5)
await transfer('drop',true)
await phase('delivered')
await shot('drop-close')
await page.evaluate(()=>{for(let i=0;i<30;i++)walk.update(1/60);walk.render()})

await view(-1.75,.35,3.15)
await shot('delivery-standing')
await view(-1.13,.23,5)
await shot('porch-wide')
await view(-2.42,.25,5.4)
await shot('porch-reverse')
await view(-2.35,.18,6.5)
await shot('context')
await feet('delivery-legs')
await walkTo([439.56,-741.34])
await walkTo([440.17,-738.2])
await page.evaluate(()=>{for(let i=0;i<35;i++)walk.update(1/60);walk.render()})
await view(-1.75,.38,3)
await shot('return-standing')
await feet('return-legs')
const savedSpot=await page.evaluate(()=>walk.homes.s.ground)
await page.reload();await ready()
await go(440.17,-738.2,-1.75)
assert.deepEqual(await page.evaluate(()=>walk.homes.s.ground),savedSpot)
await feet('reloaded')
// Reuse the completed walk to try a drop directly on the preferred landing spot.
await page.evaluate(raw=>{
 Object.assign(walk.homes.s,JSON.parse(raw))
 walk.update(0,true)
},checkpoint)
await walkTo([439.43,-739.4])
await view(-1.55,.36,3.8)
await transfer('drop')
await phase('delivered')
assert.notDeepEqual(await page.evaluate(()=>walk.homes.s.ground),savedSpot)
await feet('alternate-porch')
await view(-1.55,.36,3.8)
await shot('alternate-landing')
await go(507.02,-601,-.25)
await shot('shop')
await page.clock.setFixedTime(new Date('2026-09-18T11:03:00-04:00'))
await page.evaluate(()=>walk.waterloo.tick(true))
await go(461.62,-688.55,-.32)
await press(true)
await phase('thanked')
assert.match(await page.locator('#phonePanel').innerText(),/Thanks for getting/)
assert(await page.evaluate(()=>walk.homes.s.owner.books==='h0001'&&walk.homes.s.receipt.seen&&walk.city.state.data.cash===45))
await shot('thanks');await page.keyboard.press('Escape')
const extension=[[479.27,-646.66],[484.32,-637.35],[493,-621],[509,-600.28]]
await go(...route[1],-2.65)
for(const q of extension){
 console.log(await walkTo(q))
 if(q===extension[0]){await view(-2.65,.32,7);await shot('junction')}
}
for(const q of [...extension.slice(0,-1).reverse(),route[1]]){
 console.log(await walkTo(q))
 if(q===extension[1]){await view(.48,.28,6);await shot('north')}
}
for(const q of route.slice(2))console.log(await walkTo(q))
for(const q of route.slice(0,-1).reverse())console.log(await walkTo(q))

// Use a fresh origin for a second player.
await page.clock.setFixedTime(new Date('2026-04-09T16:59:00-04:00'))
await page.goto('http://localhost:'+server.address().port+'/?qa')
await ready()
await go(461.65,-688.65,-.27)
await phase('planned')
assert(await page.evaluate(()=>walk.homes.held))
await shot('before')
const time=async value=>{
 await page.clock.setFixedTime(new Date('2026-04-09T'+value+':00-04:00'))
 await page.evaluate(()=>{walk.waterloo.tick(true);walk.step(.016)})
}
const wash=async()=>page.evaluate(()=>{
 const {yardLife,waterloo,p,homes}=walk
 const c={...waterloo.value,sky:'Clear',rain:0,snow:0,storm:0,altitude:33,celsius:20}
 yardLife.update(p,c,homes.held)
 return [...yardLife.loading].some(y=>y.wash)||[...yardLife.actors.keys()].some(y=>y.wash)
})
assert.equal(await page.evaluate(()=>walk.site.cars.filter(c=>c.body===2&&Math.hypot(c.x-449.003,c.z+730.939)<.01).length),1)
assert.equal(await wash(),false)
await time('17:03')
assert.equal(await wash(),true)
console.log('PASS same parked car, wash excluded then released')
await view(2.1)
assert.equal(await page.evaluate(()=>walk.homes.offer()[0]),'hello')
await view(-.27)
await phase('offered')
assert(await page.evaluate(()=>{
 const {homes,life,p}=walk
 life.product='coffee';const blocked=!homes.offer();life.product=undefined
 p.y+=4;const upstairs=!homes.offer();p.y-=4
 return blocked&&upstairs&&!homes.held
}))
const prior=await page.evaluate(()=>JSON.stringify(walk.homes.s))
await press(true);await choice(1,true)
await time('17:08')
await choice(1,true)
await phase('retry')
assert.equal(await page.evaluate(()=>walk.homes.s.inventory.books),'p0003')
await time('17:03')
await page.evaluate(raw=>{Object.assign(walk.homes.s,JSON.parse(raw));walk.step(.016)},prior)
await press(true);await choice(1,true);await choice(2,true)
await phase('retry')
assert.equal(await page.evaluate(()=>walk.homes.s.inventory.books),'p0003')
await time('17:20')
await go(459.1,-687.6,-1.07)
assert(await page.evaluate(()=>{
 const {homes,waterloo,traffic,transit,p,crowd}=walk
 for(let i=0;i<3000&&homes.s.phase!=='delivered';i++){
  p.elapsed+=.05
  homes.update(waterloo.value,.05,false)
  traffic.tick(.05,p,transit,[...crowd.selected,...homes.walkers])
 }
 return homes.s.receipt?.helper==='p0001'&&homes.s.owner.books==='h0001'&&homes.s.money.player===4500
}),'Ivo must complete a refused pickup from the original doorstep')
await time('17:03')
await go(461.65,-688.65,-.27)
await page.evaluate(raw=>{Object.assign(walk.homes.s,JSON.parse(raw));walk.step(.016)},prior)
await agree(true);await transfer('pickup',true);await phase('carrying')
await walkTo([462.38,-688.35])
await view(-1.2,.25,3.4)
await transfer('return');await phase('retry')
await feet('alternate-return')
await view(-1.8,.45,3.8)
await shot('return-offset')
await go(461.65,-688.65,-.27)
await time('17:20')
await go(459.1,-687.6,-1.07)
const run=async n=>page.evaluate(n=>{
 const {homes,waterloo,traffic,transit,p,crowd,phys}=walk
 for(let i=0;i<n;i++){
  p.elapsed+=.05
  homes.update(waterloo.value,.05,false)
  traffic.tick(.05,p,transit,[...crowd.selected,...homes.walkers])
  const a=homes.s.ivo
  if(phys.blocked(a.x,phys.height(a.x,a.z)+.15,a.z,.26,1.6))throw Error('blocked Ivo')
  if(homes.s.phase==='delivered')break
 }
 walk.update(0,true);walk.render()
 return [homes.s.phase,homes.s.ivo,homes.s.target,homes.s.inventory]
},n)
console.log(await run(1080))
if(await page.evaluate(()=>walk.homes.recovery?.lifting))await shot('ivo-pickup')
console.log(await run(40))
await phase('primary')
await view(-.7,.2,4)
await shot('handoff');await side('ivo','ivo')
console.log(await run(1350))
await phase('delivered')
await go(438.25,-741.6,-2.04,.23)
await view(-2.29,.21,5.8)
await shot('wide')
await page.clock.setFixedTime(new Date('2026-04-10T11:03:00-04:00'))
await page.evaluate(()=>walk.waterloo.tick(true))
await go(461.62,-688.55,-.32)
await press()
assert.doesNotMatch(await page.locator('#phonePanel').innerText(),/Thanks/)
assert.equal(await page.evaluate(()=>walk.city.state.data.cash),45)
await page.keyboard.press('Escape')
await time('21:10')
await go(437.9,-741.4,-.72)
await view(-.72,.15,3.4)
await shot('partners')
await page.keyboard.down('w')
await page.evaluate(()=>{for(let i=0;i<6;i++)walk.update(.05)})
await page.keyboard.up('w')
assert(await page.evaluate(()=>walk.p.speed>1))
console.log('PASS keyboard walking')
assert.equal(await page.evaluate(()=>walk.homes.s.receipt.helper),'p0001')
console.log('PASS')
}finally{await browser?.close();server.close()}
