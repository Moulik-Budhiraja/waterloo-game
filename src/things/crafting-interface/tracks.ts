import {Group,Matrix4,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Crafting,Event,Route} from '../crafting-system/index.ts'
import {strokes} from '../crafting-system/rules.ts'
import type {Presentation} from './index.ts'
import type {Context} from '../feature-modules/index.ts'
import {fitGrips} from './grips.ts'
import {release} from './model.ts'

// Socket coordinates are metres on the work plane. The station verifies
// support, reserves the free parts and fits its own actor to the two grips.
export type Socket={
  frame:Matrix4,span:number,clear:()=>boolean,release:()=>void,
  allowsGrip?:(from:Vector3,to:Vector3)=>boolean,
  grips?:(dominant:Vector3,support:Vector3)=>void,
  reveal?:(fraction:number)=>void
}
const implementsByVerb:Record<string,string>={
  Glue:'glue',Join:'mallet',Turn:'chisel',Print:'nozzle','Laser cut':'laser',Mill:'mill',
  Assemble:'wrench',Form:'mallet',File:'file',Rivet:'driver',Forge:'mallet',
  Program:'probe',Wire:'pliers',Solder:'iron',Knit:'knitting',Mix:'whisk',Fry:'turner',
  Toast:'tongs',Bake:'tongs',Steam:'tongs',Blend:'whisk'
}
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export function motion(route:Route,time:number,contacts:number,total:number,span=.09){
  const beats=strokes[route.difficulty-1],half=beats/2
  const index=Math.min(beats-1,Math.floor((time+1e-9)/.6))
  const t=Math.max(0,time-.6*index),lift=.06*clamp(Math.min(t/.35,(.5-t)/.15))
  const saw=route.verb==='Saw'||route.verb==='Saw and carve'&&index<half
  const weld=route.verb==='Weld',joining=weld&&index>=half
  const run=route.machine?clamp((time-.6)/(total-.6)):0
  const travel=Math.min(.09,span)
  const tool=saw?'saw':joining?'torch':implementsByVerb[route.verb]??(route.machine?'cutter':route.discipline==='textiles'?'needle':
    route.discipline==='cooking'?'spoon':route.discipline==='electronics'?'iron':weld?'cutter':'chisel')
  const stock=weld?'rods':route.discipline==='wood'?'rail':route.discipline==='cooking'?'vessel':'pad'
  const seam=weld?.02*Math.max(0,contacts-half):0
  const pool=joining?clamp(Math.min((t-.3)/.2,(.6-t)/.1)):0
  const slide=saw?travel*(.5-Math.abs(t-.3)/.3):joining?Math.min(span/2,-.04+.02*(index-half+clamp((t-.3)/.2))):
    route.machine&&time>=.6?span*(.5-Math.abs(2*run-1)):0
  return {tool,stock,slide,lift:saw||time>=.6&&route.machine?0:lift,seam,pool,contacts,run,index}
}

