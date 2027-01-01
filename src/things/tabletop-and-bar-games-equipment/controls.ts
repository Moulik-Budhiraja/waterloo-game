import {Vector3,type Object3D} from 'three'
import {action} from '../localized-text-system/controls.ts'
import type {StaticKey} from '../localized-text-system/screen.ts'
import type {Provider,Offer} from '../interaction-arbitration/index.ts'
import type {Portable} from './index.ts'
type Request=Parameters<Portable['reserve']>[0]
type Vec=[number,number,number]
export function controls(kit:Portable,root:Object3D,generation:number,aim:()=>Vec|undefined){
 let selected:Request|undefined,ready=false,driving=false
 const off=kit.subscribe(e=>{
  if(e.phase==='grip')ready=true
  if(e.phase==='cancelled'||e.phase==='release'){selected=undefined;ready=driving=false}
 })
 const provider:Provider={
  id:'tabletop-'+kit.state.id,
  query(v){
   const s=kit.state,offers:Offer[]=[]
   if(v.item!=='fists')return offers
   const make=(id:string,label:StaticKey):Offer=>({id,...action(label),slot:'interact',verb:'use',kind:'equipment',
    priority:120,generation,revision:s.revision,intent:'interact',context:{owner:'walker'}})
   if(selected){
    offers.push({...make('exit','interaction.prompt.let-go'),self:s.id,continuation:true})
    if(ready)offers.push({...make(selected.key,'interaction.prompt.move'),slot:'primary',self:s.id,continuation:true,
     item:v.item,policy:{duration:.30,on:'release',tap:true}})
    return offers
   }
   function add(key:string,position:Vec,radius:number){
    const aim=root.localToWorld(new Vector3(...position).multiplyScalar(.001))
    const base=root.localToWorld(new Vector3(0,-.76,0))
    offers.push({...make(key,key==='lid'?'interaction.prompt.open':'interaction.prompt.pick-up'),space:{aim,base,reach:1.1,allowance:.25,radius},directOnly:true})
   }
   if(!s.open)add('lid',[0,55,0],.12)
   else for(const p of s.pieces){
    if(p.missing||p.moving||p.holder&&p.holder!==v.actor||s.boxed.includes(p.cell)||s.order.includes(p.cell)&&s.order[0]!==p.cell)continue
    const [x,y,z]=p.position
    const shift=s.kind==='dice'&&y===1?-160:s.kind!=='deck'&&s.kind!=='dice'&&!p.slot&&!p.holder&&y>=4?-295:0
    add(p.key,[x+shift,y+p.size[1],z],p.size[0]/2000)
   }
   return offers
  },
  begin(h,o){
   if(o.id==='exit'){kit.release(h.view.actor);return true}
   if(o.slot==='primary'){
    driving=kit.drive(h.view.actor)
    return driving
   }
   const r:Request={actor:h.view.actor,serial:Math.max(h.serial,(kit.state.receipts[h.view.actor]?.serial??0)+1),
    key:o.id,revision:kit.state.revision,source:h.device==='finger'?'touch':'key'}
   if(!kit.reserve(r))return false
   selected=r;return true
  },
  release(h,elapsed,tap){
   if(!selected||!driving)return
   const r=selected,p=kit.state.pieces.find(q=>q.key===r.key),target=aim()
   const result=r.key==='lid'?kit.operate(r,{action:'open'}):
    p?.model==='card'?kit.operate(r,kit.state.order.includes(p.cell)?{action:'deal',target}:tap?{action:'flip'}:{action:'place',target}):
    p?.model==='die'?kit.drop(r,false):kit.operate(r,{action:'place',target})
   if(!result)kit.release(r.actor)
   h.report(result?'commit':'cancel')
  },
  cancel(){if(selected)kit.release(selected.actor)},
  dispose(){if(selected)kit.release(selected.actor);off()}
 }
 return {provider,update(){
  if(!selected||!driving)return
  const target=aim()
  if(target)kit.sample(selected.actor,target)
 }}
}
