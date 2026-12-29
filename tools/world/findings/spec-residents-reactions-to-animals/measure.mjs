// From the synchronized root pass an external evidence directory and optionally a staged game.
// This measures existing approaches only. It does not inject future residents or wildlife.
import {resolve,sep} from 'node:path'
import {mkdirSync,writeFileSync,realpathSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {chromium} from 'playwright-core'
import {withViewBuild,withStagedViews} from '../../../build.mjs'
import {breeds,resolve as dog} from '../../../../src/things/dog-breeds/profile.ts'
import {catalogue} from '../../../../src/things/personality-traits/index.ts'
import {starters} from '../../../../src/things/animal-behaviour-framework/species.ts'
import {dogs} from '../../../../src/care.ts'
import town from '../../../../public/assets/population.json' with {type:'json'}
import {load} from '../../wishlist.mjs'

if(!process.argv[2])throw Error('Pass an external evidence directory')
const out=resolve(process.argv[2])
const inside=p=>p===process.cwd()||p.startsWith(process.cwd()+sep)
if(inside(out))throw Error('Keep evidence outside source')
mkdirSync(out,{recursive:true})
if(inside(realpathSync(out)))throw Error('Keep evidence outside source')
const records=breeds.flatMap((_,i)=>[6,48,120].flatMap(months=>[0,4,8].map(size=>
  dog('proof',138,{row:i+1,months,draws:{size,poodle:0}}))))
const range=key=>[Math.min(...records.map(d=>d[key])),Math.max(...records.map(d=>d[key]))]
const counts={population:town.people.length,traits:catalogue.length,starters:starters.length,rows:breeds.length,
  care:dogs.length,records:records.length,H:range('H'),B:range('B'),W:range('W'),
  consumers:load().filter(i=>i.deps.includes('residents-reactions-to-animals')).map(i=>i.id)}
console.log('Source counts',counts)
writeFileSync(resolve(out,'counts.json'),JSON.stringify(counts,null,2)+'\n')

async function capture(root){
  const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
  let browser
  try {
   const [line]=await once(server.stdout,'data')
   browser=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--enable-gpu',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
   const page=await browser.newPage({viewport:{width:960,height:600},timezoneId:'America/Toronto'})
   await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
   await page.addInitScript(()=>{let seed=138;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)})
   await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
   await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa',{timeout:90000})
   await page.waitForFunction(()=>window.walk&&walk.things.ready&&document.body.classList.contains('ready'),null,{timeout:100000})
   console.log('ready')
   for(const [name,pose,eye,aim] of [['pitch',[588.2,172.3,0,.18],[594.2,6,177.3],[588.2,.75,167.3]],['street',[628,-325,-1.49,.18],[638,11,-310],[640,.75,-326]]]){
     const data=await page.evaluate(async ({name,pose,eye,aim})=>{
       const {p,freeze,controls,clockQA,go,update,streaming,render,chase,phys,waterloo,renderer}=walk
       freeze();controls.clear();await document.fonts.ready;clockQA.pin(Date.parse('2026-06-16T16:00:00Z'),'Clear')
       if(!await go(...pose))throw Error('Failed arrival '+name)
       await streaming.drain();p.phase=p.elapsed=0;update(0,true)
       const c=chase.camera,normal=c.clone(),imgs={},views={}
       const snap=k=>{render();imgs[k]=renderer.domElement.toDataURL('image/jpeg',.9);views[k]=[c.position.toArray(),c.quaternion.toArray(),c.fov]}
       snap('normal')
       c.position.set(eye[0],p.y+eye[1],eye[2]);c.fov=64;c.lookAt(aim[0],p.y+aim[1],aim[2]);c.updateProjectionMatrix();snap('wide');c.copy(normal)
       const grid=[],samples=[]
       const points=[]
       if(name==='pitch'){for(let x=-6;x<=6;x++)for(let z=-12;z<=-2;z++)points.push([p.x+x,p.z+z])}
       else {
          // Walk between the two concrete approaches identified by tests/lester-north-crossing.
          for(let i=0;i<=72;i++)points.push([635+i*14/72,-324-i*7/72])
          for(const d of [1,2,3,4,5,6])points.push([635-d*2/Math.sqrt(5),-324+d/Math.sqrt(5)])
       }
       for(const [x,z] of points){const y=phys.height(x,z);grid.push([x,y,z,phys.blocked(x,y+.18,z,.30,1.6),phys.wet(x,z)])}
       const {x,y,z,inside,wet,blocked}=walk.info()
       const local=Object.fromEntries(['year','month','day','minute','sky'].map(k=>[k,waterloo.value[k]]))
       const routes=walk.crowd.dogs.routes.size
       if(name==='pitch'){
         for(let i=0;i<21;i++){const t=performance.now();for(let j=0;j<4;j++)update(1/60);if(i)samples.push((performance.now()-t)/4)}
       }
       return {x,y,z,inside,wet,blocked,local,views,grid,routes,samples,end:p.elapsed,imgs}
     },{name,pose,eye,aim})
     for(const [k,url] of Object.entries(data.imgs))writeFileSync(out+'/'+name+k+'.jpg',Buffer.from(url.split(',')[1],'base64'))
     delete data.imgs
     writeFileSync(out+'/'+name+'.json',JSON.stringify(data,null,2)+'\n')
     const {grid,samples,...rest}=data,ys=grid.map(p=>p[1])
     console.log(name,rest,{points:grid.length,heights:[Math.min(...ys),Math.max(...ys)],
      rejected:grid.filter(p=>p[3]||p[4]),sortedMs:samples.sort((a,b)=>a-b)})
   }
  }finally{try{await browser?.close()}finally{server.kill()}}
}
const launch=()=>withViewBuild(out,capture)
if(process.argv[3])await withStagedViews(resolve(process.argv[3]),launch)
else await launch()