type Frame=ReturnType<typeof motion>
type Track={adapter:Presentation,stop:()=>void,stroke:()=>void,draw:()=>Frame|undefined,machine:boolean}
export function tracks(c:Crafting,scene:Group['parent'],adapters:()=>Presentation[],ctx?:Context){
  const active=new Map<string,Track>()
  let kit:Promise<Group>|undefined
  const acquire=()=>kit??=new GLTFLoader().loadAsync('/assets/things/crafting-interface/implements.glb').then(({scene})=>scene).catch(error=>{kit=undefined;throw error})
  function remove(id:string){
    const track=active.get(id)
    active.delete(id)
    try{track?.stop()}catch(error){console.warn('Workbench release',error)}
  }
  function attach(id:string,station:string,actor:string,route:Route){
    if(active.has(id))return
    const owners=adapters()
    for(const adapter of owners){
      let stop
      try{stop=adapter.track?.(id)}catch(error){console.warn('Station track',error);continue}
      if(stop){active.set(id,{adapter,stop,stroke(){},draw:()=>undefined,machine:!!route.machine});return}
    }
    for(const adapter of owners){
      let offered:Socket|undefined
      try{offered=adapter.socket?.(station,actor,id)}catch(error){console.warn('Station socket',error);continue}
      const socket=offered
      if(!socket)continue
      if(!socket.clear()||!Number.isFinite(socket.span)||socket.span<=0||!socket.frame.elements.every(Number.isFinite)){socket.release();return}
      const hands=ctx&&actor==='player'&&!socket.grips?fitGrips(ctx,station,socket):undefined
      const gripTargets=socket.grips??hands?.apply
      const mount=new Group()
      mount.name='crafting-interface/operation'
      mount.matrixAutoUpdate=false;mount.matrix.copy(socket.frame)
      const metal=new MeshStandardMaterial({color:0x919fa5,roughness:.38,metalness:.48})
      const surface=new MeshStandardMaterial({color:route.discipline==='wood'?0xc08c59:0x738186})
      const mark=new MeshStandardMaterial({color:0x453425,emissive:0xff9138})
      let contacts=0,parts:Group|undefined,retired=false
      const piece=(name:string,material:MeshStandardMaterial)=>{
        const source=parts!.getObjectByName(name)
        if(!(source instanceof Mesh))throw Error('Missing implement '+name)
        const mesh=new Mesh(source.geometry,material)
        mesh.castShadow=mesh.receiveShadow=true
        return mesh
      }
      let tool:Mesh|undefined
      const draw=()=>{
        const job=c.job(id)
        if(!job||retired)return
        if(!socket.clear()){remove(id);return}
        const f=motion(route,job.elapsed,contacts,job.total,socket.span)
        if(!parts)return f
        if(tool?.name!==f.tool){
          mount.clear()
          tool=piece(f.tool,metal);tool.name=f.tool
          mount.add(tool,piece(f.stock,surface),piece(f.tool==='torch'?'bead':'kerf',mark))
        }
        tool.position.set(f.slide,f.lift,0)
        const trace=mount.children[2]
        trace.visible=!!contacts&&(!route.machine||f.run>0)
        trace.position.x=f.tool==='torch'?-.04:0
        trace.scale.x=f.tool==='torch'?f.seam/.02:Math.min(5,contacts)
        mark.emissiveIntensity=f.pool*2
        if(route.machine&&job.elapsed>=.6){hands?.release();socket.reveal?.(f.run)}
        else{
          const grip=f.tool==='saw'?[.115,.069]:f.tool==='chisel'?[.09,.065]:[.07,.12]
          gripTargets?.(new Vector3(f.slide+grip[0],f.lift+grip[1],0).applyMatrix4(socket.frame),
            new Vector3(-.13,.02,0).applyMatrix4(socket.frame))
        }
        return f
      }
      const stop=()=>{
        retired=true;mount.removeFromParent();hands?.release()
        metal.dispose();surface.dispose();mark.dispose();socket.release()
      }
      active.set(id,{adapter,stop,stroke:()=>{contacts++},draw,machine:!!route.machine})
      void acquire().then(group=>{
        if(retired)return
        parts=group;scene?.add(mount);draw()
      }).catch(error=>{if(!retired){remove(id);console.warn('Workbench tool',error)}})
      return
    }
  }
  const off=c.subscribe({},(e:Event)=>{
    if(!e.job)return
    const id=e.job
    try{
      if(e.type==='started'&&e.route&&e.station){
        const [product,key]=JSON.parse(e.route)
        const r=c.result(product)?.routes.find(r=>r.id===key)
        if(r)attach(id,e.station,e.actor,r)
      }
      const track=active.get(id)
      if(!track)return
      if(e.type==='stroke')track.stroke()
      if(e.type==='cancel'||e.type==='finish'&&!track.machine||e.type==='result'&&track.machine)remove(id)
    }catch(error){remove(id);console.warn('Workbench presentation',error)}
  })
  function draw(){
    const frames=[]
    for(const [id,track] of active)try{
      if(!adapters().includes(track.adapter)){remove(id);continue}
      const frame=track.draw()
      if(frame)frames.push(frame)
    }catch(error){remove(id);console.warn('Workbench motion',error)}
    return frames
  }
  return {draw,ready:acquire,count:()=>active.size,dispose(){
    off()
    for(const id of active.keys())remove(id)
    void kit?.then(release,()=>{})
  }}
}
