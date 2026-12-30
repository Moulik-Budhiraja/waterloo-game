// Detached diagnostic only. No live world, room, rig provider or R control.
import {createRequire} from 'node:module'
import {resolve,sep} from 'node:path'
import {mkdirSync,existsSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const require=createRequire(resolve('package.json')),esbuild=require('esbuild'),{chromium}=require('playwright-core')
const dir=resolve(process.argv[2]);mkdirSync(dir)
const source=`import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {clone} from 'three/addons/utils/SkeletonUtils.js';
import thing from './src/things/beds-and-bedroom-furniture/thing.ts';
import {openMaterials} from './src/things/material-library/index.ts';
import {furniture} from './src/things/furniture-asset-contract/index.ts';
window.init=async()=>{
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(960,540);document.body.appendChild(renderer.domElement);window.walk={renderer};
 const student=(await new GLTFLoader().loadAsync('/assets/student.glb')).scene;
 const controller=new AbortController(),api=furniture(controller.signal),cleanup=[];
 // Stationary observer only; no animation or player controls in this smoke.
 const ctx={signal:controller.signal,scene:new T.Scene(),people:{createBody:()=>({group:clone(student),identify(){return this},pose(){},releaseRig(){},material:{dispose(){}}})},
 get:id=>id==='furniture-asset-contract'?api:id==='material-library'?{open:()=>openMaterials(renderer)}:{},onCleanup:f=>cleanup.push(f)};
 const {service}=thing.setup(ctx);window.models=service.catalogue();window.end=()=>{controller.abort();cleanup.reverse().forEach(f=>f());api.clear();renderer.dispose()}
}`
const bundle=resolve('../detached.js');console.log('building',new Date())
if(!existsSync(bundle))await esbuild.build({stdin:{contents:source,resolveDir:process.cwd()},bundle:true,outfile:bundle,minify:true,platform:'browser',target:'chrome109'})
esbuild.stop();console.log('built',new Date())
const b=await chromium.launch({executablePath:process.env.ProgramFiles+'/Google/Chrome/Application/chrome.exe',args:['--headless=old','--ignore-gpu-blocklist','--use-angle=swiftshader','--mute-audio'],timeout:60000})
try{
 const p=await b.newPage({viewport:{width:960,height:540},deviceScaleFactor:1,locale:'en-CA',timezoneId:'America/Toronto'})
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.stack)});p.on('console',m=>{if(m.type()==='error')errors.push(m.text());console.log(m.text().slice(0,900))})
 await p.route('**/*',r=>{const url=new URL(r.request().url()),path=url.pathname,local=resolve('public'+path);return url.origin!=='http://127.0.0.1'?r.abort():path==='/'?r.fulfill({contentType:'text/html',body:'<body></body>'}):local.startsWith(resolve('public/assets')+sep)&&existsSync(local)?r.fulfill({path:local}):r.abort()})
 console.log('launch',new Date());await p.goto('http://127.0.0.1/?qa');await p.addScriptTag({content:readFileSync(bundle,'utf8')});console.log('initializing');await p.evaluate(()=>window.init());console.log('ready')
 const call=(k,...args)=>p.evaluate(([k,args])=>window.bedroomFurnitureQA[k](...args),[k,args]);
 const save=(key,data)=>writeFileSync(dir+'/'+key+'.json',JSON.stringify(data,null,2));const image=(key,jpeg)=>writeFileSync(dir+'/'+key+'.jpg',Buffer.from(jpeg.split(',')[1],'base64'))
 if(process.argv[3]==='stress'){
   const {audit}=JSON.parse(readFileSync('../manifest.json','utf8')),rows=audit.accepted.map(p=>p.assignment)
   const plan=await call('plan',rows);save('browser-plan',plan);assert.deepEqual(JSON.parse(JSON.stringify(plan)),audit)
   assert.deepEqual(plan,await call('plan',rows.reverse()));console.log('detached survey',plan.admitted,plan.missing.length)
   await call('fixture','king');await call('advanceTo',100)
   for(const view of ['normal','wide','close'])image('king-'+view,(await call('capture',view)).image)
   for(const v of ['normal','wide'])for(const f of [1,0,.5]){
     const {image:jpeg,...r}=await call('stress',v,f);image(v+f,jpeg);save(v+f,r);console.log(v,f,r.calls,r.triangles,r.gpu)
     assert.equal(r.pieces,168);assert(r.calls>0&&r.calls<=288&&r.triangles>0&&r.triangles<=264000);assert.equal(r.error,0)
     assert.deepEqual(r.gpu,{colour:[1,32856,1024,1024],depth:[1,36012,1024,1024],complete:true,distinct:true,samples:0})
   }
   const held=await call('withheld');save('withheld',held);assert(held.intact&&held.stats.tickets===1)
 }else{
   const keys=(await p.evaluate(()=>window.models)).slice(+process.argv[3],+process.argv[4]);let count=0
   for(const key of keys)for(const wear of ['clean','worn']){
     const meta=await call('pair',key,wear);assert.equal((await call('stats')).tickets,2)
     const pairs=[];for(const v of ['normal','wide','window'])pairs.push(await call('compare',v))
     image(key+'-'+wear,(await call('capture','wide')).image)
     const step=process.argv[5]==='all'?1:40
     for(let i=0;i<=80;i+=step)pairs.push(await call('compare','flight'+i))
     save(key+'-'+wear,{meta,pairs});console.log(key,wear,pairs.length,Math.max(...pairs.map(r=>r.max)),new Date());count+=pairs.length
     assert(pairs.every(p=>p.max<=2&&!p.error&&p.pixels===960*540&&p.level===0&&p.triangles>0))
   }
   console.log('comparisons',count)
 }
 await call('dispose');assert.equal((await call('stats')).tickets,0);await p.evaluate(()=>window.end());assert.deepEqual(errors,[])
}finally{await b.close()}
