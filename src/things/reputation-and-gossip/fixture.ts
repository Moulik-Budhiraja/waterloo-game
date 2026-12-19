import type {Residents} from '../resident-model/index.ts'
import type {Perception,Pose,Sample} from '../perception/index.ts'
import type {Context} from '../feature-modules/index.ts'
import {groupKey,type Group,type network} from './news.ts'

// Loopback producers. These residents have separate homes and no initial directed ties.
export const people={Nora:'p0005',Ivo:'p0016',Maya:'p0026',Bea:'p0054',extra:'p0161'}
export function fixture(ctx:Context,r:Residents,p:Perception,n:ReturnType<typeof network>){
 const {Nora,Ivo,Maya,Bea,extra}=people
 const start=Date.parse('2026-10-13T17:00:00Z')
 const world='offsite-gossip'
 const eye:Pose={world,x:0,y:0,z:0,yaw:0,level:0}
 const keys={floor:'tower-a/3',staff:'shop106',other:'shop107',team:'squad-2',workplace:'company/site',neighbourhood:'Waterloo/central'}
 const key=(kind:keyof typeof keys)=>groupKey('fixture',{kind:kind==='other'?'staff':kind,key:keys[kind]})
 ctx.onCleanup(p.registerScene(e=>e.world===world?{hits:()=>[],light:()=>1}:undefined))
 let serial=0
 function scene(act:string,mask=false):Sample{
  return {world,level:0,revision:0,actor:'player',participants:[extra],place:act==='fight'?'Bar door':'Shop till',action:act,
   required:['torso','other','contact'],points:[
    {role:'torso',x:0,y:1.3,z:-2,detail:'action'},{role:'other',x:.5,y:1.3,z:-2,detail:'action'},
    {role:'contact',x:.25,y:1.3,z:-2,detail:'action'},
    {role:'face',x:0,y:1.58,z:-2,detail:'face',normal:{x:0,y:0,z:1},value:'round/green/freckles',mask}]}
 }
 function roster(mode:'floor'|'feed'|'staff',removed=false,blocked=false){
  const rows:Group[]=[]
  function add(kind:keyof typeof keys,ids:string[],speaker:string){
   rows.push({kind:kind==='other'?'staff':kind,key:keys[kind],members:ids.map(id=>({id,read:true,post:id===speaker}))})
  }
  if(mode==='floor')add('floor',removed?[Nora,Ivo]:[Nora,Ivo,Maya],Nora)
  if(mode==='staff'){add('staff',[Nora,Bea],Nora);add('other',[Bea],Nora)}
  if(mode==='feed'){add('team',[Ivo,Maya],Ivo);add('workplace',[Maya,Bea],Maya)}
  if(n.groups('fixture',removed?2:1,rows)!=='committed')throw Error('Rejected roster')
  if(removed)return
  for(const id of Object.values(people)){
   const addresses=rows.flatMap(g=>g.members.some(m=>m.id===id&&m.post)&&g.kind!=='staff'?g.members.filter(m=>m.id!==id).map(m=>m.id):[])
   for(const to of addresses){
    const change={kind:'relationship' as const,id,to,met:true,delta:{familiarity:1,liking:2}}
    if(r.commit('gossip-fixture',r.serial('gossip-fixture')+1,{[id]:r.get(id)!.revision},[change]).status!=='committed')throw Error('Invalid social fixture')
   }
   if(!n.device(id,{addresses,online:mode!=='floor'||id!==Maya,wake:mode==='floor'&&id===Ivo?start+1080*60000:0,
    activity:mode==='feed'?(id===Bea?key('workplace'):key('team')):key(mode),
    post:mode==='feed'&&id===Nora,follow:mode==='feed'&&id===Ivo?[Nora]:[],block:blocked&&id===Bea?[Nora]:[]}))throw Error('Invalid device')
  }
 }
 let restore=()=>{},denied=0
 ctx.onCleanup(()=>restore())
 function storageFault(on=true){
  restore()
  if(on){
   const write=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){
    if(k==='waterloo.thing.1.reputation-and-gossip'){denied++;throw Error('Denied gossip checkpoint')}
    write.call(this,k,v)
   }
   restore=()=>{Storage.prototype.setItem=write;restore=()=>{}}
  }
  return denied
 }
 return {people,key,roster,conversation:n.conversation,device:n.device,open:n.open,storageFault,transport:n.trace,read:n.deliver,
  run(t:number){n.advance(start+t);return n.trace()},
  incident(act:'fight'|'robbery',recording=true){
   const off=p.track(Nora,()=>eye)
   let handle=''
   const unlisten=p.listen(Nora,undefined,e=>{handle=e.handle})
   try{
    const event={...scene(act),owner:'gossip-fixture',serial:++serial,time:ctx.player.elapsed}
    if(p.emit(event).status!=='committed'||!handle)throw Error('Missing direct observation')
    return n.record({owner:event.owner,receipt:String(serial),episode:act+serial,act,at:n.now(),public:act==='fight',reshare:act==='fight',
     groups:act==='fight'?[]:[key('staff')],recording,subject:'player'},Nora,handle)
   }finally{unlisten();off()}
  },
  revoke:()=>n.correct('gossip-fixture','1',true),
  matchInputs:(id:string,mask=false)=>n.matchInputs(id,eye,scene('robbery',mask)),
  opinion:(id:string,group:keyof typeof keys,subject:string|null='player')=>n.standing(key(group),subject,id),
  news:n.topics}
}
