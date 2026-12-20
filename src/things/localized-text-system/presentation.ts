import type {Ui,Model} from '../ui-framework/index.ts'
import {ref,type Field,type LocalModel,type TextService,type Resolution,type Run} from './index.ts'

function attr(node:HTMLElement,name:string,value?:string){
  if(!value)node.removeAttribute(name)
  else if(node.getAttribute(name)!==value)node.setAttribute(name,value)
}

function content(node:HTMLElement,runs:readonly Run[]){
  // Keep the icon provider's live image and its decode/error handlers.
  const icon=node.querySelector(':scope > img[data-map-icon]')
  node.replaceChildren(...(icon?[icon]:[]),...runs.map(run=>{
    if(!run.isolate&&run.lang===node.lang)return document.createTextNode(run.text)
    const part=document.createElement(run.isolate?'bdi':'span')
    part.lang=run.lang;part.textContent=run.text
    return part
  }))
}

// Use a labelled element when one accessible name has more than one language.
function accessible(panel:HTMLElement,n:HTMLElement,id:string,runs:readonly Run[],description=false){
  const attribute=description?'aria-describedby':'aria-labelledby'
  if(!description&&n.matches('span,h3'))return
  const mixed=runs.some(run=>run.lang!==n.lang)
  if(!mixed){attr(n,attribute);return}
  const label=document.createElement('span')
  label.hidden=true;label.id=id;label.lang=n.lang;label.dataset.uiName=''
  content(label,runs)
  panel.append(label)
  attr(n,attribute,id)
}

// Bind only declared static tokens. Names, drafts and resolved phrases never enter this namespace.
export function presentation(ui:Ui,resolve:TextService['resolve'],read:TextService['read']){
  let serial=0
  const tokens=new Map<string,()=>string>()
  const provider=Object.assign((key:string)=>tokens.get(key)?.(),{tokensOnly:true})
  const register:TextService['register']=(owner,definition)=>{
    const off=ui.register(owner,definition),id=++serial
    const close='menu/'+id+'/close'
    tokens.set(close,()=>resolve(ref('ui-framework.menu.close')).text)
    const remove=()=>{if(tokens.delete(close))off()}
    function field(source:Field|(()=>Field)):Resolution{
      const value=typeof source==='function'?source():source
      if('key' in value)return resolve(value)
      const {locale,revision}=read()
      return {text:value.literal,locale,revision,channel:'interface',runs:[{lang:value.lang??locale,text:value.literal,isolate:true}]}
    }
    const optional=(v?:Field|(()=>Field))=>v&&field(v)
    function present(model:LocalModel){
      if(!tokens.has(close))return false
      const {title,text,items=[],close:quit,error,progressName,...facts}=model
      const rows=items.map(i=>({...i}))
      const localize:NonNullable<Model['localize']>=(token,decorate)=>{
        const heading=field(title),body=optional(text),bar=optional(progressName)??heading
        const dismiss=optional(quit)?.text??token(close)??resolve(ref('ui-framework.menu.close')).text
        const failure=field(error??ref('ui-framework.menu.failed'))
        const controls=rows.map(i=>{
          const label=field(i.label),detail=optional(i.detail)
          const unavailable=[label,detail].find(r=>r?.fallback&&r.fallback!=='translation')
          const icon=i.icon&&!i.icon.startsWith('map:')?decorate('icon',i.icon):undefined
          return {label,detail,reason:optional(i.disabled)??unavailable,
            icon:icon!==i.icon?icon:undefined,binding:i.binding&&decorate('glyph',i.binding),
            placeholder:optional(i.placeholder),value:optional(i.valueText)}
        })
        const {locale,revision}=read()
        return (panel:HTMLElement,failed:boolean)=>{
          if(!tokens.has(close))return
          const progress=panel.querySelector('progress')
          if(progress){attr(progress,'aria-label',bar.text);attr(progress,'lang',bar.locale)}
          attr(panel,'aria-label',heading.text)
          if(definition.kind==='prompt'){
            attr(panel,'lang',heading.locale)
            if(panel.childNodes[1]?.nodeType===Node.TEXT_NODE)panel.childNodes[1].nodeValue=' '+heading.text
            return
          }
          for(const name of panel.querySelectorAll(':scope > [data-ui-name]'))name.remove()
          attr(panel,'lang',locale)
          attr(panel,'data-text-revision',String(revision))
          const button=panel.querySelector<HTMLElement>(':scope > button')!
          attr(button,'aria-label',dismiss)
          const title=panel.querySelector('strong')!,line=panel.querySelector('p')!,status=panel.querySelector('output')!
          title.lang=heading.locale;content(title,heading.runs)
          title.id='ui-title-'+id;attr(panel,'aria-labelledby',title.id)
          if(body){line.lang=body.locale;content(line,body.runs)}
          if(failed&&status.textContent!==failure.text){status.lang=failure.locale;content(status,failure.runs)}
          const nodes=panel.querySelectorAll<HTMLElement>(':scope > .ui-list > [data-control]')
          controls.forEach(({label,detail,reason,placeholder,value,icon,binding},i)=>{
            const n=nodes[i]
            const full=detail?label.text+' '+detail.text:label.text
            const runs=detail?[...label.runs,{text:' ',lang:label.locale},...detail.runs]:label.runs
            attr(n,'lang',label.locale)
            attr(n,'aria-label',n.matches('span,h3')?undefined:full)
            accessible(panel,n,'ui-name-'+id+'-'+i,runs)
            accessible(panel,n,'ui-reason-'+id+'-'+i,reason?.runs??[],true)
            attr(n,'title',reason?.text)
            attr(n,'aria-description',reason?.text)
            attr(n,'aria-valuetext',value?.text)
            if(n instanceof HTMLInputElement)attr(n,'placeholder',placeholder?.text)
            else if(n instanceof HTMLImageElement)n.alt=label.text
            else{
              content(n,runs)
              if(n instanceof HTMLButtonElement){
                const decoration=(value:string)=>{
                  const mark=document.createElement('span')
                  mark.setAttribute('aria-hidden','true');mark.textContent=value
                  return mark
                }
                if(icon)n.prepend(decoration(icon+' '))
                if(n.classList.contains('ui-selected'))n.prepend(decoration('✓ '))
                if(binding)n.append(decoration(' '+binding))
              }
            }
          })
        }
      }
      const initial:Model={...facts,localize,title:field(title).text,text:optional(text)?.text,
        items:rows.map(({label,detail,disabled,placeholder,valueText,...item})=>{
          const name=field(label),info=optional(detail)
          const unavailable=[name,info].find(r=>r?.fallback&&r.fallback!=='translation')
          return {...item,label:name.text,detail:info?.text,disabled:optional(disabled)?.text??unavailable?.text}
        })}
      return ui.present(owner,definition.id,initial)
    }
    return {present,remove}
  }
  return {register,provider,clear:()=>tokens.clear()}
}
