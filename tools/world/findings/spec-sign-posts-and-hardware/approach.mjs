// Run from the source root with a fresh output directory outside it.
// This records the current game, without simulated mounts or damage.
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {cases} from '../../../things/performance-budget/cases.mjs'
import {game} from '../../../things/performance-budget/session.mjs'
import {destination} from '../../../things/performance-budget/probe.mjs'

const out=destination(process.argv[2])
await game(out,async open=>{
  for(const name of ['front','rain','contact','cancel','miss']){
    const view=name==='front'||name==='rain'
    const pose=view?[-180.8,-19.2,.334,.06]:[-180.7,-19.2,name==='miss' ? .334 : 0,.06]
    const c={...cases[0],id:'hardware-'+name,pose,inputs:[],ticks:150,
      ...(name==='rain'?{sky:'Rain',when:'2026-10-06T21:00:00-04:00'}:{})}
    await open(c,view?'images':'time',async({page,start})=>{
      const data=await page.evaluate(async({view,name})=>{
        await walk.materialQA.settled()
        await __take.drain()
        const {p,phys}=walk
        const wall=phys.outdoor.grid.at(-180.7,-21.98).filter(w=>w.a[0]===-180.7&&w.a[1]===-21.98)
          .map(({r,base,top,a})=>({r,base,top,a}))
        const fixed=(id,at,target)=>{
          const [u,v,w]=at.map((n,i)=>n-target[i])
          return {id,type:'fixed',at,angles:[Math.atan2(u,w),Math.atan2(v,Math.hypot(u,w))]}
        }
        const views=[{id:'chase',type:'player'},
          fixed('wide',[-176,8.682,-11],[-182,.682,-24]),
          fixed('back',[-182.1,1.6,-24.3],[-180.7,1.43,-21.98]),
          fixed('high',[-180.7,71.682,-21.98],[-180.7,-.318,-21.98])]
        const row=await sampleBoundary({tick:0,views:view?views:[views[0],views[1]]})
        const record={wall,environment:row.environment,player:row.player,cameras:row.cameras,
          blocked:walk.info().blocked,images:{},points:[]}
        if(view){
          budgetMeter.begin()
          for(const v of views){
            const {png}=sampleView({view:v,tick:0})
            const {calls,triangles}=budgetMeter.finish()
            record.images[v.id]={calls,triangles,png:png??walk.renderer.domElement.toDataURL().split(',')[1]}
          }
        }else{
          const key=(type,code)=>dispatchEvent(new KeyboardEvent('key'+type,{code}))
          for(let t=1;t<=150;t++){
            if(t===1)key('down','KeyW')
            if(t===31&&name==='cancel')dispatchEvent(new Event('blur'))
            if(t===91)key('up','KeyW')
            if(t===106)key('down','KeyS')
            if(t===136)key('up','KeyS')
            __take.advance(t)
            if([30,81,90,105,150].includes(t)){
              const {png}=sampleView({view:views[1],tick:t})
              record.images['wide-'+t]={png}
            }
            record.points.push([t,p.x,p.y,p.z,Math.hypot(p.x+180.7,p.z+21.98)])
          }
        }
        return record
      },{view,name})
      for(const [id,img] of Object.entries(data.images)){
        writeFileSync(join(out,name+'-'+id+'.png'),Buffer.from(img.png,'base64'))
        delete img.png
      }
      writeFileSync(join(out,name+'.json'),JSON.stringify({start,...data},null,2)+'\n')
      const {points,images,wall}=data
      console.log(name,start,wall,view?images:{},points.find(p=>p[4]<.354001),
        points.filter(p=>[30,90,105,150].includes(p[0])),points.length&&Math.min(...points.map(p=>p[4])))
    })
  }
})
