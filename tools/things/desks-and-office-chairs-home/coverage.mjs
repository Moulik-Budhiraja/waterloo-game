import assert from 'node:assert/strict'
import {writeFileSync,appendFileSync} from 'node:fs'
import {join} from 'node:path'
import {desks,chairs} from '../../../src/things/desks-and-office-chairs-home/fit.ts'
import {stock} from '../../../src/things/desks-and-office-chairs-home/parts.ts'

export async function coverage({call,at,page,log,capture,out},cases){
  const save=(name,value)=>{log[name]=value;appendFileSync(join(out,'progress.jsonl'),JSON.stringify({name,value})+'\n');console.log(name)}
  const photo=async(name,wide=false,show=true,detail=false)=>{
    const {data}=await call('capture',wide,show,detail)
    writeFileSync(join(out,name+'.jpg'),Buffer.from(data,'base64'))
  }
  const compare=async(name,flight=false)=>{
    const rows=await call('compare',undefined,flight)
    save(name,rows)
    assert(rows.length===(flight?236:5),String(rows.length))
    assert(rows.every(r=>!r.coverage&&r.error<=2),JSON.stringify(rows.filter(r=>r.error>2||r.coverage)))
  }
  const setup=(desk='full',chair='task',opts={},actor='resident')=>call('fixture',desk,chair,actor,false,
    {desk,chair,height:740,leaf:desk==='secretary'?90:0,drawer:0,target:{},placement:'desk',receipt:0,...opts})
  save('device',await page.evaluate(()=>{
    const gl=walk.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
    return [navigator.maxTouchPoints,gl.drawingBufferWidth,gl.drawingBufferHeight,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
  }))
  if(cases.includes('8')){
    await setup()
    await call('device');await at(100);assert(await call('assign'));await at(1000)
    await photo('demo',false,true,true);await photo('context',true)
    save('student',await call('inspect'))
    const assignments=await call('audit')
    save('assignments',assignments)
    assert.equal(assignments.length,12)
    assert.equal(assignments.filter(a=>a.title==='landlord').length,8)
  }
  if(cases.includes('9')){
    await setup()
    await capture('original')
    save('new',await call('delay'));await capture('replacement')
    for(const kind of ['decode','registration','timeout']){
      save(kind,await call('fail',kind));await capture(kind)
    }
    const drained=await call('drain')
    save('drained',drained);assert(Object.values(drained).every(n=>!n))
  }
  if(cases.includes('10')){
    await setup()
    const costs=await call('stress')
    save('stress',costs)
    for(const r of costs.runs){
      assert(r.triangles>0&&r.triangles<=102400*(r.overlap?2:1))
      assert(r.calls>0&&r.calls<=184*(r.overlap?2:1))
    }
    for(const level of [1,2]){
      const rows=await call('compare',level)
      save('candidate'+level,rows)
      assert(rows.some(r=>r.error>2||r.coverage))
    }
    await compare('fallback')
  }
  if(cases.includes('poses')){
    for(const desk of desks)for(const chair of chairs){
      const key=desk+'-'+chair
      await setup(desk,chair)
      await compare(key+'-rest')
      await photo(key+'-rest',true)
      await call('device',desk==='gaming'?'keyboard':'laptop')
      await at(100);assert(await call('assign'),key)
      assert((await at(850)).resident,key)
      await compare(key+'-seated')
      const tap=await at(1000)
      save(key+'-tap',tap.work.events)
      assert(tap.work.events.some(e=>e.event==='key'),key)
      await compare(key+'-typing')
      await photo(key+'-typing',false,true,true)
    }
    for(const [joint,values] of [['height',[740,800,910,1080]],['leaf',[0,45,90]],['drawer',[0,97.5,195]]]){
      for(const value of values){
        const key=joint+value
        await setup(joint==='height'?'lift':'secretary','task',{leaf:0,placement:'park',[joint]:value},'player')
        await call('position',joint)
        await compare(key)
        await photo(key,true)
      }
    }
  }
  if(cases.includes('flight')){
    await setup()
    await compare('flight',true)
  }
  for(const model of [...desks,...chairs])if(cases.includes('damage')||cases.includes(model)){
    const desk=desks.includes(model)?model:'full',chair=chairs.includes(model)?model:'task'
    for(const part of stock[model].parts.map(p=>p.id).sort()){
      const id=model+'/'+part
      await setup(desk,chair)
      assert(await call('impact',part,0),id)
      const state=await call('inspect')
      assert.deepEqual(state.work.health.filter(([,cp])=>cp<100),[[part,0]],id)
      await compare(id)
    }
  }
}
