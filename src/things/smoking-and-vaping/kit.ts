import {Quaternion,Vector3 as V} from 'three'
import {bin,createInventory,itemId,type Change,type Data,type Place} from '../inventory-and-ownership/index.ts'
import {Grips,type Profile} from '../held-props-and-grips/index.ts'
import {base,both} from '../held-props-and-grips/profiles.ts'
import type {Setup} from './break.ts'

export const owner='smoking-and-vaping',actor='break-court-38',donor='break-court-39'
const id=(kind:string,n=1)=>itemId(owner,actor+'/'+kind,n)
export const paper=id('paper'),pod=id('pod'),lighter=id('lighter')
const pocket2={actor,slot:'pocket2'},pocket1={actor,slot:'pocket1'}
export const pocket=(unit:string):Place=>unit===paper?{parent:id('case'),slot:'sticks'}:unit===pod?pocket1:pocket2
export function profile(kind:string,length:number,variant='default'):Profile{
  const round=kind==='paper',fire=kind==='lighter'
  const width=round?.008:fire?.025:.0236,depth=round?.008:fire?.015:.0138
  const angle=round?2.0:fire?2.90:-Math.PI/2-.45
  return {...base,kind,variant,mode:fire?'phone':'cup',centre:[.22,-.32,.24],
    parts:[{part:kind,centre:[0,0,0],size:[width,length,depth],cylinder:round}],
    patches:both(s=>({part:kind,shape:'pinch',inferred:true,point:[s*width/2,length/2-(round?.018:fire?.032:.042),0],
      normal:[s,0,0],tangent:[0,1,0],pad:[-s*(fire?.0305:.033),fire?-.153:round?-.14:-.09,-.012],
      rotation:new Quaternion().setFromAxisAngle(new V(1,0,0),angle).toArray()}))}
}

export function kit(setup:Setup,saved?:Data){
  const inventory=createInventory(saved),grips=new Grips(inventory)
  const unit=setup.pod?pod:paper,mm=setup.short?72:84
  const product=setup.pod?profile('pod',.0992):profile('paper',mm/1000)
  const ignition=profile('lighter',.082)
  grips.register(owner,1,[product,ignition,...[84,72].flatMap(n=>[0,1,2,3,4].map(i=>
    profile('paper',(n-i*(n-28)/4)/1000,'size-'+n+'-'+i)))])
  const holder=setup.shared?donor:actor
  const lighter=itemId(owner,holder+'/lighter',1)
  function publish(changes:Change[],who=actor){
    const request={producer:owner,actor:who,serial:inventory.serial(owner),minute:780,changes,expected:{}}
    const check=inventory.preview(request)
    if(check.status!=='valid')throw Error('inventory '+check.reason)
    const result=inventory.commit({...request,expected:check.expected})
    if(result.status!=='committed')throw Error('publish '+result.status)
  }
  if(!saved){
    inventory.register(owner,1,{units:[]})
    const stock:Change[]=setup.pod?[{id:pod,kind:'issue',owner:actor,place:pocket1,def:{kind:'pod',mass:26,size:[100,24,14]}}]:
      [{id:id('case'),kind:'issue',owner:actor,place:pocket2,
        def:{kind:'case',mass:20,size:[100,60,25],bins:{sticks:bin([90,45,18],100,4)}}},
      {id:lighter,kind:'issue',owner:holder,place:{actor:holder,slot:'pocket2'},def:{kind:'lighter',mass:20,size:[82,25,15]}}]
    if(!setup.pod)for(let n=1;n<=3;n++)stock.push({id:id('paper',n),kind:'issue',owner:actor,place:pocket(paper),
      def:{kind:'paper',mass:1,size:[mm,8,8]}})
    publish(stock)
    const take:Change[]=[{kind:'hold',id:unit}]
    if(!setup.pod&&!setup.direct&&!setup.shared)take.push({kind:'hold',id:lighter})
    publish(take)
  }
  function spent(length:number){
    publish([{kind:'update',id:paper,def:{...inventory.get(paper)!.def,condition:'spent',size:[length,8,8]}}])
  }
  function putAway(id:string){
    const dest=id===lighter?{actor:holder,slot:'pocket2'}:pocket(id)
    const result=grips.release(id,dest,'stow',780)
    if(!result.ok&&inventory.get(id)?.grip){
      grips.cancel(id,'interrupted')
      publish([{kind:'stow',id,place:dest}],id===lighter?holder:actor)
    }
  }
  return {inventory,grips,unit,lighter,product,ignition,publish,spent,putAway}
}
