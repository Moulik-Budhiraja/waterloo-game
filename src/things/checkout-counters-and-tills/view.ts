import {Group,Mesh,MeshStandardMaterial,MeshBasicMaterial,CanvasTexture,SRGBColorSpace,RepeatWrapping} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Room} from '../../room.ts'
import {loadLevel} from '../asset-pipeline/index.ts'
import {Equipment,Generation,models,type Model} from './equipment.ts'
import {installed,fixture} from './thing.ts'

async function loadKit(signal:AbortSignal){
  const api=installed
  if(!api)throw Error('Checkouts not installed')
  const levels=new Map<Model,Awaited<ReturnType<typeof loadLevel>>>()
  const base='/assets/things/checkout-counters-and-tills/'
  const extras=(await new GLTFLoader().loadAsync(base+'accessories.glb')).scene
  function release(){
    for(const level of levels.values())level.release()
    extras.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}})
  }
  try{
    for(const model of Object.keys(models) as Model[]){
      signal.throwIfAborted()
      const manifest=await (await fetch(base+model+'/manifest.json',{signal})).json()
      signal.throwIfAborted()
      const def=api.propose(model,manifest)
      const fit=api.fit(def,{center:[0,0,0],rotation:[0,0,0,1]},fixture(model))
      if(!fit.ok)throw Error(model+' '+fit.reasons)
      levels.set(model,await loadLevel(def.asset,'used',0,signal))
    }
    return {levels,extras,release}
  }catch(error){release();throw error}
}
const kit=new Generation<Awaited<ReturnType<typeof loadKit>>>()
const lanes=new WeakMap<Room,Map<number,Group>>()
export function mount(room:Room,i:number,x:number,z:number,angle:number,model:Model){
  if(!kit.current)return false
  const group=new Group()
  group.position.set(x,0,z)
  group.rotation.y=angle
  const stations=lanes.get(room)??new Map<number,Group>()
  stations.set(i,group)
  lanes.set(room,stations)
  room.group.add(group)
  room.cleanup.push(()=>{clear(group);stations.delete(i)})
  draw(group,new Equipment(model))
  return true
}

function clear(root:Group){
  root.traverse(o=>{
    if(o instanceof Mesh&&o.userData.dynamic){o.material.map.dispose();o.material.dispose()}
  })
  root.clear()
}

function draw(root:Group,e:Equipment){
  const {levels,extras}=kit.current!
  clear(root)
  root.add(levels.get(e.model)!.scene.clone())
  function add(name:string,x:number,y:number,z:number){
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
    canvas.width=512
    canvas.height=label?192:64
    const ctx=canvas.getContext('2d')!
    ctx.fillStyle=bg
    ctx.fillRect(0,0,512,canvas.height)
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
  if(e.model==='rack'){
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
      for(const x of [a+14,a+e.belt-14]){
        const roller=add('roller',x,t-14,0)
        roller.rotation.z=-e.run/14
        roller.scale.z=short?1:667/661
      }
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
  async prepare(restart=false){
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
