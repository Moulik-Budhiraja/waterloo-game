import type {CityState} from './city-state.ts'
import type {Town} from './household.ts'

type Phase='ask'|'apply'|'interview'|'training'|'vacancy'|'offer'|'booked'|'working'|'meal'|'reserve'|'finished'|'dismissed'
export type Roster={
  day:number,minute:number,phase:Phase,available:boolean,modules:number,
  reliable:number,misses:number,lead:boolean,late:boolean,meal:boolean,
  rate:number,paid:number,receipts:{day:number,task:string,minutes:number,cents:number}[],
  served?:boolean,ticket?:number,reply:string,absent?:string,reserve?:string
}
export type Workplace={day:number,minute:number,here:boolean,busy:boolean,customer?:number,people:Town['people']}
export function roster(day:number,minute:number):Roster{
  return {day,minute,phase:'ask',available:false,modules:0,reliable:0,misses:0,lead:false,
    late:false,meal:false,rate:30,paid:0,receipts:[],reply:''}
}
export function service(s:Roster|undefined,minute:number){
  if(minute>=180&&minute<660)return 'Closed · Open daily 11:00 to 03:00'
  if(!s?.absent||minute<840||minute>=1320)return ''
  if(s.phase==='working'||s.phase==='meal'||s.reserve&&minute>=860)return ''
  return s.reserve?'Pickup paused · Lee arrives at 14:20':'Pickup paused · No cashier'
}
function fallback(s:Roster,people:Workplace['people']){
  const lee=people.find(r=>r.id==='p0026')
  s.reserve=lee&&(!lee.shift||lee.shift[0]>=1320||lee.shift[1]<=860)?lee.id:undefined
  s.ticket=undefined
  s.phase='reserve'
  s.reply=s.reserve?'Lee accepted. Pickup resumes at 14:20.':'Lee is busy. Pickup is suspended.'
}
function miss(s:Roster,people:Workplace['people']){
  fallback(s,people)
  s.misses++
  if(s.misses>=2){
    s.phase='dismissed'
    s.reply='Two missed shifts. Your job ended. Reapply in a week.'
  }else s.reply+=' One missed shift.'
}
export function syncShift(city:CityState,c:Workplace){
  const s=city.data.employment
  if(!s)return
  const minute=Math.floor(c.minute)
  if(s.phase==='working'&&(!c.here||c.busy)){
    s.ticket=undefined
    s.phase='booked'
    s.reply='You left the till. Sign back in before relief arrives.'
    city.save()
  }
  if(c.day>s.day||minute>s.minute){
    if((s.phase==='working'||s.phase==='meal')&&(c.day>s.day||!c.here||c.busy)){
      s.ticket=undefined
      s.phase='booked'
      s.reply='Attendance interrupted. Check in again.'
    }
    if(c.day>s.day||minute>=855){
      if(s.phase==='booked')miss(s,c.people)
    }
    if(c.day>s.day||minute>=860){
      if(s.phase==='vacancy'||s.phase==='offer')fallback(s,c.people)
    }
    if(c.day>s.day){
      s.day=c.day
      s.absent=s.reserve=undefined
      if(s.phase==='reserve')s.phase='finished'
    }
    s.minute=minute
    city.save()
  }
}
const lessons=['Kitchen safety','Allergen checks','Supervised handoff']
export function shiftPage(city:CityState,c:Workplace){
  const d=city.data,s=d.employment??=roster(c.day,Math.floor(c.minute))
  syncShift(city,c)
  const choices=new Map<string,()=>void>()
  const add=(label:string,run:()=>void)=>choices.set(label,run)
  const advance=(minute:number)=>{s.minute=minute}
  function nextDay(days=1){
    s.day+=days
    s.absent=s.reserve=undefined
    s.served=false
    s.ticket=undefined
    s.meal=s.late=false
    s.paid=0
    advance(660)
  }
  function vacancy(){
    const jas=c.people.find(r=>r.id==='p0054')
    if(!jas?.shift||jas.shift[0]!==840||jas.shift[1]<1320){
      s.reply='No opening today.'
      s.phase='finished'
      return
    }
    s.absent=jas.id
    s.phase='vacancy'
    s.reply=jas.name+' called out. I need a cashier from 14:00 to 22:00. Can you cover?'
  }
  function pay(task:string,end:number,rate:number){
    const minutes=end-s.minute,cents=minutes*rate
    if(city.money&&!city.money.post(task,cents,'Aunty’s Kitchen','roster/'+s.day+'/'+s.receipts.length))return
    s.receipts.push({day:s.day,task,minutes,cents})
    advance(end)
    if(!city.money)d.cash=Math.round((d.cash*100+cents))/100
    d.history.unshift(task+'  +$'+(cents/100).toFixed(2))
    d.history.length=Math.min(d.history.length,10)
    s.reply=task+' · Earned $'+(cents/100).toFixed(2)
  }
  const atTill=(label:string,run:()=>void)=>add(label,()=>{
    if(c.busy||d.work||d.item||d.custody){s.reply='Finish other duties and free your hands first.';return}
    if(!c.here){s.reply='Face the biryani till at Aunty’s Kitchen, University Shops Plaza.';return}
    run()
  })
  let text=''
  switch(s.phase){
    case 'ask':
      text='Aunty’s Kitchen · University Shops Plaza'
      add('Call shift lead',()=>{s.phase='apply'})
      break
    case 'apply':
      text='We train at 11:00. Can you stay until 22:00?'+(s.available?' · Available until 22:00':'')
      add('Available until 22:00',()=>{s.available=true})
      add('Leave at 17:00',()=>{s.available=false})
      add('Send résumé',()=>{
        if(!s.available){s.reply='We need someone through closing handoff.';return}
        s.phase='interview'
      })
      break
    case 'interview':
      text='A guest mentions a nut allergy. What would you do?'
      add('Promise a substitute',()=>{s.reply='I can’t hire you on that answer. Check with the kitchen first.'})
      add('Ask the cook',()=>{s.phase='training';s.reply='You’re hired. Three paid lessons at the biryani till.'})
      break
    case 'training':
      text=lessons[s.modules]+' · 1 hour · $18'
      if(s.minute<660)add('Wait until 11:00',()=>advance(660))
      else if(s.minute+(3-s.modules)*60>840)add('Wait for next class',()=>nextDay())
      else atTill('Attend lesson',()=>{
        pay(lessons[s.modules++],s.minute+60,30)
        if(s.modules===3)vacancy()
      })
      break
    case 'vacancy':
      text='Jas needs cover · 14:00 to 22:00'
      add('Offer to cover',()=>{s.phase='offer';s.reply='I can book you at $'+(s.lead?21:18)+'/hour. Half an hour off at 18:00.'})
      add('Decline',()=>fallback(s,c.people))
      break
    case 'offer':
      text='14:00 to 22:00 · $'+(s.lead?21:18)+'/hour'
      add('Accept shift',()=>{
        if(d.work||c.busy||!s.available){s.reply='Your schedule conflicts. Finish the other job first.';return}
        s.phase='booked';s.rate=s.lead?35:30;s.reply='Booked · Sign in at the biryani till.'
      })
      add('Decline',()=>fallback(s,c.people))
      break
    case 'booked':
      text='14:00 to 22:00 · $'+s.rate*.6+'/hour'
      if(s.minute<840)add('Wait until 14:00',()=>advance(840))
      else atTill('Sign in',()=>{
        s.late||=s.minute>840&&s.paid===0
        s.phase='working';s.reply=s.late?'Late arrival · Pay starts now.':'You’re on the till.'
      })
      if(s.minute>=840&&s.minute<855)add('Wait 10 minutes',()=>{advance(s.minute+10);if(s.minute>=855)miss(s,c.people)})
      add('Call out',()=>{
        fallback(s,c.people)
        if(s.minute>=860&&s.reserve)s.reply='Lee took over.'
      })
      break
    case 'working':
      text='Pickup open · '+s.paid+' minutes worked'
      if(s.minute===1080)atTill('Take meal break',()=>{s.phase='meal';advance(1110);s.reply='The lead covered your 30-minute unpaid break.'})
      else if(s.served)atTill(s.meal?'Work until 22:00':'Work until 18:00',()=>{
        const end=s.meal?1320:1080
        if(s.minute>=end)return
        s.served=false
        s.paid+=end-s.minute
        pay('Biryani till',end,s.rate)
        if(end===1320){
          s.phase='finished'
          s.misses=0
          if(!s.late&&s.meal&&s.paid===450)s.reliable++
          s.reply+=' · Shift complete · '+s.reliable+'/3 on time'
        }
      })
      else if(!s.ticket){
        text+=' · Check the customer’s order at the register.'
        atTill('Ask for order',()=>{
          if(!c.customer){s.reply='No customer in reach.';return}
          s.ticket=c.customer
          s.reply=(c.customer===9000000018?'Ira · Chicken':'Nell · Vegetable')+' biryani, please.'
        })
      }else atTill('Ring up order',()=>{
        if(!s.ticket||c.customer!==s.ticket){s.ticket=undefined;s.reply='Customer left. Check the queue.';return}
        const customer=city.remember(s.ticket)
        customer.trust++
        customer.pickup={day:s.day,product:s.meal?'Vegetable biryani':'Chicken biryani'}
        s.ticket=undefined
        s.served=true
        s.reply='Order collected. Stay at the register for the rest of this block.'
      })
      break
    case 'meal':
      add('Call out',()=>fallback(s,c.people))
      atTill('Resume shift',()=>{s.meal=true;s.phase='working';s.reply='Relief signed out.'})
      break
    case 'dismissed':
      add('Wait one week',()=>{nextDay(7);s.modules=s.reliable=s.misses=0;s.available=s.lead=false;s.phase='ask'})
      break
    case 'reserve':
      if(s.minute<840)add('Wait until 14:00',()=>advance(840))
      else if(s.minute<860)add('Wait until 14:20',()=>advance(860))
      else text=s.minute>=1320?'Shift ended.':s.reserve?'Lee is on the till.':'No replacement available.'
      // fall through
    case 'finished':
      if(!s.lead&&s.reliable>=3)add('Accept lead position',()=>{s.lead=true;s.reply='Future shifts pay $21 per hour.'})
      add('Check tomorrow’s roster',()=>{nextDay();vacancy()})
  }
  const date=new Date(s.day*86400000).toISOString().slice(0,10)
  const time=new Date(s.minute*60000).toISOString().slice(11,16)
  return {title:'Shifts · '+date+' · '+time,text:[s.reply,text,'Wallet $'+d.cash.toFixed(2)].filter(Boolean).join('\n'),choices}
}
