import assert from 'node:assert/strict'

// Read ungraded radiance straight from the two real reflection targets.
// Use the camera's own basis (including CubeCamera's inverted FOV).
export async function reflections(page,output){
  const shots=await page.evaluate(async()=>{
    const q=walk.skyQA,{renderer:r,motors,scene}=walk,a=q.audit
    const lake=scene.getObjectByName('Silver Lake'),state=lake.userData.reflections
    const cube=motors.sky,aim=walk.chase.camera,shots=[]
    const original={clock:state.clock,enabled:state.enabled}
    const remote=walk.p
    const sample=(target,camera,x,y,face)=>{
      const half=face===undefined
      const px=half?new Uint16Array(4):new Uint8Array(4)
      r.readRenderTargetPixels(target,x,y,1,1,px,face)
      const rgb=[...px.slice(0,3)].map(v=>half?a.DataUtils.fromHalfFloat(v):v/255)
      const m=camera.projectionMatrix.elements
      const dir=new a.Vector3(((x+.5)*2/target.width-1+m[8])/m[0],
        ((y+.5)*2/target.height-1+m[9])/m[5],-1).transformDirection(camera.matrixWorld)
      const expected=q.service.skyAt({x:remote.x,y:half?lake.position.y:cube.position.y,z:remote.z},dir.toArray()).rgb
      const error=Math.max(...rgb.map((v,c)=>Math.abs(v-expected[c])))
      return {x,y,dir:dir.toArray(),rgb,expected,error}
    }
    // Determine an open ray from coverage alone. Near the quay a
    // positive elevation can still hit the paving or a beach umbrella.
    function opening(){
      const sky=walk.gfx.sky,cam=lake.camera
      const mask=a.target(512,288),pixels=new Float32Array(512*288*4)
      const saved=r.getRenderTarget(),background=scene.background
      const color=r.getClearColor(walk.dome.color.clone()),alpha=r.getClearAlpha()
      const oldLake=lake.visible,oldSky=sky.visible
      try{
        lake.visible=sky.visible=false
        scene.background=null
        r.setClearColor(0xff00ff,1)
        r.setRenderTarget(mask)
        r.clear()
        r.render(scene,cam)
        r.readRenderTargetPixels(mask,0,0,512,288,pixels)
      }finally{
        lake.visible=oldLake;sky.visible=oldSky
        scene.background=background
        r.setRenderTarget(saved)
        r.setClearColor(color,alpha);mask.dispose()
      }
      for(let y=12;y<=122;y+=2)for(let x=8;x<504;x+=2){
        let open=true
        for(let j=-3;j<=3&&open;j++)for(let i=-3;i<=3;i++){
          const k=4*(512*(y+j)+x+i)
          if(pixels[k]!==1||pixels[k+1]!==0||pixels[k+2]!==1){open=false;break}
        }
        if(open)return [x,y]
      }
      throw Error('No unoccluded reflected sky')
    }
    let point
    const old=r.render
    let faces=[]
    r.render=function(s,c,...args){
      if(c.parent===cube)faces.push(cube.children.indexOf(c))
      return old.call(this,s,c,...args)
    }
    // Freeze the planar budget clock. Fog and return must invalidate a
    // stationary view without a movement or elapsed-time refresh.
    const time=performance.now()+300
    state.clock=()=>time
    try{
      for(const sky of ['Clear','Fog','Clear']){
        walk.waterloo.set({sky,minute:780},true,false)
        walk.update(0,true)
        state.enabled=true
        if(!shots.length){motors.moved=true;state.last=-Infinity}
        else motors.moved=false
        const previous=state.updates
        faces=[]
        q.mode('automatic',true)
        walk.render()
        const rt=lake.getRenderTarget(),ct=cube.renderTarget
        point??=opening()
        const plane=sample(rt,lake.camera,...point)
        const lower=sample(rt,lake.camera,115,260)
        const probe=sample(ct,cube.children[2],ct.width/2,ct.height/2,2)
        const bank=sample(rt,lake.camera,220,133)
        const updated=state.updates-previous
        q.mode('automatic')
        const active=faces.slice()
        walk.render()
        shots.push({sky,faces:active,updated,plane,lower,probe,bank,position:aim.position.toArray(),level:lake.position.y,
          planar:lake.material.uniforms.planar.value,error:r.getContext().getError(),png:snap()})
      }
    }finally{Object.assign(state,original);r.render=old;q.mode('automatic')}
    return shots
  })
  for(const [i,shot] of shots.entries()){
    console.log('mirror',shot.sky,shot.updated,shot.faces,shot.plane,shot.probe,shot.bank.rgb)
    output('lake-'+i,shot)
  }
  for(const shot of shots){
    assert.equal(shot.error,0)
    assert.ok(shot.position[1]<0&&shot.position[1]>shot.level)
    assert.equal(shot.updated,1)
    assert.ok(shot.plane.dir[1]>0&&shot.plane.error<=.003)
    assert.ok(shot.lower.error<=.003&&shot.probe.error<=.003)
    assert.deepEqual(shot.faces,[0,1,2,3,4,5])
  }
  assert.notDeepEqual(shots[0].bank.rgb,shots[1].bank.rgb)
  assert.deepEqual(shots[0].bank.rgb,shots[2].bank.rgb)
}
