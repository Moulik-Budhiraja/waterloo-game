// Run on a fresh ?qa page. Seed only the stopped queue at University and Albert.
export async function opening(page,save,record=false){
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
    function view(name,u,v,h){
      const [x,z]=at(u,v),[a,b]=at(-1.36,.14),cam=w.chase.camera
      cam.position.set(x,d.y+h,z);cam.lookAt(a,d.y+.93,b);cam.updateMatrixWorld();w.render()
      frames[name]=w.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]
    }
    await w.go(...at(-1.72,.75),d.a-Math.PI/2)
    const starts=body=>[
      [-1.32,.75],[-1.29,.75],[-1.4,.76],[-1.32,0],[-1.32,-.6],
      ...([0,2].includes(body)?[[-1.72,.75],[-1.72,-.6],[-1.72,0],[-1.93,0]]:[])
    ]
    for(const body of [0,1,3,2])for(const [u,v] of starts(body))for(const hz of [30,24,60]){
      d.id=body===0?132:100;d.body=body;d.velocity=0;d.stunned=10;d.s=s;lane.pose(d)
      traffic.cars=traffic.cars.filter(o=>o.id!==d.id&&Math.hypot(o.x-d.x,o.z-d.z)>85)
      traffic.cars.push(d)
      const [x,z]=at(u,v)
      p.teleport(x,phys.height(x,z),z,d.a-Math.PI/2)
      w.update(0,true)
      w.chase.place(d.a-Math.PI/2,1.18)
      key('KeyE',true)
      // Check the skinned shoes, not the walker origin. A stationary
      // support foot must remain on the road throughout each weight shift.
      const anchors=new Map()
      function support(t){
        const soles=[/^FootL$/,/^FootR$/].map(match=>vertices(avatar,match))
        const heights=soles.map(vs=>Math.min(...vs.map(a=>a.y-phys.height(a.x,a.z))))
        const info=[body,u,v,hz,t,...heights]
        check(Math.abs(Math.min(...heights))<=.022,'unsupported '+info)
        if(t>=.05&&t<=1.81){
          const phase=[.31,.864,1.43,1.64,1.81].findIndex(end=>t<=end+1e-8)
          const side=1-phase%2,vs=soles[side]
          const center=vs.reduce((p,a)=>p.add(a),vs[0].clone().set(0,0,0)).divideScalar(vs.length)
          if(!anchors.has(phase))anchors.set(phase,center)
          const anchor=anchors.get(phase)
          check(Math.abs(heights[side])<=.022&&Math.hypot(center.x-anchor.x,center.z-anchor.z)<.005,'stance drift '+info)
        }
        return Math.min(...heights)
      }
      let handle
      const path=[]
      for(let i=1;i<=Math.ceil(hz*1.9);i++){
        w.update(1/hz)
        const door=cabins.doors.get(body)
        check(door?.root.visible,'no door '+[body,u,v,hz,i])
        door.root.updateMatrixWorld(true)
        const leaf=door.hinge.children[0]
        // Locate the chrome bar on the loaded mesh independently of the IK.
        if(!handle){
          const {position,_surface}=leaf.geometry.attributes
          const chrome=[]
          for(let j=0;j<position.count;j++){
            const v=leaf.position.clone().fromBufferAttribute(position,j)
            if(_surface.getX(j)===3&&v.x<-.8&&v.y>.75&&v.y<1&&Math.abs(v.z)<.15)chrome.push(v)
          }
          check(chrome.length>3,'missing chrome')
          const min=chrome[0].clone(),max=min.clone()
          for(const v of chrome){min.min(v);max.max(v)}
          check(Math.abs(max.z-min.z-.184)<.003,'bar length')
          handle=min.clone().lerp(max,.5);handle.x=min.x
        }
        const target=leaf.localToWorld(handle.clone())
        const gap=match=>Math.min(...vertices(avatar,match).map(a=>a.distanceTo(target)))
        const row=[body,u,v,hz,i,door.hinge.rotation.y,gap(/^HandL$/),gap(/^ForeL$/)]
        const t=i/hz
        if(t<.72)check(!row[5],'door moved before reach')
        if(t>=.72&&t<=1.08){
          check(row[6]<.021,'missed handle '+row)
          if(i===Math.ceil(.9*hz)){
            const hand=avatar.bones.HandL,original=hand.position.clone()
            hand.position.y-=.36
            check(gap(/^HandL$/)>.1,'displacement went undetected')
            hand.position.copy(original)
          }
        }
        if(t>=1.08)check(Math.abs(row[5]+1.14)<1e-5,'incomplete swing')
        const actors=[...cabins.pool.values()].flat().filter(a=>a.group.visible&&a.group.userData.resident===800000+d.id)
        check(actors.length===1&&avatar.model.visible,'actor visibility')
        const pos=avatar.group.position.clone()
        check(!path.length||path.at(-1).pos.distanceTo(pos)<3.6/hz,'jump')
        path.push({pos,angle:row[5]})
        const inv=leaf.matrixWorld.clone().invert()
        function panel(match){
          const skin=vertices(avatar,match).map(a=>a.applyMatrix4(inv))
          return Math.max(-1,...skin.filter(a=>a.z<.18&&a.z>-.92&&a.y>.22&&a.y<[.944,1.089,.972,.917][body]).map(a=>a.x+[.907,.965,.88,.92][body]))
        }
        row.push(panel(/^HandL$/),panel(/^ForeL$/),support(t))
        if(t>=.72&&t<=1.08)check(row[8]<0&&row[9]<0,'panel penetration '+row)
        if(v===.75&&t>.55&&t<1.46){
          const upper=vertices(avatar,/Head|Chest|Spine|ArmL/).map(a=>a.applyMatrix4(inv))
          const hit=upper.find(a=>a.z<.18&&a.z>-.92&&a.y>.22&&a.y<[1.388,1.707,1.498,1.357][body]&&a.x<-.53&&a.x>=-[.907,.965,.88,.92][body]-.01)
          check(!hit,'window clearance '+[body,hz,i,hit?.x,hit?.y,hit?.z])
        }
        rows.push(row)
        if(record&&hz===30&&v===.75&&u===-1.72){
          if([1,14,20,22,24,26,28,30,32,33,36,39,48,57].includes(i)){
            view('side'+body+'-'+i,-3.8,-1.9,1.55)
            view('above'+body+'-'+i,-1.35,.15,5)
          }
        }
      }
      key('KeyE',false)
      check(cabins.prompt(p.elapsed)==='Pull driver out','held E advanced')
      key('KeyS',true)
      for(let j=1;j<=Math.ceil(1.86*hz)+1;j++){
        w.update(1/hz)
        key('KeyS',false)
        support(1.86-j/hz)
        if(!cabins.pulling)break
        const prior=path[Math.round(1.86*hz)-j-1]
        if(!prior)continue
        const door=cabins.doors.get(body)
        check(prior.pos.distanceTo(avatar.group.position)<1.9/hz&&Math.abs(prior.angle-door.hinge.rotation.y)<2.6/hz,'retreat')
      }
      check(!cabins.pulling&&traffic.cars.includes(d)&&!city.state.data.history.length,'consequence')
      // Interrupt while the latch is moving. Check reverse grip on the actual mesh.
      traffic.cars=traffic.cars.filter(o=>o===d||Math.hypot(o.x-d.x,o.z-d.z)>85)
      d.velocity=0;d.stunned=10;d.s=s;lane.pose(d)
      p.teleport(x,phys.height(x,z),z,d.a-Math.PI/2)
      w.update(0,true)
      press()
      check(cabins.pulling?.driver===d,'interruption setup '+[body,u,v,hz])
      const n=Math.round(.96*hz)
      for(let j=1;j<=n;j++){w.update(1/hz);support(j/hz)}
      key('KeyS',true)
      for(let j=n-1;j>=0;j--){
        w.update(1/hz)
        key('KeyS',false)
        support(j/hz)
        if(j===0)continue
        const door=cabins.doors.get(body),prior=path[j-1]
        check(Math.abs(prior.angle-door.hinge.rotation.y)<.001&&prior.pos.distanceTo(avatar.group.position)<.01,'reverse motion '+[body,u,v,hz,j,prior.angle,door.hinge.rotation.y,prior.pos.distanceTo(avatar.group.position),cabins.pulling?.phase,d.x,d.z,p.x,p.z])
        if(j/hz>=.72){
          const target=door.hinge.children[0].localToWorld(handle.clone())
          check(vertices(avatar,/^HandL$/).some(a=>a.distanceTo(target)<.021),'reverse grip')
        }
      }
      w.update(1/hz)
      check(!cabins.pulling&&traffic.cars.includes(d)&&!city.state.data.history.length,'interrupted swing')
    }
    for(const v of [.75,-.6]){
      const [x,z]=at(-1.72,v)
      p.teleport(x,phys.height(x,z),z,d.a-Math.PI/2)
      d.stunned=10;d.velocity=0
      w.update(0,true)
      const [bx,bz]=at(-1.36,.32)
      phys.outdoor.circle(bx,bz,.07,d.y-.1,2)
      press()
      check(!cabins.pulling&&!city.state.data.history.length,'blocked stance')
    }
    return {rows,frames}
  },record)
  for(const [name,data] of Object.entries(result.frames))save(name,Buffer.from(data,'base64'))
  return result.rows
}
