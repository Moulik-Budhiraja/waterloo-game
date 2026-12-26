import {bin,itemId,type Change,type Inventory,type Place} from '../inventory-and-ownership/index.ts'
import {owner} from './kit.ts'
import {draw,habit} from './policy.ts'

export type Stock={issued:boolean,pulls:number,charges:number,lit:string|null,length:number,home:string,serial:Record<string,number>}
export const emptyStock=():Stock=>({issued:false,pulls:0,charges:0,lit:null,length:0,home:'',serial:{}})
export function stockroom(inv:Inventory,now:()=>number){
  inv.register(owner,1,{units:[]})
  function change(actor:string,changes:Change[]){
    const request={actor,producer:owner,serial:inv.serial(owner),minute:now(),changes,expected:{}}
    const plan=inv.preview(request)
    if(plan.status!=='valid')return false
    return inv.commit({...request,expected:plan.expected}).status==='committed'
  }
  function supply(actor:string,value:number,state:Stock,home?:string){
    if(state.issued&&(!home||state.home===home))return
    const type=habit(value)
    if(type==='neither')return
    const lighter=draw('ownership',actor)<850
    const held=inv.held(actor)
    const changes:Change[]=[]
    const issued:Record<string,number>={}
    const id=(kind:string)=>itemId(owner,actor+'/'+kind,issued[kind]??=(state.serial[kind]??0)+1)
    const pocket2={actor,slot:'pocket2'},pocket1={actor,slot:'pocket1'}
    const ours=(kind:string)=>held.filter(v=>v.def.kind===kind&&v.owner===actor)
    if(type!=='pod'){
      const box=ours('case').find(v=>v.def.bins?.sticks&&JSON.parse(v.id)[0]===owner)
      if(!box)changes.push({id:id('case'),kind:'issue',owner:actor,place:pocket2,
        def:{kind:'case',mass:20,size:[100,60,25],bins:{sticks:bin([90,45,18],100,4)}}})
      const parent=box?.id??id('case')
      if(home)for(const v of ours('paper'))if(v.def.condition==='spent'&&'parent' in v.place&&v.place.parent===parent&&
        JSON.parse(v.id)[0]===owner)changes.push({kind:'retire',id:v.id,cause:'home disposal'})
      for(let i=0;i<3;i++){
        const kind='paper/'+i
        if(ours('paper').some(v=>v.def.condition!=='spent'&&JSON.parse(v.id)[1]===actor+'/'+kind))continue
        const unit=id(kind)
        changes.push({kind:'issue',id:unit,owner:actor,place:{parent,slot:'sticks'},
          def:{kind:'paper',mass:1,size:[draw('size',unit)<700?84:72,8,8]}})
      }
      if(lighter&&!ours('lighter').length)changes.push({kind:'issue',id:id('lighter'),owner:actor,place:pocket2,
        def:{kind:'lighter',mass:20,size:[82,25,15]}})
    }
    if(type!=='paper'&&!ours('pod').length)changes.push({kind:'issue',id:id('pod'),owner:actor,place:pocket1,
      def:{kind:'pod',mass:26,size:[100,24,14]}})
    state.issued=true
    if(home)state.home=home
    if(changes.length&&!change(actor,changes))return
    Object.assign(state.serial,issued)
    if(type!=='paper')state.pulls=30
    if(lighter&&type!=='pod')state.charges=100
  }
  function select(actor:string,kind:string){
    return inv.held(actor).find(v=>v.owner===actor&&v.def.kind===kind&&v.def.condition!=='spent'&&
      !v.grip&&JSON.parse(v.id)[0]===owner)
  }
  function stow(actor:string,id:string,place:Place){
    if(inv.get(id)?.holder===actor&&inv.get(id)?.grip)return change(actor,[{kind:'stow',id,place}])
    return false
  }
  function spend(actor:string,id:string,length:number){
    const unit=inv.get(id)
    if(unit&&unit.def.condition!=='spent')return change(actor,[{kind:'update',id,def:{...unit.def,size:[length,8,8],condition:'spent'}}])
  }
  return {change,supply,select,stow,spend,inv,now}
}
