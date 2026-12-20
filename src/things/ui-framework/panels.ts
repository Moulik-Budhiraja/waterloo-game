import {copy} from '../localized-text-system/screen.ts'
import {makeControl,step,type Definition,type Item,type Model,type Provider,type Binding} from './index.ts'

export type Entry={owner:string,def:Definition,model?:Model,node?:HTMLElement,pending?:boolean,dispose?:()=>void}
export function providers(){
  const values=new Map<Binding,Provider>()
  function get(kind:Binding,value:string,selected?:boolean,registered=false){
    const fn=values.get(kind)
    if(fn?.tokensOnly&&!registered)return value
    try{return (selected?fn?.(value,true):fn?.(value))||value}catch{values.delete(kind);return value}
  }
  return {get,clear:()=>values.clear(),bind(kind:Binding,fn:Provider){
    if(!['text','glyph','icon','input','sound'].includes(kind)||values.has(kind)||typeof fn!=='function')throw Error('Invalid UI provider')
    values.set(kind,fn)
    return ()=>{if(values.get(kind)===fn)values.delete(kind)}
  }}
}
export function navigate(panel:HTMLElement,code:string,reverse=false){
  const all=[...panel.querySelectorAll<HTMLElement>('button,input,a[href],[tabindex]')]
    .filter(n=>n.tabIndex>=0&&n.getClientRects().length&&!n.matches(':disabled'))
  const current=document.activeElement as HTMLElement
  if(code==='Tab'){
    const i=all.indexOf(current)
    all[i<0?(reverse?all.length-1:0):(i+(reverse?-1:1)+all.length)%all.length]?.focus()
    return
  }
  const choices=[...panel.querySelectorAll<HTMLElement>('div button,div input')].filter(n=>n.getClientRects().length)
  const i=choices.indexOf(current)
  if(i<0){choices.find(n=>!n.matches(':disabled'))?.focus();return}
  const rows=[...new Set(choices.map(n=>n.offsetTop))]
  const row=rows.indexOf(current.offsetTop)
  const line=(y:number)=>choices.filter(n=>n.offsetTop===y)
  const column=line(current.offsetTop).indexOf(current)
  const vertical=code==='ArrowUp'||code==='ArrowDown'
  const nodes=vertical?rows.map(y=>line(y)[column]):line(current.offsetTop)
  const at=vertical?row:column
  nodes[step(at,vertical?1:nodes.length,code,nodes.map(n=>!!n&&!n.matches(':disabled')))]?.focus()
}
// A family image owns only its own decoration. Never reuse its decode
// callback across publications, even if the control ID stays the same.
function fallback(image:HTMLImageElement){
  const label=document.createElement('span')
  label.dataset.control=image.dataset.control
  label.dataset.type='image'
  label.className=image.className
  label.title=image.title
  label.textContent=image.alt
  return label
}
export function updateMapImage(image:HTMLImageElement,url?:string){
  if(!url){
    if(image.dataset.control)image.replaceWith(fallback(image))
    else image.remove()
    return
  }
  const next=image.cloneNode() as HTMLImageElement
  next.onerror=()=>{if(next.isConnected)updateMapImage(next)}
  next.src=url
  image.replaceWith(next)
}
function decorate(node:HTMLElement,key?:string,url?:string){
  if(node.firstElementChild?.matches('img[data-map-icon]'))node.firstElementChild.remove()
  if(!key||!url)return
  const image=document.createElement('img')
  image.dataset.mapIcon=key
  image.width=image.height=16
  image.alt=''
  image.draggable=false
  image.setAttribute('aria-hidden','true')
  image.style.cssText='pointer-events:none;vertical-align:middle;margin-inline-end:8px'
  image.onerror=()=>image.remove()
  image.src=url
  node.prepend(image)
}
function family(key?:string,url?:string){
  return key?.startsWith('map:')&&url?.startsWith('data:image/svg+xml,')?url:undefined
}
export function paint(entry:Entry,resolve:ReturnType<typeof providers>['get'],close:()=>void,
  run:(item:Item,node:HTMLElement)=>void){
  const {def,model}=entry,m=model!,items=m.items??def.controls??[]
  const panel=entry.node??document.createElement('section')
  const blocking=def.capture==='blocking'
  if(!entry.node){
    entry.node=panel
    panel.className=blocking?'ui-menu':def.container?'ui-display':'ui-value'
    panel.dataset.slot=def.slot
    panel.dataset.capture=def.capture
    panel.tabIndex=-1
    const title=document.createElement('strong'),quit=document.createElement('button'),line=document.createElement('p')
    quit.setAttribute('aria-label',copy('ui-framework.menu.close'));quit.textContent='×';quit.onclick=close;quit.hidden=!blocking
    const grid=document.createElement('div'),error=document.createElement('output')
    grid.className='ui-list'
    grid.style.setProperty('--columns',String(def.columns??1))
    error.setAttribute('role','status')
    panel.append(title,quit,line,grid,error)
  }
  const [title,quit,line,grid,error]=Array.from(panel.children).filter(n=>n.tagName!=='ASIDE') as HTMLElement[]
  const text=(n:HTMLElement,s:string)=>{if(n.textContent!==s)n.textContent=s}
  panel.setAttribute('aria-label',m.title)
  text(title,resolve('text',m.title))
  decorate(title,m.icon,family(m.icon,m.icon&&resolve('icon',m.icon)))
  text(line,resolve('text',m.text??''))
  text(error,'')
  const previous=[...grid.children] as HTMLElement[],focused=document.activeElement as HTMLElement
  const index=previous.indexOf(focused),scroll=panel.scrollTop
  const nodes=items.map(item=>{
    const prev=previous.find(n=>n.dataset.control===item.id&&n.dataset.type===(item.type??'button'))
    const mapImage=item.type==='image'&&item.icon?.startsWith('map:')
    const replace=mapImage||prev?.dataset.mapIcon||(prev?.dataset.type==='image'&&!(prev instanceof HTMLImageElement))
    const n=replace?makeControl(item):prev??makeControl(item)
    n.dataset.type=item.type??'button'
    const label=resolve('text',item.label)
    n.setAttribute('aria-label',label)
    n.title=item.disabled??''
    if(n instanceof HTMLInputElement||n instanceof HTMLButtonElement){
      n.disabled=!!item.disabled||m.status==='busy'
      if(n instanceof HTMLInputElement){
        if(item.type==='range'){n.min=String(item.min);n.max=String(item.max);n.step=String(item.step)}
        if(n.value!==String(item.value??''))n.value=String(item.value??'')
        n.oninput=()=>run(item,n)
      }else{
        n.onclick=()=>run(item,n)
        if(item.type==='toggle')n.setAttribute('aria-pressed',String(!!item.value))
        if(item.type==='tab'){n.setAttribute('role','tab');n.setAttribute('aria-selected',String(item.id===m.selected))}
      }
    }
    const selected=m.selected===item.id
    n.classList.toggle('ui-selected',selected)
    const icon=item.icon&&resolve('icon',item.icon,selected&&item.icon.startsWith('map:'))
    const url=family(item.icon,icon)
    if(n instanceof HTMLImageElement){
      n.alt=label
      if(mapImage){
        if(!url)return fallback(n)
        n.dataset.mapIcon=item.icon
        n.draggable=false
        n.onerror=()=>{if(n.isConnected)updateMapImage(n)}
        n.src=url
      }else if(icon&&icon!==item.icon)n.src=icon
      else n.removeAttribute('src')
    }else if(!(n instanceof HTMLInputElement)){
      text(n,[selected?'✓':'',!url&&icon!==item.icon?icon:'',label,item.detail,item.binding&&resolve('glyph',item.binding)].filter(Boolean).join(' '))
      decorate(n,item.icon,url)
    }
    return n
  })
  for(const n of previous)if(!nodes.includes(n))n.remove()
  nodes.forEach((n,i)=>{if(grid.children[i]!==n)grid.insertBefore(n,grid.children[i]??null)})
  let bar=panel.querySelector('progress')
  if(m.progress!==undefined){
    if(!bar){bar=document.createElement('progress');panel.append(bar)}
    bar.setAttribute('aria-label',m.title)
    bar.value=Math.min(1,Math.max(0,m.progress))
  }else bar?.remove()
  entry.dispose?.();entry.dispose=undefined
  if(m.preview){
    const mount=document.createElement('aside')
    panel.insertBefore(mount,grid)
    let cleanup:void|(()=>void)
    const resize=new ResizeObserver(()=>{
      if(entry.model!==m)return
      cleanup?.()
      try{cleanup=m.preview!(mount,mount.getBoundingClientRect())}catch{mount.remove();resize.disconnect()}
    })
    resize.observe(mount)
    entry.dispose=()=>{resize.disconnect();mount.remove();cleanup?.()}
  }
  m.localize?.(token=>resolve('text',token,undefined,true),resolve)(panel,false)
  panel.scrollTop=scroll
  const enabled=(n:HTMLElement)=>n.matches('button:enabled,input:enabled')
  const next=index<0?nodes.find(n=>n.dataset.control===(def.initial??m.selected)&&enabled(n)):
    [focused,...previous.slice(index+1),...previous.slice(0,index).reverse()].find(n=>nodes.includes(n)&&enabled(n))
  return {panel,initial:next??quit}
}
