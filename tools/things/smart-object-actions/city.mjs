import {readFileSync} from 'node:fs'
import {outlook,waterlooSun} from '../../../src/weather.ts'
import assert from 'node:assert/strict'
export async function cityChecks(page,setup,views,file){
  const {rows}=JSON.parse(readFileSync(file))
  const weather={...outlook(waterlooSun(Date.UTC(2026,9,6,16),1048),null,'Clear'),celsius:15}
  assert(Math.abs(weather.altitude-14.300625)<.001)
  const copies=rows.filter(p=>p.tags.includes('terminal')||p.part==='wash'||p.id===219955608)
  for(const name of ['sit','read','eat','wait','wash','mow','rain','closed','cut','missed-bite']){
    await setup(false)
    await page.evaluate(({name,copies,weather})=>{
      const qa=walk.smartQA
      qa.start()
      const s=qa.service,verb=({rain:'mow',cut:'mow',closed:'wash','missed-bite':'eat'})[name]??name
      const point=['wait','mow','wash'].includes(verb)&&copies.find(p=>verb==='wait'?p.tags.includes('terminal'):p.part===verb)
      let {row,key}=qa.fixture()
      if(point){
        qa.detach()
        row=point
        key=JSON.stringify(['copy',row.id,row.level,row.part])
        s.place('copy',[row]);s.bind(key,1,{ready:()=>true,clear:()=>true})
      }
      const slot=row.slots[point?0:1],bites=[],samples={},result=[]
      const q={actor:'a',level:row.level,destination:key,origin:slot.approaches.front,radius:3,route:()=>0,access:true,
        hands:2,verb:'smart-object-actions/'+verb,assigned:true,consume:true,minute:name==='closed'?795:765,
        home:219955608,weather:{...weather,rain:name==='rain'?1:0},platform:row.platform,trip:'scheduled',stay:verb==='wait'?120000:undefined}
      let previous,length=0
      s.supply('a',{valid:()=>true,fit:(_,m)=>{
        if(m.deck){
          if(previous)length+=Math.hypot(m.deck.x-previous.x,m.deck.z-previous.z)
          previous=m.deck
          if(Math.abs(Math.hypot(previous.x-previous.u,previous.z-previous.v)-1.29)>.00001)throw Error('deck offset')
        }
        if([0,200,500,600,1200,2200,15000,15100,15200].includes(m.elapsed))samples[m.elapsed]=m
        return {palms:[.002,.003],angles:[.01,.01],mouth:name==='missed-bite'?.006:.003}
      },bite:(_,i)=>{bites.push(i);return true},result:t=>{
        result.push(t);return {id:t,meal:verb==='eat'&&bites.length===9}
      }})
      if(['read','eat'].includes(verb)&&s.offers(q).length)throw Error('missing item')
      if(verb==='wait'&&s.offers({...q,platform:'other'}).length)throw Error('wrong platform')
      q.book='book';q.portion='portion'
      const choice=s.offers(q).find(o=>o.slots[0]===slot.id)
      if(['rain','closed'].includes(name)){
        if(choice)throw Error('invalid grant')
        window.runCity=()=>({refused:true})
        return
      }
      if(!choice)throw Error('missing '+name)
      const token=s.request({query:q,choice,producer:'city',serial:1,tick:0})
      s.dispatch(0,0)
      window.runCity=()=>{
        if(name==='wait'){qa.advanceTo(16750);s.cancel(token,'boarding');qa.advanceTo(17100)}
        else if(name==='cut'){qa.advanceTo(1600);s.cancel(token,'obstacle');qa.advanceTo(1900)}
        else qa.advanceTo(choice.total)
        return {samples,length,bites,result,trace:qa.trace().filter(e=>e.actor==='a').map(e=>[e.phase,e.ms]),hunger:qa.read().hunger}
      }
    },{name,copies,weather})
    await views('city-'+name+'-start')
    if(['sit','read','eat'].includes(name)){
      await page.evaluate(()=>walk.smartQA.advanceTo(750))
      await views('city-'+name+'-loaded')
    }
    const v=await page.evaluate(()=>window.runCity())
    console.log(name,JSON.stringify(v))
    if(!v.refused){
      assert.equal(v.trace.at(-1)[0],'released')
      if(!['cut','missed-bite'].includes(name))assert(v.trace.some(([p])=>p==='completed'))
      if(name==='sit')assert.equal(v.trace.at(-1)[1],31100)
      if(name==='read')assert.deepEqual([v.samples[1200].gaze,v.samples[2200].gaze],[1,0])
      if(name==='eat'){assert.equal(v.bites.length,9);assert.equal(v.hunger,0);assert(v.trace.some(([p,t])=>p==='completed'&&t===45750))}
      if(name==='wait')assert.deepEqual([15000,15100,15200].map(t=>v.samples[t].toe),[0,.1,0])
      if(name==='wash')assert.equal(v.samples[500].rub,1)
      if(name==='cut'||name==='mow')assert(Math.abs(v.length-(name==='cut'?.81:6+2.5*Math.PI))<.001)
      assert.equal(v.result.length,+['wash','eat','mow'].includes(name))
    }
    await views('city-'+name+'-end')
  }
  await setup(false)
  await page.evaluate(()=>walk.smartQA.start())
  for(let i=0;i<rows.length;i+=2000)await page.evaluate(batch=>walk.smartQA.service.place('smart-object-actions/city',batch),rows.slice(i,i+2000))
  console.log('lookup medians',await page.evaluate(()=>{
    const qa=walk.smartQA,f=walk.site.furniture,b=f.items[31],key=qa.fixture().key
    function time(test){
      const totals=[]
      for(let i=0;i<11;i++){
        const t=performance.now()
        for(let j=0;j<10000;j++)if(!test())throw Error('lookup')
        if(i)totals.push(performance.now()-t)
      }
      totals.sort((a,b)=>a-b)
      return (totals[4]+totals[5])/2
    }
    const a=time(()=>f.nearest(b.x,b.z)===b),c=time(()=>qa.service.lookup(0,b,key)?.length===3)
    if(c>250)throw Error('budget '+c)
    return [a,c]
  }))
}
export async function compare(page,setup,views){
  for(const t of [0,750]){
    await setup(false)
    await page.evaluate(t=>{
      const qa=walk.smartQA
      qa.start()
      const s=qa.service,{key,row}=qa.fixture()
      const query={actor:'a',origin:row.slots[1].approaches.front,access:true,level:0,destination:key,radius:3,route:()=>.36,verb:'smart-object-actions/trial'}
      const choice=s.offers(query).find(o=>o.slots[0]==='1')
      s.request({query,choice,producer:'paired',serial:1,tick:0})
      s.dispatch(0,0);qa.advanceTo(t)
    },t)
    await views('paired-'+t)
    const pairs=await page.evaluate(()=>{
      const qa=walk.smartQA,c=qa.camera,prev=c.clone(),w=walk
      const state=()=>JSON.stringify([qa.trace(),qa.service.save()])
      const initial=state()
      function draw(wide){
        c.copy(prev)
        if(wide){c.fov=66;c.position.set(29.992016,9.655,86.840918);c.lookAt(24.992016,6.255,80.840918)}
        c.updateProjectionMatrix();c.updateMatrixWorld()
        w.render()
        const {calls,triangles}=w.info(),gl=w.renderer.getContext(),pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return {calls,triangles,pixels}
      }
      qa.showActor(false)
      const hidden=[draw(false),draw(true)]
      qa.showActor(true)
      const before=[draw(false),draw(true)]
      if(initial!==state())throw Error('draw mutated timeline')
      qa.service.stop()
      const after=[draw(false),draw(true)]
      c.copy(prev);c.updateMatrixWorld()
      return before.map(({calls,triangles,pixels},i)=>{
        let max=0,coverage=0
        for(let j=0;j<pixels.length;j++)if(j%4!==3){
          max=Math.max(max,Math.abs(pixels[j]-after[i].pixels[j]))
          if(pixels[j]!==hidden[i].pixels[j])coverage++
        }
        return {calls,triangles,coverage,dc:calls-after[i].calls,dt:triangles-after[i].triangles,max,visible:pixels.some((x,i)=>i%4!==3&&x>10)}
      })
    })
    console.log('paired',t,pairs)
    for(const p of pairs)assert(p.coverage>0&&p.visible&&p.dc===0&&p.dt===0&&p.max<=1)
  }
}
