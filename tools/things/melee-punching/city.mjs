import assert from 'node:assert/strict'
export async function city(page,capture,save,ready){
  const before=await page.evaluate(()=>{
    const rows=[]
    for(const t of [0,150]){
      if(t){tap(0);for(let i=0;i<9;i++)walk.update(1/60)}
      for(const wide of [false,true])rows.push({t,wide,on:q.counters(wide,false),off:q.counters(wide,true)})
    }
    return {rows,audit:walk.city.melee.audit()}
  })
  save({name:'before',...before});console.log('renderer',before.rows)
  for(const {on,off} of before.rows)assert.deepEqual(on,off)
  assert.deepEqual(before.audit.duplicates,[])
  await page.evaluate(async()=>{await walk.go(37.20973231,42.02292283,Math.PI,.92);walk.chase.distance=4.85;walk.update(0,true);walk.render()})
  const pairs=new Map()
  for(const wide of [false,true]){
    for(const name of ['wall','metal','away','glass','heavy','glove','open','restart','failed']){
      const r=await page.evaluate(async({name,wide})=>{
        const glass=['glass','heavy','glove','open'].includes(name)
        setup(glass||['restart','failed'].includes(name)?100:0)
        const {x,y,z}=walk.p
        if(name==='away')q.actor('W',{x:x+.83,z:z+1.34,a:Math.PI})
        const metal=name==='metal',w=metal?.5:.7
        if(!['restart','failed'].includes(name)){
          const box={min:[x-.42-w,y+.1,z+(glass?.55:.64)],max:[x-.42+w,y+(metal?1.85:2),z+(glass?.57:metal?1.44:.84)]}
          q.surface(name,box,glass?'glass':metal?'metal':'masonry')
          if(name==='open')q.surface(name,null)
        }
        q.glove(name==='glove')
        if(['heavy','glove'].includes(name)){q.edge(0,'mouse',true);q.edge(660,'mouse',false)}
        else tap(0)
        q.until('',name==='heavy'||name==='glove'?840:100)
        q.record(wide)
        const first=q.read(),h=first.events.find(e=>e.event==='contact')
        if(name==='restart'||name==='failed'){
          q.until('',200);await q.restart(name==='failed')
          if(q.resumeGeneration(first.generation))throw Error('late generation')
          q.edge(201,'mouse',false)
          tap(1000)
          q.until('',1200)
        }
        if(h)q.redeliver(h.receipt)
        const row=q.read()
        if(name==='glass'){q.until('',1500);window.breach=q.save()}
        return {name,wide,samples:row.samples,parts:row.parts,player:row.player,hp:row.hp,owed:row.owed,contacts:row.events.filter(e=>e.event==='contact'),swings:row.events.filter(e=>e.event==='swing').map(e=>e.witnesses)}
      },{name,wide})
      console.log('M3',JSON.stringify(r));save(r)
      if(name==='wall'||name==='metal')await capture(name+(wide?'-wide':'-close'),wide)
      if(!wide&&name==='wall')await capture('wall-side','side')
      assert.equal(r.contacts.length,name==='restart'?2:1)
      const hit=r.contacts[0]
      if(['wall','metal','away'].includes(name)){
        assert.deepEqual(r.parts,[name==='metal'?90:95])
        assert.equal(hit.cue,name==='metal'?'metal':'solid')
        assert.equal(hit.stop,60);assert.equal(r.owed,0);assert(hit.knock)
        assert.equal(r.swings[0].length,+(name!=='away'))
        assert.deepEqual(r.samples.map(v=>v.kind),['swing','surface'])
        assert.equal(r.samples[1].heard,name==='metal')
        if(name==='away')assert.deepEqual(hit.witnesses,[])
        else assert(r.samples[0].roles.includes('torso'))
      }else if(['glass','heavy','glove'].includes(name)){
        assert.deepEqual(r.parts,[0]);assert.equal(r.hp,100);assert.equal(r.player,name==='glove'?100:95)
        assert.equal(hit.cue,'glass');assert.equal(hit.dose,name==='glass'?20:40)
        assert.equal(r.owed,0)
      }else assert.equal(r.hp,name==='restart'?60:80)
      const trace=r.contacts.map(e=>[e.time,e.cue,e.hp,e.after,e.witnesses])
      if(wide)assert.deepEqual(trace,pairs.get(name))
      else pairs.set(name,trace)
    }
  }
  for(const wide of [false,true]){
    const detail=await page.evaluate(wide=>{
      setup(100);q.remove('W');tap(0);q.until('contact',150)
      const pair=['auto','full'].map(level=>{
        const info=q.forceDetail(level);q.record(wide)
        return {...info,pixels:document.querySelector('#scene').toDataURL()}
      })
      const same=pair[0].pixels===pair[1].pixels
      return {...pair[0],pixels:pair[0].pixels.length,same}
    },wide)
    console.log('detail',detail);save({name:'detail',wide,detail})
    assert(detail.same&&detail.bytes<=836064&&detail.receiver&&detail.pixels>1000)
    const costs=await page.evaluate(wide=>{
      const {ordinary,contacts}=q.costs
      ordinary.length=contacts.length=0
      for(let i=0;i<40;i++){
        setup(100);q.remove('W');tap(0);tap(300);tap(650)
        if(q.until('',1450).hp!==40)throw Error('combo')
        if(!i)q.record(wide)
      }
      return [ordinary,contacts].map(a=>[a.length,a.sort((a,b)=>a-b)[Math.ceil(.95*a.length)-1],a.at(-1)])
    },wide)
    console.log('costs',costs);save({name:'costs',wide,costs})
    assert.equal(costs[1][0],120)
    assert(costs[0][1]<1&&costs[1][1]<3,JSON.stringify(costs))
  }
  const audit=await page.evaluate(async()=>{
    q.leave()
    await walk.go(45.899,42.648,5.342,.22);walk.update(0,true);walk.render()
    localStorage.setItem('qa-breach',JSON.stringify(breach))
    return walk.city.melee.audit()
  })
  save({name:'B audit',audit});assert.deepEqual(audit.duplicates,[])
  await page.reload();await ready()
  const returned=await page.evaluate(async()=>{
    await walk.go(37.20973231,42.02292283,Math.PI,.92);walk.update(0,true);walk.render()
    const q=walk.meleeQA,{x,y,z}=walk.p
    q.isolate();q.restore(JSON.parse(localStorage.getItem('qa-breach')))
    q.surface('glass',{min:[x-1.12,y+.1,z+.55],max:[x+.28,y+2,z+.57]},'glass')
    const row=q.until('',250)
    q.leave()
    return {row,removed:q.audit()}
  })
  save({name:'reload',returned});console.log('reload',returned)
  assert.deepEqual(returned.row.parts,[0]);assert.equal(returned.row.player,95)
  assert.deepEqual(returned.row.events,[]);assert.deepEqual(returned.removed.surfaces,[])
}
