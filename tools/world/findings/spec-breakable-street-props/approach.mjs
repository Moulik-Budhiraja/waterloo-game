// Current game only. Run from the source root with a fresh external output path.
// Each pass owns its browser context, clock, input and recorder.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {game} from '../../../things/performance-budget/session.mjs'
import {cases} from '../../../things/performance-budget/cases.mjs'
import {destination} from '../../../things/performance-budget/probe.mjs'

const out=destination(process.argv[2])
await game(out,async open=>{
  for(const id of ['approach','rain','cancel','miss','away']){
    const away=id==='away',rain=id==='rain'
    const pose=away?[-180.8,-19.2,.334,.06]:[1390.8,588,id==='miss'?2.42:Math.PI,.23]
    const c={...cases[0],pose,id:'street-'+id,ticks:210,inputs:[],
      ...(rain?{when:'2026-10-06T21:00:00-04:00',sky:'Rain'}:{})}
    await open(c,'images',async({page,start})=>{
      const r=await page.evaluate(async({id,away})=>{
        await walk.materialQA.settled()
        await __take.drain()
        const {p,phys}=walk
        const fixed=(id,at,to)=>{
          const [x,y,z]=at.map((n,i)=>n-to[i])
          return {id,type:'fixed',at,angles:[Math.atan2(x,z),Math.atan2(y,Math.hypot(x,z))]}
        }
        const views=[{id:'player',type:'player'},...(away?
          [fixed('wide',[-176,8.682,-11],[-182,.682,-24])]:
          [fixed('side',[1386.8,-3.5,590.1],[1390.8,-5.6,591.6]),
           fixed('wide',[1387,20,601],[1370,-5,620])])]
        const {player,environment,cameras,actors}=await sampleBoundary({tick:0,views})
        const [x,z]=away?[-180.7,-21.98]:[1390.8,591.97]
        const walls=phys.outdoor.grid.at(x,z).filter(w=>w.a[0]===x&&w.a[1]===z)
          .map(({r,base,top})=>({r,base,top}))
        const images={},points=[]
        budgetMeter.begin()
        for(const view of views){
          const {png}=sampleView({view,tick:0})
          const {calls,triangles}=budgetMeter.finish()
          images[view.id]={calls,triangles,png:png??walk.renderer.domElement.toDataURL().split(',')[1]}
        }
        const key=(state,code)=>dispatchEvent(new KeyboardEvent('key'+state,{code}))
        if(!away)for(let t=1;t<=210;t++){
          if(t===1)key('down','KeyW')
          if(t===61&&id==='cancel')dispatchEvent(new Event('blur'))
          if(t===121)key('up','KeyW')
          if(t===151)key('down','KeyS')
          if(t===181)key('up','KeyS')
          __take.advance(t)
          points.push([t,p.x,p.y,p.z,Math.hypot(p.x-x,p.z-z)])
          if(t===120||t===210){
            const {png}=sampleView({view:views[1],tick:t})
            const {calls,triangles}=budgetMeter.finish()
            images['side-'+t]={calls,triangles,png:png??walk.renderer.domElement.toDataURL().split(',')[1]}
          }
        }
        return {player,environment,cameras,actors,walls,images,points}
      },{id,away})
      for(const [view,img] of Object.entries(r.images)){
        writeFileSync(join(out,id+'-'+view+'.png'),Buffer.from(img.png,'base64'))
        delete img.png
      }
      writeFileSync(join(out,id+'.json'),JSON.stringify({start,...r},null,2)+'\n')
      console.log(id,start,r.environment,r.walls,r.images,r.points.find(p=>p[4]<=.475001),
        r.points.filter(p=>[120,150,210].includes(p[0])),r.points.length&&Math.min(...r.points.map(p=>p[4])))
    })
  }
})
