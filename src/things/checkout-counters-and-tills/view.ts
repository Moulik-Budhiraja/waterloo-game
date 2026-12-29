import {Group,Mesh,BoxGeometry,InstancedMesh,MeshStandardMaterial,MeshBasicMaterial,CanvasTexture,SRGBColorSpace,RepeatWrapping,
  Matrix4,OrthographicCamera,Scene,WebGLRenderTarget,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {surface} from '../reach-and-press/surfaces.ts'
import type {Room} from '../../room.ts'
import type {Interiors} from '../../interiors.ts'
import {sharedLoad} from '../../room-assets.ts'
import {readAsset,loadLevel} from '../asset-pipeline/index.ts'
import {Equipment,Generation,models,type Model} from './equipment.ts'
import {installed,fixture} from './thing.ts'
import {capacity} from './budget.ts'

async function loadKit(owner:AbortSignal,full=true){
  const api=installed
  if(!api)throw Error('Checkouts not installed')
  const lifetime=new AbortController(),signal=AbortSignal.any([owner,lifetime.signal])
  const levels=new Map<Model,Awaited<ReturnType<typeof loadLevel>>>()
  const loads=new Map<Model,()=>Promise<void>>()
  const base='/assets/things/checkout-counters-and-tills/'
  let extras:Group|undefined
  function dispose(scene:Group){
    scene.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}})
  }
  const accessories=sharedLoad(async()=>{
    const {scene}=await new GLTFLoader().loadAsync(base+'accessories.glb')
    try{
      signal.throwIfAborted()
      for(const name of ['surface','dock','reader','roller','tray']){
        if(!(scene.getObjectByName(name) instanceof Mesh))throw Error('Missing checkout part '+name)
      }
      extras=scene
    }catch(error){dispose(scene);throw error}
  },signal)
  function release(){
    lifetime.abort()
    for(const level of levels.values())level.release()
    if(extras)dispose(extras)
  }
  async function inspect(){
    const results=await Promise.allSettled([accessories(),...Array.from(loads.values(),load=>load())])
    for(const result of results)if(result.status==='rejected')throw result.reason
  }
  try{
    // Register all definitions up front. Only a mounted lane or an inspection
    // needs the corresponding mesh, and ordinary desks use just the display.
    await Promise.all((Object.keys(models) as Model[]).map(async model=>{
      const manifest=await sharedLoad(async()=>{
        const response=await fetch(base+model+'/manifest.json',{signal})
        if(!response.ok)throw Error(model+' '+response.status)
        return response.json()
      },signal)()
      signal.throwIfAborted()
      const def=api.propose(model,manifest)
      const fit=api.fit(def,{center:[0,0,0],rotation:[0,0,0,1]},fixture(model))
      if(!fit.ok)throw Error(model+' '+fit.reasons)
      loads.set(model,sharedLoad(async()=>{
        const level=await loadLevel(def.asset,'used',0,signal)
        if(signal.aborted){level.release();signal.throwIfAborted()}
        levels.set(model,level)
      },signal))
    }))
    if(full)await inspect()
    return {levels,get extras(){return extras},inspect,release,
      load:(model?:Model)=>Promise.all([accessories(),model&&loads.get(model)!()])}
  }catch(error){release();throw error}
}
const kit=new Generation<Awaited<ReturnType<typeof loadKit>>>()
const lanes=new WeakMap<Room,Map<number,Group>>()
const pending=new WeakMap<Group,Promise<void>>()
export function mount(room:Room,i:number,x:number,z:number,angle:number,model:Model){
  if(!kit.current||!installed)return false
  const group=new Group()
  group.position.set(x,0,z)
  group.rotation.y=angle
  const stations=lanes.get(room)??new Map<number,Group>()
  stations.set(i,group)
  lanes.set(room,stations)
  const {groups,displays}=installed
  groups.add(group)
  room.group.add(group)
  room.cleanup.push(()=>{groups.delete(group);displays.delete(group);clear(group);stations.delete(i)})
  const equipment=new Equipment(model)
  if(equipment.self)equipment.status='closed'
  draw(group,equipment)
  return true
}

