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
  const chest=w.avatar.bones.Chest,at=w.chase.camera.position.clone()
  chest.getWorldPosition(at).project(w.chase.camera)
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
  const seen=count()
  const parts=w.woods.layers.flat(),hide=part=>{
    const all=parts.map(s=>s[part]),shown=all.map(c=>c.visible)
    all.forEach(c=>c.visible=false)
    return ()=>all.forEach((c,i)=>c.visible=shown[i])
  }
  const crowns=hide('crown'),leafless=count()
  const bark=hide('bark'),clear=count()
  crowns();bark()
  m.color.setHex(saved[0]);m.emissive.setHex(saved[1]);m.emissiveIntensity=saved[2]
  w.render()
  return {seen,leafless,clear,share:leafless?seen/leafless:0,whole:clear?seen/clear:0,pitch:w.chase.pitch,sat:!!w.life.seat}
}
export async function leafView(p,{list=seats,report,photo}={}){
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
    await p.keyboard.press('e')
    for(const n of [4,8,12,20,40]){await step(n);await look('standing up')}
    assert.ok(!results.at(-1).sat,'Could not stand at '+s.name)
    await photo?.(s.name+' stood')
  }
  return results
}
export function check(results){
  const bad=results.filter(r=>r.clear<150||r.share<.96||r.whole<.75)
  assert.deepEqual(bad.map(r=>`${r.seat}, ${r.phase} at ${r.pitch.toFixed(3)}: ${r.seen} of ${r.leafless}, ${r.clear} with no trees`),[],'A tree hides the head and shoulders')
}
