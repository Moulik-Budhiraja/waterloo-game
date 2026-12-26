import {exercise} from './trials.ts'
import * as T from 'three'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import type {Context} from '../feature-modules/index.ts'
import type {Furniture,Definition,Room,Vec} from '../furniture-asset-contract/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {openMaterials} from '../material-library/resources.ts'
import {candidate,room,recipe,mount,storeFit,origin,item,type Data} from './index.ts'
import {model,type Pose} from './render.ts'

export function fixture(w:any,ctx:Context,f:Furniture,inventory:Inventory,ready:()=>Promise<Data>){
  const renderer:T.WebGLRenderer=w.renderer
  const scene=new T.Scene(),anchor=new T.Vector3(-390.091959,3.099,71.183208)
  const stage=new T.Group()
  stage.position.copy(anchor);scene.add(stage)
  scene.background=new T.Color(0xc4ced1)
  const camera=ctx.camera.clone()
  const handles:Awaited<ReturnType<typeof model>>[]=[]
  const blocks:T.Mesh<T.BoxGeometry,T.MeshStandardMaterial>[]=[]
  const events:unknown[]=[]
  let current:Definition,defs:Definition[]=[],data:Data,ms=0
  let materials:ReturnType<typeof openMaterials>|undefined
  const get=(k:string)=>defs.find(d=>d.data.family===k)!
  const actor=clone(ctx.avatar.group)
  const joints=new Map<string,T.Bone>()
  const rest=new Map<T.Bone,T.Quaternion>()
  actor.traverse(o=>{
    if(o instanceof T.Bone){
      joints.set(o.name.toLowerCase().replace('joint__','').replace('-',''),o)
      rest.set(o,o.quaternion.clone())
    }
  })
  function restore(){for(const [bone,q] of rest)bone.quaternion.copy(q)}
  function bend(name:string,x:number,z=0){
    const bone=joints.get(name)
    if(bone)bone.rotation.set(x,0,z)
  }
  // Reach a world-space feature with the cloned rig. Solve the two arm
  // links in the plane through the shoulder, target and outside elbow pole.
  function reach(side:string,local:Vec){
    const arm=joints.get('arm'+side),fore=joints.get('fore'+side),hand=joints.get('hand'+side)
    if(!arm||!fore||!hand)return
    const at=(o:T.Object3D)=>o.getWorldPosition(new T.Vector3())
    const goal=stage.localToWorld(new T.Vector3(...local)),start=at(arm)
    const axis=goal.clone().sub(start),a=at(fore).distanceTo(start),b=at(hand).distanceTo(at(fore))+.065
    const d=Math.min(a+b-.0001,Math.max(Math.abs(a-b)+.001,axis.length()))
    axis.normalize()
    const pole=new T.Vector3(side==='r'?1:-1,-1,.3).projectOnPlane(axis).normalize()
    const along=(a*a+d*d-b*b)/(2*d)
    const elbow=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
    function aim(o:T.Bone,child:T.Bone,dir:T.Vector3){
      const inverse=o.parent!.getWorldQuaternion(new T.Quaternion()).invert()
      o.quaternion.setFromUnitVectors(child.position.clone().normalize(),dir.normalize().applyQuaternion(inverse))
      o.updateWorldMatrix(true,true)
    }
    aim(arm,fore,elbow.clone());aim(fore,hand,axis.multiplyScalar(d).sub(elbow));hand.rotation.set(0,0,0)
  }
  actor.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=true})
  const sun=new T.DirectionalLight(0xffefd5,2.1)
  sun.position.set(-3,5,4)
  sun.castShadow=true
  sun.shadow.mapSize.set(1024,1024)
  Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,bottom:-2.6,top:2.6,near:.5,far:15})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00015
  sun.shadow.normalBias=.002
  function block(x:number,y:number,z:number,a:number,b:number,c:number,color:number){
    const o=new T.Mesh(new T.BoxGeometry(a,b,c),new T.MeshStandardMaterial({color}))
    o.receiveShadow=true;o.castShadow=y>0;o.position.set(x,y,z);stage.add(o);blocks.push(o)
  }
  function drain(){
    for(const h of handles.splice(0))h.release()
    for(const b of blocks.splice(0)){b.geometry.dispose();b.material.dispose()}
    stage.clear();ms=0
  }
  async function add(d:Definition,x=0,y=0,z=0,cover=0){
    const h=await model(d,materials!,ctx.signal,cover)
    h.mesh.castShadow=h.mesh.receiveShadow=true;handles.push(h);h.mesh.position.set(x,y,z);stage.add(h.mesh)
    return h
  }
  async function reset(name:string,cover=0,person='P'){
    drain();restore()
    data=await ready()
    defs=f.catalogue().filter(d=>d.asset.item===item)
    current=defs.find(d=>d.asset.model===name)!
    materials??=openMaterials(renderer)
    await materials.ready
    const k=current.data.family,table=current.data.supports[0]==='table'
    const side=k==='bike'||k==='trainer'
    const [,,depth]=current.data.size
    const z=table?.38-depth/2000:k==='mat'?-.06:0
    const y=table?.74:k==='guitar'?.08:k==='stick'?.028:0
    const x=k==='game'?.14:0
    block(0,-.05,0,12,.1,12,0xba966f)
    block(0,1.5,-6.05,12,3,.1,0xe8e4d8)
    block(-6.05,1.5,0,.1,3,12,0xdedbd1)
    block(0,.065,-5.98,12,.13,.04,0x825836)
    block(-5.98,.065,0,.04,.13,12,0x825836)
    if(table){
      block(0,.715,0,1.2,.05,.8,0xb67746)
      for(const a of [-.54,.54])for(const b of [-.34,.34])block(a,.345,b,.055,.69,.055,0x493732)
    }
    stage.add(sun,sun.target,new T.HemisphereLight(0xfff9ed,0xc4bbaf,1.65))
    await add(current,x,y,z,cover)
    const alt=current.data.variant==='hoop'||['cutaway','flared'].includes(current.data.variant)
    const paired=(key:string)=>defs.filter(d=>d.data.family===key)[Number(alt)]
    if(k==='guitar')await add(paired('stand'))
    if(k==='stand')await add(paired('guitar'),0,.08)
    if(k==='stick')await add(paired('frame'))
    if(k==='frame')await add(paired('stick'),0,.028)
    if(k==='bag')await add(get('skates'),-.195,.04)
    const stance=current.asset.sockets.find(s=>s.id==='stance-near')!.center
    actor.position.set(x+stance[0],0,z+stance[2]);actor.rotation.set(0,side?Math.PI/2:0,0)
    actor.visible=true;actor.name=person;stage.add(actor)
    events.push({name,person,ms,phase:'ready'})
    return {model:name,stance:actor.position.toArray(),cost:handles[0].cost}
  }
  function draw(view='N'){
    camera.copy(ctx.camera)
    const k=current.data.family,side=k==='bike'||k==='trainer'
    const p=actor.position
    const target=new T.Vector3(0,Math.max(.08,current.data.size[1]*.0005+handles[0].mesh.position.y),handles[0].mesh.position.z)
    if(view==='B'){camera.position.set(3.5,2.7,4.5);target.set(0,.8,0);camera.fov=60}
    else if(view==='detail'){
      const radius=Math.max(...current.data.size)/1000
      const distance=Math.max(.62,radius*1.62)
      camera.position.set(side?distance:distance*.36,target.y+distance*(k==='game'?1.25:.56),target.z+distance*(side?.42:1));camera.fov=42
     }else if(k==='mat'&&p.z<-.5){
      target.set(0,1,-.9);camera.position.set(2.35,2.1,1.2)
    }else camera.position.set(p.x+(side?.95:1.53),2.16,p.z+(side?-1.53:.95))
    camera.position.add(anchor);camera.lookAt(target.add(anchor));camera.updateProjectionMatrix();camera.updateMatrixWorld()
    actor.visible=view!=='detail'
    const shadows=renderer.shadowMap.enabled
    try{renderer.shadowMap.enabled=true;renderer.render(scene,camera)}
    finally{renderer.shadowMap.enabled=shadows}
    return renderer.info.render.calls
  }
  function capture(view:string){
    draw(view)
    return renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
  }
  function advance(to:number){
    if(to<ms)throw Error('Reset before rewind')
    while(ms<to)ms=Math.min(to,ms+10)
  }
  function command(at:number){
    advance(at)
    const d=current
    const check=(gap=0,obstacles:Room['obstacles']=[])=>candidate(f,d,room(d,gap,obstacles))
    if(at===100)return check().ok&&d.asset.levels[0].bounds.every((n,i)=>n*1000<=d.data.size[i]+.001)
    if(at===200)return check(1).ok
    if(at===300)return check(2).reasons.includes('unsupported')
    if(at===400)return check(-1).reasons.includes('penetration')
    if(at===500){
      const exits=d.asset.sockets.filter(s=>s.id.startsWith('path-'))
      const cubes=exits.map(s=>({id:s.id,type:'box' as const,kind:'solid' as const,center:s.center,size:[.01,.01,.01] as Vec,rotation:origin.rotation}))
      return !check(0,cubes).ok&&exits.every((_,i)=>!check(0,[cubes[i]]).points.find(p=>p.exit.includes(exits[i].id)))
    }
    if(at===600)return get('stand').data.size[1]-80-get('guitar').data.size[1]===40
    if(at===700){
      const {asset,extension}=recipe(data.rows.find(r=>r.model===d.asset.model)!,data.recipe)
      extension.levels[1].find(s=>s.id===extension.points[0].targets.hand)!.center[0]+=.002
      const result=f.define(asset,extension)
      return !result.ok&&result.errors[0].reason.includes('socket mismatch')
    }
    throw Error('Unknown observation')
  }
  function deployment(at:number){
    advance(at)
    const game=get('game'),mat=get('mat'),stand=get('stand'),guitar=get('guitar')
    if(at===100){
      const cells=[38,392].map(y=>({x:-177,y,z:-45,grams:game.data.dryGrams,volume:game.data.size.reduce((a,b)=>a*b),fit:storeFit(game,[335,335,370],10000)}))
      return cells.every(c=>c.fit)&&cells[0].y+game.data.size[1]<cells[1].y&&cells.reduce((s,c)=>s+c.grams,0)===2000&&cells.reduce((s,c)=>s+c.volume,0)===9828000
    }
    if(at===200)return !storeFit(game,[335,335,250],10000)&&game.data.size[2]-250>=20
    if(at===300)return candidate(f,mat,room(mat)).ok
    if(at===400||at===500)return candidate(f,mat,room(mat,0,[{id:'wall',kind:'solid',type:'box',
      center:[at===400?.509:.510,1,-.84],size:[.01,2,2.2],rotation:origin.rotation}])).ok===(at===500)
    if(at===600)return (600-game.data.size[0]*2)/2===20&&candidate(f,game,room(game)).ok&&f.define(game.asset,game.data).ok
    if(at===700)return mount(stand,guitar)&&!mount(stand,guitar,2099)
    return false
  }
  function release(){drain();sun.shadow.dispose();materials?.release();materials=undefined}
  function trial(person:string,input:Parameters<typeof exercise>[3],scenario:string,record:boolean){
    const views:Record<string,string>={},markers:unknown[]=[]
    const base=actor.position.clone()
    const run=exercise(defs,current,person,input,scenario,(time,state,pairHeld,z)=>{
      if(!record)return
      handles[0].pose(state)
      const family=current.data.family
      if(family==='bag')handles[1].mesh.position.set(...(pairHeld?[base.x-.23,.84,base.z-.18]:[-.195,.04,0]) as Vec)
      if(family==='bike'){handles[0].mesh.position.z=z;actor.position.z=base.z+z}
      restore()
      actor.position.copy(base);actor.rotation.y=['bike','trainer'].includes(family)?Math.PI/2:0
      if(family==='bike')actor.position.z+=z
      if(family==='mat'&&state.exercise!==undefined){
        const t=state.exercise
        actor.position.z=-.9;actor.position.y=-.03*(1-t)
        for(const side of ['l','r']){
          bend('arm'+side,2.094*t,side==='l'?-.14:.14)
          bend('thigh'+side,.262*(1-t));bend('shin'+side,-.524*(1-t))
        }
      }
      if(family==='trainer'&&state.seated){
        actor.position.set(0,0,.14);actor.rotation.y=0
        bend('spine',-.22)
        for(const side of ['l','r']){
          const angle=(state.turn??0)*Math.PI*2+(side==='l'?Math.PI:0)
          const drop=.58+.165*Math.cos(angle),ahead=.101+.165*Math.sin(angle)
          const knee=Math.acos(Math.min(1,Math.hypot(drop,ahead)/.84))
          bend('thigh'+side,knee+Math.atan2(ahead,drop));bend('shin'+side,-2*knee)
          bend('foot'+side,knee-Math.atan2(ahead,drop));bend('arm'+side,1.04)
        }
      }
      if(family==='bag'&&time>=550&&time<1250){
        actor.position.y=-.24;actor.position.z+=.08
        bend('thighl',.82);bend('thighr',.82);bend('shinl',-1.64);bend('shinr',-1.64)
        bend('spine',-.84)
        const a=(state.fraction??0)*Math.PI/2
        reach('r',[0,.39+.019*Math.cos(a)+.387*Math.sin(a),-.2+.387*Math.cos(a)-.019*Math.sin(a)])
      }
      if(family==='bag'&&pairHeld)reach('l',[base.x-.264,1.125,base.z-.18])
      if(family==='keyboard'&&state.fraction){
        const key=current.asset.sockets.find(s=>s.id==='key-'+state.key)!
        const pos=handles[0].mesh.position
        bend('spine',-.5);reach('r',[pos.x+key.center[0],pos.y+key.center[1]-.008,pos.z+key.center[2]])
      }
      if(family==='trainer'&&state.seated){reach('l',[-.23,1.1,-.36]);reach('r',[.23,1.1,-.36])}
      if(family==='guitar'&&scenario!=='theft'||family==='guitar'&&time>=700||family==='rod'){
        bend('arml',.44);bend('armr',.34);bend('forel',.85);bend('forer',.84)
        handles[0].mesh.position.set(base.x,family==='rod'?.88:.62,base.z-.26)
      }
      for(const v of ['N','B']){
        const jpg=capture(v)
        const name=Object.keys(views).find(key=>views[key]===jpg)??v+'-'+time+'-'+markers.length
        views[name]=jpg;markers.push([time,v,name])
      }
    })
    return {...run,views,markers}
  }
  async function optics(name:string){
    await reset(name)
    for(const wall of blocks.slice(1,5))wall.visible=false
    block(0,1.5,2,10,3,.005,0xb6cede)
    const pane=blocks.at(-1)!
    Object.assign(pane.material,{transparent:true,opacity:.09,depthWrite:false})
    pane.castShadow=false
    const gl=renderer.getContext(),images:Record<string,string>={},results=[]
    const original=handles[0]
    const levels=[original]
    for(const l of [1,2]){
      const h=await model(current,materials!,ctx.signal,0,0,'clean',l)
      h.mesh.position.copy(original.mesh.position);h.mesh.receiveShadow=h.mesh.castShadow=true
      stage.add(h.mesh);levels.push(h);handles.push(h)
    }
    for(const view of ['N','B','glass8','glass24','glass60','flight']){
      const pixels=[]
      pane.visible=view.startsWith('glass')
      for(const [l,h] of levels.entries()){
        for(const child of levels)child.mesh.visible=child===h
        if(view==='N'||view==='B')draw(view)
        else{
          actor.visible=false
          camera.position.set(...(view==='glass8'?[0,1.6,8]:view==='glass24'?[0,3,24]:[0,24,60]) as Vec).add(anchor)
          camera.lookAt(anchor.clone().add(new T.Vector3(0,.8,0)))
          camera.fov=55;camera.updateProjectionMatrix();camera.updateMatrixWorld()
          renderer.render(scene,camera)
        }
        const p=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
        gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,p)
        pixels.push(p)
        if(view==='N'||view==='B')images[view+l]=renderer.domElement.toDataURL('image/jpeg',.92).split(',')[1]
        if(l){
          let max=0,changed=0
          for(let j=0;j<p.length;j+=4){
            const ref=pixels[0],delta=Math.max(Math.abs(p[j]-ref[j]),Math.abs(p[j+1]-ref[j+1]),Math.abs(p[j+2]-ref[j+2]))
            if(delta>1)changed++
            max=Math.max(max,delta)
          }
          results.push({view,l,max,changed})
        }
      }
    }
    drain()
    return {images,results}
  }
  async function stress(retained=false){
    await reset('bag-square');drain()
    block(0,-.05,0,48,.1,42,0xba966f)
    stage.add(sun,sun.target,new T.HemisphereLight(0xfff9ed,0xc4bbaf,1.65))
    camera.position.set(0,45,0).add(anchor);camera.up.set(0,0,-1);camera.lookAt(anchor)
    camera.fov=60;camera.updateProjectionMatrix()
    const batches=new Map<string,number[]>()
    for(let n=0;n<224;n++){
      const key=(retained||n<32?0:n<96?1:2)+'/'+data.rows[n%data.rows.length].model
      if(!batches.has(key))batches.set(key,[])
      batches.get(key)!.push(n)
    }
    const meshes:T.InstancedMesh[]=[]
    const shadowCamera=sun.shadow.camera.clone()
    Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,far:100})
    sun.position.multiplyScalar(7);sun.shadow.camera.updateProjectionMatrix()
    const gl=renderer.getContext() as WebGL2RenderingContext
    const old=renderer.shadowMap.enabled,auto=renderer.info.autoReset
    try{
      for(const [key,indices] of batches){
        const [l,id]=key.split('/')
        const h=await model(defs.find(d=>d.asset.model===id)!,materials!,ctx.signal,0,0,'clean',Number(l))
        handles.push(h)
        const group=new T.InstancedMesh(h.mesh.geometry,h.mesh.material,indices.length)
        indices.forEach((n,j)=>group.setMatrixAt(j,new T.Matrix4().makeTranslation((n%16-7.5)*3,0,(Math.floor(n/16)-6.5)*3)))
        group.castShadow=true;stage.add(group);meshes.push(group)
      }
      const measure=(shadow:boolean)=>{
        let calls=0,triangles=0,instances=0
        const originals=new Map<string,Function>()
        for(const key of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
          const api=gl as any,fn=api[key];originals.set(key,fn)
          api[key]=function(...args:number[]){
            const count=key.endsWith('Instanced')?args.at(-1)!:1
            calls++;triangles+=count*args[key.includes('Arrays')?2:1]/3
            if(key.endsWith('Instanced'))instances+=count
            return fn.apply(gl,args)
          }
        }
        try{
          renderer.shadowMap.enabled=shadow;renderer.info.autoReset=false;renderer.info.reset()
          renderer.render(scene,camera);gl.finish()
          const r=renderer.info.render
          if(r.calls!==calls||r.triangles!==triangles||instances<224)throw Error(JSON.stringify({calls,triangles,instances,r}))
          return {calls,triangles,instances}
        }finally{for(const [k,fn] of originals)(gl as any)[k]=fn}
      }
      const colour=measure(false),total=measure(true)
      return {colour,total,memory:materials!.stats(),image:renderer.domElement.toDataURL('image/jpeg',.95).split(',')[1]}
    }finally{
      renderer.shadowMap.enabled=old;renderer.info.autoReset=auto
      sun.position.set(-3,5,4);sun.shadow.camera.copy(shadowCamera)
      for(const m of meshes)m.dispose()
      drain()
    }
  }
  return {ready,optics,stress,reset,trial,fixture:deployment,pose:(state:Pose)=>handles[0].pose(state),draw,capture,advance,command,
    fail:(cause:string)=>events.push({ms,cause,phase:'failed'}),release,trace:()=>events.slice(),drain,
    stats:()=>({handles:handles.length,ms,installed:!!inventory&&!!f,models:defs.map(d=>d.asset.model)})}
}
