import * as T from 'three'
import type {Layout} from '../../layout.ts'
import type {Context} from '../feature-modules/index.ts'
import type {ExteriorDoors} from '../exterior-door-family/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {building,contact,fixed,hours,key,mounts,moving,panes} from './index.ts'
import {local} from '../../geo.ts'

export function controls(ctx:Context,l:Layout){
  const doors=ctx.get<ExteriorDoors>('exterior-door-family')
  const arch=()=>ctx.sound.architecture!,model=()=>arch().live.get(l)!,panel=()=>model().panels[0]
  const banks=()=>doors.live().filter(r=>Number(r.bank.assembly.cut.building)===building)
  const e=l.edges[0]
  function inspect(){
    const d=panel(),obj=d.parts![0]
    return {key,parts:[...fixed,...moving].map(p=>p.id),mounts,base:l.b.base,width:e.length,u:e.door!.t-e.length/2,
      q:d.open,yaw:obj.rotation.y-d.yaw,banks:banks().length,leaf:+obj.visible+Number(model().bank?.visible),
      room:ctx.rooms.live.get(l)?.group.visible,hinge:obj.position.toArray(),matrix:obj.matrixWorld.toArray()}
  }
  function snapDoor(q:number){
    if(!(q>=0&&q<=1)||banks().length!==1)throw Error('Invalid door pin or missing provider')
    const r=banks()[0]
    r.bank.pin(r.bank.named('main')!,q)
    r.bodies.snap();doors.refresh()
    panel().parts![0].updateMatrixWorld(true)
    return inspect()
  }
  function swap(bank:boolean){
    if(panel().open!==0)throw Error('Moving leaf')
    model().bank!.visible=bank
    panel().parts![0].visible=!bank
    return inspect()
  }
  async function ready(){
    await ctx.rooms.live.get(l)?.ready
    doors.street.update()
    const status=await doors.street.ready()
    if(!banks().length)throw Error('Missing live leaf '+JSON.stringify(status))
  }
  function contribution(){
    const renderer=graphics.get(ctx.gfx)!.renderer,glass=arch().shopGlass
    const mesh=model().group.children.find((m):m is T.Mesh=>m instanceof T.Mesh&&m.material===glass.material)!
    const field=hours(panes,true)!,index=panes.findIndex(p=>p.id===field.id)
    const geom=mesh.geometry.clone()
    geom.setDrawRange(index*6,6)
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-.24,.24,.20,-.20,.01,4)
    const [x,z]=local(e.x,e.z,e.yaw,field.center[0],1.053)
    camera.position.set(x,l.b.base+1.45,z);camera.rotation.y=e.yaw
    const target=new T.WebGLRenderTarget(120,100,{type:T.FloatType,samples:0})
    const surface=new T.Mesh(geom,glass.material),copy=surface.clone()
    const wall=model().group.children.find((m):m is T.Mesh=>m instanceof T.Mesh&&m.material===ctx.gfx.walls)!
    const depth=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide})
    scene.add(new T.Mesh(wall.geometry,depth),surface,copy)
    const ink=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1)
    ink.needsUpdate=true
    const saved=renderer.getRenderTarget(),clear=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    const mode=renderer.toneMapping,auto=renderer.autoClear
    try{
      renderer.autoClear=true;renderer.setRenderTarget(target);renderer.toneMapping=T.NoToneMapping
      const sample=(white:boolean)=>{
        renderer.setClearColor(white?0xffffff:0)
        renderer.render(scene,camera)
        const pixels=new Float32Array(120*100*4)
        renderer.readRenderTargetPixels(target,0,0,120,100,pixels)
        return pixels
      }
      const run=(count:number,print=false)=>{
        surface.visible=count>0;copy.visible=count>1;glass.print(print?ink:null)
        const black=sample(false),white=sample(true)
        let min=Infinity,max=-Infinity,n=0
        for(let y=0;y<100;y++)for(let x=0;x<120;x++){
          if(print&&(x<21||x>=99||y<19||y>=81))continue
          for(let c=0;c<3;c++){
            const i=(120*y+x)*4+c,d=white[i]-black[i]
            min=Math.min(d,min);max=Math.max(d,max)
          }
          n++
        }
        return {min,max,n}
      }
      return {id:field.id,clear:run(1),removed:run(0),ink:run(1,true),duplicate:run(2)}
    }finally{
      glass.print(null);renderer.setRenderTarget(saved);renderer.setClearColor(clear,alpha)
      renderer.toneMapping=mode;renderer.autoClear=auto
      ink.dispose();depth.dispose();geom.dispose();target.dispose()
    }
  }
  function reset(){if(banks().length){snapDoor(0);swap(false)}arch().shopGlass.print(null)}
  return {prepare:()=>({key}),ready,target:():[number,number,number]=>[e.x,l.b.base+1.45,e.z],
    observe:inspect,dispose:()=>{if(model()?.panels[0]?.parts)reset()},reset,install:ready,inspect,contact,snapDoor,swap,
    isolate:contribution,contribution,pin:snapDoor,pose:()=>ctx.camera.clone(),
    forceLevel:(n:number)=>{if(n!==0)throw Error('Uncertified reduction');return 0},
    pairedCost:()=>({...graphics.get(ctx.gfx)!.renderer.info.render})}
}
