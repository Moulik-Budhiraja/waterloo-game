import type {Context} from '../feature-modules/index.ts'
import type {Crafting,Product} from '../crafting-system/index.ts'
import {label,choice,type Choice,type Line} from '../localized-text-system/city.ts'
import {literal,ref} from '../localized-text-system/index.ts'
import {copy,phrase} from '../localized-text-system/screen.ts'
import {key} from '../inventory-and-ownership/index.ts'
import type {createDiscovery} from './index.ts'
import {articleFields,search,subjects,subjectField,subjectName,projectTitle} from './projects.ts'
import {french} from './menu.ts'

export function projectsPhone(ctx:Context,c:Crafting,runtime:ReturnType<typeof createDiscovery>,directory:(refresh:()=>void,load:boolean)=>{body:Line[],choices:Choice[],pending?:Promise<unknown>}){
  const {city}=ctx,panel=city.panel
  const back=(fn:()=>void)=>choice(label('recipe-discovery.phone.back'),fn)
  const available=()=>!runtime.library.browser()&&!ctx.signal.aborted&&city.open&&city.devices.client==='Phone'&&!city.devices.access()
  function home(term=''){
    if(!available())return
    const input=document.createElement('input')
    input.type='search';input.value=term;input.maxLength=80
    input.placeholder=copy('recipe-discovery.phone.placeholder')
    input.setAttribute('aria-label',input.placeholder)
    input.style.cssText='box-sizing:border-box;width:100%;padding:.55em;border-radius:.5em;font:inherit;color:#222;background:#fff'
    function results(query:string,start=0){
      if(!available()||!city.remote())return
      const hits=search(c,query)
      const body=!hits.length?label('recipe-discovery.phone.empty'):
        query?ref('recipe-discovery.phone.query',{query:literal(query)}):[]
      // Back restores this loaded page; only a new search or page needs fresh data.
      const restore=()=>{
        if(available())city.show(label('recipe-discovery.phone.site'),body,[...options,back(()=>home(query))],'project-results')
      }
      const options=hits.slice(start,start+8).map(p=>choice(projectTitle(p,french()),()=>plan(p,restore)))
      if(start)options.push(choice(label('recipe-discovery.phone.previous'),()=>results(query,start-8)))
      if(start+8<hits.length)options.push(choice(label('recipe-discovery.phone.more'),()=>results(query,start+8)))
      restore()
    }
    const submit=()=>{if(panel.contains(input))results(input.value.trim())}
    function showDirectory(load=true){
      if(!available()||load&&!city.remote())return
      const device=city.devices.a.phone
      function refresh(){
        if(ctx.signal.aborted||!city.open||city.panel!==panel||panel.dataset.page!=='project-directory'||!node||!panel.contains(node))return
        // A passive refresh must not open the device recovery page on lost access.
        const a=city.devices.a
        if(city.devices.client!=='Phone'||a.phone!==device||a.left||a.revoked||city.state?.property?.online('phone')===false)return
        showDirectory(false)
      }
      const {body,choices,pending}=directory(refresh,load)
      city.show(label('recipe-discovery.phone.site'),body,[...choices,back(()=>home(term))],'project-directory')
      const node=panel.querySelector('p')
      if(pending&&node)void pending.then(refresh)
    }
    const options=[choice(label('recipe-discovery.phone.search'),submit),
      choice(label('recipe-discovery.phone.tutors'),showDirectory),...subjects.map(s=>choice(subjectField(s),()=>results(subjectName(s,french())))),back(()=>city.phone())]
    city.show(label('recipe-discovery.phone.site'),label('recipe-discovery.phone.home'),options,'project-search')
    if(panel.dataset.page!=='project-search')return
    // The phone captures gameplay keydowns, but leaves native search submission intact.
    const form=document.createElement('form')
    form.onsubmit=e=>{e.preventDefault();submit()}
    form.append(input)
    panel.querySelector('p')?.append(form)
    input.focus()
  }
  function plan(p:Product,previous:()=>void){
    if(!available())return
    const current=panel.querySelector('button'),device=city.devices.a.phone
    // Check the carrier once, at foreground presentation. Back, a device
    // swap or a replacement result list invalidates the pending response.
    requestAnimationFrame(()=>{
      if(!current||!panel.contains(current)||!available()||document.hidden||device!==city.devices.a.phone||
        panel.dataset.page!=='project-results'||p!==c.result(p.id)||!city.remote())return
      present(p,previous)
    })
  }
  function present(p:Product,previous:()=>void){
    const device=city.devices.a.phone
    const body=articleFields(p,french())
    city.show(projectTitle(p,french()),body,[back(previous)],'project-plan')
    const node=panel.querySelector('p')
    if(!node||panel.dataset.page!=='project-plan')return
    const session=runtime.library.openPlan({owner:'projects.walk',actor:'player',copy:p.routes[0].discipline,product:p.id,
      revision:c.requirement('player',key(p.id,p.routes[0].id))!.revision,
      access:()=>node.isConnected&&panel.contains(node)&&available()&&city.devices.a.phone===device&&!document.hidden,
      foreground:()=>!!node.getClientRects().length&&node.textContent?.includes(phrase(body.at(-1)!))===true})
    session?.advance(0)
  }
  function options(items:Choice[]){
    if(runtime.library.browser())return
    items.push(choice(label('recipe-discovery.phone.open'),()=>{if(available()&&city.remote())home()}))
  }
  city.projectOptions=options
  ctx.onCleanup(()=>{if(city.projectOptions===options)city.projectOptions=undefined})
}
