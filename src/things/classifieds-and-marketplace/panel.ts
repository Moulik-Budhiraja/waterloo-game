import {ref,type Reference} from '../localized-text-system/index.ts'
import type {Connections} from '../../connections.ts'
import {choice,label,original,verbatim,type Choice,type Line} from '../localized-text-system/city.ts'
import {copy,nested,phrase} from '../localized-text-system/screen.ts'
import {at,clock,price,refused,said} from './words.ts'
import {good,kinds,type Filters,type Cursor,type Copy,type Kind,type Place} from './market.ts'
import type {Session} from './service.ts'

type Listing=ReturnType<Session['query']>['rows'][number]
type Row=NonNullable<ReturnType<Session['detail']>>
type Thread=NonNullable<ReturnType<Session['thread']>>
type Meeting=NonNullable<ReturnType<Session['inspect']>>
type Field='keywords'|'maximum'|'city'|'category'|'message'|'price'|'title'|'description'
type Values=Partial<Record<Field,string>>
type Standing=Extract<Reference,{key:'classifieds-and-marketplace.ad.state'}>['args']['state']
const rate=({basis}:{basis:string})=>basis==='/month'?'month':basis?'job':'once'
const standing=(p:{state:string})=>p.state as Standing
const category=(kind:string)=>phrase(ref('classifieds-and-marketplace.form.kind',{kind:kind as Kind}))
export function panel(city:Connections,connect:()=>Session,now:()=>number,limited:()=>boolean,locate?:(at:Place)=>void){
  let site:Session,filters:Filters={},stack:(Cursor|undefined)[]=[undefined],scroll=0
  let cancel:(()=>void)|undefined,submit:(()=>void)|undefined
  const leave=()=>{cancel=submit=undefined}
  function guard(run:()=>void){
    return ()=>{
      try{run()}catch(e){city.notify(refused(e))}
    }
  }
  const button=(text:Reference,run:()=>void)=>choice(text,guard(run))
  const back=(run:()=>void)=>button(label('phone.home.back'),run)
  function paint(heading:Reference,lines:Line[],buttons:Choice[]){
    leave()
    if(limited())lines.push(label('classifieds-and-marketplace.page.unsaved'))
    city.show(heading,lines,buttons,'Classifieds')
  }
  function form(heading:Reference,lines:Line[],fields:Values,action:Reference,done:(values:Values)=>void,returnTo:()=>void,key=''){
    const inputs=new Map<string,HTMLInputElement>()
    const send=guard(()=>done(Object.fromEntries([...inputs].map(([k,v])=>[k,v.value]))))
    const previous=key?site.draft(key):''
    const discard=()=>{if(key)site.draft(key,previous);returnTo()}
    paint(heading,lines,[button(action,send),back(discard)])
    const body=city.panel.querySelector('p')!
    for(const [name,value] of (Object.entries(fields) as [Field,string][]).reverse()){
      const field=document.createElement('input')
      field.value=previous||value
      field.style.cssText='display:block;width:100%;box-sizing:border-box;font:inherit;padding:5px;color:#142332;background:white;border:1px solid #adb8c0;border-radius:4px'
      const wrapper=document.createElement('label')
      wrapper.style.display='block'
      wrapper.append(copy(`classifieds-and-marketplace.form.${name}`),field)
      body.after(wrapper)
      inputs.set(name,field)
      if(key)field.oninput=()=>site.draft(key,field.value)
    }
    cancel=guard(discard);submit=send
    body.parentElement?.querySelector('input')?.focus()
  }
  const listing=(p:Listing)=>p.price?ref('classifieds-and-marketplace.page.listing',{title:verbatim(p.title),amount:price(p.price),rate:rate(p)}):
    ref('classifieds-and-marketplace.page.notice',{title:verbatim(p.title)})
  function chosen(){
    const {search,city,kind,max}=filters
    return original([search,city,kind&&category(kind),
      max!==undefined&&phrase(ref('classifieds-and-marketplace.page.up-to',{amount:price(max)}))].filter(Boolean).join(' · '))
  }
  function browse(){
    const {rows,next,unread}=site.query(filters,stack.at(-1))
    const items=rows.map(p=>button(listing(p),()=>{scroll=city.panel.scrollTop;detail(p.id)}))
    if(next)items.push(button(label('classifieds-and-marketplace.page.next'),()=>{stack.push(next);scroll=0;browse()}))
    if(stack.length>1)items.push(button(label('classifieds-and-marketplace.page.previous'),()=>{stack.pop();scroll=0;browse()}))
    const {search:words,city:town,kind,max}=filters
    paint(label('classifieds-and-marketplace.page.title'),[label(rows.length?'classifieds-and-marketplace.page.places':'classifieds-and-marketplace.page.empty'),
      ...words||town||kind||max!==undefined?[chosen]:[]],
      [...items,button(label('classifieds-and-marketplace.page.search'),search),button(label('classifieds-and-marketplace.page.post'),publish),
        button(ref('classifieds-and-marketplace.page.unread',{count:unread}),mine),back(()=>{leave();city.listings()})])
    city.panel.scrollTop=scroll
  }
  function search(){
    form(label('classifieds-and-marketplace.page.search'),[label('classifieds-and-marketplace.form.blank'),label('classifieds-and-marketplace.form.kinds')],
      {keywords:filters.search??'',maximum:String(filters.max??''),city:filters.city??'',category:filters.kind?category(filters.kind):''},
      label('classifieds-and-marketplace.form.apply'),v=>{
        const named=v.category!.trim().toLowerCase(),city=v.city!.trim().toLowerCase()
        const kind=kinds.find(k=>k===named||category(k)===named)
        const max=v.maximum!.trim()?Number(v.maximum):undefined
        if(max!==undefined&&(!Number.isFinite(max)||max<0)||named&&!kind||city&&!['waterloo','kitchener'].includes(city))throw Error('Check the filters')
        filters={kind:kind??'',city:city?city[0].toUpperCase()+city.slice(1):'',max,search:v.keywords}
        stack=[undefined];scroll=0;browse()
      },browse)
  }
  function compose(p:Omit<Row,'thread'>,intent='question',text='',thread?:string){
    const key=thread??(intent==='question'?p.id:`${p.id}:${intent}`)
    form(original(p.title),[ref('classifieds-and-marketplace.ad.closes',at(p.close))],{message:text},label('classifieds-and-marketplace.form.send'),v=>{
      site.submit(site.command({op:'send',target:p.id,expected:p.revision,text:v.message,intent:p.own?thread:intent}))
      site.draft(key,'');browse()
    },()=>thread?conversation(thread):detail(p.id),key)
  }
  // Every price stays in the thread with its outcome. Replies the market writes by itself follow the player's language.
  function terms({text,bid,intent}:Thread['lines'][number]){
    if(!bid){
      const reply=intent==='automatic'?said(text):undefined
      return reply?nested(reply):verbatim(text)
    }
    const {state,until}=bid,amount=price(bid.price)
    return nested(state==='open'?ref('classifieds-and-marketplace.chat.offer-open',{amount,time:clock(until)}):
      ref('classifieds-and-marketplace.chat.offer-ended',{amount,outcome:state}))
  }
  const line=(l:Thread['lines'][number])=>()=>ref('classifieds-and-marketplace.chat.line',
    {from:l.mine?'you':'member',sent:l.delivered?'delivered':'queued',...at(l.at),text:terms(l)})
  function offer(p:Omit<Row,'thread'>,c?:Thread,line?:number){
    form(original(p.title),[ref('classifieds-and-marketplace.form.asking',{amount:price(p.price)}),label('classifieds-and-marketplace.form.whole')],
      {price:String(p.price)},label('classifieds-and-marketplace.form.offer'),v=>{
        const amount=Number(v.price!.trim()||NaN)
        conversation(site.submit(site.command(c?{op:'counter',target:c.id,expected:p.revision,through:line,price:amount}:
          {op:'offer',target:p.id,expected:p.revision,price:amount})))
      },()=>c?conversation(c.id):detail(p.id))
  }
  function conversation(id:string){
    const c=site.thread(id)
    if(!c)throw Error('Unavailable')
    const p=c.listing,buttons:Choice[]=[],l=c.lines.find(l=>l.bid?.actions.length)
    if(l?.bid){
      const {price:bid}=l.bid,answer=(op:'accept'|'decline')=>site.submit(site.command({op,target:id,expected:p.revision,through:l.line,price:bid}))
      buttons.push(button(ref('classifieds-and-marketplace.chat.accept',{amount:price(bid)}),()=>meeting(answer('accept'))),
        button(label('classifieds-and-marketplace.chat.counter'),()=>offer(p,c,l.line)),
        button(label('classifieds-and-marketplace.chat.decline'),()=>{answer('decline');conversation(id)}))
    }else if(p.actions.includes('offer'))buttons.push(button(label('classifieds-and-marketplace.chat.offer-button'),()=>offer(p)))
    if(c.deal)buttons.push(button(label('classifieds-and-marketplace.chat.meeting'),()=>meeting(c.deal!)))
    if(p.state==='open')buttons.push(button(label('classifieds-and-marketplace.chat.reply'),()=>compose(p,'question','',id)))
    paint(original(p.title),c.lines.map(line),[...buttons,back(mine)])
    if(c.cursor<c.lines.length)site.submit(site.command({op:'read',target:id,expected:p.revision,through:c.lines.length}))
  }
  function meeting(id:string){
    const m=site.inspect(id)
    if(!m)throw Error('Unavailable')
    const on=m.state==='booked'||m.state==='reaching',{moved}=m,buttons:Choice[]=[]
    const change=(op:'move'|'cancel')=>{site.submit(site.command({op,target:id,expected:m.revision}));meeting(id)}
    if(on){
      if(locate)buttons.push(button(label('classifieds-and-marketplace.meeting.map'),()=>locate(moved??m.place)))
      if(moved)buttons.push(button(label('classifieds-and-marketplace.meeting.move'),()=>change('move')))
      buttons.push(button(label('classifieds-and-marketplace.meeting.cancel'),()=>change('cancel')))
    }
    const terms={side:m.buying?'buying':'selling',amount:price(m.price)} as const
    paint(original(m.title),[m.condition?ref('classifieds-and-marketplace.meeting.price-condition',{...terms,condition:verbatim(m.condition)}):
        ref('classifieds-and-marketplace.meeting.price',terms),
      ref('classifieds-and-marketplace.meeting.when',{...at(m.start),end:clock(m.end)}),
      moved?ref('classifieds-and-marketplace.meeting.moved',{place:verbatim(moved.name)}):original(m.place.name),
      m.paid?ref('classifieds-and-marketplace.meeting.paid',at(m.paid)):ref('classifieds-and-marketplace.meeting.state',{state:m.state})],
      [...buttons,button(label('classifieds-and-marketplace.ad.conversation'),()=>conversation(m.thread)),back(mine)])
  }
  function detail(id:string){
    const p=site.detail(id)
    if(!p)throw Error('Unavailable')
    const buttons:Choice[]=[]
    if(p.state==='open'){
      if(p.own){
        const op=good(p.kind)?'withdraw':'resolve'
        buttons.push(button(label('classifieds-and-marketplace.ad.edit'),()=>edit(p,true)),
          button(label(op==='withdraw'?'classifieds-and-marketplace.ad.withdraw':'classifieds-and-marketplace.ad.resolve'),()=>{
            site.submit(site.command({op,target:id,expected:p.revision}));browse()
          }))
      }else{
        if(p.actions.includes('offer')&&!p.thread)buttons.push(button(label('classifieds-and-marketplace.chat.offer-button'),()=>offer(p)))
        buttons.push(button(label('classifieds-and-marketplace.ad.enquire'),()=>compose(p)))
        // The player can rewrite these before sending, so they start in the player's language.
        if(p.kind==='pet')buttons.push(button(label('classifieds-and-marketplace.ad.sighting'),()=>
          compose(p,'sighting',phrase(ref('classifieds-and-marketplace.form.seen',{area:verbatim(p.area),...at(now())})))))
        if(p.kind==='job')buttons.push(button(label('classifieds-and-marketplace.ad.help'),()=>compose(p,'work',copy('classifieds-and-marketplace.form.work'))))
        if(['sublet','roommate'].includes(p.kind))buttons.push(button(label('classifieds-and-marketplace.ad.viewing'),()=>
          compose(p,'viewing',copy('classifieds-and-marketplace.form.room'))))
      }
    }
    if(p.thread)buttons.push(button(label('classifieds-and-marketplace.ad.conversation'),()=>conversation(p.thread!)))
    const f=p.facts,where={area:verbatim(p.area),city:verbatim(p.city)},lines:Line[]=[
      p.price?ref('classifieds-and-marketplace.ad.price',{amount:price(p.price),rate:rate(p),...where}):ref('classifieds-and-marketplace.ad.notice',where),
      original(p.description)]
    if(f.start)lines.push(f.end?ref('classifieds-and-marketplace.ad.between',{...at(f.start),until:f.end,end:clock(f.end)}):ref('classifieds-and-marketplace.ad.from',at(f.start)))
    if(f.observed)lines.push(ref('classifieds-and-marketplace.ad.observed',at(f.observed)))
    lines.push(p.state==='open'?ref('classifieds-and-marketplace.ad.closes',at(p.close)):ref('classifieds-and-marketplace.ad.state',{state:standing(p)}))
    paint(original(p.title),lines,[...buttons,back(browse)])
  }
  function mine(){
    const {threads,posts,meetings}=site.mine()
    const appointment=(m:Meeting)=>m.state==='booked'||m.state==='reaching'?ref('classifieds-and-marketplace.mine.meeting',{...at(m.start),title:verbatim(m.title)}):
      ref('classifieds-and-marketplace.mine.ended',{state:m.state,title:verbatim(m.title)})
    paint(label('classifieds-and-marketplace.page.mine'),threads.length||posts.length?[]:[label('classifieds-and-marketplace.mine.empty')],[
      ...meetings.map(m=>button(appointment(m),()=>meeting(m.id))),
      ...threads.map(c=>button(c.unread?ref('classifieds-and-marketplace.mine.unread',{title:verbatim(c.title)}):original(c.title),()=>conversation(c.id))),
      ...posts.map(p=>button(ref('classifieds-and-marketplace.mine.ad',{title:verbatim(p.title),state:standing(p)}),()=>detail(p.id))),back(browse)])
  }
  function edit(p:Copy&{id:string,close:number,revision:number},editing=false){
    form(label(editing?'classifieds-and-marketplace.form.edit':'classifieds-and-marketplace.page.post'),[ref('classifieds-and-marketplace.ad.closes',at(p.close))],
      {title:p.title,description:p.description,price:String(p.price)},
      label(editing?'classifieds-and-marketplace.form.save':'classifieds-and-marketplace.form.publish'),v=>{
        site.submit(site.command({op:editing?'edit':'publish',target:p.id,expected:p.revision,copy:{title:v.title!,description:v.description!,price:Number(v.price)}}))
        filters={};stack=[undefined];scroll=0;browse()
      },()=>editing?detail(p.id):publish())
  }
  function publish(){
    const rows=site.mine().sources
    paint(label('classifieds-and-marketplace.page.post'),[label(rows.length?'classifieds-and-marketplace.mine.choose':'classifieds-and-marketplace.mine.nothing')],
      [...rows.map(s=>button(original(s.title),()=>edit(s))),back(browse)])
  }
  return {open:guard(()=>{site=connect();browse()}),leave,key(e:KeyboardEvent){
    if(!submit||!city.panel.contains(e.target as Node)||!(e.target instanceof HTMLInputElement)||e.isComposing||!['Escape','Enter'].includes(e.key))return false
    e.preventDefault();e.stopImmediatePropagation()
    if(!e.repeat)(e.key==='Escape'?cancel:submit)?.()
    return true
  }}
}
