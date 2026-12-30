import assert from 'node:assert/strict'

export async function crossings({page,save,near,down,up,snap,reset,advance}){
  const box=(id,position,half,angle)=>({id,position,half,angle})
  const kerb=h=>box('kerb',[0,.4+h/2,-2],[2,h/2,1])
  const walk=async(key,name)=>{
    await down(key)
    await advance(35/60)
    await snap(name+'-edge')
    await advance(25/60)
    await up(key)
    const end=await advance(.2)
    await snap(name+'-end')
    return end
  }
  for(const [name,h,ceiling,pass] of [['rise',.2,0,true],['high',.201,0,false],
    ['soffit',.2,2.389,false],['exact',.2,2.39,true]]){
    const boxes=[kerb(h)]
    if(ceiling)boxes.push(box('lintel',[0,ceiling,-1.5],[2,.05,1]))
    await reset(name,boxes)
    const end=await walk('w',name)
    save(name,end)
    near(end.d,pass?1.8335:1-Math.sqrt(.29**2-(.29-h)**2))
    near(end.y,pass?.6:.4);assert.equal(end.air,0)
    if(name==='exact'){
      const crown=await page.evaluate(()=>{
        const {avatar,p}=walk,point=avatar.group.position.clone()
        let top=-Infinity
        // --metrics skips the draw. Refresh the attached skin's inverse
        // bind matrices as the renderer does after a rise in the root.
        avatar.group.updateWorldMatrix(true,true)
        avatar.group.updateMatrixWorld(true)
        avatar.model.traverse(mesh=>{
          if(!mesh.isMesh)return
          mesh.skeleton?.update()
          for(let i=0;i<mesh.geometry.attributes.position.count;i++){
            mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld)
            top=Math.max(top,point.y-p.y)
          }
        })
        return top
      })
      save('crown',crown)
      assert(crown>1.6&&crown<=1.74)
    }
    if(pass){
      const back=await walk('s',name+'-back')
      save(name+'-back',back)
      near(back.d,0);near(back.y,.4);assert.equal(back.air,0)
    }
  }
  await reset('drop',[kerb(.201)],'P',[0,.601,-1.8])
  await down('s');await advance(.6);await snap('drop-air')
  const drop=await advance(.4)
  await up('s');await snap('drop-end')
  save('drop',drop)
  assert(drop.air>0&&drop.landings===1&&!drop.falls);near(drop.y,.4)

  for(const [degrees,input] of [[40,true],[45,true],[45,false]]){
    const a=degrees*Math.PI/180,name='slope'+degrees+(input?'W':'idle')
    const y=2.4+.29*(1/Math.cos(a)-1)
    const slope=box('bank',[0,2.4-.05/Math.cos(a),0],[2,.05,2],a)
    await reset(name,[slope],'F',[0,y,0])
    if(input)await down('w')
    await advance(1/60);await snap(name+'-contact')
    const end=await advance(29/60)
    if(input)await up('w')
    await snap(name+'-end')
    save(name,end)
    const d=degrees===40?.6755:-9.81*Math.sin(a)*.125
    near(end.d,d*Math.cos(a));near(end.y,y+d*Math.sin(a));near(end.normal[1],Math.cos(a))
    if(degrees===40)assert.equal((await advance(.2)).state,'supported')
    else{near(Math.hypot(end.vy,end.vz),3.46836);near(end.phase,0);assert(end.slide)}
  }
  for(const [floor,frames] of [['A',240],['B',240],['A',39]]){
    const name=frames===39?'pause':'arts'+floor
    await reset(name,[],floor)
    await down('w')
    const samples=[]
    let previous
    for(let frame=1;frame<=frames;frame++){
      const sample=await page.evaluate(()=>{
        const l=walk.bodyLab,c=walk.controllerTest
        l.advance(1/60)
        const {feet,stone,state}=c.read()
        return {feet,stone,state,shoes:c.shoes()}
      })
      samples.push(sample)
      if(sample.stone!==previous)await snap(name+'-'+frame)
      previous=sample.stone
    }
    await up('w')
    const stop=await advance(.2),idle=await advance(.3)
    const levels=new Set(samples.map(q=>q.stone).filter(Number.isFinite))
    const rest=await page.evaluate(()=>walk.controllerTest.shoes())
    const shoes=samples.filter(q=>q.stone!==undefined).flatMap(q=>q.shoes)
    const swing=Math.min(...shoes.filter(s=>s.drift===null).flatMap(s=>s.gap))
    const drift=Math.max(...shoes.map(s=>s.drift??0))
    save(name,{levels:[...levels],stop,idle,rest,worst:Math.min(...shoes.flatMap(s=>s.gap)),
      drift,swing,plants:shoes.filter(s=>s.drift!==null).length})
    await snap(name+'-stop')
    near(idle.x,stop.x);assert.equal(idle.air,0)
    if(frames===240)assert.equal(levels.size,9)
    else assert(rest.every(s=>s.drift!==null&&s.drift<=.005&&s.gap.every(v=>Math.abs(v)<=.002)))
    assert(drift<=.005&&swing>=.015-1e-6&&shoes.every(s=>Math.min(...s.gap)>=-.002),'Tread clearance '+name)
  }
  for(const grace of [10,11]){
    const name='grace'+grace
    await reset(name,[],'P',[0,.5,0])
    await page.evaluate(grace=>walk.controllerTest.signal({grace}),grace)
    await down('Space');const end=await advance(1/120);await up('Space')
    save(name,end);await snap(name+'-decision')
    assert.equal(end.launches,+(grace===10))
  }
  for(const [ticks,roll] of [[17,false],[18,false],[17,true]]){
    // Back the zero-speed release up by n ticks to give the actual input
    // edge the stated age at the first decision after dry contact.
    const name=roll?'roll':'buffer'+ticks
    await reset(name,[],'P',[0,.4+15.8*ticks*ticks/28800,0])
    await page.evaluate(roll=>{
      walk.p.grounded=false
      walk.controllerTest.signal({roll})
    },roll)
    await down('Space');await advance(1/120);await up('Space')
    const touch=await advance((ticks-1)/120)
    await snap(name+'-touch')
    const end=await advance(1/120)
    save(name,{touch,end});await snap(name+'-decision')
    assert.equal(touch.landings,1)
    assert.equal(end.launches,+(ticks===17&&!roll))
  }
  await reset('focus')
  await down('Space')
  await page.evaluate(()=>{
    walk.activityTest.signal('focus','map',{focus:{owner:'map',page:'map'}})
    if(walk.controls.activity.read().focus?.owner!=='map')throw Error('No focus')
  })
  await up('Space');await advance(.2)
  await page.evaluate(()=>walk.activityTest.signal('focus','map',{focus:null}))
  const resumed=await advance(.2)
  save('focus',resumed);await snap('focus-end')
  assert.equal(resumed.launches+resumed.held,0)
}
