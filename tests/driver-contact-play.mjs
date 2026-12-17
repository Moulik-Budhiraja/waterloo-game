// Run on a fresh ?qa page. Seed only the stopped queue at University and Albert.
export async function contact(page,save,record=false){
  const result=await page.evaluate(async record=>{
    const w=walk,{traffic,cabins,p,phys,avatar,city}=w
    w.freeze()
    const lane=traffic.lanes[9]
    let s=0,best=Infinity
    for(let i=0;i<lane.length;i+=.05){
      const [x,z]=lane.at(i),delta=Math.hypot(x-849.425,z+430.505)
      if(delta<best){best=delta;s=i}
    }
    const d=traffic.spawn(lane,s)
    const at=(u,v)=>[d.x+Math.cos(d.a)*u+Math.sin(d.a)*v,d.z-Math.sin(d.a)*u+Math.cos(d.a)*v]
    const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
    const press=()=>{key('KeyE',true);key('KeyE',false)}
    const check=(ok,msg)=>{if(!ok)throw Error(msg)}
    const frames={},rows=[]
    function vertices(person,match){
      const out=[]
      person.group.updateMatrixWorld(true)
      person.model.traverseVisible(m=>{
        if(!m.isSkinnedMesh)return
        const {skinIndex}=m.geometry.attributes
        for(let i=0;i<skinIndex.count;i++){
          const name=m.skeleton.bones[skinIndex.getX(i)].name
          if(match.test(name))out.push(m.getVertexPosition(i,m.position.clone()).applyMatrix4(m.matrixWorld))
        }
      })
      return out
    }
    const touching=gap=>gap<=.025
    const supported=height=>Math.abs(height)<=.022
    function measure(mutate=false){
      const guests=[...cabins.pool.values()].flat().filter(a=>a.group.visible&&a.group.userData.resident===800000+d.id)
      check(guests.length===1&&avatar.group.visible,'actor count')
      const driver=guests[0]
      if(mutate){
        // Negative controls on the actual skin. Restore local transforms before rendering.
        const hand=avatar.bones.HandR,original=hand.position.clone()
        hand.position.y-=.46
        const [miss]=measure()
        hand.position.copy(original)
        driver.group.position.y+=.22
        const [,air]=measure()
        driver.group.position.y-=.22
        check(!touching(miss)&&!supported(air),'missed displaced hand or floating shoes')
        console.log('negative controls',miss,air)
      }
      const hand=vertices(avatar,/^HandR$/),cloth=vertices(driver,/^ArmL$/)
      const feet=vertices(driver,/^Foot[LR]$/)
      check(hand.length&&cloth.length&&feet.length,'missing skin '+[hand.length,cloth.length,feet.length,p.elapsed,avatar.model.visible])
      let gap=Infinity
      for(const v of hand)for(const c of cloth)gap=Math.min(gap,v.distanceToSquared(c))
      return [Math.sqrt(gap),Math.min(...feet.map(v=>v.y-phys.height(v.x,v.z)))]
    }
    function sample(body,offset,hz,i){
      const t=Math.abs(i)/hz
      const [gap,height]=measure(i===15&&hz===30&&offset===-1.93)
      const row=[body,offset,hz,i,gap,height]
      if(t>=.19&&t<=.63)check(touching(gap),'hand to sleeve '+row)
      if(t>=.4)check(supported(height),'sole to road '+row)
      rows.push(row)
    }
    function view(name,u,v,h){
      const [x,z]=at(u,v),[a,b]=at(-1.36,.14),cam=w.chase.camera
      cam.position.set(x,d.y+h,z);cam.lookAt(a,d.y+.93,b);cam.updateMatrixWorld();w.render()
      frames[name]=w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
    }
    await w.go(...at(-1.93,0),d.a-Math.PI/2)
    for(const body of [2,1])for(const offset of [-1.93,-1.72])for(const hz of [30,24,60]){
      const tick=()=>w.update(1/hz)
      d.id=body===2?100:93;d.body=body;d.velocity=0;d.stunned=10;d.s=s;lane.pose(d)
      traffic.cars=traffic.cars.filter(o=>o.id!==d.id&&Math.hypot(o.x-d.x,o.z-d.z)>85)
      traffic.cars.push(d)
      const [x,z]=at(offset,0)
      p.teleport(x,phys.height(x,z),z,d.a-Math.PI/2)
      w.chase.place(d.a-Math.PI/2,1.18)
      w.update(0,true)
      press()
      for(let i=0;i<Math.round(hz*1.92);i++)tick()
      press()
      check(cabins.pulling?.driver===d&&cabins.pulling.phase==='remove','start')
      const n=Math.floor(.835*hz)
      for(let i=1;i<=n;i++){
        tick()
        check(cabins.pulling?.phase==='remove','aborted '+[body,offset,hz,i])
        sample(body,offset,hz,i)
        if(record&&hz===30&&offset===-1.93&&body===2){
          view('front'+i,-3.45,2.65,1.92)
          view('reverse'+i,-5.2,-3.8,2.75)
        }
      }
      key('KeyS',true);tick();key('KeyS',false)
      for(let i=n-1;i>0;i--){
        sample(body,offset,hz,-i)
        if(record&&hz===30&&offset===-1.93&&body===2){
          view('retreat'+i,-3.45,2.65,1.92)
          view('back'+i,-5.2,-3.8,2.75)
        }
        tick()
      }
      for(let i=0;i<hz*.5;i++)tick()
      check(!cabins.pulling&&traffic.cars.includes(d)&&!city.state.data.history.length,'retreat')
    }
    // Obstruct only the approach, leaving the door, initial stance and landing free.
    d.stunned=10;d.velocity=0;d.s=s;lane.pose(d)
    const [x,z]=at(-1.93,0)
    p.teleport(x,phys.height(x,z),z,d.a-Math.PI/2)
    w.update(0,true)
    press()
    for(let i=0;i<58;i++)w.update(1/30)
    check(cabins.pulling?.phase==='open','obstacle setup')
    const [bx,bz]=at(-1.27,0)
    phys.outdoor.circle(bx,bz,.09,d.y-.1,2)
    press()
    for(let i=0;i<38;i++)w.update(1/30)
    check(!cabins.pulling&&traffic.cars.includes(d)&&!city.state.data.history.length,'obstructed approach')
    return {rows,frames}
  },record)
  for(const [name,data] of Object.entries(result.frames))save(name,Buffer.from(data,'base64'))
  return result.rows
}
