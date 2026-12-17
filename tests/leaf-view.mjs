import assert from 'node:assert/strict'
import {plot} from '../src/arts-furniture.ts'

// Seats under the young trees beside the Pride path, and seats clear of them:
// u and v in the path's frame, the side the sitter faces and the approach.
export const seats=[
  {name:'yellow',u:-1.63,v:1.9,face:1},
  {name:'silver',u:5.3,v:9.04,face:1},
  {name:'west bench',u:-3.05,v:14.5,face:1},
  {name:'table',u:1.6,v:6.65,face:-1},
  // The outer places, and the other silver bench.
  {name:'yellow north',u:-1.63,v:1.3,face:1},
  {name:'yellow south',u:-1.63,v:2.5,face:1},
  {name:'silver north',u:5.3,v:8.44,face:1},
  {name:'silver south',u:5.3,v:9.64,face:1},
  {name:'second silver',u:5.3,v:16.2,face:1}
]
// Paint the player magenta and count the pixels above the chest, with the
// trees drawn and without them. Thin branches may cross the view, so the
// leaves are also counted on their own.
const measure=()=>{
  const w=walk,gl=w.renderer.getContext(),canvas=w.renderer.domElement
  const eye=w.chase.camera.position.clone(),at=eye.clone()
  const place=b=>{const v=w.avatar.bones[b].getWorldPosition(at.clone()).project(w.chase.camera);return [v.x,v.y,v.z]}
  const head=place('Head'),hips=place('Hips')
  w.avatar.bones.Chest.getWorldPosition(at).project(w.chase.camera)
  const W=canvas.width,H=canvas.height,top=Math.max(0,Math.floor((at.y*.5+.5)*H))
  const pixels=new Uint8Array(W*(H-top)*4)
  const count=()=>{
    w.render();gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.readPixels(0,top,W,H-top,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    let n=0
    for(let i=0;i<pixels.length;i+=4)if(pixels[i]>165&&pixels[i+2]>165&&pixels[i+1]<105)n++
    return n
  }
  const m=w.avatar.material,saved=[m.color.getHex(),m.emissive.getHex(),m.emissiveIntensity]
  m.color.setHex(0);m.emissive.setHex(0xff00ff);m.emissiveIntensity=4
  // A passing pedestrian can hide the sitter even in the treeless control.
  // Exclude the crowd only during readback, at the same instant in all
  // three passes. Keep normal motion and the original view for photos.
  const crowd=w.crowd.group,visible=crowd.visible
  let seen,leafless,clear
  const parts=w.woods.layers.flat(),hide=part=>{
    const all=parts.map(s=>s[part]),shown=all.map(c=>c.visible)
    all.forEach(c=>c.visible=false)
    return ()=>all.forEach((c,i)=>c.visible=shown[i])
  }
  let crowns,bark
  try{
    crowd.visible=false
    seen=count()
    crowns=hide('crown');leafless=count()
    bark=hide('bark');clear=count()
  }finally{
    crowns?.();bark?.();crowd.visible=visible
    m.color.setHex(saved[0]);m.emissive.setHex(saved[1]);m.emissiveIntensity=saved[2]
    w.render()
  }
  // Size of the head and torso on screen in pixels, for the absolute checks.
  const tall=Math.abs(head[1]-hips[1])*.5*H
  return {seen,leafless,clear,head,hips,tall,fill:clear/(tall*tall),arm:w.chase.arm,eye:eye.toArray(),yaw:w.chase.yaw,drawn:w.avatar.group.visible&&w.avatar.model.visible,share:leafless?seen/leafless:0,whole:clear?seen/clear:0,pitch:w.chase.pitch,sat:!!w.life.seat}
}
export const sweep={from:.4,to:-.9,step:.02}
export async function leafView(p,{list=seats,report,photo,turn=sweep,frame}={}){
  const results=[]
  await p.evaluate(()=>{walk.freeze();walk.waterloo.set({minute:760,sky:'Clear'});walk.waterloo.tick(true)})
  const step=n=>p.evaluate(n=>{for(let i=0;i<n;i++)walk.update(1/60);walk.render()},n)
  for(const s of list){
    const [x,z]=plot(s.u,s.v),[a,b]=plot(s.u+s.face*.88,s.v)
    await p.evaluate(([x,z,a,b])=>walk.go(a,b,Math.atan2(a-x,b-z)),[x,z,a,b])
    await p.evaluate(()=>walk.freeze())
    const look=async phase=>{const r={seat:s.name,phase,...await p.evaluate(measure)};results.push(r);report?.(r)}
    const pitch=async v=>{await p.evaluate(v=>walk.chase.rotate(0,(v-walk.chase.pitch)/.0036),v);await step(2)}
    await step(30)
    await p.keyboard.press('e')
    for(const n of [20,20,30,110]){await step(n);await look('sitting down')}
    assert.ok(results.at(-1).sat,'Could not sit at '+s.name)
    await photo?.(s.name+' low')
    for(const v of [.19,.2,.21,.22,.23,.24,.25]){await pitch(v);await look('tilt up')}
    await step(60);await look('held');await photo?.(s.name+' high')
    for(const v of [.235,.215,.195,.18]){await pitch(v);await look('tilt down')}
    await pitch(.25)
    // Turn back and forth past the stems behind the seat, then once more
    // after standing up. Every small step is a drawn frame.
    const rotate=async(phase,by=turn.step)=>{
      const start=await p.evaluate(()=>walk.chase.yaw),base=Math.atan2(a-x,b-z)
      const n=Math.round((turn.from-turn.to)/by)
      for(const way of [-1,1])for(let i=0;i<=n;i++){
        const offset=way<0?turn.from-i*by:turn.to+i*by,yaw=base+Math.PI+offset
        await p.evaluate(v=>walk.chase.rotate((walk.chase.yaw-v)/.004,0),yaw)
        await step(i?1:40)
        await look(phase+(way<0?' left':' right'))
        const r=results.at(-1);r.offset=offset;r.first=!i
        assert.ok(Math.abs(r.yaw-yaw)<1e-6,'The camera changed the chosen direction')
        await frame?.(s.name,phase,way,i,r)
      }
      await p.evaluate(v=>walk.chase.rotate((walk.chase.yaw-v)/.004,0),start);await step(40)
    }
    await rotate('turn seated')
    await p.keyboard.press('e')
    for(const n of [4,8,12,20,40]){await step(n);await look('standing up')}
    assert.ok(!results.at(-1).sat,'Could not stand at '+s.name)
    await photo?.(s.name+' stood')
    await rotate('turn standing',turn.step*2)
  }
  return results
}
// A grown trunk is wider than the player. The arm must still stop in front of
// it and draw the player there.
export async function solidView(p){
  const r=await p.evaluate(async()=>{
    const w=walk;w.freeze()
    for(const t of w.woods.grid.around(22,73,220)){
      if(t.sx<.55||t.type===2||Math.hypot(t.x-22,t.z-73)>200)continue
      for(let k=0;k<8;k++){
        const yaw=k*Math.PI/4,x=t.x-2.7*Math.sin(yaw),z=t.z-2.7*Math.cos(yaw)
        if(w.phys.blocked(x,w.phys.height(x,z)+.2,z)||w.plan.at(x,z)||w.phys.wet(x,z))continue
        await w.go(x,z,yaw,.2);w.freeze()
        w.chase.rotate((w.chase.yaw-yaw)/.004,0)
        for(let i=0;i<60;i++)w.update(1/60)
        w.render()
        return {x:t.x,z:t.z,arm:w.chase.arm,gap:Math.hypot(t.x-w.p.x,t.z-w.p.z)}
      }
    }
  })
  const view={...r,...await p.evaluate(measure)}
  assert.ok(view.arm<view.gap-.2,`The arm reaches ${view.arm} past a trunk at ${view.gap}`)
  assert.ok(view.drawn&&view.seen>4000,'The player is lost beside a trunk')
  return view
}
// Each frame must show a whole, well placed head and torso before the trees
// are compared, so an empty view can no longer match another empty view.
export function framed(r){
  return r.drawn&&r.arm>2.2&&r.tall>38&&r.fill>.16&&r.seen>150&&
    [r.head,r.hips].every(([x,y,z])=>Math.abs(x)<.8&&Math.abs(y)<.9&&z<1)
}
// Distance the lens moves between two frames of one turn.
export function travel(results){
  let most=0
  for(const [i,r] of results.entries())if(i&&r.offset!==undefined&&!r.first){
    const q=results[i-1].eye;most=Math.max(most,Math.hypot(r.eye[0]-q[0],r.eye[1]-q[1],r.eye[2]-q[2])/Math.abs(r.offset-results[i-1].offset))
  }
  return most
}
export function check(results){
  const lost=results.filter(r=>!framed(r))
  assert.deepEqual(lost.slice(0,12).map(r=>`${r.seat}, ${r.phase} at ${(r.offset??0).toFixed(2)}: arm ${r.arm.toFixed(2)}, ${r.seen} pixels`),[],lost.length+' frames do not show the player')
  // The arm reaches at most 5.8 m, so the lens moves 5.8 m per radian.
  const moved=travel(results)
  assert.ok(moved<7,`The lens jumps ${moved.toFixed(1)} m per radian`)
  const bad=results.filter(r=>r.share<.96||r.whole<.75)
  assert.deepEqual(bad.map(r=>`${r.seat}, ${r.phase} at ${r.pitch.toFixed(3)}: ${r.seen} of ${r.leafless}, ${r.clear} with no trees`),[],'A tree hides the head and shoulders')
}
