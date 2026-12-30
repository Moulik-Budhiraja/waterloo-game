// Offline, isolated rendering of the actual equipmentQA scene. Not a live yard control.
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict'),req=require('module').createRequire(path.resolve('package.json'))
const {chromium}=req('playwright-core'),esbuild=req('esbuild');
const started=Date.now(),dir=path.join(__dirname,process.argv[2]||'isolated');fs.mkdirSync(dir,{recursive:true})
const views=(process.env.VIEWS||'').split(',').filter(Boolean)
async function main(){
const bundle=path.join(__dirname,'temp','fixture.js')
assert(fs.existsSync('public/assets/things/tools-and-yard-equipment/work-fixture.glb'))
await esbuild.build({stdin:{contents:`import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {preview} from './src/things/tools-and-yard-equipment/preview.ts';import {Person} from './src/people.ts';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(960,540);document.body.appendChild(renderer.domElement);const camera=new T.PerspectiveCamera(55,960/540,.01,100);camera.position.set(631.26,21.131833,-535.669165);camera.rotation.x=-.32;window.walk={renderer,chase:{camera},scene:new T.Scene()};const sun=new T.DirectionalLight(0xfff1d8,2);sun.position.set(-2,4,3);walk.scene.add(sun,new T.HemisphereLight(0xe3f1ff,0x988470,2));const student=await new GLTFLoader().loadAsync('/assets/student.glb');window.qa=preview({signal:new AbortController().signal,avatar:new Person(student.scene)});`,resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'esm',target:'chrome109',outfile:bundle,external:['/assets/*']})
const server=await chromium.launchServer({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--use-angle=swiftshader','--ignore-gpu-blocklist','--disable-background-networking'],timeout:60000})
let timer
try{
const b=await chromium.connect(server.wsEndpoint(),{timeout:30000})
await Promise.race([new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('220 second rendering deadline')),220000)}),(async()=>{
const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,timezoneId:'America/Toronto',locale:'en-CA'});const errors=[];p.on('pageerror',e=>{errors.push(e.stack);console.error(e.stack)});p.on('console',m=>console.log(m.text().slice(0,300)))
await p.clock.setFixedTime(new Date('2026-07-04T21:30:00Z'))
await p.addInitScript(()=>{let seed=421;Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);AbortSignal.any??=signals=>{const c=new AbortController;for(const s of signals)if(s.aborted)c.abort();else s.addEventListener('abort',()=>c.abort(),{once:true});return c.signal};Array.prototype.toSorted??=function(f){return [...this].sort(f)};Promise.withResolvers??=()=>{let resolve,reject;const promise=new Promise((res,rej)=>{resolve=res;reject=rej});return {resolve,reject,promise}}})
await p.route('**/*',r=>{const {pathname,hostname}=new URL(r.request().url());if(hostname!=='127.0.0.1')return r.abort();if(pathname==='/')return r.fulfill({contentType:'text/html',body:`<script type=module src=/fixture.js></script>`});const f=pathname==='/fixture.js'?bundle:path.resolve('public','.'+pathname);if(!fs.existsSync(f)){errors.push(pathname);console.log('missing',pathname);return r.fulfill({status:404,body:''})}return r.fulfill({path:f})})
await p.goto('http://127.0.0.1/');await p.waitForFunction(()=>!!window.qa,null,{timeout:60000});const qa=(m,...args)=>p.evaluate(([m,args])=>window.qa[m](...args),[m,args]);
const {cases}=await import(require('node:url').pathToFileURL(path.resolve('tools/things/tools-and-yard-equipment/cases.mjs')))
console.log('Chrome',b.version(),await p.evaluate(()=>walk.renderer.getContext().getParameter(walk.renderer.getContext().VERSION)),'views',views)
const record=async name=>{const r=await qa('inspect');const {errors,contacts,cp,events}=r.trial;console.log(name,errors.map(x=>x?.toFixed(5)),cp,contacts.filter(c=>!c.fitted),events.at(-1)?.reason||'');fs.writeFileSync(path.join(dir,name+'.json'),JSON.stringify(r.trial));for(const v of views){if(process.env.ONLY&&!new RegExp(process.env.ONLY).test(name))continue;const data=await qa('capture',v);assert(data.startsWith('data:image/png;base64,'));const bytes=Buffer.from(data.split(',')[1],'base64');assert(bytes.length>5000);fs.writeFileSync(path.join(dir,name+'-'+v+'.png'),bytes)}return r}
for(const n of (process.argv.slice(3).length?process.argv.slice(3).map(Number):[3,4,5,6]))try{await cases(n,qa,record);console.log('passed',n,(Date.now()-started)/1000,'s')}catch(e){console.error(e.stack);process.exitCode=1}
console.log('disposing');await qa('dispose');console.log('disposed');assert.deepEqual(errors,[])
})()])
}finally{clearTimeout(timer);const proc=server.process();if(proc.exitCode===null)require('node:child_process').spawnSync('taskkill',['/T','/F','/PID',String(proc.pid)],{stdio:'inherit'});await server.close();console.log('browser closed after',(Date.now()-started)/1000,'s')}}
main().catch(e=>{console.error(e);process.exitCode=1})
