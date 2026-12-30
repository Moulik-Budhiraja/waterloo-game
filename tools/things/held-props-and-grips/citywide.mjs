import assert from 'node:assert/strict'
import {existsSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {inventory} from '../character-animation/inventory.mjs'
import {load} from '../../world/wishlist.mjs'
import {contacts} from './shared.mjs'

async function compare(page,view){
  const row=await page.evaluate(view=>{
    const {gripQA:q,renderer,render}=walk
    const gl=renderer.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const frame=()=>{
      render()
      const bytes=new Uint8Array(4*w*h)
      gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
      const error=gl.getError()
      if(error!==gl.NO_ERROR)throw Error('failed framebuffer '+error+' lost='+gl.isContextLost())
      const {calls,triangles,textures}=walk.info()
      return {bytes,resources:[calls,triangles,textures]}
    }
    try{
      q.capture(view)
      q.visible(false)
      const background=frame()
      q.visible(true)
      q.benchmark(0)
      const full=frame(),frozen=frame()
      let coverage=0,mask=0,peak=0
      for(let j=0;j<full.bytes.length;j+=4){
        let a=false,b=false
        for(let k=j;k<j+3;k++){
          a||=full.bytes[k]!==background.bytes[k]
          b||=frozen.bytes[k]!==background.bytes[k]
          peak=Math.max(peak,Math.abs(full.bytes[k]-frozen.bytes[k]))
        }
        coverage+=Number(a);mask+=Number(a!==b)
      }
      return {view,coverage,mask,peak,full:full.resources,frozen:frozen.resources}
    }finally{q.visible(true);q.capture('restore')}
  },view)
  assert.deepEqual(row.full,row.frozen)
  assert(row.coverage>0&&!row.mask&&row.peak<=2,JSON.stringify(row))
  return row
}
async function trial(page,input){
  return page.evaluate(async input=>{
    const q=walk.gripQA
    q.reset()
    await q.stage(input);await q.drive()
    const end=input.track==='run'?1:2.2,v=q.advanceTo(end)
    const {samples,events}=q.trace()
    const root=[],worst=[0,0,0]
    for(const s of samples){
      root.push(...s.root,s.belt)
      if(s.drift!==0)throw Error('root drift')
      if(input.kind==='empty')continue
      if(!s.read?.available||s.draws!==1||s.read.residuals.length!==input.hands||
        +!!s.hands.L + +!!s.hands.R!==input.hands)throw Error('lost '+s.time+' '+s.reason)
      for(const f of s.read.residuals){
        worst[0]=Math.max(worst[0],f.position)
        worst[1]=Math.max(worst[1],f.angle)
        worst[2]=Math.max(worst[2],-f.gap)
        if(f.position>.005||f.angle>.05236||f.gap<-.002)throw Error('fit '+s.time)
      }
      if(input.kind==='tray'&&(Math.abs(s.separation-.36)>1e-6||Math.abs(s.pose[5]-1)>.0001)||
        input.kind==='coffee'&&Math.abs(s.pose[5]-1)>.0001||
        s.clearance!==undefined&&s.clearance<.05-1e-6||s.supportError>1e-6||
        input.kind==='lead'&&(s.cord.length!==13||String(s.cord[12])!==String(s.ring)||s.taut))throw Error('geometry '+s.time)
    }
    if(input.kind!=='empty'){
      if(String(v.waves.map(w=>w.ok))!==String([!input.hands,input.hands<2]))throw Error('mask')
      if(events.filter(e=>e.type==='attach').length!==1)throw Error('attach')
    }
    const pool=await q.recycle()
    return {root,worst,count:samples.length,pool}
  },input)
}
export async function citywide({n,call,page,trace,out,views,selected}){
  if(n===9){
    const consumers=(await load()).filter(i=>i.deps.includes('held-props-and-grips')).map(i=>({
      id:i.id,installed:existsSync('src/things/'+i.id+'/thing.ts')}))
    const skins=inventory(),failures=[]
    const street=await call('coverage')
    trace.push({consumers,skins:skins.map(s=>s.name),selected,detail:'full',street})
    for(const [kind,,variant] of contacts)assert(street.registered.some(p=>p.key===JSON.stringify([kind,variant??'default'])),'unregistered '+kind+' '+variant)
    writeFileSync(resolve(out,'coverage.json'),JSON.stringify(street,null,2))
    const batch=skins.filter(v=>selected.includes(v.name))
    assert(batch.length>0&&batch.length===selected.length,'unknown or repeated skin')
    for(const {path,name} of batch){
      await call('loadSkin',path)
      const summary={name,tests:0,samples:0,stale:0,worst:[0,0,0],views:[]}
      for(const track of ['walk2','run']){
        const empty=await trial(page,{track,kind:'empty',side:'R'})
        for(const [kind,hands,variant] of contacts)for(const side of ['R','L']){
          const input={kind,track,hands,variant,side}
          try{
            let first
            for(let i=0;i<2;i++){
              const row=await trial(page,input)
              assert.deepEqual(row.root,empty.root)
              if(i)assert.deepEqual(row,first)
              else first=row
              summary.tests++;summary.samples+=row.count;summary.stale+=row.pool.released
              summary.worst=row.worst.map((x,i)=>Math.max(x,summary.worst[i]))
            }
          }catch(e){
            const failure={name,...input,error:e.message.slice(0,180)}
            console.error(failure);failures.push(failure);if(failures.length>10)throw e
            await call('loadSkin',path)
          }
        }
      }
      await call('reset');await call('stage',{track:'walk2',kind:'tray',side:'R'});await call('drive');await call('advanceTo',0)
      for(const v of ['chase','wide'])summary.views.push(await compare(page,v))
      await views('court-'+name)
      trace.push(summary);console.log(JSON.stringify(summary))
      writeFileSync(resolve(out,'progress.json'),JSON.stringify({trace,failures}))
    }
    assert.deepEqual(failures,[])
  }else{
    for(let run=0;run<2;run++){
      await call('reset');await call('stage',{track:'walk2',kind:'tray',side:'R'});await call('drive');await call('advanceTo',0)
      for(const view of ['chase','wide']){
        const result=await compare(page,view)
        await call('capture',view)
        const rows=await call('benchmark',35)
        const stats=field=>{
          const sorted=rows.slice(5).map(v=>v[field]).sort((a,b)=>a-b)
          return [sorted[14],sorted[28]]
        }
        const row={run,...result,control:stats('control'),loaded:stats('loaded'),extra:stats('extra')}
        console.log(JSON.stringify(row));trace.push({...row,rows})
        await call('capture','restore')
      }
      assert.deepEqual(await call('disposeTrial'),{observers:0,timers:0,reservations:0,listeners:0,draws:0})
    }
    assert(trace.filter(r=>r.extra).every(r=>r.extra[1]<=400),'extra tray time')
  }
}
