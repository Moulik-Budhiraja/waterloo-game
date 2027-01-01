import {type Reference,ref,literal} from './things/localized-text-system/index.ts'
import {english,fixed,wording} from './things/localized-text-system/screen.ts'
import {remember,verbatim,original,type Line} from './things/localized-text-system/city.ts'
import type {CityState} from './city-state.ts'
import type {Town} from './household.ts'

type Phase='ask'|'apply'|'interview'|'training'|'vacancy'|'offer'|'booked'|'working'|'meal'|'reserve'|'finished'|'dismissed'
export type Roster={
  day:number,minute:number,phase:Phase,available:boolean,modules:number,
  reliable:number,misses:number,lead:boolean,late:boolean,meal:boolean,
  rate:number,paid:number,receipts:{day:number,task:string,minutes:number,cents:number,due?:true,missed?:true}[],
  served?:boolean,attended?:number,left?:number,ended?:number,refused?:number,ticket?:number,reply:string,replyFields?:Reference[],absent?:string,reserve?:string
}
export type Workplace={day:number,minute:number,here:boolean,busy:boolean,inCar?:boolean,skipped?:boolean,customer?:number,refusing?:number,people:Town['people']}
export function roster(day:number,minute:number):Roster{
  return {day,minute,phase:'ask',available:false,modules:0,reliable:0,misses:0,lead:false,
    late:false,meal:false,rate:30,paid:0,receipts:[],reply:''}
}
export function service(s:Roster|undefined,minute:number){
  const field=serviceNotice(s,minute)
  return field?english(field):''
}
export function serviceNotice(s:Roster|undefined,minute:number){
  if(minute>=180&&minute<660)return fixed('shifts.status.closed')
  if(!s?.absent||minute<840||minute>=1320)return ''
  if(s.phase==='working'||s.phase==='meal'||s.reserve&&minute>=860)return ''
  return s.reserve?fixed('shifts.status.paused'):fixed('shifts.status.cashier')
}
// Preserve the original diagnostic and save field for existing readers.
// Keep the facts with new responses so a paused roster can change language.
function reply(s:Roster,field:Reference,append=false){
  const previous=append&&s.reply?s.replyFields??[original(s.reply)]:[]
  s.replyFields=[...previous,field]
  s.reply=(append?s.reply:'')+english(field)
}
export function shiftWaitRefused(s:Roster,reason:'driver'|'transit'){
  reply(s,reason==='driver'?fixed('shifts.response.exit-car-first'):fixed('shifts.response.exit-transit-before-waiting'))
}
function sentence(fields:Reference[],legacy=''):Line{
  if(!fields.length)return legacy
  if(fields.length===1)return fields[0]
  return ()=>{
    const parts=fields.map(wording)
    const first=literal(parts[0].text,parts[0].locale)
    const second=literal(parts.slice(1).map(part=>part.text).join(''),parts[1].locale)
    return ref('city.dialog.pair',{first,second})
  }
}
function fallback(s:Roster,people:Workplace['people'],minute=s.minute){
  const lee=people.find(r=>r.id==='p0026')
  s.reserve=lee&&(!lee.shift||lee.shift[0]>=1320||lee.shift[1]<=860)?lee.id:undefined
  s.ticket=undefined
  s.phase='reserve'
  reply(s,s.reserve?fixed(minute>=860?'shifts.response.lee-took-over':'shifts.response.lee-accepted-pickup-resumes-at-14-20'):fixed('shifts.response.lee-is-busy-pickup-is-suspended'))
}
function establishedAttendance(s:Roster){return s.paid>0||s.meal}
export function signedIn(s:Roster){return s.attended!==undefined||establishedAttendance(s)}
const till=fixed('shifts.wage.biryani-till')
// Served minutes are paid however the shift ends. The clock ends it on a copy of the city,
// so the receipt stays due until payShift reaches the wallet.
function wages(s:Roster,missed=false){
  const minutes=s.served&&s.attended||0,cents=minutes*s.rate
  s.ticket=undefined
  s.served=false
  s.attended=0
  s.paid+=minutes
  if(minutes)s.receipts.push({day:s.day,task:english(till),minutes,cents,due:true,...missed?{missed}:{}})
  return cents
}
function earned(s:Roster,cents:number){
  if(cents)reply(s,ref('shifts.response.earned-for-minutes-worked',{amount:cents}),true)
}
function credit(city:CityState,field:Reference,cents:number,event:string){
  const d=city.data,task=english(field)
  if(city.money){
    if(!city.money.post(task,cents,'Aunty’s Kitchen',city.money.paymentAttempt?.(event)??event))return false
  }else d.cash=Math.round((d.cash*100+cents))/100
  remember(d,task+'  +$'+(cents/100).toFixed(2),field,cents,true)
  return true
}
export function payShift(city:CityState){
  const receipts=city.data.employment?.receipts
  if(!Array.isArray(receipts))return true
  for(const [i,r] of receipts.entries())if(r?.due===true){
    const event='roster/'+r.day+'/'+i
    // The wallet saves the roster with the wage, so the receipt must already read as paid.
    delete r.due
    // An older city can come back after the wallet has paid this receipt.
    if(!city.money?.charged?.(city.money.paymentAttempt(event))&&!credit(city,till,r.cents,event)){r.due=true;return false}
    city.save()
  }
  return true
}
// Relief takes the till 15 minutes after the player leaves it, and never before 14:15.
function reliefDue(s:Roster){
  return Math.max(855,Number.isInteger(s.left)&&s.left!<=s.minute?s.left!+15:0)
}
function miss(s:Roster,people:Workplace['people'],minute=s.minute){
  if(establishedAttendance(s))return
  const cents=wages(s,true)
  fallback(s,people,minute)
  s.misses++
  if(s.misses>=2){
    s.phase='dismissed'
    s.ended=s.day
    reply(s,fixed('shifts.response.dismissed'))
  }else reply(s,fixed('shifts.response.one-missed-shift'),true)
  earned(s,cents)
}
const closing=1320,breakMinutes=30
export function mealDue(s:Roster){return s.phase==='working'&&!s.meal&&s.minute>=1080}
// Ira orders before the break and Nell after it. Whoever refuses gives way to someone still willing.
const ira=9000000018,nell=9000000021
const customers=new Map([[ira,'Ira'],[nell,'Nell'],[9000000026,'Lee']])
export function tillCustomer(city:CityState){
  const s=city.data.employment
  if(s?.phase!=='working'||s.served||mealDue(s))return
  const first=s.meal?nell:ira
  if(s.refused!==first)return first
  return [...customers.keys()].find(id=>id!==first&&(city.data.people[id]?.trust??0)>=0)??first
}
function endUnfinished(s:Roster){
  // Minutes served without finishing a half are paid, but don't make it a worked shift.
  const cents=wages(s,!s.paid)
  s.phase='finished'
  reply(s,fixed('shifts.screen.shift-ended'))
  earned(s,cents)
}
function complete(s:Roster){
  s.phase='finished'
  s.misses=0
  if(!s.late&&s.meal&&s.paid===450)s.reliable++
  reply(s,ref('shifts.response.shift-complete-count-3-on-time',{count:s.reliable}),true)
}
export function syncShift(city:CityState,c:Workplace){
  const s=city.data.employment
  if(!s)return
  const minute=Math.floor(c.minute)
  // A full unpaid break must fit before closing. Expiry isn't a paid completion.
  const now=Math.max(s.minute,minute)
  const returning=s.phase==='booked'&&establishedAttendance(s)
  // Live minutes at the till join the next paid block. Skipped time and overdue relief don't.
  const live=s.phase==='working'&&c.here&&!c.busy&&c.day===s.day&&minute===s.minute+1&&!c.skipped&&!mealDue(s)
  if(live)s.attended=(s.attended??0)+1
  if(c.day===s.day&&(s.phase==='working'||s.phase==='meal'||returning)&&
    (now>=closing||s.phase!=='meal'&&!s.meal&&now+breakMinutes>closing)){
    s.minute=now
    // Staying until 22:00 finishes the same shift as skipping to it.
    if(live&&s.served){
      reply(s,ref('shifts.response.task-earned-amount',{task:verbatim(english(till)),amount:wages(s)}))
      complete(s)
    }else endUnfinished(s)
    city.save()
    return
  }
  // Leaving invalidates a pending ticket, not an already completed sale.
  // Meal relief follows sign-in even when the first paid block was skipped.
  if(c.day>s.day&&(s.phase==='meal'||returning||s.phase==='working'&&establishedAttendance(s)))endUnfinished(s)
  if(s.phase==='working'&&(!c.here||c.busy)){
    s.ticket=undefined
    s.phase='booked'
    s.left=s.minute
    reply(s,fixed(establishedAttendance(s)?'shifts.response.attendance-interrupted-check-in-again':'shifts.response.unattended'))
    city.save()
  }
  // A wait for tomorrow's roster still passes today's afternoon. That isn't the roster's day yet.
  if(c.day<s.day)return
  // A saved offer can already be past the sign-in cutoff without a new clock tick.
  const deadline=c.day>s.day||minute>=855
  const expiredOffer=deadline&&(s.phase==='vacancy'||s.phase==='offer')
  if(c.day>s.day||minute>s.minute||expiredOffer&&c.day===s.day&&minute===s.minute){
    if(s.phase==='working'&&(c.day>s.day||!c.here||c.busy)){
      s.ticket=undefined
      s.phase='booked'
      reply(s,fixed('shifts.response.attendance-interrupted-check-in-again'))
    }
    if(s.phase==='booked'&&(c.day>s.day||minute>=reliefDue(s)))miss(s,c.people,c.day>s.day?closing:minute)
    if(expiredOffer)fallback(s,c.people)
    if(c.day>s.day){
      s.day=c.day
      s.absent=s.reserve=undefined
      if(s.phase==='reserve')s.phase='finished'
    }
    s.minute=minute
    city.save()
  }
}
// Older saves ran tomorrow's roster through today's afternoon, so it loads hours ahead of its own clock
// with the opening already given to Lee. Lessons end by 14:00, so moving it back never frees paid time.
export function recoverRoster(s:Roster|undefined,day:number,minute:number){
  if(!s||s.day!==day||s.minute<855||s.minute<=minute||!['ask','apply','interview','training','reserve'].includes(s.phase))return
  s.minute=minute
  if(s.phase!=='reserve'||!s.absent||minute>=855)return
  s.phase='vacancy'
  s.reserve=undefined
  s.reply='';delete s.replyFields
}
const lessons=[fixed('shifts.lesson.kitchen-safety'),fixed('shifts.lesson.allergen-checks'),fixed('shifts.lesson.supervised-handoff')]
export function trainingWindow(s:Roster){
  if(s.minute<660)return 'early'
  return s.minute+(lessons.length-s.modules)*60>840?'late':'attend'
}
export const wageEvent=(s:Roster)=>'roster/'+s.day+'/'+s.receipts.length
export function shiftPage(city:CityState,c:Workplace){
  const d=city.data,s=d.employment??=roster(c.day,Math.floor(c.minute))
  syncShift(city,c)
  const overdue=payShift(city)?'':fixed('shifts.panel.wages-late')
  const choices=new Map<string,()=>void>()
  const fields=new Map<string,Reference>()
  const add=(field:Reference,run:()=>void)=>{
    const id=english(field)
    fields.set(id,field);choices.set(id,run)
  }
  const advance=(minute:number)=>{s.minute=minute}
  function clear(){
    s.absent=s.reserve=undefined
    s.served=false
    s.ticket=undefined
    s.meal=s.late=false
    s.paid=0
    delete s.attended
    delete s.left
    delete s.refused
  }
  function nextDay(days=1){
    s.day+=days
    clear()
    advance(660)
  }
  function reapply(){
    clear()
    s.modules=s.reliable=s.misses=0
    s.available=s.lead=false
    s.phase='ask'
    s.reply='';delete s.replyFields
    delete s.ended
  }
  // Older saves never kept the day the job ended. Those players can reapply now.
  const daysLeft=Number.isInteger(s.ended)&&s.ended!<=s.day?s.ended!+7-s.day:0
  if(s.phase==='dismissed'&&daysLeft<=0)reapply()
  function vacancy(s:Roster){
    const jas=c.people.find(r=>r.id==='p0054')
    if(!jas?.shift||jas.shift[0]!==840||jas.shift[1]<1320){
      reply(s,fixed('shifts.response.no-opening-today'))
      s.phase='finished'
      return
    }
    s.absent=jas.id
    s.phase='vacancy'
    reply(s,ref('shifts.response.call-out',{name:verbatim(jas.name)}))
  }
  function pay(field:Reference,end:number,rate:number,complete:(next:Roster,minutes:number)=>void){
    const task=english(field),minutes=end-s.minute+(s.attended??0),cents=minutes*rate
    const receipt={day:s.day,task,minutes,cents}
    const next={...s,minute:end,receipts:[...s.receipts,receipt]}
    reply(next,ref('shifts.response.task-earned-amount',{task:verbatim(task),amount:cents}))
    complete(next,minutes)
    // The wallet mirrors the completed roster synchronously, before the city save.
    d.employment=next
    try{
      if(!credit(city,field,cents,wageEvent(s))){
        reply(s,fixed('shifts.response.wages-refused'))
        return
      }
    }finally{d.employment=s}
    s.receipts.push(receipt)
    Object.assign(s,next,{receipts:s.receipts})
  }
  const atTill=(label:Reference,run:()=>void)=>add(label,()=>{
    if(c.busy||d.work||d.item||d.custody){
      reply(s,c.inCar?fixed('shifts.response.exit-car-first'):fixed('shifts.response.finish-other-duties-and-free-your-hands-first'));return
    }
    if(!c.here){reply(s,fixed('shifts.response.face-register'));return}
    run()
  })
  const callOut=()=>{
    const cents=wages(s)
    // The work so far is paid, but walking out never completes the shift.
    for(const r of s.receipts)if(r.day===s.day&&r.task===english(till))r.missed=true
    fallback(s,c.people)
    earned(s,cents)
  }
  const screen:Reference[]=[]
  switch(s.phase){
    case 'ask':
      screen.push(fixed('shifts.screen.aunty-s-kitchen-university-shops-plaza'))
      add(fixed('shifts.button.call-shift-lead'),()=>{s.phase='apply'})
      break
    case 'apply':
      screen.push(ref('shifts.screen.training',{value:verbatim(s.available?' · Available until 22:00':'')}))
      add(fixed('shifts.button.available-until-22-00'),()=>{s.available=true})
      add(fixed('shifts.button.leave-at-17-00'),()=>{s.available=false})
      add(fixed('shifts.button.send-re-sume'),()=>{
        if(!s.available){reply(s,fixed('shifts.response.we-need-someone-through-closing-handoff'));return}
        s.phase='interview'
      })
      break
    case 'interview':
      screen.push(fixed('shifts.screen.allergy'))
      add(fixed('shifts.button.promise-a-substitute'),()=>{reply(s,fixed('shifts.response.rejected-answer'))})
      add(fixed('shifts.button.ask-the-cook'),
        ()=>{s.phase='training';reply(s,fixed(s.modules?'shifts.response.welcome-back':'shifts.response.hired'))})
      break
    case 'training':{
      screen.push(ref('shifts.screen.value-1-hour-18',{value:literal(english(lessons[s.modules]),'en-CA')}))
      const window=trainingWindow(s)
      if(window==='early')add(fixed('shifts.button.wait-until-11-00'),()=>advance(660))
      else if(window==='late')add(fixed('shifts.button.wait-for-next-class'),()=>nextDay())
      else atTill(fixed('shifts.button.attend-lesson'),()=>{
        pay(lessons[s.modules],s.minute+60,30,next=>{
          if(++next.modules===3)vacancy(next)
        })
      })
      add(fixed('shifts.button.quit'),()=>{s.phase='ask';reply(s,fixed('shifts.response.quit'))})
      break
    }
    case 'vacancy':
      screen.push(fixed('shifts.screen.jas-needs-cover-14-00-to-22-00'))
      add(fixed('shifts.button.offer-to-cover'),
        ()=>{s.phase='offer';reply(s,ref('shifts.response.pay-offer',{amount:Math.round(((s.lead?21:18))*100)}))})
      add(fixed('shifts.button.decline'),()=>fallback(s,c.people))
      break
    case 'offer':
      screen.push(ref('shifts.screen.to-22-00-amount-hour',{amount:Math.round(((s.lead?21:18))*100)}))
      add(fixed('shifts.button.accept-shift'),()=>{
        if(d.work||c.busy||!s.available){
          reply(s,c.inCar?fixed('shifts.response.exit-car-first'):fixed('shifts.response.schedule-conflict'));return
        }
        s.phase='booked';s.rate=s.lead?35:30;reply(s,fixed('shifts.response.booked-sign-in-at-the-biryani-till'))
      })
      add(fixed('shifts.button.decline'),()=>fallback(s,c.people))
      break
    case 'booked':
      screen.push(ref('shifts.screen.to-22-00-amount-hour',{amount:Math.round((s.rate*.6)*100)}))
      if(s.minute<840)add(fixed('shifts.button.wait-until-14-00'),()=>advance(840))
      else atTill(fixed('shifts.button.sign-in'),()=>{
        s.late||=s.minute>840&&!signedIn(s)
        s.attended??=0
        delete s.left
        s.phase='working';reply(s,s.late?fixed('shifts.response.late-arrival-pay-starts-now'):fixed('shifts.response.you-re-on-the-till'))
      })
      if(s.minute>=840&&s.minute<855)add(fixed('shifts.button.wait-10-minutes'),()=>{advance(s.minute+10);if(s.minute>=reliefDue(s))miss(s,c.people)})
      add(fixed('shifts.button.call-out'),callOut)
      break
    case 'working':
      screen.push(ref('shifts.screen.pickup-open-count-minutes-worked',{count:s.paid}))
      if(mealDue(s))atTill(fixed('shifts.button.take-meal-break'),()=>{
        const rest=(s:Roster,message:Reference)=>{
          s.ticket=undefined
          s.served=false
          s.attended=0
          s.minute+=breakMinutes
          if(s.minute===closing){endUnfinished(s);return}
          s.phase='meal'
          reply(s,message)
        }
        // Live minutes that reached 18:00 have no later paid block to join, so the break pays them.
        if(s.served&&s.attended)pay(till,s.minute,s.rate,(next,minutes)=>{
          next.paid+=minutes
          rest(next,ref('shifts.response.earned-amount-before-break',{amount:minutes*s.rate}))
        })
        else rest(s,fixed('shifts.response.the-lead-covered-your-30-minute-unpaid-break'))
      })
      else if(s.served)atTill(s.meal?fixed('shifts.button.work-until-22-00'):fixed('shifts.button.work-until-18-00'),()=>{
        const end=s.meal?closing:1080
        if(s.minute>=end)return
        pay(till,end,s.rate,(next,minutes)=>{
          next.served=false
          next.attended=0
          next.paid+=minutes
          if(end===closing)complete(next)
        })
      })
      else if(!s.ticket){
        screen.push(fixed('shifts.screen.check-the-customer-s-order-at-the-register'))
        atTill(fixed('shifts.button.ask-for-order'),()=>{
          if(c.refusing){
            s.refused=c.refusing
            reply(s,ref('shifts.response.customer-refused',{name:verbatim(customers.get(c.refusing)!),
              next:tillCustomer(city)===c.refusing?'none':'waiting'}))
            return
          }
          if(!c.customer){reply(s,fixed('shifts.response.no-customer-in-reach'));return}
          s.ticket=c.customer
          reply(s,ref('shifts.response.value-biryani-please',{value:verbatim(customers.get(c.customer)+(s.meal?' · Vegetable':' · Chicken'))}))
        })
      }else atTill(fixed('shifts.button.ring-up-order'),()=>{
        if(!s.ticket||c.customer!==s.ticket){s.ticket=undefined;reply(s,fixed('shifts.response.customer-left-check-the-queue'));return}
        const customer=city.remember(s.ticket)
        customer.trust++
        customer.pickup={day:s.day,product:s.meal?'Vegetable biryani':'Chicken biryani'}
        s.ticket=undefined
        s.served=true
        reply(s,fixed('shifts.response.order-picked-up'))
      })
      break
    case 'meal':
      add(fixed('shifts.button.call-out'),callOut)
      atTill(fixed('shifts.button.resume-shift'),()=>{s.meal=true;s.phase='working';reply(s,fixed('shifts.response.relief-signed-out'))})
      break
    case 'dismissed':
      add(daysLeft<7?ref('shifts.button.wait-days',{count:daysLeft}):fixed('shifts.button.wait-one-week'),()=>{nextDay(daysLeft);reapply()})
      break
    case 'reserve':
      if(s.minute<840)add(fixed('shifts.button.wait-until-14-00'),()=>advance(840))
      else if(s.minute<860)add(fixed('shifts.button.wait-until-14-20'),()=>advance(860))
      else screen.push(s.minute>=1320?fixed('shifts.screen.shift-ended'):
        s.reserve?fixed('shifts.screen.lee-is-on-the-till'):
        fixed('shifts.screen.no-replacement-available'))
      // fall through
    case 'finished':
      if(!s.lead&&s.reliable>=3)add(fixed('shifts.button.accept-lead-position'),
        ()=>{s.lead=true;reply(s,fixed('shifts.response.future-shifts-pay-21-per-hour'))})
      add(fixed('shifts.button.check-tomorrow-s-roster'),()=>{nextDay();vacancy(s)})
  }
  const date=new Date(s.day*86400000).toISOString().slice(0,10)
  const heading=ref('shifts.panel.heading',{day:literal(date),time:s.minute%1440})
  const wallet=ref('shifts.panel.balance',{amount:Math.round(d.cash*100)})
  const text=screen.map(english).join('')
  const fieldsForReply=s.replyFields
  let shown=Array.isArray(fieldsForReply)&&fieldsForReply.map(english).join('')===s.reply?fieldsForReply:[]
  if(s.phase==='reserve'&&s.reserve&&s.minute>=860){
    const early=fixed('shifts.response.lee-accepted-pickup-resumes-at-14-20')
    // Older saves may have only the English reply. Match the two complete responses, not arbitrary text.
    if(!shown.length){
      const missed=fixed('shifts.response.one-missed-shift')
      if(s.reply===english(early))shown=[early]
      else if(s.reply===english(early)+english(missed))shown=[early,missed]
    }
    if(shown[0]?.key===early.key)shown=[fixed('shifts.response.lee-took-over'),...shown.slice(1)]
  }
  const response=shown.length?shown.map(english).join(''):s.reply
  const body=[sentence(shown,response),sentence(screen),...overdue?[overdue]:[],wallet]
  return {title:english(heading),heading,text:[response,text,overdue&&english(overdue),english(wallet)].filter(Boolean).join('\n'),body,fields,choices}
}
