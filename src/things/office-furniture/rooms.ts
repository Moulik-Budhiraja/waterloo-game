import {smooth} from '../furniture-interactions/motion.ts'
import {itemId,type Inventory,type Request} from '../inventory-and-ownership/index.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {Ticket} from './thing.ts'
import {settings} from './index.ts'

type Token=NonNullable<ReturnType<Furniture['reserve']>['token']>
const evidence={profile:'adult',minute:720,clear:true,reach:true,stance:true,level:true}
export function meetings(api:Furniture,t:Ticket){
 const claims=new Map<number,Token[]>()
 let serial=0
 function release(i:number){
  const tokens=claims.get(i)
  if(!tokens)return false
  for(const token of tokens.reverse())api.release(token,'cancel')
  claims.delete(i);return true
 }
 function reserve(i:number,actor='player'){
  if(!settings[i]||claims.has(i)||t.released||t.plan.kind!=='table')return false
  const tokens:Token[]=[]
  claims.set(i,tokens)
  for(const k of [1+2*i,2+2*i,0]){
   const id=t.pieces[k].binding!.id,target=k?'seat':settings[i].id
   const point=api.points(id,actor,k?'sit':'use',evidence).find(p=>p.id===target)
   const token=point?.reason==='ready'&&api.reserve({actor,id,target,producer:'office-furniture',operation:t.generation+'-meeting-'+ ++serial,expected:point.expected},evidence).token
   if(!token){release(i);return false}
   tokens.push(token)
  }
  return true
 }
 return {reserve,release,read:()=>t.plan.kind==='table'?settings.map((s,i)=>({...s,free:!claims.has(i)})):[],dispose(){for(const i of claims.keys())release(i)}}
}
type Drawer='upper'|'lower'
export type Parcel={serial:number,mass:number,size:[number,number,number]}
export function filing(api:Furniture,t:Ticket,inventory:Inventory,sound:(id:string)=>void,fit:()=>boolean){
 const id=t.pieces[0].binding!.id
 let drawer:Drawer='upper',travel=0,goal=300,from=0,start=0,now=0,serial=0,revision=1
 let stage='idle',granted=true,down=false,actor='player',token:Token|undefined
 const events:{at:number,event:string,actor:string}[]=[]
 const emit=(event:string)=>events.push({at:now,event,actor})
 const ready=()=>!t.released&&granted&&!t.plan.locked&&stage!=='stopped'
 t.open=k=>ready()&&drawer===k&&travel===300&&stage==='idle'
 t.ready=k=>ready()&&(!travel&&stage==='idle'||k===drawer)
 const clear=()=>api.points(id,actor,'use',evidence).find(p=>p.id===drawer)
 function end(reason:string){
  if(token)api.release(token,reason)
  token=undefined;stage='idle';emit(reason)
 }
 function recheck(){
  if(stage==='approach'||stage==='moving'){
   const point=api.fit(t.pieces[0].def,t.pieces[0].pose,t.room()).points.find(p=>p.id===drawer)
   if(!ready()||!point?.usable)end(stage==='moving'?'blocked':'cancel')
  }
 }
 function input(key='E',who='player',which:Drawer='upper'){
  if(key==='up'){down=false;return}
  if(key==='move'||key==='jump'){if(stage==='approach'||stage==='moving')end('cancel');return}
  if(key!=='E'||down&&who==='player')return
  down=who==='player'
  if(!ready()||stage!=='idle'||travel&&drawer!==which){emit('refusal');return}
  drawer=which;actor=who
  const p=clear()
  if(p?.reason==='ready')token=api.reserve({actor,id,target:drawer,expected:p.expected,producer:'office-furniture',operation:t.generation+'-file-'+ ++serial},evidence).token
  if(!token){emit('refusal');return}
  start=now;from=travel;stage='approach';emit('begin')
 }
 function advanceTo(ms:number){
  if(!Number.isSafeInteger(ms)||ms<now)throw Error('invalid clock')
  while(now<ms){
   const duration=Math.round(Math.abs(goal-from)*400/300)
   now=Math.min(ms,now+10,...[450,450+duration,1150].map(x=>start+x).filter(x=>x>now))
   const elapsed=now-start
   if(stage==='approach'&&elapsed>=450){
    const result=api.contact(token!,{...evidence,actor,target:drawer,confirmed:fit()})
    token=undefined
    if(!result.ok){end('miss');continue}
    stage='moving';emit('contact')
   }
   if(stage==='moving'){
    travel=from+(goal-from)*smooth(elapsed-450,duration)
    if(elapsed>=450+duration){travel=goal;goal=300-goal;stage='recovery';revision++;emit('commit');sound('latch')}
   }
   if(stage==='recovery'&&elapsed>=1150)end('finish')
  }
 }
 function load(which:Drawer){
  const bins=inventory.get(id)!.loads
  if(!('upper' in bins))throw Error('Missing file stores')
  return bins[which]
 }
 const receipts=new Map<number,string>()
 function transfer(parcel:Parcel){
  const {serial,mass,size}=parcel,terms=JSON.stringify([mass,size,drawer])
  if(receipts.has(serial))return receipts.get(serial)===terms
  if(!t.open(drawer)||!Number.isSafeInteger(serial)||serial<1||![mass,...size].every(x=>Number.isSafeInteger(x)&&x>0))return false
  const bin=load(drawer)
  if(!bin.slots||size[0]*size[1]*size[2]>bin.free||mass>bin.remaining||size[1]>250||Math.max(size[0],size[2])>400||Math.min(size[0],size[2])>300)return false
  const producer=id+'-parcel-'+serial
  if(!inventory.get(itemId(producer,'box')))inventory.register(producer,1,{units:[{key:'box',def:{kind:'parcel',mass,size},owner:actor,place:{actor,slot:'right'}}]})
  const q:Request={producer,serial:1,actor,minute:720,expected:{},changes:[{kind:'stow',id:itemId(producer,'box'),place:{parent:id,slot:drawer}}]}
  const preview=api.stow(id,drawer,q,evidence)
  if(!('status' in preview)||preview.status!=='valid')return false
  const done=api.stow(id,drawer,{...q,expected:preview.expected},evidence,true)
  if(!('status' in done)||done.status!=='committed')return false
  receipts.set(serial,terms);revision++;return true
 }
 function checkpoint(){return {version:1,id,drawer,travel,goal,revision,serial,receipts:[...receipts]}}
 function stop(){
  const saved=checkpoint()
  if(token)end('cancel')
  stage='stopped';down=false;granted=false
  return saved
 }
 function restore(s:ReturnType<typeof checkpoint>){
  if(stage!=='stopped'||s.version!==1||s.id!==id||!['upper','lower'].includes(s.drawer)||!Number.isFinite(s.travel)||s.travel<0||s.travel>300||![0,300].includes(s.goal)||s.revision!==revision||s.serial!==serial||JSON.stringify(s.receipts)!==JSON.stringify([...receipts]))return false
  drawer=s.drawer;travel=s.travel;goal=s.goal;stage='idle';return true
 }
 function inspect(){
  const view=api.read(id,actor),v=inventory.get(id)!
  return {drawer,travel,goal,revision,stage,now,elapsed:now-start,A:300,height:740,side:-1,occupant:'',actor,events:[...events],
   grams:v.gross,count:inventory.contents(id).length,volume:load(drawer).volume,accessible:'stores' in view&&view.stores.length>0}
 }
 return {input,advanceTo,inspect,transfer,checkpoint,restore,stop,dispose:stop,pose(){},force(){},
  obstacle(blocks:Ticket['blocks']){t.blocks=blocks;recheck()},grant(ok:boolean){granted=ok;recheck()}}
}
