// Run on a fresh, disposable ?qa page. Reset the same stopped car between trials.
export async function interruptions(page,saveFrame){
  for(const west of [false,true]){
    if(west)await page.reload({waitUntil:'commit'})
    await page.waitForFunction(()=>window.walk,undefined,{timeout:120000})
    const frames=await page.evaluate(async west=>{
      const w=walk,{traffic,cabins,crowd,city,p}=w,frames={}
      w.freeze()
      const lane=traffic.lanes[west?8:10],s=west?453:2220
      const [cx,cz]=lane.at(s),id=800132
      const at=(u,v)=>[d.x+Math.cos(d.a)*u+Math.sin(d.a)*v,d.z-Math.sin(d.a)*u+Math.cos(d.a)*v]
      const d=traffic.spawn(lane,s)
      d.id=132;d.body=west?1:0;d.velocity=0;d.stunned=10
      const [x,z]=at(-1.73,0)
      traffic.id=Math.max(traffic.id,133)
      const reset=()=>{traffic.cars=traffic.cars.filter(o=>o.id!==132&&Math.hypot(o.x-cx,o.z-cz)>25);traffic.cars.push(d)}
      reset()
      await w.go(x,z,d.a-Math.PI/2)
      console.log('approach',west,x,z,d.a)
      const base=structuredClone(city.state.data)
      const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
      const press=()=>{key('KeyE',true);key('KeyE',false)}
      let trial='',count=0
      const check=(ok,msg)=>{if(!ok)throw Error(trial+' '+msg)}
      function pose(){
        const visible=cabins.group.children.filter(o=>o.visible)
        const player=visible.filter(o=>o.userData.resident===undefined)
        if(w.avatar.group.visible)player.push(w.avatar.group)
        const driver=visible.filter(o=>o.userData.resident===id)
        for(const r of crowd.selected)if(r.id===id&&r.actor?.person.group.visible)driver.push(r.actor.person.group)
        check(player.length===1&&driver.length===1,'actor counts '+[player.length,driver.length])
        const door=[...cabins.doors.values()].find(o=>o.root.visible)
        return [player[0].position.clone(),driver[0].position.clone(),door?.hinge.rotation.y??0]
      }
      function save(name,u=-4.4,v=2.3,h=2){
        const cam=w.chase.camera,[a,b]=at(u,v),[i,j]=at(-.93,0)
        cam.position.set(a,d.y+h,b);cam.lookAt(i,d.y+.86,j);cam.updateMatrixWorld();w.render()
        frames[(west?'west':'east')+'-'+name]=w.renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]
      }
      for(const hz of [24,30,60])for(const phase of ['remove','enter']){
        const end=Math.ceil((phase==='remove'?.84:1.05)*hz-1e-8)
        for(const code of ['KeyS','KeyW','KeyA','KeyD','Space'])for(const n of [2,Math.floor(end/2),Math.round(hz*(phase==='remove'?2/3:23/30)),end-1,end]){
          trial=[west,hz,phase,code,n].join('/')
          const capture=code==='KeyS'&&hz===(west?30:60)&&n===Math.round(hz*(phase==='remove'?2/3:23/30))
          const tick=()=>{w.update(1/hz);return pose()}
          const run=n=>{for(let i=0;i<n;i++)tick()}
          reset();d.s=s;lane.pose(d);d.velocity=0;d.stunned=10
          city.state.data=structuredClone(base)
          p.teleport(x,w.phys.height(x,z),z,d.a-Math.PI/2)
          w.update(0,true)
          press();run(Math.round(hz*1.92));press()
          if(phase==='enter'){run(Math.ceil(hz*.84));press()}
          check(cabins.pulling?.phase===phase,'phase '+cabins.pulling?.phase)
          const actor=phase==='enter'?0:1
          const path=[pose()]
          for(let j=0;j<n;j++)path.push(tick())
          const done=cabins.pulling?.phase!==phase
          check(done===(n===end),'threshold')
          const car=cabins.pulling?.car??city.drive.car
          if(capture)save(phase+'-before')
          key(code,true)
          let last=path.at(-1),now=tick()
          key(code,false)
          if(capture){save(phase+'-after');save(phase+'-wide',-7,-5,4)}
          if(!done){
            let max=0,angle=0
            for(let i=1;i<path.length;i++){
              max=Math.max(max,path[i][actor].distanceTo(path[i-1][actor]))
              angle=Math.max(angle,Math.abs(path[i][2]-path[i-1][2]))
            }
            for(let j=1;;j++){
              check(last[actor].distanceTo(now[actor])<=max+.012,'displacement '+last[actor].distanceTo(now[actor])+' vs '+max)
              check(Math.abs(last[2]-now[2])<=Math.max(angle,1.14*1.5/(hz*.36))+.001,'hinge')
              if(j<=n){
                check(Math.abs(now[2]-path[n-j][2])<.001,'door path')
                check(now[actor].distanceTo(path[n-j][actor])<.025,'pose path')
              }
              if(!cabins.pulling)break
              if(capture&&j===Math.round(.34*hz))save(phase+'-reverse')
              check(j<2*hz,'stalled')
              last=now;now=tick()
            }
          }
          const data=city.state.data,taken=done&&phase==='enter'
          check(data.history.filter(v=>v.startsWith('Assault')).length===Number(done||phase==='enter'),'assault')
          check(!!city.drive.car===taken&&data.taken.length===+taken&&!data.keys.length&&data.history.filter(v=>v.startsWith('Car theft')).length===+taken,'ownership')
          cabins.cancel(city)
          if(city.drive.car)city.leave(true)
          if(car)city.drive.unstore(car)
          crowd.encounters.active.delete(id);crowd.next=0
          count++
        }
        console.log('passed',west,hz,phase,count)
      }
      city.state.data=base;city.state.save()
      return frames
    },west)
    for(const [name,jpg] of Object.entries(frames))saveFrame(name,Buffer.from(jpg,'base64'))
  }
}
