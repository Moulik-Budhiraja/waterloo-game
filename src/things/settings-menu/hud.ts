import type {Option} from '../../map-settings.ts'
import {ref,type TextService} from '../localized-text-system/index.ts'
import type {Display} from './display.ts'

// Everything drawn over the world by CSS. The classes only ever hide, so an
// owner that hides the same thing for its own reason still wins.
const parts=['place','map','readouts','crosshair'] as const
export function hudOptions(text:TextService,host:()=>Display|undefined,undo:(fn:()=>void)=>void):Option[]{
  const root=document.documentElement,{classList}=document.body
  let rate:HTMLElement|undefined,timer:ReturnType<typeof setInterval>|undefined
  function count(on:boolean){
    clearInterval(timer);rate?.remove();timer=rate=undefined
    if(!on)return
    const node=rate=document.createElement('div')
    node.id='settings-rate';node.setAttribute('aria-hidden','true')
    document.getElementById('hud')?.append(node)
    const show=()=>{
      const now=host()?.rate()
      node.textContent=now&&Number.isFinite(now)?text.resolve(ref('settings-menu.rate.value',{rate:Math.round(now)})).text:''
    }
    show();timer=setInterval(show,500)
  }
  undo(()=>{
    count(false)
    root.style.removeProperty('--hud');root.style.removeProperty('--glass')
    for(const part of parts)classList.remove('hide-'+part)
  })
  return [{
    id:'settings-menu.rate',section:'display',order:30,type:'toggle',default:false,label:ref('settings-menu.rate.title'),
    apply:value=>count(!!value)
  },{
    id:'settings-menu.hud',section:'display',order:40,type:'range',min:.3,max:1,step:.1,default:1,label:ref('settings-menu.hud.title'),
    format:value=>text.format('percent',value),apply(value){
      if(value===1)root.style.removeProperty('--hud')
      else root.style.setProperty('--hud',Number(value).toFixed(1))
    }
  },...parts.map((part,i):Option=>({
    id:'settings-menu.show-'+part,section:'display',order:50+i,type:'toggle',default:true,label:ref(`settings-menu.show.${part}`),
    apply(value){classList.toggle('hide-'+part,!value)}
  })),{
    id:'settings-menu.solid',section:'accessibility',order:55,type:'toggle',default:false,label:ref('settings-menu.solid.title'),
    note:()=>ref('settings-menu.solid.note'),apply(value){
      if(value)root.style.setProperty('--glass','#192123')
      else root.style.removeProperty('--glass')
    }
  }]
}
