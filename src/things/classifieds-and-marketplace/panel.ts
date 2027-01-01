import {ref,literal} from '../localized-text-system/index.ts'
import type {Connections} from '../../connections.ts'
import {choice,label,type Choice} from '../localized-text-system/city.ts'
import {clockTime} from './exchange.ts'
import {good,kinds,type Filters,type Cursor,type Copy,type Place} from './market.ts'
import type {Session} from './service.ts'

const date=(t:number)=>new Date(t).toLocaleString('en-CA',{timeZone:'America/Toronto',month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})
const price=(p:{price:number,basis:string})=>p.price?'$'+p.price+p.basis:'Notice'
type Row=NonNullable<ReturnType<Session['detail']>>
type Thread=NonNullable<ReturnType<Session['thread']>>
type Meeting=NonNullable<ReturnType<Session['inspect']>>
const bids={open:'',countered:'replaced by a new offer',declined:'declined',expired:'expired',accepted:'accepted',unavailable:'no longer available'}
const meetings={booked:'Booked',reaching:'Handing over',sold:'Sold',cancelled:'Cancelled. Nobody paid.',missed:'The meeting time ran out. Nobody paid.',
  unavailable:'The item is no longer for sale. Nobody paid.',disputed:'The payment record doesn’t match this sale.'}
export function panel(city:Connections,connect:()=>Session,now:()=>number,limited:()=>boolean,locate?:(at:Place)=>void){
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
  // Every price stays in the thread with its outcome.
  function terms({text,bid}:Thread['lines'][number]){
    return bid?text+' · '+(bids[bid.state]||'open until '+clockTime(bid.until)):text
  }
  function offer(p:Omit<Row,'thread'>,c?:Thread,line?:number){
    form(p.title,['Asking '+price(p),'Offer whole dollars, up to the asking price.'],{Price:String(p.price)},'Send offer',v=>{
      const amount=Number(v.Price.trim()||NaN)
      conversation(site.submit(site.command(c?{op:'counter',target:c.id,expected:p.revision,through:line,price:amount}:
        {op:'offer',target:p.id,expected:p.revision,price:amount})))
    },()=>c?conversation(c.id):detail(p.id))
  }
  function conversation(id:string){
    const c=site.thread(id)
    if(!c)throw Error('Unavailable')
    const p=c.listing,buttons:Choice[]=[],l=c.lines.find(l=>l.bid?.actions.length)
    if(l?.bid){
      const {price}=l.bid,answer=(op:'accept'|'decline')=>site.submit(site.command({op,target:id,expected:p.revision,through:l.line,price}))
      buttons.push(button('Accept $'+price,()=>meeting(answer('accept'))),button('Counter',()=>offer(p,c,l.line)),
        button('Decline',()=>{answer('decline');conversation(id)}))
    }else if(p.actions.includes('offer'))buttons.push(button('Make an offer',()=>offer(p)))
    if(c.deal)buttons.push(button('Meeting',()=>meeting(c.deal!)))
    if(p.state==='open')buttons.push(button('Reply',()=>compose(p,'question','',id)))
    paint(p.title,c.lines.map(l=>(l.mine?'You':'Member')+' · '+date(l.at)+(l.delivered?'':' · queued')+'\n'+terms(l)),[...buttons,back(mine)])
    if(c.cursor<c.lines.length)site.submit(site.command({op:'read',target:id,expected:p.revision,through:c.lines.length}))
  }
  function meeting(id:string){
    const m=site.inspect(id)
    if(!m)throw Error('Unavailable')
    const on=m.state==='booked'||m.state==='reaching',{moved}=m,buttons:Choice[]=[]
    const change=(op:'move'|'cancel')=>{site.submit(site.command({op,target:id,expected:m.revision}));meeting(id)}
    if(on){
      if(locate)buttons.push(button('Show on map',()=>locate(moved??m.place)))
      if(moved)buttons.push(button('Use the new spot',()=>change('move')))
      buttons.push(button('Cancel meeting',()=>change('cancel')))
    }
    paint(m.title,[(m.buying?'You pay $':'They pay you $')+m.price+(m.condition?' · '+m.condition:''),
      date(m.start)+' to '+clockTime(m.end),moved?'That spot is blocked. New spot: '+moved.name:m.place.name,
      m.paid?'Paid in cash '+date(m.paid):meetings[m.state]],[...buttons,button('Conversation',()=>conversation(m.thread)),back(mine)])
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
        if(p.actions.includes('offer')&&!p.thread)buttons.push(button('Make an offer',()=>offer(p)))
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
    const {threads,posts,meetings}=site.mine()
    const when=(m:Meeting)=>m.state==='booked'||m.state==='reaching'?'Meet '+date(m.start):m.state
    paint('My ads & messages',threads.length||posts.length?[]:['No activity yet'],[
      ...meetings.map(m=>button(when(m)+' · '+m.title,()=>meeting(m.id))),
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
