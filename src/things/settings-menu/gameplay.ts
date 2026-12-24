import type {Option,Value} from '../../map-settings.ts'
import {motion,onMotion,reduced,setMotion,type Motion} from '../../motion.ts'
import {ref} from '../localized-text-system/index.ts'
import type {Display} from './display.ts'
import {make} from './rows.ts'

const travel='settings-menu.travel',still='settings-menu.reduce-motion'
export function motionOptions(host:()=>Display|undefined,undo:(fn:()=>void)=>void){
  let read=(_:string):Value|undefined=>undefined
  const options:Option[]=[{
    id:travel,section:'gameplay',order:10,type:'choice',default:'fly',label:ref('settings-menu.travel.title'),
    choices:(['fly','direct'] as const).map(value=>({value,label:ref(`settings-menu.travel.${value}`)})),
    note:()=>read(travel)==='direct'?ref('settings-menu.travel.arrive'):
      ref(reduced()?'settings-menu.travel.reduced':'settings-menu.travel.flight'),
    apply:value=>host()?.setDirect(value==='direct')
  },{
    id:still,section:'accessibility',order:50,type:'choice',default:'device',label:ref('settings-menu.motion.title'),
    choices:(['device','on','off'] as const).map(value=>({value,label:ref(`settings-menu.motion.${value}`)})),
    note:()=>ref('settings-menu.motion.note'),
    apply:value=>setMotion(value as Motion)
  }]
  undo(()=>host()?.setDirect(false))
  return {options,
    // While the features restart, or if they cannot, a choice of less motion
    // still holds. Only a choice of more ends with this menu.
    bind(refresh:()=>void,value:(id:string)=>Value|undefined){
      read=value
      setMotion((value(still)??'device') as Motion)
      undo(()=>{if(motion()==='off')setMotion('device')})
      undo(onMotion(refresh))
    }}
}

// A phone outline that arrives as the real one does, once for each choice.
export function phoneSample(){
  const node=make('div','settings-phone'),phone=make('i')
  node.setAttribute('aria-hidden','true')
  node.append(phone)
  phone.hidden=true
  return {node,play(){phone.hidden=true;void phone.offsetWidth;phone.hidden=false},clear(){phone.hidden=true}}
}
