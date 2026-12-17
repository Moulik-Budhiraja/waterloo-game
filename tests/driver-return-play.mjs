// Run against a fresh local ?qa game page. Only the stopped queue and obstruction are fixtures.
export async function replay(page,saveFrame){
  for(const mode of ['east','west','blocked','taken']){
    if(mode!=='east')await page.reload({waitUntil:'commit'})
    await page.waitForFunction(()=>window.walk,undefined,{timeout:120000})
    await page.evaluate(()=>walk.freeze())
    await page.evaluate(async mode=>{
      const w=walk,{traffic:t,p,cabins:c,crowd,city}=w
      const west=mode==='west',lane=t.lanes[west?8:10],s=west?453:2220
      const [cx,cz]=lane.at(s),number=mode==='taken'?330:132
      t.cars=t.cars.filter(d=>d.id!==number&&Math.hypot(d.x-cx,d.z-cz)>30)
      t.id=Math.max(t.id,number+1)
      const driver=t.spawn(lane,s)
      driver.id=number;driver.velocity=0;driver.stunned=10
      const next=t.spawn(lane,s-driver.half-2.91);next.velocity=0
      const at=(u,v)=>[driver.x+Math.cos(driver.a)*u+Math.sin(driver.a)*v,driver.z-Math.sin(driver.a)*u+Math.cos(driver.a)*v]
      let [x,z]=at(-1.73,0)
      window.initial=city.state.data.history.length
      window.approach=()=>w.go(x,z,driver.a-Math.PI/2)
      const [px,pz]=at(1.73,0)
      await w.go(px,pz,driver.a+Math.PI/2)
      console.log('start',driver.id,driver.body,x,z,driver.a)
      const id=800000+driver.id
      window.obstruct=()=>{
        const [x,z]=at(-1.72,-.38)
        w.phys.outdoor.circle(x,z,.3,driver.y-.1,2)
      }
      let distance=0,fought=false
      window.verify=()=>{
        const f=crowd.encounters.active.get(id),d=city.state.data
        console.log(mode,f?.mode,f?.walking,city.drive.car?.parking.key,d.owed,d.history.join(','))
        if(d.keys.length||d.history.filter(v=>v.startsWith('Car theft')).length!==+(mode==='taken'))throw Error('ownership')
        if(mode==='taken'&&(!fought||d.owed<48||!city.drive.car))throw Error('expected retaliation and witnessed theft')
        if(mode==='blocked'||mode==='taken'){
          if(!f||f.walking===undefined||distance<1||c.returning)throw Error('lost pedestrian')
        }else if(!t.cars.includes(driver)||f||c.returning)throw Error('lost driver')
      }
      window.tick=n=>{
        for(let i=0;i<n;i++){
          w.update(1/24)
          const f=crowd.encounters.active.get(id)
          const actor=crowd.selected.filter(r=>r.id===id&&r.actor.person.group.visible).length
          const seats=c.group.children.filter(o=>o.visible&&o.userData.resident===id).length
          const cars=t.cars.filter(d=>d.id===driver.id).length
          const expectedCars=Number(!f&&!c.returning)
          if(cars!==expectedCars||actor+seats!==1||actor!==Number(!!f))throw Error('missing or duplicate '+[actor,seats,!!f,c.pulling?.phase,!!c.returning])
          if(f?.mode==='fight')fought=true
          if(f?.walking!==undefined&&f.mode==='return'&&f.speed)distance+=1.45/24
          if(f&&w.phys.vehicles.blocked(f.x,f.y+.16,f.z,.25,1.54))throw Error('walked through queue')
        }
      }
      window.capture=(u,v,h)=>{
        let cam=w.chase.camera,[x,z]=at(u,v),[a,b]=at(-.96,0)
        cam.position.set(x,driver.y+h,z);cam.lookAt(a,driver.y+.89,b);cam.updateMatrixWorld();w.render()
        return w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
      }
      window.back=()=>!!c.returning
    },mode)
    let press=key=>page.keyboard.press(key),tick=n=>page.evaluate(n=>tick(n),n)
    await press('e');await tick(2)
    await page.evaluate(async()=>{if(walk.cabins.pulling)throw Error('passenger');await approach()})
    await press('e');await tick(11)
    await page.evaluate(()=>{if(walk.cabins.pulling?.phase!=='open')throw Error('door failed to open')})
    await page.keyboard.down('s');await tick(11);await page.keyboard.up('s')
    await page.evaluate(async()=>{if(walk.cabins.pulling||walk.city.state.data.history.length!==initial)throw Error('cancel');await approach()})
    await press('e');await tick(12)
    await press('e');await tick(22)
    await page.evaluate(()=>{if(walk.cabins.pulling?.phase!=='vacant')throw Error('missing separate entry choice')})
    if(mode==='taken'){
      await press('e');await tick(24*18);await page.evaluate(()=>verify())
      const owed=await page.evaluate(()=>walk.city.state.data.owed)
      await page.reload({waitUntil:'commit'})
      await page.waitForFunction(()=>window.walk,undefined,{timeout:120000})
      await page.evaluate(owed=>{
        const d=walk.city.state.data
        if(d.keys.length||d.taken.length||d.cash!==45||d.owed!==owed)throw Error('reload')
        console.log('reload',d.owed,d.cash,d.keys.length,d.taken.length)
      },owed)
      continue
    }
    await page.keyboard.down('s');await tick(28);await page.keyboard.up('s')
    if(mode==='blocked'){
      await page.evaluate(()=>obstruct());await tick(24*38);await page.evaluate(()=>verify());continue
    }
    for(let i=0;i<40;i++){
      let found=await page.evaluate(()=>{for(let j=0;j<24&&!back();j++)tick(1);return back()})
      if(found)break
    }
    if(!await page.evaluate(()=>back()))throw Error('no return')
    let save=async(name,...pos)=>saveFrame(mode+'-'+name,Buffer.from(await page.evaluate(pos=>capture(...pos),pos),'base64'))
    await tick(9);await save('wide',-6,5,3.5)
    await tick(7);await save('demo',-3.8,2.2,1.75);await save('reverse',-4,-4,2.8)
    await tick(6);await save('seat',-3.8,1.2,1.6)
    await tick(15);await page.evaluate(()=>verify())
    await save('junction',-11,14,24)
  }
}
