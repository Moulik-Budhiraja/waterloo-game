import type {Command} from './index.ts'
import type {Offer,Point} from './plans.ts'

export function visit(point:Point,place:string,instant:number):Offer{
  const start=Math.floor(instant/60000)*60000+1800000
  return {point,place,activity:'a visit',start,alternatives:[start+3600000]}
}

export function inviteAction(group:boolean,meeting:()=>Offer|undefined,
  submit:(op:'send',fields:{offer:Offer})=>void,unavailable:()=>void){
  if(!meeting())return
  return {caption:group?'Invite group here in 30 min':'Invite here in 30 min',click:()=>{
    const offer=meeting()
    if(!offer)return unavailable()
    submit('send',{offer})
  }}
}

export function planAction(fields:Partial<Command>,question:{id:number,read?:number}|undefined,
  reveal:(reason:'unread')=>void,submit:(op:'respond'|'send',fields:Partial<Command>)=>void){
  return ()=>{
    if(fields.parent!==undefined&&question?.id===fields.parent&&question.read===undefined)return reveal('unread')
    submit(fields.parent?'respond':'send',fields)
  }
}

// A counteroffer may expire without a plan event for the recipient. A redraw
// arms the next deadline from the newly displayed page, not the whole history.
export function invitationExpiry(lines:{plan?:{terms:{deadline:number}}}[],now:number){
  let next=Infinity
  for(const {plan} of lines)if(plan&&plan.terms.deadline>now)next=Math.min(next,plan.terms.deadline)
  if(next===Infinity)return
  return (instant:number)=>{
    if(instant<next)return false
    next=Infinity
    return true
  }
}

export type ReadingPosition={top:number,following:boolean,visible:Map<number,number>,focus?:string}

// Connections renders a separate close button and one choice button per option, in order.
function phoneControls(panel:HTMLElement,keys:string[]){
  const controls=new Map<string,HTMLElement>()
  const close=panel.querySelector<HTMLElement>(':scope > button')
  if(close)controls.set('close',close)
  const buttons=panel.querySelectorAll<HTMLElement>('div button')
  if(buttons.length===keys.length)buttons.forEach((button,i)=>controls.set(keys[i],button))
  function focused(){return [...controls].find(([,node])=>node===document.activeElement)?.[0]}
  function restoreFocus(key?:string){
    if(key&&document.activeElement===panel)controls.get(key)?.focus({preventScroll:true})
  }
  return {controls,focused,restoreFocus}
}

export type ListPosition={top:number,visible:Map<string,number>,focus?:string}
export function conversationView(panel:HTMLElement,viewport:HTMLElement,keys:string[]){
  const {controls,focused,restoreFocus}=phoneControls(panel,keys)
  function capture():ListPosition{
    const bounds=viewport.getBoundingClientRect(),visible=new Map<string,number>()
    for(const key of keys){
      const rect=controls.get(key)?.getBoundingClientRect()
      if(rect&&rect.bottom>bounds.top&&rect.top<bounds.bottom)visible.set(key,rect.top-bounds.top)
    }
    return {top:viewport.scrollTop,visible,focus:focused()}
  }
  function restore({top,visible,focus}:ListPosition){
    // Prefer the focused row only if it was visible. Otherwise keep the old reading order.
    const anchor=focus&&visible.has(focus)&&controls.has(focus)?focus:[...visible.keys()].find(key=>controls.has(key))
    if(anchor)viewport.scrollTop+=controls.get(anchor)!.getBoundingClientRect().top-viewport.getBoundingClientRect().top-visible.get(anchor)!
    else viewport.scrollTop=top
    restoreFocus(focus)
  }
  return {capture,restore}
}

export function threadView(panel:HTMLElement,viewport:HTMLElement,keys:string[],lines:{id:number}[],spans:HTMLElement[]){
  const {focused,restoreFocus}=phoneControls(panel,keys)
  function capture():ReadingPosition{
    const top=viewport.scrollTop,following=viewport.scrollHeight-viewport.clientHeight-top<=1
    const visible=new Map<number,number>()
    if(!following){
      const bounds=viewport.getBoundingClientRect()
      spans.forEach((span,i)=>{
        const rect=span.getBoundingClientRect()
        if(rect.bottom>bounds.top&&rect.top<bounds.bottom)visible.set(lines[i].id,rect.top-bounds.top)
      })
    }
    return {top,following,visible,focus:focused()}
  }
  function restore(position:ReadingPosition){
    if(position.following)viewport.scrollTop=viewport.scrollHeight
    else{
      // The first visible line may have rolled out of the latest 50. Use the next survivor.
      const i=lines.findIndex(l=>position.visible.has(l.id))
      if(i<0)viewport.scrollTop=position.top
      else viewport.scrollTop+=spans[i].getBoundingClientRect().top-viewport.getBoundingClientRect().top-position.visible.get(lines[i].id)!
    }
    restoreFocus(position.focus)
  }
  return {capture,restore}
}
