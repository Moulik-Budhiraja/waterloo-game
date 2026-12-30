import * as T from 'three'
import {finish,batch,selectDetail} from '../../../src/things/toys-and-kids-items/render.ts'
import {models} from '../../../src/things/toys-and-kids-items/index.ts'
import {family} from './family.mjs'
function requireOK(x,msg){if(!x)throw Error(JSON.stringify(msg))}
export async function detail({renderer,service,materials,normal,camera,scene,student}){
 const dispose=[],cache=new Map(),groups=[]
 const plans=[...family(service)].sort((a,b)=>models.indexOf(a.model)-models.indexOf(b.model)||a.id.localeCompare(b.id))
 const stats=()=>materials.stats(),gl=renderer.getContext()
 const saved=renderer.shadowMap.enabled
 function render(){
  renderer.info.reset();renderer.render(scene,camera)
  const {calls,triangles}=renderer.info.render
  return {calls,triangles,textures:renderer.info.memory.textures}
 }
 const shot=()=>renderer.domElement.toDataURL().split(',')[1]
 function eye(y,z){
  camera.copy(normal);camera.far=3000;camera.near=.05
  if(z){camera.position.set(0,y,z);camera.lookAt(0,0,0);camera.fov=55}
  else if(y){camera.position.set(-.195958,2.45,2.602633);camera.lookAt(0,.8,0);camera.fov=55}
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 try{
  student.visible=false
  for(let level=0;level<3;level++){
   const entries=[]
   for(const [j,r] of plans.entries()){
    const key=[r.model,r.palette,level].join('/')
    if(!cache.has(key)){
     const d=service.catalogue(r.model)[0],a=await service.load(d,level)
     dispose.push(()=>a.release())
     const view=finish(a,d,materials,r.palette)
     dispose.push(view.release)
     const cost=service.cost(d,level),large=Math.max(...d.data.size)>500
     requireOK(cost.triangles<=(large?[3600,900,200]:[1200,300,80])[level]&&view.group.children.length<=(large?[3,2,1]:[2,1,1])[level]&&!cost.textureBytes,[key,cost])
     cache.set(key,view)
    }
    entries.push({id:r.id,view:cache.get(key),matrix:new T.Matrix4().makeTranslation(-2.8+j%5*1.4,0,-2.1+Math.floor(j/5)*1.4)})
   }
   const b=batch(entries);dispose.push(b.release);groups.push(b.group)
   for(const m of b.group.children)m.frustumCulled=false
  }
  const sets=Array.from({length:28},(_,i)=>{
   const g=groups[i<4?0:i<12?1:2].clone()
   g.position.set((i%4-1.5)*8,0,(Math.floor(i/4)-3)*8)
   return g
  })
  eye(40,60)
  const costs=[]
  for(const shadows of [false,true]){
   renderer.shadowMap.enabled=shadows
   render();const empty=render()
   scene.add(...sets);render();const full=render()
   const calls=full.calls-empty.calls,triangles=full.triangles-empty.triangles
   const factor=shadows?2:1
   requireOK(calls>0&&calls<=96*factor&&triangles>0&&triangles<=209440*factor&&full.textures===empty.textures,{full,empty})
   costs.push({calls,triangles,full,empty})
   scene.remove(...sets)
  }
  const current=stats(),old=materials.pack
  const refresh=materials.retry()
  requireOK(materials.pack===old,'old handles')
  await refresh
  const next=stats()
  requireOK(next.generation>current.generation&&old!==materials.pack&&next.arrays===2&&next.bytes===(next.compressed?6991040:27962000)&&next.peak<=55924000,next)
  scene.add(...sets);render();const grid=shot();scene.remove(...sets)
  renderer.shadowMap.enabled=false
  const pane=new T.Mesh(new T.PlaneGeometry(12,12),new T.MeshPhysicalMaterial({color:0xddeeff,transparent:true,opacity:.13,depthWrite:false}))
  scene.add(pane);dispose.push(()=>{pane.removeFromParent();pane.material.dispose();pane.geometry.dispose()})
  const poses=[[0,0],[1,0],[6,9],[24,36],[96,144]]
  for(let i=0;i<=40;i++){
   const z=i<=20?144-i*108/20:36-(i-20)*27/20
   poses.push([z*2/3,z])
  }
  poses.push([192,288],[384,576],[768,1152])
  const records=[],levels=new Set()
  const pixels=()=>{const a=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
  const delta=(a,b)=>{
   let max=0
   for(let i=0;i<a.length;i++)if((i&3)!==3)max=Math.max(max,Math.abs(a[i]-b[i]))
   return max
  }
  const copies=sets.map(()=>groups.map(g=>g.clone()))
  for(const glass of [false,true])for(const [k,[y,z]] of poses.entries()){
   eye(y,z)
   pane.visible=glass;pane.position.copy(camera.position).multiplyScalar(.5);pane.quaternion.copy(camera.quaternion)
   const draw=g=>{scene.add(g);const cost=render();scene.remove(g);return cost}
   const name=(glass?'glass':'direct')+k
   draw(groups[0]);const reference=pixels()
   await window.saveKids(name+'-reference',shot())
   const errors={}
   const selected=selectDetail(l=>{
    draw(groups[l])
    errors[l]=delta(reference,pixels())
    return errors[l]<=1
   })
   let worst=0,cost
   for(const copy of copies){
    cost=draw(copy[selected])
    worst=Math.max(worst,delta(reference,pixels()))
   }
   requireOK(worst<=1,{name,worst})
   await window.saveKids(name+'-selected',shot())
   records.push({name,y,z,errors,selected,worst,cost});levels.add(selected)
   if(k%10===0)console.log('detail',name,selected)
  }
  // A whole family can jump straight from full to distant when subpixel.
  // Sample intermediate points on the same ray for the middle transition.
  for(let z=153;z<1152&&levels.size<3;z+=9){
   eye(z*2/3,z);pane.visible=false
   const draw=g=>{scene.add(g);const cost=render();scene.remove(g);return cost}
   draw(groups[0]);const reference=pixels()
   const errors={}
   const selected=selectDetail(l=>{
    draw(groups[l]);errors[l]=delta(reference,pixels())
    return errors[l]<=1
   })
   if(levels.has(selected))continue
   const name='transition'+z
   draw(groups[0]);await window.saveKids(name+'-reference',shot())
   const cost=draw(groups[selected]),worst=delta(reference,pixels())
   requireOK(worst<=1,{name,worst})
   await window.saveKids(name+'-selected',shot())
   records.push({name,y:z*2/3,z,errors,selected,worst,cost});levels.add(selected)
  }
  return {levels:[...levels],records,costs,current,next,grid}
 }finally{
  renderer.shadowMap.enabled=saved
  for(const fn of dispose.reverse())fn()
 }
}

export async function vacancy(service,draw){
 const rows=family(service,1).filter(r=>r.at.parent==='case').map(r=>({...r,at:{...r.at,x:r.at.x+1.6,z:r.at.z+1.4}}))
 const canvas=document.createElement('canvas')
 canvas.width=960;canvas.height=540
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 const decode=async data=>{
  const image=new Image()
  image.src='data:image/png;base64,'+data
  await image.decode();ctx.drawImage(image,0,0)
  return ctx.getImageData(0,0,960,540).data
 }
 const diff=(a,b)=>{
  let max=0
  for(let j=0;j<a.length;j++)max=Math.max(max,Math.abs(a[j]-b[j]))
  return max
 }
 const frames=[]
 for(const level of [0,1,2]){
  frames[level]=[]
  for(const vacant of [false,true]){
   const units=rows.filter(r=>!vacant||r.role!=='block/3')
   requireOK(units.length===(vacant?9:10),units.length)
   const shots=await draw({zone:'case',level,units})
   const data={}
   for(const [name,png] of Object.entries(shots)){
    await window.saveKids('well'+level+'-'+Number(vacant)+'-'+name,png)
    data[name]=await decode(png)
   }
   frames[level].push(data)
  }
 }
 const result={}
 for(const name of Object.keys(frames[0][0])){
  const gap=frames.map(([a,b])=>diff(a[name],b[name]))
  const level=selectDetail(l=>frames[l].every((x,i)=>diff(x[name],frames[0][i][name])<=1))
  requireOK(!gap[0]||gap[level]>0,{name,gap})
  result[name]={gap,level}
 }
 requireOK(result.vacancy.gap[0]>1,result)
 return result
}
