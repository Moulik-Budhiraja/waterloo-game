import {Box3,Frustum,Matrix4,Vector3} from 'three'
import {local} from '../../geo.ts'
import type {Thing} from '../feature-modules/index.ts'
import type {Detail} from '../level-of-detail/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {building,fits,fixed,key,mounts,moving,panes} from './index.ts'
import type {DamageModel} from '../damage-model/model.ts'
import {surveyed,assemble,lazeez} from './families.ts'
import {conditions,accepts} from './state.ts'
import {handoff} from './signs.ts'
import {registry} from './bind.ts'
import {projection} from './project.ts'
import {controls} from './qa.ts'

export default {
  id:'storefront-kit',version:1,scope:'world',accepts,requires:['damage-model','level-of-detail','exterior-door-family','material-library'],
  setup(ctx){
    const l=ctx.plan.layouts.find(l=>fits(l))
    if(!l)return {}
    const e=l.edges[0],rooms=ctx.rooms,detail=ctx.get<Detail>('level-of-detail')
    const frame={key,building,unit:106,level:1,edge:0,base:l.b.base,width:e.length,room:building+'/1'}
    const other=ctx.plan.layouts.flatMap(surveyed),fronts=[frame,...other].sort((a,b)=>a.key.localeCompare(b.key))
    const state=conditions(accepts(ctx.saved)?ctx.saved:undefined),view=projection(ctx,l,state)
    const damage=ctx.get<DamageModel>('damage-model')
    const listeners=new Set<(event:{key:string,revision:number,id:string})=>void>()
    let delivering=false
    function apply(host:string,revision:number,id:string,patch:Parameters<typeof state.apply>[2]){
      if(delivering||host!==key||!state.apply(revision,id,patch))return false
      view.sync(true)
      if(id===mounts.hours&&patch.state==='missing')service.print(null)
      ctx.checkpoint()
      delivering=true
      try{
        for(const f of [...listeners])if(listeners.has(f))try{f({key,revision,id})}catch(error){console.error(error)}
      }finally{delivering=false}
      return true
    }
    function reflect(){
      for(const {p,face} of view.records()??[]){
        if(!face)continue
        const part=damage.readPart('shell:'+building+'/0/pane/'+face.of)
        if(!part)continue
        const prior=state.read(p.id)?.state
        if(part.broken&&prior!=='missing')apply(key,state.save().revision+1,p.id,{state:'missing'})
        else if(!part.broken&&prior==='missing')apply(key,state.save().revision+1,p.id,{state:'repaired',approved:true,occupied:false})
        else if((part.state==='damaged'||part.state==='failing')&&prior!=='cracked')
          apply(key,state.save().revision+1,p.id,{state:'cracked'})
        else if(part.state==='marked'&&prior!=='marked')apply(key,state.save().revision+1,p.id,{state:'marked'})
        else if(part.state==='sound'&&(prior==='cracked'||prior==='marked'))apply(key,state.save().revision+1,p.id,{state:'intact'})
      }
    }
    ctx.onCleanup(damage.subscribe(events=>{
      if(events.some(e=>(e.kind==='partChanged'||e.kind==='repairChanged')&&e.target.startsWith('shell:'+building+'/0/pane/')))reflect()
    }))
    ctx.onCleanup(()=>{view.release();listeners.clear()})
    const binding=registry(ctx.scene,ctx.sound.architecture!.shopGlass.material)
    ctx.onCleanup(binding.dispose)
    const service={
      bind:binding.bind,installed:binding.installed,onGeneration:binding.subscribe,
      handoff(signs:Parameters<typeof handoff>[0],owner:string,revision:number){
        const rows=binding.installed(owner)
        if(!rows)throw Error('Frontage not ready')
        return handoff(signs,owner,revision,[...rows.values()])
      },
      frontage:(id:string)=>fronts.find(f=>f.key===id),
      forUnit:(unit:number)=>fronts.filter(f=>f.unit===unit),
      parts:(id:string)=>id===key?[...fixed,...moving].filter(p=>state.read(p.id)?.state!=='missing'):
        other.find(f=>f.key===id&&f.print)?lazeez:undefined,
      mounts:(id:string)=>id===key?{...mounts,panes:panes.filter(p=>state.read(p.id)?.state!=='missing'),
        hours:state.read(mounts.hours)?.state==='missing'?undefined:mounts.hours}:other.find(f=>f.key===id),
      assemble,apply,subscribe(f:Parameters<typeof listeners.add>[0]){listeners.add(f);return ()=>listeners.delete(f)},
      print:(texture:Parameters<NonNullable<typeof ctx.sound.architecture>['shopGlass']['print']>[0])=>ctx.sound.architecture?.shopGlass.print(state.read(mounts.hours)?.state==='missing'?null:texture)
    }
    let held=false
    const release=()=>{if(held)rooms.detailRooms.delete(l);held=false}
    for(const {id,center:[u,h,v],size:[w,d]} of panes){
      const polygon=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
        const [x,z]=local(e.x,e.z,e.yaw,u+i*w/2,v)
        return new Vector3(x,l.b.base+h+j*d/2,z)
      })
      const box=new Box3().setFromPoints(polygon)
      ctx.onCleanup(detail.registerOpening({host:key+'/'+id,polygon,floor:1,rooms:[frame.room],open:false,transmission:.82,
        contributes:({camera})=>new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)).intersectsBox(box),
        prepare(){
          if(rooms.active||rooms.phys.passage||!ctx.sound.architecture?.live.has(l))return
          if(!rooms.detailRooms.has(l)){rooms.detailRooms.add(l);held=true}
          rooms.load(l,1).setVisible(true)
        }}))
    }
    ctx.onCleanup(()=>{release();service.print(null)})
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const qa=controls(ctx,l)
      Object.assign(window,{storefrontQA:qa})
      ctx.onCleanup(()=>{Reflect.deleteProperty(window,'storefrontQA');qa.dispose()})
      if('__take' in window)ctx.onCleanup(registerCapture('storefront-kit',qa))
    }
    let last:object|undefined
    return {service,save:state.save,update(){
      release()
      const group=ctx.sound.architecture?.live.get(l)?.group
      if(group!==last){last=group;view.sync();reflect()}
    }}
  }
} satisfies Thing