export function bindCounters(room:Room){
  const service=installed,matrices=room.items.entries.get('register')
  if(!service||!matrices)return
  const desks=new Map<number,Group>()
  service.bindRoom(room,(lane,price)=>{
    if(!kit.current||installed!==service)return
    const counter=lanes.get(room)?.get(lane)
    const group=counter??desks.get(lane)??new Group()
    if(!counter&&!desks.has(lane)){
      // Keep the authored desk and its instanced register. Its screen is
      // 327 × 180 mm before the instance transform (furniture.ts).
      group.applyMatrix4(matrices[lane-1])
      room.group.add(group)
      desks.set(lane,group)
    }
    const e=new Equipment(room.l.b.id===555850424?'short':'long')
    e.message='PAID'
    e.detail='$'+price.toFixed(2)
    draw(group,e,!counter)
    service.displays.set(group,{remaining:3,restore:()=>{
      if(counter&&kit.current)draw(group,new Equipment(e.model))
      else clear(group)
    }})
  },(station,point)=>{
    // Batch inference cannot see a GLB. Retain the surveyed 120 mm
    // handoff square, inset 60 mm from the original worktop edge.
    if(!lanes.get(room)?.has(station.lane))return
    const short=station.model==='short'
    const [x,z]=room.toRoom([point.x,point.z])
    surface(room,point,x+(short?-.1865:.2935),short ? .9805 : .9995,z,station.yaw,.12,.12,{flat:true}).inferred=true
  })
  room.cleanup.push(()=>{
    for(const group of desks.values()){service.displays.delete(group);clear(group)}
  })
}

function clear(root:Group){
  pending.delete(root)
  root.traverse(o=>{
    if(o instanceof InstancedMesh)o.dispose()
    if(o instanceof Mesh&&o.userData.dynamic){o.material.map.dispose();o.material.dispose()}
  })
  root.clear()
}

