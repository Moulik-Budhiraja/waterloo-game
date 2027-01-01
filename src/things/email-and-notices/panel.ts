import type {Connections} from '../../connections.ts'
import {bindLines,choice,label,type Choice} from '../localized-text-system/city.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {ref,type Reference} from '../localized-text-system/index.ts'
import type {Route,Session} from './mailbox.ts'
import {compose,header,rowText,standing,when} from './letters.ts'

const inboxPage='email-inbox',letterPage='email-letter'
export function panel(city:Connections,client:()=>Session|undefined,routes:Record<Route,()=>void>,saving:()=>Reference|undefined){
  const node=city.panel
  let site:Session,through=0,pages:(number|undefined)[]=[undefined]
  let letter=0,painted='',scroll=0,watching=0
  const on=(page:string)=>city.open&&node.dataset.page===page
  const scroller=()=>node.querySelector<HTMLElement>('.ui-pages')??node
  // A handset can be signed out, or a workstation left, with a page still up.
  const guard=(run:()=>void)=>()=>{if(site.allowed())run();else city.phone()}
  const back=(run:()=>void)=>choice(label('phone.home.back'),guard(run))
  const row=(n:number)=>node.querySelector<HTMLElement>(`[data-letter="${n}"]`)

  function inbox(){
    const {rows,older}=site.list(through,pages.at(-1)),fresh=site.through()-through,synced=site.synced()
    const problem=saving()
    const lines=[ref('email-and-notices.list.unread',{count:site.unread()}),
      ...site.connected()?[]:[synced===undefined?fixed('email-and-notices.list.none-downloaded'):ref('email-and-notices.list.offline',when(synced))],
      ...problem?[problem]:[],
      ...rows.length||!site.connected()?[]:[fixed('email-and-notices.list.empty')]]
    const choices:Choice[]=rows.map(r=>choice(rowText(r),guard(()=>{scroll=scroller().scrollTop;read(r.letter)})))
    if(fresh)choices.unshift(choice(ref('email-and-notices.list.show-new',{count:fresh}),guard(latest)))
    if(older)choices.push(choice(label('device-services.choice.older'),guard(()=>turn([...pages,older]))))
    if(pages.length>1)choices.push(choice(label('device-services.choice.newer'),guard(()=>turn(pages.slice(0,-1)))))
    choices.push(choice(label('phone.home.back'),()=>city.phone()))
    city.show(fixed('email-and-notices.list.inbox'),lines,choices,inboxPage)
    if(!on(inboxPage))return
    const buttons=node.querySelectorAll<HTMLElement>('div button')
    rows.forEach((r,i)=>{buttons[i+(fresh?1:0)].dataset.letter=String(r.letter)})
    painted=stamp()
  }
  function turn(next:typeof pages){pages=next;scroll=0;inbox()}
  function latest(){through=site.through();turn([undefined])}
  function returned(){
    inbox()
    scroller().scrollTop=scroll
    row(letter)?.focus({preventScroll:true})
  }

  function read(n:number){
    const view=site.view(n)
    if(!view)return inbox()
    letter=n
    const {subject,body}=compose(view.fact),route=view.correction?undefined:view.status?.route,next=view.correction
    const choices:Choice[]=[]
    if(next)choices.push(choice(fixed('email-and-notices.letter.update'),guard(()=>read(next))))
    if(route)choices.push(choice(fixed(route==='shifts'?'email-and-notices.letter.shifts':'email-and-notices.letter.timetable'),guard(()=>{
      const answer=site.act(n)
      if(answer==='timetable'||answer==='shifts')routes[answer]()
      else read(n)
    })))
    choices.push(back(returned))
    city.show(subject,[header(view.fact)],choices,letterPage)
    if(!on(letterPage))return
    const top=node.querySelector('p')!,text=document.createElement('p'),state=standing(view)
    text.dataset.mailBody=''
    bindLines(text,body,undefined,'\n\n')
    top.after(text)
    if(state){
      const status=document.createElement('p')
      status.dataset.mailStatus='';status.setAttribute('role','status')
      bindLines(status,state)
      text.after(status)
    }
    painted=stamp()
    if(!view.read)watch(n,text)
  }
  // A letter counts as read once its first line can actually be seen.
  function watch(n:number,text:HTMLElement){
    const turn=++watching
    function look(){
      if(turn!==watching||!text.isConnected||!on(letterPage))return
      const range=document.createRange()
      range.selectNodeContents(text)
      const line=range.getClientRects()[0],box=scroller().getBoundingClientRect()
      const shown=line&&line.height>0&&line.top>=Math.max(0,box.top)-1&&line.bottom<=Math.min(innerHeight,box.bottom)+1&&
        line.right<=innerWidth+1&&getComputedStyle(text).visibility==='visible'&&document.visibilityState==='visible'
      if(shown&&site.visible(n))return
      requestAnimationFrame(look)
    }
    look()
  }

  function stamp(){
    const problem=saving()?.key??''
    if(node.dataset.page===inboxPage)return [site.through(),site.unread(),site.connected(),problem].join()
    const v=site.view(letter)
    return v?[v.correction,v.status?.state,v.status?.route].join():''
  }
  return {
    option(choices:Choice[]){
      const next=client()
      if(next?.allowed())choices.push(choice(ref('email-and-notices.home.email',{count:next.unread()}),()=>{
        site=client()??next
        latest()
      }))
    },
    /** Repaints the open page where it stands if its facts changed. */
    refresh(){
      const list=on(inboxPage)
      if(!list&&!on(letterPage))return
      if(!site.allowed())return city.phone()
      if(stamp()===painted)return
      const at=scroller().scrollTop,focus=document.activeElement as HTMLElement|null
      const held=node.contains(focus)?{letter:Number(focus!.dataset.letter),control:focus!.dataset.control}:undefined
      if(list)inbox()
      else read(letter)
      scroller().scrollTop=at
      if(held)(held.letter?row(held.letter):[...node.querySelectorAll<HTMLElement>('button')].find(b=>b.dataset.control===held.control))?.focus({preventScroll:true})
    },
    close(){watching++;if(on(inboxPage)||on(letterPage))city.close()}
  }
}
