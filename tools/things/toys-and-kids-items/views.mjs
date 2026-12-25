import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshStandardMaterial} from 'three'
import {placements,ages,custody,breaking,cities,family} from './family.mjs'
import {finish} from '../../../src/things/toys-and-kids-items/render.ts'
export async function trials(n,service){
 const stages=[]
 const stage=(name,zone,units,opts={})=>stages.push({name,zone,units:units.filter(r=>r.at&&(!r.at.zone||r.at.zone===zone)),...opts})
 let result
 if(n===6){
  result=await cities(service)
  for(const [i,set] of result.sets.entries()){
   for(const zone of ["bedroom","entry","lounge","dining"])stage("city"+i+zone,zone,set)
   const moved=result.sets[0].find(r=>r.id===result.ball)
   stage("reload"+i,"entry",i?[...set,{...moved,at:{...moved.at,x:-1}}]:set.filter(r=>r!==moved))
  }
 }else if(n===2){
  result=placements(service,await (await fetch('/assets/things/storage-and-shelving-home/catalogue.json')).json())
  for(const zone of ['bedroom','entry','dining','lounge'])stage(zone,zone,result.plans)
  for(const [name,rows] of Object.entries(result.variants))stage(name,name==='door'?'entry':['opaque','glass'].includes(name)?'lounge':'bedroom',rows)
 }else if(n===3){
  result=ages()
  for(const a of Object.keys(result)){
   const plans=family(service,.5,'',[{id:'C',age:Number(a)}])
   for(const zone of ['entry','lounge','dining','bedroom'])if(plans.some(r=>r.at?.zone===zone)||zone==='entry')stage('age'+a+zone,zone,plans)
  }
 }else{
  result=[]
  for(const failure of n===4?['']:['walk','grant','wrist','pane','floor','late','full','race']){
   const r=await custody(service,failure)
   result.push(r)
   for(const snap of r.snapshots){
    const units=snap.units.map(r=>({...r,at:{...r.at,zone:'case'}}))
    const pack={model:'pack-s',palette:0,style:0,at:{x:1.4,y:0,z:0,yaw:0}}
    if(snap.name==='reload'){
     stage('waterloo','destination',[pack],{loaded:(snap.pack-350)/100})
     stage('kitchener','case',units)
     continue
    }
    if(!failure&&snap.name==='finish')continue
    units.push(pack)
    stage((failure||'move')+'-'+snap.name,'case',units,{loaded:(snap.pack-350)/100})
   }
  }
  if(n===5){
   result.push(await breaking(service))
   const chair={model:'chair',palette:0,style:0,at:{x:0,y:0,z:0,yaw:0}}
   stage('intact','chair',[chair])
   stage('failed','chair',[chair],{broken:true})
  }
 }
 return {result,stages}
}
export async function renderStage(s,{scene,student,service,materials,camera,normal,renderer}){
 const release=[]
 async function fixture(file,x,z){
  const root=(await new GLTFLoader().loadAsync('/assets/things/'+file)).scene
  root.traverse(m=>{
   if(!m.isMesh)return
   m.castShadow=m.receiveShadow=true
   const old=m.material
   m.material=new MeshStandardMaterial({color:old.name==='steel'?0x656665:0x956644,roughness:.58})
   release.push(()=>{m.material.dispose();old.dispose();m.geometry.dispose()})
  })
  root.position.set(x,0,z);scene.add(root);release.push(()=>root.removeFromParent())
 }
 try{
  const shelf=['case','bedroom','lounge'].includes(s.zone),cx=s.zone==='case'?0:-1.6,cz=s.zone==='case'?0:-1.4
  if(shelf)await fixture('storage-and-shelving-home/low/square-l0.glb',cx,cz)
  if(s.zone==='dining')await fixture('tables-and-chairs-home/wood-1800-middle/home-l0.glb',0,0)
  const entries=[...s.units]
  if(s.loaded)for(let j=0;j<s.loaded;j++)entries.push({model:'block',style:0,palette:(3+j)%4,
   at:{x:1.4+(s.loaded===1?0:j%3-1)*.065,y:.028+Math.floor(j/3)*.06,z:0,yaw:0}})
  for(const r of entries){
   const def=service.catalogue(r.model)[r.style],level=await service.load(def,s.level??0)
   release.push(()=>level.release())
   if(s.broken){
    level.parts.delete('leg-0')
   }
   const view=finish(level,def,materials,r.palette,'used',r.at.wall)
   release.push(view.release)
   view.group.position.set(r.at.x,r.at.y,r.at.z);view.group.rotation.y=r.at.yaw
   scene.add(view.group)
  }
  const frames={}
  function shot(key,eye,target,fov){
   camera.copy(normal);student.visible=key==='N'||key==='W'
   if(eye){camera.position.set(...eye);camera.lookAt(...target);camera.fov=fov}
   camera.near=.005;camera.updateProjectionMatrix();camera.updateMatrixWorld()
   renderer.render(scene,camera)
   frames[key]=renderer.domElement.toDataURL().split(',')[1]
  }
  shot('N');shot('W',[-.195958,2.45,2.602633],[0,.8,0],55)
  shot('zone',[0,6,9],[0,0,0],55)
  if(shelf){
   shot('well',[cx+.22,.54,cz+1.15],[cx,.28,cz],35)
   const block=s.units.find(r=>r.role==='block/3')??s.units.find(r=>r.model==='block')
   if(block){
    const {x,y,z}=block.at
    shot('close',[x,y+.33,z+.6],[x,y+.03,z],35)
   }
   if(s.zone==='dining'&&s.units.length)shot('seat',[-1.85,1.18,-1.84],[-.6,.5,-.725],40)
  if(s.zone==='case')shot('vacancy',[cx-.335,.65,cz+.69],[cx-.335,.35,cz+.09],35)
  }
  if(s.zone==='bedroom')shot('room',[.7,1.22,1.55],[-.89,.16,-.86],39)
  if(s.units.some(r=>r.model==='stroller'))shot('gear',[-3.1,1.35,.55],[-2,.52,-1.6],38)
  if(s.zone==='dining'&&s.units.length)shot('seat',[-1.85,1.18,-1.84],[-.6,.5,-.725],40)
  const pack=s.units.find(r=>r.model==='pack-s')?.at
  if(pack)shot('pack',[pack.x,.93,pack.z+.008],[pack.x,.15,pack.z],35)
  if(s.zone==='chair')shot('leg',[-1,.61,1.45],[0,.43,0],39)
  return frames
 }finally{for(const fn of release.reverse())fn()}
}
