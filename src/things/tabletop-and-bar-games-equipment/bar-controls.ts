import {Quaternion,Vector3,type Object3D} from 'three'
import {action} from '../localized-text-system/controls.ts'
import type {StaticKey} from '../localized-text-system/screen.ts'
import type {Offer,Provider,View} from '../interaction-arbitration/index.ts'
import type {Bar} from './bar.ts'

export function barControls(game:Bar,root:Object3D,generation:number):Provider{
 let actor='',serial=0,ready=false,driving=false,previous=0,start=0
 const velocity=new Vector3(),point=new Vector3(),rotation=new Quaternion()
 const off=game.subscribe(e=>{
  if(e.phase==='grip')ready=true
  if(e.phase==='cancelled'||e.phase==='release'){actor='';ready=driving=false}
 })
 function sample(v:View){
  const feet=root.worldToLocal(new Vector3().copy(v.feet))
  const direction=new Vector3().copy(v.ray).transformDirection(root.matrixWorld.clone().invert())
  const eye=root.worldToLocal(new Vector3().copy(v.lens))
  const target=feet.clone(),q=new Quaternion()
  if(game.lane){
   if(direction.y>=0)return
   target.copy(eye).addScaledVector(direction,(.811-eye.y)/direction.y)
   if(Math.abs(target.x)>1.85||Math.abs(target.z)>.30)return
  }else{
   target.y+=1.6
   const aim=eye.addScaledVector(direction,Math.max(.5,eye.distanceTo(target)+2)).sub(target).normalize()
   // A short forward reach supplies the velocity, holding at full extension adds none.
   const phase=Math.min(1,Math.max(0,(game.time-start-.05)/.20))
   target.addScaledVector(aim,.14+.56*phase**3)
   q.setFromUnitVectors(new Vector3(0,0,1),aim.negate())
  }
  if(previous===game.time||!game.move(actor,target.toArray(),q.toArray()))return
  if(previous>=0)velocity.subVectors(target,point).divideScalar(game.time-previous)
  previous=game.time;point.copy(target);rotation.copy(q)
 }
 return {
  id:'bar-'+game.state.id,
  query(v){
   const offers:Offer[]=[]
   if(v.item!=='fists')return offers
   const offer=(id:string,label:StaticKey):Offer=>({id,...action(label),slot:'interact',verb:'use',kind:'equipment',
    priority:120,generation,revision:game.state.revision,intent:'interact',context:{owner:'walker'}})
   if(actor){
    if(v.actor!==actor)return offers
    offers.push({...offer('exit','interaction.prompt.let-go'),self:game.state.id,continuation:true})
    if(ready)offers.push({...offer('move','interaction.prompt.move'),slot:'primary',self:game.state.id,item:v.item,
     continuation:true,policy:{duration:.3,on:'release',tap:true}})
    if(driving)sample(v)
   }else for(const p of game.state.pieces){
    if(p.status==='free'||p.holder&&p.holder!==v.actor)continue
    const aim=root.localToWorld(new Vector3(...p.pos))
    const base=root.localToWorld(new Vector3(p.pos[0],0,p.pos[2]))
    offers.push({...offer(p.id,'interaction.prompt.pick-up'),directOnly:true,space:{aim,base,reach:1.1,allowance:.25,radius:.04}})
   }
   return offers
  },
  begin(h,o){
   if(o.id==='exit'){game.cancel(h.view.actor);return true}
   if(o.slot==='primary'){
    driving=game.drive(h.view.actor);start=game.time;previous=-1;velocity.setScalar(0)
    if(driving)sample(h.view)
    return driving
   }
   serial=Math.max(h.serial,(game.state.receipts[h.view.actor]?.serial??0)+1)
   if(!game.reserve(h.view.actor,o.id,serial))return false
   actor=h.view.actor;return true
  },
  release(h){
   if(!driving||h.view.actor!==actor||h.winner.slot!=='primary')return
   const ok=previous>=0&&game.launch(actor,serial,point.toArray(),velocity.toArray(),rotation.toArray())
   if(!ok)game.cancel(actor)
   h.report(ok?'commit':'cancel')
  },
  cancel(h){if(actor===h.view.actor)game.cancel(actor)},
  dispose(){if(actor)game.cancel(actor);off()}
 }
}