const placeholder=new Mesh(new BoxGeometry(),new MeshStandardMaterial({color:0xc6c5b4}))
function draw(root:Group,e:Equipment,desk=false){
  const current=kit.current!,{levels,extras}=current
  clear(root)
  if(!extras||!desk&&!levels.has(e.model)){
    // Keep the handoff surface visible and usable during a slow download.
    if(!desk){
      const [w,h,d]=models[e.model],counter=placeholder.clone()
      counter.scale.set(w/1000,h/1000,d/1000)
      counter.position.y=h/2000
      root.add(counter)
    }
    const ready=current.load(desk?undefined:e.model).then(()=>{
      // Unload, payment or display expiry may have replaced this draw.
      if(kit.current===current&&pending.get(root)===ready)draw(root,e,desk)
    }).catch(error=>{if(pending.get(root)===ready)console.warn('Checkout model unavailable',error)})
    pending.set(root,ready)
    return
  }
  if(!desk)root.add(levels.get(e.model)!.scene.clone())
  const add=(name:string,x:number,y:number,z:number)=>{
    const o=extras.getObjectByName(name)!.clone() as Mesh
    o.position.set(x/1000,y/1000,z/1000)
    root.add(o)
    return o
  }
  const [,y,d,h]=models[e.model]
  function face(x:number,y:number,z:number,w:number,height:number,label:string,bg:string,reverse=false){
    const o=add('surface',x,y,z)
    o.userData.dynamic=true
    const canvas=document.createElement('canvas')
    canvas.width=128
    canvas.height=label?48:16
    const ctx=canvas.getContext('2d')!
    ctx.scale(.25,.25)
    ctx.fillStyle=bg
    ctx.fillRect(0,0,512,canvas.height*4)
    const map=new CanvasTexture(canvas)
    map.colorSpace=SRGBColorSpace
    if(label){
      ctx.fillStyle='white'
      // Five-row LED cells on the physical equipment.
      const glyph:Record<string,number[]>={
        B:[6,5,6,5,6],F:[7,4,6,4,4],G:[7,4,5,5,7],H:[5,5,7,5,5],K:[5,5,6,5,5],
        M:[5,7,7,5,5],N:[5,7,7,7,5],P:[7,5,7,4,4],U:[5,5,5,5,7],V:[5,5,5,5,2],
        '2':[7,1,7,4,7],'3':[7,1,7,1,7],'4':[5,5,7,1,1],'5':[7,4,7,1,7],
        '6':[7,4,7,5,7],'7':[7,1,2,2,2],'8':[7,5,7,5,7],'9':[7,5,7,1,7],
        A:[2,5,7,5,5],C:[7,4,4,4,7],D:[6,5,5,5,6],E:[7,4,6,4,7],I:[7,2,2,2,7],
        L:[4,4,4,4,7],O:[7,5,5,5,7],R:[6,5,6,5,5],S:[7,4,7,1,7],T:[7,2,2,2,2],
        Y:[5,5,2,2,2],'!':[2,2,2,0,2],'×':[5,5,2,5,5],'✓':[0,1,1,5,2],
        '1':[2,6,2,2,7],'0':[7,5,5,5,7],'.':[0,0,0,0,2],'$':[2,7,6,3,2]
      }
      function row(word:string,cy:number,max:number){
        const size=Math.min(max,Math.floor(452/(4*word.length)))
        Array.from(word).forEach((letter,i)=>glyph[letter]?.forEach((bits,j)=>{
          for(let k=0;k<3;k++)if(bits&(4>>k))ctx.fillRect(256+(4*i+k-2*word.length)*size,cy+(j-2.5)*size,size-1,size-1)
        }))
      }
      if(e.message&&e.powered&&label[0]!=='$'){
        row(label.toUpperCase(),50,16)
        row(e.detail||e.lines+' ITEMS',144,14)
      }else row(label,96,32)
      map.flipY=false
      o.rotation.set(Math.PI/2,reverse?Math.PI:0,0,'YXZ')
    }else{
      ctx.fillStyle='#404442'
      for(let i=0;i<512;i+=16)ctx.fillRect(i,0,2,64)
      ctx.fillStyle='#747879'
      ctx.fillRect(0,0,4,64)
      map.wrapS=RepeatWrapping
      map.repeat.x=w/450
      map.offset.x=-e.run/450
    }
    o.scale.set(w/1000,1,height/1000)
    o.material=new MeshBasicMaterial({map})
  }
  if(desk)face(0,234,29,327,180,e.message,'#308455')
  else if(e.model==='rack'){
    for(let i=0;i<12;i++)face(-165+i%4*110,308+260*Math.floor(i/4),121,76,19,'$1.00','#293339')
    e.stock.forEach((_,i)=>add('pack',-165+110*(i%4),320+260*Math.floor(i/8),i%8<4?-46:46))
  }else{
    const [text,bg]=!e.powered?[' ','#151515']:e.status==='ready'?['✓ READY','#308455']:
      e.status==='assistance'?['! ASSIST','#db920f']:['× CLOSED','#ae392d']
    const message=e.powered&&e.message?e.message:text
    const color=e.powered&&['declined','change','blocked','interrupted','miss','refused'].includes(e.message)?'#ae392d':bg
    if(e.self)face(h,y+296,-120,260,92,message,color)
    else for(const side of [-1,1])face(h,y+208,side*30,252,70,message,color,side<0)
    const rx=e.self?h+300:h,rz=e.self?-160:d/2-100
    add('dock',rx,y,rz)
    add(e.portable?'portable':'reader',rx,y+30+(e.lifted?130:0),rz+(e.lifted?120:0))
    if(e.guard){
      add('posts',h,y,d/2-14)
      const panel=add('guard',h,y,d/2-14)
      panel.material=acrylic
    }
    if(e.feed){
      const paper=add('paper',e.self?h-300:h+260,y+141,e.self?-160:-120)
      paper.scale.y=e.feed/120
    }
    if(e.drawer){
      const lip=-d/2-e.extension
      add('tray',h,y-193.5,lip)
      e.counts.forEach((count,i)=>{
        const x=h-162+i%5*81
        if(i<5&&count)add('note',x,y-222,lip+205).scale.y=count*.1
        if(i>=5)for(let j=0;j<count;j++)add('coin',x+(j%2?15:-15),y-222+2*Math.floor(j/4),lip+70+(j%4<2?-15:15))
      })
    }
    if(e.belt){
      const short=e.model==='short',a=short?-1017:-1604.5,t=short?1008.5:1022
      face(a+e.belt/2,t+.3,0,e.belt-28,short?661:667,'','#292a29')
      const roller=extras.getObjectByName('roller')!.clone() as Mesh
      const pair=new InstancedMesh(roller.geometry,roller.material,2)
      roller.rotation.z=-e.run/14
      roller.scale.z=short?1:667/661
      for(const [i,x] of [a+14,a+e.belt-14].entries()){
        roller.position.set(x/1000,(t-14)/1000,0)
        roller.updateMatrix()
        pair.setMatrixAt(i,roller.matrix)
      }
      root.add(pair)
      for(const p of e.loads){
        const o=add('parcel',a+p.x+p.width/2,t,0)
        o.scale.set(p.width/200,p.height/200,p.depth/200)
      }
    }
  }
  root.traverse(o=>{o.userData.shared=true})
}
const acrylic=new MeshStandardMaterial({transparent:true,opacity:.18,color:0xbadceb,roughness:.15,depthWrite:false})
export const checkoutCase={
  async start(rooms:Interiors){
    const {signal}=new AbortController()
    await kit.replace(()=>loadKit(signal,false),signal)
    rooms.rendered.add(room=>{
      const stations=lanes.get(room)
      if(stations)room.ready=Promise.all([room.ready,...Array.from(stations.values(),g=>pending.get(g))]).then(()=>{})
    })
  },
  // Submit the entire equipment envelope together, including displays,
  // readers, belts and rollers. The live models still use full geometry.
  async population(renderer:WebGLRenderer){
    await this.prepare()
    const scene=new Scene(),target=new WebGLRenderTarget(512,256)
    const camera=new OrthographicCamera(-34,34,17,-17,.1,100)
    camera.position.set(0,40,10);camera.lookAt(0,0,0)
    const roots:Group[]=[],batches:InstancedMesh[]=[],ids=new Set<string>()
    const before=renderer.getRenderTarget(),auto=renderer.info.autoReset
    try{
      for(const [i,model] of (['long','kiosk','rack'] as const).entries()){
        const n=capacity[i],root=new Group()
        roots.push(root)
        draw(root,new Equipment(model))
        root.updateMatrixWorld()
        root.traverse(o=>{
          if(!(o instanceof Mesh))return
          const pieces=o instanceof InstancedMesh?o.count:1
          const batch=new InstancedMesh(o.geometry,o.material,n*pieces)
          batches.push(batch)
          batch.frustumCulled=false
          const matrix=new Matrix4(),part=new Matrix4()
          for(let j=0;j<n;j++)for(let k=0;k<pieces;k++){
            matrix.makeTranslation(4*(j%16-7.5),0,2.5*(Math.floor(j/16)+[0,1,3][i]-5.5)).multiply(o.matrixWorld)
            if(o instanceof InstancedMesh){o.getMatrixAt(k,part);matrix.multiply(part)}
            batch.setMatrixAt(j*pieces+k,matrix)
          }
          batch.onAfterRender=()=>{
            for(let j=0;j<batch.count/pieces;j++)ids.add(model+'/'+j)
          }
          scene.add(batch)
        })
      }
      renderer.info.autoReset=false
      renderer.info.reset()
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      const {calls,triangles}=renderer.info.render
      return {ids:[...ids],calls,triangles}
    }finally{
      renderer.setRenderTarget(before)
      renderer.info.autoReset=auto
      target.dispose()
      for(const batch of batches)batch.dispose()
      for(const root of roots)clear(root)
    }
  },
  audit:()=>installed?.audit('Waterloo'),
  displayed:()=>installed?.displays.size,
  mounted:(room:Room)=>lanes.get(room)?.size??0,
  async compare(room:Room,i:number,model:Model,level:number,capture:()=>Uint8Array){
    const lane=lanes.get(room)!.get(i)!,original=lane.children[0]
    const base='/assets/things/checkout-counters-and-tills/'+model+'/'
    const asset=readAsset(await (await fetch(base+'manifest.json')).json())
    const candidate=await loadLevel(asset,'used',level,new AbortController().signal)
    try{
      const a=capture()
      original.visible=false
      lane.add(candidate.scene)
      const b=capture()
      let changed=0,max=0
      for(let j=0;j<a.length;j++){
        const d=Math.abs(a[j]-b[j])
        if(d>1)changed++
        max=Math.max(max,d)
      }
      return {level,changed,max,eligible:asset.levels[level].eligible}
    }finally{
      original.visible=true
      candidate.release()
    }
  },
  async prepare(restart=false){
    if(kit.current&&!restart){
      await kit.current.inspect()
      return installed!.catalogue().length
    }
    const c=new AbortController()
    if(restart){
      // Hold a complete offscreen generation across cancellation. Its disposal
      // must not withdraw the new generation's GPU handles.
      const old=new AbortController(),held=await loadKit(old.signal)
      let resume!:()=>void
      const wait=new Promise<void>(resolve=>{resume=resolve})
      const stale=kit.replace(async()=>{await wait;return held},old.signal)
      old.abort()
      kit.stop()
      try{await kit.replace(()=>loadKit(c.signal),c.signal)}
      finally{
        resume()
        await stale.then(()=>{throw Error('Old kit published')},error=>{if(error.name!=='AbortError')throw error})
      }
      if([...held.levels.values()].some(v=>v.parts.size)||kit.current?.levels.size!==7)throw Error('Kit leak')
    }else await kit.replace(()=>loadKit(c.signal),c.signal)
    return installed!.catalogue().length
  },
  show(room:Room,i:number,e:Equipment){
    const lane=lanes.get(room)?.get(i)
    if(!lane)throw Error('No fixture for lane '+i)
    draw(lane,e)
    return lane.position.toArray()
  },
  equipment:(model:Model)=>new Equipment(model)
}
