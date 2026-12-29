export type ReadingPosition={top:number,following:boolean,visible:Map<number,number>,focus?:string}

// Connections renders a separate close button and one choice button per option, in order.
export function threadView(panel:HTMLElement,viewport:HTMLElement,keys:string[],lines:{id:number}[],spans:HTMLElement[]){
  const controls=new Map<string,HTMLElement>()
  const close=panel.querySelector<HTMLElement>(':scope > button')
  if(close)controls.set('close',close)
  const buttons=panel.querySelectorAll<HTMLElement>('div button')
  if(buttons.length===keys.length)buttons.forEach((button,i)=>controls.set(keys[i],button))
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
    const focus=[...controls].find(([,node])=>node===document.activeElement)?.[0]
    return {top,following,visible,focus}
  }
  function restore(position:ReadingPosition){
    if(position.following)viewport.scrollTop=viewport.scrollHeight
    else{
      // The first visible line may have rolled out of the latest 50. Use the next survivor.
      const i=lines.findIndex(l=>position.visible.has(l.id))
      if(i<0)viewport.scrollTop=position.top
      else viewport.scrollTop+=spans[i].getBoundingClientRect().top-viewport.getBoundingClientRect().top-position.visible.get(lines[i].id)!
    }
    if(position.focus&&document.activeElement===panel)controls.get(position.focus)?.focus({preventScroll:true})
  }
  return {capture,restore}
}
