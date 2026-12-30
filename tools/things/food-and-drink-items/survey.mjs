import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'

export async function survey({page,place,tick,click,read,market,rows,B,D,C,restart},out,n){
 const names=market?['C']:['B','D']
 async function pair(name,view,frame){
  const data=await page.evaluate(async frame=>{
   const w=walk,c=w.chase.camera,old=c.clone(),r=w.rooms.active
   const at=(u,y,v)=>{const [x,z]=r.world(u,v);return [x,r.y+y,z]}
   const renderer=w.renderer,gl=renderer.getContext(),original=renderer.renderBufferDirect
   const pixels=()=>{const bytes=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,bytes)
    return bytes}
   let direct
   renderer.renderBufferDirect=function(...args){
    const [, , ,material,obj]=args
    const count=this.info.render.calls,t=this.info.render.triangles
    const result=original.apply(this,args)
    if(obj.name.startsWith('serving-')){
     const k=material.isMeshDepthMaterial||material.isMeshDistanceMaterial?'shadow':'colour'
     direct[k][0]+=this.info.render.calls-count;direct[k][1]+=this.info.render.triangles-t
    }
    return result
   }
   function stable(){
    const samples=[]
    for(let i=0;i<8;i++){
     direct={colour:[0,0],shadow:[0,0]}
     w.render()
     const {calls,triangles}=w.info(),prev=samples.at(-1)
     samples.push([calls,triangles])
     if(prev&&prev[0]===calls&&prev[1]===triangles)return {samples,direct}
    }
    throw Error('unstable draw')
   }
   try{
    if(frame){
     c.position.set(...at(...frame));c.lookAt(...at(...frame.slice(3)));c.fov=frame[6]
     c.updateProjectionMatrix();c.updateMatrixWorld(true)
    }
    const full=stable(),a=pixels(),image=renderer.domElement.toDataURL()
    foodLab.show(false)
    const hidden=stable(),b=pixels()
    foodLab.show(true);const back=stable(),d=pixels()
    let changed=0,noise=0,max=0
    for(let i=0;i<a.length;i+=4){
     let diff=0
     for(let j=i;j<i+3;j++){
      diff=Math.max(diff,Math.abs(a[j]-b[j]))
      noise=Math.max(noise,Math.abs(a[j]-d[j]))
     }
     if(diff)changed++
     max=Math.max(max,diff)
    }
    return {full,hidden,back,changed,max,noise,image,room:r.l.b.id,eye:c.position.toArray(),fov:c.fov,
     gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)}
   }finally{foodLab.show(true);renderer.renderBufferDirect=original;c.copy(old);c.updateMatrixWorld(true)}
  },frame)
  const {image,...sample}=data
  writeFileSync(join(out,name+'-'+view+'.png'),Buffer.from(image.split(',')[1],'base64'))
  console.log(name,view,sample.full.samples.at(-1),sample.hidden.samples.at(-1),sample.full.direct,sample.changed,sample.max,sample.noise)
  rows.push({name,view,...sample})
  assert.deepEqual(sample.full.samples.at(-1),sample.back.samples.at(-1))
  if(view==='detail'||view==='snacks')assert(sample.changed>0)
  if(view==='flight')assert(sample.max<=Math.max(2,sample.noise))
 }
 const press=async()=>{await page.keyboard.down('e');await tick(2);await page.keyboard.up('e');await tick(1)}
 for(const name of names){
  const pose={B,C,D}[name]
  if(name==='D'){
   await press();await tick(57);await click();await tick(60);await click();await tick(60)
   const sip=await read('sip')
   assert.equal(sip.cash,43);assert.equal(sip.item.left,2);assert.equal(sip.doses.length,1)
   await place(D)
  }
  const entry=await page.evaluate(async()=>{
   const displays=await foodLab.displays(),w=walk,r=w.rooms.active
   const points=foodLab.census().offers.filter(x=>x.id.startsWith(r.l.b.id+'/'))
   return {displays,points,level:r.level,xyz:[w.p.x,w.p.y,w.p.z],blocked:w.info().blocked,wet:w.info().wet}
  })
  assert(!entry.blocked&&!entry.wet&&entry.level===1&&entry.points.length,JSON.stringify(entry))
  assert(entry.displays.every(d=>d.ready))
  console.log(name,entry.points.length,entry.displays)
  rows.push({name,...entry})
  if(n===9){
   await pair(name,'chase')
   await pair(name,'wide',pose.slice(5))
   if(name==='B'){
    await pair(name,'detail',[4.52,1.095,7.911,5.398,1.095,7.911,55])
    await pair(name,'flight',[5.398,96,7.149,5.398,1.095,7.148,55])
   }else await pair(name,'snacks',await page.evaluate(()=>foodLab.snack()))
  }
 }
 if(n===9&&!market){
  const carton=readFileSync(join(out,'carton.glb')).toString('base64')
  const {images,...metrics}=await page.evaluate(data=>foodLab.budget(data),carton)
  for(const [name,src] of Object.entries(images))writeFileSync(join(out,name+'.png'),Buffer.from(src,'base64'))
  console.log('stress',metrics.stress)
  rows.push(metrics)
  assert(metrics.stress.pass)
  assert(metrics.parity.every(p=>!p.accepted&&p.pixels))
 }
 if(n===8&&!market){
  await place(B)
  await tick(1)
  await page.keyboard.press('p')
  await page.locator('#phonePanel button').filter({hasText:/unpack/i}).first().click({timeout:9000})
  await tick(30)
  const before=await read('back at B')
  async function atTable(){
   const pose=await page.evaluate(async()=>{
    const w=walk,r=w.rooms.active
    await foodLab.displays()
    for(const target of foodLab.tables()){
     const {x,y,z}=target
     for(const dx of [-.86,.86,0])for(const dz of [0,-.85,.85]){
      if(Math.hypot(dx,dz)>1.01||!dx&&!dz)continue
      const yaw=Math.atan2(dx,dz)
      w.p.teleport(x+dx,r.y,z+dz,yaw)
      w.chase.place(yaw,.49);w.update(0,true)
      if(!w.info().blocked&&/Set down|Pick up Pop/.test(document.querySelector('#act').innerText))
       return {x,y,z,dx,dz,yaw}
     }
    }
    throw Error('No reachable place setting')
   })
   console.log('table',pose)
   return pose
  }
  await atTable()
  await press()
  const placed=await read('on table')
  assert(!placed.item)
  assert(placed.models.some(m=>m.id===before.id))
  const png=await page.evaluate(()=>{
   const w=walk,c=w.chase.camera,old=c.clone(),u=foodLab.receipt().units.find(u=>u.left)
   const [x,y,z]=w.inventoryQA.service.get(u.id).place.xyz
   try{
    c.position.set(x-.36,y+.37,z+.48);c.lookAt(x,y+.07,z);c.fov=46
    c.updateProjectionMatrix();c.updateMatrixWorld(true);w.render()
    return w.renderer.domElement.toDataURL()
   }finally{c.copy(old);c.updateMatrixWorld(true)}
  })
  writeFileSync(join(out,'table.png'),Buffer.from(png.split(',')[1],'base64'))
  await place(D);await restart();await place(B);await atTable();await press()
  const after=await read('recovered')
  assert.deepEqual([after.id,after.cash,after.item.left,after.sales,after.doses.length],[before.id,43,2,1,1])
 }
}
