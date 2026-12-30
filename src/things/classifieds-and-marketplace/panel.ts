import {ref,literal} from '../localized-text-system/index.ts'
import type {Connections} from '../../connections.ts'
import {choice,label,type Choice} from '../localized-text-system/city.ts'
import {good,kinds,type Filters,type Cursor,type Copy} from './market.ts'
import type {Session} from './service.ts'

const date=(t:number)=>new Date(t).toLocaleString('en-CA',{timeZone:'America/Toronto',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
const price=(p:{price:number,basis:string})=>p.price?'$'+p.price+p.basis:'Notice'
type Row=NonNullable<ReturnType<Session['detail']>>
export function panel(city:Connections,connect:()=>Session,now:()=>number,limited:()=>boolean){
  let site:Session,filters:Filters={},stack:(Cursor|undefined)[]=[undefined],scroll=0
  let cancel:(()=>void)|undefined,submit:(()=>void)|undefined
  const leave=()=>{cancel=submit=undefined}
  function guard(run:()=>void){
    return ()=>{
      try{run()}catch(e){city.notify(ref('city.dialog.original',{value:literal(e instanceof Error?e.message:'Unavailable','en-CA')}))}
    }
  }
  const button=(text:string,run:()=>void)=>choice(ref('city.dialog.original',{value:literal(text,'en-CA')}),guard(run))
  const back=(run:()=>void)=>choice(label('phone.home.back'),guard(run))
  function paint(heading:string,lines:string[],buttons:Choice[]){
    leave()
    if(limited())lines.push('Session only · save pending')
    city.show(ref('city.dialog.original',{value:literal(heading,'en-CA')}),lines.map(v=>ref('city.dialog.original',{value:literal(v,'en-CA')})),buttons,'Classifieds')
  }
  function form(heading:string,lines:string[],fields:Record<string,string>,action:string,done:(values:Record<string,string>)=>void,returnTo:()=>void,key=''){
    const inputs=new Map<string,HTMLInputElement>()
    const send=guard(()=>done(Object.fromEntries([...inputs].map(([k,v])=>[k,v.value]))))
    const previous=key?site.draft(key):''
    const discard=()=>{if(key)site.draft(key,previous);returnTo()}
    paint(heading,lines,[button(action,send),back(discard)])
    const body=city.panel.querySelector('p')!
    for(const [name,value] of Object.entries(fields).reverse()){
      const field=document.createElement('input')
      field.value=previous||value
      field.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit;padding:5px;color:#142332;background:white;border:1px solid #adb8c0;border-radius:4px'
      const wrapper=document.createElement('label')
      wrapper.style.display='block'
      wrapper.append(name,field)
      body.after(wrapper)
      inputs.set(name,field)
      if(key)field.oninput=()=>site.draft(key,field.value)
    }
    cancel=guard(discard);submit=send
    body.parentElement?.querySelector('input')?.focus()
  }
  function browse(){
    const {rows,next,unread}=site.query(filters,stack.at(-1))
    const items=rows.map(p=>button(p.title+' · '+price(p),()=>{scroll=city.panel.scrollTop;detail(p.id)}))
    if(next)items.push(button('Next page',()=>{stack.push(next);scroll=0;browse()}))
    if(stack.length>1)items.push(button('Previous page',()=>{stack.pop();scroll=0;browse()}))
    paint('Classifieds',[rows.length?'Waterloo & Kitchener':'No matching listings',
      [filters.search,filters.city,filters.kind,filters.max!==undefined?'Up to $'+filters.max:''].filter(Boolean).join(' · ')].filter(Boolean),
      [...items,button('Search',search),button('Post an ad',publish),button('My ads & messages · '+unread+' unread',mine),
        back(()=>{leave();city.listings()})])
    city.panel.scrollTop=scroll
  }
  function search(){
    form('Search',['Leave fields blank for all listings.',kinds.join(', ')],{Keywords:filters.search??'',Maximum:String(filters.max??''),City:filters.city??'',Kind:filters.kind??''},'Apply',v=>{
      const kind=v.Kind.trim().toLowerCase(),city=v.City.trim().toLowerCase()
      const max=v.Maximum.trim()?Number(v.Maximum):undefined
      if(max!==undefined&&(!Number.isFinite(max)||max<0)||kind&&!kinds.some(k=>k===kind)||city&&!['waterloo','kitchener'].includes(city))throw Error('Check the filters')
      filters={kind,city:city?city[0].toUpperCase()+city.slice(1):'',max,search:v.Keywords}
      stack=[undefined];scroll=0;browse()
    },browse)
  }
  function compose(p:Omit<Row,'thread'>,intent='question',text='',thread?:string){
    const key=thread??(intent==='question'?p.id:`${p.id}:${intent}`)
    form(p.title,['Closes '+date(p.close)],{Message:text},'Send',v=>{
      site.submit(site.command({op:'send',target:p.id,expected:p.revision,text:v.Message,intent:p.own?thread:intent}))
      site.draft(key,'');browse()
    },()=>thread?conversation(thread):detail(p.id),key)
  }
  function conversation(id:string){
    const c=site.thread(id)
    if(!c)throw Error('Unavailable')
    const p=c.listing
    paint(p.title,c.lines.map(l=>(l.mine?'You':'Member')+' · '+date(l.at)+(l.delivered?'':' · queued')+'\n'+l.text),
      [...p.state==='open'?[button('Reply',()=>compose(p,'question','',id))]:[],back(mine)])
    if(c.cursor<c.lines.length)site.submit(site.command({op:'read',target:id,expected:p.revision,through:c.lines.length}))
  }
  function detail(id:string){
    const p=site.detail(id)
    if(!p)throw Error('Unavailable')
    const buttons:Choice[]=[]
    if(p.state==='open'){
      if(p.own){
        const op=good(p.kind)?'withdraw':'resolve'
        buttons.push(button('Edit',()=>edit(p,true)),button(op==='withdraw'?'Withdraw':'Resolve',()=>{
          site.submit(site.command({op,target:id,expected:p.revision}));browse()
        }))
      }else{
        buttons.push(button('Enquire',()=>compose(p)))
        if(p.kind==='pet')buttons.push(button('Report sighting',()=>compose(p,'sighting','Seen near '+p.area+' at '+date(now()))))
        if(p.kind==='job')buttons.push(button('Offer to help',()=>compose(p,'work','I can help with this job.')))
        if(['sublet','roommate'].includes(p.kind))buttons.push(button('Request viewing',()=>compose(p,'viewing','Can I view the room?')))
      }
    }
    if(p.thread)buttons.push(button('Conversation',()=>conversation(p.thread!)))
    const f=p.facts
    paint(p.title,[price(p)+' · '+p.area+', '+p.city,p.description,
      f.start?'From '+date(f.start)+(f.end?' until '+date(f.end):''):'',f.observed?'Last seen '+date(f.observed):'',
      p.state==='open'?'Closes '+date(p.close):p.state].filter(Boolean),[...buttons,back(browse)])
  }
  function mine(){
    const {threads,posts}=site.mine()
    paint('My ads & messages',threads.length||posts.length?[]:['No activity yet'],[
      ...threads.map(c=>button((c.unread?'Unread · ':'')+c.title,()=>conversation(c.id))),
      ...posts.map(p=>button(p.title+' · '+p.state,()=>detail(p.id))),back(browse)])
  }
  function edit(p:Copy&{id:string,close:number,revision:number},editing=false){
    form(editing?'Edit ad':'Post an ad',['Closes '+date(p.close)],{Title:p.title,Description:p.description,Price:String(p.price)},editing?'Save':'Publish',v=>{
      site.submit(site.command({op:editing?'edit':'publish',target:p.id,expected:p.revision,copy:{title:v.Title,description:v.Description,price:Number(v.Price)}}))
      filters={};stack=[undefined];scroll=0;browse()
    },()=>editing?detail(p.id):publish())
  }
  function publish(){
    const rows=site.mine().sources
    paint('Post an ad',rows.length?['Choose an item or notice']:['No eligible items or notices'],[...rows.map(s=>button(s.title,()=>edit(s))),back(browse)])
  }
  return {open:guard(()=>{site=connect();browse()}),leave,key(e:KeyboardEvent){
    if(!submit||!city.panel.contains(e.target as Node)||!(e.target instanceof HTMLInputElement)||e.isComposing||!['Escape','Enter'].includes(e.key))return false
    e.preventDefault();e.stopImmediatePropagation()
    if(!e.repeat)(e.key==='Escape'?cancel:submit)?.()
    return true
  }}
}
