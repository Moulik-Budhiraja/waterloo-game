import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
// Run from the original synchronized source with a separate output directory.


import {withViewBuild as withGame} from '../../build.mjs'

import {mkdirSync} from 'node:fs'
import {parseArgs} from 'node:util'
const {values:args}=parseArgs({options:{case:{type:'string'},out:{type:'string'}}})
if(!['1','2','3','all'].includes(args.case)||!args.out)throw Error('--case 1|2|3 --out DIR')
const out=resolve(args.out)
mkdirSync(out,{recursive:true})
await withGame(out,async root=>{
 const server=spawn(process.execPath,['tools/server.mjs','--view-root',root],{env:{...process.env,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','inherit']})
 let browser
 try{
 const [line]=await once(server.stdout,'data')
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH??chromium.executablePath(),headless:true,args:['--disable-gpu-watchdog','--mute-audio','--enable-gpu','--use-angle=metal','--ignore-gpu-blocklist']})
 const page=await browser.newPage({viewport:{width:960,height:600}})
 page.on('pageerror',e=>console.error(e))
 page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,300))})
 page.setDefaultTimeout(600000)
 await page.clock.setFixedTime(new Date('2026-06-16T16:00:00Z'))
 await page.addInitScript(()=>{const take=window.__take={seed:138};Math.random=()=>((take.seed=Math.imul(1664525,take.seed)+1013904223>>>0)/4294967296)})
 await page.route('**/conditions',r=>r.fulfill({json:{report:null}}))
 await page.goto(line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0]+'?qa')
 await page.waitForFunction(()=>window.walk&&document.body.classList.contains('ready'),null,{timeout:600000})
 for(const number of args.case==='all'?['1','2','3']:[args.case]){
 console.log('Field ready',number)
 // The isolated matrix has no scenery or input. Use the same solver and
 // registrations in Node to avoid loading the pitch for every single row.
 if(number==='2')execFileSync(process.execPath,['--test','--test-name-pattern=material matrix',
   'src/things/sports-equipment-physics/field.test.mjs'],{stdio:'inherit'})
 const kinds=await page.evaluate(()=>walk.sportLab.kinds)
 const trials=number==='1'?[...kinds,'spin+','spin-','tail','head','east','sideways','bank+','bank-']:
   number==='2'?['drop','turf','slow','threshold','fast','concrete','grass','sand','wet']:
   ['puck','left','right','straight','left-swept','right-swept','straight-swept','pair','glass']
 for(const name of trials){
  const {images,trace,result}=await page.evaluate(async ([name,launch])=>{
    localStorage.clear()
    const lab=walk.sportLab,images={},result={}
    const snap=(label,...views)=>{for(const v of views)images[label+'-'+v]=lab.record(v)}
    const place=(...args)=>{
      const r=lab.place(...args)
      if(!r.ok)throw Error(r.reason)
      return r.body
    }
    const step=()=>lab.advance(1/120)[0]
    const hit=()=>lab.trace().events.find(e=>e.kind==='impact'&&(e.a.owner==='sports'||e.b?.owner==='sports'))
    const untilHit=()=>{
      for(let i=0;i<240&&!hit();i++)step()
      const event=hit()
      if(!event)throw Error('missing impact '+name)
      result.time=event.time
      result.material=event.materials
      return event
    }
    const ice=/^(puck|left|right|straight|pair)/.test(name)&&!launch
    const speed={slow:.49,threshold:.5,fast:1}
    const surface={turf:'field',grass:'turf',sand:'sand',wet:'wood',concrete:'concrete'}
    const wind={tail:[0,0,-10],head:[0,0,10],east:[5,0,0]}

    const origin=await lab.reset(ice?'ice':surface[name]??'hard',{wind:wind[name],air:launch||name==='drop',wet:+(name==='wet')},name==='glass')
    if(!lab.ready||!lab.actor())throw Error('field unavailable')
    if(launch){
      const kind=lab.kinds.includes(name)?name:name==='sideways'?'shuttle':name.startsWith('bank')?'disc':'tennis'
      const sign=name.endsWith('-')?-1:1
      const q=name==='sideways'?[0,Math.SQRT1_2,0,Math.SQRT1_2]:name.startsWith('bank')?[0,0,sign*Math.sin(Math.PI/12),Math.cos(Math.PI/12)]:undefined
      place(kind,[1,2,-3],[0,0,-10],[name.startsWith('spin')?100*sign:0,0,0],q)
      result.first=step().velocity
      snap('first','normal','wide')
      if(kind==='basketball')snap('first','close')
      untilHit()
      snap('contact','normal','wide')
    }else if(name==='drop'||name==='turf'){
      const turf=name==='turf'
      place(turf?'soccer':'tennis',[1,turf?1:2.5735,-3])
      const e=untilHit()
      snap('impact','normal')
      const dot=v=>v.reduce((sum,x,i)=>sum+x*e.normal[i],0)
      result.ratio=Math.abs(dot(e.outgoing[e.a.owner==='sports'?0:1])/e.closing)
      if(!turf){
        let b=step()
        for(let i=0;i<240&&b.velocity[1]>0;i++)b=step()
        result.peak=b.position[1]-origin[1]-.0335
        snap('peak','normal')
      }
    }else if(name==='glass'){
      result.rejected=!lab.place('golf',[1,1,-2],[0,0,-100.01]).ok
      place('golf',[1,1,-2],[0,0,-100])
      result.out=lab.advance(1/30,30)[0].velocity
      untilHit();snap('hit','wide','close')
    }else if(ice){
      const puck=name==='puck',pair=name==='pair'
      place(puck?'puck':'stone',[1,puck?.0127:.058445,-2],[0,0,puck?-4:pair?-2:-2.5],[0,name.startsWith('left')?1:name.startsWith('right')?-1:0,0])
      if(pair)place('stone',[1,.058445,-2.29])
      if(name.endsWith('swept'))lab.command(0,'broom',1)
      result.first=lab.advance(1/120).map(b=>b.velocity)
      result.curl=lab.trace().forces[0].curl
      if(pair)result.impulse=lab.trace().events.find(e=>e.kind==='impact'&&e.b?.owner==='sports'&&e.a.owner==='sports')?.impulse
      result.end=lab.advance(119/120).map(b=>b.position.map((x,i)=>x-origin[i]))
      snap('end','wide','close')
    }else{
      place(speed[name]?'tennis':'basketball',[1,speed[name]?.0335:.12,-3],[0,-(speed[name]??4),0],undefined,undefined,false)
      const e=untilHit()
      result.out=e.outgoing[e.a.owner==='sports'?0:1][1]
      snap('bounce','normal')
    }
    const {steps, ...trace}=lab.trace()
    return {images,trace,result}
  },[name,number==="1"])
  for(const [key,url] of Object.entries(images))writeFileSync(resolve(out,number+'-'+name+'-'+key+'.jpg'),Buffer.from(url.split(',')[1],'base64'))
  writeFileSync(resolve(out,number+'-'+name+'.json'),JSON.stringify({result,trace}))
  console.log(name,JSON.stringify(result))
 }
 }
 }finally{try{await browser?.close()}finally{server.kill()}}
})
