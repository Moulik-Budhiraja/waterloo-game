import type {electronics} from '../home-electronics/index.ts'
import type {homeLights} from '../home-lighting-fixtures/service.ts'
import type {Station} from '../furniture-interactions/fronts.ts'
import type {Graph,Key} from './index.ts'

// The binding starts at powered revision one, independent of the supply graph.
export function electronic(g:Graph,id:string,owner:Pick<ReturnType<typeof electronics>,'setSupply'|'on'|'read'>,
    observer:string,lastSeen:number,resnapshot:()=>void){
  let revision=1,power=true,stale=false
  function sync(){
    const row=owner.read(id,observer)
    if(!row||stale)return
    if(g.read().loads[id]?.watts!==row.watts)g.confirmed({[id]:{port:'outlets',watts:row.watts}})
  }
  function set(value:boolean){
    if(stale||power===value)return
    if(!owner.setSupply(id,revision+1,value)){stale=true;resnapshot();return}
    revision++;power=value
  }
  if((g.read().losses.outlets??0)>lastSeen)set(false)
  const off=g.connect(id,'outlets',set)
  const stop=owner.on(e=>{if(e.id===id)sync()})
  sync()
  return {capacity:(watts:number)=>!stale&&g.supply('outlets')&&!!g.previewLoad(id,'outlets',watts),
    ready:()=>!stale,release(){stop();off()}}
}
export function lighting(g:Graph,branch:string,owner:Pick<ReturnType<typeof homeLights>,'setSupply'>){
  return g.connect('lights/'+branch,'lights',(v,r)=>owner.setSupply(branch,v,r))
}
export function legacy(g:Graph,s:Station,k:Key|'water',work:{supply:(s:Station,v:boolean)=>void}){
  return g.connect(s.key,k,v=>work.supply(s,v))
}
export function plumbing(g:Graph,id:string,owner:{setSupply:(id:string,v:boolean,r:number)=>unknown}){
  return g.connect(id,'water',(v,r)=>owner.setSupply(id,v,r))
}
